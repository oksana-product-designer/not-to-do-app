import { expect, test, type Page } from '@playwright/test'
import { admin } from '../privacy/localSupabase'

// The dashboard against the local Supabase: empty list, add by keyboard,
// saved after a reload (PRD D1 and N1).

/** Signs a new user in and returns their id. */
async function signIn(page: Page): Promise<string> {
  const email = `dash-${crypto.randomUUID()}@example.test`
  const password = 'avoiding things'
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: 'Jonathan Smith' },
  })
  if (error) throw error
  await page.goto('/login')
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Hi, Jonathan!')).toBeVisible()
  return data.user.id
}

test('adds a not-to-do for today with the keyboard only', async ({ page }) => {
  // Noon, so "the next full hour" is always still today.
  await page.clock.setFixedTime(new Date(new Date().setHours(12, 0, 0, 0)))
  await signIn(page)
  await expect(page.getByText('Nothing to avoid today.')).toBeVisible()

  const add = page.getByRole('link', { name: 'New Not-to-do' })
  await add.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/not-to-dos\/new$/)
  await expect(page.getByLabel('Title')).toBeFocused()

  // Escape closes the list first, then the dialog, and focus goes back.
  const instead = page.getByRole('combobox', { name: 'Instead' })
  await instead.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(30)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(add).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Title')).toBeFocused()
  await page.keyboard.type('Prototype for usability testing')
  await instead.focus()
  await page.keyboard.type('gaming')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Hours')).toBeFocused()
  await page.keyboard.type('3')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('dialog')).toHaveCount(0)
  const card = page.getByRole('article')
  await expect(card).toContainText('Prototype for usability testing')
  await expect(card).toContainText('Today, 1:00 PM')
  await expect(card).toContainText('Video gaming')
  await expect(card).toContainText('0h 00m')

  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(1)
})

test('keeps other days and archived not-to-dos off the list, and running ones on it', async ({ page }) => {
  const userId = await signIn(page)
  const activity = await admin.from('activities').select('id').is('user_id', null).limit(1).single()
  if (activity.error) throw activity.error
  const now = new Date()
  const base = { user_id: userId, activity_id: activity.data.id }
  const day = 24 * 60 * 60 * 1000
  const rows = await admin
    .from('not_to_dos')
    .insert([
      { ...base, title: 'Due today', when_at: now.toISOString() },
      { ...base, title: 'Archived today', when_at: now.toISOString(), archived_at: now.toISOString() },
      { ...base, title: 'Due in two days', when_at: new Date(now.getTime() + 2 * day).toISOString() },
      { ...base, title: 'Running, no date', when_at: null },
    ])
    .select('id, title')
  if (rows.error) throw rows.error
  const running = rows.data.find((row) => row.title === 'Running, no date')
  const session = await admin.from('sessions').insert({ user_id: userId, not_to_do_id: running?.id ?? '' })
  if (session.error) throw session.error

  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: 'Due today' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Running, no date' })).toBeVisible()
})

import { expect, test, type Page } from '@playwright/test'
import { admin } from '../privacy/localSupabase'
import { signIn, signInNewUser } from './users'

// The timer against the local Supabase (PRD T1 to T4).

async function addTwo(page: Page) {
  const user = await signInNewUser(page)
  const activity = await admin.from('activities').select('id').is('user_id', null).limit(1).single()
  if (activity.error) throw activity.error
  const base = { user_id: user.id, activity_id: activity.data.id, when_at: new Date().toISOString() }
  const { data, error } = await admin
    .from('not_to_dos')
    .insert([
      { ...base, title: 'Expense report' },
      { ...base, title: 'Quarterly plan' },
    ])
    .select('id, title')
  if (error) throw error
  await page.reload()
  const idOf = (title: string) => data.find((row) => row.title === title)?.id ?? ''
  return { user, expense: idOf('Expense report'), plan: idOf('Quarterly plan') }
}

const card = (page: Page, title: string) => page.getByRole('article').filter({ hasText: title })
const header = (page: Page) => page.getByRole('banner')

test('one timer at a time, by keyboard, and it stops from the header on any page', async ({ page }) => {
  await addTwo(page)
  await card(page, 'Expense report').getByRole('button').focus()
  await page.keyboard.press('Enter')
  const stopExpense = card(page, 'Expense report').getByRole('button', { name: 'Stop Expense report' })
  await expect(stopExpense).toBeFocused()
  await expect(stopExpense).toHaveText('0:00:02')
  await expect(header(page).getByRole('button', { name: 'Stop Expense report' })).toBeVisible()

  await card(page, 'Quarterly plan').getByRole('button').click()
  await expect(card(page, 'Quarterly plan').getByRole('button', { name: 'Stop Quarterly plan' })).toBeVisible()
  await expect(card(page, 'Expense report').getByRole('button', { name: 'Start avoiding Expense report' })).toBeVisible()

  await header(page).getByRole('link', { name: 'Projects' }).click()
  await header(page).getByRole('button', { name: 'Stop Quarterly plan' }).click()
  await expect(header(page).getByRole('button', { name: /^Stop/ })).toHaveCount(0)
})

test('keeps counting with the tab closed, on another device, and adds up', async ({ page, browser }) => {
  const { user, expense } = await addTwo(page)
  await card(page, 'Expense report').getByRole('button').click()
  await expect(header(page).getByRole('button', { name: 'Stop Expense report' })).toBeVisible()
  await page.close()

  // Two hours and five minutes pass while everything is closed.
  const earlier = new Date(Date.now() - 125 * 60_000).toISOString()
  const moved = await admin.from('sessions').update({ started_at: earlier }).eq('not_to_do_id', expense)
  if (moved.error) throw moved.error

  // The other device's clock runs three hours fast; the time is still right.
  const context = await browser.newContext()
  const other = await context.newPage()
  await other.addInitScript(() => {
    const realNow = Date.now.bind(Date)
    Date.now = () => realNow() + 3 * 60 * 60_000
  })
  await signIn(other, user.email, user.password)
  await expect(header(other).getByRole('button', { name: 'Stop Expense report' })).toHaveText(/^2:05:\d\d$/)
  await expect(card(other, 'Expense report')).toContainText('2h 05m')

  await card(other, 'Expense report').getByRole('button').click()
  await expect(card(other, 'Expense report').getByRole('button', { name: 'Start avoiding Expense report' })).toBeVisible()
  await expect(card(other, 'Expense report')).toContainText('2h 05m')
  await other.reload()
  await expect(card(other, 'Expense report')).toContainText('2h 05m')

  // Starting again adds to the total instead of resetting it (T3).
  await card(other, 'Expense report').getByRole('button').click()
  await expect(card(other, 'Expense report').getByRole('button')).toHaveText(/^0:00:/)
  await expect(card(other, 'Expense report')).toContainText('2h 05m')
  await context.close()
})

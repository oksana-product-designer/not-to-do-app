import { expect, type Page } from '@playwright/test'
import { admin } from '../privacy/localSupabase'

/** Signs a new user in on the dashboard. Returns their id and login. */
export async function signInNewUser(page: Page) {
  const email = `e2e-${crypto.randomUUID()}@example.test`
  const password = 'avoiding things'
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: 'Jonathan Smith' },
  })
  if (error) throw error
  await signIn(page, email, password)
  return { id: data.user.id, email, password }
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Hi, Jonathan!')).toBeVisible()
}

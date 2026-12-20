import { expect, test } from '@playwright/test'

test('the app loads in a real browser and sends visitors to log in', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Not To Do')
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Back' })).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('a deep link serves the app, not a server 404', async ({ page }) => {
  await page.goto('/some/deep/link')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
})

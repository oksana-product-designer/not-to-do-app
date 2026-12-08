import { expect, test } from '@playwright/test'

test('the app loads in a real browser', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Not To Do')
  await expect(page.getByRole('heading', { level: 1, name: 'Not To Do' })).toBeVisible()
})

test('a deep link serves the app, not a server 404', async ({ page }) => {
  await page.goto('/some/deep/link')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
})

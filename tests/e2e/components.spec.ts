import { expect, test } from '@playwright/test'

test('the components preview loads with fonts and tokens', async ({ page }) => {
  await page.goto('/_components')
  await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible()
  // tokens.css is applied: the page background reads --color-surface-page.
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(background).toBe('rgb(234, 243, 255)')
})

test('the log in card works by keyboard', async ({ page }) => {
  await page.goto('/_components/auth')
  await expect(page.getByRole('heading', { level: 1, name: 'Log in' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Password', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Show password' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('checkbox', { name: 'Remember me' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('checkbox', { name: 'Remember me' })).toBeChecked()
})

import { expect, test, type Page } from '@playwright/test'

// The whole account loop against the local Supabase: sign up, open the
// verification email, log out, log in, reset the password (PRD A1 to A3).
// Emails land in Mailpit, the local inbox that comes with `supabase start`.

const MAILPIT = 'http://127.0.0.1:54324'

async function mailpitUp() {
  try {
    return (await fetch(`${MAILPIT}/api/v1/info`)).ok
  } catch {
    return false
  }
}

type Summary = { ID: string; Subject: string }

/** Waits for the newest email to `to` whose subject matches, and returns the link in it. */
async function linkFromEmail(to: string, subject: RegExp): Promise<string> {
  for (let attempt = 0; attempt < 30; attempt++) {
    const search = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)
    const { messages } = (await search.json()) as { messages: Summary[] }
    const match = messages.find((message) => subject.test(message.Subject))
    if (match) {
      const message = (await (await fetch(`${MAILPIT}/api/v1/message/${match.ID}`)).json()) as { HTML: string; Text: string }
      const href = /href="([^"]+)"/.exec(message.HTML)?.[1] ?? /(http\S+verify\S+)/.exec(message.Text)?.[1]
      if (href) return href.replaceAll('&amp;', '&')
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`No email matching ${subject} reached ${to}`)
}

async function fillLogIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

async function logOut(page: Page) {
  await page.getByRole('button', { name: 'Account menu' }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
}

test('sign up, verify, log out, log in and reset the password', async ({ page }) => {
  test.skip(!(await mailpitUp()), 'Needs local Supabase: npx supabase start')
  const email = `e2e-${Date.now()}@example.com`
  const password = 'first password'

  // A1: sign up, then "check your inbox".
  await page.goto('/signup')
  await page.getByLabel('Full Name', { exact: true }).fill('Test Avoider')
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Sign up' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Check Your Email' })).toBeVisible()
  await expect(page.getByText(email)).toBeVisible()

  // A1: the app stays closed until the email is verified.
  await page.goto('/login')
  await fillLogIn(page, email, password)
  await expect(page.getByRole('alert')).toContainText('Verify your email first.')

  // A1: the link verifies and signs in.
  await page.goto(await linkFromEmail(email, /confirm/i))
  await expect(page.getByRole('heading', { level: 1, name: 'Email Verified' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to dashboard' }).click()
  await expect(page.getByText('Hi, Test!')).toBeVisible()

  // A1: signing up again with the same email shows an error.
  // A2: the session survives a reload; log out works.
  await page.reload()
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
  await logOut(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Back' })).toBeVisible()

  await page.goto('/signup')
  await page.getByLabel('Full Name', { exact: true }).fill('Someone')
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('another password')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Sign up' }).click()
  await expect(page.getByRole('alert')).toContainText('This email already has an account.')

  // A2: wrong password gets the generic error, the right one gets in.
  await page.goto('/login')
  await fillLogIn(page, email, 'wrong password')
  await expect(page.getByRole('alert')).toContainText('That email and password don’t match.')
  await fillLogIn(page, email, password)
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
  await logOut(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Back' })).toBeVisible()

  // Wait for log out to finish before opening a signed-out page.
  // A3: ask for a reset link, set a new password, log in with it.
  await page.goto('/forgot')
  await page.getByLabel('Email Address', { exact: true }).fill(email)
  await page.getByRole('button', { name: 'Send Reset Instructions' }).click()
  await expect(page.getByRole('status')).toContainText('sent password reset instructions')
  const resetLink = await linkFromEmail(email, /reset/i)
  await page.goto(resetLink)
  await page.getByLabel('New password', { exact: true }).fill('second password')
  await page.getByRole('button', { name: 'Save password' }).click()
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
  await logOut(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Back' })).toBeVisible()

  // A3: the link works once.
  await page.goto(resetLink)
  await expect(page.getByRole('heading', { level: 1, name: 'This Link Has Expired' })).toBeVisible()

  await page.goto('/login')
  await fillLogIn(page, email, 'second password')
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible()
})

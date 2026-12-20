import { execSync } from 'node:child_process'
import { defineConfig, devices } from '@playwright/test'

// The app under test talks to the local Supabase (Docker), never to dev or
// prod. Its keys are the fixed demo keys every local Supabase uses. Without a
// local Supabase the pages still load; the auth email test skips itself.
function localSupabase() {
  try {
    const raw = execSync('npx supabase status -o json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    const status = JSON.parse(raw.slice(raw.indexOf('{'))) as { API_URL?: string; PUBLISHABLE_KEY?: string }
    if (status.API_URL?.startsWith('http://127.0.0.1') && status.PUBLISHABLE_KEY) {
      return { url: status.API_URL, key: status.PUBLISHABLE_KEY }
    }
  } catch {
    // Not running: fall through to placeholders.
  }
  return { url: 'http://127.0.0.1:54321', key: 'sb_publishable_placeholder' }
}

const supabase = localSupabase()

// Browser tests in tests/e2e. Playwright starts the dev server itself.
const port = 5173

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'off',
    // Optional: point at an already installed Chromium instead of the one
    // `npx playwright install` downloads (used in cloud sessions).
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    env: { VITE_SUPABASE_URL: supabase.url, VITE_SUPABASE_PUBLISHABLE_KEY: supabase.key },
  },
})

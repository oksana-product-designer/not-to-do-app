import { AuthApiError } from '@supabase/supabase-js'
import { beforeEach, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  resend: vi.fn(),
}))
vi.mock('../../lib/supabase', () => ({ supabase: { auth } }))

import {
  linkErrorFromUrl,
  logIn,
  messages,
  openedFromRecoveryLink,
  requestPasswordReset,
  setNewPassword,
  signUp,
} from './authApi'

const values = { name: 'Oks', email: 'oks@example.com', password: '12345678' }

beforeEach(() => vi.clearAllMocks())

describe('signUp (PRD A1)', () => {
  it('sends the name as user data and links back to /verify', async () => {
    auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] } }, error: null })
    expect(await signUp(values)).toEqual({ ok: true })
    expect(auth.signUp).toHaveBeenCalledWith({
      email: values.email,
      password: values.password,
      options: { data: { name: 'Oks' }, emailRedirectTo: `${window.location.origin}/verify` },
    })
  })

  it('shows one error for an existing email, verified or not', async () => {
    auth.signUp.mockResolvedValue({ data: { user: { identities: [] } }, error: null })
    expect(await signUp(values)).toMatchObject({ ok: false, code: 'email_taken', message: messages.emailTaken })
    auth.signUp.mockResolvedValue({ data: { user: null }, error: new AuthApiError('exists', 422, 'user_already_exists') })
    expect(await signUp(values)).toMatchObject({ ok: false, message: messages.emailTaken })
  })

  it('explains the email rate limit plainly', async () => {
    auth.signUp.mockResolvedValue({ data: { user: null }, error: new AuthApiError('limit', 429, 'over_email_send_rate_limit') })
    expect(await signUp(values)).toMatchObject({ ok: false, code: 'rate_limited' })
  })
})

describe('logIn (PRD A2)', () => {
  it('shows the same generic error for any wrong email or password', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials') })
    expect(await logIn(values)).toMatchObject({ ok: false, message: messages.wrongCredentials })
  })

  it('tells an unverified person to verify first', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new AuthApiError('Email not confirmed', 400, 'email_not_confirmed') })
    expect(await logIn(values)).toMatchObject({ ok: false, code: 'email_not_confirmed' })
  })

  it('reports a network failure as a connection problem', async () => {
    auth.signInWithPassword.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await logIn(values)).toMatchObject({ ok: false, code: 'network' })
  })
})

describe('password reset (PRD A3)', () => {
  it('links the reset email back to /reset', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    expect(await requestPasswordReset('oks@example.com')).toEqual({ ok: true })
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('oks@example.com', {
      redirectTo: `${window.location.origin}/reset`,
    })
  })

  it('ends other sessions after saving the new password', async () => {
    auth.updateUser.mockResolvedValue({ error: null })
    auth.signOut.mockResolvedValue({ error: null })
    expect(await setNewPassword('new password')).toEqual({ ok: true })
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'others' })
  })

  it('reads expired and used links from the address bar', () => {
    expect(linkErrorFromUrl('#error=access_denied&error_code=otp_expired')).toBe('otp_expired')
    expect(linkErrorFromUrl('')).toBeNull()
    expect(openedFromRecoveryLink('#access_token=x&type=recovery')).toBe(true)
    expect(openedFromRecoveryLink('#access_token=x&type=signup')).toBe(false)
  })
})

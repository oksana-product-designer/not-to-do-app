import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

// Every Supabase Auth call the auth screens make, in one place. Each returns
// either { ok: true } or a message written for people, never Supabase's own
// error text (architecture.md 6.1 and 6.2, PRD A1 to A3).

export type AuthResult = { ok: true } | { ok: false; message: string; code?: AuthErrorKind }
export type AuthErrorKind = 'email_not_confirmed' | 'email_taken' | 'rate_limited' | 'network' | 'other'

export const messages = {
  // PRD A2: one generic error for any wrong email or password.
  wrongCredentials: 'That email and password don’t match. Check both and try again.',
  emailNotConfirmed: 'Verify your email first. The link is in the email we sent when you signed up.',
  // PRD A1: the same words whether or not that account is verified.
  emailTaken: 'This email already has an account. Sign in, or reset the password if it slipped your mind.',
  rateLimited: 'Too many emails in a short time. Wait a few minutes and try again.',
  network: 'Couldn’t reach the server. Check your connection and try again.',
  other: 'Something went wrong on our side. Try again in a moment.',
} as const

/** Where links in auth emails send people back to, on whichever address the app runs. */
export function redirectUrl(path: '/verify' | '/reset') {
  return `${window.location.origin}${path}`
}

function fail(code: AuthErrorKind, message: string): AuthResult {
  return { ok: false, code, message }
}

function fromError(error: AuthError | Error): AuthResult {
  const code = 'code' in error ? error.code : undefined
  const status = 'status' in error ? error.status : undefined
  if (code === 'email_not_confirmed') return fail('email_not_confirmed', messages.emailNotConfirmed)
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || status === 429) {
    return fail('rate_limited', messages.rateLimited)
  }
  if (error.name === 'AuthRetryableFetchError' || error instanceof TypeError) return fail('network', messages.network)
  return fail('other', messages.other)
}

async function run(call: () => Promise<{ error: AuthError | null }>): Promise<AuthResult> {
  try {
    const { error } = await call()
    return error ? fromError(error) : { ok: true }
  } catch (error) {
    return fromError(error instanceof Error ? error : new Error(String(error)))
  }
}

export async function signUp(values: { name: string; email: string; password: string }): Promise<AuthResult> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { name: values.name }, emailRedirectTo: redirectUrl('/verify') },
    })
    if (error) {
      if (error.code === 'user_already_exists' || error.code === 'email_exists') return fail('email_taken', messages.emailTaken)
      return fromError(error)
    }
    // With "Confirm email" on, Supabase answers an already verified email with
    // a user that has no identities instead of an error, and sends nothing.
    if (data.user && data.user.identities?.length === 0) return fail('email_taken', messages.emailTaken)
    return { ok: true }
  } catch (error) {
    return fromError(error instanceof Error ? error : new Error(String(error)))
  }
}

export async function resendVerification(email: string): Promise<AuthResult> {
  return run(() =>
    supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectUrl('/verify') } }),
  )
}

export async function logIn(values: { email: string; password: string }): Promise<AuthResult> {
  const result = await run(() => supabase.auth.signInWithPassword(values))
  // Anything that isn't one of the specific cases reads as wrong credentials.
  if (!result.ok && result.code === 'other') return fail('other', messages.wrongCredentials)
  return result
}

export async function logOut(): Promise<AuthResult> {
  return run(() => supabase.auth.signOut())
}

/**
 * Sends a reset link. Supabase answers the same way for unknown emails, so
 * the screen never says whether an account exists.
 */
export async function requestPasswordReset(email: string): Promise<AuthResult> {
  return run(() => supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl('/reset') }))
}

/** Sets the new password, then ends every other session (architecture.md 6.2). */
export async function setNewPassword(password: string): Promise<AuthResult> {
  const result = await run(() => supabase.auth.updateUser({ password }))
  if (!result.ok) return result
  await supabase.auth.signOut({ scope: 'others' }).catch(() => undefined)
  return result
}

// The address bar as the page opened, read once before Supabase tidies the
// link token out of it.
const initialHash = typeof window === 'undefined' ? '' : window.location.hash

function hashParams(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, ''))
}

/**
 * Supabase sends people back with "#error=...&error_code=otp_expired" when an
 * email link is expired or already used. Returns that code, if any.
 */
export function linkErrorFromUrl(hash: string = initialHash): string | null {
  const params = hashParams(hash)
  return params.get('error_code') ?? params.get('error')
}

/** True when the page opened from a password reset link. */
export function openedFromRecoveryLink(hash: string = initialHash): boolean {
  return hashParams(hash).get('type') === 'recovery'
}

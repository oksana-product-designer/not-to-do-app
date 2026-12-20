import { useState, type FormEvent } from 'react'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button } from '../../components/Button/Button.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import { logIn, resendVerification } from '../../features/auth/authApi'
import { fieldErrors, logInSchema, type FieldErrors, type LogInValues } from '../../features/auth/schemas'
import styles from './AuthForms.module.css'
import { FormError } from './FormError.tsx'

// PRD A2 Sign in (Paper's word, chosen by Oks 2026-12-20; the URL stays /login). On success the session changes and the route guard sends
// the person on (to the page they first asked for, or the dashboard).
// "Remember me" from the design is left out: sessions always last until
// logout (PRD A2).

export function LogInPage() {
  const [errors, setErrors] = useState<FieldErrors<LogInValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const parsed = logInSchema.safeParse({ email: data.get('email'), password: data.get('password') })
    setFormError(null)
    setUnverifiedEmail(null)
    setResent(false)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})
    setBusy(true)
    const result = await logIn(parsed.data)
    setBusy(false)
    if (!result.ok) {
      setFormError(result.message)
      if (result.code === 'email_not_confirmed') setUnverifiedEmail(parsed.data.email)
    }
  }

  async function handleResend() {
    if (!unverifiedEmail) return
    setBusy(true)
    const result = await resendVerification(unverifiedEmail)
    setBusy(false)
    if (result.ok) {
      setFormError(null)
      setResent(true)
    } else {
      setFormError(result.message)
    }
  }

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Ready to continue your procrastination journey?"
      footer={
        <>
          Don’t have an account? <TextLink to="/signup">Sign up</TextLink>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="Email Address"
          name="email"
          type="email"
          icon="mail"
          autoComplete="email"
          placeholder="What is your email?"
          error={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          icon="lock"
          autoComplete="current-password"
          placeholder="Type here your pass"
          error={errors.password}
        />
        <div className={`${styles.between} type-small`}>
          <TextLink to="/forgot">Forgot password?</TextLink>
        </div>
        <FormError message={formError} />
        {resent && (
          <p role="status" className={`${styles.text} type-small`}>
            Sent. The new link is in your inbox and works for 1 hour.
          </p>
        )}
        <div className={styles.actions}>
          <Button type="submit" fullWidth disabled={busy} aria-busy={busy || undefined}>
            Sign in
          </Button>
          {unverifiedEmail && (
            <Button variant="secondary" fullWidth disabled={busy} onClick={handleResend}>
              Send the link again
            </Button>
          )}
        </div>
      </form>
    </AuthLayout>
  )
}

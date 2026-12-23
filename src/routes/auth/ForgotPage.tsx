import { useState, type FormEvent } from 'react'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button } from '../../components/Button/Button.tsx'
import { Callout } from '../../components/Callout/Callout.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import { requestPasswordReset } from '../../features/auth/authApi'
import { fieldErrors, forgotSchema } from '../../features/auth/schemas'
import styles from './AuthForms.module.css'
import { FormError } from './FormError.tsx'

// PRD A3, first half: ask for a reset link. The answer is the same whether
// or not the email has an account.

export function ForgotPage() {
  const [error, setError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = forgotSchema.safeParse({ email: new FormData(event.currentTarget).get('email') })
    setFormError(null)
    if (!parsed.success) {
      setError(fieldErrors(parsed.error).email)
      return
    }
    setError(undefined)
    setBusy(true)
    const result = await requestPasswordReset(parsed.data.email)
    setBusy(false)
    if (result.ok) setSentTo(parsed.data.email)
    else setFormError(result.message)
  }

  const footer = (
    <>
      Remember your password? <TextLink to="/login">Sign in</TextLink>
    </>
  )

  if (sentTo) {
    return (
      <AuthLayout title="Check Your Email" subtitle="Password reset instructions have been sent to your email" footer={footer}>
        <Callout role="status">
          We’ve sent password reset instructions to
          <br />
          <strong>{sentTo}</strong>
          <br />
          Click the link in the email to reset your password. It works once, for 1 hour.
        </Callout>
        <div className={styles.actions}>
          <p className={`${styles.centered} type-label`}>Didn’t receive the email?</p>
          <Button variant="secondary" fullWidth onClick={() => setSentTo(null)}>
            Try again
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Forgot Password?" subtitle="No worries. We’ll send you reset instructions." footer={footer}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="Email Address"
          name="email"
          type="email"
          icon="mail"
          autoComplete="email"
          placeholder="What is your email?"
          error={error}
        />
        <FormError message={formError} />
        <Button type="submit" fullWidth disabled={busy} aria-busy={busy || undefined}>
          Send Reset Instructions
        </Button>
      </form>
      {/* Paper puts the tip below the footer line; AuthLayout draws the footer last, so it sits above it here. */}
      <Callout>
        Tip: While you wait for the email, you could be avoiding other important tasks.{' '}
        <span aria-hidden="true">😄</span>
      </Callout>
    </AuthLayout>
  )
}

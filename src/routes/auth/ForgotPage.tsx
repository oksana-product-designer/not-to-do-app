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
      Remembered it? <TextLink to="/login">Log in</TextLink>
    </>
  )

  if (sentTo) {
    return (
      <AuthLayout title="Check your inbox" footer={footer}>
        <Callout role="status">
          If <strong>{sentTo}</strong> has an account, a reset link is on its way. It works once, for 1 hour.
        </Callout>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email and we’ll send a link to set a new password." footer={footer}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField label="Email" name="email" type="email" icon="mail" autoComplete="email" error={error} />
        <FormError message={formError} />
        <Button type="submit" fullWidth disabled={busy} aria-busy={busy || undefined}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}

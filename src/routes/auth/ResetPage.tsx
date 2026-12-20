import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button, ButtonLink } from '../../components/Button/Button.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { setNewPassword } from '../../features/auth/authApi'
import { useAuth } from '../../features/auth/authContext'
import { fieldErrors, resetSchema } from '../../features/auth/schemas'
import styles from './AuthForms.module.css'
import { FormError } from './FormError.tsx'

// PRD A3, second half: the page the reset link opens. Supabase signs the
// person in for this one purpose; the link expires after 1 hour and works
// once. Saving ends every other session (architecture.md 6.2).

export function ResetPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (auth.status === 'loading') return null

  if (auth.status === 'signedOut') {
    return (
      <AuthLayout title="This link has expired">
        <p className={`${styles.text} type-body`}>Reset links work once, for 1 hour. Ask for a new one and use it soon.</p>
        <ButtonLink to="/forgot" fullWidth>
          Send a new link
        </ButtonLink>
      </AuthLayout>
    )
  }

  // Signed in normally: password changes live in Settings (S3), not here.
  if (!auth.recovery) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = resetSchema.safeParse({ password: new FormData(event.currentTarget).get('password') })
    setFormError(null)
    if (!parsed.success) {
      setError(fieldErrors(parsed.error).password)
      return
    }
    setError(undefined)
    setBusy(true)
    const result = await setNewPassword(parsed.data.password)
    setBusy(false)
    if (result.ok) navigate('/', { replace: true })
    else setFormError(result.message)
  }

  return (
    <AuthLayout title="Set a new password">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="New password"
          name="password"
          type="password"
          icon="lock"
          autoComplete="new-password"
          helper="At least 8 characters"
          error={error}
        />
        <FormError message={formError} />
        <Button type="submit" fullWidth disabled={busy} aria-busy={busy || undefined}>
          Save password
        </Button>
      </form>
    </AuthLayout>
  )
}

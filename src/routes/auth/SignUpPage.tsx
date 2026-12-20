import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button } from '../../components/Button/Button.tsx'
import { Checkbox } from '../../components/Checkbox/Checkbox.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import { signUp } from '../../features/auth/authApi'
import { fieldErrors, signUpSchema, type FieldErrors, type SignUpValues } from '../../features/auth/schemas'
import styles from './AuthForms.module.css'
import { FormError } from './FormError.tsx'

// PRD A1 Sign up. After a successful sign up the person goes to /verify,
// which asks them to open the link in their email.

export function SignUpPage() {
  const navigate = useNavigate()
  const [errors, setErrors] = useState<FieldErrors<SignUpValues>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const parsed = signUpSchema.safeParse({
      name: data.get('name'),
      email: data.get('email'),
      password: data.get('password'),
      terms: data.get('terms') === 'on',
    })
    setFormError(null)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})
    setBusy(true)
    const result = await signUp(parsed.data)
    setBusy(false)
    if (!result.ok) {
      setFormError(result.message)
      return
    }
    navigate('/verify', { state: { email: parsed.data.email } })
  }

  return (
    <AuthLayout
      title="Welcome"
      subtitle="Ready to start your procrastination journey?"
      footer={
        <>
          Already have an account? <TextLink to="/login">Sign in</TextLink>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="Full Name"
          name="name"
          autoComplete="name"
          placeholder="What is your name, procrastinator?"
          maxLength={60}
          error={errors.name}
        />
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
          autoComplete="new-password"
          placeholder="Type here your pass"
          error={errors.password}
        />
        {/* Oks, 2026-12-20: keep the box. Terms and Privacy Policy are underlined as in Paper but are not links until those pages exist. */}
        <Checkbox
          name="terms"
          label={
            <>
              I agree to the <span className={styles.underlined}>Terms of Service</span> and{' '}
              <span className={styles.underlined}>Privacy Policy</span>
            </>
          }
          error={errors.terms}
        />
        <FormError message={formError} />
        <Button type="submit" fullWidth disabled={busy} aria-busy={busy || undefined}>
          Sign up
        </Button>
      </form>
    </AuthLayout>
  )
}

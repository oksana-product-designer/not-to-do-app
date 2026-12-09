import { useState } from 'react'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button } from '../../components/Button/Button.tsx'
import { Checkbox } from '../../components/Checkbox/Checkbox.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import styles from './AuthPreviewPage.module.css'

// Visual check of the auth card built from the base components.
// Not wired to Supabase: the real screens and their copy come with A1 and A2.

export function AuthPreviewPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')

  if (mode === 'signup') {
    return (
      <AuthLayout
        title="Sign up"
        footer={
          <>
            Already have an account?{' '}
            <TextLink href="#login" onClick={(event) => { event.preventDefault(); setMode('login') }}>
              Log in
            </TextLink>
          </>
        }
      >
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          <TextField label="Name" icon="user" autoComplete="name" />
          <TextField label="Email" type="email" icon="mail" autoComplete="email" />
          <TextField label="Password" type="password" icon="lock" autoComplete="new-password" helper="At least 8 characters" />
          <Checkbox
            label={
              <>
                I agree to the <TextLink href="#terms">Terms</TextLink> and <TextLink href="#privacy">Privacy policy</TextLink>
              </>
            }
          />
          <Button type="submit" fullWidth>
            Sign up
          </Button>
        </form>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          No account yet?{' '}
          <TextLink href="#signup" onClick={(event) => { event.preventDefault(); setMode('signup') }}>
            Sign up
          </TextLink>
        </>
      }
    >
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <TextField label="Email" type="email" icon="mail" autoComplete="email" />
        <TextField label="Password" type="password" icon="lock" autoComplete="current-password" />
        <div className={`${styles.between} type-small`}>
          <Checkbox label="Remember me" />
          <TextLink href="#forgot">Forgot password?</TextLink>
        </div>
        <Button type="submit" fullWidth>
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}

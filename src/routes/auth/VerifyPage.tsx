import { useState } from 'react'
import { useLocation } from 'react-router'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout.tsx'
import { Button, ButtonLink } from '../../components/Button/Button.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import { linkErrorFromUrl, resendVerification } from '../../features/auth/authApi'
import { useAuth } from '../../features/auth/authContext'
import styles from './AuthForms.module.css'
import { FormError } from './FormError.tsx'

// PRD A1: "check your inbox" after sign up, and the page the verification
// link opens. Three states: waiting for the click, verified, link expired.

export function VerifyPage() {
  const auth = useAuth()
  const location = useLocation()
  const email = (location.state as { email?: string } | null)?.email
  const [linkError] = useState(() => linkErrorFromUrl())

  if (auth.status === 'loading') return null

  if (linkError && auth.status !== 'signedIn') {
    return (
      <AuthLayout title="This Link Has Expired">
        <p className={`${styles.text} type-body`}>
          Verification links work once, for 1 hour. Sign in with your email and password and we’ll offer a fresh one.
        </p>
        <ButtonLink to="/login" fullWidth>
          Sign in
        </ButtonLink>
      </AuthLayout>
    )
  }

  if (auth.status === 'signedIn') {
    return (
      <AuthLayout title="Email Verified">
        <p className={`${styles.text} type-body`}>Your account is ready. The avoiding can begin.</p>
        <ButtonLink to="/" fullWidth>
          Go to dashboard
        </ButtonLink>
      </AuthLayout>
    )
  }

  return <CheckInbox email={email} />
}

function CheckInbox({ email }: { email: string | undefined }) {
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleResend() {
    if (!email) return
    setBusy(true)
    setError(null)
    const result = await resendVerification(email)
    setBusy(false)
    if (result.ok) setSent(true)
    else setError(result.message)
  }

  return (
    <AuthLayout
      title="Check Your Email"
      subtitle="Your verification link is on its way"
      footer={
        <>
          Wrong email? <TextLink to="/signup">Sign up again</TextLink>
        </>
      }
    >
      <p className={`${styles.text} type-body`}>
        {email ? (
          <>
            We sent a verification link to <strong>{email}</strong>.
          </>
        ) : (
          'We sent a verification link to your email.'
        )}{' '}
        Open it to start using your account. It works for 1 hour.
      </p>
      <FormError message={error} />
      {sent && (
        <p role="status" className={`${styles.text} type-small`}>
          Sent again. Check spam too, just in case.
        </p>
      )}
      {email && (
        <Button variant="secondary" fullWidth disabled={busy} aria-busy={busy || undefined} onClick={handleResend}>
          Send the link again
        </Button>
      )}
    </AuthLayout>
  )
}

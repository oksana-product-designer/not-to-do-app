import { useState } from 'react'
import { Button } from '../../components/Button/Button.tsx'
import { logOut } from '../../features/auth/authApi'
import { useAuth } from '../../features/auth/authContext'
import styles from './HomePage.module.css'

// Placeholder until the Dashboard story replaces it. Log out sits here until
// the header's avatar menu exists (PRD A2).
export function HomePage() {
  const auth = useAuth()
  const [busy, setBusy] = useState(false)
  const name = auth.status === 'signedIn' ? (auth.session.user.user_metadata as { name?: string }).name : undefined

  async function handleLogOut() {
    setBusy(true)
    await logOut()
    setBusy(false)
  }

  return (
    <main className={styles.page}>
      <h1>Not To Do</h1>
      <p>{name ? `Signed in as ${name}.` : 'Signed in.'} The dashboard is under construction. Nothing to avoid here yet.</p>
      <div className={styles.actions}>
        <Button variant="outlined" onClick={handleLogOut} disabled={busy}>
          Log out
        </Button>
      </div>
    </main>
  )
}

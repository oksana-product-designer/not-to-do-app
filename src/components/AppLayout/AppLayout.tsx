import { useQueryClient } from '@tanstack/react-query'
import { Outlet } from 'react-router'
import { logOut } from '../../features/auth/authApi'
import { useProfile } from '../../features/profile/useProfile'
import { TimerProvider } from '../../features/timer/TimerProvider.tsx'
import { Header } from '../Header/Header.tsx'
import { HeaderTimer } from '../Header/HeaderTimer.tsx'
import { Icon } from '../Icon/Icon.tsx'
import styles from './AppLayout.module.css'

// The frame around every signed-in page: background photo, header, content.
export function AppLayout() {
  const queryClient = useQueryClient()
  const profile = useProfile()

  async function handleLogOut() {
    await logOut()
    queryClient.clear()
  }

  return (
    <div className={styles.page}>
      <TimerProvider
        renderError={(message) => (
          <p className={`${styles.error} type-error`}>
            <Icon name="alert" small />
            {message}
          </p>
        )}
      >
        <div className={styles.content}>
          <Header name={profile.data?.name ?? ''} onLogOut={handleLogOut} timer={<HeaderTimer />} />
          <main className={styles.main}>
            <Outlet />
          </main>
        </div>
      </TimerProvider>
    </div>
  )
}

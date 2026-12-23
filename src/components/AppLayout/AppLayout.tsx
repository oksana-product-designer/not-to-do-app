import { useQueryClient } from '@tanstack/react-query'
import { Outlet } from 'react-router'
import { logOut } from '../../features/auth/authApi'
import { useProfile } from '../../features/profile/useProfile'
import { Header } from '../Header/Header.tsx'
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
      <div className={styles.content}>
        <Header name={profile.data?.name ?? ''} onLogOut={handleLogOut} />
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

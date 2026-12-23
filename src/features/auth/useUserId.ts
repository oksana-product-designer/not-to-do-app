import { useAuth } from './authContext'

/**
 * The signed-in person's id. Every query key starts with it, so one person's
 * cached data can never show for the next person who signs in on this browser.
 */
export function useUserId(): string {
  const auth = useAuth()
  if (auth.status !== 'signedIn') throw new Error('useUserId needs a signed-in page')
  return auth.session.user.id
}

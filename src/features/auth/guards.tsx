import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './authContext'

// Route guards. Signed-out people who open an app page go to /login and come
// back to that page after logging in. Signed-in people skip the auth forms.
// While the saved session loads, nothing renders, to avoid a flash of the
// wrong screen.

export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()
  if (auth.status === 'loading') return null
  if (auth.status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  // A reset link signs people in only to set a new password.
  if (auth.recovery) return <Navigate to="/reset" replace />
  return <Outlet />
}

export function PublicOnly() {
  const auth = useAuth()
  const location = useLocation()
  if (auth.status === 'loading') return null
  if (auth.status === 'signedIn') {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={auth.recovery ? '/reset' : (from ?? '/')} replace />
  }
  return <Outlet />
}

import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

// Who is signed in, shared with every screen through <AuthProvider>.
// "loading" lasts until Supabase has read the saved session and any link
// token in the address bar, so guards never redirect too early.

export type AuthState =
  | { status: 'loading'; session: null; recovery: false }
  | { status: 'signedOut'; session: null; recovery: false }
  | {
      status: 'signedIn'
      session: Session
      /** True after a password reset link: the person must set a new password. */
      recovery: boolean
    }

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside <AuthProvider>')
  return state
}

import type { Session } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { openedFromRecoveryLink } from './authApi'
import { AuthContext, type AuthState } from './authContext'

// Listens to Supabase Auth and keeps the current session in React state.
// Sessions are saved in the browser, so they survive restarts until logout
// (PRD A2, src/lib/supabase.ts).

function toState(session: Session | null, recovery: boolean): AuthState {
  return session
    ? { status: 'signedIn', session, recovery }
    : { status: 'signedOut', session: null, recovery: false }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null, recovery: false })

  useEffect(() => {
    let active = true
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      setState((previous) => {
        const recovery =
          event === 'PASSWORD_RECOVERY' || (event !== 'USER_UPDATED' && previous.status === 'signedIn' && previous.recovery)
        return toState(session, recovery)
      })
    })
    // getSession waits for Supabase to finish reading any token in the URL.
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!active) return
        setState((previous) => (previous.status === 'loading' ? toState(session, openedFromRecoveryLink()) : previous))
      })
      .catch(() => {
        if (active) setState((previous) => (previous.status === 'loading' ? toState(null, false) : previous))
      })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

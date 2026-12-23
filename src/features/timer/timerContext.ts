import { createContext, useContext } from 'react'
import type { RunningTimer } from './timerApi'

type Target = { id: string; title: string }

export type Timer = {
  running: RunningTimer | null
  /** Starts this not-to-do, or stops it if it is the one running. */
  toggle: (notToDo: Target) => void
}

export const TimerContext = createContext<Timer | null>(null)

/** The one timer a person can run, shared by every card and the header. */
export function useTimer(): Timer {
  const timer = useContext(TimerContext)
  if (!timer) throw new Error('useTimer must be used inside <TimerProvider>')
  return timer
}

import { useMemo, useState, type ReactNode } from 'react'
import { useRunningTimer, useStartTimer, useStopTimer } from './timerApi'
import { TimerContext, type Timer } from './timerContext'

// Holds the timer for all signed-in pages. Screen readers hear only start and
// stop from here, never the ticking (architecture.md section 8).

type TimerProviderProps = {
  children: ReactNode
  /** Shows a failed start or stop. */
  renderError: (message: string) => ReactNode
}

export function TimerProvider({ children, renderError }: TimerProviderProps) {
  const running = useRunningTimer().data ?? null
  const { mutate: start, isPending: starting, isError: startFailed, reset: resetStart } = useStartTimer()
  const { mutate: stop, isPending: stopping, isError: stopFailed, reset: resetStop } = useStopTimer()
  const [announcement, setAnnouncement] = useState('')
  const busy = starting || stopping

  const timer = useMemo<Timer>(
    () => ({
      running,
      toggle: (notToDo) => {
        // A second press while the first is on its way does nothing.
        if (busy) return
        resetStart()
        resetStop()
        if (running?.notToDoId === notToDo.id) {
          stop(notToDo, { onSuccess: () => setAnnouncement(`Timer stopped: ${notToDo.title}`) })
        } else {
          start(notToDo, { onSuccess: () => setAnnouncement(`Timer started: ${notToDo.title}`) })
        }
      },
    }),
    [running, busy, start, stop, resetStart, resetStop],
  )

  const error = startFailed
    ? 'Couldn’t start the timer. Check your connection and try again.'
    : stopFailed
      ? 'Couldn’t stop the timer, so it’s still counting. Check your connection and try again.'
      : null

  return (
    <TimerContext.Provider value={timer}>
      <div role="status" className="visually-hidden">
        {announcement}
      </div>
      {children}
      <div role="alert">{error && renderError(error)}</div>
    </TimerContext.Provider>
  )
}

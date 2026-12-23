import { useCallback, useSyncExternalStore } from 'react'
import { elapsedMs } from '../../lib/time'
import type { RunningTimer } from './timerApi'

/**
 * The server's time in whole seconds, redrawn each second while `timer` runs
 * (0 when none does). Every tick reads the clock again instead of counting
 * ticks, so it never drifts and is right after the laptop sleeps
 * (architecture.md 6.3).
 */
export function useServerNow(timer: RunningTimer | null): number {
  const startedAt = timer?.startedAt
  const offset = timer?.clockOffset ?? 0

  const elapsed = useCallback(
    () => (startedAt === undefined ? 0 : elapsedMs(startedAt, Date.now() + offset)),
    [startedAt, offset],
  )

  // Wakes up just as the next second begins, then again for the one after.
  const subscribe = useCallback(
    (redraw: () => void) => {
      if (startedAt === undefined) return () => undefined
      let timeout: ReturnType<typeof setTimeout>
      const waitForNextSecond = () => {
        timeout = setTimeout(() => {
          redraw()
          waitForNextSecond()
        }, 1000 - (elapsed() % 1000))
      }
      waitForNextSecond()
      return () => clearTimeout(timeout)
    },
    [startedAt, elapsed],
  )

  const seconds = useSyncExternalStore(subscribe, () => Math.floor(elapsed() / 1000))
  return startedAt === undefined ? 0 : startedAt + seconds * 1000
}

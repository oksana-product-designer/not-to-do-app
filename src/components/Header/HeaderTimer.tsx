import { useTimer } from '../../features/timer/timerContext'
import { useServerNow } from '../../features/timer/useServerNow'
import { elapsedMs } from '../../lib/time'
import { TimerButton } from '../TimerButton/TimerButton.tsx'

// design.md 6.3: the running timer in the header, only while one runs, so it
// can be stopped from any page.
export function HeaderTimer() {
  const { running, toggle } = useTimer()
  const now = useServerNow(running)
  if (!running) return null
  return (
    <TimerButton
      notToDo={running.title}
      elapsed={elapsedMs(running.startedAt, now)}
      onClick={() => toggle({ id: running.notToDoId, title: running.title })}
    />
  )
}

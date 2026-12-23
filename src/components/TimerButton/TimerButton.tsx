import type { ButtonHTMLAttributes } from 'react'
import { formatTimer } from '../../lib/time'
import styles from './TimerButton.module.css'

// design.md 6.2. Idle: "Start avoiding" and a play triangle. Running: red,
// with the time and a stop square. One button for both, so keyboard focus
// stays put when it is pressed.

type TimerButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'title'> & {
  /** Title of the not-to-do, for screen readers: "Start avoiding Expense report". */
  notToDo: string
  /** Milliseconds on the clock while running, or null when idle. */
  elapsed: number | null
}

export function TimerButton({ notToDo, elapsed, ...rest }: TimerButtonProps) {
  const running = elapsed !== null
  return (
    <button
      type="button"
      className={`${styles.button} ${running ? `${styles.running} type-number-timer` : 'type-button'}`}
      aria-label={`${running ? 'Stop' : 'Start avoiding'} ${notToDo}`}
      aria-pressed={running}
      {...rest}
    >
      {running ? formatTimer(elapsed) : 'Start avoiding'}
      <svg viewBox="0 0 10 12" className={styles.icon} aria-hidden="true" focusable="false">
        {running ? <path d="M0 1h10v10H0z" /> : <path d="M0 0l10 6-10 6z" />}
      </svg>
    </button>
  )
}

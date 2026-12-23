import type { ButtonHTMLAttributes } from 'react'
import styles from './TimerButton.module.css'

// design.md 6.2, idle state. Running (red, with the time) joins with story T1.

type TimerButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'title'> & {
  /** Title of the not-to-do, for screen readers: "Start avoiding Expense report". */
  notToDo: string
}

export function TimerButton({ notToDo, ...rest }: TimerButtonProps) {
  return (
    <button type="button" className={`${styles.button} type-button`} aria-label={`Start avoiding ${notToDo}`} {...rest}>
      Start avoiding
      <svg viewBox="0 0 10 12" className={styles.play} aria-hidden="true" focusable="false">
        <path d="M0 0l10 6-10 6z" />
      </svg>
    </button>
  )
}

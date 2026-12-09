import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon.tsx'
import styles from './Checkbox.module.css'

// design.md 6.15. Real checkbox, 20px box with a 4px radius, label 8px to the
// right. The whole 44px row is the hit area. The label can hold links
// ("I agree to the Terms").

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  /** Error under the row, for a required box such as Terms. */
  error?: string
}

export function Checkbox({ label, error, id, className, ...rest }: CheckboxProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div className={className}>
      <label htmlFor={inputId} className={styles.row}>
        <span className={styles.box}>
          <input
            id={inputId}
            type="checkbox"
            className={[styles.input, error ? styles.invalid : ''].filter(Boolean).join(' ')}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            {...rest}
          />
          <Icon name="check" className={styles.tick} />
        </span>
        <span className="type-small">{label}</span>
      </label>
      {error && (
        <p id={errorId} className={`${styles.error} type-error`}>
          <Icon name="alert" small />
          {error}
        </p>
      )}
    </div>
  )
}

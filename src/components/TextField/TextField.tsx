import { useId, useState, type InputHTMLAttributes } from 'react'
import { IconButton } from '../Button/Button.tsx'
import { Icon, type IconName } from '../Icon/Icon.tsx'
import styles from './TextField.module.css'

// design.md 6.15. Label above a 44px pill input, optional icon on the left,
// a hint or an error under it. Password fields get a show/hide eye.

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label: string
  /** 24px icon inside the field, on the left. */
  icon?: IconName
  /** Hint under the field, such as "At least 8 characters". */
  helper?: string
  /** Error under the field. Turns the border red and marks the input invalid. */
  error?: string
}

export function TextField({ label, icon, helper, error, type = 'text', id, className, disabled, ...rest }: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const noteId = `${inputId}-note`
  const isPassword = type === 'password'
  const [showPassword, setShowPassword] = useState(false)
  const note = error ?? helper

  return (
    <div className={[styles.field, className ?? ''].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className="type-input-label">
        {label}
      </label>
      <div
        className={[
          styles.control,
          icon ? styles.withIcon : '',
          isPassword ? styles.withToggle : '',
          error ? styles.invalid : '',
          disabled ? styles.disabled : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon && <Icon name={icon} className={styles.icon} />}
        <input
          id={inputId}
          type={isPassword && showPassword ? 'text' : type}
          className={`${styles.input} type-input`}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          disabled={disabled}
          {...rest}
        />
        {isPassword && (
          <IconButton
            icon={showPassword ? 'eyeOff' : 'eye'}
            label="Show password"
            aria-pressed={showPassword}
            className={styles.toggle}
            onClick={() => setShowPassword((shown) => !shown)}
            disabled={disabled}
          />
        )}
      </div>
      {error ? (
        <p id={noteId} className={`${styles.note} type-error`}>
          <Icon name="alert" small />
          {error}
        </p>
      ) : (
        helper && (
          <p id={noteId} className={`${styles.note} type-helper`}>
            {helper}
          </p>
        )
      )}
    </div>
  )
}

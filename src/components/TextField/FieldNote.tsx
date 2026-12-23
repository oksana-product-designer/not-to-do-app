import { Icon } from '../Icon/Icon.tsx'
import styles from './TextField.module.css'

// The line under a field: an error with an icon, else the hint, else nothing.
export function FieldNote({ id, error, helper }: { id: string; error?: string; helper?: string }) {
  if (error) {
    return (
      <p id={id} className={`${styles.note} type-error`}>
        <Icon name="alert" small />
        {error}
      </p>
    )
  }
  return helper ? (
    <p id={id} className={`${styles.note} type-helper`}>
      {helper}
    </p>
  ) : null
}

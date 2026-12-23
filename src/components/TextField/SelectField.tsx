import { useId, type SelectHTMLAttributes } from 'react'
import { Icon } from '../Icon/Icon.tsx'
import { FieldNote } from './FieldNote.tsx'
import styles from './TextField.module.css'

// design.md 6.15. The browser's own select in the 44px pill.
type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  helper?: string
}

export function SelectField({ label, helper, id, children, ...rest }: SelectFieldProps) {
  const autoId = useId()
  const selectId = id ?? autoId
  const noteId = `${selectId}-note`
  return (
    <div className={styles.field}>
      <label htmlFor={selectId} className="type-input-label">
        {label}
      </label>
      <div className={styles.control}>
        <select
          id={selectId}
          className={`${styles.input} ${styles.select} type-input`}
          aria-describedby={helper ? noteId : undefined}
          {...rest}
        >
          {children}
        </select>
        <Icon name="chevronDown" className={styles.chevron} />
      </div>
      <FieldNote id={noteId} helper={helper} />
    </div>
  )
}

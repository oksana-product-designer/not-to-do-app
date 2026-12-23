import { useId, useState, type KeyboardEvent } from 'react'
import { FieldNote } from '../../components/TextField/FieldNote.tsx'
import { Icon } from '../../components/Icon/Icon.tsx'
import fieldStyles from '../../components/TextField/TextField.module.css'
import styles from './ActivityPicker.module.css'
import type { Activity } from './useActivities'

// PRD I1: a searchable list of Instead activities. Follows the standard
// combobox pattern: type to search, arrows to move, Enter to pick, Escape to
// close. "Create {name}" (I2) joins with its own story.

type ActivityPickerProps = {
  label: string
  /** Name of the form field that carries the picked activity's id. */
  name: string
  activities: Activity[]
  error?: string
}

export function ActivityPicker({ label, name, activities, error }: ActivityPickerProps) {
  const id = useId()
  const listId = `${id}-list`
  const noteId = `${id}-note`
  const [picked, setPicked] = useState<Activity | null>(null)
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  // With a picked activity's own name in the field, show the whole list again.
  const search = text === picked?.name ? '' : text.trim().toLowerCase()
  const matches = activities.filter((activity) => activity.name.toLowerCase().includes(search))

  function show(index = 0) {
    setActive(index)
    setOpen(true)
  }

  function pick(activity: Activity) {
    setPicked(activity)
    setText(activity.name)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step) {
      event.preventDefault()
      if (!open) show()
      else if (matches.length) setActive((active + step + matches.length) % matches.length)
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      const activity = matches[active]
      if (activity) pick(activity)
    } else if (event.key === 'Escape' && open) {
      // Closes the list only, not the dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  function handleBlur() {
    setOpen(false)
    // Emptied: nothing picked. Half-typed: back to the last pick.
    if (text.trim() === '') setPicked(null)
    else setText(picked?.name ?? '')
  }

  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className="type-input-label">
        {label}
      </label>
      <div className={styles.anchor}>
        <div className={[fieldStyles.control, error ? fieldStyles.invalid : ''].filter(Boolean).join(' ')}>
          {picked && text === picked.name && (
            <span className={styles.emoji} aria-hidden="true">
              {picked.emoji}
            </span>
          )}
          <input
            id={id}
            type="text"
            role="combobox"
            className={`${fieldStyles.input} ${styles.input} type-input`}
            placeholder="What will you do instead?"
            autoComplete="off"
            value={text}
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? noteId : undefined}
            onChange={(event) => {
              setText(event.target.value)
              show()
            }}
            onClick={() => show()}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
          />
          <Icon name="chevronDown" className={fieldStyles.chevron} />
        </div>
        {/* Pressing in the list must not blur the field before the click lands. */}
        {open && (
          <div className={styles.popup} onMouseDown={(event) => event.preventDefault()}>
            <ul id={listId} role="listbox" aria-label={label} className={styles.list}>
              {matches.map((activity, index) => (
                <li
                  key={activity.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={activity.id === picked?.id}
                  data-active={index === active || undefined}
                  ref={index === active ? (node) => node?.scrollIntoView?.({ block: 'nearest' }) : undefined}
                  className={`${styles.option} type-value`}
                  onClick={() => pick(activity)}
                >
                  <span className={styles.optionEmoji} aria-hidden="true">
                    {activity.emoji}
                  </span>
                  {activity.name}
                </li>
              ))}
            </ul>
            {matches.length === 0 && (
              <p role="status" className={`${styles.none} type-label`}>
                Nothing by that name. Try another word.
              </p>
            )}
          </div>
        )}
      </div>
      <input type="hidden" name={name} value={picked?.id ?? ''} />
      <FieldNote id={noteId} error={error} />
    </div>
  )
}

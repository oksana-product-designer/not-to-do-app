import styles from './Divider.module.css'

// A 1px rule between parts of a card. With a label ("or"), the label sits in
// the middle of the line.

type DividerProps = { label?: string; className?: string }

export function Divider({ label, className }: DividerProps) {
  if (!label) return <hr className={[styles.rule, className ?? ''].filter(Boolean).join(' ')} />
  return (
    <div role="separator" className={[styles.labelled, 'type-caption', className ?? ''].filter(Boolean).join(' ')}>
      {label}
    </div>
  )
}

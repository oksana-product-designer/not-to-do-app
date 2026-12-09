import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Callout.module.css'

// Info note inside a card or dialog (Paper "Callout"): pale yellow,
// 16px radius. Optional heading over the text.
// Add role="status" when it appears after an action ("Check your email").

type CalloutProps = HTMLAttributes<HTMLDivElement> & {
  title?: string
  children: ReactNode
}

export function Callout({ title, children, className, ...rest }: CalloutProps) {
  return (
    <div className={[styles.callout, className ?? ''].filter(Boolean).join(' ')} {...rest}>
      {title && <p className="type-heading-s">{title}</p>}
      <div className="type-small">{children}</div>
    </div>
  )
}

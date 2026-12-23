import type { ReactNode } from 'react'
import styles from './PageHeader.module.css'

// design.md 6.7. Greeting, centred page title (the page's only h1), action.
type PageHeaderProps = {
  title: string
  greeting?: ReactNode
  action?: ReactNode
}

export function PageHeader({ title, greeting, action }: PageHeaderProps) {
  return (
    <div className={styles.row}>
      <div className={styles.greeting}>{greeting}</div>
      <h1 className={`${styles.title} type-title-page`}>{title}</h1>
      <div className={styles.action}>{action}</div>
    </div>
  )
}

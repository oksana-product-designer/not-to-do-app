import { useId, type ReactNode } from 'react'
import styles from './AuthLayout.module.css'

// design.md 6.14: sign up, log in and password reset sit in the dialog shell,
// centred on the sky-and-hills background, without a scrim.
// The card title is the page's only <h1>.

type AuthLayoutProps = {
  title: string
  /** One line under the title, such as "Welcome back." */
  subtitle?: ReactNode
  children: ReactNode
  /** Line under the card's form, such as "No account yet? Sign up". */
  footer?: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const titleId = useId()
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby={titleId}>
        <header className={styles.header}>
          <h1 id={titleId} className="type-title-section">
            {title}
          </h1>
          {subtitle && <p className="type-body-muted">{subtitle}</p>}
        </header>
        {children}
        {footer && <div className={`${styles.footer} type-small`}>{footer}</div>}
      </section>
    </main>
  )
}

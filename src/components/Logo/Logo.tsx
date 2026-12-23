import { Link } from 'react-router'
import styles from './Logo.module.css'

// Placeholder drawn from Paper's header until the real logo exists
// (design.md 6.4). Links to the dashboard.
export function Logo() {
  return (
    <Link to="/" className={styles.logo}>
      <span className={`${styles.mark} type-button`} aria-hidden="true">
        NT
      </span>
      <span className="type-heading-s">Not To Do</span>
    </Link>
  )
}

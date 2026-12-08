import { Link } from 'react-router'
import styles from '../home/HomePage.module.css'

export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <h1>Page not found</h1>
      <p>
        This page doesn’t exist. <Link to="/">Go to the start</Link>
      </p>
    </main>
  )
}

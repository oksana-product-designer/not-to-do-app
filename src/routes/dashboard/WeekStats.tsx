import { formatTracked } from '../../lib/time'
import styles from './DashboardPage.module.css'

// The two blocks beside today's list (design.md 6.12 and 6.13), in their empty
// state. Nothing can be tracked before the timer (T1), so zero is the true
// number; stories D2 and D3 connect them to the weekly stats.

export function YourActivity() {
  return (
    <section className={styles.activity} aria-labelledby="your-activity">
      <div className={styles.activityHeader}>
        <h2 id="your-activity" className="type-heading-s">
          Your Activity
        </h2>
        <span className={styles.activityIcon} aria-hidden="true">
          📊
        </span>
      </div>
      <p className="type-label">Nothing avoided yet this week.</p>
    </section>
  )
}

export function WeekTotal() {
  return (
    <section className={styles.total} aria-label="Week total">
      <p className="type-number-xl">{formatTracked(0)}</p>
      <p className="type-body-medium">Total Procrastination Hours this week</p>
    </section>
  )
}

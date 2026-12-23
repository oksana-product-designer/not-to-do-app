import styles from './DashboardPage.module.css'

// The two blocks beside today's list (design.md 6.12 and 6.13). Time can be
// tracked now, so a zero here would be wrong: they say "soon" until stories D2
// and D3 connect them to the weekly stats.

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
      <p className="type-label">Your top three arrive soon.</p>
    </section>
  )
}

export function WeekTotal() {
  return (
    <section className={styles.total} aria-label="Week total">
      <p className="type-number-xl">Soon</p>
      <p className="type-body-medium">Total Procrastination Hours this week</p>
    </section>
  )
}

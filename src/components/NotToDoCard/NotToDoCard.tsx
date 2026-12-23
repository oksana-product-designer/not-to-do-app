import type { ReactNode } from 'react'
import type { NotToDo } from '../../features/notToDos/notToDosApi'
import { formatEstimate, formatTracked, formatWhen, trackedMinutes } from '../../lib/time'
import { Tag } from '../Tag/Tag.tsx'
import { TimerButton } from '../TimerButton/TimerButton.tsx'
import styles from './NotToDoCard.module.css'

// design.md 6.8 and 6.9. Three blocks split by rules: title and project,
// the three fields, tracked time and the timer button.

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <dt className="type-label">{label}:</dt>
      <dd className="type-value">{children}</dd>
    </div>
  )
}

export function NotToDoCard({ notToDo, today }: { notToDo: NotToDo; today: Date }) {
  const { title, project, activity, when_at, estimate_minutes } = notToDo
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <h2 className={`${styles.title} type-title-card`} title={title}>
          {title}
        </h2>
        {project && <Tag>{project.name}</Tag>}
      </div>
      <dl className={styles.fields}>
        <Field label="When">{when_at ? formatWhen(new Date(when_at), today) : 'Whenever'}</Field>
        <Field label="Instead">
          <span className={styles.emoji} aria-hidden="true">
            {activity.emoji}
          </span>{' '}
          {activity.name}
        </Field>
        <Field label="Estimation">{estimate_minutes ? formatEstimate(estimate_minutes) : 'None'}</Field>
      </dl>
      <div className={styles.bottom}>
        <p className={styles.tracked}>
          <span className="type-number-s">{formatTracked(trackedMinutes(notToDo))}</span>{' '}
          <span className="type-label">tracked</span>
        </p>
        {/* Disabled until story T1 adds the timer. */}
        <TimerButton notToDo={title} disabled />
      </div>
    </article>
  )
}

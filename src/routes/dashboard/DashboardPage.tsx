import { useState } from 'react'
import { Outlet } from 'react-router'
import { Avatar } from '../../components/Avatar/Avatar.tsx'
import { Button, ButtonLink } from '../../components/Button/Button.tsx'
import { NotToDoCard } from '../../components/NotToDoCard/NotToDoCard.tsx'
import { PageHeader } from '../../components/PageHeader/PageHeader.tsx'
import { useTodaysNotToDos } from '../../features/notToDos/notToDosApi'
import { useProfile } from '../../features/profile/useProfile'
import { useTimer } from '../../features/timer/timerContext'
import { formatWhen, isSameDay } from '../../lib/time'
import { useToday } from '../../lib/useToday'
import styles from './DashboardPage.module.css'
import type { DashboardContext } from './NewNotToDoDialog.tsx'
import { WeekTotal, YourActivity } from './WeekStats.tsx'

// PRD D1. The "New Not-to-do" dialog (N1) has its own address and opens over
// this page through <Outlet>.

/** Tells people where a not-to-do went when it isn't on today's list. */
function savedMessage(when: Date | null): string {
  if (!when) return 'Saved without a date, so it’s not on today’s list.'
  return `Saved for ${formatWhen(when, new Date())}, so it’s not on today’s list.`
}

export function DashboardPage() {
  const today = useToday()
  const profile = useProfile()
  const timer = useTimer()
  const notToDos = useTodaysNotToDos(today)
  const [notice, setNotice] = useState<string | null>(null)
  const firstName = profile.data?.name.split(/\s+/)[0]

  const context: DashboardContext = {
    onSaved: (when) => setNotice(when && isSameDay(when, new Date()) ? null : savedMessage(when)),
  }

  return (
    <>
      <PageHeader
        title="Today’s Not-to-do’s"
        greeting={
          <>
            <Avatar size="medium" emoji="🤖" />
            {firstName && <p className="type-body-medium">Hi, {firstName}!</p>}
          </>
        }
        action={
          <ButtonLink to="/not-to-dos/new" icon="plus">
            New Not-to-do
          </ButtonLink>
        }
      />
      <div className={styles.columns}>
        <section className={styles.today} aria-label="Today’s list">
          <div role="status" className={styles.notice}>
            {notice && <p className={`${styles.message} type-small`}>{notice}</p>}
          </div>
          {notToDos.isPending && <p className={`${styles.message} type-small`}>Loading today’s list.</p>}
          {notToDos.isError && !notToDos.data && (
            <div className={styles.panel} role="alert">
              <p className="type-body">Couldn’t load today’s list. Check your connection and try again.</p>
              <Button variant="outlined" size="compact" onClick={() => notToDos.refetch()}>
                Try again
              </Button>
            </div>
          )}
          {notToDos.data?.length === 0 && (
            <div className={styles.panel}>
              <p className="type-body">Nothing to avoid today. Add something worth putting off.</p>
              <ButtonLink to="/not-to-dos/new" variant="outlined" size="compact">
                Add a not-to-do
              </ButtonLink>
            </div>
          )}
          {!!notToDos.data?.length && (
            <ul className={styles.list}>
              {notToDos.data.map((notToDo) => (
                <li key={notToDo.id}>
                  <NotToDoCard notToDo={notToDo} today={today} timer={timer} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <YourActivity />
        <WeekTotal />
      </div>
      <Outlet context={context} />
    </>
  )
}

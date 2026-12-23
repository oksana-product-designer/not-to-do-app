import { useState, type ReactNode } from 'react'
import { Avatar } from '../../components/Avatar/Avatar.tsx'
import { Button, ButtonLink, IconButton } from '../../components/Button/Button.tsx'
import { Callout } from '../../components/Callout/Callout.tsx'
import { Checkbox } from '../../components/Checkbox/Checkbox.tsx'
import { Divider } from '../../components/Divider/Divider.tsx'
import { Dialog } from '../../components/Dialog/Dialog.tsx'
import { Header } from '../../components/Header/Header.tsx'
import { NotToDoCard } from '../../components/NotToDoCard/NotToDoCard.tsx'
import { Tag } from '../../components/Tag/Tag.tsx'
import { SelectField } from '../../components/TextField/SelectField.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { TextLink } from '../../components/TextLink/TextLink.tsx'
import { TimerButton } from '../../components/TimerButton/TimerButton.tsx'
import type { NotToDo } from '../../features/notToDos/notToDosApi'
import styles from './ComponentsPage.module.css'

// A page for checking components by eye, not linked from the app.
// Every state that needs a mouse (hover, pressed) can be tried live here.

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.group}>
      <h2 className="type-heading-l">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <p className="type-caption">{label}</p>
      <div className={styles.items}>{children}</div>
    </div>
  )
}

const textStyles = [
  ['title-page', 'Today’s Not-to-do’s'],
  ['title-section', 'Log in'],
  ['heading-l', 'Delete this not-to-do?'],
  ['heading-m', 'Planning to Avoid'],
  ['heading-s', 'Your Activity'],
  ['title-card', 'Prototype for usability testing'],
  ['number-xl', '47h 30m'],
  ['number-l', '1,204'],
  ['number-m', '4h'],
  ['number-s', '3h 12m'],
  ['body', 'Procrastination is a serious metric. We track it.'],
  ['body-medium', 'Hi, Jonathan'],
  ['body-muted', 'Up 15% on last week'],
  ['small', 'Secondary paragraph text'],
  ['label', 'When:'],
  ['value', 'Today, 2:00 PM'],
  ['button', 'Start avoiding'],
  ['nav', 'Projects'],
  ['input', 'Typed text'],
  ['input-label', 'Email'],
  ['helper', 'At least 8 characters'],
  ['error', 'Enter an email address'],
  ['caption', '12 Dec, 9:41'],
  ['tag', 'Redesign'],
  ['badge', 'Sample'],
  ['overline', 'Users'],
] as const

const sampleDay = new Date(2026, 11, 23)
const sampleNotToDo: NotToDo = {
  id: 'sample',
  title: 'Authorisation Flow',
  when_at: new Date(2026, 11, 23, 16, 30).toISOString(),
  estimate_minutes: 60,
  status: 'planning',
  activity: { name: 'Online shopping', emoji: '🛍️' },
  project: { name: 'Project Unicorn Party' },
  sessions: [{ started_at: '2026-12-22T10:00:00Z', ended_at: '2026-12-22T13:12:00Z' }],
  time_adjustments: [],
}

const noTimer = { running: null, toggle: () => undefined }

function DialogSample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Open dialog
      </Button>
      {open && (
        <Dialog title="Dialog" onClose={() => setOpen(false)}>
          <p className="type-body">Escape or the X closes it, and focus returns to the button.</p>
        </Dialog>
      )}
    </>
  )
}

export function ComponentsPage() {
  return (
    <main className={styles.page}>
      <meta name="robots" content="noindex" />
      <header className={styles.intro}>
        <h1 className="type-title-page">Components</h1>
        <p className="type-body-muted">
          Preview of tokens.css and the base components. Hover, press and Tab through them. See also the{' '}
          <TextLink to="/_components/auth">auth card examples</TextLink>.
        </p>
      </header>

      <Group title="Text styles">
        <dl className={styles.styles}>
          {textStyles.map(([name, sample]) => (
            <div key={name} className={styles.styleRow}>
              <dt className="type-caption">{name}</dt>
              <dd className={`type-${name}`}>{sample}</dd>
            </div>
          ))}
        </dl>
      </Group>

      <Group title="Button">
        <Row label="Default, 56px">
          <Button>Start avoiding</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="outlined">Edit</Button>
          <Button variant="danger">Delete</Button>
          <Button disabled>Disabled</Button>
        </Row>
        <Row label="Compact, 44px">
          <Button size="compact">Start avoiding</Button>
          <Button size="compact" variant="secondary">
            Cancel
          </Button>
          <Button size="compact" variant="outlined">
            Edit
          </Button>
          <Button size="compact" variant="danger">
            Delete
          </Button>
          <Button size="compact" disabled>
            Disabled
          </Button>
        </Row>
        <Row label="With icon, as a link, icon only">
          <Button icon="plus">New Not-to-do</Button>
          <ButtonLink to="/_components/auth" variant="outlined">
            Go to auth examples
          </ButtonLink>
          <IconButton icon="close" label="Close" />
        </Row>
      </Group>

      <Group title="Text field">
        <div className={styles.fields}>
          <TextField label="Email" type="email" placeholder="you@work.com" icon="mail" />
          <TextField label="Email" type="email" defaultValue="jonathan@work.com" icon="mail" />
          <TextField label="Password" type="password" defaultValue="avoiding123" icon="lock" helper="At least 8 characters" />
          <TextField label="Email" type="email" defaultValue="jonathan@work" icon="mail" error="Enter an email address like name@work.com" />
          <TextField label="Name" placeholder="Jonathan" />
          <TextField label="Email" type="email" defaultValue="jonathan@work.com" icon="mail" disabled />
        </div>
      </Group>

      <Group title="Select">
        <div className={styles.fields}>
          <SelectField label="Project">
            <option>No project</option>
            <option>Waffle Cone Project</option>
          </SelectField>
        </div>
      </Group>

      <Group title="Header">
        <Header name="Jonathan Smith" onLogOut={() => undefined} />
      </Group>

      <Group title="Not-to-do card">
        <div className={styles.narrow}>
          <NotToDoCard notToDo={sampleNotToDo} today={sampleDay} timer={noTimer} />
        </div>
      </Group>

      <Group title="Tag, timer button, avatar, dialog">
        <div className={styles.items}>
          <Tag>Waffle Cone Project</Tag>
          <TimerButton notToDo="a sample" elapsed={null} />
          <TimerButton notToDo="a running sample" elapsed={2_530_000} />
          <Avatar size="small" name="Jonathan Smith" />
          <Avatar size="medium" emoji="🤖" />
          <DialogSample />
        </div>
      </Group>

      <Group title="Checkbox">
        <Row label="Off, on, error, disabled">
          <Checkbox label="Remember me" />
          <Checkbox label="Remember me" defaultChecked />
          <Checkbox
            label={
              <>
                I agree to the <TextLink href="#terms">Terms</TextLink>
              </>
            }
            error="Tick this to continue"
          />
          <Checkbox label="Disabled" disabled />
        </Row>
      </Group>

      <Group title="Text link">
        <p className="type-body">
          Inline <TextLink href="#link">text link</TextLink> in body text, and a small one:{' '}
          <span className="type-small">
            <TextLink href="#forgot">Forgot password?</TextLink>
          </span>
        </p>
      </Group>

      <Group title="Callout and divider">
        <div className={styles.narrow}>
          <Callout title="Check your email">We sent a link to jonathan@work.com. It works for 1 hour.</Callout>
          <Divider />
          <Divider label="or" />
        </div>
      </Group>
    </main>
  )
}

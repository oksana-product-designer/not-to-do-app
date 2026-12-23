import { useState, type FormEvent } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import { Button } from '../../components/Button/Button.tsx'
import { Dialog } from '../../components/Dialog/Dialog.tsx'
import { SelectField } from '../../components/TextField/SelectField.tsx'
import { TextField } from '../../components/TextField/TextField.tsx'
import { ActivityPicker } from '../../features/activities/ActivityPicker.tsx'
import { useActivities } from '../../features/activities/useActivities'
import { fieldErrors, type FieldErrors } from '../../features/auth/schemas'
import { useCreateNotToDo } from '../../features/notToDos/notToDosApi'
import { notToDoSchema, type NotToDoInput } from '../../features/notToDos/schema'
import { useProjects } from '../../features/projects/useProjects'
import { nextHourToday, toDateTimeInput } from '../../lib/time'
import { FormError } from '../auth/FormError.tsx'
import styles from './NewNotToDoDialog.module.css'

// PRD N1. Fields and order from design.md 6.14. When starts at the next full
// hour today, so a new not-to-do lands on the list the person is looking at.

export type DashboardContext = { onSaved: (when: Date | null) => void }

export function NewNotToDoDialog() {
  const navigate = useNavigate()
  const { onSaved } = useOutletContext<DashboardContext>()
  const activities = useActivities()
  const projects = useProjects()
  const create = useCreateNotToDo()
  const [errors, setErrors] = useState<FieldErrors<NotToDoInput>>({})
  const [defaultWhen] = useState(() => toDateTimeInput(nextHourToday(new Date())))

  const close = () => navigate('/', { replace: true })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const text = (name: keyof NotToDoInput) => String(new FormData(form).get(name) ?? '')
    const when = form.elements.namedItem('when')
    const parsed = notToDoSchema.safeParse({
      projectId: text('projectId'),
      title: text('title'),
      // A half-filled date reads as empty; the browser flags it as bad input.
      when: when instanceof HTMLInputElement && when.validity.badInput ? 'incomplete' : text('when'),
      activityId: text('activityId'),
      hours: text('hours'),
      minutes: text('minutes'),
    })
    if (!parsed.success) {
      setErrors(fieldErrors<NotToDoInput>(parsed.error))
      return
    }
    setErrors({})
    create.mutate(parsed.data, {
      onSuccess: () => {
        onSaved(parsed.data.when)
        close()
      },
    })
  }

  const failed = create.isError
    ? 'Couldn’t save this. Check your connection and try again.'
    : activities.isError
      ? 'Couldn’t load the Instead list. Check your connection, then close this and open it again.'
      : null

  return (
    <Dialog title="New Not-to-do" onClose={close}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <SelectField label="Project" name="projectId">
          <option value="">No project</option>
          {projects.data?.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Title"
          name="title"
          placeholder="What are you avoiding?"
          autoComplete="off"
          maxLength={120}
          error={errors.title}
          data-autofocus
        />
        <TextField label="When" name="when" type="datetime-local" defaultValue={defaultWhen} error={errors.when} />
        <ActivityPicker label="Instead" name="activityId" activities={activities.data ?? []} error={errors.activityId} />
        <fieldset className={styles.estimation}>
          <legend className="type-input-label">Estimation</legend>
          <TextField label="Hours" name="hours" inputMode="numeric" placeholder="0" autoComplete="off" error={errors.hours} />
          <TextField label="Minutes" name="minutes" inputMode="numeric" placeholder="0" autoComplete="off" error={errors.minutes} />
        </fieldset>
        <FormError message={failed} />
        <div className={styles.actions}>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" icon="plus" disabled={create.isPending} aria-busy={create.isPending || undefined}>
            Add New Not-to-do
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

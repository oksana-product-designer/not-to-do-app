import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { dayRange } from '../../lib/time'
import { useUserId } from '../auth/useUserId'
import type { NotToDoValues } from './schema'

// Everything a card shows, in one request. Row level security limits it to
// the signed-in person's rows.
const CARD_FIELDS = `
  id, title, when_at, estimate_minutes, status,
  activity:activities (name, emoji),
  project:projects (name),
  sessions (started_at, ended_at),
  time_adjustments (minutes)
` as const

async function fetchToday(today: Date) {
  const { start, end } = dayRange(today)
  const running = await supabase.from('sessions').select('not_to_do_id').is('ended_at', null)
  if (running.error) throw running.error

  const isToday = `and(when_at.gte."${start.toISOString()}",when_at.lt."${end.toISOString()}")`
  const isRunning = running.data.map((session) => `id.eq.${session.not_to_do_id}`)
  const { data, error } = await supabase
    .from('not_to_dos')
    .select(CARD_FIELDS)
    .is('archived_at', null)
    .or([isToday, ...isRunning].join(','))
    .order('when_at', { nullsFirst: false })
    .order('created_at')
  if (error) throw error
  return data
}

export type NotToDo = Awaited<ReturnType<typeof fetchToday>>[number]

/** PRD D1: When is today, plus anything with a running timer. Earliest first. */
export function useTodaysNotToDos(today: Date) {
  const userId = useUserId()
  return useQuery({
    queryKey: [userId, 'notToDos', 'today', today.toISOString()],
    queryFn: () => fetchToday(today),
    // Re-read on focus together with the timer, so card and header agree.
    staleTime: 0,
  })
}

/** PRD N1. New rows start in Planning to Avoid, the database default. */
export function useCreateNotToDo() {
  const userId = useUserId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (values: NotToDoValues) => {
      const { error } = await supabase.from('not_to_dos').insert({
        title: values.title,
        project_id: values.projectId,
        activity_id: values.activityId,
        when_at: values.when?.toISOString() ?? null,
        estimate_minutes: values.estimateMinutes,
      })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [userId, 'notToDos'] }),
  })
}

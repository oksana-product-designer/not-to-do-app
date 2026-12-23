import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useUserId } from '../auth/useUserId'
import type { NotToDo } from '../notToDos/notToDosApi'

// The three timer calls (architecture.md 6.3). The start time lives in the
// database; the browser only works out how long ago it was.

export type RunningTimer = {
  notToDoId: string
  title: string
  /** Milliseconds since 1970, by the server's clock. */
  startedAt: number
  /** Server clock minus this computer's clock, in milliseconds. */
  clockOffset: number
}

type Row = { not_to_do_id: string; title: string; started_at: string; server_now: string }
type Answer = { data: Row[] | null; error: Error | null }

async function readTimer(call: () => PromiseLike<Answer>): Promise<RunningTimer | null> {
  const sent = Date.now()
  const { data, error } = await call()
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  // The server read its clock about halfway between sending and receiving.
  const halfway = (sent + Date.now()) / 2
  return {
    notToDoId: row.not_to_do_id,
    title: row.title,
    startedAt: Date.parse(row.started_at),
    clockOffset: Date.parse(row.server_now) - halfway,
  }
}

const timerKey = (userId: string) => [userId, 'timer']
const listsKey = (userId: string) => [userId, 'notToDos']

/** The running timer, or null. Always re-read on focus: another device may have changed it (T4). */
export function useRunningTimer() {
  const userId = useUserId()
  return useQuery({
    queryKey: timerKey(userId),
    queryFn: () => readTimer(() => supabase.rpc('running_timer')),
    staleTime: 0,
  })
}

export function useStartTimer() {
  const userId = useUserId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (notToDo: { id: string; title: string }) => {
      const timer = await readTimer(() => supabase.rpc('start_timer', { p_not_to_do_id: notToDo.id }))
      if (!timer) throw new Error('start_timer returned no timer')
      return timer
    },
    onMutate: () => queryClient.cancelQueries({ queryKey: timerKey(userId) }),
    onSuccess: (timer) => {
      closeCachedSession(queryClient, userId, new Date(timer.startedAt).toISOString())
      queryClient.setQueryData(timerKey(userId), timer)
      void queryClient.invalidateQueries({ queryKey: listsKey(userId) })
    },
  })
}

export function useStopTimer() {
  const userId = useUserId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (notToDo: { id: string; title: string }) => {
      const { data, error } = await supabase.rpc('stop_timer', { p_not_to_do_id: notToDo.id })
      if (error) throw error
      return data[0]?.ended_at ?? null
    },
    onMutate: () => queryClient.cancelQueries({ queryKey: timerKey(userId) }),
    onSuccess: (endedAt) => {
      if (endedAt) {
        closeCachedSession(queryClient, userId, endedAt)
        queryClient.setQueryData(timerKey(userId), null)
      } else {
        // Already stopped, or replaced, on another device: read what runs now.
        void queryClient.invalidateQueries({ queryKey: timerKey(userId) })
      }
      void queryClient.invalidateQueries({ queryKey: listsKey(userId) })
    },
  })
}

/** Ends the running session in the lists on screen, so a card's total doesn't dip while they reload. */
function closeCachedSession(queryClient: ReturnType<typeof useQueryClient>, userId: string, endedAt: string) {
  queryClient.setQueriesData<NotToDo[]>({ queryKey: listsKey(userId) }, (list) =>
    list?.map((notToDo) => ({
      ...notToDo,
      sessions: notToDo.sessions.map((session) => (session.ended_at ? session : { ...session, ended_at: endedAt })),
    })),
  )
}

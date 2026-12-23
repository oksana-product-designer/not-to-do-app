// @vitest-environment node
// The timer functions (PRD T1 to T4): they do their job for the owner, and
// user B can't start, stop or see user A's timer.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, anon, createUser, type TestUser } from './localSupabase'

let a: TestUser
let b: TestUser
let first: string
let second: string

async function addNotToDo(user: TestUser, title: string, archived = false): Promise<string> {
  const preset = await admin.from('activities').select('id').is('user_id', null).limit(1).single()
  if (preset.error) throw preset.error
  const { data, error } = await user.client
    .from('not_to_dos')
    .insert({ title, activity_id: preset.data.id, archived_at: archived ? new Date().toISOString() : null })
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

async function sessionsOf(notToDoId: string) {
  const { data, error } = await admin
    .from('sessions')
    .select('started_at, ended_at')
    .eq('not_to_do_id', notToDoId)
    .order('started_at')
  if (error) throw error
  return data
}

const start = (user: TestUser, id: string) => user.client.rpc('start_timer', { p_not_to_do_id: id })
const stop = (user: TestUser, id: string) => user.client.rpc('stop_timer', { p_not_to_do_id: id })

beforeAll(async () => {
  a = await createUser('a')
  b = await createUser('b')
  first = await addNotToDo(a, 'Expense report')
  second = await addNotToDo(a, 'Quarterly plan')
})

describe('timer', () => {
  it('starts, moves the not-to-do to Actively Avoiding, and stops', async () => {
    const started = await start(a, first)
    expect(started.error).toBeNull()
    expect(started.data).toEqual([expect.objectContaining({ not_to_do_id: first, title: 'Expense report' })])
    const { data } = await admin.from('not_to_dos').select('status').eq('id', first).single()
    expect(data?.status).toBe('active')

    const stopped = await stop(a, first)
    expect(stopped.data).toHaveLength(1)
    expect((await a.client.rpc('running_timer')).data).toEqual([])
  })

  it('adds a new session on each start', async () => {
    await start(a, first)
    await stop(a, first)
    const sessions = await sessionsOf(first)
    expect(sessions).toHaveLength(2)
    expect(sessions.every((s) => s.ended_at !== null)).toBe(true)
  })

  it('saves the running session when another one starts', async () => {
    await start(a, first)
    await start(a, second)
    expect((await sessionsOf(first)).every((s) => s.ended_at !== null)).toBe(true)
    expect((await a.client.rpc('running_timer')).data?.[0]?.not_to_do_id).toBe(second)
  })

  it('keeps counting when the running one is started again', async () => {
    const before = await sessionsOf(second)
    await start(a, second)
    expect(await sessionsOf(second)).toEqual(before)
  })

  it('handles two tabs starting at once', async () => {
    const results = await Promise.all([start(a, first), start(a, second), start(a, first), start(a, second)])
    expect(results.map((r) => r.error)).toEqual([null, null, null, null])
    const { data } = await admin.from('sessions').select('id').eq('user_id', a.id).is('ended_at', null)
    expect(data).toHaveLength(1)
  })

  it('saves 12 hours at most', async () => {
    const forgotten = await addNotToDo(b, 'Forgotten')
    const startedAt = new Date(Date.now() - 20 * 60 * 60 * 1000)
    await b.client.from('sessions').insert({ not_to_do_id: forgotten, started_at: startedAt.toISOString() })
    await stop(b, forgotten)
    const [session] = await sessionsOf(forgotten)
    expect(Date.parse(session?.ended_at ?? '') - Date.parse(session?.started_at ?? '')).toBe(12 * 60 * 60 * 1000)
  })

  it('refuses an archived not-to-do', async () => {
    expect((await start(a, await addNotToDo(a, 'Archived', true))).error?.code).toBe('P0002')
  })
})

describe('timer privacy', () => {
  it("don't let user B start, stop or see user A's timer", async () => {
    await start(a, first)
    expect((await start(b, first)).error?.code).toBe('P0002')
    expect((await stop(b, first)).data).toEqual([])
    expect((await b.client.rpc('running_timer')).data).toEqual([])
    expect((await a.client.rpc('running_timer')).data?.[0]?.not_to_do_id).toBe(first)
  })

  it('refuse a visitor who is not logged in', async () => {
    expect((await anon.rpc('running_timer')).error?.code).toBe('42501')
    expect((await anon.rpc('start_timer', { p_not_to_do_id: first })).error?.code).toBe('42501')
    expect((await anon.rpc('stop_timer', { p_not_to_do_id: first })).error?.code).toBe('42501')
  })
})

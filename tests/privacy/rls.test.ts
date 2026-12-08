// @vitest-environment node
// Privacy tests (architecture.md section 5, PRD section 9): user B can't
// read, change or delete user A's rows, and nobody can make themselves admin.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, anon, createUser, type TestUser } from './localSupabase'

const userTables = ['projects', 'not_to_dos', 'sessions', 'time_adjustments'] as const

let a: TestUser
let b: TestUser
const aRows = {} as Record<(typeof userTables)[number] | 'activities', string>

async function presetId(name: string): Promise<string> {
  const { data, error } = await admin.from('activities').select('id').is('user_id', null).eq('name', name).single()
  if (error) throw error
  return data.id
}

beforeAll(async () => {
  a = await createUser('a')
  b = await createUser('b')

  const project = await a.client.from('projects').insert({ name: 'Q4 roadmap' }).select('id').single()
  const activity = await a.client.from('activities').insert({ name: 'Staring at the ceiling', emoji: '🫠' }).select('id').single()
  if (project.error || activity.error) throw project.error ?? activity.error

  const notToDo = await a.client
    .from('not_to_dos')
    .insert({ title: 'Expense report', project_id: project.data.id, activity_id: activity.data.id })
    .select('id')
    .single()
  if (notToDo.error) throw notToDo.error

  const session = await a.client.from('sessions').insert({ not_to_do_id: notToDo.data.id }).select('id').single()
  const adjustment = await a.client
    .from('time_adjustments')
    .insert({ not_to_do_id: notToDo.data.id, minutes: 15, effective_on: '2026-12-08' })
    .select('id')
    .single()
  if (session.error || adjustment.error) throw session.error ?? adjustment.error

  aRows.projects = project.data.id
  aRows.activities = activity.data.id
  aRows.not_to_dos = notToDo.data.id
  aRows.sessions = session.data.id
  aRows.time_adjustments = adjustment.data.id
})

describe('profiles', () => {
  it('are created on sign up with the name from the form and the user role', async () => {
    const { data, error } = await a.client.from('profiles').select('id, name, role').single()
    expect(error).toBeNull()
    expect(data).toEqual({ id: a.id, name: 'User a', role: 'user' })
  })

  it('let a user change their own name', async () => {
    const { error } = await a.client.from('profiles').update({ name: 'Renamed' }).eq('id', a.id)
    expect(error).toBeNull()
    const { data } = await admin.from('profiles').select('name').eq('id', a.id).single()
    expect(data?.name).toBe('Renamed')
  })

  const now = new Date().toISOString()
  it.each([
    ['role', { role: 'admin' }],
    ['onboarded_at', { onboarded_at: now }],
    ['last_active_at', { last_active_at: now }],
  ] as const)('refuse a change to %s', async (_column, change) => {
    const { error } = await a.client.from('profiles').update(change).eq('id', a.id)
    expect(error?.code).toBe('42501') // permission denied
    const { data } = await admin.from('profiles').select('role').eq('id', a.id).single()
    expect(data?.role).toBe('user')
  })

  it("hide another user's profile", async () => {
    const { data } = await b.client.from('profiles').select('id').eq('id', a.id)
    expect(data).toEqual([])
  })

  it("refuse a change to another user's name", async () => {
    await b.client.from('profiles').update({ name: 'Hacked' }).eq('id', a.id)
    const { data } = await admin.from('profiles').select('name').eq('id', a.id).single()
    expect(data?.name).not.toBe('Hacked')
  })

  it('get last_active_at from activity, not from the browser', async () => {
    const { data } = await admin.from('profiles').select('last_active_at').eq('id', a.id).single()
    expect(data?.last_active_at).not.toBeNull()
  })
})

describe.each([...userTables, 'activities'] as const)('%s', (table) => {
  it("hide user A's rows from user B", async () => {
    const { data, error } = await b.client.from(table).select('id').eq('id', aRows[table])
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it("don't let user B change user A's rows", async () => {
    const before = await admin.from(table).select('*').eq('id', aRows[table]).single()
    const { data } = await b.client.from(table).update({ user_id: b.id }).eq('id', aRows[table]).select('id')
    expect(data ?? []).toEqual([])
    const after = await admin.from(table).select('*').eq('id', aRows[table]).single()
    expect(after.data).toEqual(before.data)
  })

  it("don't let user B delete user A's rows", async () => {
    await b.client.from(table).delete().eq('id', aRows[table])
    const check = await admin.from(table).select('id').eq('id', aRows[table])
    expect(check.data).toHaveLength(1)
  })

  it('show nothing to a visitor who is not logged in', async () => {
    const { data } = await anon.from(table).select('id')
    expect(data ?? []).toEqual([])
  })
})

describe('writing rows for someone else', () => {
  it("refuses a project with user A's id from user B", async () => {
    const { error } = await b.client.from('projects').insert({ name: 'Planted', user_id: a.id })
    expect(error).not.toBeNull()
  })

  it("refuses user A's project on user B's not-to-do", async () => {
    const { error } = await b.client
      .from('not_to_dos')
      .insert({ title: 'Borrowed project', project_id: aRows.projects, activity_id: await presetId('Video gaming') })
    expect(error).not.toBeNull()
  })

  it("refuses user A's custom activity on user B's not-to-do", async () => {
    const { error } = await b.client.from('not_to_dos').insert({ title: 'Borrowed activity', activity_id: aRows.activities })
    expect(error).not.toBeNull()
  })

  it("refuses a session on user A's not-to-do from user B", async () => {
    const { error } = await b.client.from('sessions').insert({ not_to_do_id: aRows.not_to_dos })
    expect(error).not.toBeNull()
  })
})

describe('preset activities', () => {
  it('are the 30 from the landing page, readable by every signed-in user', async () => {
    const { data } = await b.client.from('activities').select('name, emoji').is('user_id', null)
    expect(data).toHaveLength(30)
    expect(data?.every((row) => row.emoji.length > 0)).toBe(true)
  })

  it('are read only', async () => {
    const id = await presetId('Video gaming')
    const updated = await a.client.from('activities').update({ name: 'Renamed preset' }).eq('id', id).select('id')
    const deleted = await a.client.from('activities').delete().eq('id', id).select('id')
    const inserted = await a.client.from('activities').insert({ name: 'Fake preset', emoji: '🙃', user_id: null })
    expect(updated.data ?? []).toEqual([])
    expect(deleted.data ?? []).toEqual([])
    expect(inserted.error).not.toBeNull()
  })

  it('block a custom activity with the same name (PRD I2)', async () => {
    const { error } = await a.client.from('activities').insert({ name: 'video gaming', emoji: '🎮' })
    expect(error?.code).toBe('23505')
  })
})

describe('data rules', () => {
  it('allow only one running session per user', async () => {
    const { error } = await a.client.from('sessions').insert({ not_to_do_id: aRows.not_to_dos })
    expect(error?.code).toBe('23505')
  })

  it('move not-to-dos to "No project" when their project is deleted', async () => {
    const project = await b.client.from('projects').insert({ name: 'Short lived' }).select('id').single()
    const notToDo = await b.client
      .from('not_to_dos')
      .insert({ title: 'Meeting notes', project_id: project.data?.id, activity_id: await presetId('Snack run') })
      .select('id')
      .single()
    await b.client.from('projects').delete().eq('id', project.data?.id ?? '')
    const { data } = await b.client.from('not_to_dos').select('project_id, user_id').eq('id', notToDo.data?.id ?? '').single()
    expect(data).toEqual({ project_id: null, user_id: b.id })
  })

  it('keep project names unique per user, ignoring case', async () => {
    const { error } = await a.client.from('projects').insert({ name: 'q4 ROADMAP' })
    expect(error?.code).toBe('23505')
  })
})

describe('deleting an account', () => {
  it('removes every row, even with a custom activity in use', async () => {
    const { error } = await admin.auth.admin.deleteUser(a.id)
    expect(error).toBeNull()
    for (const table of [...userTables, 'activities'] as const) {
      const { data } = await admin.from(table).select('id').eq('user_id', a.id)
      expect(data, table).toEqual([])
    }
    const profile = await admin.from('profiles').select('id').eq('id', a.id)
    expect(profile.data).toEqual([])
  })
})

// Connects the privacy tests to the local Supabase (Docker), never to dev or
// prod. Keys come from `npx supabase status`; they are the fixed demo keys
// every local Supabase uses, so nothing secret is involved.
import { execSync } from 'node:child_process'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../src/lib/database.types'

type LocalStatus = { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string }

function readStatus(): LocalStatus {
  try {
    const raw = execSync('npx supabase status -o json', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    const json: unknown = JSON.parse(raw.slice(raw.indexOf('{')))
    const status = json as Partial<LocalStatus>
    if (!status.API_URL || !status.PUBLISHABLE_KEY || !status.SECRET_KEY) throw new Error('incomplete')
    if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(status.API_URL)) {
      throw new Error(`Refusing to run privacy tests against ${status.API_URL}`)
    }
    return status as LocalStatus
  } catch (error) {
    throw new Error(
      'Privacy tests need local Supabase. Run `npx supabase start` first.\n' + String(error),
    )
  }
}

const status = readStatus()
const noSession = { auth: { persistSession: false, autoRefreshToken: false } }

export type Db = SupabaseClient<Database>

/** Bypasses RLS. Only for setting up and checking tests. */
export const admin: Db = createClient<Database>(status.API_URL, status.SECRET_KEY, noSession)

/** A visitor who is not logged in. */
export const anon: Db = createClient<Database>(status.API_URL, status.PUBLISHABLE_KEY, noSession)

export type TestUser = { id: string; email: string; client: Db }

/** Creates a verified user and returns a client logged in as them. */
export async function createUser(label: string): Promise<TestUser> {
  const email = `${label}-${crypto.randomUUID()}@example.test`
  const password = `pw-${crypto.randomUUID()}`
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: `User ${label}` },
  })
  if (created.error) throw created.error
  const client = createClient<Database>(status.API_URL, status.PUBLISHABLE_KEY, noSession)
  const signedIn = await client.auth.signInWithPassword({ email, password })
  if (signedIn.error) throw signedIn.error
  return { id: created.data.user.id, email, client }
}

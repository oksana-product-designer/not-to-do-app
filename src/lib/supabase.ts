// The app's one Supabase client (CLAUDE.md, architecture.md section 5).
// It holds only the public URL and publishable key: everything it can do is
// limited by row level security in the database.
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and fill both in.',
  )
}

export const supabase = createClient<Database>(url, publishableKey, {
  auth: {
    // Sessions survive browser restarts until logout (PRD A2).
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

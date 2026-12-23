import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, vi } from 'vitest'

// A fake Supabase Auth: tests set `session` and trigger auth events.
const fake = vi.hoisted(() => {
  type Listener = (event: string, session: unknown) => void
  const listeners = new Set<Listener>()
  const state = { session: null as unknown }
  // Rows each table answers with, and every row inserted.
  const tables: Record<string, unknown> = {}
  const inserted: { table: string; row: unknown }[] = []
  // What each database function answers with.
  const rpc = vi.fn(async (_name: string, _args?: unknown): Promise<{ data: unknown; error: unknown }> => ({ data: [], error: null }))
  function from(table: string) {
    const answer = Promise.resolve({ data: tables[table] ?? [], error: null })
    // Every filter returns the same query; awaiting it gives the table's rows.
    const query: object = new Proxy(answer, {
      get(target, key) {
        if (key === 'then') return target.then.bind(target)
        if (key === 'insert') {
          return (row: unknown) => {
            inserted.push({ table, row })
            return query
          }
        }
        return () => query
      },
    })
    return query
  }
  return {
    state,
    tables,
    inserted,
    from,
    rpc,
    emit(event: string, session: unknown) {
      state.session = session
      listeners.forEach((listener) => listener(event, session))
    },
    auth: {
      getSession: vi.fn(async () => ({ data: { session: state.session } })),
      onAuthStateChange: vi.fn((listener: Listener) => {
        listeners.add(listener)
        return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } }
      }),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      resend: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
    },
  }
})
vi.mock('../lib/supabase', () => ({ supabase: { auth: fake.auth, from: fake.from, rpc: fake.rpc } }))

import { routes } from './routes.tsx'

const session = { user: { id: 'u1', user_metadata: { name: 'Oks' } } }

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

beforeEach(() => {
  vi.clearAllMocks()
  fake.state.session = null
  fake.inserted.length = 0
  fake.tables.profiles = { name: 'Oks Popova' }
  fake.tables.activities = [
    { id: 'a1', name: 'Online shopping', emoji: '🛍️' },
    { id: 'a2', name: 'Video gaming', emoji: '🎮' },
  ]
  fake.tables.not_to_dos = []
})

describe('routes', () => {
  it('sends signed-out people from the app to log in', async () => {
    const router = renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome Back' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('shows the dashboard to signed-in people, with a way to log out (PRD A2)', async () => {
    fake.state.session = session
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Today’s Not-to-do’s' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Log out' }))
    expect(fake.auth.signOut).toHaveBeenCalled()
  })

  it('skips the auth forms for signed-in people', async () => {
    fake.state.session = session
    const router = renderAt('/signup')
    await screen.findByRole('heading', { level: 1, name: 'Today’s Not-to-do’s' })
    expect(router.state.location.pathname).toBe('/')
  })

  it('shows the not found page for an unknown URL, with a way back', async () => {
    renderAt('/nowhere')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the start' })).toHaveAttribute('href', '/')
  })
})

describe('sign up (PRD A1)', () => {
  it('checks the fields before sending anything', async () => {
    renderAt('/signup')
    fireEvent.click(await screen.findByRole('button', { name: 'Sign up' }))
    expect(await screen.findByText('Enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument()
    expect(screen.getByText('Agree to the Terms to continue.')).toBeInTheDocument()
    expect(fake.auth.signUp).not.toHaveBeenCalled()
  })

  it('goes to "check your inbox" with the email after signing up', async () => {
    fake.auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] } }, error: null })
    const router = renderAt('/signup')
    fireEvent.change(await screen.findByLabelText('Full Name'), { target: { value: 'Oks' } })
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'oks@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '12345678' } })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Check Your Email' })).toBeInTheDocument()
    expect(screen.getByText('oks@example.com')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/verify')
  })

  it('says the email already has an account', async () => {
    fake.auth.signUp.mockResolvedValue({ data: { user: { identities: [] } }, error: null })
    renderAt('/signup')
    fireEvent.change(await screen.findByLabelText('Full Name'), { target: { value: 'Oks' } })
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'oks@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '12345678' } })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('This email already has an account.')
  })

  it('shows "Email verified" once the link has signed the person in', async () => {
    fake.state.session = session
    renderAt('/verify')
    expect(await screen.findByRole('heading', { level: 1, name: 'Email Verified' })).toBeInTheDocument()
  })
})

describe('log in (PRD A2)', () => {
  it('shows one generic error for wrong credentials', async () => {
    fake.auth.signInWithPassword.mockResolvedValue({ error: { name: 'AuthApiError', code: 'invalid_credentials', status: 400 } })
    renderAt('/login')
    fireEvent.change(await screen.findByLabelText('Email Address'), { target: { value: 'oks@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('That email and password don’t match.')
  })

  it('returns to the page asked for after logging in', async () => {
    fake.auth.signInWithPassword.mockImplementation(async () => {
      fake.emit('SIGNED_IN', session)
      return { error: null }
    })
    const router = renderAt('/')
    fireEvent.change(await screen.findByLabelText('Email Address'), { target: { value: 'oks@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '12345678' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await screen.findByRole('heading', { level: 1, name: 'Today’s Not-to-do’s' })
    expect(router.state.location.pathname).toBe('/')
  })

  it('offers a new verification link to an unverified person', async () => {
    fake.auth.signInWithPassword.mockResolvedValue({ error: { name: 'AuthApiError', code: 'email_not_confirmed', status: 400 } })
    fake.auth.resend.mockResolvedValue({ error: null })
    renderAt('/login')
    fireEvent.change(await screen.findByLabelText('Email Address'), { target: { value: 'oks@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '12345678' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Send the link again' }))
    await waitFor(() => expect(fake.auth.resend).toHaveBeenCalled())
    expect(await screen.findByRole('status')).toHaveTextContent('Sent.')
  })
})

describe('reset password (PRD A3)', () => {
  it('gives the same answer whether or not the email has an account', async () => {
    fake.auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    renderAt('/forgot')
    fireEvent.change(await screen.findByLabelText('Email Address'), { target: { value: 'who@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Instructions' }))
    expect(await screen.findByRole('status')).toHaveTextContent('We’ve sent password reset instructions to')
  })

  it('shows "expired" when the reset link no longer works', async () => {
    renderAt('/reset')
    expect(await screen.findByRole('heading', { level: 1, name: 'This Link Has Expired' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Send a new link' })).toHaveAttribute('href', '/forgot')
  })

  it('sets the new password after a reset link and keeps the person in the app', async () => {
    fake.auth.updateUser.mockImplementation(async () => {
      fake.emit('USER_UPDATED', session)
      return { error: null }
    })
    fake.auth.signOut.mockResolvedValue({ error: null })
    const router = renderAt('/login')
    await screen.findByRole('heading', { level: 1, name: 'Welcome Back' })
    fake.emit('PASSWORD_RECOVERY', session)
    fireEvent.change(await screen.findByLabelText('New password'), { target: { value: 'a new password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }))
    await screen.findByRole('heading', { level: 1, name: 'Today’s Not-to-do’s' })
    expect(fake.auth.signOut).toHaveBeenCalledWith({ scope: 'others' })
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('dashboard (PRD D1)', () => {
  beforeEach(() => {
    fake.state.session = session
  })

  it('invites the person to add one when today is empty', async () => {
    renderAt('/')
    expect(await screen.findByText(/Nothing to avoid today/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add a not-to-do' })).toHaveAttribute('href', '/not-to-dos/new')
    expect(await screen.findByText('Hi, Oks!')).toBeInTheDocument()
  })

  it('shows a card with every field and the tracked time', async () => {
    const at = new Date()
    at.setHours(14, 0, 0, 0)
    fake.tables.not_to_dos = [
      {
        id: 'n1',
        title: 'Authorisation Flow',
        when_at: at.toISOString(),
        estimate_minutes: 90,
        status: 'planning',
        activity: { name: 'Online shopping', emoji: '🛍️' },
        project: { name: 'Project Unicorn Party' },
        sessions: [{ started_at: '2026-12-23T10:00:00Z', ended_at: '2026-12-23T13:12:00Z' }],
        time_adjustments: [],
      },
    ]
    renderAt('/')
    const card = await screen.findByRole('article')
    for (const text of ['Authorisation Flow', 'Project Unicorn Party', 'Today, 2:00 PM', '1h 30m', '3h 12m']) {
      expect(card).toHaveTextContent(text)
    }
  })
})

describe('new not-to-do (PRD N1)', () => {
  beforeEach(() => {
    fake.state.session = session
  })

  it('checks the required fields before saving', async () => {
    renderAt('/not-to-dos/new')
    fireEvent.click(await screen.findByRole('button', { name: 'Add New Not-to-do' }))
    expect(await screen.findByText('Name the thing you’re avoiding.')).toBeInTheDocument()
    expect(screen.getByText('Pick what you’ll do instead.')).toBeInTheDocument()
    expect(fake.inserted).toEqual([])
  })

  it('finds an Instead activity by name, saves and says where it went', async () => {
    const router = renderAt('/not-to-dos/new')
    fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Expense report' } })
    fireEvent.change(screen.getByLabelText('When'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Hours'), { target: { value: '3' } })
    const instead = screen.getByRole('combobox', { name: 'Instead' })
    fireEvent.change(instead, { target: { value: 'gam' } })
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    fireEvent.keyDown(instead, { key: 'Enter' })
    expect(instead).toHaveValue('Video gaming')
    fireEvent.click(screen.getByRole('button', { name: 'Add New Not-to-do' }))
    expect(await screen.findByText('Saved without a date, so it’s not on today’s list.')).toBeInTheDocument()
    expect(fake.inserted).toEqual([
      {
        table: 'not_to_dos',
        row: { title: 'Expense report', project_id: null, activity_id: 'a2', when_at: null, estimate_minutes: 180 },
      },
    ])
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('timer (PRD T1, T2)', () => {
  const card = {
    id: 'n1',
    title: 'Expense report',
    when_at: new Date().toISOString(),
    estimate_minutes: null,
    status: 'planning',
    activity: { name: 'Video gaming', emoji: '🎮' },
    project: null,
    sessions: [],
    time_adjustments: [],
  }

  beforeEach(() => {
    fake.state.session = session
    fake.tables.not_to_dos = [card]
    fake.rpc.mockImplementation(async () => ({ data: [], error: null }))
  })

  it('starts from the card, shows in the header, and stops from there', async () => {
    fake.rpc.mockImplementation(async (name) => {
      const now = new Date().toISOString()
      if (name === 'start_timer') {
        return { data: [{ not_to_do_id: 'n1', title: card.title, started_at: now, server_now: now }], error: null }
      }
      return { data: name === 'stop_timer' ? [{ ended_at: now }] : [], error: null }
    })
    renderAt('/')
    fireEvent.click(await screen.findByRole('button', { name: 'Start avoiding Expense report' }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Stop Expense report' })).toHaveLength(2))
    expect(screen.getByText('Timer started: Expense report')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Stop Expense report' })[0]!)
    expect(await screen.findByRole('button', { name: 'Start avoiding Expense report' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Stop Expense report' })).not.toBeInTheDocument()
    expect(fake.rpc).toHaveBeenCalledWith('stop_timer', { p_not_to_do_id: 'n1' })
  })

  it('says so when the timer can’t start', async () => {
    fake.rpc.mockImplementation(async (name) =>
      name === 'start_timer' ? { data: null, error: new Error('offline') } : { data: [], error: null },
    )
    renderAt('/')
    fireEvent.click(await screen.findByRole('button', { name: 'Start avoiding Expense report' }))
    expect(await screen.findByText(/Couldn’t start the timer/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start avoiding Expense report' })).toBeInTheDocument()
  })
})

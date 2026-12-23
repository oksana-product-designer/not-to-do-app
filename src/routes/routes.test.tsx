import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, vi } from 'vitest'

// A fake Supabase Auth: tests set `session` and trigger auth events.
const fake = vi.hoisted(() => {
  type Listener = (event: string, session: unknown) => void
  const listeners = new Set<Listener>()
  const state = { session: null as unknown }
  return {
    state,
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
vi.mock('../lib/supabase', () => ({ supabase: { auth: fake.auth } }))

import { routes } from './routes.tsx'

const session = { user: { id: 'u1', user_metadata: { name: 'Oks' } } }

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(() => {
  vi.clearAllMocks()
  fake.state.session = null
})

describe('routes', () => {
  it('sends signed-out people from the app to log in', async () => {
    const router = renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome Back' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('shows the home page to signed-in people, with a way to log out (PRD A2)', async () => {
    fake.state.session = session
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Not To Do' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(fake.auth.signOut).toHaveBeenCalled()
  })

  it('skips the auth forms for signed-in people', async () => {
    fake.state.session = session
    const router = renderAt('/signup')
    await screen.findByRole('heading', { level: 1, name: 'Not To Do' })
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
    await screen.findByRole('heading', { level: 1, name: 'Not To Do' })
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
    await screen.findByRole('heading', { level: 1, name: 'Not To Do' })
    expect(fake.auth.signOut).toHaveBeenCalledWith({ scope: 'others' })
    expect(router.state.location.pathname).toBe('/')
  })
})

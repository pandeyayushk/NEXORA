import { http, HttpResponse, delay } from 'msw'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { server } from './server'
import { renderAppAt } from './render-app'

const user = { id: 'user-a', name: 'Asha Rao', email: 'asha@example.com' }

describe('authentication and route access', () => {
  it('keeps protected content hidden while the session is initializing', async () => {
    server.use(http.get('http://localhost:5000/api/auth/me', async () => {
      await delay(80)
      return HttpResponse.json({ success: true, user })
    }))

    renderAppAt('/')
    expect(await screen.findByText(/checking your session/i)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Overview' })).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
  })

  it('redirects unauthenticated visitors from protected routes to login', async () => {
    renderAppAt('/tasks')
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'My Tasks' })).not.toBeInTheDocument()
  })

  it('restores a valid session and redirects authenticated visitors away from login', async () => {
    server.use(
      http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json({ success: true, user })),
      http.get('http://localhost:5000/api/workspaces', () => HttpResponse.json({
        success: true,
        count: 1,
        workspaces: [{ _id: 'workspace-a', name: 'Studio', owner: user.id, role: 'OWNER' }],
      })),
    )

    renderAppAt('/login')
    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Studio' })).toBeInTheDocument()
  })

  it('shows a recoverable unavailable state when session initialization hits a server error', async () => {
    server.use(http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json(
      { success: false, message: 'private server details' },
      { status: 503 },
    )))

    renderAppAt('/')
    expect(await screen.findByRole('heading', { name: 'NEXORA is temporarily unavailable' })).toBeInTheDocument()
    expect(screen.queryByText('private server details')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Overview' })).not.toBeInTheDocument()
  })

  it('logs in successfully and displays a safe authentication error on failure', async () => {
    const userEventApi = userEvent.setup()
    server.use(http.post('http://localhost:5000/api/auth/login', async ({ request }) => {
      const body = await request.json() as { email: string }
      if (body.email === 'asha@example.com') {
        return HttpResponse.json({ success: true, message: 'Login successful', user })
      }
      return HttpResponse.json({ success: false, message: 'Invalid email or password' }, { status: 401 })
    }))

    renderAppAt('/login')
    await screen.findByRole('heading', { name: 'Welcome back' })
    await userEventApi.type(screen.getByLabelText('Email'), 'wrong@example.com')
    await userEventApi.type(screen.getByLabelText('Password'), 'incorrect')
    await userEventApi.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')

    await userEventApi.clear(screen.getByLabelText('Email'))
    await userEventApi.type(screen.getByLabelText('Email'), user.email)
    await userEventApi.clear(screen.getByLabelText('Password'))
    await userEventApi.type(screen.getByLabelText('Password'), 'password123')
    await userEventApi.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
  })

  it('validates registration confirmation before sending a request', async () => {
    const userEventApi = userEvent.setup()
    let registrationCalls = 0
    server.use(http.post('http://localhost:5000/api/auth/register', () => {
      registrationCalls += 1
      return HttpResponse.json({ success: true, message: 'Registered', user })
    }))

    renderAppAt('/register')
    await screen.findByRole('heading', { name: 'Create your account' })
    await userEventApi.type(screen.getByLabelText('Name'), 'Asha Rao')
    await userEventApi.type(screen.getByLabelText('Email'), user.email)
    await userEventApi.type(screen.getByLabelText('Password'), 'password123')
    await userEventApi.type(screen.getByLabelText('Confirm password'), 'different123')
    await userEventApi.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument()
    expect(registrationCalls).toBe(0)
  })

  it('clears local session state and redirects after logout even if the server call fails', async () => {
    const userEventApi = userEvent.setup()
    server.use(
      http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json({ success: true, user })),
      http.post('http://localhost:5000/api/auth/logout', () => HttpResponse.json(
        { success: false, message: 'private server details' },
        { status: 500 },
      )),
    )

    renderAppAt('/settings')
    await screen.findByRole('heading', { name: 'Settings' })
    await userEventApi.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument())
  })
})

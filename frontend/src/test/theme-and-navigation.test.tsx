import { http, HttpResponse } from 'msw'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAppAt } from './render-app'
import { server } from './server'

const currentUser = { _id: 'user-a', id: 'user-a', name: 'Asha Rao', email: 'asha@example.com' }

function setupAuthenticatedUser() {
  server.use(
    http.get('http://localhost:5000/api/auth/me', () =>
      HttpResponse.json({ success: true, user: currentUser }),
    ),
    http.get('http://localhost:5000/api/workspaces', () =>
      HttpResponse.json({
        success: true,
        count: 1,
        workspaces: [
          { _id: 'workspace-a', name: 'Studio', description: 'Product work', owner: 'user-a', role: 'OWNER' },
        ],
      }),
    ),
  )
}

describe('bright colorful theme palettes and top pill navigation', () => {
  it('renders the top nav pill bar without a sidebar and navigates between sections', async () => {
    setupAuthenticatedUser()
    const user = userEvent.setup()

    renderAppAt('/')
    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()

    const primaryNav = screen.getByRole('navigation', { name: 'Primary navigation' })
    expect(primaryNav).toHaveClass('top-nav-pill-bar')
    expect(within(primaryNav).getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
    expect(within(primaryNav).getByRole('link', { name: 'Workspace tasks' })).toBeInTheDocument()
    expect(within(primaryNav).getByRole('link', { name: 'My Tasks' })).toBeInTheDocument()
    expect(within(primaryNav).getByRole('link', { name: 'Members' })).toBeInTheDocument()
    expect(within(primaryNav).getByRole('link', { name: 'Settings' })).toBeInTheDocument()

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' })
    expect(mobileNav).toHaveClass('mobile-navigation')
    expect(within(mobileNav).getAllByRole('link')).toHaveLength(5)

    await user.click(within(primaryNav).getByRole('link', { name: 'Settings' }))
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(within(primaryNav).getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  })

  it('switches bright colorful theme palettes in Settings and persists the choice', async () => {
    setupAuthenticatedUser()
    const user = userEvent.setup()

    renderAppAt('/settings')
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(document.documentElement.dataset.palette).toBe('violet')

    const coralButton = screen.getByRole('button', { name: 'Coral Sunrise color palette' })
    await user.click(coralButton)
    expect(document.documentElement.dataset.palette).toBe('coral')
    expect(window.localStorage.getItem('nexora-palette')).toBe('coral')
    expect(coralButton).toHaveAttribute('aria-pressed', 'true')

    const oceanButton = screen.getByRole('button', { name: 'Ocean Breeze color palette' })
    await user.click(oceanButton)
    expect(document.documentElement.dataset.palette).toBe('ocean')
    expect(window.localStorage.getItem('nexora-palette')).toBe('ocean')
    expect(oceanButton).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Sunny Citrus color palette' }))
    expect(document.documentElement.dataset.palette).toBe('citrus')

    await user.click(screen.getByRole('button', { name: 'Mint Meadow color palette' }))
    expect(document.documentElement.dataset.palette).toBe('mint')

    await user.click(screen.getByRole('button', { name: 'Berry Pop color palette' }))
    expect(document.documentElement.dataset.palette).toBe('berry')
    expect(window.localStorage.getItem('nexora-palette')).toBe('berry')
  })

  it('restores a saved color palette on mount and switches light/dark modes from mode cards', async () => {
    window.localStorage.setItem('nexora-palette', 'mint')
    setupAuthenticatedUser()
    const user = userEvent.setup()

    renderAppAt('/settings')
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(document.documentElement.dataset.palette).toBe('mint')
    expect(screen.getByRole('button', { name: 'Mint Meadow color palette' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: /Dark/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('nexora-theme')).toBe('dark')
  })
})

describe('public NEXORA landing page', () => {
  it('shows the asymmetric landing page with interactive task transition demo and palette swatches', async () => {
    const user = userEvent.setup()

    renderAppAt('/')
    expect(
      await screen.findByRole('heading', { name: /Keep every team’s tasks moving in order\./i }),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /Open a workspace/i })).toHaveAttribute('href', '/register')
    expect(screen.getAllByRole('link', { name: 'Sign in' })[0]).toHaveAttribute('href', '/login')

    expect(screen.getByText('STAGE 2/4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Send to review' }))
    expect(screen.getByText('STAGE 3/4')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mark completed' }))
    expect(screen.getByText('STAGE 4/4')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset demo task' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Platform' }))
    expect(screen.getByText(/Verify MongoDB replica-set session cleanup/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ocean Breeze' }))
    expect(document.documentElement.dataset.palette).toBe('ocean')
    expect(window.localStorage.getItem('nexora-palette')).toBe('ocean')
  })
})

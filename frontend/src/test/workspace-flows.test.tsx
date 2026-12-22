import { http, HttpResponse } from 'msw'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAppAt } from './render-app'
import { server } from './server'

describe('workspace access in the application shell', () => {
  it('switches workspaces from the accessible workspace selector', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json({
        success: true, user: { _id: 'user-a', id: 'user-a', name: 'Asha Rao', email: 'asha@example.com' },
      })),
      http.get('http://localhost:5000/api/workspaces', () => HttpResponse.json({
        success: true,
        count: 2,
        workspaces: [
          { _id: 'workspace-a', name: 'Studio', description: 'Product work', owner: 'user-a', role: 'OWNER' },
          { _id: 'workspace-b', name: 'Research', description: 'Research work', owner: 'user-b', role: 'MEMBER' },
        ],
      })),
    )
    renderAppAt('/')
    expect(await screen.findByRole('heading', { name: 'Studio' })).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /Studio.*Current workspace/ })[0])
    await user.click(screen.getByRole('button', { name: 'Research, member' }))
    expect(await screen.findByRole('heading', { name: 'Research' })).toBeInTheDocument()
    expect(window.localStorage.getItem('nexora-selected-workspace-id')).toBe('workspace-b')
  })
})

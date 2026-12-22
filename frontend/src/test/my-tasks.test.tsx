import { http, HttpResponse } from 'msw'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAppAt } from './render-app'
import { server } from './server'

const currentUser = { _id: 'user-a', id: 'user-a', name: 'Asha Rao', email: 'asha@example.com' }
const workspaces = [
  { _id: 'workspace-a', name: 'Studio', owner: 'user-a', role: 'OWNER' },
  { _id: 'workspace-b', name: 'Research', owner: 'user-b', role: 'MEMBER' },
]
const tasks = [
  {
    _id: 'task-a', title: 'Prepare launch notes', description: 'Draft the release overview', status: 'IN_PROGRESS', priority: 'HIGH',
    workspace: { _id: 'workspace-a', name: 'Studio' }, assignee: currentUser,
    createdBy: currentUser, dueDate: '2027-01-10T00:00:00.000Z', createdAt: '2026-12-20T00:00:00.000Z', updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    _id: 'task-b', title: 'Review research plan', description: '', status: 'TODO', priority: 'LOW',
    workspace: { _id: 'workspace-b', name: 'Research' }, assignee: currentUser,
    createdBy: { _id: 'user-b', name: 'Bea Lin', email: 'bea@example.com' }, dueDate: null,
    createdAt: '2026-12-19T00:00:00.000Z', updatedAt: '2026-12-19T00:00:00.000Z',
  },
]

function withAuthenticatedSession() {
  server.use(
    http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json({ success: true, user: currentUser })),
    http.get('http://localhost:5000/api/workspaces', () => HttpResponse.json({ success: true, count: workspaces.length, workspaces })),
    http.get('http://localhost:5000/api/tasks/me', ({ request }) => {
      const params = new URL(request.url).searchParams
      const result = tasks.filter((task) =>
        (!params.has('status') || task.status === params.get('status')) &&
        (!params.has('priority') || task.priority === params.get('priority')) &&
        (!params.has('workspaceId') || task.workspace._id === params.get('workspaceId')),
      )
      return HttpResponse.json({ success: true, count: result.length, tasks: result })
    }),
  )
}

describe('global My Tasks', () => {
  it('shows assigned tasks with workspace identity across workspaces', async () => {
    withAuthenticatedSession()
    renderAppAt('/tasks')

    expect(await screen.findByText('Prepare launch notes')).toBeInTheDocument()
    expect(screen.getByText('Review research plan')).toBeInTheDocument()
    expect(screen.getAllByText('Studio').length).toBeGreaterThan(1)
    expect(screen.getAllByText('Research').length).toBeGreaterThan(1)
    expect(screen.getByText('2 tasks assigned to you')).toBeInTheDocument()
  })

  it('applies status, priority, and workspace filters independently of selected workspace', async () => {
    withAuthenticatedSession()
    const user = userEvent.setup()
    renderAppAt('/tasks')
    await screen.findByText('Prepare launch notes')

    await user.selectOptions(screen.getByLabelText('Status'), 'TODO')
    expect(await screen.findByText('Review research plan')).toBeInTheDocument()
    expect(screen.queryByText('Prepare launch notes')).not.toBeInTheDocument()
    await user.selectOptions(document.getElementById('my-task-priority')!, 'LOW')
    await user.selectOptions(document.getElementById('my-task-workspace')!, 'workspace-b')
    expect(await screen.findByText('Review research plan')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Prepare launch notes')).not.toBeInTheDocument())
  })

  it('shows an empty state when the API returns no assigned tasks', async () => {
    server.use(
      http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json({ success: true, user: currentUser })),
      http.get('http://localhost:5000/api/workspaces', () => HttpResponse.json({ success: true, count: 0, workspaces: [] })),
      http.get('http://localhost:5000/api/tasks/me', () => HttpResponse.json({ success: true, count: 0, tasks: [] })),
    )
    renderAppAt('/tasks')
    expect(await screen.findByRole('heading', { name: 'No tasks assigned to you yet' })).toBeInTheDocument()
  })
})

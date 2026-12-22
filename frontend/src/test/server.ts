import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const server = setupServer(
  http.get('http://localhost:5000/api/auth/me', () => HttpResponse.json(
    { success: false, message: 'Authentication required' },
    { status: 401 },
  )),
  http.get('http://localhost:5000/api/workspaces', () => HttpResponse.json({
    success: true,
    count: 0,
    workspaces: [],
  })),
)

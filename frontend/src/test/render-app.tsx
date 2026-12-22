import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { render } from '@testing-library/react'
import { ThemeProvider } from '@/app/ThemeProvider'
import { AppLayout } from '@/components/layout/AppLayout'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { MyTasksPage } from '@/features/tasks/MyTasksPage'
import { WorkspaceTasksPage } from '@/features/tasks/pages/WorkspaceTasksPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { PublicOnlyRoute, RequireAuth } from '@/features/auth/components/AuthRouteGuards'
import { MembersPage } from '@/features/members/pages/MembersPage'
import { AuthProvider } from '@/providers/AuthProvider'
import { WorkspaceProvider } from '@/providers/WorkspaceProvider'

export function renderAppAt(initialEntry: string) {
  const router = createMemoryRouter([
    {
      element: <PublicOnlyRoute />,
      children: [
        { path: '/login', element: <LoginPage /> },
        { path: '/register', element: <RegisterPage /> },
      ],
    },
    {
      element: <RequireAuth />,
      children: [{
        element: <AppLayout />,
        children: [
          { path: '/', element: <OverviewPage /> },
          { path: '/tasks', element: <MyTasksPage /> },
          { path: '/workspace-tasks', element: <WorkspaceTasksPage /> },
          { path: '/members', element: <MembersPage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      }],
    },
  ], { initialEntries: [initialEntry] })

  return {
    router,
    ...render(
      <ThemeProvider>
        <AuthProvider>
          <WorkspaceProvider>
            <RouterProvider router={router} />
          </WorkspaceProvider>
        </AuthProvider>
      </ThemeProvider>,
    ),
  }
}

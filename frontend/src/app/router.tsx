import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { NotFoundPage } from '@/components/shared/NotFoundPage'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { MyTasksPage } from '@/features/tasks/MyTasksPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { PublicOnlyRoute, RequireAuth } from '@/features/auth/components/AuthRouteGuards'
import { MembersPage } from '@/features/members/pages/MembersPage'
import { WorkspaceTasksPage } from '@/features/tasks/pages/WorkspaceTasksPage'

export const router = createBrowserRouter([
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
      { path: '/settings', element: <SettingsPage /> },
      { path: '/members', element: <MembersPage /> },
      { path: '*', element: <NotFoundPage /> },
      ],
    }],
  },
])

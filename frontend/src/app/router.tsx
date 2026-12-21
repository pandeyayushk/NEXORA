import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { RouteScaffoldPage } from '@/components/shared/RouteScaffoldPage'
import { NotFoundPage } from '@/components/shared/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: (
          <RouteScaffoldPage
            title="Overview"
            description="A clear view of your workspace will live here."
          />
        ),
      },
      {
        path: '/tasks',
        element: (
          <RouteScaffoldPage
            title="My Tasks"
            description="A focused place for the work assigned to you."
          />
        ),
      },
      {
        path: '/settings',
        element: (
          <RouteScaffoldPage
            title="Settings"
            description="Preferences for your NEXORA experience."
          />
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

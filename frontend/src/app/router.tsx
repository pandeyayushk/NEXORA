import { createBrowserRouter } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { NotFoundPage } from '@/components/shared/NotFoundPage'
import { PageLoader } from '@/components/shared/PageLoader'
import { HomeOrAppLayout, PublicOnlyRoute, RequireAuth } from '@/features/auth/components/AuthRouteGuards'

const LandingPage = lazy(() => import('@/features/landing/LandingPage').then((module) => ({ default: module.LandingPage })))
const OverviewPage = lazy(() => import('@/features/overview/OverviewPage').then((module) => ({ default: module.OverviewPage })))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })))
const MyTasksPage = lazy(() => import('@/features/tasks/MyTasksPage').then((module) => ({ default: module.MyTasksPage })))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage').then((module) => ({ default: module.RegisterPage })))
const MembersPage = lazy(() => import('@/features/members/pages/MembersPage').then((module) => ({ default: module.MembersPage })))
const WorkspaceTasksPage = lazy(() => import('@/features/tasks/pages/WorkspaceTasksPage').then((module) => ({ default: module.WorkspaceTasksPage })))

function page(element: React.ReactNode, fullScreen = false) {
  return <Suspense fallback={<PageLoader fullScreen={fullScreen} label="Loading page…" />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: page(<LoginPage />, true) },
      { path: '/register', element: page(<RegisterPage />, true) },
    ],
  },
  {
    element: <HomeOrAppLayout landingElement={page(<LandingPage />, true)} />,
    children: [
      { path: '/', element: page(<OverviewPage />) },
      { path: '/tasks', element: page(<MyTasksPage />) },
      { path: '/workspace-tasks', element: page(<WorkspaceTasksPage />) },
      { path: '/settings', element: page(<SettingsPage />) },
      { path: '/members', element: page(<MembersPage />) },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      { path: '/profile', element: <NotFoundPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

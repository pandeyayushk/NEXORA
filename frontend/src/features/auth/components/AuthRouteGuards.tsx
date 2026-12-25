import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/providers/useAuth'

function AuthLoading() {
  return (
    <main aria-live="polite" className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
        Checking your session…
      </div>
    </main>
  )
}

function AuthUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <section className="max-w-md text-center">
        <h1 className="text-xl font-semibold">NEXORA is temporarily unavailable</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We couldn’t check your session. Check your connection and try again.
        </p>
        <button className="auth-submit mt-6" onClick={onRetry} type="button">Try again</button>
      </section>
    </main>
  )
}

export function HomeOrAppLayout({ landingElement }: { landingElement: ReactNode }) {
  const { status, refreshSession } = useAuth()
  const location = useLocation()

  if (status === 'initializing') return <AuthLoading />
  if (status === 'unavailable') return <AuthUnavailable onRetry={() => void refreshSession()} />
  if (status === 'unauthenticated') {
    if (location.pathname === '/') {
      return <>{landingElement}</>
    }
    return <Navigate replace state={{ from: location }} to="/login" />
  }

  return <AppLayout />
}

export function RequireAuth() {
  const { status, refreshSession } = useAuth()
  const location = useLocation()

  if (status === 'initializing') return <AuthLoading />
  if (status === 'unauthenticated') {
    return <Navigate replace state={{ from: location }} to="/login" />
  }
  if (status === 'unavailable') return <AuthUnavailable onRetry={() => void refreshSession()} />
  return <Outlet />
}

export function PublicOnlyRoute() {
  const { status } = useAuth()

  if (status === 'initializing') return <AuthLoading />
  if (status === 'authenticated') return <Navigate replace to="/" />
  return <Outlet />
}

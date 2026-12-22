import { CircleUserRound, LogOut, LoaderCircle } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/providers/useAuth'
import { useState } from 'react'

const pageContexts: Record<string, string> = {
  '/': 'Overview',
  '/tasks': 'My Tasks',
  '/workspace-tasks': 'Workspace tasks',
  '/settings': 'Settings',
  '/members': 'Members',
}

export function Topbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const currentPage = pageContexts[pathname] ?? 'Page not found'

  const handleLogout = async () => {
    setLoggingOut(true)
    let requestFailed = false
    try {
      await logout()
    } catch {
      requestFailed = true
    } finally {
      navigate('/login', {
        replace: true,
        state: requestFailed ? { notice: 'The server could not confirm sign out. Your local session has been cleared.' } : null,
      })
      setLoggingOut(false)
    }
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-5 sm:h-[4.5rem] sm:px-8 lg:px-12">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-2 text-sm">
          <li className="hidden text-muted-foreground sm:block">NEXORA</li>
          <li aria-hidden="true" className="hidden text-border sm:block">/</li>
          <li aria-current="page" className="truncate font-medium text-foreground">
            {currentPage}
          </li>
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-2 sm:gap-5">
        <ThemeToggle />
        <span aria-label={`Signed in as ${user?.name ?? user?.email ?? 'user'}`} className="profile-placeholder">
          <CircleUserRound aria-hidden="true" />
        </span>
        <span className="hidden max-w-36 truncate text-sm text-muted-foreground md:inline">{user?.name}</span>
        <button aria-label="Sign out" className="logout-button" disabled={loggingOut} onClick={() => void handleLogout()} type="button">
          {loggingOut ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <LogOut aria-hidden="true" className="size-4" />}
          <span className="hidden sm:inline">{loggingOut ? 'Signing out' : 'Sign out'}</span>
        </button>
      </div>
    </header>
  )
}

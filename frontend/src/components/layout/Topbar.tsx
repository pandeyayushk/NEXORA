import { useState } from 'react'
import {
  CircleUserRound,
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  LoaderCircle,
  LogOut,
  Settings2,
  UsersRound,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher'
import { useAuth } from '@/providers/useAuth'

const navItems = [
  { to: '/', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/workspace-tasks', label: 'Workspace tasks', Icon: ClipboardList, end: false },
  { to: '/tasks', label: 'My Tasks', Icon: ListTodo, end: false },
  { to: '/members', label: 'Members', Icon: UsersRound, end: false },
  { to: '/settings', label: 'Settings', Icon: Settings2, end: false },
]

const topNavPillClass = ({ isActive }: { isActive: boolean }) =>
  `top-nav-pill${isActive ? ' is-active' : ''}`

export function Topbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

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
    <header className="top-navbar">
      <div className="top-navbar-inner">
        <div className="flex min-w-0 items-center gap-2.5 xl:gap-3">
          <NavLink aria-label="NEXORA overview" className="brand-lockup shrink-0" end to="/">
            <span aria-hidden="true" className="brand-symbol">N</span>
            <span className="hidden sm:inline lg:hidden xl:inline">NEXORA</span>
          </NavLink>
          <div className="hidden lg:block">
            <WorkspaceSwitcher compact />
          </div>
        </div>

        <nav aria-label="Primary navigation" className="top-nav-pill-bar">
          {navItems.map(({ to, label, Icon, end }) => (
            <NavLink className={topNavPillClass} end={end} key={to} to={to}>
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <ThemeToggle />
          <span
            aria-label={`Signed in as ${user?.name ?? user?.email ?? 'user'}`}
            className="profile-placeholder"
            title={user?.name ?? user?.email ?? 'Signed in'}
          >
            <CircleUserRound aria-hidden="true" />
          </span>
          <span className="hidden max-w-28 truncate text-sm font-medium text-muted-foreground 2xl:inline">
            {user?.name}
          </span>
          <button
            aria-label="Sign out"
            className="logout-button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            type="button"
          >
            {loggingOut ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <LogOut aria-hidden="true" className="size-4" />
            )}
            <span className="hidden sm:inline lg:hidden xl:inline">
              {loggingOut ? 'Signing out' : 'Sign out'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}

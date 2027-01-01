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
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher'
import { useAuth } from '@/providers/useAuth'

const navItems = [
  { to: '/', label: 'Overview', ariaLabel: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/workspace-tasks', label: 'Board', ariaLabel: 'Workspace tasks', Icon: ClipboardList, end: false },
  { to: '/tasks', label: 'My Tasks', ariaLabel: 'My Tasks', Icon: ListTodo, end: false },
  { to: '/members', label: 'Members', ariaLabel: 'Members', Icon: UsersRound, end: false },
  { to: '/settings', label: 'Settings', ariaLabel: 'Settings', Icon: Settings2, end: false },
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
        <div className="top-navbar-left">
          <NavLink aria-label="NEXORA overview" className="brand-lockup shrink-0" end to="/">
            <span aria-hidden="true" className="brand-symbol">N</span>
            <span className="sm:inline md:hidden">NEXORA</span>
          </NavLink>
          <div className="hidden md:block">
            <WorkspaceSwitcher compact />
          </div>
        </div>

        <nav aria-label="Primary navigation" className="top-nav-pill-bar">
          {navItems.map(({ to, label, ariaLabel, Icon, end }) => (
            <NavLink aria-label={ariaLabel} className={topNavPillClass} end={end} key={to} to={to}>
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="top-navbar-right">
          <div className="top-account-pill">
            <Link
              aria-label={`Signed in as ${user?.name ?? user?.email ?? 'user'}`}
              className="top-account-action"
              title={user?.name ?? user?.email ?? 'Profile'}
              to="/profile"
            >
              <CircleUserRound aria-hidden="true" className="size-4" />
            </Link>
            <button
              aria-label="Sign out"
              className="top-account-action is-danger"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              title={loggingOut ? 'Signing out…' : 'Sign out'}
              type="button"
            >
              {loggingOut ? (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <LogOut aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

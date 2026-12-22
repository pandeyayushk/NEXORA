import {
  LayoutDashboard,
  ClipboardList,
  ListTodo,
  UsersRound,
  Settings2,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher'

const navigationLinkClass = ({ isActive }: { isActive: boolean }) =>
  `sidebar-nav-link${isActive ? ' is-active' : ''}`

export function Sidebar() {
  return (
    <aside className="sidebar-shell">
      <div className="flex min-h-16 items-center px-6">
        <NavLink aria-label="NEXORA overview" className="brand-lockup" end to="/">
          <span aria-hidden="true" className="brand-symbol">N</span>
          <span>NEXORA</span>
        </NavLink>
      </div>

      <WorkspaceSwitcher />

      <nav aria-label="Primary navigation" className="mt-8 px-4">
        <p className="mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Workspace
        </p>
        <ul className="space-y-1">
          <li>
            <NavLink className={navigationLinkClass} end to="/">
              <LayoutDashboard aria-hidden="true" className="size-[1.125rem]" />
              <span>Overview</span>
            </NavLink>
          </li>
          <li>
            <NavLink className={navigationLinkClass} to="/workspace-tasks">
              <ClipboardList aria-hidden="true" className="size-[1.125rem]" />
              <span>Workspace tasks</span>
            </NavLink>
          </li>
          <li>
            <NavLink className={navigationLinkClass} to="/tasks">
              <ListTodo aria-hidden="true" className="size-[1.125rem]" />
              <span>My Tasks</span>
            </NavLink>
          </li>
          <li>
            <NavLink className={navigationLinkClass} to="/members">
              <UsersRound aria-hidden="true" className="size-[1.125rem]" />
              <span>Members</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="mt-auto px-4 pb-5 pt-8">
        <nav aria-label="Personal navigation">
          <p className="mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Personal
          </p>
          <NavLink className={navigationLinkClass} to="/settings">
            <Settings2 aria-hidden="true" className="size-[1.125rem]" />
            <span>Settings</span>
          </NavLink>
        </nav>
        <p className="mt-6 border-t border-border px-3 pt-4 text-xs text-muted-foreground">
          A calmer way to move work forward.
        </p>
      </div>
    </aside>
  )
}

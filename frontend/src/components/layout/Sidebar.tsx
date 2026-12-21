import {
  ChevronDown,
  LayoutDashboard,
  ListTodo,
  PanelsTopLeft,
  Settings2,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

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

      <div className="mx-4 mt-5 rounded-xl border border-border bg-surface p-3.5">
        <p className="mb-2 px-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Workspace
        </p>
        <div
          aria-label="Workspace switcher: no workspace selected"
          className="flex min-h-12 items-center gap-3 rounded-lg bg-surface-elevated px-3"
          role="group"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-primary">
            <PanelsTopLeft aria-hidden="true" className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-foreground">
              No workspace selected
            </span>
            <span className="mt-0.5 block text-[0.68rem] text-muted-foreground">
              Connect a workspace to begin
            </span>
          </span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </div>
      </div>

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
            <NavLink className={navigationLinkClass} to="/tasks">
              <ListTodo aria-hidden="true" className="size-[1.125rem]" />
              <span>My Tasks</span>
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

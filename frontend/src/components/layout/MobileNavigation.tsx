import { ClipboardList, LayoutDashboard, ListTodo, Settings2, UsersRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `mobile-nav-link${isActive ? ' is-active' : ''}`

export function MobileNavigation() {
  return (
    <nav aria-label="Mobile navigation" className="mobile-navigation">
      <NavLink aria-label="Overview" className={mobileLinkClass} end to="/">
        <LayoutDashboard aria-hidden="true" className="size-5" />
        <span>Overview</span>
      </NavLink>
      <NavLink aria-label="Workspace tasks" className={mobileLinkClass} to="/workspace-tasks">
        <ClipboardList aria-hidden="true" className="size-5" />
        <span>Board</span>
      </NavLink>
      <NavLink aria-label="My Tasks" className={mobileLinkClass} to="/tasks">
        <ListTodo aria-hidden="true" className="size-5" />
        <span>Tasks</span>
      </NavLink>
      <NavLink aria-label="Members" className={mobileLinkClass} to="/members">
        <UsersRound aria-hidden="true" className="size-5" />
        <span>Members</span>
      </NavLink>
      <NavLink aria-label="Settings" className={mobileLinkClass} to="/settings">
        <Settings2 aria-hidden="true" className="size-5" />
        <span>Settings</span>
      </NavLink>
    </nav>
  )
}

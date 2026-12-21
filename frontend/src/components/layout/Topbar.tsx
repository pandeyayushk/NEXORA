import { CircleUserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const pageContexts: Record<string, string> = {
  '/': 'Overview',
  '/tasks': 'My Tasks',
  '/settings': 'Settings',
}

export function Topbar() {
  const { pathname } = useLocation()
  const currentPage = pageContexts[pathname] ?? 'Page not found'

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

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <ThemeToggle />
        <span aria-label="Profile not connected" className="profile-placeholder">
          <CircleUserRound aria-hidden="true" />
        </span>
      </div>
    </header>
  )
}

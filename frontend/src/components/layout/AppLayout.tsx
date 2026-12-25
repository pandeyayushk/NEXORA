import { Outlet } from 'react-router-dom'
import { MobileNavigation } from '@/components/layout/MobileNavigation'
import { Topbar } from '@/components/layout/Topbar'
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Topbar />
      <div className="px-4 pt-3 sm:px-8 lg:hidden">
        <WorkspaceSwitcher />
      </div>
      <main className="flex-1 px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:px-10 lg:pb-14 lg:pt-10">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>
      <MobileNavigation />
    </div>
  )
}

import { Outlet } from 'react-router-dom'
import { MobileNavigation } from '@/components/layout/MobileNavigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-col">
        <Topbar />
        <div className="px-5 pt-4 sm:px-8 lg:hidden">
          <WorkspaceSwitcher />
        </div>
        <main className="flex-1 px-5 pb-28 pt-8 sm:px-8 sm:pt-10 lg:px-12 lg:pb-12 lg:pt-12">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNavigation />
    </div>
  )
}

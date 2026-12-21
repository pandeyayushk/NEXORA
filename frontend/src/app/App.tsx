import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ThemeProvider } from './ThemeProvider'
import { AuthProvider } from '@/providers/AuthProvider'
import { WorkspaceProvider } from '@/providers/WorkspaceProvider'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkspaceProvider>
          <RouterProvider router={router} />
        </WorkspaceProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

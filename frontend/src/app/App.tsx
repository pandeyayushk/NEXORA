import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ThemeProvider } from './ThemeProvider'
import { AuthProvider } from '@/providers/AuthProvider'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  )
}

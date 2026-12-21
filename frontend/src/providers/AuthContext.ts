import { createContext } from 'react'
import type { AuthUser } from '@/features/auth/types/auth'

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated' | 'unavailable'

export type AuthContextValue = {
  user: AuthUser | null
  status: AuthStatus
  login: (input: { email: string; password: string }) => Promise<void>
  register: (input: { name: string; email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

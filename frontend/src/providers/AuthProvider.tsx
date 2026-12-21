import { useCallback, useEffect, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { ApiError } from '@/lib/api-client'
import { authApi } from '@/features/auth/api/auth-api'
import type { AuthUser } from '@/features/auth/types/auth'
import { AuthContext } from './AuthContext'
import type { AuthStatus } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('initializing')
  const sessionRequest = useRef<Promise<void> | null>(null)

  const refreshSession = useCallback(async () => {
    setStatus('initializing')
    try {
      const response = await authApi.getSession()
      setUser(response.user)
      setStatus('authenticated')
    } catch (error) {
      setUser(null)
      setStatus(error instanceof ApiError && (error.status === 401 || error.status === 404)
        ? 'unauthenticated'
        : 'unavailable')
    }
  }, [])

  useEffect(() => {
    sessionRequest.current ??= refreshSession()
  }, [refreshSession])

  const login = useCallback(async (input: { email: string; password: string }) => {
    const response = await authApi.login(input)
    setUser(response.user)
    setStatus('authenticated')
  }, [])

  const register = useCallback(async (input: { name: string; email: string; password: string }) => {
    const response = await authApi.register(input)
    setUser(response.user)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  )
}

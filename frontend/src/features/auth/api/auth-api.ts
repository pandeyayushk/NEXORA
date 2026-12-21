import { apiClient } from '@/lib/api-client'
import type { AuthResponse, LogoutResponse, SessionResponse } from '../types/auth'

export const authApi = {
  getSession: () => apiClient.get<SessionResponse>('/api/auth/me'),
  login: (input: { email: string; password: string }) =>
    apiClient.post<AuthResponse>('/api/auth/login', input),
  register: (input: { name: string; email: string; password: string }) =>
    apiClient.post<AuthResponse>('/api/auth/register', input),
  logout: () => apiClient.post<LogoutResponse>('/api/auth/logout'),
}

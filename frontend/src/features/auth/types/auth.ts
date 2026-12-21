export type AuthUser = {
  id?: string
  _id?: string
  name: string
  email: string
  createdAt?: string
  updatedAt?: string
}

export type AuthResponse = {
  success: true
  message: string
  user: AuthUser
}

export type SessionResponse = {
  success: true
  user: AuthUser
}

export type LogoutResponse = {
  success: true
  message: string
}

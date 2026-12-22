export type ApiFieldError = {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: ApiFieldError[]

  constructor(message: string, status: number, fieldErrors: ApiFieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type ApiResponse = {
  message?: unknown
  errors?: unknown
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
const requestTimeoutMs = 15_000

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs)

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The request took too long. Please try again.', 0)
    }
    throw new ApiError('Cannot reach NEXORA. Check your connection and try again.', 0)
  } finally {
    clearTimeout(timeout)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = undefined
  }

  if (!response.ok) {
    const body = payload && typeof payload === 'object' ? (payload as ApiResponse) : {}
    const fieldErrors = Array.isArray(body.errors)
      ? body.errors.filter(
          (item): item is { field: string; message: string } =>
            !!item && typeof item === 'object' &&
            typeof item.field === 'string' && typeof item.message === 'string',
        )
      : []
    const safeMessage = response.status < 500 && typeof body.message === 'string'
      ? body.message
      : response.status >= 500
        ? 'NEXORA could not complete the request. Please try again.'
        : 'The request could not be completed.'
    throw new ApiError(safeMessage, response.status, fieldErrors)
  }

  if (!payload || typeof payload !== 'object') {
    throw new ApiError('NEXORA returned an unexpected response.', response.status)
  }

  return payload as T
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', ...(body === undefined ? {} : { body: JSON.stringify(body) }) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

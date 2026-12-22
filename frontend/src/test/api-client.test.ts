import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '@/lib/api-client'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('shared API client', () => {
  it('sends cookies and safely reports non-JSON HTTP errors', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('upstream failure', { status: 502 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiClient.get('/api/workspaces')).rejects.toMatchObject({
      name: 'ApiError', status: 502,
      message: 'NEXORA could not complete the request. Please try again.',
    })
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/workspaces'), expect.objectContaining({ credentials: 'include' }))
  })

  it('returns a consistent timeout error for stalled requests', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((_input: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))

    const request = apiClient.get('/api/workspaces')
    const assertion = expect(request).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message: 'The request took too long. Please try again.',
    })
    await vi.advanceTimersByTimeAsync(15_000)
    await assertion
  })
})

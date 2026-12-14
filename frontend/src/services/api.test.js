import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api.js'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('api client', () => {
  it('sends cookies and JSON headers for requests with a body', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 7 }) })
    vi.stubGlobal('fetch', fetch)

    await expect(api('/api/transactions', { method: 'POST', body: JSON.stringify({ amount: 25 }) })).resolves.toEqual({ id: 7 })
    expect(fetch).toHaveBeenCalledWith('http://127.0.0.1:3000/api/transactions', {
      method: 'POST',
      body: JSON.stringify({ amount: 25 }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
  })

  it('uses the page hostname for the local API so strict cookies match localhost or 127.0.0.1', async () => {
    vi.stubEnv('VITE_API_URL', '')
    vi.stubGlobal('window', { location: { hostname: 'localhost' } })
    vi.resetModules()
    const { api: localApi } = await import('./api.js')
    const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ status: 'OK' }) })
    vi.stubGlobal('fetch', fetch)

    await localApi('/api/auth/me')

    expect(fetch).toHaveBeenCalledWith('http://localhost:3000/api/auth/me', expect.objectContaining({ credentials: 'include' }))
  })

  it('uses same-origin API requests in production so browsers retain session cookies', async () => {
    vi.stubEnv('PROD', true)
    vi.resetModules()
    const { api: productionApi } = await import('./api.js')
    const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ status: 'OK' }) })
    vi.stubGlobal('fetch', fetch)

    await productionApi('/api/auth/me')

    expect(fetch).toHaveBeenCalledWith('/api/auth/me', expect.objectContaining({ credentials: 'include' }))
  })

  it('returns null for an empty successful response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }))
    await expect(api('/api/auth/logout', { method: 'POST' })).resolves.toBeNull()
  })

  it('surfaces a safe API error message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'Revisa los datos.' }) }))
    await expect(api('/api/auth/register')).rejects.toThrow('Revisa los datos.')
  })

  it('uses a generic message when the error response is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => { throw new Error('invalid json') } }))
    await expect(api('/api/dashboard/summary')).rejects.toThrow('No se pudo completar la solicitud.')
  })
})

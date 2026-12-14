// In production, route through the frontend origin. This keeps the HttpOnly
// session cookie first-party even when the API runs on Railway.
const localApiUrl = import.meta.env.VITE_API_URL || `http://${globalThis.window?.location?.hostname || '127.0.0.1'}:3000`
const API_URL = (import.meta.env.PROD ? '' : localApiUrl).replace(/\/$/, '')

// Centraliza las llamadas, envía la cookie de sesión y entrega errores legibles a las vistas.
export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  if (response.status === 204) return null
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'No se pudo completar la solicitud.')
  return result
}

// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

function response(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

it('redirects to login when a private route has no restored session', async () => {
  window.history.replaceState(null, '', '/app/dashboard')
  window.scrollTo = vi.fn()
  const fetchMock = vi.fn(async () => response({ error: 'No autorizado.' }, 401))
  vi.stubGlobal('fetch', fetchMock)

  render(<App />)

  expect(await screen.findByRole('heading', { name: /Tu dinero/ })).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/api/auth/me', expect.objectContaining({ credentials: 'include' }))
})

it('restores a valid session and loads the private dashboard after app mount', async () => {
  window.history.replaceState(null, '', '/app/dashboard')
  window.scrollTo = vi.fn()
  const user = { id: 12, name: 'Josef Test', email: 'josef@example.invalid' }
  const fetchMock = vi.fn(async (url) => {
    const path = new URL(url).pathname
    if (path === '/api/auth/me') return response({ user })
    if (path === '/api/dashboard/summary') return response({ summary: { balance: 0, monthlyIncome: 0, monthlyExpense: 0, savingsTotal: 0 } })
    if (path === '/api/dashboard/charts') return response({ charts: { monthly: [], categories: [] } })
    if (path === '/api/dashboard/recent') return response({ transactions: [] })
    throw new Error(`Unexpected API request: ${path}`)
  })
  vi.stubGlobal('fetch', fetchMock)

  render(<App />)

  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy()
  expect(screen.getByText('Hola, Josef')).toBeTruthy()
  expect(fetchMock.mock.calls.some(([url]) => new URL(url).pathname === '/api/auth/me')).toBe(true)
})

it('shows a session error instead of silently returning to login after credentials are accepted', async () => {
  window.history.replaceState(null, '', '/login')
  window.scrollTo = vi.fn()
  const fetchMock = vi.fn(async (url) => {
    const path = new URL(url).pathname
    if (path === '/api/auth/login') return response({ user: { id: 12, name: 'Josef Test', email: 'josef@example.invalid' } })
    if (path === '/api/auth/me') return response({ error: 'La sesión no es válida o expiró.' }, 401)
    throw new Error(`Unexpected API request: ${path}`)
  })
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()

  render(<App />)
  await user.type(await screen.findByPlaceholderText('tu@correo.com'), 'josef@example.invalid')
  await user.type(screen.getByPlaceholderText('Tu contraseña'), 'A-secure-test-password')
  await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }))

  expect((await screen.findByRole('alert')).textContent).toMatch(/sesión/i)
  expect(window.location.pathname).toBe('/login')
})

it('enters the dashboard when login and the restored session both succeed', async () => {
  window.history.replaceState(null, '', '/login')
  window.scrollTo = vi.fn()
  const account = { id: 12, name: 'Josef Test', email: 'josef@example.invalid' }
  const fetchMock = vi.fn(async (url) => {
    const path = new URL(url).pathname
    if (path === '/api/auth/login') return response({ user: account })
    if (path === '/api/auth/me') return response({ user: account })
    if (path === '/api/dashboard/summary') return response({ summary: { balance: 0, monthlyIncome: 0, monthlyExpense: 0, savingsTotal: 0 } })
    if (path === '/api/dashboard/charts') return response({ charts: { monthly: [], categories: [] } })
    if (path === '/api/dashboard/recent') return response({ transactions: [] })
    throw new Error(`Unexpected API request: ${path}`)
  })
  fetchMock.mockImplementationOnce(async () => response({ error: 'Sin sesión.' }, 401))
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()

  render(<App />)
  await user.type(await screen.findByPlaceholderText('tu@correo.com'), 'josef@example.invalid')
  await user.type(screen.getByPlaceholderText('Tu contraseña'), 'A-secure-test-password')
  await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }))

  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy()
})

it('returns to login when the user closes the session', async () => {
  window.history.replaceState(null, '', '/app/dashboard')
  window.scrollTo = vi.fn()
  const fetchMock = vi.fn(async (url, options = {}) => {
    const path = new URL(url).pathname
    if (path === '/api/auth/me') return response({ user: { id: 12, name: 'Josef Test', email: 'josef@example.invalid' } })
    if (path === '/api/auth/logout') return response(null, 204)
    if (path === '/api/dashboard/summary') return response({ summary: { balance: 0, monthlyIncome: 0, monthlyExpense: 0, savingsTotal: 0 } })
    if (path === '/api/dashboard/charts') return response({ charts: { monthly: [], categories: [] } })
    if (path === '/api/dashboard/recent') return response({ transactions: [] })
    throw new Error(`Unexpected API request: ${options.method} ${path}`)
  })
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()

  render(<App />)

  await user.click(await screen.findByRole('button', { name: /Cerrar sesión/ }))
  expect(await screen.findByRole('heading', { name: /Tu dinero/ })).toBeTruthy()
  expect(fetchMock.mock.calls.some(([url]) => new URL(url).pathname === '/api/auth/logout')).toBe(true)
})

it('blocks registration when the password confirmation does not match', async () => {
  window.history.replaceState(null, '', '/register')
  window.scrollTo = vi.fn()
  const fetchMock = vi.fn(async () => response({ error: 'No autorizado.' }, 401))
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()

  render(<App />)

  await user.type(await screen.findByPlaceholderText('Tu nombre'), 'Josef Test')
  await user.type(screen.getByPlaceholderText('tu@correo.com'), 'josef@example.invalid')
  await user.type(screen.getByPlaceholderText('Mín. 12 caracteres, número y símbolo'), 'SecurePass123!')
  await user.type(screen.getByPlaceholderText('Repite tu contraseña'), 'DifferentPass456!')
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('button', { name: /Crear cuenta/ }))

  expect((await screen.findByRole('alert')).textContent).toContain('Las contraseñas no coinciden.')
  expect(fetchMock.mock.calls.some(([url]) => new URL(url).pathname === '/api/auth/register')).toBe(false)
})

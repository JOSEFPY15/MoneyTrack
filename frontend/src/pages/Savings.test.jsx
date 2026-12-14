// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Savings from './Savings.jsx'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function response(body) { return { ok: true, status: 200, json: async () => body } }

it('sends a goal description through the real API client payload', async () => {
  const fetchMock = vi.fn(async (url, options = {}) => {
    if (new URL(url).pathname === '/api/savings' && options.method === 'POST') return response({ goal: { id: 1 } })
    return response({ goals: [] })
  })
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()
  render(<Savings />)
  await user.click(await screen.findByRole('button', { name: /Nueva meta/ }))
  await user.type(screen.getByLabelText('Nombre de la meta'), 'Viaje de estudios')
  await user.type(screen.getByLabelText('Descripción (opcional)'), 'Ahorro para transporte y hospedaje')
  await user.type(screen.getByLabelText('Cantidad objetivo'), '12000')
  await user.click(screen.getByRole('button', { name: 'Guardar meta' }))
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, options]) => new URL(url).pathname === '/api/savings' && options.method === 'POST')).toBe(true))
  const request = fetchMock.mock.calls.find(([url, options]) => new URL(url).pathname === '/api/savings' && options.method === 'POST')
  expect(JSON.parse(request[1].body).description).toBe('Ahorro para transporte y hospedaje')
})

it('shows contribution history and asks the API to reverse one entry', async () => {
  const goal = { id: 4, publicId: 'A01', name: 'Viaje', description: null, targetAmount: 100, currentAmount: 45, targetDate: null }
  let reversed = false
  const fetchMock = vi.fn(async (url, options = {}) => {
    const path = new URL(url).pathname
    if (options.method === 'DELETE') { reversed = true; return { ok: true, status: 204 } }
    if (path.endsWith('/contributions')) return response({ contributions: reversed ? [] : [{ id: 8, publicId: 'AP01', goalId: 4, amount: 45, contributionDate: '2026-11-01' }] })
    return response({ goals: [{ ...goal, currentAmount: reversed ? 0 : 45 }] })
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('confirm', vi.fn(() => true))
  const user = userEvent.setup()
  render(<Savings />)
  await user.click(await screen.findByRole('button', { name: 'Ver aportaciones' }))
  expect(await screen.findByText('Historial de aportaciones')).toBeTruthy()
  expect(screen.getByText('A01')).toBeTruthy()
  expect(screen.getByText('AP01')).toBeTruthy()
  expect(screen.getAllByText('$45.00')).toHaveLength(2)
  await user.click(screen.getByRole('button', { name: 'Eliminar' }))
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, options]) => new URL(url).pathname === '/api/savings/4/contributions/8' && options.method === 'DELETE')).toBe(true))
  expect(await screen.findByText('Aún no hay aportaciones para esta meta.')).toBeTruthy()
})

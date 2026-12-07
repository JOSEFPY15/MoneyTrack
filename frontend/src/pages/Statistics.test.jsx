// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Statistics from './Statistics.jsx'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

function response(body) { return { ok: true, status: 200, json: async () => body } }

it('requests chart data for the selected period and supports custom dates', async () => {
  const fetchMock = vi.fn(async (url) => new URL(url).pathname.endsWith('/summary')
    ? response({ summary: { incomeTotal: 100, expenseTotal: 30, balance: 70 } })
    : response({ charts: { monthly: [], balance: [], categories: [], savings: [] } }))
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()
  render(<Statistics />)
  expect(await screen.findByText('Ingresos acumulados')).toBeTruthy()
  expect(fetchMock.mock.calls.some(([url]) => new URL(url).searchParams.get('period') === 'month')).toBe(true)
  await user.selectOptions(screen.getByLabelText('Periodo'), 'custom')
  await user.type(screen.getByLabelText('Desde'), '2026-01-01')
  await user.type(screen.getByLabelText('Hasta'), '2026-01-31')
  await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => new URL(url).searchParams.get('from') === '2026-01-01' && new URL(url).searchParams.get('to') === '2026-01-31')).toBe(true))
})

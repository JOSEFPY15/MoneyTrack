// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Transactions from './Transactions.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('loads the next page of filtered transaction history', async () => {
  const fetchMock = vi.fn(async (url) => {
    const requestUrl = new URL(url)
    if (requestUrl.pathname.endsWith('/categories')) return { ok: true, status: 200, json: async () => ({ categories: [] }) }
    const offset = Number(requestUrl.searchParams.get('offset') || 0)
    const transactions = Array.from({ length: 20 }, (_, index) => ({
      id: offset + index + 1,
      publicId: `M${String(offset + index + 1).padStart(2, '0')}`,
      description: `Descripción ${offset + index + 1}`,
      category: 'General',
      transactionDate: '2026-11-23',
      type: 'expense',
      amount: 10,
    }))
    return { ok: true, status: 200, json: async () => ({ transactions, total: 45 }) }
  })
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()
  render(<Transactions history />)

  expect(await screen.findByText('Descripción 1')).toBeTruthy()
  expect(screen.getByText('M01')).toBeTruthy()
  expect(screen.getByText('Mostrando 1–20 de 45')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Siguiente' }))

  expect(await screen.findByText('Descripción 21')).toBeTruthy()
  expect(screen.getByText('Mostrando 21–40 de 45')).toBeTruthy()
  expect(fetchMock.mock.calls.some(([url]) => new URL(url).searchParams.get('offset') === '20')).toBe(true)
})

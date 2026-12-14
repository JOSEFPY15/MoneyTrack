// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Budgets from './Budgets.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([
  [85, 'Cerca del límite'],
  [120, 'Límite superado'],
])('announces a budget warning accessibly at %s percent', async (percentage, expectedMessage) => {
  const fetchMock = vi.fn(async (url) => {
    const path = new URL(url).pathname
    if (path === '/api/budgets') return { ok: true, status: 200, json: async () => ({ budgets: [{ id: 1, publicId: 'P01', category: 'Alimentación', amount: 100, spent: percentage, month: 11, year: 2026 }] }) }
    return { ok: true, status: 200, json: async () => ({ categories: [] }) }
  })
  vi.stubGlobal('fetch', fetchMock)

  render(<Budgets />)

  const alert = await screen.findByRole('status')
  expect(alert.textContent).toContain(expectedMessage)
  expect(screen.getByText('P01')).toBeTruthy()
})

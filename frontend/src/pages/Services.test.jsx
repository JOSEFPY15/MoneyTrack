// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/auth-context.js'
import Services from './Services.jsx'

afterEach(cleanup)

function renderServices(user) {
  return render(<AuthContext.Provider value={{ user }}><MemoryRouter><Services /></MemoryRouter></AuthContext.Provider>)
}

it('offers public account paths and does not expose private dashboard links when signed out', () => {
  renderServices(null)
  expect(screen.getAllByRole('link', { name: /Crear una cuenta/ })).toHaveLength(6)
  expect(screen.getByRole('link', { name: 'Iniciar sesión' }).getAttribute('href')).toBe('/login')
  expect(screen.queryByRole('link', { name: 'Utilizar servicio' })).toBeNull()
})

it('links service cards to their existing private modules after authentication', () => {
  renderServices({ id: 3, name: 'Cuenta' })
  expect(screen.getAllByRole('link', { name: /Utilizar servicio/ })).toHaveLength(6)
  const budgetsCard = screen.getAllByRole('heading', { name: 'Presupuestos' })[0].parentElement
  const savingsCard = screen.getAllByRole('heading', { name: 'Metas de ahorro' })[0].parentElement
  expect(within(budgetsCard).getByRole('link').getAttribute('href')).toBe('/app/budgets')
  expect(within(savingsCard).getByRole('link').getAttribute('href')).toBe('/app/savings')
})

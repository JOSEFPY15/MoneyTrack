import { expect, it } from 'vitest'
import { localDateString } from './date.js'

it('formats the local calendar date without shifting it to UTC', () => {
  const localEvening = new Date(2026, 10, 23, 19, 35)
  expect(localDateString(localEvening)).toBe('2026-11-23')
})

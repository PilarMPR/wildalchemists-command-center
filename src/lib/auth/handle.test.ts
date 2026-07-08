import { test, expect } from 'vitest'
import { normalizeHandle, handleToEmail, HANDLE_EMAIL_DOMAIN } from './handle'

// The whole name+code login rests on this mapping being deterministic: the owner
// and the teammate must land on the SAME synthetic email whatever the casing or
// stray spacing, or sign-in silently fails.
test('normalizeHandle lowercases, trims, and strips illegal characters', () => {
  expect(normalizeHandle('Alice')).toBe('alice')
  expect(normalizeHandle('  Bob Smith! ')).toBe('bobsmith')
  expect(normalizeHandle('a.b_c-d')).toBe('a.b_c-d')
})

test('handleToEmail maps a name to the internal domain, consistently', () => {
  expect(handleToEmail('Alice')).toBe(`alice@${HANDLE_EMAIL_DOMAIN}`)
  // Owner typing "Alice" and teammate typing " alice " reach the same account.
  expect(handleToEmail('  ALICE ')).toBe(handleToEmail('alice'))
})

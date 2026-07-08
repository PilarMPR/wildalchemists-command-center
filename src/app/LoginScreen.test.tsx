import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'

// Force the "Firebase not configured" path deterministically, independent of any
// local .env the dev/test environment may have picked up.
vi.mock('../lib/firebase', () => ({
  auth: null,
  db: null,
  firebaseConfigured: false,
  requireDb: () => {
    throw new Error('not configured')
  },
}))

import { AuthProvider } from '../lib/auth/AuthProvider'
import LoginScreen from './LoginScreen'

// With Firebase unconfigured, the login screen must degrade gracefully: render,
// warn it's unconfigured, and disable the sign-in controls rather than crash. This
// exercises the AuthProvider → context → LoginScreen wiring in jsdom.
test('login screen degrades gracefully when Firebase is unconfigured', () => {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <LoginScreen />
      </MemoryRouter>
    </AuthProvider>,
  )

  expect(screen.getByText(/isn’t configured yet/i)).toBeInTheDocument()
  // Name + code form is present…
  expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/code/i)).toBeInTheDocument()
  // …and the owner Google button is disabled without config.
  expect(screen.getByRole('button', { name: /owner sign-in with google/i })).toBeDisabled()
})

import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth/useAuth'

/**
 * Auth gate. Blocks the shell until Firebase auth resolves and the user is a
 * member. Non-members (signed in without the `member` claim) are sent to
 * `/login`, which shows an "access not authorized" message rather than looping.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isMember, loading } = useAuth()

  if (loading) {
    return <div className="app-loading">Loading…</div>
  }
  if (!user || !isMember) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

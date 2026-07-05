import type { ReactNode } from 'react'

/**
 * Auth gate. In M0 this is a pass-through so the shell is runnable without
 * Firebase. M1 wires it to the auth context: show a loading state while auth
 * resolves, and redirect to `/login` when there's no authenticated member.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  return <>{children}</>
}

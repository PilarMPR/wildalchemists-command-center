import { useContext } from 'react'
import { AuthContext } from './context'

/** Access the current auth state (user, role, membership, loading). */
export function useAuth() {
  return useContext(AuthContext)
}

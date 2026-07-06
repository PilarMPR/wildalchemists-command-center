import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { AuthContext, initialAuthState, type AuthState, type Role } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialAuthState)

  useEffect(() => {
    if (!auth) {
      setState((s) => ({ ...s, loading: false }))
      return
    }
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ ...initialAuthState, loading: false, configured: true })
        return
      }
      // Membership + role live in custom claims, set by scripts/setClaims.mjs.
      const token = await user.getIdTokenResult()
      setState({
        user,
        role: (token.claims.role as Role) ?? null,
        isMember: token.claims.member === true,
        loading: false,
        configured: true,
      })
    })
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

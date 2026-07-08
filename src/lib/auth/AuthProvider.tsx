import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { memberDocPath } from '../project'
import { AuthContext, initialAuthState, type AuthState, type Role } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialAuthState)

  useEffect(() => {
    if (!auth || !db) {
      setState((s) => ({ ...s, loading: false }))
      return
    }

    // Live subscription to the current user's member doc, torn down whenever the
    // signed-in user changes (or on unmount).
    let unsubMember: (() => void) | null = null
    const stopMember = () => {
      if (unsubMember) {
        unsubMember()
        unsubMember = null
      }
    }

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      stopMember()

      if (!user) {
        setState({ ...initialAuthState, loading: false, configured: true })
        return
      }

      // Membership + role live in projects/<pid>/members/<uid>. Subscribing (not a
      // one-shot read) means role changes and revokes take effect live — no more
      // "sign out and back in". A member may always read their own doc (rules).
      const ref = doc(db!, memberDocPath(user.uid))
      unsubMember = onSnapshot(
        ref,
        (snap) => {
          const data = snap.exists() ? snap.data() : null
          const active = !!data && data.disabled !== true
          setState({
            user,
            role: active ? ((data!.role as Role) ?? null) : null,
            isMember: active,
            displayName: (data?.displayName as string) ?? user.displayName ?? user.email,
            loading: false,
            configured: true,
          })
        },
        () => {
          // Permission-denied / offline → treat as not a member rather than crash.
          setState({
            user,
            role: null,
            isMember: false,
            displayName: user.displayName ?? user.email,
            loading: false,
            configured: true,
          })
        },
      )
    })

    return () => {
      stopMember()
      unsubAuth()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

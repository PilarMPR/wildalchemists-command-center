import { createContext } from 'react'
import type { User } from 'firebase/auth'
import { firebaseConfigured } from '../firebase'

export type Role = 'owner' | 'editor' | null

export interface AuthState {
  /** The signed-in Firebase user, or null. */
  user: User | null
  /** Role from the member doc (`owner` | `editor`), or null. */
  role: Role
  /** True when a non-disabled member doc exists for the user — the access gate. */
  isMember: boolean
  /** Friendly name from the member doc (falls back to email), or null. */
  displayName: string | null
  /** True while the initial auth state is resolving. */
  loading: boolean
  /** False when VITE_FIREBASE_* env is missing (early dev). */
  configured: boolean
}

export const initialAuthState: AuthState = {
  user: null,
  role: null,
  isMember: false,
  displayName: null,
  loading: firebaseConfigured,
  configured: firebaseConfigured,
}

export const AuthContext = createContext<AuthState>(initialAuthState)

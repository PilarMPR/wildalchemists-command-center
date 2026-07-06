import { createContext } from 'react'
import type { User } from 'firebase/auth'
import { firebaseConfigured } from '../firebase'

export type Role = 'owner' | 'editor' | null

export interface AuthState {
  /** The signed-in Firebase user, or null. */
  user: User | null
  /** Role from the custom claim (`owner` | `editor`), or null. */
  role: Role
  /** True when the `member` custom claim is set — the real access gate. */
  isMember: boolean
  /** True while the initial auth state is resolving. */
  loading: boolean
  /** False when VITE_FIREBASE_* env is missing (early dev). */
  configured: boolean
}

export const initialAuthState: AuthState = {
  user: null,
  role: null,
  isMember: false,
  loading: firebaseConfigured,
  configured: firebaseConfigured,
}

export const AuthContext = createContext<AuthState>(initialAuthState)

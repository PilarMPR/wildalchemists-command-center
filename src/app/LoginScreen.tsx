import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { auth, firebaseConfigured } from '../lib/firebase'
import { useAuth } from '../lib/auth/useAuth'

export default function LoginScreen() {
  const { user, isMember, loading } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">Loading…</div>
      </div>
    )
  }

  // Already signed in and authorized → into the app.
  if (user && isMember) return <Navigate to="/kanban" replace />

  async function signIn() {
    if (!auth) return
    setBusy(true)
    setError(null)
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (e) {
      const code = (e as { code?: string }).code
      // User dismissing the popup isn't an error worth surfacing.
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError('Sign-in failed. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="sidebar__brand-mark">◆</span> Command Center
        </div>

        {!firebaseConfigured && (
          <p className="auth-warn">
            Firebase isn’t configured yet. Add your <code>VITE_FIREBASE_*</code> values to
            <code> .env.local</code> and restart the dev server.
          </p>
        )}

        {user && !isMember ? (
          <div className="auth-denied">
            <p>
              Your account <strong>{user.email}</strong> isn’t authorized for this
              workspace.
            </p>
            <p>Ask the owner to grant you access, then sign in again.</p>
            <button className="btn" type="button" onClick={() => auth && signOut(auth)}>
              Sign out
            </button>
          </div>
        ) : (
          <>
            <p className="auth-lead">Sign in with your Google account to continue.</p>
            {error && <p className="auth-error">{error}</p>}
            <button
              className="btn btn--google"
              type="button"
              onClick={signIn}
              disabled={busy || !firebaseConfigured}
            >
              {busy ? 'Signing in…' : 'Continue with Google'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

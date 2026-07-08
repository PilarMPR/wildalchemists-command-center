import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth, firebaseConfigured } from '../lib/firebase'
import { handleToEmail } from '../lib/auth/handle'
import { useAuth } from '../lib/auth/useAuth'

export default function LoginScreen() {
  const { user, isMember, loading } = useAuth()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'code' | 'google' | null>(null)

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">Loading…</div>
      </div>
    )
  }

  // Already signed in and authorized → into the app.
  if (user && isMember) return <Navigate to="/kanban" replace />

  async function signInWithCode(e: React.FormEvent) {
    e.preventDefault()
    if (!auth) return
    setBusy('code')
    setError(null)
    try {
      await signInWithEmailAndPassword(auth, handleToEmail(name), code)
    } catch {
      // Firebase returns the same code for unknown user / wrong password; keep the
      // message generic so it doesn't reveal which names exist.
      setError('Incorrect name or code.')
    } finally {
      setBusy(null)
    }
  }

  async function signInWithGoogle() {
    if (!auth) return
    setBusy('google')
    setError(null)
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (e) {
      const c = (e as { code?: string }).code
      if (c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') {
        setError('Sign-in failed. Please try again.')
      }
    } finally {
      setBusy(null)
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
            <p>Ask the owner for access, then sign in again.</p>
            <button className="btn" type="button" onClick={() => auth && signOut(auth)}>
              Sign out
            </button>
          </div>
        ) : (
          <>
            <p className="auth-lead">Sign in with the name and code you were given.</p>
            {error && <p className="auth-error">{error}</p>}

            <form className="auth-form" onSubmit={signInWithCode}>
              <label className="field">
                Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </label>
              <label className="field">
                Code
                <input
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoComplete="current-password"
                />
              </label>
              <button
                className="btn"
                type="submit"
                disabled={busy !== null || !firebaseConfigured || !name || !code}
              >
                {busy === 'code' ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="auth-divider">
              <span>owner</span>
            </div>

            <button
              className="btn btn--ghost btn--google"
              type="button"
              onClick={signInWithGoogle}
              disabled={busy !== null || !firebaseConfigured}
            >
              {busy === 'google' ? 'Signing in…' : 'Owner sign-in with Google'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

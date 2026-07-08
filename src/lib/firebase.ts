import {
  initializeApp,
  getApps,
  getApp,
  deleteApp,
  type FirebaseApp,
} from 'firebase/app'
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  type Auth,
} from 'firebase/auth'
import { initializeFirestore, type Firestore } from 'firebase/firestore'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'
import { firebaseConfig, isFirebaseConfigured, recaptchaSiteKey } from '../config/env'

// Re-export so UI can show a "not configured yet" state before real env is set.
export const firebaseConfigured = isFirebaseConfigured

let _app: FirebaseApp | null = null
let _auth: Auth | null = null
let _db: Firestore | null = null

if (isFirebaseConfigured) {
  _app = initializeApp(firebaseConfig)

  // App Check blocks calls from outside our app even though the config is public.
  // Requires a reCAPTCHA v3 site key; skipped in dev when the key isn't set.
  if (recaptchaSiteKey) {
    initializeAppCheck(_app, {
      provider: new ReCaptchaV3Provider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    })
  }

  _auth = getAuth(_app)
  // Auto-detect long-polling: Firestore's realtime WebChannel gets blocked by
  // strict browser privacy modes (Firefox tracking protection), some proxies, and
  // ad blockers — the symptom is "Listen stream transport errored" / CORS failures.
  // This transparently falls back to long-polling when that happens.
  _db = initializeFirestore(_app, { experimentalAutoDetectLongPolling: true })
}

/** Auth instance, or null when Firebase env isn't configured yet. */
export const auth = _auth
/** Firestore instance, or null when Firebase env isn't configured yet. */
export const db = _db

/** Firestore accessor for data code that legitimately requires a live DB. */
export function requireDb(): Firestore {
  if (!_db) throw new Error('Firebase is not configured (missing VITE_FIREBASE_* env).')
  return _db
}

const PROVISIONER_APP = 'user-provisioner'

/**
 * Run an auth operation on a throwaway *secondary* Firebase app, so it never
 * disturbs the current (owner) session — `createUser`/`signIn` swap the signed-in
 * user on whichever app they run against. Signs the caller's work out via the
 * passed auth and always tears the app down.
 */
async function withSecondaryAuth<T>(fn: (auth: Auth) => Promise<T>): Promise<T> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured (missing VITE_FIREBASE_* env).')
  }
  // Reuse-or-recreate by fixed name; a prior failed run may have left it around.
  const existing = getApps().find((a) => a.name === PROVISIONER_APP)
  if (existing) await deleteApp(existing)

  const app = initializeApp(firebaseConfig, PROVISIONER_APP)
  try {
    // Match the primary app so App Check enforcement (if on for Auth) is satisfied.
    if (recaptchaSiteKey) {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: false,
      })
    }
    return await fn(getAuth(app))
  } finally {
    await deleteApp(getApp(PROVISIONER_APP))
  }
}

/**
 * Create a Firebase Auth account without touching the owner's session. Returns
 * the new user's uid so the caller can write their member doc.
 */
export async function createAuthUser(
  email: string,
  password: string,
  displayName: string,
): Promise<string> {
  return withSecondaryAuth(async (auth) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (displayName) await updateProfile(cred.user, { displayName })
    await signOut(auth)
    return cred.user.uid
  })
}

/**
 * Resolve an existing account's uid by signing in with its credentials (on the
 * secondary app). Returns null when the credentials don't match — used to detect
 * and adopt a half-created "orphan" account (auth exists, member doc doesn't).
 */
export async function getAuthUserUid(
  email: string,
  password: string,
): Promise<string | null> {
  return withSecondaryAuth(async (auth) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const { uid } = cred.user
      await signOut(auth)
      return uid
    } catch (e) {
      const code = (e as { code?: string }).code
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        return null
      }
      throw e
    }
  })
}

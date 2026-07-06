import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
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
  _db = getFirestore(_app)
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

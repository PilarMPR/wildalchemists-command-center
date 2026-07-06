// Firebase web config — PUBLIC by design (it ships in the client bundle). Security
// is enforced by Auth + Firestore Rules + App Check, never by hiding these values.
// Injected from VITE_FIREBASE_* env: `.env.local` in dev, GitHub Actions secrets in CI.
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// True once the essential values are present, so the app can render a helpful
// "not configured yet" state instead of crashing during early development.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
)

export const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY

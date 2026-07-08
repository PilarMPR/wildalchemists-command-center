// One-time bootstrap for the Hot Potato project. Creates the project doc, the
// owner member doc, and the Card-ID counter. Membership is DOC-based: the owner
// member doc IS what grants access (no custom claims).
//
//   node scripts/seed.mjs <ownerEmail>
//
// The owner signs in with Google — sign in once first (you'll see "not
// authorized"; that just creates your Auth record). Requires a service-account key.
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'

const [, , ownerEmail] = process.argv
if (!ownerEmail) {
  console.error('Usage: node scripts/seed.mjs <ownerEmail>')
  process.exit(1)
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json'
initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })

const owner = await getAuth().getUserByEmail(ownerEmail)

const db = getFirestore()
const pid = 'hotPotato'

await db.doc(`projects/${pid}`).set(
  { name: 'Hot Potato', createdAt: FieldValue.serverTimestamp(), activeWeekId: null },
  { merge: true },
)
await db.doc(`projects/${pid}/members/${owner.uid}`).set(
  {
    displayName: owner.displayName || ownerEmail,
    email: ownerEmail,
    role: 'owner',
    color: '#6d5cff',
    disabled: false,
    createdAt: FieldValue.serverTimestamp(),
  },
  { merge: true },
)
await db.doc(`projects/${pid}/counters/cards`).set({ seq: 0 }, { merge: true })

console.log(`✓ Seeded projects/${pid} with owner ${ownerEmail} (uid ${owner.uid}).`)
console.log('  Access is live immediately (doc-based membership — no claim refresh needed).')

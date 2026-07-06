// One-time bootstrap for the Hot Potato project. Creates the project doc, the
// owner member, and the Card-ID counter, and grants the owner claim.
//
//   node scripts/seed.mjs <ownerEmail>
//
// The owner account must already exist in Firebase Auth (create it in the console
// first). Requires a service-account key (see scripts/README.md).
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
await getAuth().setCustomUserClaims(owner.uid, { member: true, role: 'owner' })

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
  },
  { merge: true },
)
await db.doc(`projects/${pid}/counters/cards`).set({ seq: 0 }, { merge: true })

console.log(`✓ Seeded projects/${pid} with owner ${ownerEmail} (uid ${owner.uid}).`)
console.log('  Settings defaults (statuses/priorities/urgencies/areas) are seeded in M2.')

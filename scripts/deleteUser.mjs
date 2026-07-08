// Fully delete a teammate: removes BOTH their Auth account and their member doc.
// Use to hard-delete someone, or to clean up an "orphan" account left by a create
// that failed after the account was made. (In-app "Revoke" only disables the
// member doc; it doesn't remove the Auth account — that needs the Admin SDK.)
//
//   node scripts/deleteUser.mjs <name|email>
//
// Teammates' names map to <handle>@members.wildalchemists.app. Requires a
// service-account key (see scripts/README.md).
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

// Keep in sync with src/lib/auth/handle.ts
const HANDLE_EMAIL_DOMAIN = 'members.wildalchemists.app'
const normalizeHandle = (h) => h.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')

const [, , who] = process.argv
if (!who) {
  console.error('Usage: node scripts/deleteUser.mjs <name|email>')
  process.exit(1)
}
const email = who.includes('@') ? who : `${normalizeHandle(who)}@${HANDLE_EMAIL_DOMAIN}`

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json'
initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })

const user = await getAuth().getUserByEmail(email)
await getFirestore().doc(`projects/hotPotato/members/${user.uid}`).delete() // no-op if absent
await getAuth().deleteUser(user.uid)

console.log(`✓ Deleted ${email} (uid ${user.uid}): Auth account + member doc removed.`)

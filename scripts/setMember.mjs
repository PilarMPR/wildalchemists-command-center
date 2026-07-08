// Grant or adjust a Google (owner) account's membership by writing their member
// doc. Membership is now DOC-based (not custom claims): access = a non-disabled
// projects/hotPotato/members/<uid> doc. Code-based teammates are created from the
// Team screen in the app; this script is for owner accounts that sign in with
// Google, and for CLI fixes.
//
//   node scripts/setMember.mjs <email> <owner|editor>
//
// The account must have signed in once (so its Auth record exists). Requires a
// service-account key (see scripts/README.md).
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'

const [, , email, role = 'editor'] = process.argv
if (!email) {
  console.error('Usage: node scripts/setMember.mjs <email> <owner|editor>')
  process.exit(1)
}
if (role !== 'owner' && role !== 'editor') {
  console.error(`Invalid role "${role}" — must be "owner" or "editor".`)
  process.exit(1)
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json'
initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })

const user = await getAuth().getUserByEmail(email)
await getFirestore()
  .doc(`projects/hotPotato/members/${user.uid}`)
  .set(
    {
      displayName: user.displayName || email,
      email,
      role,
      color: '#6d5cff',
      disabled: false,
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  )

console.log(`✓ ${email} (uid ${user.uid}) → member { role: '${role}' }. Access is live.`)

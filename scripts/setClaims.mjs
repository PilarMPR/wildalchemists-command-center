// Grant a teammate access by setting their membership custom claims.
//
//   node scripts/setClaims.mjs <email> <owner|editor>
//
// Requires a Firebase Admin service-account key (see scripts/README.md), pointed
// to by GOOGLE_APPLICATION_CREDENTIALS or ./service-account.json.
// The user must sign out/in afterwards for the new claims to take effect.
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const [, , email, role = 'editor'] = process.argv

if (!email) {
  console.error('Usage: node scripts/setClaims.mjs <email> <owner|editor>')
  process.exit(1)
}
if (role !== 'owner' && role !== 'editor') {
  console.error(`Invalid role "${role}" — must be "owner" or "editor".`)
  process.exit(1)
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json'
initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })

const user = await getAuth().getUserByEmail(email)
await getAuth().setCustomUserClaims(user.uid, { member: true, role })

console.log(`✓ ${email} (uid ${user.uid}) → { member: true, role: '${role}' }`)
console.log('  They must sign out and back in for the claim to take effect.')

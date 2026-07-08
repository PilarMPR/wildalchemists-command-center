// Reset a code-based teammate's login code.
//
//   node scripts/setPassword.mjs <name|email> <newCode>
//
// Teammates sign in with a NAME + CODE. The name maps to a synthetic internal
// email (<handle>@members.wildalchemists.app), so pass either the name (e.g.
// "alice") or the full email. Resets can't run in the browser (no real inbox, no
// admin from the client), so this is the tool the Team screen points you to.
// Requires a service-account key (see scripts/README.md).
import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// Keep in sync with src/lib/auth/handle.ts
const HANDLE_EMAIL_DOMAIN = 'members.wildalchemists.app'
const normalizeHandle = (h) => h.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')

const [, , who, newCode] = process.argv
if (!who || !newCode) {
  console.error('Usage: node scripts/setPassword.mjs <name|email> <newCode>')
  process.exit(1)
}
if (newCode.length < 6) {
  console.error('Code must be at least 6 characters.')
  process.exit(1)
}
const email = who.includes('@') ? who : `${normalizeHandle(who)}@${HANDLE_EMAIL_DOMAIN}`

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json'
initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) })

const user = await getAuth().getUserByEmail(email)
await getAuth().updateUser(user.uid, { password: newCode })

console.log(`✓ Reset code for ${email} (uid ${user.uid}). Give them the new code.`)

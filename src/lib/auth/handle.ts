// Teammates sign in with a NAME + CODE — never an email. Firebase Auth still needs
// an email identifier under the hood, so we map each handle to a synthetic, never-
// routed internal address. The domain is intentionally one with no mail server:
// no reset/verification email is ever sent to it (teammate code resets run via
// scripts/setPassword.mjs). Keep this domain in sync with scripts/setPassword.mjs.
export const HANDLE_EMAIL_DOMAIN = 'members.wildalchemists.app'

/** Lowercase, trim, strip anything but [a-z0-9._-] so the same name always maps
 *  to the same account whether the owner or the teammate types it. */
export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')
}

/** The synthetic login email for a handle. */
export function handleToEmail(handle: string): string {
  return `${normalizeHandle(handle)}@${HANDLE_EMAIL_DOMAIN}`
}

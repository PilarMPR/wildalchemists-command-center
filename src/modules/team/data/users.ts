import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { requireDb, createAuthUser, getAuthUserUid } from '../../../lib/firebase'
import { PROJECT_ID } from '../../../lib/project'
import { handleToEmail, normalizeHandle } from '../../../lib/auth/handle'
import type { Member } from '../../kanban/model'

const membersCol = () => collection(requireDb(), 'projects', PROJECT_ID, 'members')
const memberDoc = (uid: string) =>
  doc(requireDb(), 'projects', PROJECT_ID, 'members', uid)

// Avatar/tag colours, assigned deterministically so a member keeps the same one.
const COLORS = ['#6d5cff', '#c471ed', '#f5a623', '#28a745', '#4a90d9', '#e2483d']
const colorFor = (seed: string) =>
  COLORS[[...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length]

/** Subscribe to the full member roster (unsorted; callers sort for display). */
export function subscribeMembers(
  onChange: (members: Member[]) => void,
  onError?: (e: Error) => void,
): () => void {
  return onSnapshot(
    membersCol(),
    (snap) =>
      onChange(snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<Member, 'uid'>) }))),
    (err) => onError?.(err),
  )
}

export interface NewMemberInput {
  /** Login name AND shown name; normalised to the login handle. */
  name: string
  /** The code (password) the owner hands out. Firebase requires ≥ 6 chars. */
  code: string
  role: 'owner' | 'editor'
}

/**
 * Create a code-based teammate: makes the Auth account (on a secondary app, so the
 * owner stays signed in) then writes their member doc. Throws with a friendly
 * message on the common failures.
 */
export async function createMember(input: NewMemberInput): Promise<void> {
  const handle = normalizeHandle(input.name)
  if (!handle) throw new Error('Enter a name (letters, numbers, . _ - only).')
  if (input.code.length < 6) throw new Error('Code must be at least 6 characters.')

  const email = handleToEmail(handle)
  let uid: string
  try {
    uid = await createAuthUser(email, input.code, input.name.trim())
  } catch (e) {
    const code = (e as { code?: string }).code
    if (code === 'auth/email-already-in-use') {
      // The auth account exists. If a member doc also exists, the name is genuinely
      // taken. Otherwise it's an "orphan" from an earlier attempt that failed after
      // creating the account — adopt it (if the code matches) and heal it below.
      uid = await adoptOrphan(email, input.code, handle)
    } else if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Email/Password sign-in is not enabled yet. Turn it on in Firebase Console → Authentication → Sign-in method.',
      )
    } else {
      throw new Error('Could not create the account. Please try again.')
    }
  }

  // merge:true so re-running on a healed orphan is idempotent.
  await setDoc(
    memberDoc(uid),
    {
      handle,
      displayName: input.name.trim(),
      email,
      role: input.role,
      color: colorFor(uid),
      disabled: false,
      createdAt: serverTimestamp(),
    },
    { merge: true },
  )
}

/**
 * Handle "name already taken" on create: distinguish a real member from an orphan
 * (auth account with no member doc, left by an earlier failed attempt). Returns the
 * uid to heal, or throws "already taken" when it's a genuine member or the code
 * doesn't match the existing account.
 */
async function adoptOrphan(
  email: string,
  code: string,
  handle: string,
): Promise<string> {
  const takenError = new Error(`The name "${handle}" is already taken.`)

  const existingUid = await getAuthUserUid(email, code)
  if (!existingUid) throw takenError // account exists but the code doesn't match

  const memberSnap = await getDoc(memberDoc(existingUid))
  if (memberSnap.exists()) throw takenError // a real, fully-created member

  return existingUid // orphan — safe to adopt + heal
}

/** Change a member's role (owner-only per rules). */
export async function setMemberRole(uid: string, role: 'owner' | 'editor'): Promise<void> {
  await updateDoc(memberDoc(uid), { role })
}

/** Revoke (disabled=true) or restore (false) a member's access. */
export async function setMemberDisabled(uid: string, disabled: boolean): Promise<void> {
  await updateDoc(memberDoc(uid), { disabled })
}

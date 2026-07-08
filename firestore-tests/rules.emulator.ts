// Firestore Security Rules tests — run against the emulator, NOT the normal unit
// suite. Named `.emulator.ts` (not `.test.ts`) so `npm test` ignores it; run with:
//
//   npm run test:rules
//
// which wraps this in `firebase emulators:exec` (needs Java + firebase-tools).
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, test } from 'vitest'
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const PID = 'hotPotato'
const memberPath = (uid: string) => `projects/${PID}/members/${uid}`
const cardPath = (id: string) => `projects/${PID}/cards/${id}`
const settingsPath = () => `projects/${PID}/settings/board`

const validCard = (updatedBy: string) => ({
  title: 'A card',
  status: 'todo',
  priority: 'low',
  urgency: 'low',
  departments: [],
  subtasks: [],
  updatedBy,
})

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-hotpotato',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  })
})

afterAll(() => env.cleanup())

// Fresh state each test; seed the roster + one card with rules disabled.
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    // owner1/editor1 have NO `disabled` field — mirrors real docs seeded before
    // the field existed. revoked1 is explicitly disabled.
    await setDoc(doc(db, memberPath('owner1')), { role: 'owner' })
    await setDoc(doc(db, memberPath('editor1')), { role: 'editor' })
    await setDoc(doc(db, memberPath('revoked1')), { role: 'editor', disabled: true })
    await setDoc(doc(db, cardPath('c1')), validCard('editor1'))
    await setDoc(doc(db, settingsPath()), { statuses: [] })
  })
})

const owner = () => env.authenticatedContext('owner1').firestore()
const editor = () => env.authenticatedContext('editor1').firestore()
const revoked = () => env.authenticatedContext('revoked1').firestore()
const stranger = () => env.authenticatedContext('stranger').firestore()
const anon = () => env.unauthenticatedContext().firestore()

describe('membership gate', () => {
  test('a non-member cannot read cards', async () => {
    await assertFails(getDoc(doc(stranger(), cardPath('c1'))))
  })

  test('an anonymous user cannot read cards', async () => {
    await assertFails(getDoc(doc(anon(), cardPath('c1'))))
  })

  test('a member (editor) can read cards and settings', async () => {
    await assertSucceeds(getDoc(doc(editor(), cardPath('c1'))))
    await assertSucceeds(getDoc(doc(editor(), settingsPath())))
  })

  test('a disabled member is treated as a non-member', async () => {
    await assertFails(getDoc(doc(revoked(), cardPath('c1'))))
  })

  test('any signed-in user may read their OWN member doc (member or not)', async () => {
    await assertSucceeds(getDoc(doc(stranger(), memberPath('stranger'))))
    await assertSucceeds(getDoc(doc(editor(), memberPath('editor1'))))
  })
})

describe('role-based writes', () => {
  test('editor can create a valid card', async () => {
    await assertSucceeds(setDoc(doc(editor(), cardPath('c2')), validCard('editor1')))
  })

  test('card writes must set updatedBy to the caller', async () => {
    await assertFails(setDoc(doc(editor(), cardPath('c3')), validCard('someone-else')))
  })

  test('editor cannot write settings (owner-only)', async () => {
    await assertFails(setDoc(doc(editor(), settingsPath()), { statuses: [] }))
  })

  test('owner can write settings', async () => {
    await assertSucceeds(setDoc(doc(owner(), settingsPath()), { statuses: [] }))
  })

  test('owner can add a member; editor cannot (no self-promotion)', async () => {
    await assertSucceeds(
      setDoc(doc(owner(), memberPath('newbie')), { role: 'editor', disabled: false }),
    )
    await assertFails(
      setDoc(doc(editor(), memberPath('newbie2')), { role: 'owner', disabled: false }),
    )
  })
})

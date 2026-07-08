import { describe, test, expect, vi, beforeEach } from 'vitest'

// createMember validates input, maps common Auth errors to friendly messages, and
// "adopts" a half-created orphan account. Mock the firebase + firestore layers so
// we exercise that orchestration without a live backend.
vi.mock('../../../lib/firebase', () => ({
  createAuthUser: vi.fn(),
  getAuthUserUid: vi.fn(),
  requireDb: vi.fn(() => ({})),
}))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => ({})),
  doc: vi.fn(() => ({})),
  getDoc: vi.fn(),
  setDoc: vi.fn(() => Promise.resolve()),
  updateDoc: vi.fn(() => Promise.resolve()),
  onSnapshot: vi.fn(),
  serverTimestamp: vi.fn(() => 'ts'),
}))

import { createAuthUser, getAuthUserUid } from '../../../lib/firebase'
import { getDoc, setDoc } from 'firebase/firestore'
import { createMember } from './users'

const mockCreate = vi.mocked(createAuthUser)
const mockGetUid = vi.mocked(getAuthUserUid)
const mockGetDoc = vi.mocked(getDoc)
const mockSetDoc = vi.mocked(setDoc)

const input = (over = {}) => ({ name: 'Alice', code: 'abcdef', role: 'editor' as const, ...over })

describe('createMember', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('rejects an empty name and never creates an account', async () => {
    await expect(createMember(input({ name: '  ' }))).rejects.toThrow(/name/i)
    expect(mockCreate).not.toHaveBeenCalled()
  })

  test('rejects a code shorter than 6 characters', async () => {
    await expect(createMember(input({ code: '123' }))).rejects.toThrow(/at least 6/i)
    expect(mockCreate).not.toHaveBeenCalled()
  })

  test('creates the auth account and writes the member doc on the happy path', async () => {
    mockCreate.mockResolvedValueOnce('uid-new')
    await createMember(input())
    expect(mockSetDoc).toHaveBeenCalledTimes(1)
  })

  test('explains when Email/Password sign-in is not enabled yet', async () => {
    mockCreate.mockRejectedValueOnce({ code: 'auth/operation-not-allowed' })
    await expect(createMember(input())).rejects.toThrow(/Email\/Password/i)
  })

  test('reports "already taken" when the account exists and the code does not match', async () => {
    mockCreate.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    mockGetUid.mockResolvedValueOnce(null)
    await expect(createMember(input())).rejects.toThrow(/already taken/i)
    expect(mockSetDoc).not.toHaveBeenCalled()
  })

  test('reports "already taken" when it is a real, fully-created member', async () => {
    mockCreate.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    mockGetUid.mockResolvedValueOnce('uid-real')
    mockGetDoc.mockResolvedValueOnce({ exists: () => true } as never)
    await expect(createMember(input())).rejects.toThrow(/already taken/i)
    expect(mockSetDoc).not.toHaveBeenCalled()
  })

  test('adopts and heals an orphan account (auth exists, member doc does not)', async () => {
    mockCreate.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    mockGetUid.mockResolvedValueOnce('uid-orphan')
    mockGetDoc.mockResolvedValueOnce({ exists: () => false } as never)
    await createMember(input())
    expect(mockSetDoc).toHaveBeenCalledTimes(1)
  })
})

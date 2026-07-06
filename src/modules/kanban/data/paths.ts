import { collection, doc } from 'firebase/firestore'
import { requireDb } from '../../../lib/firebase'

// Single-project for now (the data model supports many; a switcher comes later).
export const PROJECT_ID = 'hotPotato'

export const projectDoc = () => doc(requireDb(), 'projects', PROJECT_ID)
export const settingsDoc = () =>
  doc(requireDb(), 'projects', PROJECT_ID, 'settings', 'board')
export const membersCol = () =>
  collection(requireDb(), 'projects', PROJECT_ID, 'members')
export const cardsCol = () => collection(requireDb(), 'projects', PROJECT_ID, 'cards')
export const cardDoc = (id: string) =>
  doc(requireDb(), 'projects', PROJECT_ID, 'cards', id)
export const sprintsCol = () =>
  collection(requireDb(), 'projects', PROJECT_ID, 'sprints')
export const counterDoc = () =>
  doc(requireDb(), 'projects', PROJECT_ID, 'counters', 'cards')

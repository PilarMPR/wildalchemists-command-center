import { collection, doc } from 'firebase/firestore'
import { requireDb } from '../../../lib/firebase'
import { PROJECT_ID } from '../../../lib/project'

// Re-exported for existing kanban imports; the source of truth is lib/project.
export { PROJECT_ID }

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

import type { Timestamp } from 'firebase/firestore'

// ---- Settings (editable in the Settings modal) ---------------------------

export interface SubCategory {
  id: string
  label: string
}

export interface StatusDef {
  id: string
  label: string
  color: string
  order: number
}

export interface PriorityDef {
  id: string
  label: string
  color: string
  order: number
}

export interface UrgencyDef {
  id: string
  label: string
  color: string
  order: number
}

export interface AreaDef {
  id: string
  label: string
  color: string
  icon: string // lucide icon name
  subcategories: SubCategory[]
}

export interface BoardSettings {
  statuses: StatusDef[]
  priorities: PriorityDef[]
  urgencies: UrgencyDef[]
  areas: AreaDef[]
}

// Status ids the Kanban↔Sprints coupling relies on (M4/M5). Present in the
// defaults; keep them if you rename these columns.
export const STATUS_BACKLOG = 'backlog'
export const STATUS_TODO = 'todo'

export const DEFAULT_SETTINGS: BoardSettings = {
  statuses: [
    { id: STATUS_BACKLOG, label: 'Backlog', color: '#8b93a7', order: 0 },
    { id: STATUS_TODO, label: 'To-Do', color: '#6d5cff', order: 1 },
    { id: 'in-progress', label: 'In Progress', color: '#f5a623', order: 2 },
    { id: 'review', label: 'Review', color: '#c471ed', order: 3 },
    { id: 'done', label: 'Done', color: '#28a745', order: 4 },
  ],
  priorities: [
    { id: 'low', label: 'Low', color: '#8b93a7', order: 0 },
    { id: 'medium', label: 'Medium', color: '#4a90d9', order: 1 },
    { id: 'high', label: 'High', color: '#f5a623', order: 2 },
    { id: 'urgent', label: 'Urgent', color: '#e2483d', order: 3 },
  ],
  urgencies: [
    { id: 'low', label: 'Low', color: '#8b93a7', order: 0 },
    { id: 'medium', label: 'Medium', color: '#4a90d9', order: 1 },
    { id: 'high', label: 'High', color: '#f5a623', order: 2 },
    { id: 'urgent', label: 'Urgent', color: '#e2483d', order: 3 },
  ],
  areas: [
    { id: 'design', label: 'Design', color: '#c471ed', icon: 'PenTool', subcategories: [] },
    { id: 'art', label: 'Art', color: '#f5a623', icon: 'Palette', subcategories: [] },
    { id: 'programming', label: 'Programming', color: '#4a90d9', icon: 'Code', subcategories: [] },
  ],
}

// ---- Cards & sprints (used from M3 on) -----------------------------------

export interface Subtask {
  id: string
  area: string // area id, or 'general'
  title: string
  done: boolean
}

export interface Card {
  id: string // Firestore doc id
  cardId: string // human id, e.g. 'HP-14'
  title: string
  description: string
  departments: string[] // area ids
  borderDept: string // primary area id → card border color
  status: string
  priority: string
  urgency: string
  assignee: string | null // member uid
  dueDate: Timestamp | null
  subtasks: Subtask[]
  completedCount: number
  totalCount: number
  order: string // fractional-indexing rank within its column
  sprintWeekId: string | null
  archived: boolean
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  updatedBy: string
}

export interface SprintWeek {
  id: string
  label: string
  index: number
  createdAt: Timestamp | null
}

export interface Member {
  uid: string
  displayName: string
  email: string
  role: 'owner' | 'editor'
  color: string
  /** Login name for code-based teammates (absent for the Google owner). */
  handle?: string
  /** When true, access is revoked (kept over deletion so it can be restored). */
  disabled?: boolean
  createdAt?: Timestamp | null
}

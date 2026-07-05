import { LayoutGrid } from 'lucide-react'
import type { ModuleManifest } from '../types'
import KanbanLayout from './pages/KanbanLayout'
import KanbanBoardPage from './pages/KanbanBoardPage'
import SprintsPage from './pages/SprintsPage'

const kanban: ModuleManifest = {
  id: 'kanban',
  navLabel: 'Kanban',
  icon: LayoutGrid,
  basePath: '/kanban',
  status: 'active',
  routes: [
    {
      path: 'kanban',
      element: <KanbanLayout />,
      children: [
        { index: true, element: <KanbanBoardPage /> },
        { path: 'sprints', element: <SprintsPage /> },
      ],
    },
  ],
}

export default kanban

import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Settings } from 'lucide-react'
import SettingsModal from '../components/SettingsModal'

/**
 * Persistent Kanban/Sprints sub-navigation + module toolbar. The tabs stay
 * mounted across `/kanban` (board) and `/kanban/sprints` so switching is instant.
 */
export default function KanbanLayout() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const tab = ({ isActive }: { isActive: boolean }) =>
    'tab' + (isActive ? ' is-active' : '')

  return (
    <div className="kanban">
      <div className="kanban__toolbar">
        <nav className="tabs">
          <NavLink end to="/kanban" className={tab}>
            Kanban
          </NavLink>
          <NavLink to="/kanban/sprints" className={tab}>
            Sprints
          </NavLink>
        </nav>
        <div className="kanban__toolbar-actions">
          <button className="btn btn--ghost" type="button" onClick={() => setSettingsOpen(true)}>
            <Settings size={16} /> Settings
          </button>
        </div>
      </div>

      <div className="kanban__view">
        <Outlet />
      </div>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}

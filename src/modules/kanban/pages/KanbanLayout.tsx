import { NavLink, Outlet } from 'react-router-dom'

/**
 * Persistent Kanban/Sprints sub-navigation. The tabs stay mounted across
 * `/kanban` (board) and `/kanban/sprints` so switching views is instant.
 */
export default function KanbanLayout() {
  const tab = ({ isActive }: { isActive: boolean }) =>
    'tab' + (isActive ? ' is-active' : '')
  return (
    <div className="kanban">
      <nav className="tabs">
        <NavLink end to="/kanban" className={tab}>
          Kanban
        </NavLink>
        <NavLink to="/kanban/sprints" className={tab}>
          Sprints
        </NavLink>
      </nav>
      <div className="kanban__view">
        <Outlet />
      </div>
    </div>
  )
}

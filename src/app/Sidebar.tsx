import { NavLink } from 'react-router-dom'
import { MODULES } from '../modules/registry'
import { useAuth } from '../lib/auth/useAuth'

/** "Command Center" left nav, rendered entirely from the module registry. */
export default function Sidebar() {
  const { role } = useAuth()
  const modules = MODULES.filter((m) => !m.ownerOnly || role === 'owner')

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark">◆</span>
        <span className="sidebar__brand-text">Command Center</span>
      </div>
      <nav className="sidebar__nav">
        {modules.map((m) => {
          const Icon = m.icon
          return (
            <NavLink
              key={m.id}
              to={m.basePath}
              className={({ isActive }) =>
                'sidebar__link' +
                (isActive ? ' is-active' : '') +
                (m.status === 'placeholder' ? ' is-placeholder' : '')
              }
            >
              <Icon size={18} className="sidebar__icon" aria-hidden />
              <span className="sidebar__label">{m.navLabel}</span>
              {m.status === 'placeholder' && (
                <span className="sidebar__soon">soon</span>
              )}
            </NavLink>
          )
        })}
      </nav>
      <div className="sidebar__foot">Wild Alchemists</div>
    </aside>
  )
}

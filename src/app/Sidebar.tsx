import { NavLink } from 'react-router-dom'
import { MODULES } from '../modules/registry'

/** "Command Center" left nav, rendered entirely from the module registry. */
export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark">◆</span>
        <span className="sidebar__brand-text">Command Center</span>
      </div>
      <nav className="sidebar__nav">
        {MODULES.map((m) => {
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

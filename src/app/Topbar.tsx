import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { useAuth } from '../lib/auth/useAuth'

// Generic shell chrome. Filter/Milestones/Settings are wired up in later
// milestones (M2 settings, M6 filters). The user menu reflects the signed-in user.
export default function Topbar() {
  const { user } = useAuth()
  const initial = (user?.email ?? '?').charAt(0).toUpperCase()

  return (
    <header className="topbar">
      <div className="topbar__project">
        <span className="topbar__project-name">Hot Potato</span>
        <span className="topbar__project-sub">Wild Alchemists</span>
      </div>
      <div className="topbar__actions">
        <button className="btn btn--ghost" type="button" disabled>
          Filter
        </button>
        <button className="btn btn--ghost" type="button" disabled>
          Milestones
        </button>
        <button className="btn btn--ghost" type="button" disabled>
          Settings
        </button>
        {user ? (
          <div className="topbar__user-wrap">
            <div className="topbar__user" title={user.email ?? ''}>
              {initial}
            </div>
            <button
              className="btn btn--ghost"
              type="button"
              onClick={() => auth && signOut(auth)}
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="topbar__user" title="Not signed in">
            ?
          </div>
        )}
      </div>
    </header>
  )
}

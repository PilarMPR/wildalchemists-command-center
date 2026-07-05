// Generic shell chrome. The Filter/Milestones/Settings controls are wired up in
// later milestones (M2 settings, M6 filters); the user menu arrives with auth in M1.
export default function Topbar() {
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
        <div className="topbar__user" title="Sign-in arrives in M1">
          ?
        </div>
      </div>
    </header>
  )
}

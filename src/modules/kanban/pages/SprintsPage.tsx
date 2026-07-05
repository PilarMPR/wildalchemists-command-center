// M0 skeleton. M5 builds the real Sprints view: weeks from the `sprints`
// collection, active week = `project.activeWeekId`, the Backlog tab reusing the
// board's `status == 'backlog'` query, and rows rendered from cards tagged with
// `sprintWeekId`.
export default function SprintsPage() {
  return (
    <div className="sprints">
      <div className="sprints__tabs">
        <span className="pill is-active">Sprints</span>
        <span className="pill">Backlog</span>
      </div>
      <section className="week">
        <header className="week__head">
          <h3>
            Week 1 <span className="week__badge">active</span>
          </h3>
        </header>
        <p className="column__empty">No tasks yet — Sprints land in M5.</p>
      </section>
    </div>
  )
}

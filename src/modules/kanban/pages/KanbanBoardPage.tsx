// M0 skeleton: static columns matching the wireframe's workflow statuses.
// M2 replaces these with the editable `settings.statuses` list; M3 fills them
// from a live `useCards` Firestore listener; M4 adds drag & drop.
const COLUMNS = ['Backlog', 'To-Do', 'In Progress', 'Review', 'Done']

export default function KanbanBoardPage() {
  return (
    <div className="board">
      {COLUMNS.map((name) => (
        <section className="column" key={name}>
          <header className="column__head">
            <span className="column__title">{name}</span>
            <span className="column__count">0</span>
          </header>
          <div className="column__body">
            <p className="column__empty">No cards yet</p>
          </div>
          <button className="column__add" type="button" disabled>
            + Add card
          </button>
        </section>
      ))}
    </div>
  )
}

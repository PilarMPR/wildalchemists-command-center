// Single active project for now (the data model supports many; a switcher comes
// later). Lives in lib/ — not the kanban module — because auth and the Team admin
// both key off `projects/<PROJECT_ID>/members/<uid>`, so the shell must not depend
// on a feature module for it.
export const PROJECT_ID = 'hotPotato'

/** Firestore path to a member doc, used by auth + the Team module. */
export const memberDocPath = (uid: string) =>
  `projects/${PROJECT_ID}/members/${uid}`

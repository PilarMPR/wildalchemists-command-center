# Wild Alchemists — Command Center

A modular web app for the Wild Alchemists studio. It starts with a **Kanban + Sprints**
module for the *Hot Potato* game and is architected so future modules (Finances, Production,
Bugs, Team, …) drop in without reworking the shell.

- **Stack:** React + Vite + TypeScript
- **Backend:** Firebase (Firestore + Auth + Security Rules + App Check) — _added in M1_
- **Hosting:** GitHub Pages (static). The Firebase config is public by design; all security
  lives in Auth + Firestore Rules, never in hiding keys.

## Getting started

```bash
nvm use            # Node LTS (see .nvmrc)
npm install
npm run dev        # http://localhost:5173/wildalchemists-command-center/
```

Other scripts: `npm run build` (typecheck + production build), `npm run preview`
(serve the build), `npm run lint` (oxlint).

## Architecture

The shell is **module-agnostic**. Every feature is a folder under `src/modules/` that
exports a `ModuleManifest` (`src/modules/types.ts`); the sidebar and router are generated
from the ordered array in **`src/modules/registry.tsx`** — the single extension point.

```
src/
  app/        # shell: routes, AppShell, Sidebar, Topbar, ProtectedRoute, NotFound
  modules/
    registry.tsx        # <-- add a module = one line here
    types.ts            # ModuleManifest contract
    kanban/             # the real module (Kanban board + Sprints tabs)
    _placeholder/       # generic "coming soon" screen for stub modules
```

Adding a module later = create `src/modules/<name>/`, export a manifest, and swap its
placeholder entry in the registry. Nothing else in the shell changes.

## Deployment

Push to `main` → GitHub Actions (`.github/workflows/deploy.yml`) typechecks, builds, writes
a `404.html` SPA fallback, and publishes to GitHub Pages. Set the repo's **Pages → Source**
to *GitHub Actions*, and add the Firebase config as repo **secrets** (`VITE_FIREBASE_*` — see
`.env.example`). `vite.config.ts` `base` and the repo name must match.

## Milestones

- **M0 — Walking skeleton** ✅ shell, registry-driven nav, routing, placeholders, deploy pipeline.
- **M1** — Auth (per-user Email/Password) + hardened Firestore rules + App Check.
- **M2** — Data model + Settings (statuses / priorities / urgencies / areas).
- **M3** — Kanban board + card CRUD.
- **M4** — Drag & drop + Kanban↔Sprints coupling.
- **M5** — Sprints view.
- **M6** — Filters + polish.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
nvm use            # Node from .nvmrc (lts/*)
npm install
npm run dev        # Vite dev server → http://localhost:5173/wildalchemists-command-center/
npm run build      # tsc -b (typecheck) THEN vite build — a type error fails the build
npm run lint       # oxlint (not eslint)
npm test           # vitest run (single pass, non-watch)
npm run preview    # serve the production build locally
```

Run a single test file or by name:

```bash
npx vitest run src/app/LoginScreen.test.tsx
npx vitest run -t "degrades gracefully"
npx vitest            # watch mode
```

Admin scripts run **locally** with the Firebase Admin SDK (bypass Firestore rules,
need `service-account.json` in repo root — gitignored). See [scripts/README.md](scripts/README.md):

```bash
node scripts/seed.mjs <ownerEmail>            # one-time: create project + owner member doc + card counter
node scripts/setMember.mjs <email> owner|editor   # grant a Google/owner account access (writes member doc)
node scripts/setPassword.mjs <name> <newCode>     # reset a code-based teammate's login code
npx firebase-tools deploy --only firestore:rules --project <project-id>   # deploy rules (separate from site)
```

## Architecture

React 19 + Vite + TypeScript SPA, deployed static to GitHub Pages, backed by Firebase
(Firestore + Auth + App Check). The Firebase web config is **public by design** — it ships
in the bundle; all security lives in Auth + Firestore Rules + App Check, never in hiding keys.

### Module registry is the one extension point

The shell (`src/app/`) is feature-agnostic. Every feature is a folder under `src/modules/`
that exports a `ModuleManifest` (contract in [src/modules/types.ts](src/modules/types.ts)).
The **ordered array in [src/modules/registry.tsx](src/modules/registry.tsx)** drives both the
sidebar ([src/app/Sidebar.tsx](src/app/Sidebar.tsx)) and the router
([src/app/routes.tsx](src/app/routes.tsx), which flattens every manifest's `routes` under the
single `ProtectedRoute → AppShell` root). Adding a module = create the folder, export a
manifest, swap its one line in the registry. Placeholder modules (`status: 'placeholder'`)
render a generic "coming soon" page; promoting one to real means building its folder and
importing its manifest. `kanban` is the only real module so far.

### Auth is document-based (the `members/{uid}` doc)

Two sign-in paths: the **owner** uses **Google**; **teammates** use a **name + code**
(no email, no Google). The teammate name maps to a synthetic, never-routed email
(`<handle>@members.wildalchemists.app`, see [src/lib/auth/handle.ts](src/lib/auth/handle.ts))
so Firebase Email/Password works while the person only ever types a name + code.

Membership and role are the **`projects/hotPotato/members/{uid}` Firestore doc** —
`{ role: 'owner' | 'editor', disabled?, handle?, ... }`. Access = a doc exists **and**
`disabled != true`. This replaced custom claims so the owner can create/manage users from
the app (claims need the Admin SDK; docs don't). Flow: `AuthProvider`
([src/lib/auth/AuthProvider.tsx](src/lib/auth/AuthProvider.tsx)) subscribes to auth state,
then **live-subscribes to the member doc** → `AuthContext` → `useAuth()` (exposes `user`,
`role`, `isMember`, `displayName`). Because it's a live listener, **role changes and revokes
take effect immediately — no sign-out/in needed.** `ProtectedRoute` gates the shell on
`isMember`; non-members are bounced to `/login` (the only public route).

New users are created **client-side without disturbing the owner's session** via a throwaway
secondary Firebase app: `createAuthUser()` in [src/lib/firebase.ts](src/lib/firebase.ts).
Code **resets** can't be done in the browser (no real inbox, no client Admin) — the Team
screen points the owner to `scripts/setPassword.mjs`.

Owner-only UI: the **Team** module ([src/modules/team/](src/modules/team/)) is
`ownerOnly: true` in its manifest — [Sidebar.tsx](src/app/Sidebar.tsx) hides it from
non-owners and `TeamPage` guards itself; real enforcement is the rules.

Roles map to write access: `owner` can write the project doc, `members/`, and `settings/`;
`editor` (and owner) can write `cards/` and `sprints/`. Enforced in
[firestore.rules](firestore.rules) via `isMember()`/`isOwner()` which `get()` the member doc
— mirror it in any UI that gates owner-only actions.

### Firebase is lazily initialized and nullable

[src/lib/firebase.ts](src/lib/firebase.ts) exports `auth`/`db` as `null` when
`VITE_FIREBASE_*` env is absent (`isFirebaseConfigured` is false). This lets the app render a
graceful "not configured yet" state during early dev instead of crashing. Data code that
requires a live DB calls `requireDb()` (throws if unconfigured). When writing components/hooks,
guard on `firebaseConfigured`; tests force this path by `vi.mock('../lib/firebase', ...)` (see
[src/app/LoginScreen.test.tsx](src/app/LoginScreen.test.tsx)).

### Data layer conventions (kanban module)

- **Single project** for now: `PROJECT_ID = 'hotPotato'`. All Firestore path helpers are
  centralized in [src/modules/kanban/data/paths.ts](src/modules/kanban/data/paths.ts) — never
  hand-build a `doc()`/`collection()` path elsewhere.
- `data/*.ts` files expose `subscribe*` (wrapping `onSnapshot`) and `save*` functions; `hooks/*.ts`
  wrap those in a live listener returning `{ data, loading, error }` and unsubscribe on cleanup
  (see `subscribeSettings` + `useProjectSettings`).
- The **data model** is [src/modules/kanban/model.ts](src/modules/kanban/model.ts): `BoardSettings`
  (statuses / priorities / urgencies / areas), `Card`, `SprintWeek`, `Member`, `Subtask`, plus
  `DEFAULT_SETTINGS`. `STATUS_BACKLOG` / `STATUS_TODO` are constants the future Kanban↔Sprints
  coupling depends on — keep them if renaming columns.
- Human card IDs (e.g. `HP-14`) come from a transactional counter doc at
  `projects/hotPotato/counters/cards`; card ordering within a column uses `fractional-indexing`
  ranks (`order` field), and drag-and-drop uses `@dnd-kit`.

### Deployment (two separate tracks)

1. **Site**: push to `main` → [.github/workflows/deploy.yml](.github/workflows/deploy.yml)
   typechecks, builds, copies `dist/index.html` → `dist/404.html` (SPA deep-link fallback), and
   publishes to GitHub Pages. Firebase config is injected from repo **secrets** (`VITE_FIREBASE_*`).
   `vite.config.ts` `base` MUST equal the repo name so asset URLs resolve under the Pages subpath.
2. **Firestore rules** deploy separately via `firebase-tools` (see command above) — a push to
   `main` does NOT deploy rules.

## Conventions

- TypeScript is strict-ish: `verbatimModuleSyntax` (always `import type` for types),
  `noUnusedLocals`/`noUnusedParameters`, `erasableSyntaxOnly`. `tsconfig.app.json` excludes test
  files. Since `build` runs `tsc -b` first, unused imports and type errors break the build.
- Styling is a single global stylesheet ([src/index.css](src/index.css)) with BEM-ish class names
  (`sidebar__link`, `kanban__toolbar`); no CSS modules or styled-components.
- Milestones M0–M6 are tracked in [README.md](README.md); the module is currently at M2 (data
  model + Settings). M3+ (card CRUD, drag-and-drop, sprints view, filters) are not built yet.

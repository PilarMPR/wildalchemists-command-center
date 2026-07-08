import type { RouteObject } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

/**
 * A feature module's registration contract. The app shell renders the left-nav
 * and the router purely from an array of these — so adding a new module (e.g.
 * Finance) means creating a folder that exports a manifest and adding one line
 * to `registry.tsx`. Nothing else in the shell changes.
 */
export interface ModuleManifest {
  /** Stable id, e.g. 'kanban'. */
  id: string
  /** Label shown in the sidebar. */
  navLabel: string
  /** lucide-react icon component for the nav item. */
  icon: LucideIcon
  /** Absolute path the nav links to, e.g. '/kanban'. */
  basePath: string
  /** Routes mounted under the AppShell root route. */
  routes: RouteObject[]
  /** 'active' = real module; 'placeholder' = a "coming soon" stub. */
  status: 'active' | 'placeholder'
  /** When true, hidden from the sidebar for non-owners (page still guards). */
  ownerOnly?: boolean
}

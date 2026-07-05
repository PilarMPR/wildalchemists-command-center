import {
  Home,
  DollarSign,
  Factory,
  Bug,
  Wallet,
  Users,
  Calendar,
  Megaphone,
  Rocket,
  ScrollText,
  FileText,
  type LucideIcon,
} from 'lucide-react'
import type { ModuleManifest } from './types'
import PlaceholderPage from './_placeholder/PlaceholderPage'
import kanban from './kanban/manifest'

/** Build a "coming soon" module entry from just id/label/icon. */
function placeholder(
  id: string,
  navLabel: string,
  icon: LucideIcon,
): ModuleManifest {
  return {
    id,
    navLabel,
    icon,
    basePath: `/${id}`,
    status: 'placeholder',
    routes: [{ path: id, element: <PlaceholderPage title={navLabel} /> }],
  }
}

/**
 * THE extension point. The sidebar and router are generated from this array in
 * order. Turning a placeholder into a real module = build its folder, import its
 * manifest, and swap the one line below.
 */
export const MODULES: ModuleManifest[] = [
  placeholder('overview', 'Overview', Home),
  kanban,
  placeholder('finances', 'Finances', DollarSign),
  placeholder('production', 'Production', Factory),
  placeholder('bugs', 'Bugs', Bug),
  placeholder('budget', 'Budget', Wallet),
  placeholder('team', 'Team', Users),
  placeholder('calendar', 'Calendar', Calendar),
  placeholder('marketing', 'Marketing', Megaphone),
  placeholder('launch', 'Launch', Rocket),
  placeholder('logs', 'Logs', ScrollText),
  placeholder('docs', 'Docs', FileText),
]

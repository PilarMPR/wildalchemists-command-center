import { Users } from 'lucide-react'
import type { ModuleManifest } from '../types'
import TeamPage from './pages/TeamPage'

const team: ModuleManifest = {
  id: 'team',
  navLabel: 'Team',
  icon: Users,
  basePath: '/team',
  status: 'active',
  ownerOnly: true,
  routes: [{ path: 'team', element: <TeamPage /> }],
}

export default team

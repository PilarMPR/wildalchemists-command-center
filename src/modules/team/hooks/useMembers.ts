import { useEffect, useState } from 'react'
import { firebaseConfigured } from '../../../lib/firebase'
import type { Member } from '../../kanban/model'
import { subscribeMembers } from '../data/users'

export interface MembersState {
  members: Member[]
  loading: boolean
  error: string | null
}

/** Live member roster, sorted by display name. */
export function useMembers(): MembersState {
  const [state, setState] = useState<MembersState>({
    members: [],
    loading: firebaseConfigured,
    error: null,
  })

  useEffect(() => {
    if (!firebaseConfigured) {
      setState({ members: [], loading: false, error: null })
      return
    }
    return subscribeMembers(
      (members) => {
        const sorted = [...members].sort((a, b) =>
          a.displayName.localeCompare(b.displayName),
        )
        setState({ members: sorted, loading: false, error: null })
      },
      (e) => setState({ members: [], loading: false, error: e.message }),
    )
  }, [])

  return state
}

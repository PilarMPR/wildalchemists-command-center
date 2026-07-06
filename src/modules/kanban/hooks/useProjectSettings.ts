import { useEffect, useState } from 'react'
import { firebaseConfigured } from '../../../lib/firebase'
import type { BoardSettings } from '../model'
import { subscribeSettings } from '../data/settings'

export interface ProjectSettingsState {
  settings: BoardSettings | null
  loading: boolean
  error: string | null
}

/** Live board settings via a Firestore listener. */
export function useProjectSettings(): ProjectSettingsState {
  const [state, setState] = useState<ProjectSettingsState>({
    settings: null,
    loading: firebaseConfigured,
    error: null,
  })

  useEffect(() => {
    if (!firebaseConfigured) {
      setState({ settings: null, loading: false, error: null })
      return
    }
    return subscribeSettings(
      (settings) => setState({ settings, loading: false, error: null }),
      (e) => setState({ settings: null, loading: false, error: e.message }),
    )
  }, [])

  return state
}

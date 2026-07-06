import { onSnapshot, setDoc } from 'firebase/firestore'
import type { BoardSettings } from '../model'
import { settingsDoc } from './paths'

/** Subscribe to the board settings doc. `settings` is null until it exists. */
export function subscribeSettings(
  onChange: (settings: BoardSettings | null) => void,
  onError?: (e: Error) => void,
): () => void {
  return onSnapshot(
    settingsDoc(),
    (snap) => onChange(snap.exists() ? (snap.data() as BoardSettings) : null),
    (err) => onError?.(err),
  )
}

/** Write the full settings doc (owner-only per Firestore rules). */
export async function saveSettings(settings: BoardSettings): Promise<void> {
  await setDoc(settingsDoc(), settings)
}

// The save as it stands on this device, read from localStorage: the light
// half of utils/backup.ts (which re-exports all of this). The home screen
// reads it at once (achievements, the profile picture); restoring and merging
// saves, and the merge rules they need, load only when used.
import { MAIN_KEY } from "./storage"
import type { Snapshot } from "./mergeProgress"
import { isAccountKey } from "../accounts"

/** Every key that passes `keep`, with its stored string. */
export function readStorage(keep: (key: string) => boolean): Snapshot {
  const data: Snapshot = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k != null && keep(k)) data[k] = localStorage.getItem(k) ?? ""
  }
  return data
}

/** Everything this site keeps on this device, except the account's keys. */
export function snapshot(): Snapshot {
  return readStorage(k => !isAccountKey(k))
}

/** The game's own keys: what account sync sends. Other scripts' storage (ads,
 *  consent) stays on the device. */
export const isGameKey = (k: string) => (k === MAIN_KEY || k.startsWith("globalio_")) && !isAccountKey(k)
export function gameSnapshot(): Snapshot {
  return readStorage(isGameKey)
}

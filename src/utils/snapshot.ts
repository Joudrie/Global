// The save as it stands on this device, read from localStorage: the light
// half of utils/backup.ts (which re-exports all of this). The home screen
// reads it at once (achievements, the profile picture); restoring and merging
// saves, and the merge rules they need, load only when used.
import { MAIN_KEY } from "./storage"
import type { Snapshot } from "./mergeProgress"
import { isAccountKey } from "../accounts"
import { LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY } from "../i18n/detect"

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
 *  consent) stays on the device, and so does the language: the screen in
 *  front of the player, which each browser's own languages already pick, so a
 *  choice made on one device never switches another (src/i18n/detect.ts). A
 *  backup still holds it, as a copy of this device. */
const DEVICE_ONLY = new Set([LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY])
export const isGameKey = (k: string) => (k === MAIN_KEY || k.startsWith("globalio_")) && !isAccountKey(k) && !DEVICE_ONLY.has(k)
export function gameSnapshot(): Snapshot {
  return readStorage(isGameKey)
}

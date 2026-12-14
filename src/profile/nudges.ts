// Gentle reminders to sign in, for a player who isn't signed in (pure, tested
// in scripts/profileflags.test.mjs):
//
// - The You tab's profile shows "Sign in or create an account" under the name
//   (components/YouProfile.tsx), only while the player is signed out.
// - Flag Gacha, after a pull, says the pulls are kept only on this device
//   (components/FlagGachaScreen.tsx): at most once a day, after the day's first
//   pull; "Not now" keeps it away for SNOOZE_DAYS days. Never a popup over the
//   reveal: a small note under it.
//
// globalio_gacha_signin_note: { shown: "2026-12-14", snooze: "2026-12-21" }:
// the last day the note showed, and the first day it may show again after
// "Not now". Kept on this device (the "device" rule in utils/mergeProgress.ts).

export const GACHA_NOTE_KEY = "globalio_gacha_signin_note"
export const SNOOZE_DAYS = 7

/** What the account hook knows (account/useAccount.ts → view), or null before it has loaded. */
type View = { ready: boolean; signedIn: boolean } | null | undefined

/** Signed out for sure: the account has loaded and nobody is signed in, or
 *  (before it loads) no session is stored on this device. */
export function isSignedOut(view: View, storedSession: boolean): boolean {
  return view?.ready ? !view.signedIn : !storedSession
}

export interface GachaNote { shown: string; snooze: string }

const DAY = /^\d{4}-\d{2}-\d{2}$/
export function readGachaNote(raw: string | null | undefined): GachaNote {
  try {
    const v = JSON.parse(raw ?? "null") as Record<string, unknown> | null
    const day = (x: unknown) => (typeof x === "string" && DAY.test(x) ? x : "")
    return { shown: day(v?.shown), snooze: day(v?.snooze) }
  } catch { return { shown: "", snooze: "" } }
}

/** "2026-12-21" from "2026-12-14" and 7. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + n))
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`
}

/** Whether a pull today should bring the note: not shown yet today, and not snoozed. */
export function shouldRemind(note: GachaNote, today: string): boolean {
  if (note.snooze && today < note.snooze) return false
  return note.shown !== today
}

/** The note after it showed today. */
export const noteShown = (note: GachaNote, today: string): GachaNote => ({ ...note, shown: today })
/** The note after "Not now": back in SNOOZE_DAYS days. */
export const noteSnoozed = (today: string): GachaNote => ({ shown: today, snooze: addDays(today, SNOOZE_DAYS) })

export function loadGachaNote(): GachaNote {
  try { return readGachaNote(localStorage.getItem(GACHA_NOTE_KEY)) } catch { return readGachaNote(null) }
}
export function saveGachaNote(note: GachaNote): void {
  try { localStorage.setItem(GACHA_NOTE_KEY, JSON.stringify(note)) } catch { /* storage blocked: it may show again */ }
}

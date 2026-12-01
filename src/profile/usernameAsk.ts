// "Pick a username": when to ask a signed-in player who hasn't claimed one
// (src/components/UsernamePrompt.tsx shows the sheet). Most of the first
// accounts signed in and never picked one, so friends couldn't find them and
// they didn't show in Explore or on friends' lists.
//
// globalio_account_username_ask: when the sheet was last closed with "Not
// now" (ms). An account key (src/accounts.ts), so it stays on this device:
// never synced, never in a backup.
import type { AccountView } from "../account/service"
import { ACCOUNT_KEY_PREFIX } from "../accounts"

export const USERNAME_ASK_KEY = `${ACCOUNT_KEY_PREFIX}_username_ask`
/** "Not now" holds for this long, then the sheet asks again. */
export const ASK_AGAIN_MS = 3 * 24 * 60 * 60 * 1000

type AskView = Pick<AccountView, "ready" | "signedIn"> & { profile: Pick<AccountView["profile"], "status" | "mine"> }

/** Ask now? Signed in, the profile loaded and no username yet, on the home
 *  screen (never over a game), and no "Not now" in the last 3 days. A
 *  dismissal dated in the future (the clock was changed) counts as recent
 *  for 3 days of difference either way. */
export function shouldAskUsername(view: AskView | null | undefined, screen: string, dismissedAt: number | null, now: number): boolean {
  if (!view?.ready || !view.signedIn) return false
  if (view.profile.status !== "ready" || view.profile.mine) return false
  if (screen !== "home") return false
  return dismissedAt == null || !(Math.abs(now - dismissedAt) < ASK_AGAIN_MS)
}

/** When "Not now" was last pressed on this device, or null. */
export function readUsernameAskDismissed(): number | null {
  try {
    const at = Number(localStorage.getItem(USERNAME_ASK_KEY))
    return Number.isFinite(at) && at > 0 ? at : null
  } catch { return null }
}

/** Remember "Not now" on this device. Returns `now`. */
export function saveUsernameAskDismissed(now: number): number {
  try { localStorage.setItem(USERNAME_ASK_KEY, String(now)) } catch { /* storage blocked: it asks again next visit */ }
  return now
}

// Edit profile showed its own claim form (Explore and Flag Studio send a
// player there to pick a username): the sheet doesn't ask again on top of
// that for the rest of this page load. Nothing is stored.
let formShown = false
export function noteUsernameFormShown(): void { formShown = true }
export const usernameFormShown = () => formShown

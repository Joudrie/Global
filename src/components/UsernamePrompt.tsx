import { lazy, Suspense, useEffect, useState } from "react"
import { useAccount } from "../account/useAccount"
import { profilesVisible } from "../accounts"
import { readUsernameAskDismissed, saveUsernameAskDismissed, shouldAskUsername, usernameFormShown } from "../profile/usernameAsk"

/* Asks a signed-in player who has no username to pick one ("Pick a
   username", ./UsernameSheet.tsx), right after signing in or the next time
   the app opens: without one, friends can't find them and they don't show in
   Explore or on friends' lists. Only on the home screen, never over a game,
   another sheet or a box being typed in; not again for 3 days after Not now
   (src/profile/usernameAsk.ts). Renders nothing (and loads nothing) for
   everyone else, like ./OwnerGrants.tsx. */

const UsernameSheet = lazy(() => import("./UsernameSheet"))

/** How long "You're @name" shows before the sheet closes. */
const CONFIRM_MS = 2500
/** How often to look again while something is in the way. */
const RETRY_MS = 1000

/** Another sheet is open, the player is typing somewhere, or Edit profile
 *  has shown its own claim form this visit. */
function inTheWay(): boolean {
  if (usernameFormShown() || document.querySelector("[aria-modal='true']")) return true
  const el = document.activeElement as HTMLElement | null
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

export default function UsernamePrompt({ screen }: { screen: string }) {
  const { svc, view } = useAccount()
  const [publicOn] = useState(profilesVisible)
  const [dismissedAt, setDismissedAt] = useState(readUsernameAskDismissed)
  const [open, setOpen] = useState(false)
  const [claimed, setClaimed] = useState<string | null>(null)
  const mine = view?.profile.mine ?? null
  const ask = publicOn && shouldAskUsername(view, screen, dismissedAt, Date.now())
  // Claimed here (or on another device while it was open): say so, then close.
  const done = open ? mine?.username ?? claimed : null

  // Open a moment after it's wanted, once nothing is in the way.
  useEffect(() => {
    if (open || !ask) return
    const t = window.setInterval(() => { if (!inTheWay()) setOpen(true) }, RETRY_MS)
    return () => window.clearInterval(t)
  }, [open, ask])
  // No longer wanted (signed out, offline, left home): close without a Not now.
  useEffect(() => { if (open && !ask && !done) setOpen(false) }, [open, ask, done])
  useEffect(() => {
    if (!done) return
    const t = window.setTimeout(() => { setOpen(false); setClaimed(null) }, CONFIRM_MS)
    return () => window.clearTimeout(t)
  }, [done])

  if (!open || !svc) return null
  const notNow = () => { setDismissedAt(saveUsernameAskDismissed(Date.now())); setOpen(false) }
  return (
    <Suspense fallback={null}>
      <UsernameSheet svc={svc} done={done} onNotNow={notNow} onClaimed={setClaimed}
        onClose={done ? () => { setOpen(false); setClaimed(null) } : notNow} />
    </Suspense>
  )
}

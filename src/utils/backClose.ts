import { useEffect, useRef } from "react"

/* The phone's Back closes an overlay (the Mega Codex wall, Edit profile, a
   bottom sheet) instead of leaving the site. While it's open the overlay sits
   on its own history entry: Back pops that entry and calls onClose, and
   closing it any other way (its X, Done, Escape) drops the entry again.

   Each overlay's entry carries its own id, so a sheet opened over another
   overlay closes alone: after Back the outer overlay finds its own entry on
   top again and stays. App.tsx (screens) and the Play tab's All page ignore
   these entries the same way.

   The drop is deferred a tick: React's StrictMode runs an effect, cleans it
   up and runs it again straight away, and that second run takes the entry
   back instead of pushing a new one.

   An overlay can open while a Back is still on its way: Flag Studio's "pick
   a username" leaves the studio (App steps back off its entry) and opens
   Edit profile at once. That Back lands after the push and takes the new
   entry with it; nobody presses Back within RACE_MS of an overlay opening,
   so a pop that soon puts the entry back instead of closing. */
const RACE_MS = 400
const push = (id: string) => { try { window.history.pushState({ globalio: "overlay", overlay: id }, "") } catch { /* ignore */ } }
export function useBackToClose(onClose: () => void, open = true) {
  const close = useRef(onClose)
  close.current = onClose
  const entry = useRef({ id: "", timer: 0, at: 0 })
  useEffect(() => {
    if (!open) return
    // Flag Studio keeps its own entry and its own Back (it asks before
    // leaving unsaved work); a sheet over it ("Post to Explore") leaves
    // Back to the studio, as before.
    if (String(window.history.state?.globalio ?? "").startsWith("studio")) return
    const e = entry.current
    if (e.timer) { window.clearTimeout(e.timer); e.timer = 0 }
    else {
      e.id = Math.random().toString(36).slice(2)
      e.at = performance.now()
      push(e.id)
    }
    const onPop = () => {
      if (window.history.state?.overlay === e.id) return // a sheet over this one closed
      if (performance.now() - e.at < RACE_MS) { push(e.id); return }
      close.current()
    }
    window.addEventListener("popstate", onPop)
    return () => {
      window.removeEventListener("popstate", onPop)
      e.timer = window.setTimeout(() => {
        e.timer = 0
        if (window.history.state?.overlay === e.id) window.history.back()
      }, 0)
    }
  }, [open])
}

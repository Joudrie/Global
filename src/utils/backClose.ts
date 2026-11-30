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
   back instead of pushing a new one. */
export function useBackToClose(onClose: () => void, open = true) {
  const close = useRef(onClose)
  close.current = onClose
  const entry = useRef({ id: "", timer: 0 })
  useEffect(() => {
    if (!open) return
    const e = entry.current
    if (e.timer) { window.clearTimeout(e.timer); e.timer = 0 }
    else {
      e.id = Math.random().toString(36).slice(2)
      try { window.history.pushState({ globalio: "overlay", overlay: e.id }, "") } catch { /* ignore */ }
    }
    const onPop = () => { if (window.history.state?.overlay !== e.id) close.current() }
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

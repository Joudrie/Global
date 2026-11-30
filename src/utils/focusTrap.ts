/* A modal sheet keeps the keyboard inside it. Its keydown listener (the one
   that already closes it on Escape) passes Tab presses here: Tab on the last
   control wraps to the first, Shift+Tab on the first (or on the sheet's
   heading, which takes the focus when it opens) wraps to the last, and a Tab
   while the focus is somewhere behind the sheet brings it back in. Without
   this, Tab walked out of the sheet into the page it covers. */

const FOCUSABLE = [
  "a[href]", "button:not([disabled])", "input:not([disabled]):not([type=hidden])", "select:not([disabled])",
  "textarea:not([disabled])", "summary", "[tabindex]:not([tabindex='-1'])",
].join(",")

/** The controls Tab can reach inside `root`, in order (hidden ones left out). */
export function tabStops(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)]
    .filter(el => el.getClientRects().length > 0 && !el.closest("[inert]"))
}

export function keepTabInside(e: KeyboardEvent, root: HTMLElement | null) {
  if (e.key !== "Tab" || !root) return
  // Only the top sheet holds the keyboard: sheets open as portals at the end
  // of <body>, so the newest modal is the last one in the page.
  const modals = document.querySelectorAll("[aria-modal='true']")
  if (modals.length && modals[modals.length - 1] !== root) return
  const stops = tabStops(root)
  if (!stops.length) { e.preventDefault(); return }
  const at = document.activeElement as HTMLElement | null
  const i = at ? stops.indexOf(at) : -1
  const inside = !!at && root.contains(at)
  if (e.shiftKey && (i <= 0)) { e.preventDefault(); stops[stops.length - 1].focus() }
  else if (!e.shiftKey && (i === stops.length - 1 || !inside)) { e.preventDefault(); stops[0].focus() }
}

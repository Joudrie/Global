// Flag Map: when zooming out leaves a level, and what a wheel event means.
// Pure, so scripts/flagmap.test.mjs can check it; the engine
// (src/flagmap/engine.ts) applies it.
//
// The camera never moves on its own: a tap changes the level shown, not the
// view. So a level can be entered far zoomed out of it (tap the US with the
// whole map in view), and leaving is measured from the smaller of the scale it
// was entered at and the scale at which it fits the screen.

/** Zooming out below this share of a level's base (leaveBase) goes up one
 *  level, at once, with the camera where it is. Far enough below that a
 *  casual zoom-out doesn't leave by accident. */
export const LEAVE_AT = 0.6

/** The scale a level is left against: the smaller of the scale it was entered
 *  at (`entered`) and the scale at which its area fits the screen (`fit`). */
export function leaveBase(entered: number, fit: number): number {
  return Math.min(entered, fit)
}

/** Whether a zoom gesture at `scale` has zoomed out of its level. The first
 *  level has nowhere to go. */
export function leavesLevel(depth: number, scale: number, fit: number, entered: number): boolean {
  return depth > 0 && scale < LEAVE_AT * leaveBase(entered, fit)
}

/** Wheel and trackpad events closer together than this are one gesture. */
export const WHEEL_GAP = 220

/** The smallest scale a zoom gesture (a pinch, or a run of wheel events) may
 *  ask for. `min` is the camera's own minimum (the whole map fits); `base` is
 *  the level's leaveBase; `gestureFrom` the scale the gesture began at
 *  (Infinity once it has left a level). Below `min` the camera stays put while
 *  the gesture pulls on towards the line, so leaving works at the minimum too.
 *  - The first level has nowhere to go: `min`.
 *  - A gesture that began zoomed in (or has already left a level) stops at the
 *    base, so a fast spin or a long pinch can't fly through levels: leaving
 *    takes a new gesture from there. It never zooms out further than it is.
 *  - Otherwise it may go as far as it likes: crossing the line leaves. */
export function zoomFloor(depth: number, scale: number, min: number, base: number, gestureFrom: number): number {
  if (depth === 0) return min
  if (gestureFrom > base * 1.02) return Math.min(scale, Math.max(base, min))
  return 0
}

/** Whether a wheel event (without ctrlKey: that's a trackpad pinch) comes from
 *  a mouse wheel, which zooms, rather than a two-finger trackpad scroll, which
 *  pans. A mouse wheel scrolls by lines or pages, or by whole steps of 50 px or
 *  more straight up or down; a trackpad by small or fractional amounts, often
 *  sideways too. */
export function isMouseWheel(e: { deltaMode: number; deltaX: number; deltaY: number }): boolean {
  if (e.deltaMode !== 0) return true
  return e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY)
}

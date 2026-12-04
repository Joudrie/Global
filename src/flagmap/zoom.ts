// Flag Map: when zooming out leaves a level. Pure, so scripts/flagmap.test.mjs
// can check it; the engine (src/flagmap/engine.ts) applies it.

/** Zooming out below this share of the scale at which the current area fits
 *  the screen goes up one level, at once, with the camera where it is. Far
 *  enough past the fit that a casual zoom-out doesn't leave by accident. */
export const LEAVE_AT = 0.6

/** Whether a view at `scale` (fit: the scale at which the level's area just
 *  fits the screen) has zoomed out of its level. The first level has nowhere
 *  to go. */
export function leavesLevel(depth: number, scale: number, fit: number): boolean {
  return depth > 0 && scale < fit * LEAVE_AT
}

/** Wheel and trackpad events closer together than this are one gesture. */
export const WHEEL_GAP = 220

/** The smallest scale a wheel step may reach. A gesture that began zoomed in
 *  stops at the fit, so a fast spin or a trackpad's coast can't fly through
 *  several levels: leaving takes a new gesture from the fit. The first level
 *  gives a little and springs back. Never above `scale`: a step never zooms in. */
export function wheelFloor(depth: number, scale: number, fit: number, gestureFrom: number): number {
  if (depth === 0) return Math.min(scale, fit * 0.98)
  return gestureFrom > fit * 1.02 ? Math.min(scale, fit) : 0
}

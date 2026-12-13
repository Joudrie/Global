// Flag Map's "All subdivisions" (features.ts → allSubdivisionsOn): on the
// world level, every country with a first level below it ("a1/<cc>") is drawn
// as its states, provinces or regions, each with its own flag, over the
// country's own flag (which shows through where a subdivision has none, or
// until its flag has loaded). The engine (engine.ts) draws and hit-tests the
// levels as it does any other; this file decides what to fetch, and in which
// order. Pure, so scripts/allsubdivisions.test.mjs can check it.
//
// Loading is lazy and goes by what's on screen: the levels of the countries in
// view, biggest on screen first, a few at a time; then the flags of the
// subdivisions in view that are big enough to see, biggest first, a few at a
// time. Panning or zooming brings in the rest. Nothing is fetched twice (the
// engine keeps every level and flag it has loaded).
import type { AreaData } from "./types"

/** A country's first level below it, by its level key ("a1/us"), or null. */
export const subKeyOf = (a: { kids: string | null }): string | null =>
  a.kids && /^a1\/[a-z]{2}$/.test(a.kids) ? a.kids : null

/** Every country level the first level can show (each once: the US's three areas share "a1/us"). */
export function subKeys(areas: { kids: string | null }[]): string[] {
  return [...new Set(areas.map(subKeyOf).filter((k): k is string => !!k))]
}

/** A country's level is loaded once it's at least this many CSS px across on screen. */
export const MIN_COUNTRY_PX = 4
/** A subdivision's flag is loaded once it's at least this many CSS px across on screen. */
export const MIN_FLAG_PX = 6
/** Country levels fetched at once (the worker builds them one after another anyway). */
export const LEVELS_AT_ONCE = 3
/** Flag images fetched at once. */
export const FLAGS_AT_ONCE = 8

/** How big a map box is on a flat screen: its part in view, in CSS px (the
 *  square root of that part's area), or 0 when it's out of view. `view` is the
 *  screen's box in map units, `scale` CSS px per map unit. */
export function onScreen(box: ArrayLike<number>, view: ArrayLike<number>, scale: number): number {
  const w = Math.min(box[2], view[2]) - Math.max(box[0], view[0])
  const h = Math.min(box[3], view[3]) - Math.max(box[1], view[1])
  if (w <= 0 || h <= 0) return 0
  return Math.sqrt(w * h) * scale
}

/** The country levels to load next: those of the countries in view at least
 *  `minPx` across (`seen` gives an area's size on screen, 0 out of view), the
 *  biggest on screen first, each key once; `skip` leaves out those loaded or
 *  under way. */
export function pickLevels(areas: AreaData[], seen: (a: AreaData, i: number) => number, skip: (key: string) => boolean, minPx = MIN_COUNTRY_PX): string[] {
  const best = new Map<string, number>()
  areas.forEach((a, i) => {
    const key = subKeyOf(a)
    if (!key || skip(key)) return
    const s = seen(a, i)
    if (s >= minPx && s > (best.get(key) ?? 0)) best.set(key, s)
  })
  return [...best.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(e => e[0])
}

/** The flags to load next, among a level's subdivisions (never its patches:
 *  this view shows the first level only): those in view at least `minPx`
 *  across, the biggest on screen first, each image once; `skip` leaves out
 *  those loaded or under way. */
export function pickFlags(areas: AreaData[], seen: (a: AreaData, i: number) => number, skip: (url: string) => boolean, minPx = MIN_FLAG_PX): { url: string; size: number }[] {
  const best = new Map<string, number>()
  areas.forEach((a, i) => {
    if (!a.flag || skip(a.flag.url)) return
    const s = seen(a, i)
    if (s >= minPx && s > (best.get(a.flag.url) ?? 0)) best.set(a.flag.url, s)
  })
  return [...best.entries()].sort((x, y) => y[1] - x[1]).map(([url, size]) => ({ url, size }))
}

/** How far the view has filled in: of the countries in view (`keys`), how
 *  many are done (their level loaded or failed, and every flag they show big
 *  enough settled). */
export function progress(keys: string[], done: (key: string) => boolean): { done: number; total: number } {
  return { done: keys.filter(done).length, total: keys.length }
}

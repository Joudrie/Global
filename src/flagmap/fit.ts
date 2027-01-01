// Flag Map: where each flag is glued. One rectangle in map units per landmass,
// fixed for the level, so zooming only sharpens a flag and never moves it.
// Used by the worker (src/flagmap/worker.ts), from the shapes it draws, and by
// scripts/flagmap/match.mjs → flagPlacement (the Play tile's poster).
//
// The classic flag map: a flag made of nothing but stripes (src/flagmap/bands.ts:
// Russia's, France's, Colombia's) is stretched to fill its landmass's box
// exactly: a stripe has nothing to distort, so Russia shows all three. Every
// other flag keeps its own proportions, always, and covers the box: as small as
// it can be while covering all of it, centred. So the flag's middle, where most
// emblems are, is the land's middle, and the land shows the part of the flag it
// covers: Argentina's tall shape light blue, white with the sun, light blue top
// to bottom; Chile its flag's middle column; Brazil the globe and diamond,
// Canada its leaf, the USA its stars and stripes.
//
// The box is the landmass's main body: it leaves out the TRIM share of its
// land at each side (by area), so far-flung islands and thin spurs (Russia's
// and Canada's Arctic islands) don't pull the flag off the mainland. Land left
// out of it, past a flag's edge, shows that edge (the engine clamps the texture).

export type Box = [number, number, number, number] // minX, minY, maxX, maxY
export type Rect = [number, number, number, number] // x, y, w, h
/** A flag made only of horizontal ("h") or vertical ("v") stripes. */
export type Band = "h" | "v"
/** How a flag is fitted: stretched (a Band), shown whole ("whole") or covering its box (null). */
export type Fit = Band | "whole" | null

// Flags shown whole on the flat map instead: as big as fits in the box, centred,
// so the rest of the land shows their edge colour (the engine clamps the texture).
// Antarctica's (Graham Bartram's, a map of the continent on blue): covering the
// flat map's thin strip it would show only a white sliver of its middle. On the
// globe (globe.ts → globeFlagRects) it covers as usual: seen from above, the land
// is about the flag's shape, and covering trims only blue.
const WHOLE = new Set(["flags/wm/proposed-flag-of-antarctica-graham-bartram.svg", "cf/58e8943387ed1275.svg"])
/** A flag's fit, by its file and its stripes (bands.ts → bandOf). */
export const fitOf = (file: string, band: Band | null): Fit => WHOLE.has(file) ? "whole" : band
type Pt = ArrayLike<number> // [x, y]
type Poly = Pt[][] // outer ring, then holes

/** The share of a landmass's area left out of its box at each side. */
export const TRIM = 0.03
const BINS = 64

/** The flag's rectangle [x, y, w, h] for a box: a flag of stripes (`band`)
 *  fills it exactly; any other keeps its proportions (`aspect`, width /
 *  height) and covers it, as small as it can be, centred ("whole": fits
 *  inside it, as big as it can be, centred). */
export function fitRect(box: Box, aspect: number, band: Fit = null): Rect {
  const w = box[2] - box[0], h = box[3] - box[1]
  if (band && band !== "whole" && w > 0 && h > 0) return [box[0], box[1], w, h]
  const fh = band === "whole" ? Math.max(Math.min(h, w / aspect), 1e-6) : Math.max(h, w / aspect, 1e-6), fw = fh * aspect
  return [box[0] + (w - fw) / 2, box[1] + (h - fh) / 2, fw, fh]
}

/** Where the land's outlines cross each of `n` lines across [lo, hi] along
 *  `axis` (0: lines x = v, 1: lines y = v, at the middle of n even steps):
 *  sorted, so the land is between the 1st and 2nd, the 3rd and 4th, … */
function crossings(polys: Poly[], axis: 0 | 1, lo: number, hi: number, n: number): number[][] {
  const o = 1 - axis, step = (hi - lo) / n
  // The lines at v with min ≤ v < max of an edge's ends cross it.
  const cross: number[][] = Array.from({ length: n }, () => [])
  for (const poly of polys) for (const ring of poly) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j], c = ring[i]
      const v0 = Math.min(a[axis], c[axis]), v1 = Math.max(a[axis], c[axis])
      const k0 = Math.max(0, Math.ceil((v0 - lo) / step - 0.5)), k1 = Math.min(n - 1, Math.ceil((v1 - lo) / step - 0.5) - 1)
      for (let k = k0; k <= k1; k++) {
        const v = lo + (k + 0.5) * step
        cross[k].push(a[o] + ((v - a[axis]) / (c[axis] - a[axis])) * (c[o] - a[o]))
      }
    }
  }
  for (const xs of cross) xs.sort((p, q) => p - q)
  return cross
}
/** How the land's area is spread along `axis` (0: x, 1: y) over [lo, hi]:
 *  its length across, at the middle of each of BINS even steps. */
function profile(polys: Poly[], axis: 0 | 1, lo: number, hi: number): number[] {
  return crossings(polys, axis, lo, hi, BINS).map(xs => {
    let w = 0
    for (let k = 0; k + 1 < xs.length; k += 2) w += xs[k + 1] - xs[k]
    return w
  })
}
/** The span of [lo, hi] that leaves `trim` of the profile's total out at each end. */
function span(prof: number[], lo: number, hi: number, trim: number): [number, number] {
  const total = prof.reduce((s, v) => s + v, 0)
  if (!(total > 0)) return [lo, hi]
  const step = (hi - lo) / prof.length
  const at = (share: number) => {
    let acc = 0
    for (let b = 0; b < prof.length; b++) {
      if (acc + prof[b] >= share * total) return lo + (b + (share * total - acc) / (prof[b] || 1)) * step
      acc += prof[b]
    }
    return hi
  }
  return [at(trim), at(1 - trim)]
}

/** A landmass's main body: its box, less `trim` of its area at each side. */
export function mainBox(polys: Poly[], trim = TRIM): Box {
  let box: Box = [Infinity, Infinity, -Infinity, -Infinity]
  for (const poly of polys) for (const p of poly[0] ?? []) box = [Math.min(box[0], p[0]), Math.min(box[1], p[1]), Math.max(box[2], p[0]), Math.max(box[3], p[1])]
  if (!(box[0] < box[2] && box[1] < box[3]) || trim <= 0) return box
  const [x0, x1] = span(profile(polys, 0, box[0], box[2]), box[0], box[2], trim)
  const [y0, y1] = span(profile(polys, 1, box[1], box[3]), box[1], box[3], trim)
  return [x0, y0, x1, y1]
}

/** Each landmass's flag rectangle, for an area whose polygons (outer ring,
 *  then holes) are `polys` and belong to landmasses `groups` (0, 1, …), and
 *  whose flag is `aspect` wide for its height and made of stripes or not (`band`). */
export function flagRects(polys: Poly[], groups: number[], aspect: number, band: Fit = null, trim = TRIM): Rect[] {
  const n = Math.max(0, ...groups.map(g => g + 1))
  const out: Rect[] = []
  for (let g = 0; g < n; g++) {
    const mine = polys.filter((_, i) => (groups[i] ?? 0) === g)
    const box = mainBox(mine, trim)
    out.push(fitRect(box[0] <= box[2] ? box : [0, 0, 0, 0], aspect, band))
  }
  return out
}

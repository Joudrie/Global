// Flag Map: where each flag is glued. One rectangle in map units per landmass,
// fixed for the level, so zooming only sharpens a flag and never moves it.
// Used by the worker (src/flagmap/worker.ts), from the shapes it draws, and by
// scripts/flagmap/match.mjs → flagPlacement (the Play tile's poster).
//
// A flag is stretched to its landmass's box, but never more than WIDEN times
// wider or NARROW times narrower than its own proportions; past that it covers
// the box at that limit, centred, and its overhang is cut off. So a wide
// country (Russia) shows all three stripes. Narrowing is held back more:
// most flags' stripes run across, so widening only lengthens them, while
// narrowing squeezes an emblem (Japan's disc) out of shape.
//
// The box is the landmass's main body: it leaves out the TRIM share of its
// land at each side (by area), so far-flung islands and thin spurs (Russia's
// and Canada's Arctic islands) don't pull the flag off the mainland. What's
// left out shows the flag's nearest edge (the engine clamps the texture).

export type Box = [number, number, number, number] // minX, minY, maxX, maxY
export type Rect = [number, number, number, number] // x, y, w, h
type Pt = ArrayLike<number> // [x, y]
type Poly = Pt[][] // outer ring, then holes

/** How far a flag may be stretched out of its own proportions: wider, and narrower. */
export const WIDEN = 2.5
export const NARROW = 1.5
/** The share of a landmass's area left out of its box at each side. */
export const TRIM = 0.03
const BINS = 64

/** The flag's rectangle [x, y, w, h] for a box: stretched to fit it, up to
 *  `widen` times wider or `narrow` times narrower than `aspect` (width /
 *  height), then covering it at that limit, centred. */
export function fitRect(box: Box, aspect: number, widen = WIDEN, narrow = NARROW): Rect {
  const w = box[2] - box[0], h = box[3] - box[1]
  const r = w > 0 && h > 0 ? Math.min(aspect * widen, Math.max(aspect / narrow, w / h)) : aspect
  const fw = Math.max(w, h * r, 1e-6), fh = fw / r
  return [box[0] + (w - fw) / 2, box[1] + (h - fh) / 2, fw, fh]
}

/** How the land's area is spread along `axis` (0: x, 1: y) over [lo, hi]:
 *  its length across, at the middle of each of BINS even steps. */
function profile(polys: Poly[], axis: 0 | 1, lo: number, hi: number): number[] {
  const o = 1 - axis, step = (hi - lo) / BINS
  // Where each edge crosses each line (the lines at v with min ≤ v < max of its ends).
  const cross: number[][] = Array.from({ length: BINS }, () => [])
  for (const poly of polys) for (const ring of poly) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j], c = ring[i]
      const v0 = Math.min(a[axis], c[axis]), v1 = Math.max(a[axis], c[axis])
      const k0 = Math.max(0, Math.ceil((v0 - lo) / step - 0.5)), k1 = Math.min(BINS - 1, Math.ceil((v1 - lo) / step - 0.5) - 1)
      for (let k = k0; k <= k1; k++) {
        const v = lo + (k + 0.5) * step
        cross[k].push(a[o] + ((v - a[axis]) / (c[axis] - a[axis])) * (c[o] - a[o]))
      }
    }
  }
  return cross.map(xs => {
    xs.sort((p, q) => p - q)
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
 *  then holes) are `polys` and belong to landmasses `groups` (0, 1, …). */
export function flagRects(polys: Poly[], groups: number[], aspect: number, widen = WIDEN, narrow = NARROW, trim = TRIM): Rect[] {
  const n = Math.max(0, ...groups.map(g => g + 1))
  const out: Rect[] = []
  for (let g = 0; g < n; g++) {
    const box = mainBox(polys.filter((_, i) => (groups[i] ?? 0) === g), trim)
    out.push(fitRect(box[0] <= box[2] ? box : [0, 0, 0, 0], aspect, widen, narrow))
  }
  return out
}

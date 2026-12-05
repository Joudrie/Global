// Flag Map: where each flag is glued. One rectangle in map units per landmass,
// fixed for the level, so zooming only sharpens a flag and never moves it.
// Used by the worker (src/flagmap/worker.ts), from the shapes it draws, and by
// scripts/flagmap/match.mjs → flagPlacement (the Play tile's poster).
//
// Only a flag made of nothing but stripes (src/flagmap/bands.ts: Russia's,
// France's, Colombia's) is stretched, to fill its landmass's box exactly: a
// stripe has nothing to distort, so Russia shows all three. Every other flag
// keeps its own proportions, always: as big as fits inside the box, so the
// whole flag sits on the land (Brazil's globe and diamond, Canada's leaf,
// Japan's round disc), centred, or slid along the box where its middle would
// be mostly sea (slide: Japan's disc on Honshu, not the sea beside it). The rest
// of the land shows the flag's nearest edge (the engine clamps the texture):
// green above and below Brazil's, red around Vietnam's star.
//
// The box is the landmass's main body: it leaves out the TRIM share of its
// land at each side (by area), so far-flung islands and thin spurs (Russia's
// and Canada's Arctic islands) don't pull the flag off the mainland. What's
// left out shows the flag's nearest edge too.

export type Box = [number, number, number, number] // minX, minY, maxX, maxY
export type Rect = [number, number, number, number] // x, y, w, h
/** A flag made only of horizontal ("h") or vertical ("v") stripes. */
export type Band = "h" | "v"
type Pt = ArrayLike<number> // [x, y]
type Poly = Pt[][] // outer ring, then holes

/** The share of a landmass's area left out of its box at each side. */
export const TRIM = 0.03
const BINS = 64
/** Where a flag in its own proportions may sit (slide): a GRID × GRID sample
 *  of the land, STEPS + 1 places along its box, how far from the middle it
 *  may go (a share of the room), and the share of land its middle wants. */
const GRID = 24, STEPS = 24, SLIDE = 0.25, ON_LAND = 0.5, SOME_LAND = 0.25

/** The flag's rectangle [x, y, w, h] for a box: a flag of stripes (`band`)
 *  fills it exactly; any other keeps its proportions (`aspect`, width /
 *  height) and is as big as fits inside it, centred. */
export function fitRect(box: Box, aspect: number, band: Band | null = null): Rect {
  const w = box[2] - box[0], h = box[3] - box[1]
  if (band && w > 0 && h > 0) return [box[0], box[1], w, h]
  const fh = Math.max(Math.min(h, w / aspect), 1e-6), fw = fh * aspect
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

/** The land's share of each cell of a GRID × GRID grid over `box`, row by
 *  row (sampled along two lines through each row). */
function landGrid(polys: Poly[], box: Box): Float64Array {
  const cov = new Float64Array(GRID * GRID)
  const cw = (box[2] - box[0]) / GRID
  crossings(polys, 1, box[1], box[3], GRID * 2).forEach((xs, line) => {
    const row = line >> 1
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(box[0], xs[k]), b = Math.min(box[2], xs[k + 1])
      for (let c = Math.max(0, Math.floor((a - box[0]) / cw)); c < GRID && box[0] + c * cw < b; c++) {
        const lo = Math.max(a, box[0] + c * cw), hi = Math.min(b, box[0] + (c + 1) * cw)
        if (hi > lo) cov[row * GRID + c] += (hi - lo) / cw / 2
      }
    }
  })
  return cov
}
/** A flag kept in its own proportions is narrower (or shorter) than its box.
 *  Centred, unless its middle (where most emblems are: Japan's disc) would
 *  be mostly sea (a curved or slanting landmass: Japan's disc fell between
 *  Honshu and Korea): then it slides along the box, up to SLIDE of the room
 *  either way, the least it must for its middle to be ON_LAND land, or else
 *  to where its middle has the most land, if that's at least SOME_LAND. A
 *  landmass with no such place nearby (Chile, whose flag shows its edges up
 *  and down the coast) keeps it centred. */
function slide(polys: Poly[], box: Box, rect: Rect): Rect {
  const bw = box[2] - box[0], bh = box[3] - box[1]
  const axis = rect[2] < bw * 0.98 ? 0 : rect[3] < bh * 0.98 ? 1 : -1
  if (axis < 0 || !(bw > 0 && bh > 0)) return rect
  const cov = landGrid(polys, box)
  // How much of each grid step [k, k+1) (in cells) the span [a, b) covers.
  const over = (a: number, b: number) => Array.from({ length: GRID }, (_, k) => Math.max(0, Math.min(b, k + 1) - Math.max(a, k)))
  const toX = (v: number) => ((v - box[0]) / bw) * GRID, toY = (v: number) => ((v - box[1]) / bh) * GRID
  /** The land's share of the rectangle's middle ninth. */
  const middle = (r: Rect) => {
    const x0 = toX(r[0] + r[2] / 3), x1 = toX(r[0] + (2 * r[2]) / 3), y0 = toY(r[1] + r[3] / 3), y1 = toY(r[1] + (2 * r[3]) / 3)
    const ox = over(x0, x1), oy = over(y0, y1)
    let s = 0
    for (let row = 0; row < GRID; row++) for (let c = 0; c < GRID; c++) s += cov[row * GRID + c] * ox[c] * oy[row]
    return s / Math.max(1e-9, (x1 - x0) * (y1 - y0))
  }
  const room = axis === 0 ? bw - rect[2] : bh - rect[3]
  const at = (k: number): Rect => axis === 0 ? [box[0] + (room * k) / STEPS, rect[1], rect[2], rect[3]] : [rect[0], box[1] + (room * k) / STEPS, rect[2], rect[3]]
  const mid = STEPS / 2, reach = Math.round(STEPS * SLIDE)
  const shares = new Map<number, number>()
  for (let k = mid - reach; k <= mid + reach; k++) shares.set(k, middle(at(k)))
  if (shares.get(mid)! >= ON_LAND) return rect
  // The place nearest the middle whose middle is mostly land, else the one
  // whose middle has the most, if that's a fair share; else centred.
  const best = Math.max(...shares.values())
  const enough = Math.min(ON_LAND, best)
  if (enough < SOME_LAND) return rect
  let pick = mid
  for (const [k, v] of shares) if (v >= enough - 1e-9 && (shares.get(pick)! < enough - 1e-9 || Math.abs(k - mid) < Math.abs(pick - mid))) pick = k
  return at(pick)
}

/** Each landmass's flag rectangle, for an area whose polygons (outer ring,
 *  then holes) are `polys` and belong to landmasses `groups` (0, 1, …), and
 *  whose flag is `aspect` wide for its height and made of stripes or not (`band`). */
export function flagRects(polys: Poly[], groups: number[], aspect: number, band: Band | null = null, trim = TRIM): Rect[] {
  const n = Math.max(0, ...groups.map(g => g + 1))
  const out: Rect[] = []
  for (let g = 0; g < n; g++) {
    const mine = polys.filter((_, i) => (groups[i] ?? 0) === g)
    const box = mainBox(mine, trim)
    const rect = fitRect(box[0] <= box[2] ? box : [0, 0, 0, 0], aspect, band)
    out.push(band || !(box[0] <= box[2]) ? rect : slide(mine, box, rect))
  }
  return out
}

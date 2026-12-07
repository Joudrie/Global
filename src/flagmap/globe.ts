// Flag Map's globe: the first level ("The World") drawn on a sphere. Pure, so
// scripts/flagmap.test.mjs can check it; the worker (build.ts) cuts the sphere's
// mesh with it and the engine (engine.ts) turns, zooms and taps it.
//
// The map's data is projected to Equal Earth (scripts/flagmap/match.mjs →
// equalEarth: MAP_SCALE map units per radian, y down). The globe inverts it
// (Newton's method, as d3-geo's geoEqualEarthRaw.invert does) to longitude and
// latitude, then to the unit sphere. A piece carried past ±180° (Chukotka, the
// Aleutians, Fiji's Lau Islands) just carries on round: a globe has no seam.
//
// Every vertex keeps its Equal Earth position too, as the flag's texture
// coordinate, so a flag drapes over its country exactly as it does on the flat
// map (fit.ts's rectangles are in the same map units). Long edges are cut in
// the projected plane (MAX_EDGE), so big shapes (Russia, Canada, Antarctica)
// hug the sphere and their texture stays as on the flat map.
//
// The view: the point facing you (lon, lat: north always up) and the globe's
// radius in CSS px; drawn orthographically, the back hemisphere hidden.
import type { Lod } from "./types"

/** The world on a globe (engine.ts), everywhere (globalio.app, the test site,
 *  development). `?globe=0` shows the flat world, `?globe=1` the globe, for
 *  testing. `base` and `dev` are kept for the call site. */
export function globeWanted(base: string, search: string, dev: boolean): boolean {
  const q = new URLSearchParams(search).get("globe")
  if (q === "1") return true
  if (q === "0") return false
  void base; void dev
  return true
}

/** Map units per radian (scripts/flagmap/match.mjs → MAP_SCALE). */
export const MAP_SCALE = 1000
// Equal Earth's coefficients (Šavrič, Patterson and Jenny, 2018).
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2
/** The longest a mesh edge may be in the projected plane, in map units (about 2° at the equator)… */
export const MAX_EDGE = 36
/** …and on the sphere, as a chord of the unit sphere (2°): near the poles Equal Earth squeezes
 *  latitude, so a short edge on the map can be a long one on the globe. */
export const MAX_CHORD = 2 * Math.sin(Math.PI / 180)
/** How far up or down the globe can be tipped: the poles can come close to the middle, not past it. */
export const LAT_MAX = (88 * Math.PI) / 180

/** Longitude and latitude (radians) → map units (Equal Earth, y down). */
export function eeForward(lon: number, lat: number): [number, number] {
  const l = Math.asin(M * Math.sin(lat)), l2 = l * l, l6 = l2 * l2 * l2
  const x = (lon * Math.cos(l)) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2)))
  const y = l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))
  return [MAP_SCALE * x, -MAP_SCALE * y]
}

/** Map units → longitude and latitude (radians). A point past ±180° on the
 *  map comes back past ±π: Equal Earth's x is linear in longitude. */
export function eeInverse(mx: number, my: number): [number, number] {
  const x = mx / MAP_SCALE, y = -my / MAP_SCALE
  let l = y, l2 = l * l, l6 = l2 * l2 * l2
  for (let i = 0; i < 12; i++) {
    const fy = l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2)) - y
    const fpy = A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2)
    const d = fy / fpy
    l -= d; l2 = l * l; l6 = l2 * l2 * l2
    if (Math.abs(d) < 1e-12) break
  }
  // (At the poles l = ±π/3, so cos l is ½: every point of the pole's line has its longitude.)
  const lon = (M * x * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))) / Math.cos(l)
  const lat = Math.asin(Math.max(-1, Math.min(1, Math.sin(l) / M)))
  return [lon, lat]
}

/** Longitude and latitude (radians) → the unit sphere: x east at (0, 0), y north, z out at (0, 0). */
export function toSphere(lon: number, lat: number): [number, number, number] {
  const c = Math.cos(lat)
  return [c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)]
}
/** Map units → the unit sphere. */
export const mapToSphere = (mx: number, my: number) => { const [lon, lat] = eeInverse(mx, my); return toSphere(lon, lat) }

export interface View { lon: number; lat: number; r: number } // the point facing you (radians); radius, CSS px

/** The rotation that brings the view's point to face you, as rows: p' = R p. */
export function rotation(v: View): number[] {
  const so = Math.sin(v.lon), co = Math.cos(v.lon), sa = Math.sin(v.lat), ca = Math.cos(v.lat)
  return [co, 0, -so, -sa * so, ca, -sa * co, ca * so, sa, ca * co]
}
/** A point on the unit sphere as seen: x right, y up (in radii), z towards you (> 0: the near side). */
export function rotate(R: number[], p: ArrayLike<number>): [number, number, number] {
  return [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]]
}

/** The longitude and latitude under a point of the screen, given in radii
 *  from the globe's centre (u right, v up), or null off the globe. Only the
 *  near side can be touched. */
export function pick(v: View, u: number, w: number): [number, number] | null {
  const d2 = u * u + w * w
  if (d2 > 1) return null
  const z = Math.sqrt(1 - d2)
  const R = rotation(v)
  // The inverse of a rotation is its transpose.
  const x = R[0] * u + R[3] * w + R[6] * z, y = R[1] * u + R[4] * w + R[7] * z, zz = R[2] * u + R[5] * w + R[8] * z
  return [Math.atan2(x, zz), Math.asin(Math.max(-1, Math.min(1, y)))]
}

/** The map points a longitude and latitude can be at: as given, and a turn
 *  east and west (the pieces carried past ±180°: Chukotka, Fiji's Lau Islands). */
export function mapPoints(lon: number, lat: number): [number, number][] {
  return [eeForward(lon, lat), eeForward(lon + 2 * Math.PI, lat), eeForward(lon - 2 * Math.PI, lat)]
}

/** The view (north up) that puts the point (lon, lat) under the screen point
 *  (u, w) in radii from the centre: how a drag keeps the point under the finger.
 *  `exact` is false when it can't (the point can't reach there, or the globe
 *  would tip past LAT_MAX): the view is then as close as it gets. */
export function turnTo(v: View, lon: number, lat: number, u: number, w: number): { lon: number; lat: number; exact: boolean } {
  const c = Math.cos(lat)
  let exact = true
  let dl = 0
  if (c > 1e-9) {
    let s = u / c
    if (s > 1 || s < -1) { s = Math.max(-1, Math.min(1, s)); exact = false }
    dl = Math.asin(s)
  } else if (Math.abs(u) > 1e-9) exact = false
  const y1 = Math.sin(lat), z1 = c * Math.cos(dl)
  const rho = Math.hypot(y1, z1), alpha = Math.atan2(y1, z1)
  let s = rho > 1e-12 ? w / rho : 0
  if (s > 1 || s < -1) { s = Math.max(-1, Math.min(1, s)); exact = false }
  let la = alpha - Math.asin(s)
  if (la > LAT_MAX || la < -LAT_MAX) { la = Math.max(-LAT_MAX, Math.min(LAT_MAX, la)); exact = false }
  return { lon: c > 1e-9 ? wrap(lon - dl) : v.lon, lat: la, exact }
}
/** An angle into (-π, π]. */
export function wrap(a: number): number {
  a = (a + Math.PI) % (2 * Math.PI)
  return (a < 0 ? a + 2 * Math.PI : a) - Math.PI
}

/** The cap of the sphere a view can show: around the point facing you, the
 *  hemisphere, or less when the globe is bigger than the screen ([x, y, z, half-angle]). */
export function viewCap(v: View, w: number, h: number): [number, number, number, number] {
  const half = Math.hypot(w, h) / 2
  const [x, y, z] = toSphere(v.lon, v.lat)
  return [x, y, z, half >= v.r ? Math.PI / 2 : Math.asin(half / v.r)]
}
/** Whether a cap ([x, y, z, half-angle]) can be seen in a view's cap. */
export function capsMeet(a: ArrayLike<number>, ai: number, b: ArrayLike<number>): boolean {
  const d = a[ai] * b[0] + a[ai + 1] * b[1] + a[ai + 2] * b[2]
  const lim = a[ai + 3] + b[3]
  return lim >= Math.PI || d >= Math.cos(lim)
}

/** The globe's mesh at one level of detail. */
export interface GlobeLod {
  /** Per vertex: x, y in map units (relative to the layer's origin: the flag's texture), then x, y, z on the unit sphere. */
  pos: Float32Array
  idx: Uint32Array
  /** As Lod.draws: per area, then per patch, [landmass, first index, index count]. */
  draws: [number, number, number][][]
  /** Per border segment's corner: one end, the other end (on the sphere), side (±1), which end (0, 1). */
  line: Float32Array
  lineIdx: Uint32Array
  /** Borders in patches of the sphere, so only those that can be seen are drawn: [first index, count, cap x, y, z, half-angle]. */
  lineTiles: [number, number, number, number, number, number][]
}

function growF(a: Float32Array<ArrayBuffer>, n: number): Float32Array<ArrayBuffer> {
  if (n <= a.length) return a
  const b = new Float32Array(Math.max(n, a.length * 2))
  b.set(a)
  return b
}
function growU(a: Uint32Array<ArrayBuffer>, n: number): Uint32Array<ArrayBuffer> {
  if (n <= a.length) return a
  const b = new Uint32Array(Math.max(n, a.length * 2))
  b.set(a)
  return b
}

/** Whether a map point is on the antimeridian (±180°, or a turn further), where the flat map is cut. */
export function onCut(mx: number, my: number): boolean {
  const lon = eeInverse(mx, my)[0]
  return Math.abs(Math.abs(wrap(lon)) - Math.PI) < 1e-4
}

/** The smallest cap round some points of the unit sphere (near enough: round their mean). */
export function capOf(pts: ArrayLike<number>, n: number, stride = 3, at = 0): [number, number, number, number] {
  let cx = 0, cy = 0, cz = 0
  for (let i = 0; i < n; i++) { cx += pts[i * stride + at]; cy += pts[i * stride + at + 1]; cz += pts[i * stride + at + 2] }
  const len = Math.hypot(cx, cy, cz)
  if (len < 1e-9) return [0, 0, 1, Math.PI]
  cx /= len; cy /= len; cz /= len
  let minDot = 1
  for (let i = 0; i < n; i++) minDot = Math.min(minDot, cx * pts[i * stride + at] + cy * pts[i * stride + at + 1] + cz * pts[i * stride + at + 2])
  return [cx, cy, cz, Math.acos(Math.max(-1, Math.min(1, minDot))) + 1e-3]
}

/** The globe's mesh for one level of detail of the flat map: its fill
 *  triangles cut until no edge is longer than `maxEdge` map units, every
 *  vertex put on the sphere, and its borders (`segs`: ax, ay, bx, by in map
 *  units) cut likewise into segments a vertex shader widens on screen. */
export function globeLod(lod: Lod, segs: ArrayLike<number>, ox: number, oy: number, maxEdge = MAX_EDGE): GlobeLod {
  const max2 = maxEdge * maxEdge
  let pos = new Float32Array(Math.max(1024, lod.fillPos.length * 4)), nv = 0
  let idx = new Uint32Array(Math.max(1024, lod.fillIdx.length * 2)), ni = 0
  const vertex = (x: number, y: number) => {
    pos = growF(pos, (nv + 1) * 5)
    const [sx, sy, sz] = mapToSphere(x + ox, y + oy)
    const o = nv * 5
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = sx; pos[o + 3] = sy; pos[o + 4] = sz
    return nv++
  }
  const nFlat = lod.fillPos.length / 2
  const mine = new Int32Array(nFlat).fill(-1)
  const own = (i: number) => (mine[i] >= 0 ? mine[i] : (mine[i] = vertex(lod.fillPos[i * 2], lod.fillPos[i * 2 + 1])))
  const mids = new Map<number, number>()
  const mid = (a: number, b: number) => {
    const key = a < b ? a * 4194304 + b : b * 4194304 + a
    let m = mids.get(key)
    if (m === undefined) {
      m = vertex((pos[a * 5] + pos[b * 5]) / 2, (pos[a * 5 + 1] + pos[b * 5 + 1]) / 2)
      mids.set(key, m)
    }
    return m
  }
  // How long an edge is: on the map, or on the sphere scaled to the map's limit, whichever is longer.
  const k2 = max2 / (MAX_CHORD * MAX_CHORD)
  const d2 = (a: number, b: number) => {
    const p = a * 5, q = b * 5
    const dx = pos[p] - pos[q], dy = pos[p + 1] - pos[q + 1]
    const sx = pos[p + 2] - pos[q + 2], sy = pos[p + 3] - pos[q + 3], sz = pos[p + 4] - pos[q + 4]
    return Math.max(dx * dx + dy * dy, (sx * sx + sy * sy + sz * sz) * k2)
  }
  // Cut the longest edge in two until every edge is short (T-junctions are left:
  // the gap between a chord and its arc at this length is a hundredth of a pixel).
  const tri = (a: number, b: number, c: number, depth: number) => {
    const ab = d2(a, b), bc = d2(b, c), ca = d2(c, a)
    const m = Math.max(ab, bc, ca)
    if (m <= max2 || depth > 40) {
      idx = growU(idx, ni + 3)
      idx[ni++] = a; idx[ni++] = b; idx[ni++] = c
      return
    }
    if (m === ab) { const p = mid(a, b); tri(a, p, c, depth + 1); tri(p, b, c, depth + 1) }
    else if (m === bc) { const p = mid(b, c); tri(a, b, p, depth + 1); tri(a, p, c, depth + 1) }
    else { const p = mid(c, a); tri(a, b, p, depth + 1); tri(p, b, c, depth + 1) }
  }
  const draws = lod.draws.map(list => list.map(([g, start, count]): [number, number, number] => {
    const first = ni
    for (let i = start; i < start + count; i += 3) tri(own(lod.fillIdx[i]), own(lod.fillIdx[i + 1]), own(lod.fillIdx[i + 2]), 0)
    return [g, first, ni - first]
  }))

  // Borders: each segment cut likewise, filed by where it is on the sphere (a
  // grid of longitude and latitude), each tile with the cap round it.
  const GX = 12, GY = 6
  const tiles: number[][] = Array.from({ length: GX * GY }, () => [])
  const pieces: number[] = [] // ax, ay, az, bx, by, bz
  // Cut in two on the map until each piece is short on the map and on the sphere.
  const piece = (x0: number, y0: number, a: number[], x1: number, y1: number, b: number[], depth: number) => {
    if (depth < 24 && (Math.hypot(x1 - x0, y1 - y0) > maxEdge || Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > MAX_CHORD)) {
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, m = mapToSphere(xm, ym)
      piece(x0, y0, a, xm, ym, m, depth + 1)
      piece(xm, ym, m, x1, y1, b, depth + 1)
      return
    }
    const mx = a[0] + b[0], my = a[1] + b[1], mz = a[2] + b[2]
    const lon = Math.atan2(mx, mz), lat = Math.atan2(my, Math.hypot(mx, mz))
    const tx = Math.min(GX - 1, Math.max(0, Math.floor(((lon + Math.PI) / (2 * Math.PI)) * GX)))
    const ty = Math.min(GY - 1, Math.max(0, Math.floor(((lat + Math.PI / 2) / Math.PI) * GY)))
    tiles[ty * GX + tx].push(pieces.length / 6)
    pieces.push(a[0], a[1], a[2], b[0], b[1], b[2])
  }
  const nSeg = segs.length / 4
  for (let s = 0; s < nSeg; s++) {
    const ax = segs[s * 4], ay = segs[s * 4 + 1], bx = segs[s * 4 + 2], by = segs[s * 4 + 3]
    // The flat map's edge isn't a border on a globe: Antarctica's cut along 180° is left out.
    if (onCut(ax, ay) && onCut(bx, by)) continue
    piece(ax, ay, mapToSphere(ax, ay), bx, by, mapToSphere(bx, by), 0)
  }
  const nPiece = pieces.length / 6
  const line = new Float32Array(nPiece * 4 * 8)
  const lineIdx = new Uint32Array(nPiece * 6)
  const lineTiles: GlobeLod["lineTiles"] = []
  let v = 0, k = 0, q = 0
  for (const list of tiles) {
    if (!list.length) continue
    const first = k
    const ends = new Float32Array(list.length * 6)
    list.forEach((pi, j) => { for (let e = 0; e < 6; e++) ends[j * 6 + e] = pieces[pi * 6 + e] })
    const cap = capOf(ends, list.length * 2)
    for (const pi of list) {
      for (const [side, end] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) {
        for (let e = 0; e < 6; e++) line[v++] = pieces[pi * 6 + e]
        line[v++] = side; line[v++] = end
      }
      lineIdx[k++] = q; lineIdx[k++] = q + 1; lineIdx[k++] = q + 2
      lineIdx[k++] = q + 1; lineIdx[k++] = q + 3; lineIdx[k++] = q + 2
      q += 4
    }
    lineTiles.push([first, k - first, cap[0], cap[1], cap[2], cap[3]])
  }
  return { pos: pos.slice(0, nv * 5), idx: idx.slice(0, ni), draws, line, lineIdx, lineTiles }
}

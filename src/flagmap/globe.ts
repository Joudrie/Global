// Flag Map's globe: every level drawn on a sphere. Pure, so
// scripts/flagmap.test.mjs can check it; the worker (build.ts) cuts each
// level's sphere mesh with it and the engine (engine.ts) turns, zooms and taps it.
//
// The map's data is projected to Equal Earth (scripts/flagmap/match.mjs →
// equalEarth: MAP_SCALE map units per radian, y down). The globe inverts it
// (Newton's method, as d3-geo's geoEqualEarthRaw.invert does) to longitude and
// latitude, then to the unit sphere. A piece carried past ±180° (Chukotka, the
// Aleutians, Fiji's Lau Islands) just carries on round: a globe has no seam.
// Long edges are cut (MAX_EDGE on the map, MAX_CHORD on the sphere), so big
// shapes (Russia, Canada, Antarctica) hug the sphere.
//
// Flags: on the flat map a flag is glued through its Equal Earth position
// (fit.ts), which on a sphere leans and stretches it near the poles. On the
// globe each landmass has a plane of its own instead (localOf): the sphere seen
// from straight above the middle of its main body, north up, which is what the
// globe shows when that landmass faces you. fit.ts's rules place the flag there
// (stripes stretched to the main body's box, any other flag covering it at its
// own proportions, centred), and each vertex gets its texture coordinate from
// that plane, so a flag stands upright and centred on its land.
//
// Precision: a town can fill the screen on a globe millions of pixels across,
// finer than float32 can place a point of the unit sphere. So the mesh is cut
// into chunks, each with its own origin (the middle of its cap); a vertex keeps
// only its offset from that origin, and the engine turns each origin (in
// doubles) before adding the turned offset on the GPU. Each chunk's cap also
// lets the engine skip what is round the back or off the screen.
//
// The view: the point facing you (lon, lat: north always up) and the globe's
// radius in CSS px; drawn orthographically, the back hemisphere hidden.
import type { Lod } from "./types"
import { flagRects, mainBox, type Band } from "./fit"

/** Flat map or globe: the player's choice on this device, remembered under
 *  PROJECTION_KEY; the globe until they pick. `?globe=1` / `?globe=0` force it
 *  (for testing; the app keeps them when it tidies a ?play= link). */
export type Projection = "globe" | "map"
export const PROJECTION_KEY = "globalio_flagmap_view"
export function projectionFor(search: string, saved: string | null): Projection {
  const q = new URLSearchParams(search).get("globe")
  if (q === "1") return "globe"
  if (q === "0") return "map"
  return saved === "map" ? "map" : "globe"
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
export function rotation(v: { lon: number; lat: number }): number[] {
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
/** Whether a cap ([x, y, z, half-angle], at `ai` in `a`) can be seen in a view's cap.
 *  Measured as an angle (atan2 of the cross and dot products), which stays exact
 *  for the tiny caps of a town seen from close up. */
export function capsMeet(a: ArrayLike<number>, ai: number, b: ArrayLike<number>): boolean {
  const lim = a[ai + 3] + b[3]
  if (lim >= Math.PI) return true
  const ax = a[ai], ay = a[ai + 1], az = a[ai + 2]
  const d = ax * b[0] + ay * b[1] + az * b[2]
  const cx = ay * b[2] - az * b[1], cy = az * b[0] - ax * b[2], cz = ax * b[1] - ay * b[0]
  return Math.atan2(Math.hypot(cx, cy, cz), d) <= lim
}

/** Map units per radian of the sphere at (lon, lat) on the flat map: the
 *  geometric mean of Equal Earth's scale east and north there, so a flat
 *  camera's scale (CSS px per map unit) times this is the globe's radius
 *  (CSS px) that shows the place at the same size. */
export function eeScale(lon: number, lat: number): number {
  const h = 1e-5, c = Math.max(1e-6, Math.cos(lat))
  const la = Math.max(-Math.PI / 2 + 2 * h, Math.min(Math.PI / 2 - 2 * h, lat))
  const [x0, y0] = eeForward(lon, la)
  const [xe, ye] = eeForward(lon + h / c, la)
  const [xn, yn] = eeForward(lon, la + h)
  return Math.sqrt((Math.hypot(xe - x0, ye - y0) / h) * (Math.hypot(xn - x0, yn - y0) / h))
}

// ── a landmass's own plane, for its flag ────────────────────────────────────
/** A point of the unit sphere in the plane of a view (`R`, rotation()):
 *  orthographic, as the globe shows it, in map units (MAP_SCALE a radius), y
 *  down. Round the back (more than 90° from the middle) it carries on outward
 *  (2 − sin c from the middle, for c from it) rather than folding back. */
export function localOf(R: number[], p: ArrayLike<number>): [number, number] {
  const [x, y, z] = rotate(R, p)
  if (z >= 0) return [MAP_SCALE * x, -MAP_SCALE * y]
  const ro = Math.hypot(x, y)
  if (ro < 1e-12) return [0, -2 * MAP_SCALE]
  const k = (2 - ro) / ro
  return [MAP_SCALE * x * k, -MAP_SCALE * y * k]
}
/** Longitude and latitude → the plane seen from straight above (lon0, lat0), north up (localOf). */
export function localForward(lon0: number, lat0: number, lon: number, lat: number): [number, number] {
  return localOf(rotation({ lon: lon0, lat: lat0 }), toSphere(lon, lat))
}
/** The plane seen from above (lon0, lat0) → longitude and latitude: localForward's inverse. */
export function localInverse(lon0: number, lat0: number, X: number, Y: number): [number, number] {
  const x = X / MAP_SCALE, y = -Y / MAP_SCALE
  const rho = Math.hypot(x, y)
  let q: [number, number, number]
  if (rho <= 1) q = [x, y, Math.sqrt(Math.max(0, 1 - rho * rho))]
  else {
    const ro = Math.max(0, 2 - rho), k = ro / rho
    q = [x * k, y * k, -Math.sqrt(Math.max(0, 1 - ro * ro))]
  }
  const R = rotation({ lon: lon0, lat: lat0 })
  // The inverse of a rotation is its transpose.
  const px = R[0] * q[0] + R[3] * q[1] + R[6] * q[2], py = R[1] * q[0] + R[4] * q[1] + R[7] * q[2], pz = R[2] * q[0] + R[5] * q[1] + R[8] * q[2]
  return [Math.atan2(px, pz), Math.asin(Math.max(-1, Math.min(1, py)))]
}

type Pt = ArrayLike<number>
type Poly = Pt[][]
/** A landmass's flag on the globe: the middle of its plane (longitude,
 *  latitude: the middle of its main body on the flat map, fit.ts → mainBox)
 *  and the flag's rectangle there (x, y, w, h in that plane's map units). */
export type GlobeRect = [number, number, number, number, number, number]

/** Each landmass's flag on the globe, for an area whose polygons (in map
 *  units) are `polys`, in landmasses `groups`: its plane is the sphere seen from
 *  above the middle of its main body, north up (localOf), and its rectangle is
 *  placed there by fit.ts's rules, as on the flat map. */
export function globeFlagRects(polys: Poly[], groups: number[], aspect: number, band: Band | null = null): GlobeRect[] {
  const n = Math.max(0, ...groups.map(g => g + 1))
  const out: GlobeRect[] = []
  for (let g = 0; g < n; g++) {
    const mine = polys.filter((_, i) => (groups[i] ?? 0) === g)
    const box = mainBox(mine)
    if (!(box[0] <= box[2] && box[1] <= box[3])) { out.push([0, 0, 0, 0, 0, 0]); continue }
    const [lon0, lat0] = eeInverse((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
    const R = rotation({ lon: lon0, lat: lat0 })
    const flat = mine.map(poly => poly.map(ring => Array.from(ring, p => localOf(R, mapToSphere(p[0], p[1])))))
    const r = flagRects(flat, flat.map(() => 0), aspect, band)[0]
    out.push([lon0, lat0, r[0], r[1], r[2], r[3]])
  }
  return out
}

/** The land a view of a whole level is framed on: its biggest piece and every
 *  piece near it, gathered outward (a piece joins once its box is within
 *  `reach` of the gathered land's size from the gathered land's box). So
 *  Alaska stays with the lower 48 but Hawaii doesn't, and Tokyo's
 *  municipalities are framed without the Izu and Ogasawara Islands far to the south. */
export function mainLand<P extends Poly>(polys: P[], reach = 0.35): P[] {
  const boxes = polys.map(p => {
    let b = [Infinity, Infinity, -Infinity, -Infinity], a = 0
    const r = p[0] ?? []
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      b = [Math.min(b[0], r[i][0]), Math.min(b[1], r[i][1]), Math.max(b[2], r[i][0]), Math.max(b[3], r[i][1])]
      a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1])
    }
    return { b, a: Math.abs(a) / 2 }
  })
  if (!boxes.length) return []
  let seed = 0
  boxes.forEach((x, i) => { if (x.a > boxes[seed].a) seed = i })
  const inside = new Set([seed])
  let box = boxes[seed].b.slice()
  for (let grew = true; grew;) {
    grew = false
    const d = reach * Math.max(box[2] - box[0], box[3] - box[1])
    boxes.forEach((x, i) => {
      if (inside.has(i) || x.b[0] > box[2] + d || x.b[2] < box[0] - d || x.b[1] > box[3] + d || x.b[3] < box[1] - d) return
      inside.add(i)
      box = [Math.min(box[0], x.b[0]), Math.min(box[1], x.b[1]), Math.max(box[2], x.b[2]), Math.max(box[3], x.b[3])]
      grew = true
    })
  }
  return polys.filter((_, i) => inside.has(i))
}

/** Where the globe looks to show a whole level (going down into it): the
 *  middle of its main land (mainLand, less `trim` of its area at each side,
 *  fit.ts → mainBox) seen from straight above, and how far it reaches from
 *  there, right or left and up or down, in radii: [lon, lat, half width, half height]. */
export function layerFrame(polys: Poly[], trim = 0.02): [number, number, number, number] {
  const outer = mainLand(polys.map(p => [p[0] ?? []]))
  const sph = outer.map(p => Array.from(p[0], q => mapToSphere(q[0], q[1])))
  const box = mainBox(outer, trim)
  if (!(box[0] <= box[2] && box[1] <= box[3])) return [0, 0, 1, 1]
  let [lon, lat] = eeInverse((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
  for (let pass = 0; ; pass++) {
    const R = rotation({ lon, lat })
    const b = mainBox(sph.map(ring => [ring.map(p => localOf(R, p))]), trim)
    if (pass === 1) return [lon, lat, Math.max(-b[0], b[2], 0) / MAP_SCALE, Math.max(-b[1], b[3], 0) / MAP_SCALE]
    ;[lon, lat] = localInverse(lon, lat, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
  }
}

/** The globe's mesh at one level of detail. */
export interface GlobeLod {
  /** Per vertex: the flag's texture coordinates (u, v: 0 to 1 across its rectangle, GlobeRect),
   *  then x, y, z on the unit sphere, less its chunk's origin (the draw's). */
  pos: Float32Array
  idx: Uint32Array
  /** Per area, then per patch, its chunks: [landmass, first index, index count, origin x, y, z
   *  (on the unit sphere: the middle of the chunk's cap), the cap's half-angle]. */
  draws: number[][][]
  /** Per border piece's corner: one end, the other end (less the tile's origin), side (±1), which end (0, 1). */
  line: Float32Array
  lineIdx: Uint32Array
  /** Borders in tiles: [first index, count, origin x, y, z (the middle of its cap), the cap's half-angle]. */
  lineTiles: [number, number, number, number, number, number][]
}

/** A chunk of the mesh no wider than this (half-angle, radians) needs no cutting:
 *  from its origin, float32 places its points to a fifth of a pixel at the deepest close-up. */
export const CHUNK = 0.3
/** Bigger landmasses (Russia, Canada, Antarctica) are cut into cells this many map units across. */
export const CELL = 400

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
 *  triangles cut until no edge is longer than `maxEdge` map units (or
 *  MAX_CHORD on the sphere), every vertex put on the sphere with its flag's
 *  texture coordinates from its landmass's own plane (`flags`: per area, then
 *  patch, a GlobeRect per landmass, or null), in chunks with their own origins;
 *  and its borders (`segs`: ax, ay, bx, by in map units) cut likewise into
 *  segments a vertex shader widens on screen, in tiles over the level's `box`. */
export function globeLod(lod: Lod, segs: ArrayLike<number>, ox: number, oy: number, box: ArrayLike<number>, flags: (GlobeRect[] | null)[] = [], maxEdge = MAX_EDGE): GlobeLod {
  const max2 = maxEdge * maxEdge
  // Every vertex, in doubles: x, y in map units (relative to the origin), x, y, z on the sphere, u, v.
  let tv = new Float64Array(Math.max(1024, lod.fillPos.length * 8)), nv = 0
  let frame: { R: number[]; r: GlobeRect } | null = null
  const vertex = (x: number, y: number) => {
    if ((nv + 1) * 7 > tv.length) { const b = new Float64Array(tv.length * 2); b.set(tv); tv = b }
    const s = mapToSphere(x + ox, y + oy)
    const o = nv * 7
    tv[o] = x; tv[o + 1] = y; tv[o + 2] = s[0]; tv[o + 3] = s[1]; tv[o + 4] = s[2]
    if (frame) {
      const [lx, ly] = localOf(frame.R, s), r = frame.r
      tv[o + 5] = r[4] ? (lx - r[2]) / r[4] : 0
      tv[o + 6] = r[5] ? (ly - r[3]) / r[5] : 0
    } else { tv[o + 5] = 0; tv[o + 6] = 0 }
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
      m = vertex((tv[a * 7] + tv[b * 7]) / 2, (tv[a * 7 + 1] + tv[b * 7 + 1]) / 2)
      mids.set(key, m)
    }
    return m
  }
  // How long an edge is: on the map, or on the sphere scaled to the map's limit, whichever is longer.
  const k2 = max2 / (MAX_CHORD * MAX_CHORD)
  const d2 = (a: number, b: number) => {
    const p = a * 7, q = b * 7
    const dx = tv[p] - tv[q], dy = tv[p + 1] - tv[q + 1]
    const sx = tv[p + 2] - tv[q + 2], sy = tv[p + 3] - tv[q + 3], sz = tv[p + 4] - tv[q + 4]
    return Math.max(dx * dx + dy * dy, (sx * sx + sy * sy + sz * sz) * k2)
  }
  // Cut the longest edge in two until every edge is short (T-junctions are left:
  // the gap between a chord and its arc at this length is a hundredth of a pixel).
  let tris: number[] = []
  const tri = (a: number, b: number, c: number, depth: number) => {
    const ab = d2(a, b), bc = d2(b, c), ca = d2(c, a)
    const m = Math.max(ab, bc, ca)
    if (m <= max2 || depth > 40) { tris.push(a, b, c); return }
    if (m === ab) { const p = mid(a, b); tri(a, p, c, depth + 1); tri(p, b, c, depth + 1) }
    else if (m === bc) { const p = mid(b, c); tri(a, b, p, depth + 1); tri(a, p, c, depth + 1) }
    else { const p = mid(c, a); tri(a, b, p, depth + 1); tri(p, b, c, depth + 1) }
  }

  // The output: vertices relative to their chunk's origin.
  let pos = new Float32Array(Math.max(1024, lod.fillPos.length * 4)), np = 0
  let idx = new Uint32Array(Math.max(1024, lod.fillIdx.length * 2)), ni = 0
  let seen = new Int32Array(1024), stamp = new Int32Array(1024), round = 0
  const capOfTris = (list: number[]): [number, number, number, number] => {
    const pts = new Float64Array(list.length * 3)
    list.forEach((v, i) => { pts[i * 3] = tv[v * 7 + 2]; pts[i * 3 + 1] = tv[v * 7 + 3]; pts[i * 3 + 2] = tv[v * 7 + 4] })
    return capOf(pts, list.length)
  }
  /** One chunk: its triangles (temporary vertex indices), written out relative to its cap's middle. */
  const chunk = (g: number, list: number[], out: number[][]) => {
    const cap = capOfTris(list)
    if (seen.length < nv) { seen = new Int32Array(nv * 2); stamp = new Int32Array(nv * 2) }
    round++
    const first = ni
    idx = growU(idx, ni + list.length)
    for (const v of list) {
      if (stamp[v] !== round) {
        stamp[v] = round
        pos = growF(pos, np + 5)
        const o = v * 7
        pos[np] = tv[o + 5]; pos[np + 1] = tv[o + 6]
        pos[np + 2] = tv[o + 2] - cap[0]; pos[np + 3] = tv[o + 3] - cap[1]; pos[np + 4] = tv[o + 4] - cap[2]
        seen[v] = np / 5
        np += 5
      }
      idx[ni++] = seen[v]
    }
    out.push([g, first, ni - first, cap[0], cap[1], cap[2], cap[3]])
  }
  const draws = lod.draws.map((list, di) => {
    const out: number[][] = []
    for (const [g, start, count] of list) {
      const r = flags[di]?.[g] ?? flags[di]?.[0]
      frame = r ? { R: rotation({ lon: r[0], lat: r[1] }), r } : null
      tris = []
      for (let i = start; i < start + count; i += 3) tri(own(lod.fillIdx[i]), own(lod.fillIdx[i + 1]), own(lod.fillIdx[i + 2]), 0)
      if (!tris.length) continue
      if (capOfTris(tris)[3] <= CHUNK) { chunk(g, tris, out); continue }
      // A big landmass: cut into cells of the map, each its own chunk.
      const cells = new Map<number, number[]>()
      for (let t = 0; t < tris.length; t += 3) {
        const a = tris[t] * 7, b = tris[t + 1] * 7, c = tris[t + 2] * 7
        const cx = Math.floor((tv[a] + tv[b] + tv[c]) / 3 / CELL), cy = Math.floor((tv[a + 1] + tv[b + 1] + tv[c + 1]) / 3 / CELL)
        const key = (cx + 1000) * 4096 + (cy + 1000)
        let l = cells.get(key)
        if (!l) cells.set(key, (l = []))
        l.push(tris[t], tris[t + 1], tris[t + 2])
      }
      for (const l of cells.values()) chunk(g, l, out)
    }
    return out
  })

  // Borders: each segment cut likewise, filed by where it is on the map (a grid
  // over the level), each tile with the cap round it, which is its origin too.
  const bw = box[2] - box[0], bh = box[3] - box[1]
  const G = Math.max(4, Math.min(16, Math.ceil(Math.max(bw, bh) / 300)))
  const tw = bw / G || 1, th = bh / G || 1
  const tiles: number[][] = Array.from({ length: G * G }, () => [])
  const pieces: number[] = [] // ax, ay, az, bx, by, bz
  // Cut in two on the map until each piece is short on the map and on the sphere.
  const piece = (x0: number, y0: number, a: number[], x1: number, y1: number, b: number[], depth: number) => {
    if (depth < 24 && (Math.hypot(x1 - x0, y1 - y0) > maxEdge || Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > MAX_CHORD)) {
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, m = mapToSphere(xm, ym)
      piece(x0, y0, a, xm, ym, m, depth + 1)
      piece(xm, ym, m, x1, y1, b, depth + 1)
      return
    }
    const tx = Math.min(G - 1, Math.max(0, Math.floor(((x0 + x1) / 2 - box[0]) / tw)))
    const ty = Math.min(G - 1, Math.max(0, Math.floor(((y0 + y1) / 2 - box[1]) / th)))
    tiles[ty * G + tx].push(pieces.length / 6)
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
    const ends = new Float64Array(list.length * 6)
    list.forEach((pi, j) => { for (let e = 0; e < 6; e++) ends[j * 6 + e] = pieces[pi * 6 + e] })
    const cap = capOf(ends, list.length * 2)
    for (const pi of list) {
      for (const [side, end] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) {
        for (let e = 0; e < 6; e++) line[v++] = pieces[pi * 6 + e] - cap[e % 3]
        line[v++] = side; line[v++] = end
      }
      lineIdx[k++] = q; lineIdx[k++] = q + 1; lineIdx[k++] = q + 2
      lineIdx[k++] = q + 1; lineIdx[k++] = q + 3; lineIdx[k++] = q + 2
      q += 4
    }
    lineTiles.push([first, k - first, cap[0], cap[1], cap[2], cap[3]])
  }
  return { pos: pos.slice(0, np), idx: idx.slice(0, ni), draws, line, lineIdx, lineTiles }
}

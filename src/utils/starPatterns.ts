// Star patterns for Flag Studio: many stars as one shape. A ring like the
// European flag's, rows like the US canton's, an arc like Venezuela's, a line
// like Syria's and the Southern Cross like Australia's or New Zealand's.
//
// A pattern is drawn as ONE path in the same box as a single symbol (centred
// on 0,0, its longer side from -1 to 1), so colour, outline, flip, rotate,
// Layers and every export treat it like any other symbol. No DOM: it also
// runs in Node (tests, Real or Bot).

import { msg, t } from "../i18n"

export type PatternKind = "ring" | "rows" | "arc" | "line" | "cross"
export type StarKind = "star5" | "star6" | "star7" | "star4"

/** A pattern overlay's settings: what it is, how many stars, which star.
 *  `grid`: rows straight under each other (rows only); unset = offset rows. */
export interface StarPattern { kind: PatternKind; n: number; star: StarKind; grid?: boolean }

/** The studio's own stars (SYMBOLS in flagStudio.ts uses the same proportions).
 *  `name` is English, marked with msg(): t() it where it's shown. */
export const STAR_SHAPES: Record<StarKind, { points: number; inner: number; name: string }> = {
  star5: { points: 5, inner: 0.382, name: msg("Five-point star") },
  star6: { points: 6, inner: 0.577, name: msg("Six-point star") },
  star7: { points: 7, inner: 0.45, name: msg("Seven-point star") },
  star4: { points: 4, inner: 0.35, name: msg("Four-point star") },
}
export const STAR_KINDS: StarKind[] = ["star5", "star6", "star7", "star4"]

export interface PatternInfo {
  kind: PatternKind
  /** English, marked with msg(): t() it where it's shown. */
  name: string
  /** What a new one starts as: its count, star, and the tile's picture. */
  n: number; star: StarKind
  min: number; max: number
}

export const PATTERNS: PatternInfo[] = [
  { kind: "ring", name: msg("Ring"), n: 12, star: "star5", min: 3, max: 24 },
  { kind: "rows", name: msg("Rows"), n: 50, star: "star5", min: 2, max: 60 },
  { kind: "arc", name: msg("Arc"), n: 8, star: "star5", min: 3, max: 15 },
  { kind: "line", name: msg("Line"), n: 3, star: "star5", min: 2, max: 9 },
  // 4 stars: New Zealand's. 5: Australia's, with the small Epsilon Crucis.
  { kind: "cross", name: msg("Southern Cross"), n: 5, star: "star7", min: 4, max: 5 },
]
export const patternInfo = (kind: PatternKind) => PATTERNS.find(p => p.kind === kind) ?? PATTERNS[0]
export const isPatternKind = (v: unknown): v is PatternKind => PATTERNS.some(p => p.kind === v)
export const isStarKind = (v: unknown): v is StarKind => typeof v === "string" && v in STAR_SHAPES

/** A count kept inside the pattern's range (a whole number). */
export function clampCount(kind: PatternKind, n: number): number {
  const p = patternInfo(kind)
  return Math.max(p.min, Math.min(p.max, Math.round(Number.isFinite(n) ? n : p.n)))
}

/** A pattern with every field checked: a sensible one whatever it was given. */
export function cleanPattern(raw: Partial<StarPattern> | undefined): StarPattern {
  const kind = isPatternKind(raw?.kind) ? raw!.kind : "ring"
  const info = patternInfo(kind)
  return {
    kind, n: clampCount(kind, typeof raw?.n === "number" ? raw.n : info.n),
    star: isStarKind(raw?.star) ? raw!.star : info.star,
    ...(kind === "rows" && raw?.grid ? { grid: true } : {}),
  }
}

// ── Rows ───────────────────────────────────────────────────────────────────
// The US canton: rows of 6 and 5 stars, each short row set between the stars
// of the long rows. Its stars sit on a lattice 0.063 of the hoist across and
// 0.054 down, in a canton 0.76 × 7/13: a box about 1.41 times as wide as it
// is tall. Any other count gets the arrangement whose box comes closest to
// that shape, preferring the US kind of offset rows (long rows first and
// last) over the others.

const US_DX = 0.063, US_DY = 0.054
const OFFSET_DX = US_DX / US_DY // across, per row down
// The 48-star flag's straight rows: 8 across, 6 down, nearly square spacing.
const GRID_SX = 1.06
const CANTON = 0.76 / (7 / 13) // 1.411

export interface RowsLayout {
  /** How many stars in each row, top first. */
  rows: number[]
  /** Each star's centre: x across, y down (one row apart = 1). */
  pts: [number, number][]
  /** "offset": long and short rows taking turns; "brick": equal rows, every
   *  other one shifted half a step; "grid": straight rows. */
  style: "offset" | "brick" | "grid"
}

interface Candidate extends RowsLayout { cost: number }

function offsetRows(counts: number[], firstLong: boolean): [number, number][] {
  // Lattice columns: long rows on even columns, short rows on odd ones.
  const pts: [number, number][] = []
  counts.forEach((c, i) => {
    const long = (i % 2 === 0) === firstLong
    for (let j = 0; j < c; j++) pts.push([(2 * j + (long ? 0 : 1)) * OFFSET_DX, i])
  })
  return pts
}

function shapeCost(pts: [number, number][], mx: number, my: number): number {
  // The box the stars sit in, with a margin like the canton's around them.
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  const w = Math.max(...xs) - Math.min(...xs) + 2 * mx, h = Math.max(...ys) - Math.min(...ys) + 2 * my
  return Math.abs(Math.log(w / h / CANTON))
}

function rowsCandidates(n: number, offset: boolean): Candidate[] {
  const out: Candidate[] = []
  const add = (rows: number[], pts: [number, number][], style: RowsLayout["style"], penalty: number, mx: number, my: number) =>
    out.push({ rows, pts, style, cost: shapeCost(pts, mx, my) + penalty })
  // A last row that comes up short is centred under the others, and costs
  // more the emptier it is: a lone star at the bottom looks unfinished.
  const short = (m: number, full: number) => (m >= full ? 0 : 0.25 + 0.75 * (1 - m / full) + (m === 1 ? 0.5 : 0))
  for (let R = 1; R <= n; R++) {
    // Straight rows: R rows of C, the last one maybe shorter.
    const C = Math.ceil(n / R), last = n - (R - 1) * C
    if (last >= 1) {
      const rows = Array.from({ length: R }, (_, i) => (i < R - 1 ? C : last))
      const pts: [number, number][] = []
      rows.forEach((c, i) => { for (let j = 0; j < c; j++) pts.push([(j + (C - c) / 2) * GRID_SX, i]) })
      add(rows, pts, "grid", (offset ? 0.5 : 0) + short(last, C) + (R === 1 || C === 1 ? 0.3 : 0), GRID_SX / 2, 0.5)
    }
    if (!offset || R < 2) continue
    // Long and short rows taking turns, long first (a, a-1, a, …), the last
    // row maybe shorter, centred on the same lattice.
    for (let a = 2; a <= n; a++) {
      const rows = Array.from({ length: R }, (_, i) => (i % 2 ? a - 1 : a))
      const before = rows.slice(0, -1).reduce((x, y) => x + y, 0), full = rows[R - 1], m = n - before
      if (m < 1) break
      if (m > full) continue
      rows[R - 1] = m
      const pts = offsetRows(rows.slice(0, -1), true)
      const long = (R - 1) % 2 === 0
      for (let j = 0; j < m; j++) pts.push([(2 * j + (long ? 0 : 1) + (full - m)) * OFFSET_DX, R - 1])
      add(rows, pts, "offset", short(m, full), OFFSET_DX, 1)
    }
    // Short rows first and last (an odd number of rows): b, b+1, b, …
    if (R % 2) {
      const b = (n - Math.floor(R / 2)) / R
      if (Number.isInteger(b) && b >= 1) {
        const rows = Array.from({ length: R }, (_, i) => (i % 2 ? b + 1 : b))
        add(rows, offsetRows(rows, false), "offset", 0.05, OFFSET_DX, 1)
      }
    }
    // Equal rows, every other one shifted half a step (the 49-star flag).
    if (n % R === 0) {
      const c = n / R
      const rows = Array.from({ length: R }, () => c)
      const pts: [number, number][] = []
      rows.forEach((k, i) => { for (let j = 0; j < k; j++) pts.push([(2 * j + (i % 2)) * OFFSET_DX, i]) })
      add(rows, pts, "brick", c === 1 ? 1.5 : 0.15, OFFSET_DX, 1)
    }
  }
  return out
}

const layouts = new Map<string, RowsLayout>()

/** How `n` stars are set out in rows: offset like the US flag's, or straight. */
export function rowsLayout(n: number, offset = true): RowsLayout {
  const count = Math.max(1, Math.min(99, Math.round(n) || 1)), key = `${count}${offset ? "o" : "g"}`
  let out = layouts.get(key)
  if (!out) {
    const best = rowsCandidates(count, offset).sort((a, b) => a.cost - b.cost)[0]
    out = { rows: best.rows, pts: best.pts, style: best.style }
    layouts.set(key, out)
  }
  return out
}

// ── Every pattern's stars ──────────────────────────────────────────────────

/** One star of a pattern: its centre, outer radius and turn (radians, 0 = a point straight up). */
export interface PlacedStar { x: number; y: number; r: number; rot: number; star: StarKind }

// The Southern Cross on Australia's flag (Flags Act 1953), in its artwork's
// units (a 10080 × 5040 flag): four 7-point stars 1/7 of the hoist across and
// the 5-point Epsilon Crucis 1/12 across, around the centre of the fly.
const AU = { cx: 7560, cy: 2520 }
const AU_STARS: [number, number, number][] = [
  [7560, 4200, 360], // Alpha Crucis, bottom
  [6300, 2205, 360], // Beta, left
  [7560, 840, 360],  // Gamma, top
  [8680, 1869, 360], // Delta, right
  [8064, 2730, 210], // Epsilon, small
]
// New Zealand's (a 1200 × 600 flag): four stars of four sizes, around the
// centre of the fly, each as big as it shows with its white border. Beta and
// Delta sit 82° round from the upright.
const NZ = { cx: 900, cy: 300 }
const NZ_R = 1.0515 // the flag's pentagram reaches this far at scale 1
const NZ_STARS: [number, number, number][] = (() => {
  const turn = (x: number, y: number): [number, number] => {
    const a = 82 * Math.PI / 180, dx = x - 900, dy = y - 240
    return [900 + dx * Math.cos(a) - dy * Math.sin(a), 240 + dx * Math.sin(a) + dy * Math.cos(a)]
  }
  return [
    [900, 480, 50.4 * NZ_R],            // Alpha
    [...turn(900, 380), 45.4 * NZ_R],   // Beta
    [900, 120, 45.4 * NZ_R],            // Gamma
    [...turn(900, 120), 40.4 * NZ_R],   // Delta
  ]
})()

/** The stars of a pattern, before it's fitted to its box. */
function rawStars(p: StarPattern): PlacedStar[] {
  const { n, star } = p
  switch (p.kind) {
    case "ring": {
      // The European flag: centres on a circle a third of the hoist in
      // radius, each star 1/18 of the hoist in radius, upright. Fewer stars
      // can be bigger; more get smaller, so neighbours never touch.
      const k = Math.min(0.3, (1 / 6) / Math.sin(Math.PI / 12) * Math.sin(Math.PI / n))
      return Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n
        return { x: Math.cos(a), y: Math.sin(a), r: k, rot: 0, star }
      })
    }
    case "rows": {
      const { pts } = rowsLayout(n, !p.grid)
      // A star 0.37 of the way to its nearest neighbour (the US flag's).
      let near = Infinity
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) near = Math.min(near, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]))
      const r = (Number.isFinite(near) ? near : 1) * 0.37
      return pts.map(([x, y]) => ({ x, y, r, rot: 0, star }))
    }
    case "arc": {
      // Venezuela's: stars 19° apart round a circle, each turned to point
      // away from its centre, the arc opening downwards. Past 10 stars the
      // arc stays a half circle and the stars get closer and smaller.
      const spread = Math.min(19 * (n - 1), 180) * Math.PI / 180
      const step = n > 1 ? spread / (n - 1) : 0
      const r = Math.min(0.1415, Math.sin(step / 2) / 1.16)
      return Array.from({ length: n }, (_, i) => {
        const a = -spread / 2 + i * step
        return { x: Math.sin(a), y: -Math.cos(a), r, rot: a, star }
      })
    }
    case "line":
      // Syria's three stars: centres 2.7 star-radii apart.
      return Array.from({ length: n }, (_, i) => ({ x: i * 2.7, y: 0, r: 1, rot: 0, star }))
    case "cross": {
      if (n <= 4) return NZ_STARS.map(([x, y, r]) => ({ x: x - NZ.cx, y: y - NZ.cy, r, rot: 0, star }))
      // Australia's small Epsilon has five points beside four 7-point stars.
      return AU_STARS.map(([x, y, r], i) => ({ x: x - AU.cx, y: y - AU.cy, r, rot: 0, star: i === 4 && star === "star7" ? "star5" : star }))
    }
  }
}

const f4 = (v: number) => +v.toFixed(4)

function starPoints(s: PlacedStar): [number, number][] {
  const { points, inner } = STAR_SHAPES[s.star]
  const out: [number, number][] = []
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + s.rot + (i * Math.PI) / points
    const rr = i % 2 ? inner * s.r : s.r
    out.push([s.x + rr * Math.cos(a), s.y + rr * Math.sin(a)])
  }
  return out
}

export interface PatternShape {
  /** Every star as one path, in the symbol box (longer side -1 to 1). */
  d: string
  /** The stars' own box in that frame (the selection box hugs it). */
  box: { x: number; y: number; w: number; h: number }
  /** The biggest star's outer radius in that frame: what an outline's thickness goes by. */
  r: number
  stars: PlacedStar[]
}

const shapes = new Map<string, PatternShape>()

/** A pattern as one path, fitted to the symbol box: a ring centred on its
 *  circle, anything else on the middle of its stars. */
export function patternPath(kind: PatternKind, n: number, star: StarKind, grid = false): PatternShape {
  const p = cleanPattern({ kind, n, star, grid })
  const key = `${p.kind}.${p.n}.${p.star}.${p.grid ? 1 : 0}`
  const hit = shapes.get(key)
  if (hit) return hit
  const raw = rawStars(p)
  const pts = raw.map(starPoints)
  const all = pts.flat()
  const xs = all.map(q => q[0]), ys = all.map(q => q[1])
  let cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2
  let k = 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  if (p.kind === "ring") { cx = 0; cy = 0; k = 1 / Math.max(...all.map(([x, y]) => Math.hypot(x, y))) }
  else if (p.kind === "cross") {
    // Centred where the flag centres it (the middle of the fly), so it can be put back there.
    cx = 0; cy = 0; k = 1 / Math.max(...all.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))))
  }
  const fit = ([x, y]: [number, number]): [number, number] => [(x - cx) * k, (y - cy) * k]
  const d = pts.map(ring => `M${ring.map(q => fit(q).map(f4).join(" ")).join("L")}Z`).join("")
  const fx = xs.map(x => (x - cx) * k), fy = ys.map(y => (y - cy) * k)
  const box = { x: Math.min(...fx), y: Math.min(...fy), w: Math.max(...fx) - Math.min(...fx), h: Math.max(...fy) - Math.min(...fy) }
  const stars = raw.map(s => ({ ...s, x: (s.x - cx) * k, y: (s.y - cy) * k, r: s.r * k }))
  const shape = { d, box, r: Math.max(...stars.map(s => s.r)), stars }
  shapes.set(key, shape)
  return shape
}

export const patternShape = (p: StarPattern) => patternPath(p.kind, p.n, p.star, !!p.grid)

/** What Layers and the edit panel call it: "Ring of 12 stars", "Southern Cross"
 *  (in the language in use; a pattern always has two stars or more). */
export function patternName(p: StarPattern): string {
  const c = cleanPattern(p)
  switch (c.kind) {
    case "ring": return t("Ring of {n} stars", { n: c.n })
    case "rows": return t("{n} stars in rows", { n: c.n })
    case "arc": return t("Arc of {n} stars", { n: c.n })
    case "line": return t("Line of {n} stars", { n: c.n })
    case "cross": return t("Southern Cross")
  }
}

/** A short line under the count: how the stars are set out, and the real flag
 *  it matches (in the language in use). */
export function patternNote(p: StarPattern): string {
  const c = cleanPattern(p)
  if (c.kind === "cross") return c.n === 4 ? t("Four stars, as on New Zealand's flag.") : t("Five stars, as on Australia's flag.")
  if (c.kind === "rows") {
    const { rows } = rowsLayout(c.n, !c.grid)
    if (rows.length === 1) return t("One row.")
    const sizes = [...new Set(rows)].sort((a, b) => b - a)
    const say = sizes.map(s => t("{count} of {n}", { count: rows.filter(x => x === s).length, n: s }))
    const layout = sizes.length === 1
      ? t("{rows} rows of {n}", { rows: rows.length, n: sizes[0] })
      : t("{rows} rows: {parts}", { rows: rows.length, parts: say.join(t(" and ")) })
    return c.n === 50 && !c.grid ? t("{layout}, as on the US flag.", { layout }) : `${layout}.`
  }
  if (c.kind === "ring" && c.n === 12) return t("As on the European flag.")
  if (c.kind === "ring" && c.n === 10) return t("As on Cape Verde's flag.")
  if (c.kind === "arc" && c.n === 8) return t("As on Venezuela's flag.")
  if (c.kind === "line" && c.n === 3) return t("As on Syria's flag.")
  return ""
}

// "Reroll" on a pattern: another kind, at a count real flags use.
const NICE: Record<PatternKind, number[]> = {
  ring: [5, 7, 8, 9, 10, 12, 13, 15, 20],
  rows: [6, 9, 13, 15, 20, 24, 27, 48, 50],
  arc: [5, 6, 7, 8, 9, 10],
  line: [2, 3, 4, 5, 6, 7],
  cross: [4, 5],
}

/** Another pattern for Reroll: a different kind with a count that suits it, the same star. */
export function rerollPattern(p: StarPattern, r: () => number = Math.random): StarPattern {
  const others = PATTERNS.filter(x => x.kind !== p.kind)
  const next = others[Math.floor(r() * others.length)] ?? PATTERNS[0]
  const counts = NICE[next.kind]
  const n = counts[Math.floor(r() * counts.length)] ?? next.n
  return cleanPattern({ kind: next.kind, n, star: p.star })
}

// ── In a share link ────────────────────────────────────────────────────────
// "ring.12.5": the kind, the count and the star's points; ".g" on the end
// for straight rows.

export const patternRef = (p: StarPattern) => `${p.kind}.${p.n}.${STAR_SHAPES[p.star].points}${p.kind === "rows" && p.grid ? ".g" : ""}`

/** A pattern read back from a link, or null when it isn't one. */
export function readPatternRef(ref: unknown): StarPattern | null {
  if (typeof ref !== "string") return null
  const m = ref.match(/^(ring|rows|arc|line|cross)\.(\d{1,3})\.([4-7])(\.g)?$/)
  if (!m) return null
  const star = STAR_KINDS.find(k => STAR_SHAPES[k].points === Number(m[3]))!
  return cleanPattern({ kind: m[1] as PatternKind, n: Number(m[2]), star, grid: !!m[4] })
}

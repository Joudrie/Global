// Flag Studio: the design model, the flag templates, the symbol shapes, and
// how a design turns into a finished SVG (for the editor, thumbnails, PNG/SVG
// export and share links).
//
// Every flag template is one of our own self-hosted SVGs (real flags use the
// Wikimedia Commons artwork at official proportions). Nothing is redrawn:
// each shape inside the file (path, rect, circle…) is a "part" numbered in
// document order, and a design stores only the colours it changed by part
// number. Blank layouts (tricolour, Nordic cross…) are generated SVGs that go
// through exactly the same path.

import { STUDIO_FLAGS } from "../data/studioFlags"
import { SYMBOL_ART as ART, credit as ART_CREDIT } from "../data/studioSymbols"
import type { CountryArms, ArmsCredit } from "../data/coatsOfArms"
import type { Emblem } from "../data/emblems"
import type { ArmsParts } from "../data/armsParts"
import { applyPartEdits, armsColours, normalizeColour, partBox, partIds, partPreview } from "./armsParts"
import type { ArmsEdits } from "./armsParts"
import { cleanPattern, patternShape, patternRef, readPatternRef } from "./starPatterns"
import type { StarPattern, PatternShape } from "./starPatterns"
import { isCodexBase } from "./codexRemix"
import { t, msg } from "../i18n"

export type { ArmsEdits, StarPattern }

export type SymbolKind =
  | "star5" | "star6" | "star7" | "sun" | "disc" | "ring" | "crescent"
  | "cross" | "triangle" | "diamond" | "square" | "stripe" | "heart"
  | "star4" | "maple" | "shamrock" | "laurel" | "chevron" | "nordic" | "saltire" | "crescentstar" | "wheel"
  | "mountains" | "waves"
  | "shield" | "shieldround" | "shieldfrench" | "shieldcurved" | "cartouche" | "shieldborder"
  | "crown" | "muralcrown" | "scroll" | "fleur" | "tower" | "anchor" | "sword" | "pattee"

export interface Overlay {
  id: string
  kind: SymbolKind | "emblem" | "image" | "arms" | "pattern" | "piece" | "canton"
  emblem?: string // emblem code when kind is "emblem"
  arms?: string   // a country's code ("fr") when kind is "arms": its current coat of arms
  src?: string    // an uploaded picture (data URL) when kind is "image"
  ratio?: number  // the uploaded picture's (or the coat of arms', or a flag in the corner's box) width / height
  x: number     // centre, in flag units (the flag is always 1000 wide)
  y: number
  size: number  // diameter in flag units
  rot: number   // degrees
  color: string // for an emblem or image, "" keeps its own colours
  hidden?: boolean // switched off in Layers: not drawn, not exported
  locked?: boolean // locked in Layers: stays put, and taps on the flag go through it (see "Locking a layer")
  outline?: number // drawn as its outline, this thick (a percentage of its size); unset = filled
  fx?: boolean // flipped left to right, in its own frame (before its turn); unset = as drawn
  fy?: boolean // flipped upside down, the same way
  // Stretched across (sw) and down (sh), in its own frame (before its turn):
  // a square into a bar, a disc into an oval. Its width is its artwork's at
  // `size`, times sw. Unset = 1, as drawn. Between STRETCH_MIN and STRETCH_MAX.
  sw?: number
  sh?: number
  // A coat of arms' parts left out or recoloured (kind "arms"): part ids from
  // src/data/armsParts.ts, colours "#rrggbb". recolor[partId] is that part's
  // main colour; recolor["*"] maps colours across the whole coat of arms.
  // Applied to the file's own text every time it's drawn. Unset = as drawn.
  edits?: ArmsEdits
  // Many stars as one shape (kind "pattern"): a ring, rows, an arc, a line or
  // the Southern Cross, how many stars and which star (src/utils/starPatterns.ts).
  pattern?: StarPattern
  // Part of a real flag's own artwork lifted out to move freely (kind
  // "piece"): Albania's eagle, Mexico's eagle, Spain's coat of arms.
  piece?: Piece
  // A whole flag laid on this one, in the upper corner by the pole (kind
  // "canton"): the Union Jack in Australia's, any flag in yours. Its box is
  // `size` × `ratio` like a picture's; `color`, when set, is a thin line round
  // it (see "A flag in the corner").
  canton?: Canton
}

/** The flag in a canton layer: which flag (a base, as a design names its
 *  own), its shapes' colour changes by part number (like a piece's), and,
 *  kept on this device only (never in a link), the name it was picked by. */
export interface Canton {
  from: string
  cols?: Record<string, PartColor>
  name?: string
}

/** A part's fill / stroke override, `h` when it's hidden in Layers, and `x`
 *  when it's been lifted out of the flag into a layer of its own (a "piece"
 *  overlay draws it now). */
export interface PartColor { f?: string; s?: string; h?: 1; x?: 1 }

/** Shapes of a real flag's artwork lifted out of it into one layer, drawn
 *  from the flag's own file exactly as they were, so they look the same until
 *  they're moved. The flag's parts stay put in the file and are marked `x`. */
export interface Piece {
  from: string        // the base they came from ("real:al")
  ids: number[]       // their part numbers there, in paint order
  n: number           // how many parts that file has: another file never stands in
  fh: number          // the flag's height then (a 1000-wide flag): drawn at that shape
  c: [number, number] // their box's centre then, in flag units
  s: number           // their box's longer side then: an overlay this size draws them as they were
  w: number; h: number // their box then
  e?: 1               // it's the flag's emblem (the eagle, the coat of arms), not just some of its shapes
  cols?: Record<string, PartColor> // colour changes (f, s) by part number: theirs, and those of shapes they draw copies of
}

/** Outline thickness, as a percentage of a symbol's size. Detailed artwork
 *  (emblems, arms, pictures) starts thinner: its feathers and scrolls are thin. */
export const OUTLINE_MIN = 1, OUTLINE_MAX = 25, OUTLINE_DEFAULT = 6, OUTLINE_ART_DEFAULT = 2

/** An editable striped field. Band colours live in `parts` like any other
 *  shape (band i is part i); `w` holds each band's share of the flag. */
export interface StripeSpec { dir: "h" | "v"; w: number[] }

/** The made-up country on the nation card ("Roll a nation", src/utils/nationRoll.ts).
 *  Free text like the name and motto, so it never goes on a public profile. */
export interface NationFacts {
  capital?: string
  demonym?: string // what its people are called
  anthem?: string
  colours?: string // what the colours mean, one line
  // Not in share links: the words Roll wrote and may write again, as letters
  // (n name, m motto, c capital, d demonym, a anthem, k colours), and the roll
  // they came from, so rolled words can follow the flag and its name.
  auto?: string
  seed?: number
}

/** A cross layout's bars (see BAR_LAYOUTS): `w` how thick they are, as a
 *  share of the flag's height, and for the Nordic cross `x`, where the middle
 *  of its upright is, as a share of the flag's width. Unset = as the layout is drawn. */
export interface Bars { w?: number; x?: number }

export interface Design {
  id: string
  name: string
  // "real:<code>" (official artwork), "flag:<code>" (quiz artwork), "flag:cf-…",
  // "flag:wm-…" or "flag:ct-…" (a flag from the Codex, src/utils/codexRemix.ts),
  // "layout:<id>" or "stripes"
  base: string
  ratio?: number // width / height; unset keeps the template's own shape
  stripes?: StripeSpec // when base is "stripes"
  bars?: Bars // when base is a cross layout (BAR_LAYOUTS); unset = as drawn
  motto?: string
  nation?: NationFacts
  parts: Record<string, PartColor>
  overlays: Overlay[]
  updated: number
  edited?: boolean // changed since it was a template, a random flag or a shared one: leaving without saving asks first
  // The flag's own artwork locked in Layers (all its parts at once): taps on
  // the flag pick only the layers above it. Kept in My flags and the draft,
  // not in share links (see "Locking a layer").
  baseLocked?: boolean
}

export const FLAG_W = 1000

export const newId = () => Math.random().toString(36).slice(2, 10)

export function newDesign(base: string, name: string): Design {
  return { id: newId(), name, base, parts: {}, overlays: [], updated: Date.now() }
}

// ── Blank layouts ──────────────────────────────────────────────────────────
// Drawn 900 wide; the height follows the chosen ratio (600 for 2:3), so a
// disc stays round and a cross stays square at any shape.
//
// No seams: a browser anti-aliases each shape on its own, so where two shapes
// meet edge to edge (or two bars of one cross overlap) the colour underneath
// shows through as a hairline at most zoom levels. So a cross or a saltire is
// one outline, and a band, quarter or triangle that meets a shape drawn after
// it reaches all the way under that shape: every boundary is drawn once, by
// the later shape, over a colour. A shape drawn bigger than it shows carries
// `data-box` (x y w h) with the part you see, for selection boxes and Layers.

const B = "#0B3D91", Wt = "#FFFFFF", R = "#C8102E", Y = "#FCD116", G = "#007A3D"
const n2 = (v: number) => +v.toFixed(2)
type Box = [number, number, number, number]
const rect = (x: number, y: number, w: number, h: number, c: string, box?: Box) =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${c}"${box ? ` data-box="${box.map(n2).join(" ")}"` : ""}/>`
const poly = (pts: string, c: string) => `<polygon points="${pts}" fill="${c}"/>`
const shapePath = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`
const LW = 900

/** A band from `a` to `b` across (h) or along (v) the flag. Unless it's the
 *  last one, it reaches under every band after it, to the far edge. */
function band(dir: "h" | "v", a: number, b: number, h: number, c: string): string {
  const len = dir === "h" ? h : LW
  const box: Box | undefined = b < len - 0.01 ? (dir === "h" ? [0, a, LW, b - a] : [a, 0, b - a, h]) : undefined
  return dir === "h" ? rect(0, a, LW, h - a, c, box) : rect(a, 0, LW - a, h, c, box)
}

/** A cross as one outline: the upright x0–x1, the bar y0–y1, edge to edge of a w × h flag. */
export function crossOutline(x0: number, x1: number, y0: number, y1: number, w: number, h: number): string {
  const [a, b, c, d, W, H] = [x0, x1, y0, y1, w, h].map(n2)
  return `M${a} 0H${b}V${c}H${W}V${d}H${b}V${H}H${a}V${d}H0V${c}H${a}Z`
}

const meet = ([x1, y1]: [number, number], [x2, y2]: [number, number], [x3, y3]: [number, number], [x4, y4]: [number, number]): [number, number] => {
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  const a = x1 * y2 - y1 * x2, b = x3 * y4 - y3 * x4
  return [(a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d]
}

/** A saltire's two corner-to-corner bands as one 16-corner outline. Each band
 *  meets the top and bottom edges `t` in from a corner, and the sides `s` in. */
export function saltireOutline(t: number, s: number, w: number, h: number): string {
  const top = meet([t, 0], [w, h - s], [w - t, 0], [0, h - s])
  const right = meet([w, s], [t, h], [t, 0], [w, h - s])
  const bottom = meet([w - t, h], [0, s], [w, s], [t, h])
  const left = meet([0, h - s], [w - t, 0], [w - t, h], [0, s])
  const pts: [number, number][] = [[0, 0], [t, 0], top, [w - t, 0], [w, 0], [w, s], right, [w, h - s], [w, h], [w - t, h], bottom, [t, h], [0, h], [0, h - s], left, [0, s]]
  return `M${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join("L")}Z`
}

// ── Bar thickness ──
// The Nordic cross, the centred cross, the saltire and the border can have
// thinner or thicker bars (Edit → "Bar thickness"), and the Nordic cross's
// upright can sit nearer the hoist or the middle ("Cross position"). A design
// keeps them in `bars`, and a share link in `g` only when they're set (see
// encodeDesign), so every flag made before draws, and links, exactly as it
// did: with no `bars`, each layout below takes its own first branch.

/** The layouts with bars to thicken: how thick they can be (a share of the
 *  flag's height) and how thick they're drawn, at a flag `h` tall and 900 wide. */
export const BAR_LAYOUTS: Record<string, { min: number; max: number; drawn: (h: number) => number; label: string }> = {
  nordic: { min: 0.04, max: 0.4, drawn: () => 1 / 6, label: msg("Bar thickness") },
  cross: { min: 0.04, max: 0.4, drawn: () => 0.2, label: msg("Bar thickness") },
  // Each band as wide, square across it, as the one drawn at 2:3 (75 in from the corners).
  saltire: { min: 0.04, max: 0.4, drawn: h => (2 * 75) / Math.hypot(LW, h), label: msg("Bar thickness") },
  border: { min: 0.02, max: 0.3, drawn: () => 0.1, label: msg("Border thickness") },
}
/** Where the Nordic cross's upright can go: the middle of it, as a share of the flag's width. */
export const CROSS_X_MIN = 0.12, CROSS_X_MAX = 0.88
/** Where a Nordic cross's upright is drawn: its middle half the height in from the hoist. */
export const crossXDrawn = (h: number) => h / 2 / LW
/** The bar settings for a layout base, or null when it has no bars to change. */
export const barsFor = (base: string) => (base.startsWith("layout:") ? BAR_LAYOUTS[base.slice(7)] ?? null : null)

const clampN = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
/** Bars as a design keeps them: three decimals, within the layout's limits; null when there's nothing set. */
export function cleanBars(raw: unknown, base: string): Bars | null {
  const spec = barsFor(base)
  if (!spec || !raw || typeof raw !== "object" || Array.isArray(raw)) return null
  const { w, x } = raw as { w?: unknown; x?: unknown }
  const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v)
  const out: Bars = {}
  if (num(w)) out.w = +clampN(w, spec.min, spec.max).toFixed(3)
  if (num(x) && base === "layout:nordic") out.x = +clampN(x, CROSS_X_MIN, CROSS_X_MAX).toFixed(3)
  return out.w !== undefined || out.x !== undefined ? out : null
}
/** The design with these bars (cleaned), or without any when `bars` is unset or empty. */
export function withBars<D extends Pick<Design, "base" | "bars">>(d: D, bars: Bars | undefined | null): D {
  const b = bars ? cleanBars(bars, d.base) : null
  if (b) return { ...d, bars: b }
  if (!("bars" in d)) return d
  const { bars: _b, ...rest } = d
  return rest as D
}

/** A Nordic cross `t` thick (flag units) with its upright's middle at `cx`, kept clear of the edges. */
function nordicPath(h: number, t: number, cx: number): string {
  const x0 = clampN(cx - t / 2, h * 0.02, LW - t - h * 0.02), y0 = h / 2 - t / 2
  return crossOutline(x0, x0 + t, y0, y0 + t, LW, h)
}
/** A saltire whose bands are `t` thick (flag units), square across each band. */
function saltirePath(h: number, t: number): string {
  const half = t / 2, diag = Math.hypot(LW, h)
  return saltireOutline(Math.min(LW * 0.45, half * diag / h), Math.min(h * 0.45, half * diag / LW), LW, h)
}

export const LAYOUTS: { id: string; name: string; body: (h: number, bars?: Bars) => string; parts: string[]; stripes?: { dir: "h" | "v"; colors: string[] } }[] = [
  { id: "plain", name: msg("Plain field"), parts: [msg("Field")], body: h => rect(0, 0, LW, h, B) },
  { id: "bicolour", name: msg("Bicolour"), parts: [msg("Top band"), msg("Bottom band")], body: h => band("h", 0, h / 2, h, Wt) + band("h", h / 2, h, h, R), stripes: { dir: "h", colors: [Wt, R] } },
  { id: "tricolour-h", name: msg("Horizontal tricolour"), parts: [msg("Top band"), msg("Middle band"), msg("Bottom band")], body: h => band("h", 0, h / 3, h, R) + band("h", h / 3, 2 * h / 3, h, Wt) + band("h", 2 * h / 3, h, h, G), stripes: { dir: "h", colors: [R, Wt, G] } },
  { id: "tricolour-v", name: msg("Vertical tricolour"), parts: [msg("Hoist band"), msg("Centre band"), msg("Fly band")], body: h => band("v", 0, 300, h, B) + band("v", 300, 600, h, Wt) + band("v", 600, 900, h, R), stripes: { dir: "v", colors: [B, Wt, R] } },
  { id: "nordic", name: msg("Nordic cross"), parts: [msg("Field"), msg("Cross")], body: (h, b) => rect(0, 0, LW, h, B) + shapePath(!b
    ? crossOutline(h * 5 / 12, h * 7 / 12, h * 5 / 12, h * 7 / 12, LW, h)
    : nordicPath(h, h * (b.w ?? 1 / 6), LW * (b.x ?? crossXDrawn(h))), Y) },
  { id: "cross", name: msg("Centred cross"), parts: [msg("Field"), msg("Cross")], body: (h, b) => rect(0, 0, LW, h, Wt) + shapePath(b?.w === undefined
    ? crossOutline(LW / 2 - h / 10, LW / 2 + h / 10, h * 2 / 5, h * 3 / 5, LW, h)
    : crossOutline(LW / 2 - h * b.w / 2, LW / 2 + h * b.w / 2, h / 2 - h * b.w / 2, h / 2 + h * b.w / 2, LW, h), R) },
  { id: "saltire", name: msg("Saltire"), parts: [msg("Field"), msg("Saltire")], body: (h, b) => rect(0, 0, LW, h, B) + shapePath(b?.w === undefined ? saltireOutline(75, 50, LW, h) : saltirePath(h, h * b.w), Wt) },
  { id: "canton", name: msg("Canton"), parts: [msg("Field"), msg("Canton")], body: h => rect(0, 0, LW, h, R) + rect(0, 0, 400, h / 2, B) },
  { id: "triangle", name: msg("Hoist triangle"), parts: [msg("Top band"), msg("Bottom band"), msg("Triangle")], body: h => band("h", 0, h / 2, h, Wt) + band("h", h / 2, h, h, R) + poly(`0,0 ${n2(h * 0.75)},${n2(h / 2)} 0,${h}`, B) },
  // The upper triangle is the whole field; the lower one is laid over it.
  { id: "diagonal", name: msg("Diagonal split"), parts: [msg("Upper triangle"), msg("Lower triangle")], body: h => rect(0, 0, LW, h, G) + poly(`${LW},0 ${LW},${h} 0,${h}`, Y) },
  // Each quarter reaches under the quarters drawn after it.
  { id: "quartered", name: msg("Quartered"), parts: [msg("Top left"), msg("Top right"), msg("Bottom left"), msg("Bottom right")], body: h =>
    rect(0, 0, LW, h, R, [0, 0, LW / 2, h / 2]) + rect(LW / 2, 0, LW / 2, h, Wt, [LW / 2, 0, LW / 2, h / 2])
    + rect(0, h / 2, LW, h / 2, Wt, [0, h / 2, LW / 2, h / 2]) + rect(LW / 2, h / 2, LW / 2, h / 2, R) },
  { id: "disc", name: msg("Disc"), parts: [msg("Field"), msg("Disc")], body: h => rect(0, 0, LW, h, Wt) + `<circle cx="${LW / 2}" cy="${n2(h / 2)}" r="${n2(h * 0.3)}" fill="${R}"/>` },
  { id: "border", name: msg("Bordered"), parts: [msg("Border"), msg("Centre")], body: (h, b) => rect(0, 0, LW, h, Y) + (b?.w === undefined
    ? rect(h / 10, h / 10, LW - h / 5, h * 0.8, G)
    : rect(h * b.w, h * b.w, LW - 2 * h * b.w, h - 2 * h * b.w, G)) },
  { id: "stripes", name: msg("Five stripes"), parts: [1, 2, 3, 4, 5].map(i => `Stripe ${i}`), body: h => [0, 1, 2, 3, 4].map(i => band("h", i * h / 5, (i + 1) * h / 5, h, i % 2 ? Wt : B)).join(""), stripes: { dir: "h", colors: [B, Wt, B, Wt, B] } },
]

// The Nordic cross, the centred cross and the saltire used to be two bars
// (parts 1 and 2) and are one outline now (part 1): a design saved before
// keeps its cross colour, whichever bar it was set on. Part 2 is left as it
// was (nothing draws it), so an old share link still reads back unchanged.
const MERGED_BARS = new Set(["layout:nordic", "layout:cross", "layout:saltire"])
export function migrateParts(base: string, parts: Record<string, PartColor>): Record<string, PartColor> {
  if (!MERGED_BARS.has(base) || !parts || !parts[2] || parts[1]) return parts
  return { ...parts, 1: parts[2] }
}
const migrated = <D extends Pick<Design, "base" | "parts">>(d: D): D => {
  const parts = migrateParts(d.base, d.parts)
  return parts === d.parts ? d : { ...d, parts }
}

// Colours new bands start with, in order.
export const STRIPE_COLORS = [R, Wt, B, Y, G, "#000000", "#F77F00", "#75AADB", "#7A1F3D"]

export function stripesSvg(spec: StripeSpec, ratio = 1.5): string {
  const h = Math.round(LW / ratio)
  const total = spec.w.reduce((a, b) => a + b, 0) || 1
  const len = spec.dir === "h" ? h : LW
  let at = 0
  const bands = spec.w.map((w, i) => {
    const size = (w / total) * len
    const a = +at.toFixed(2), b = i === spec.w.length - 1 ? len : +(at + size).toFixed(2)
    at += size
    return band(spec.dir, a, b, h, STRIPE_COLORS[i % STRIPE_COLORS.length])
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LW} ${h}">${bands.join("")}</svg>`
}

/** What each part of a drawn base is called in Layers ("Top band", "Cross", "Stripe 3"). */
export function partNames(d: Pick<Design, "base" | "stripes">): string[] | null {
  if (d.base === "stripes") return (d.stripes?.w ?? [1, 1, 1]).map((_, i) => t("Stripe {n}", { n: i + 1 }))
  if (d.base.startsWith("layout:")) return (LAYOUTS.find(x => x.id === d.base.slice(7)) ?? LAYOUTS[0]).parts.map(p => (/^Stripe (\d+)$/.test(p) ? t("Stripe {n}", { n: p.slice(7) }) : t(p)))
  return null
}

/** A design whose field is editable stripes, starting from the given colours. */
export function stripesDesign(dir: "h" | "v", colors: string[], name: string): Design {
  const d = newDesign("stripes", name)
  d.stripes = { dir, w: colors.map(() => 1) }
  colors.forEach((c, i) => { if (c.toLowerCase() !== STRIPE_COLORS[i % STRIPE_COLORS.length].toLowerCase()) d.parts[i] = { f: c.toLowerCase() } })
  return d
}

export const layoutSvg = (body: (h: number, bars?: Bars) => string, ratio = 1.5, bars?: Bars) => {
  const h = Math.round(LW / ratio)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LW} ${h}">${body(h, bars)}</svg>`
}

/** Flag shapes, height:width, squarest first, each with a flag that uses it. */
export const RATIOS: { label: string; value?: number; example?: string }[] = [
  { label: msg("Original"), example: msg("As drawn") },
  { label: "1:1", value: 1, example: "Switzerland" },
  { label: "7:10", value: 10 / 7, example: "Brazil" },
  { label: "2:3", value: 1.5, example: "France" },
  { label: "5:8", value: 1.6, example: "Sweden" },
  { label: "3:5", value: 5 / 3, example: "Germany" },
  { label: "4:7", value: 1.75, example: "Mexico" },
  { label: "10:19", value: 1.9, example: msg("USA") },
  { label: "1:2", value: 2, example: msg("UK") },
]
/** Whether a design's ratio is this one (a link keeps four decimals: 3:5 comes back as 1.6667). */
export const sameRatio = (a: number | undefined, b: number | undefined) =>
  a === undefined || b === undefined ? a === b : Math.abs(a - b) < 0.002

// ── Symbols ────────────────────────────────────────────────────────────────
// Unit shapes centred on 0,0 with radius 1, placed with translate/rotate/scale.

function starPath(points: number, inner: number): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points
    const r = i % 2 ? inner : 1
    pts.push(`${(r * Math.cos(a)).toFixed(4)} ${(r * Math.sin(a)).toFixed(4)}`)
  }
  return `M${pts.join("L")}Z`
}
const CIRCLE = (r: number) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`
const f3 = (n: number) => +n.toFixed(4)
function starAt(points: number, inner: number, cx: number, cy: number, r: number): string {
  const pts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points
    const rr = (i % 2 ? inner : 1) * r
    pts.push(`${f3(cx + rr * Math.cos(a))} ${f3(cy + rr * Math.sin(a))}`)
  }
  return `M${pts.join("L")}Z`
}
// The maple leaf, shamrock, laurel, wheel and the heraldic pieces are real
// artwork from Wikimedia Commons (src/data/studioSymbols.ts, with credits).

function waves(): string {
  // Three wavy bands, like the sea on a coat of arms.
  const band = (y: number) => {
    const top: string[] = [], bot: string[] = []
    for (let i = 0; i <= 24; i++) {
      const x = -1 + i / 12, w = Math.sin(i / 24 * Math.PI * 6) * .09
      top.push(`${f3(x)} ${f3(y + w)}`); bot.push(`${f3(x)} ${f3(y + w + .16)}`)
    }
    return `M${top.join("L")}L${bot.reverse().join("L")}Z`
  }
  return band(-.5) + band(-.08) + band(.34)
}

export const SYMBOLS: { kind: SymbolKind; name: string; d: string; evenOdd?: boolean; group?: "basic" | "crest" }[] = [
  { kind: "star5", name: msg("Star"), d: starPath(5, 0.382) },
  { kind: "star6", name: msg("Six-point star"), d: starPath(6, 0.577) },
  { kind: "star7", name: msg("Seven-point star"), d: starPath(7, 0.45) },
  { kind: "sun", name: msg("Sun"), d: starPath(16, 0.72) },
  { kind: "disc", name: msg("Disc"), d: CIRCLE(1) },
  { kind: "ring", name: msg("Ring"), d: CIRCLE(1) + CIRCLE(0.72), evenOdd: true },
  { kind: "crescent", name: msg("Crescent"), d: "M.6893 -.7245A1 1 0 1 0 .6893 .7245A.8 .8 0 1 1 .6893 -.7245Z" },
  { kind: "cross", name: msg("Cross"), d: "M-.2 -1H.2V-.2H1V.2H.2V1H-.2V.2H-1V-.2H-.2Z" },
  { kind: "triangle", name: msg("Triangle"), d: "M0 -1L.866 .5L-.866 .5Z" },
  { kind: "diamond", name: msg("Diamond"), d: "M0 -1L.7 0L0 1L-.7 0Z" },
  { kind: "square", name: msg("Square"), d: "M-1 -1H1V1H-1Z" },
  { kind: "stripe", name: msg("Stripe"), d: "M-1 -.12H1V.12H-1Z" },
  { kind: "heart", name: msg("Heart"), d: "M0 .9C-1.2 0 -.7 -1 0 -.45C.7 -1 1.2 0 0 .9Z" },
  { kind: "star4", name: msg("Four-point star"), d: starPath(4, 0.35) },
  { kind: "maple", name: msg("Maple leaf"), d: ART.maple.d, evenOdd: ART.maple.evenOdd },
  { kind: "shamrock", name: msg("Shamrock"), d: ART.shamrock.d, evenOdd: ART.shamrock.evenOdd },
  { kind: "laurel", name: msg("Laurel wreath"), d: ART.laurel.d, evenOdd: ART.laurel.evenOdd },
  { kind: "crescentstar", name: msg("Crescent and star"), d: "M.317 -.5434A.75 .75 0 1 0 .317 .5434A.6 .6 0 1 1 .317 -.5434Z" + starAt(5, 0.382, 0.52, 0, 0.3) },
  { kind: "wheel", name: msg("Wheel"), d: ART.wheel.d, evenOdd: ART.wheel.evenOdd },
  { kind: "chevron", name: msg("Chevron"), d: "M-1 -1L.3 0L-1 1L-1 .62L-.2 0L-1 -.62Z" },
  { kind: "nordic", name: msg("Nordic cross"), d: "M-1 -.1H1V.1H-1Z" + "M-.44 -.6667H-.24V.6667H-.44Z" },
  // One outline: as two bands wound opposite ways, the crossing cancelled out to a hole.
  { kind: "saltire", name: msg("Saltire"), d: "M-1 -.6667L-.86 -.6667L0 -.0933L.86 -.6667L1 -.6667L1 -.5733L.14 0L1 .5733L1 .6667L.86 .6667L0 .0933L-.86 .6667L-1 .6667L-1 .5733L-.14 0L-1 -.5733Z" },
]
for (const s of SYMBOLS) s.group = "basic"
SYMBOLS.push(
  { kind: "mountains", name: msg("Mountains"), d: "M-1 .6L-.42 -.45L-.12 .02L.25 -.68L1 .6Z", group: "basic" },
  { kind: "waves", name: msg("Waves"), d: waves(), group: "basic" },
  { kind: "shield", name: msg("Shield"), d: ART.shield.d, evenOdd: ART.shield.evenOdd, group: "crest" },
  { kind: "shieldround", name: msg("Round shield"), d: ART.shieldround.d, evenOdd: ART.shieldround.evenOdd, group: "crest" },
  { kind: "shieldfrench", name: msg("French shield"), d: ART.shieldfrench.d, evenOdd: ART.shieldfrench.evenOdd, group: "crest" },
  { kind: "shieldcurved", name: msg("Curved shield"), d: ART.shieldcurved.d, evenOdd: ART.shieldcurved.evenOdd, group: "crest" },
  { kind: "cartouche", name: msg("Oval"), d: ART.cartouche.d, evenOdd: ART.cartouche.evenOdd, group: "crest" },
  { kind: "shieldborder", name: msg("Shield border"), d: ART.shieldborder.d, evenOdd: ART.shieldborder.evenOdd, group: "crest" },
  { kind: "crown", name: msg("Crown"), d: ART.crown.d, evenOdd: ART.crown.evenOdd, group: "crest" },
  { kind: "muralcrown", name: msg("Mural crown"), d: ART.muralcrown.d, evenOdd: ART.muralcrown.evenOdd, group: "crest" },
  { kind: "scroll", name: msg("Scroll"), d: ART.scroll.d, evenOdd: ART.scroll.evenOdd, group: "crest" },
  { kind: "fleur", name: msg("Fleur-de-lis"), d: ART.fleur.d, evenOdd: ART.fleur.evenOdd, group: "crest" },
  { kind: "tower", name: msg("Tower"), d: ART.tower.d, evenOdd: ART.tower.evenOdd, group: "crest" },
  { kind: "anchor", name: msg("Anchor"), d: ART.anchor.d, evenOdd: ART.anchor.evenOdd, group: "crest" },
  { kind: "sword", name: msg("Sword"), d: ART.sword.d, evenOdd: ART.sword.evenOdd, group: "crest" },
  { kind: "pattee", name: msg("Cross pattée"), d: ART.pattee.d, evenOdd: ART.pattee.evenOdd, group: "crest" },
)

/** A symbol's artwork credit (Wikimedia Commons file, author, licence), in
 *  the shape coats of arms are credited in, or null for one drawn here. */
export function symbolCredit(kind: Overlay["kind"]): (ArmsCredit & { name: string }) | null {
  const c = (ART_CREDIT as Record<string, { file: string; url: string; author: string; licence: string; licenceUrl?: string } | undefined>)[kind]
  return c ? { name: c.file.replace(/\.svg$/i, ""), commons: c.url, author: c.author, licence: c.licence, ...(c.licenceUrl ? { licenceUrl: c.licenceUrl } : {}) } : null
}
/** The credits for the symbols that show on a design, each file once, top layer first. */
export function symbolCredits(overlays: Overlay[]): (ArmsCredit & { name: string })[] {
  const seen = new Set<string>()
  return [...overlays].reverse().flatMap(o => {
    const c = o.hidden ? null : symbolCredit(o.kind)
    return c && !seen.has(c.commons) && seen.add(c.commons) ? [c] : []
  })
}
/** Licences that ask to be credited wherever the work is shared (CC BY, CC BY-SA). */
export const needsCredit = (licence: string) => /^CC BY\b/i.test(licence)

/** Symbols that span the whole flag start at full width. */
export const FULL_WIDTH_SYMBOLS = new Set<SymbolKind>(["stripe", "nordic", "saltire"])
export const symbolOf = (k: Overlay["kind"]) => SYMBOLS.find(s => s.kind === k) ?? SYMBOLS[0]

/** Symbols refitted to a new flag height `h1` (from `h0`). A shorter flag
 *  shrinks them, and the gaps between them, evenly about its centre, so a
 *  crest stays in one piece and on the flag; a taller one keeps them as they
 *  are, centred. Full-width symbols keep spanning the flag. A flag in the
 *  corner keeps its share of the flag (a quarter stays a quarter), as wide as
 *  it was and as much taller or shorter as the flag. */
export function refitOverlays(overlays: Overlay[], h0: number, h1: number): Overlay[] {
  const k = h1 / h0, u = Math.min(k, 1)
  return overlays.map(o => (o.kind === "canton" ? refitCanton(o, h0, h1)
    : FULL_WIDTH_SYMBOLS.has(o.kind as SymbolKind)
    ? { ...o, y: o.y * k }
    : { ...o, x: FLAG_W / 2 + (o.x - FLAG_W / 2) * u, y: h1 / 2 + (o.y - h0 / 2) * u, size: Math.max(4, Math.round(o.size * u)) }))
}

/** A flipped overlay's mirror, after its turn: " scale(-1 1)", or "" as drawn. */
export const overlayFlip = (o: Pick<Overlay, "fx" | "fy">) => (o.fx || o.fy ? ` scale(${o.fx ? -1 : 1} ${o.fy ? -1 : 1})` : "")

// ── Stretch ──
// Any layer can be made wider or taller than its artwork: a stretch in its
// own frame, before its turn, so a turned bar stays a bar. It's the last step
// of its transform, so it's drawn the same everywhere (the editor, exports,
// thumbnails, the Ideas wall). An outline stays as thick all the way round:
// see outlined() and traced().

/** How far a layer can be stretched or squashed either way. */
export const STRETCH_MIN = 0.2, STRETCH_MAX = 5
const n4 = (v: number) => +v.toFixed(4)
/** A stretch factor as a design keeps it: two decimals, within the limits. */
export const cleanStretch = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) ? +Math.max(STRETCH_MIN, Math.min(STRETCH_MAX, v)).toFixed(2) : 1
/** [across, down], 1 when unset. */
export const stretchOf = (o: Pick<Overlay, "sw" | "sh">): [number, number] => [o.sw ?? 1, o.sh ?? 1]
export const isStretched = (o: Pick<Overlay, "sw" | "sh">) => (o.sw ?? 1) !== 1 || (o.sh ?? 1) !== 1
/** The stretch, after the turn and flip: " scale(1.5 1)", or "" as drawn. */
export const overlayStretch = (o: Pick<Overlay, "sw" | "sh">) => (isStretched(o) ? ` scale(${n4(o.sw ?? 1)} ${n4(o.sh ?? 1)})` : "")
/** The overlay with this stretch, the factors kept tidy: 1 leaves the field off. */
export function withStretch(o: Overlay, sw: number, sh: number): Overlay {
  const { sw: _a, sh: _b, ...rest } = o
  const w = cleanStretch(sw), h = cleanStretch(sh)
  return { ...rest, ...(w !== 1 ? { sw: w } : {}), ...(h !== 1 ? { sh: h } : {}) }
}

export const overlayTransform = (o: Overlay, scaled = true) =>
  `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) rotate(${o.rot})${overlayFlip(o)}${overlayStretch(o)}${scaled ? ` scale(${(o.size / 2).toFixed(2)})` : ""}`

/** A layer's box as drawn, in flag units, stretch included (its turn aside). */
export function overlayExtent(o: Overlay): { w: number; h: number } {
  const { w, h } = overlaySize(o), [sw, sh] = stretchOf(o)
  return { w: w * sw, h: h * sh }
}

/** A point on the flag in the layer's own frame: from its centre, turned
 *  back by its turn (its flip and stretch aside). */
export function toOverlayFrame(o: Pick<Overlay, "x" | "y" | "rot">, px: number, py: number): { x: number; y: number } {
  const a = -o.rot * Math.PI / 180, dx = px - o.x, dy = py - o.y
  return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) }
}

/** Whether a point on the flag is inside a layer's box (`box`: its artwork's
 *  box in its own frame before the stretch, as the editor measures it). */
export function inOverlayBox(o: Overlay, box: { x: number; y: number; w: number; h: number }, px: number, py: number): boolean {
  const p = toOverlayFrame(o, px, py), b = stretchedBox(o, box)
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h
}

/** A box in the layer's own frame stretched with it, then mirrored with its flips. */
export function stretchedBox(o: Overlay, b: { x: number; y: number; w: number; h: number }) {
  const [sw, sh] = stretchOf(o)
  const s = { x: b.x * sw, y: b.y * sh, w: b.w * sw, h: b.h * sh }
  return { ...s, x: o.fx ? -(s.x + s.w) : s.x, y: o.fy ? -(s.y + s.h) : s.y }
}

/** A side handle dragged: the new stretch across or down. `s0` is the
 *  stretch when the drag began, `edge` where that side of the layer was then
 *  (in its own frame, from its centre, along that axis), `from` and `to`
 *  where the finger was and is (the same way). The side follows the finger,
 *  the other side mirrors it about the centre. Snaps to 1 (its own shape) and,
 *  given its unstretched length `natural`, to `full` (as wide or as tall as
 *  the flag) when close. */
export function stretchFromDrag(s0: number, edge: number, from: number, to: number, opts: { natural?: number; full?: number } = {}): number {
  if (Math.abs(edge) < 1e-6) return s0
  let s = s0 * (edge + to - from) / edge
  if (!(s > 0)) s = STRETCH_MIN
  if (Math.abs(s - 1) < 0.04) s = 1
  if (opts.natural && opts.full) {
    const f = opts.full / opts.natural
    if (Math.abs(s - f) / f < 0.02) s = f
  }
  return cleanStretch(s)
}

/** A size and stretch that make a layer `W` × `H` flag units, given its
 *  artwork's box at size 1 (`nw` × `nh`). Its size stays when the stretch
 *  that needs is within the limits; otherwise the size changes too, and the
 *  stretch is shared evenly between the two ways. */
export function fitStretch(size: number, nw: number, nh: number, W: number, H: number): { size: number; sw: number; sh: number } {
  const ok = (sz: number) => [W / (sz * nw), H / (sz * nh)].every(v => v >= STRETCH_MIN && v <= STRETCH_MAX)
  let sz = size
  if (!ok(sz)) {
    sz = Math.sqrt((W / nw) * (H / nh))
    // Still too far apart for the limits (a hairline across the flag): as near as they allow.
    sz = Math.max(W / (nw * STRETCH_MAX), H / (nh * STRETCH_MAX), Math.min(sz, W / (nw * STRETCH_MIN), H / (nh * STRETCH_MIN)))
  }
  sz = Math.max(4, Math.min(3000, Math.round(sz)))
  return { size: sz, sw: cleanStretch(W / (sz * nw)), sh: cleanStretch(H / (sz * nh)) }
}

// Path data scaled by (sx, sy), for an outline drawn after a stretch: the
// shape stretches, the line along its edge doesn't. Every command scales by
// its axis; an arc's ellipse is worked out again (its radii and turn).
const scaledPaths = new Map<string, string>()
export function scalePath(d: string, sx: number, sy: number): string {
  const key = `${sx}|${sy}|${d.length}|${d.slice(0, 64)}|${d.slice(-64)}`
  const hit = scaledPaths.get(key)
  if (hit !== undefined) return hit
  let i = 0, cmd = "", out = ""
  const n = d.length
  const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y
  const skip = () => { while (i < n && (d[i] === " " || d[i] === "," || d[i] === "\n" || d[i] === "\t" || d[i] === "\r")) i++ }
  const num = () => { skip(); NUM.lastIndex = i; const m = NUM.exec(d); if (!m) throw new Error("path"); i += m[0].length; return parseFloat(m[0]) }
  const flag = () => { skip(); const c = d[i++]; if (c !== "0" && c !== "1") throw new Error("path"); return c }
  const f = (v: number) => +v.toFixed(3)
  const xy = () => `${f(num() * sx)} ${f(num() * sy)}`
  try {
    for (;;) {
      skip()
      if (i >= n) break
      const c = d[i]
      if (/[A-Za-z]/.test(c)) { cmd = c; i++; out += c; if (c === "Z" || c === "z") continue }
      else if (!cmd || cmd === "Z" || cmd === "z") throw new Error("path")
      else out += " "
      switch (cmd.toUpperCase()) {
        case "M": case "L": case "T": out += xy(); break
        case "H": out += f(num() * sx); break
        case "V": out += f(num() * sy); break
        case "C": out += `${xy()} ${xy()} ${xy()}`; break
        case "S": case "Q": out += `${xy()} ${xy()}`; break
        case "A": {
          // The ellipse R(φ)·diag(rx, ry) after diag(sx, sy): its singular values and turn.
          const rx = num(), ry = num(), phi = num() * Math.PI / 180, large = flag(), sweep = flag()
          const a = sx * rx * Math.cos(phi), b = -sx * ry * Math.sin(phi), cc = sy * rx * Math.sin(phi), dd = sy * ry * Math.cos(phi)
          const E = (a + dd) / 2, F = (a - dd) / 2, G = (cc + b) / 2, H = (cc - b) / 2
          const Q = Math.hypot(E, H), R = Math.hypot(F, G)
          const turn = (Math.atan2(H, E) + Math.atan2(G, F)) / 2 * 180 / Math.PI
          out += `${f(Q + R)} ${f(Math.abs(Q - R))} ${f(turn)} ${large} ${sweep} ${xy()}`
          break
        }
        default: throw new Error("path")
      }
    }
  } catch { out = "" }
  scaledPaths.set(key, out)
  if (scaledPaths.size > 200) scaledPaths.delete(scaledPaths.keys().next().value!)
  return out
}

/** A clean outline (a stroke clipped inside the shape) for path `d` in unit
 *  space, drawn at `k` flag units a unit: under a stretch, the path itself is
 *  stretched and the group undoes the overlay's stretch, so the line is as
 *  thick across as down. `unitWidth`: the stroke, in units. */
function outlined(o: Overlay, uid: string, d: string, k: number, unitWidth: number, digits: number, evenOdd: boolean): string {
  const cid = `olc-${uid}`, cr = evenOdd ? ' clip-rule="evenodd"' : ""
  const [sw, sh] = stretchOf(o)
  const tail = `stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#${cid})"`
  const flat = sw === 1 && sh === 1 ? "" : scalePath(d, k * sw, k * sh)
  if (!flat) {
    return `<clipPath id="${cid}"><path d="${d}"${cr}/></clipPath>`
      + `<path d="${d}" fill="none" stroke="${o.color}" stroke-width="${+unitWidth.toFixed(digits)}" ${tail} transform="scale(${k.toFixed(2)})"/>`
  }
  return `<g transform="scale(${n4(1 / sw)} ${n4(1 / sh)})"><clipPath id="${cid}"><path d="${flat}"${cr}/></clipPath>`
    + `<path d="${flat}" fill="none" stroke="${o.color}" stroke-width="${+(unitWidth * k).toFixed(3)}" ${tail}/></g>`
}

/** The overlay flipped left to right ("x") or upside down ("y"), or back. */
export function flipOverlay(o: Overlay, axis: "x" | "y"): Overlay {
  const { fx, fy, ...rest } = o
  const nx = axis === "x" ? !fx : !!fx, ny = axis === "y" ? !fy : !!fy
  return { ...rest, ...(nx ? { fx: true } : {}), ...(ny ? { fy: true } : {}) }
}

/** A mirror image of the overlay on the other side of the flag: across the
 *  centre line, flipped, and turned the other way, so the pair is symmetric. */
export function mirrorOverlay(o: Overlay): Overlay {
  const { fx, locked: _locked, ...rest } = o // a new layer: unlocked, so it can be moved
  return { ...rest, id: newId(), x: FLAG_W - o.x, rot: (360 - o.rot) % 360, ...(fx ? {} : { fx: true }) }
}

/** An overlay in its own frame (centred on 0,0, before its move and turn).
 *  `uid` names its clip and filter: the editor, Layers previews and exports
 *  each draw it with their own. */
export function overlayBody(o: Overlay, uid = o.id): string {
  if (o.kind === "pattern") return patternBody(o, uid)
  if (o.kind === "piece") return pieceInner(o, uid)
  if (o.kind === "canton") return cantonInner(o)
  if (o.kind === "emblem") return emblemInner(o, uid)
  if (o.kind === "image") return imageInner(o, uid)
  if (o.kind === "arms") return armsInner(o, uid)
  return symbolBody(o, uid)
}

/** An overlay placed on the flag, or nothing when it's hidden. */
export function overlayMarkup(o: Overlay, uid = o.id): string {
  if (o.hidden) return ""
  const body = overlayBody(o, uid)
  return body ? `<g transform="${overlayTransform(o, false)}">${body}</g>` : ""
}

// ── Outlines ───────────────────────────────────────────────────────────────
// "Outline" turns a symbol, emblem, coat of arms or picture into its outline,
// drawn inside its own edge so it keeps its size, `outline`% of its size thick.
// A symbol made of one contour (a square, a star, a shield, a ring with its
// hole) is a vector stroke clipped to the shape itself, crisp at any size.
// Anything else (overlapping pieces, artwork, pictures) is traced from its
// silhouette: the shape eroded by the thickness (a blur and a threshold, so
// the edge is as even on a diagonal as on a straight side) is cut out of it.

export const outlineWidth = (o: Overlay) => Math.max(0.5, ((o.outline ?? 0) / 100) * o.size)

/** Whether a symbol's outline is a plain stroke: one contour, or holes cut by even-odd. */
const strokesClean = (s: { d: string; evenOdd?: boolean }) => !!s.evenOdd || (s.d.match(/[Mm]/g) ?? []).length <= 1

const ERODE_K = 1.2, ERODE_AT = 0.885 // Φ(1.2): where a blurred straight edge has moved in 1.2σ
function outlineFilter(fid: string, w: number, h: number, t: number, color: string): string {
  const sd = t / ERODE_K
  // The steeper the threshold, the crisper the inner edge (about half a flag unit wide).
  const slope = Math.max(8, 10 * sd), pad = Math.max(w, h) * 0.04 + 2
  const cut = color
    ? `<feComposite in="SourceAlpha" in2="core" operator="out" result="ring"/><feFlood flood-color="${color}"/><feComposite in2="ring" operator="in"/>`
    : `<feComposite in="SourceGraphic" in2="core" operator="out"/>`
  return `<filter id="${fid}" filterUnits="userSpaceOnUse" x="${n2(-w / 2 - pad)}" y="${n2(-h / 2 - pad)}" width="${n2(w + 2 * pad)}" height="${n2(h + 2 * pad)}" color-interpolation-filters="sRGB">`
    + `<feGaussianBlur in="SourceAlpha" stdDeviation="${n2(sd)}" result="b"/>`
    + `<feComponentTransfer in="b" result="core"><feFuncA type="linear" slope="${n2(slope)}" intercept="${n2(0.5 - slope * ERODE_AT)}"/></feComponentTransfer>`
    + `${cut}</filter>`
}
/** Artwork as its traced outline, in the overlay's colour or (with none) its own colours. */
// Under a stretch, the tracing happens in the layer's unstretched frame (the
// group undoes the stretch, the artwork inside takes it again), so the blur
// that finds the edge is round, and the outline as thick across as down.
function traced(o: Overlay, uid: string, w: number, h: number, body: string): string {
  const [sw, sh] = stretchOf(o)
  if (sw === 1 && sh === 1) return `${outlineFilter(`ol-${uid}`, w, h, outlineWidth(o), o.color)}<g filter="url(#ol-${uid})">${body}</g>`
  return `<g transform="scale(${n4(1 / sw)} ${n4(1 / sh)})">${outlineFilter(`ol-${uid}`, w * sw, h * sh, outlineWidth(o), o.color)}`
    + `<g filter="url(#ol-${uid})"><g transform="scale(${n4(sw)} ${n4(sh)})">${body}</g></g></g>`
}

function symbolBody(o: Overlay, uid: string): string {
  const s = symbolOf(o.kind), k = (o.size / 2).toFixed(2), eo = s.evenOdd ? ' fill-rule="evenodd"' : ""
  if (!o.outline) return `<path d="${s.d}" fill="${o.color}"${eo} transform="scale(${k})"/>`
  // Twice the thickness, centred on the edge, clipped to the inside. In the
  // symbol's own units, so it scales with the symbol.
  if (strokesClean(s)) return outlined(o, uid, s.d, o.size / 2, o.outline * 4 / 100, 4, !!s.evenOdd)
  const span = o.size * 1.25
  return traced(o, uid, span, span, `<path d="${s.d}" fill="${o.color || "#000"}"${eo} transform="scale(${k})"/>`)
}

/** A star pattern overlay's shape: one path in the symbol box, and the box its stars fill. */
export const patternOf = (o: Pick<Overlay, "pattern">): PatternShape => patternShape(cleanPattern(o.pattern))

// A star pattern is one path of stars that never touch, so its outline is the
// same clipped stroke as a single star's, as thick as the biggest star asks.
function patternBody(o: Overlay, uid: string): string {
  const s = patternOf(o), k = (o.size / 2).toFixed(2)
  if (!o.outline) return `<path d="${s.d}" fill="${o.color}" transform="scale(${k})"/>`
  return outlined(o, uid, s.d, o.size / 2, o.outline * 4 / 100 * s.r, 5, false)
}

// ── Emblems ────────────────────────────────────────────────────────────────
// Cut from our own flag files by scripts/flags/emblems.mjs. Each one sits in a
// nested <svg> sized to the overlay; a tinted emblem is drawn as a one-colour
// silhouette with an SVG filter.

const emblemCache = new Map<string, Promise<string>>()
const emblemText = new Map<string, string>()

export function loadEmblem(code: string): Promise<string> {
  let p = emblemCache.get(code)
  if (p) return p
  const c = code.toLowerCase().replace(/[^a-z-]/g, "")
  p = fetch(`/emblems/${c}.svg`).then(r => {
    if (!r.ok) throw new Error(String(r.status))
    return r.text()
  }).then(t => { emblemText.set(code, t); return t })
  p.catch(() => emblemCache.delete(code))
  emblemCache.set(code, p)
  return p
}

/** Load every emblem, coat of arms, lifted-out piece's flag and flag in the
 *  corner a design uses, so it can be composed synchronously. One that fails to load is left out,
 *  never an error. `onPicture`: a slow coat of arms' stand-in picture arrived
 *  (see loadArmsArt). */
export const ensureEmblems = (d: Pick<Design, "overlays">, onPicture?: () => void) =>
  Promise.all([
    ...d.overlays.filter(o => o.kind === "emblem" && o.emblem).map(o => loadEmblem(o.emblem!).catch(() => "")),
    ...[...new Set(d.overlays.flatMap(o => (o.kind === "piece" && o.piece ? [o.piece.from] : o.kind === "canton" && o.canton ? [o.canton.from] : [])))].map(b => loadBase({ base: b }).catch(() => "")),
    ...[...new Set(d.overlays.filter(o => o.kind === "arms" && o.arms).map(o => armsCode(o.arms!)))].map(c => loadArmsArt(c, onPicture).catch(() => null)),
  ])

const emblemBox = (text: string) => {
  const m = text.match(/viewBox="([^"]+)"/)
  const vb = m ? m[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 1, 1]
  return { vb, ratio: vb[2] > 0 && vb[3] > 0 ? vb[2] / vb[3] : 1 }
}

/** One emblem on its own as a transparent PNG, `width` pixels across its longer side. */
export async function emblemPng(code: string, width: number): Promise<{ blob: Blob }> {
  const text = await loadEmblem(code)
  const { ratio } = emblemBox(text)
  const w = ratio >= 1 ? width : Math.round(width * ratio)
  const h = Math.round(w / ratio)
  const svg = text.replace(/<svg([^>]*)>/, (_m, attrs: string) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, "")} width="${w}" height="${h}">`)
  return { blob: await svgToPng(svg, w, h, w) }
}

/** Width and height of an emblem overlay in flag units (size is its longer side). */
export function emblemSize(o: Overlay): { w: number; h: number } {
  const t = o.emblem ? emblemText.get(o.emblem) : undefined
  const r = t ? emblemBox(t).ratio : 1
  return r >= 1 ? { w: o.size, h: o.size / r } : { w: o.size * r, h: o.size }
}

/** The emblem's own SVG, positioned around 0,0: tinted if the overlay has a
 *  colour, traced if it's an outline. */
export function emblemInner(o: Overlay, uid = o.id): string {
  const t = o.emblem ? emblemText.get(o.emblem) : undefined
  if (!t) return ""
  const { w, h } = emblemSize(o)
  const body = t.replace(/^[\s\S]*?<svg/, "<svg").replace(/<svg([^>]*)>/, (_m, attrs: string) => {
    const kept = attrs.replace(/\s(width|height|x|y|preserveAspectRatio)="[^"]*"/g, "")
    return `<svg${kept} x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}">`
  })
  return o.outline ? traced(o, uid, w, h, body) : tinted(o, body, uid)
}

// A one-colour silhouette of any artwork, for emblems and uploaded pictures.
const tinted = (o: Overlay, body: string, uid = o.id) => {
  if (!o.color) return body
  const fid = `tint-${uid}`
  return `<filter id="${fid}" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="${o.color}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${fid})">${body}</g>`
}

// ── Uploaded pictures ──────────────────────────────────────────────────────

/** Width and height of any overlay's artwork in flag units. */
export function overlaySize(o: Overlay): { w: number; h: number } {
  if (o.kind === "emblem") return emblemSize(o)
  if (o.kind === "piece" && o.piece) { const k = o.size / o.piece.s; return { w: o.piece.w * k, h: o.piece.h * k } }
  if (o.kind === "pattern") { const b = patternOf(o).box; return { w: b.w * o.size / 2, h: b.h * o.size / 2 } }
  if (o.kind === "image" || o.kind === "arms" || o.kind === "canton") {
    // A coat of arms goes by its drawing once loaded (the SVG, else the
    // picture); until then, by the ratio it was added with.
    const c = o.kind === "arms" && o.arms ? armsCode(o.arms) : ""
    const loaded = c ? armsSvg.get(c)?.ratio ?? armsArt.get(c)?.ratio : undefined
    const r = loaded ?? (o.ratio && o.ratio > 0 ? o.ratio : 1)
    return r >= 1 ? { w: o.size, h: o.size / r } : { w: o.size * r, h: o.size }
  }
  return { w: o.size, h: o.size }
}

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** A raster picture (a data URL) centred on 0,0 at the overlay's size. Its
 *  outline is traced from its transparency, so a picture with a see-through
 *  background is outlined along its edge, and an opaque photo along its frame. */
const picture = (o: Overlay, uri: string, uid: string) => {
  const { w, h } = overlaySize(o)
  const img = `<image href="${escAttr(uri)}" x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>`
  return o.outline ? traced(o, uid, w, h, img) : tinted(o, img, uid)
}

export function imageInner(o: Overlay, uid = o.id): string {
  if (!o.src || !/^data:image\/(png|jpeg|webp|gif);base64,/.test(o.src)) return ""
  return picture(o, o.src, uid)
}

/** Shrink an uploaded picture to at most `max` pixels and turn it into a
 *  data URL, so it fits in the device's storage alongside the design. */
export async function prepareUpload(file: File, max = 640): Promise<{ src: string; ratio: number }> {
  if (!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)) throw new Error("type")
  if (file.size > 20 * 1024 * 1024) throw new Error("size")
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error("load"))
      i.src = url
    })
    const w0 = img.naturalWidth || 512, h0 = img.naturalHeight || 512
    const encode = (limit: number) => {
      const k = Math.min(1, limit / Math.max(w0, h0))
      const c = document.createElement("canvas")
      c.width = Math.max(1, Math.round(w0 * k))
      c.height = Math.max(1, Math.round(h0 * k))
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height)
      const png = c.toDataURL("image/png")
      if (png.length < 450_000) return png
      const webp = c.toDataURL("image/webp", 0.85)
      return webp.startsWith("data:image/webp") && webp.length < png.length ? webp : png
    }
    let src = encode(max)
    if (src.length > 700_000) src = encode(Math.round(max * 0.6))
    return { src, ratio: w0 / h0 }
  } finally { URL.revokeObjectURL(url) }
}

// ── Coats of arms ──────────────────────────────────────────────────────────
// Each country's current coat of arms, self-hosted from Wikimedia Commons
// (src/data/coatsOfArms.ts holds the names and credits; it loads only when
// the studio needs them). A design stores just the country code, so share
// links stay short.
//
// It's drawn from its editable SVG (public/arms-svg/<code>.svg, split into
// named parts by scripts/arms/parts.mjs), inline: crisp at any size, in the
// editor, a 4K PNG and the nation card alike. The layer's edits (parts
// hidden or recoloured) are applied to the file's own text every time it's
// drawn, never to markup read back from the page. The PNG stands in while a
// slow SVG loads, or when it fails; it's kept as a data URL, because an
// exported PNG, a My flags thumbnail and the nation card are SVGs drawn as
// images, which can't fetch files of their own.

/** A country code as a design stores it: two lower-case letters ("fr"). */
export const ARMS_CODE = /^[a-z]{2}$/
export const armsCode = (code: string) => code.toLowerCase().replace(/[^a-z]/g, "").slice(0, 2)
/** The PNG behind a coat of arms. A root path, so scripts/test-site.mjs rebases it under /Global/. */
export const armsUrl = (code: string) => `/arms/${armsCode(code)}.png`
/** The editable SVG behind a coat of arms (also rebased by scripts/test-site.mjs). */
export const armsSvgUrl = (code: string) => `/arms-svg/${armsCode(code)}.svg`

interface ArmsArt { uri: string; ratio: number }
const armsCache = new Map<string, Promise<ArmsArt>>()
const armsArt = new Map<string, ArmsArt>()

const blobUri = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result))
  r.onerror = () => reject(r.error ?? new Error("read"))
  r.readAsDataURL(blob)
})

export function loadArms(code: string): Promise<ArmsArt> {
  const c = armsCode(code)
  let p = armsCache.get(c)
  if (p) return p
  p = (ARMS_CODE.test(c) ? fetch(armsUrl(c)) : Promise.reject(new Error("code")))
    .then(r => {
      if (!r.ok) throw new Error(String(r.status))
      return r.blob()
    })
    .then(async blob => {
      // A missing file can come back as the app's own page: only a picture will do.
      if (!blob.type.startsWith("image/")) throw new Error("not an image")
      const uri = await blobUri(blob)
      const img = new Image()
      await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("decode")); img.src = uri })
      const art = { uri, ratio: img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1 }
      armsArt.set(c, art)
      return art
    })
  p.catch(() => armsCache.delete(c))
  armsCache.set(c, p)
  return p
}

// The editable SVG, once fetched: its text exactly as the file has it, its
// viewBox, its part ids (paint order) and each part's main colour.
interface ArmsSvg { text: string; vb: [number, number, number, number]; ratio: number; ids: string[]; known: Set<string>; main: Map<string, string> }
const svgCache = new Map<string, Promise<string>>()
const armsSvg = new Map<string, ArmsSvg>()
const svgFailed = new Set<string>()

/** Take an editable coat of arms' SVG text (fetched, or read from disk in
 *  tests). False, and nothing kept, unless it's one of the parts files. */
export function primeArmsSvg(code: string, text: string): boolean {
  const c = armsCode(code)
  if (!ARMS_CODE.test(c) || !text.startsWith("<svg") || !text.includes('\n<g data-part="')) return false
  const vb = text.slice(0, text.indexOf(">")).match(/\sviewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number)
  if (!vb || vb.length !== 4 || !vb.every(Number.isFinite) || vb[2] <= 0 || vb[3] <= 0) return false
  const ids = partIds(text)
  const main = new Map([...text.matchAll(/\n<g data-part="([^"]+)" data-main="(#[0-9a-f]{6})"/g)].map(m => [m[1], m[2]] as [string, string]).reverse())
  armsSvg.set(c, { text, vb: vb as ArmsSvg["vb"], ratio: vb[2] / vb[3], ids, known: new Set(ids), main })
  svgFailed.delete(c)
  return true
}

/** The editable SVG's text, fetched once per country. */
export function loadArmsSvg(code: string): Promise<string> {
  const c = armsCode(code)
  const have = armsSvg.get(c)
  if (have) return Promise.resolve(have.text)
  let p = svgCache.get(c)
  if (p) return p
  svgFailed.delete(c)
  p = (ARMS_CODE.test(c) ? fetch(armsSvgUrl(c)) : Promise.reject(new Error("code")))
    .then(r => {
      if (!r.ok) throw new Error(String(r.status))
      return r.text()
    })
    // A missing file can come back as the app's own page: only a parts file will do.
    .then(t => { if (!primeArmsSvg(c, t)) throw new Error("not an editable coat of arms"); return t })
  p.catch(() => { svgCache.delete(c); svgFailed.add(c) })
  svgCache.set(c, p)
  return p
}

/** How long a coat of arms' SVG may take before its PNG is fetched to stand in. */
const STAND_IN_AFTER = 400

/** Load a coat of arms to draw: its SVG, and its PNG only when the SVG is
 *  slow (a big file on a phone) or fails, so there's something to see
 *  meanwhile. `onPicture` hears when that stand-in arrives before the SVG.
 *  Resolves once the SVG, or failing that the PNG, has loaded. */
export function loadArmsArt(code: string, onPicture?: () => void): Promise<void> {
  const c = armsCode(code)
  if (armsSvg.has(c)) return Promise.resolve()
  const t = setTimeout(() => { loadArms(c).then(() => { if (!armsSvg.has(c)) onPicture?.() }, () => {}) }, STAND_IN_AFTER)
  return loadArmsSvg(c).then(() => clearTimeout(t), () => { clearTimeout(t); return loadArms(c).then(() => {}) })
}

/** Whether a coat of arms can be drawn: its SVG, or the PNG standing in. */
export const armsReady = (code: string) => armsSvg.has(armsCode(code)) || armsArt.has(armsCode(code))
/** Where its editable SVG is at: drawn, still coming, or failed (the PNG stands in). */
export const armsSvgState = (code: string): "ready" | "loading" | "failed" =>
  armsSvg.has(armsCode(code)) ? "ready" : svgFailed.has(armsCode(code)) ? "failed" : "loading"

/** A coat of arms is drawn this many flag units across its longer side and
 *  scaled to the layer's size, so resizing it never rebuilds its markup. */
export const ARMS_UNIT = 1000

/** The coat of arms in its own frame at ARMS_UNIT across, with its edits,
 *  colour and outline: the editor scales it (resizing a big one rebuilds
 *  nothing). The PNG while the SVG is missing; "" until either loads. */
export function armsUnitInner(o: Overlay, uid = o.id): string {
  const c = o.arms ? armsCode(o.arms) : ""
  const u = { ...o, size: ARMS_UNIT }
  if (armsSvg.has(c)) return vectorArms(u, c, uid)
  const art = armsArt.get(c)
  return art ? picture(u, art.uri, uid) : ""
}

/** The coat of arms, positioned around 0,0 at the layer's size (and tinted or
 *  outlined), or "" until it loads. */
export function armsInner(o: Overlay, uid = o.id): string {
  const inner = armsUnitInner(o, uid)
  return inner ? `<g transform="scale(${+(o.size / ARMS_UNIT).toFixed(5)})">${inner}</g>` : ""
}

// The last few edited texts, so the editor, Layers and an export share the work.
const edited = new Map<string, string>()
const editsKey = (e: ArmsEdits | undefined) => (e ? JSON.stringify(e) : "")
function editedArms(c: string, e: ArmsEdits | undefined): string {
  const svg = armsSvg.get(c)
  if (!svg) return ""
  if (!e || (!e.hidden?.length && !e.recolor)) return svg.text
  const key = `${c}|${editsKey(e)}`
  let t = edited.get(key)
  if (t === undefined) {
    t = applyPartEdits(svg.text, e)
    edited.set(key, t)
    if (edited.size > 6) edited.delete(edited.keys().next().value!)
  }
  return t
}

/** The edited SVG as a nested <svg> filling the overlay's box. Its ids are
 *  prefixed with `uid`, so two copies (a coat of arms twice, edited
 *  differently) never point at each other's gradients. */
function vectorArmsBody(o: Overlay, c: string, uid: string): string {
  const { w, h } = overlaySize(o)
  const pre = `a${uid}-`
  return editedArms(c, o.edits)
    .replace(/^<svg([^>]*)>/, (_m, attrs: string) =>
      `<svg${attrs.replace(/\s(width|height|x|y|preserveAspectRatio)="[^"]*"/g, "")} x="${n2(-w / 2)}" y="${n2(-h / 2)}" width="${n2(w)}" height="${n2(h)}">`)
    .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
    .replace(/\shref="#([^"]+)"/g, ` href="#${pre}$1"`)
}
function vectorArms(o: Overlay, c: string, uid: string): string {
  const { w, h } = overlaySize(o), body = vectorArmsBody(o, c, uid)
  return o.outline ? traced(o, uid, w, h, body) : tinted(o, body, uid)
}

/** An outlined coat of arms on the editor's flag, in the parts traced() puts
 *  together, so a stretch only redraws the small parts: `filter` (its
 *  definition, sized to the stretch) and `body` (the drawing, at ARMS_UNIT,
 *  the same at any stretch). The editor lays them out as traced() does:
 *  unstretched around the filter, stretched again inside it. Null when it
 *  isn't outlined or hasn't loaded. */
export function armsTracedParts(o: Overlay, uid = o.id): { filter: string; fid: string; body: () => string } | null {
  const c = o.arms ? armsCode(o.arms) : ""
  const art = armsArt.get(c)
  if (!o.outline || !(armsSvg.has(c) || art)) return null
  const u = { ...o, size: ARMS_UNIT }
  const { w, h } = overlaySize(u), [sw, sh] = stretchOf(o)
  // The drawing only when it's asked for: it's the slow part.
  const body = () => (armsSvg.has(c) ? vectorArmsBody(u, c, uid)
    : `<image href="${escAttr(art!.uri)}" x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>`)
  return { filter: outlineFilter(`ol-${uid}`, w * sw, h * sh, outlineWidth(u), o.color), fid: `ol-${uid}`, body }
}

// Small previews (Layers) show the edited SVG as one picture, not a second
// copy of its every shape. Object URLs, the last few kept and the rest let go.
const previewUrls = new Map<string, { url: string; bytes: number }>()
let previewBytes = 0
function previewUrl(key: string, make: () => string): string {
  const hit = previewUrls.get(key)
  if (hit) { previewUrls.delete(key); previewUrls.set(key, hit); return hit.url }
  const text = make()
  const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }))
  previewUrls.set(key, { url, bytes: text.length })
  previewBytes += text.length
  while (previewUrls.size > 1 && (previewUrls.size > 120 || previewBytes > 24e6)) {
    const [k, v] = previewUrls.entries().next().value!
    previewUrls.delete(k)
    previewBytes -= v.bytes
    URL.revokeObjectURL(v.url)
  }
  return url
}

/** The coat of arms as a small preview's picture (the edited SVG as an image,
 *  tinted or outlined like the layer), at the layer's size. */
export function armsPreviewInner(o: Overlay, uid: string): string {
  const c = o.arms ? armsCode(o.arms) : ""
  if (!armsSvg.has(c)) return armsInner(o, uid)
  return picture(o, previewUrl(`${c}|${editsKey(o.edits)}`, () => editedArms(c, o.edits)), uid)
}

/** One part on its own, cropped, in its colours now (hidden or not), as an image URL. */
export function armsPartPreviewUrl(o: Overlay, partId: string): string | null {
  const c = o.arms ? armsCode(o.arms) : ""
  if (!armsSvg.get(c)?.known.has(partId)) return null
  const recolor = o.edits?.recolor
  return previewUrl(`${c}|${partId}|${recolor ? JSON.stringify(recolor) : ""}`,
    () => partPreview(editedArms(c, recolor ? { recolor } : undefined), partId) ?? "")
}

/** A coat of arms' part ids, top first (Layers lists it that way), once its SVG has loaded. */
export const armsPartIds = (code: string): string[] | null => {
  const svg = armsSvg.get(armsCode(code))
  return svg ? [...svg.ids].reverse() : null
}

/** Where a part sits in the layer's own frame (centred on 0,0, before its
 *  move and turn), from its box in the file: for the dashed box on the flag. */
export function armsPartRect(o: Overlay, partId: string): { x: number; y: number; w: number; h: number } | null {
  const svg = o.arms ? armsSvg.get(armsCode(o.arms)) : undefined
  const b = svg ? partBox(svg.text, partId) : null
  if (!svg || !b) return null
  const { w, h } = overlaySize(o)
  const [vx, vy, vw, vh] = svg.vb
  // As the nested <svg> fits its viewBox (xMidYMid meet).
  const s = Math.min(w / vw, h / vh), ox = -w / 2 + (w - vw * s) / 2, oy = -h / 2 + (h - vh * s) / 2
  return { x: ox + (b[0] - vx) * s, y: oy + (b[1] - vy) * s, w: b[2] * s, h: b[3] * s }
}

// ── Editing a coat of arms' parts ──

/** Part ids look like "cows", "top-left-quarter" or "part-3". */
const PART_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** The parts a country's coat of arms has, from its SVG or the parts data,
 *  whichever has loaded; undefined while neither has. */
function knownParts(code: string): Set<string> | undefined {
  const c = armsCode(code)
  const svg = armsSvg.get(c)
  if (svg) return svg.known
  const data = partsData?.get(c)
  return data ? new Set(data.parts.map(p => p.id)) : undefined
}

/** Edits as a design may keep them: part ids that look like ids (and are the
 *  country's, once its parts are known), colours as "#rrggbb", no-op colour
 *  changes and anything else dropped. Undefined when nothing is left. */
export function cleanArmsEdits(raw: unknown, code: string): ArmsEdits | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const r = raw as { hidden?: unknown; recolor?: unknown }
  const known = knownParts(code)
  const okId = (id: unknown): id is string => typeof id === "string" && id.length <= 48 && PART_ID.test(id) && (!known || known.has(id))
  const hidden = Array.isArray(r.hidden) ? [...new Set(r.hidden.filter(okId))].slice(0, 40) : []
  const recolor: Record<string, string | Record<string, string>> = {}
  if (r.recolor && typeof r.recolor === "object" && !Array.isArray(r.recolor)) {
    for (const [k, v] of Object.entries(r.recolor).slice(0, 80)) {
      if (k === "*" && v && typeof v === "object" && !Array.isArray(v)) {
        const all: Record<string, string> = {}
        for (const [f, t] of Object.entries(v).slice(0, 200)) {
          const from = normalizeColour(f), to = typeof t === "string" ? normalizeColour(t) : null
          if (from && to && from !== to) all[from] = to
        }
        if (Object.keys(all).length) recolor["*"] = all
      } else if (okId(k) && typeof v === "string") {
        const to = normalizeColour(v)
        if (to) recolor[k] = to
      }
    }
  }
  const out: ArmsEdits = {}
  if (hidden.length) out.hidden = hidden
  if (Object.keys(recolor).length) out.recolor = recolor
  return out.hidden || out.recolor ? out : undefined
}

/** The overlay with these edits (cleaned), or without any. */
export function withArmsEdits(o: Overlay, edits: ArmsEdits | undefined): Overlay {
  const e = cleanArmsEdits(edits, o.arms ?? "")
  if (e) return { ...o, edits: e }
  const { edits: _gone, ...rest } = o
  return rest
}

/** Every coat of arms in a design with only the parts its country has: a
 *  shared link is checked again once the parts are known. Same object when
 *  nothing changes. */
export function pruneArmsEdits<D extends Pick<Design, "overlays">>(d: D): D {
  let changed = false
  const overlays = d.overlays.map(o => {
    if (o.kind !== "arms" || !o.edits) return o
    const next = withArmsEdits(o, o.edits)
    if (editsKey(next.edits) === editsKey(o.edits)) return o
    changed = true
    return next
  })
  return changed ? { ...d, overlays } : d
}

const allMap = (o: Overlay): Record<string, string> => {
  const a = o.edits?.recolor?.["*"]
  return a && typeof a === "object" ? a : {}
}

/** Hide (or show again) one part. */
export function armsHidePart(o: Overlay, partId: string, hide: boolean): Overlay {
  const hidden = (o.edits?.hidden ?? []).filter(id => id !== partId)
  return withArmsEdits(o, { ...o.edits, hidden: hide ? [...hidden, partId] : hidden })
}

/** A part's main colour now: its own colour, or the file's as recoloured everywhere. */
export function armsPartColour(o: Overlay, partId: string): string | null {
  const svg = o.arms ? armsSvg.get(armsCode(o.arms)) : undefined
  const main = svg?.main.get(partId)
  if (!main) return null
  const own = o.edits?.recolor?.[partId]
  return typeof own === "string" ? own : allMap(o)[main] ?? main
}

/** Set a part's main colour, or (null) give it back its own. */
export function armsSetPartColour(o: Overlay, partId: string, hex: string | null): Overlay {
  const { [partId]: _old, ...recolor } = o.edits?.recolor ?? {}
  const to = hex ? normalizeColour(hex) : null
  return withArmsEdits(o, { ...o.edits, recolor: to ? { ...recolor, [partId]: to } : recolor })
}

/** A colour a coat of arms shows now, and what makes it: the file's own
 *  colours recoloured to it everywhere (`from`), and parts whose main colour
 *  was set to it (`own`). Changing it changes all of them. */
export interface ArmsColour { hex: string; from: string[]; own: string[] }

/** The colours a coat of arms shows now (edits applied, hidden parts left
 *  out), most used first. Null until its SVG loads. */
export function armsColourList(o: Overlay): ArmsColour[] | null {
  const c = o.arms ? armsCode(o.arms) : ""
  if (!armsSvg.has(c)) return null
  const all = allMap(o), recolor = o.edits?.recolor ?? {}
  // The file's own colours in the parts that show.
  const base = armsColours(editedArms(c, o.edits?.hidden?.length ? { hidden: o.edits.hidden } : undefined))
  return armsColours(editedArms(c, o.edits)).map(hex => ({
    hex,
    from: base.filter(x => (all[x] ?? x) === hex),
    own: Object.keys(recolor).filter(k => k !== "*" && recolor[k] === hex),
  }))
}

/** Change one colour everywhere in the coat of arms ("all red to blue"). */
export function armsRecolourAll(o: Overlay, colour: Pick<ArmsColour, "from" | "own">, hex: string): Overlay {
  const to = normalizeColour(hex)
  if (!to) return o
  const all = { ...allMap(o) }
  for (const c of colour.from) { if (c === to) delete all[c]; else all[c] = to }
  const recolor: Record<string, string | Record<string, string>> = { ...o.edits?.recolor, "*": all }
  for (const p of colour.own) recolor[p] = to
  return withArmsEdits(o, { ...o.edits, recolor })
}

/** Back to the coat of arms' own colours; hidden parts stay hidden. */
export const armsResetColours = (o: Overlay): Overlay => withArmsEdits(o, { hidden: o.edits?.hidden })

// The parts' names (src/data/armsParts.ts, 240 KB) load only when Layers
// lists a coat of arms' parts.
let partsData: Map<string, ArmsParts> | null = null
let partsLoading: Promise<Map<string, ArmsParts>> | null = null
export function loadArmsParts(): Promise<Map<string, ArmsParts>> {
  if (!partsLoading) {
    partsLoading = import("../data/armsParts").then(m => (partsData = new Map(m.ARMS_PARTS.map(e => [armsCode(e.code), e]))))
    partsLoading.catch(() => { partsLoading = null }) // try again next time
  }
  return partsLoading
}
/** A part's name ("Cows"), once the names have loaded; else one made from its id. */
export function armsPartName(code: string, partId: string): string {
  const n = partsData?.get(armsCode(code))?.parts.find(p => p.id === partId)?.name
  return n ?? (partId.charAt(0).toUpperCase() + partId.slice(1).replace(/-/g, " "))
}
export const armsPartsLoaded = () => !!partsData

/** One coat of arms in Flag Studio's library. */
export interface ArmsEntry extends ArmsCredit {
  code: string     // "fr", as a design stores it
  country: string  // "France": the library is listed and searched by this
  name: string     // "Coat of arms of France"
  thumb: string
  ratio: number
  light?: boolean  // mostly white or pale: shown on a darker tile
}

const byName = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" })

/** Every country's current coat of arms, A–Z by the country's name. */
export function armsLibrary(arms: CountryArms[], countries: { code: string; name: string }[]): ArmsEntry[] {
  const names = new Map(countries.map(f => [f.code.toUpperCase(), f.name]))
  return arms.map(a => ({
    code: armsCode(a.code), country: names.get(a.code.toUpperCase()) ?? a.name, name: a.name, thumb: a.thumb, ratio: a.ratio,
    ...(a.light ? { light: true } : {}),
    commons: a.commons, author: a.author, licence: a.licence, ...(a.licenceUrl ? { licenceUrl: a.licenceUrl } : {}),
  })).sort((a, b) => byName(a.country, b.country))
}

/** The flag emblems, A–Z by country name (the data is in code order). */
export const emblemLibrary = (emblems: Emblem[]): Emblem[] => [...emblems].sort((a, b) => byName(a.name, b.name))

/** The credit for the coats of arms a design uses, for the nation card:
 *  "From Wikimedia Commons: Great Seal of France by Jacques-Jean Barre (CC BY 3.0)". */
export function armsCreditLine(credits: (ArmsCredit & { name: string })[]): string {
  const seen = new Set<string>()
  const parts = credits.filter(c => !seen.has(c.commons) && seen.add(c.commons))
    .map(c => `${c.name}${c.author ? ` by ${c.author}` : ""} (${c.licence})`)
  return parts.length ? `From Wikimedia Commons: ${parts.join("; ")}` : ""
}

// ── Colours ────────────────────────────────────────────────────────────────

// A palette of real flag colours: the reds, blues, greens and golds that
// national flags actually use, plus white and black.
export const FLAG_PALETTE = [
  "#C8102E", "#E4002B", "#9E1B32", "#F77F00", "#FCD116", "#FFC72C",
  "#007A3D", "#009639", "#00A3E0", "#75AADB", "#0072CE", "#0B3D91",
  "#002868", "#7A1F3D", "#5B2C83", "#8B5A2B", "#FFFFFF", "#000000",
]

/** Normalise any CSS colour the browser reports (rgb(), #abc…) to #rrggbb, or null for none/gradients. */
export function toHex(c: string | null | undefined): string | null {
  if (!c) return null
  c = c.trim().toLowerCase()
  if (!c || c === "none" || c === "transparent" || c.startsWith("url")) return null
  const m = c.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)$/)
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return null
    return "#" + [m[1], m[2], m[3]].map(n => Number(n).toString(16).padStart(2, "0")).join("")
  }
  if (/^#[0-9a-f]{6}$/.test(c)) return c
  if (/^#[0-9a-f]{3}$/.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join("")
  return null
}

// ── Seeing colours the way people do ───────────────────────────────────────
// OKLab: a colour space where equal distances look equally different, so
// "too close to tell apart" is one threshold for reds, blues and greys alike.

type Lab = [number, number, number]
const toLinear = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const fromLinear = (c: number) => Math.round(255 * Math.max(0, Math.min(1, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)))

/** A #rrggbb colour in OKLab: [lightness 0–1, green–red, blue–yellow]. */
export function oklab(hex: string): Lab {
  const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) || 0))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
/** An OKLab colour back to #rrggbb (clipped to what a screen shows). */
export function oklabHex([L, a, b]: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
  return "#" + rgb.map(c => fromLinear(c).toString(16).padStart(2, "0")).join("")
}
const labCache = new Map<string, Lab>()
const lab = (hex: string) => {
  const k = hex.toLowerCase()
  let v = labCache.get(k)
  if (!v) { if (labCache.size > 2000) labCache.clear(); labCache.set(k, v = oklab(k)) }
  return v
}
/** How different two colours look (OKLab distance): under 0.12 reads as "the same colour". */
export const deltaE = (a: string, b: string) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }

/** A colour's family by hue: r(ed), o(range and brown), y(ellow), g(reen),
 *  b(lue), p(urple), w(hite), k (black) or n (grey). Two picks from one
 *  family (crimson and scarlet) read as the same colour on a flag. */
export function hueFamily(hex: string): string {
  const [L, a, b] = lab(hex)
  if (Math.hypot(a, b) < 0.035) return L > 0.75 ? "w" : L < 0.3 ? "k" : "n"
  const h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360
  return h < 40 || h >= 345 ? "r" : h < 75 ? "o" : h < 115 ? "y" : h < 200 ? "g" : h < 285 ? "b" : "p"
}

/** White, yellow and gold: the heraldic "metals". Two of them touching wash out. */
const isLight = (hex: string) => lab(hex)[0] >= 0.8
const MIN_APART = 0.12, TOUCH_APART = 0.22

/** How badly two colours that touch on the flag clash: metal on metal, too
 *  alike, two deep colours (navy on black), or two colours close in hue and
 *  tone (navy on green), which blur together from afar. Red on green is fine. */
function touchPenalty(a: string, b: string): number {
  if (isLight(a) && isLight(b)) return 6
  const d = deltaE(a, b)
  if (d < TOUCH_APART) return 3
  if (isLight(a) || isLight(b)) return 0 // metal on colour: the classic
  if (lab(a)[0] < 0.48 && lab(b)[0] < 0.48) return 2 // navy on black, or on a dark red
  return d < 0.3 ? 1 : 0
}

/** Whether `c` stands out against every colour in `against`. */
const standsOut = (c: string, against: string[]) => against.every(a => touchPenalty(c, a) === 0)

export interface ShuffleOptions {
  /** Colours that stay as they are (the padlocks on the colour strip). */
  locked?: Iterable<string>
  /** Pairs of indices into the colours that touch on the flag. */
  touching?: [number, number][]
  r?: Rand
  palette?: string[]
  tries?: number
}

/** New colours for a flag's colours (its colour strip, largest first), from
 *  real flag colours. Locked ones stay. The rest come from different
 *  families (never crimson next to scarlet), all clearly apart from each
 *  other, with no metal on metal (white on gold) or near-twins where they
 *  touch, and each one changed. The best of a few hundred random draws. */
export function shuffleColours(current: string[], opts: ShuffleOptions = {}): string[] {
  const r = opts.r ?? Math.random
  const cur = current.map(c => c.toLowerCase())
  const locked = new Set([...(opts.locked ?? [])].map(c => c.toLowerCase()))
  const free = cur.flatMap((c, i) => (locked.has(c) ? [] : [i]))
  if (!free.length) return cur
  const pal = [...new Set((opts.palette ?? FLAG_PALETTE).map(c => c.toLowerCase()))]
  const n = cur.length
  const touching = (opts.touching ?? []).filter(([i, j]) => i !== j && i >= 0 && j >= 0 && i < n && j < n)
  const isFree = new Set(free)
  const score = (c: string[]) => {
    let s = 0
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (!isFree.has(i) && !isFree.has(j)) continue // two locked colours are the player's call
        const d = deltaE(c[i], c[j])
        s += d < MIN_APART ? 10 : d < 0.18 ? 2 : 0
        if (hueFamily(c[i]) === hueFamily(c[j])) s += 1.5
      }
    }
    for (const [i, j] of touching) if (isFree.has(i) || isFree.has(j)) s += touchPenalty(c[i], c[j])
    for (const i of free) if (deltaE(c[i], cur[i]) < 0.05) s += 1.5 // a shuffle should change it
    // Most flags have a light colour (white or gold) somewhere.
    if (n >= 2 && !c.some(isLight)) s += 1
    return s
  }
  let best = cur, bestScore = Infinity
  for (let t = 0, tries = opts.tries ?? 300; t < tries; t++) {
    const pool = [...pal]
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] }
    const cand = [...cur]
    free.forEach((i, k) => { cand[i] = pool[k % pool.length] })
    const s = score(cand)
    if (s < bestScore) { best = cand; bestScore = s; if (s === 0) break }
  }
  return best
}

/** One new colour for `current` that stands out against what it touches
 *  (`against`): a different real flag colour, picked at random. */
export function pickContrasting(current: string, against: string[], r: Rand = Math.random, palette: string[] = FLAG_PALETTE): string {
  const cur = current.toLowerCase()
  const others = palette.map(c => c.toLowerCase()).filter(c => !HEX.test(cur) || deltaE(c, cur) >= MIN_APART)
  const ok = others.filter(c => standsOut(c, against))
  if (ok.length) {
    // The boldest half: green on navy passes, but gold or white on navy is a flag.
    const bold = (c: string) => Math.min(...against.map(a => deltaE(c, a) + Math.abs(lab(c)[0] - lab(a)[0])))
    const best = against.length ? [...ok].sort((a, b) => bold(b) - bold(a)).slice(0, Math.max(3, Math.ceil(ok.length / 2))) : ok
    return best[Math.floor(r() * best.length)]
  }
  // Nothing clears every neighbour: the one that clashes least.
  const cost = (c: string) => against.reduce((s, a) => s + touchPenalty(c, a), 0)
  return [...others].sort((a, b) => cost(a) - cost(b))[0] ?? cur
}

/** A backdrop for a wallpaper or post, from the flag's colours (most used
 *  first): its main colour (the first that isn't white or gold; else the
 *  darkest), deepened, and kept a step apart from it so the flag's edge
 *  still shows. A navy flag gets a deeper navy, a black one a charcoal. */
export function backdropColour(colours: string[]): string {
  const main = colours.slice(0, 3).map(c => c.toLowerCase()).filter(c => HEX.test(c))
  if (!main.length) return "#1f2a30"
  const pick = main.find(c => lab(c)[0] < 0.75) ?? [...main].sort((p, q) => lab(p)[0] - lab(q)[0])[0]
  const [L, a, b] = lab(pick)
  const L2 = L >= 0.4 ? 0.3 : L >= 0.28 ? L - 0.1 : L + 0.2
  return oklabHex([L2, a * 0.8, b * 0.8])
}

// ── Loading templates ──────────────────────────────────────────────────────

const baseCache = new Map<string, Promise<string>>()

const getSvg = (url: string) => fetch(url).then(r => {
  if (!r.ok) throw new Error(String(r.status))
  return r.text()
}).then(t => { if (!t.includes("<svg")) throw new Error("not svg"); return t })

/** The raw SVG text behind a design's base. Self-hosted first, flagcdn as backup. */
export function loadBase(d: Pick<Design, "base" | "ratio" | "stripes" | "bars">): Promise<string> {
  const { base, ratio } = d
  if (base === "stripes") return Promise.resolve(stripesSvg(d.stripes ?? { dir: "h", w: [1, 1, 1] }, ratio))
  if (base.startsWith("layout:")) {
    const l = LAYOUTS.find(x => x.id === base.slice(7)) ?? LAYOUTS[0]
    return Promise.resolve(layoutSvg(l.body, ratio, barsFor(base) ? d.bars : undefined))
  }
  let p = baseCache.get(base)
  if (p) return p
  if (isCodexBase(base)) p = loadCodexBase(base).then(t => { primeBase(base, t); return t })
  else {
    const code = base.replace(/^(flag|real):/, "").toLowerCase().replace(/[^a-z-]/g, "")
    const quizArt = () => getSvg(`/flags/${code}.svg`).catch(() => getSvg(`https://flagcdn.com/${code}.svg`))
    const real = base.startsWith("real:") ? STUDIO_FLAGS[code] : undefined
    p = (real ? getSvg(real[0]).catch(quizArt) : quizArt()).then(t => { primeBase(base, t); return t })
  }
  p.catch(() => baseCache.delete(base))
  baseCache.set(base, p)
  return p
}

/** Bases drawn in code (layouts, stripes) need no download. */
export function baseTextSync(d: Pick<Design, "base" | "ratio" | "stripes" | "bars">): string | null {
  if (d.base === "stripes") return stripesSvg(d.stripes ?? { dir: "h", w: [1, 1, 1] }, d.ratio)
  if (d.base.startsWith("layout:")) return layoutSvg((LAYOUTS.find(x => x.id === d.base.slice(7)) ?? LAYOUTS[0]).body, d.ratio, barsFor(d.base) ? d.bars : undefined)
  return null
}

// ── Flags from the Codex ───────────────────────────────────────────────────
// "Redesign this flag" in the Codex (and Templates → From the Codex) starts
// from any flag in it: its own file, numbered into parts like a real flag's,
// so every shape can be recoloured, shuffled and lifted out. The base names it
// by a short id (src/utils/codexRemix.ts) that src/data/codexRemix.ts turns
// back into the file, from the same data the Codex shows.
//
// A file that isn't drawn in shapes (a PNG, a JPEG) is a picture: the flag is
// that picture, filling it, with no parts to recolour (isPictureBase). So is
// an SVG too big to edit shape by shape (over MAX_VECTOR: a few historical
// banners are megabytes of embroidery), drawn once into a picture. Either way
// the picture rides inside the base as a data URL, so exports and thumbnails
// show it.

/** SVG text over this many characters is drawn into a picture instead (36 of the Codex's 4,000 SVGs). */
export const MAX_VECTOR = 1_000_000
const PICTURE_WIDTH = 1600

/** Whether a loaded base is a picture (a raster flag), with nothing to recolour. */
export const isPictureBase = (text: string | null | undefined) => !!text && /^<svg\b[^>]*\sdata-picture="1"/.test(text)

/** A flag file made safe to put in the page: no scripts, embedded HTML,
 *  event handlers or links. Commons already refuses files with any of these;
 *  this keeps it that way. The same file always comes out the same, so its
 *  part numbers never change. */
export function cleanSvg(text: string): string {
  return text
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<foreignObject\b[\s\S]*?<\/foreignObject\s*>/gi, "")
    .replace(/<(\/?)a\b([^>]*)>/g, (_m, close: string, attrs: string) => (close ? "</g>" : `<g${attrs.replace(/\s(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*')/g, "")}>`))
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/((?:xlink:)?href\s*=\s*["'])\s*javascript:[^"']*/gi, "$1#")
}

/** A picture as a flag file: one image filling it, at its own shape. */
export function pictureSvg(uri: string, w: number, h: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" data-picture="1">`
    + `<image href="${escAttr(uri)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none"/></svg>`
}

const pictureOf = async (blob: Blob): Promise<string> => {
  const uri = await blobUri(blob)
  const img = new Image()
  img.src = uri
  await img.decode()
  if (!(img.naturalWidth > 0 && img.naturalHeight > 0)) throw new Error("no picture")
  return pictureSvg(uri, img.naturalWidth, img.naturalHeight)
}

/** A Codex flag's file as a base: its shapes, or a picture of it. */
async function loadCodexBase(base: string): Promise<string> {
  const { resolveRemix } = await import("../data/codexRemix")
  const src = await resolveRemix(base)
  if (!src) throw new Error("not in the Codex")
  if (src.picture) {
    const r = await fetch(src.url)
    if (!r.ok) throw new Error(String(r.status))
    return pictureOf(await r.blob())
  }
  const text = cleanSvg(await getSvg(src.url))
  if (text.length <= MAX_VECTOR) return text
  // Too big to edit shape by shape: drawn once, at its own shape, into a picture.
  const doc = new DOMParser().parseFromString(text, "image/svg+xml")
  const root = doc.documentElement
  if (!root || root.nodeName !== "svg") throw new Error("not svg")
  const h = fitRoot(root)
  const png = await svgToPng(new XMLSerializer().serializeToString(root), PICTURE_WIDTH, h)
  return pictureOf(png)
}

/** An SVG file's own width/height, the way a browser sizes it. */
export function svgOwnRatio(text: string): number {
  const tag = text.match(/<svg[^>]*>/)?.[0] ?? ""
  const num = (a: string) => { const m = tag.match(new RegExp(`\\s${a}="([\\d.]+(?:e\\d+)?)(px)?"`)); return m ? parseFloat(m[1]) : 0 }
  const w = num("width"), h = num("height")
  if (w > 0 && h > 0) return w / h
  const vb = tag.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number)
  return vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb[2] / vb[3] : 1.5
}

/** The template base for a country: official artwork when we have it. */
export const countryBase = (code: string) => (STUDIO_FLAGS[code.toLowerCase()] ? "real:" : "flag:") + code.toLowerCase()
/** The base a remix starts from: a country's official artwork, when there is
 *  some, for its quiz artwork (flag:<code>, from the Codex); any other as it is. */
export const studioBase = (base: string) => {
  const code = /^flag:([a-z]{2,3})$/.exec(base)?.[1]
  return code && STUDIO_FLAGS[code] ? `real:${code}` : base
}

// ── Composing ──────────────────────────────────────────────────────────────

const PART_SELECTOR = "path, rect, circle, ellipse, polygon, polyline, line, use, text"

/** Shapes a player can recolour, in document order. Shapes that only define a
 *  clip or mask are skipped: they're never painted. */
export function partElements(root: Element | Document): Element[] {
  return Array.from(root.querySelectorAll(PART_SELECTOR)).filter(el => !el.closest("clipPath, mask"))
}

// A big flag's artwork (Mexico's eagle, 80 KB) takes milliseconds to parse,
// and the editor recomposes it at every colour change (the Ideas wall, eight
// times a wall): the last few templates stay parsed and each compose works on a copy.
const parsedBases = new Map<string, Document>()
function parsedCopy(text: string): Document {
  let doc = parsedBases.get(text)
  if (doc) { parsedBases.delete(text); parsedBases.set(text, doc) }
  else {
    doc = new DOMParser().parseFromString(text, "image/svg+xml")
    parsedBases.set(text, doc)
    if (parsedBases.size > 4) parsedBases.delete(parsedBases.keys().next().value!)
  }
  return doc.cloneNode(true) as Document
}

/** Size a flag file's root FLAG_W wide (stretched to `ratio` when one is
 *  chosen) and say how tall it came out. */
function fitRoot(root: Element, ratio?: number): number {
  let vb = (root.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number)
  // Like a browser: width/height set the shape when both are given in plain
  // units (Qatar stretches a 75×18 viewBox to 1400×550), else the viewBox.
  const attrW = /^[\d.]+(e\d+)?(px)?$/.test(root.getAttribute("width") || "") ? parseFloat(root.getAttribute("width")!) : 0
  const attrH = /^[\d.]+(e\d+)?(px)?$/.test(root.getAttribute("height") || "") ? parseFloat(root.getAttribute("height")!) : 0
  if (vb.length !== 4 || vb.some(n => !isFinite(n)) || vb[2] <= 0 || vb[3] <= 0) {
    vb = [0, 0, attrW || 900, attrH || 600]
    root.setAttribute("viewBox", vb.join(" "))
  }
  const own = attrW > 0 && attrH > 0 ? attrW / attrH : vb[2] / vb[3]
  // A chosen ratio stretches the artwork to fit, the way flags are resized.
  const h = Math.round(FLAG_W / (ratio ?? own))
  root.setAttribute("width", String(FLAG_W))
  root.setAttribute("height", String(h))
  root.setAttribute("x", "0")
  root.setAttribute("y", "0")
  root.setAttribute("preserveAspectRatio", "none")
  return h
}

/** A part's colour changes, laid on its own style. */
function paintPart(el: Element, o: PartColor | undefined) {
  if (!o || !(o.f || o.s)) return
  let style = el.getAttribute("style") || ""
  if (o.f) style += `;fill:${o.f}`
  if (o.s) style += `;stroke:${o.s}`
  el.setAttribute("style", style.replace(/^;/, ""))
}

/** Where nothing is drawn in place: shapes in these are only drawn through copies, or clip. */
const PAINTS_NOWHERE = "defs, symbol, pattern, marker, clipPath, mask"
const useRef = (u: Element) => (u.getAttribute("href") ?? u.getAttribute("xlink:href") ?? "").replace(/^#/, "")
/** Every id a <use> in the file draws. */
const usedIds = (root: Element) => new Set(Array.from(root.querySelectorAll("use")).map(useRef))
function defsOf(root: Element): Element {
  let defs = Array.from(root.children).find(c => c.tagName === "defs")
  if (!defs) { defs = root.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "defs"); root.insertBefore(defs, root.firstChild) }
  return defs
}

/** <use> copies of shapes drawn in place (China's small stars are copies of
 *  its big one; Micronesia's of a group holding its first star) draw from a
 *  copy of their target kept in <defs> instead, so taking shapes away from
 *  where they're drawn never takes them out of the copies. Only targets that
 *  hold one of `going` when it's given; every in-place target when it isn't.
 *  A copy loses its part numbers: it's drawn only through its <use>s. */
function detachUses(root: Element, going?: Set<Element>) {
  if (going && !going.size) return
  const byId = new Map<string, Element>()
  root.querySelectorAll("[id]").forEach(el => { const id = el.getAttribute("id")!; if (!byId.has(id)) byId.set(id, el) })
  // Everything that holds a shape that's going (the shape itself included).
  const holds = new Set<Element>()
  for (const g of going ?? []) for (let e: Element | null = g; e && e !== root && !holds.has(e); e = e.parentElement) holds.add(e)
  const copies = new Map<Element, string>()
  let n = 0
  for (const u of Array.from(root.querySelectorAll("use"))) {
    if (going?.has(u)) continue
    const t = byId.get(useRef(u))
    if (!t || t.closest(PAINTS_NOWHERE) || (going && !holds.has(t))) continue
    let id = copies.get(t)
    if (!id) {
      const k = n++, suffix = `--copy${k}`
      id = `${t.getAttribute("id")}${suffix}`
      const c = t.cloneNode(true) as Element
      // Ids inside the copy get the same suffix, and so do the copy's own references to them.
      const inner = new Set<string>()
      for (const x of [c, ...Array.from(c.querySelectorAll("*"))]) {
        for (const a of ["data-p", "data-q", "data-i", "data-h", "data-box"]) x.removeAttribute(a)
        const xid = x.getAttribute("id")
        if (xid) { inner.add(xid); x.setAttribute("id", `${xid}${suffix}`) }
      }
      for (const x of [c, ...Array.from(c.querySelectorAll("*"))]) {
        for (const a of Array.from(x.attributes)) {
          const v = a.value
          const ref = /^#(.+)$/.exec(v)?.[1]
          if ((a.name === "href" || a.name === "xlink:href") && ref && inner.has(ref)) a.value = `#${ref}${suffix}`
          else if (v.includes("url(#")) a.value = v.replace(/url\(#([^)]+)\)/g, (m, r: string) => (inner.has(r) ? `url(#${r}${suffix})` : m))
        }
      }
      defsOf(root).appendChild(c)
      copies.set(t, id)
    }
    for (const a of ["href", "xlink:href"]) if (u.hasAttribute(a)) u.setAttribute(a, `#${id}`)
  }
}

/** The base flag as an SVG string sized FLAG_W wide, with every part numbered
 *  (data-p) and the design's colour changes applied. Parts lifted out into a
 *  layer of their own (`x`) aren't drawn here any more. */
export function composeBase(text: string, parts: Record<string, PartColor>, ratio?: number): { svg: string; h: number } {
  const doc = parsedCopy(text)
  const root = doc.documentElement
  if (!root || root.nodeName !== "svg") return { svg: "", h: Math.round(FLAG_W * 2 / 3) }
  const h = fitRoot(root, ratio)
  const lifted: Element[] = []
  partElements(root).forEach((el, i) => {
    el.setAttribute("data-p", String(i))
    const o = parts[i]
    if (!o) return
    // A lifted part keeps its colour for copies of it the flag still draws (China's small stars).
    paintPart(el, o)
    if (o.x) { lifted.push(el); return }
    // Hidden in Layers: still there (and still measurable), never painted.
    if (o.h) { el.setAttribute("style", `${el.getAttribute("style") ? `${el.getAttribute("style")};` : ""}visibility:hidden`); el.setAttribute("data-h", "1") }
  })
  const going = lifted.filter(el => !el.closest(PAINTS_NOWHERE))
  if (going.length) {
    detachUses(root, new Set(going))
    for (const el of going) el.remove()
  }
  return { svg: new XMLSerializer().serializeToString(root), h }
}

/** The finished flag (base plus symbols) as one standalone SVG document. */
export function composeFull(text: string, d: Pick<Design, "parts" | "overlays" | "ratio"> & { base?: string }): { svg: string; h: number } {
  // Pieces lifted out of this flag draw from the same text.
  if (typeof d.base === "string") primeBase(d.base, text)
  const { svg, h } = composeBase(text, typeof d.base === "string" ? migrateParts(d.base, d.parts) : d.parts, d.ratio)
  const out = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${FLAG_W} ${h}" width="${FLAG_W}" height="${h}">${svg}${d.overlays.map(o => overlayMarkup(o)).join("")}</svg>`
  return { svg: out, h }
}

// ── Pieces: part of a real flag lifted out ────────────────────────────────
// Albania's eagle is two shapes of the flag's own artwork, not a symbol laid
// on it: it can be recoloured but not moved. Lifting it out (a drag on it, or
// "Move the eagle") moves those shapes into a layer of their own, a "piece"
// overlay that draws them from the same file, in the same place, size and
// colours, so nothing changes until it's moved. In the flag their parts are
// marked `x` and left out. Only real flags have pieces: a layout's shapes
// are symbols already.

/** Flag files as loaded, by base, so a piece draws without waiting. */
const baseTexts = new Map<string, string>()
export function primeBase(base: string, text: string) {
  if (canLift(base) && baseTexts.get(base) !== text) baseTexts.set(base, text)
}
/** Whether a base's shapes can be lifted out: real flags, not layouts or stripes. */
export function canLift(base: string) { return /^(real|flag):/.test(base) }

/** One shape of a flag as laid out: its box in flag units, how much drawing
 *  it holds (its path data), and whether it's a plain rectangle. */
export interface LiftPart { i: number; x: number; y: number; w: number; h: number; detail: number; rect?: boolean }
/** Shapes that belong together (an eagle's feathers), to lift out as one.
 *  `emblem`: the flag's emblem, the most detailed group. */
export interface LiftGroup { ids: number[]; box: [number, number, number, number]; emblem: boolean }

/** The shapes of a W × H flag that can be lifted out, in groups, most detailed
 *  first. Like the Emblems library's cut (scripts/flags/emblems.mjs): what
 *  spans the flag is its field (stripes, crosses, triangles, a background,
 *  and a plain rectangle a twelfth of it or more, like the Dominican
 *  Republic's quarters); the rest goes together where shapes touch or nearly
 *  touch. Too many shapes to sort: none. */
export function liftGroups(parts: LiftPart[], W: number, H: number): LiftGroup[] {
  const A = W * H
  const field = (q: LiftPart) => q.w >= W * 0.97 || q.h >= H * 0.97 || q.w * q.h >= A * 0.45 || (!!q.rect && q.w * q.h >= A * 0.08)
  // A straight line has no width (or height) but still shows: it counts, as long as it has a length.
  const keep = parts.filter(q => q.w >= 0 && q.h >= 0 && q.w + q.h > 0 && Number.isFinite(q.x + q.y + q.w + q.h) && !field(q)).sort((a, b) => a.x - b.x)
  if (!keep.length || keep.length > 4000) return []
  const gap = W * 0.015
  const up = keep.map((_, i) => i)
  const root = (i: number): number => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i] } return i }
  for (let i = 0; i < keep.length; i++) {
    const a = keep[i]
    for (let j = i + 1; j < keep.length && keep[j].x - gap < a.x + a.w; j++) {
      const b = keep[j]
      if (a.y - gap < b.y + b.h && b.y - gap < a.y + a.h) up[root(i)] = root(j)
    }
  }
  const by = new Map<number, LiftPart[]>()
  keep.forEach((q, i) => { const r = root(i); by.set(r, [...(by.get(r) ?? []), q]) })
  const groups = [...by.values()].map(ps => {
    const x0 = Math.min(...ps.map(q => q.x)), y0 = Math.min(...ps.map(q => q.y))
    const x1 = Math.max(...ps.map(q => q.x + q.w)), y1 = Math.max(...ps.map(q => q.y + q.h))
    return { ids: ps.map(q => q.i).sort((a, b) => a - b), box: [x0, y0, x1 - x0, y1 - y0] as [number, number, number, number],
      score: ps.reduce((n, q) => n + q.detail + 40, 0), area: ((x1 - x0) * (y1 - y0)) / A }
  }).sort((a, b) => b.score - a.score || a.ids[0] - b.ids[0])
  return groups.map((g, k) => ({ ids: g.ids, box: g.box, emblem: k === 0 && g.score >= 900 && g.area >= 0.004 && g.area <= 0.7 }))
}

/** Where a clip path lets a shape show, on screen: Brazil's motto band is a
 *  wide arc cut to the globe, so it's the globe's size, not the arc's. */
function clipRect(el: Element, svg: Element): { left: number; top: number; right: number; bottom: number } | null {
  for (let e: Element | null = el; e && e !== svg; e = e.parentElement) {
    const ref = e.getAttribute("clip-path") || (e as SVGElement).style?.clipPath || ""
    const id = ref.match(/url\(\s*["']?#([^"')]+)["']?\s*\)/)?.[1]
    const cp = id ? svg.querySelector(`[id="${id.replace(/["\\]/g, "")}"]`) : null
    const ctm = (e as SVGGraphicsElement).getScreenCTM?.()
    if (!cp || !ctm || cp.getAttribute("clipPathUnits") === "objectBoundingBox") continue
    const own = (x: Element) => (x as SVGGraphicsElement).transform?.baseVal?.consolidate()?.matrix
    const cpm = own(cp), m0 = cpm ? ctm.multiply(cpm) : ctm
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
    for (const c of Array.from(cp.children)) {
      if (!(c as SVGGraphicsElement).getBBox) continue
      let b: DOMRect
      try { b = (c as SVGGraphicsElement).getBBox() } catch { continue }
      const cm = own(c), m = cm ? m0.multiply(cm) : m0
      for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
        const q = new DOMPoint(x, y).matrixTransform(m)
        left = Math.min(left, q.x); right = Math.max(right, q.x); top = Math.min(top, q.y); bottom = Math.max(bottom, q.y)
      }
    }
    return Number.isFinite(left) ? { left, top, right, bottom } : null
  }
  return null
}

/** The shapes of the flag drawn in `host` (the editor's base), in flag units,
 *  for liftGroups: each one where it shows (inside its clip path, if any).
 *  Hidden ones and ones kept for copies (<defs>) are left out. */
export function liftParts(host: Element): { parts: LiftPart[]; W: number; H: number; shared: number[] } | null {
  const svg = host.querySelector("svg")
  const a = svg?.getBoundingClientRect()
  if (!svg || !a || a.width <= 0 || a.height <= 0) return null
  const k = FLAG_W / a.width
  const parts: LiftPart[] = []
  // Shapes drawn elsewhere by a <use> (or only there, from <defs>): a piece
  // keeps their colours for its own copies of them (see liftPieces).
  const refs = usedIds(svg)
  const shared: number[] = []
  const copied = (el: Element) => { for (let e: Element | null = el; e && e !== svg; e = e.parentElement) { const id = e.getAttribute("id"); if (id && refs.has(id)) return true } return false }
  host.querySelectorAll("[data-p]").forEach(el => {
    if (el.closest("defs, symbol, pattern, marker") || copied(el)) shared.push(Number(el.getAttribute("data-p")))
    if (el.hasAttribute("data-h") || el.closest("defs, symbol, pattern, marker")) return
    const box = el.getBoundingClientRect(), clip = clipRect(el, svg)
    const l = Math.max(box.left, clip?.left ?? -Infinity), t = Math.max(box.top, clip?.top ?? -Infinity)
    const r = { left: l, top: t, width: Math.max(0, Math.min(box.right, clip?.right ?? Infinity) - l), height: Math.max(0, Math.min(box.bottom, clip?.bottom ?? Infinity) - t) }
    const d = (el.getAttribute("d") ?? "") + (el.getAttribute("points") ?? "")
    parts.push({ i: Number(el.getAttribute("data-p")), x: (r.left - a.left) * k, y: (r.top - a.top) * k, w: r.width * k, h: r.height * k, detail: d.length,
      ...(el.tagName === "rect" || (/^(path|polygon)$/.test(el.tagName) && d.length < 60 && !/[aAcCqQsStT]/.test(d)) ? { rect: true } : {}) })
  })
  return { parts, W: FLAG_W, H: a.height * k, shared }
}

/** The design with group `g` lifted out of its flag (drawn `fh` tall, from a
 *  file of `n` parts) into a new piece overlay with id `id`. It goes at the
 *  bottom of the layers, under every symbol, so it's drawn just as it was.
 *  `shared`: parts its shapes may draw copies of (liftParts), whose colours
 *  it keeps too. */
export function liftPieces(d: Design, g: Pick<LiftGroup, "ids" | "box"> & { emblem?: boolean }, fh: number, n: number, id = newId(), shared: number[] = []): Design {
  const ids = [...new Set(g.ids)].filter(i => Number.isInteger(i) && i >= 0 && i < n).sort((a, b) => a - b)
  const [bx, by, bw, bh] = g.box
  if (!ids.length || !canLift(d.base) || !(bw > 0 && bh > 0)) return d
  const parts = { ...migrateParts(d.base, d.parts) }
  const cols: Record<string, PartColor> = {}
  for (const i of ids) {
    const { f, s } = parts[i] ?? {}
    const c = { ...(f ? { f } : {}), ...(s ? { s } : {}) }
    if (f || s) cols[i] = c
    // Its colour stays on the flag's part only where the flag still draws copies of it.
    parts[i] = { ...(shared.includes(i) ? c : {}), x: 1 }
  }
  for (const i of shared) {
    const { f, s } = parts[i] ?? {}
    if (!cols[i] && i >= 0 && i < n && (f || s)) cols[i] = { ...(f ? { f } : {}), ...(s ? { s } : {}) }
  }
  const piece: Piece = {
    from: d.base, ids, n, fh: Math.round(fh), c: [Math.round(bx + bw / 2), Math.round(by + bh / 2)],
    s: Math.max(1, Math.ceil(Math.max(bw, bh))), w: +bw.toFixed(1), h: +bh.toFixed(1),
    ...(g.emblem ? { e: 1 as const } : {}), ...(Object.keys(cols).length ? { cols } : {}),
  }
  const o: Overlay = { id, kind: "piece", piece, x: piece.c[0], y: piece.c[1], size: piece.s, rot: 0, color: "" }
  return { ...d, parts, overlays: [o, ...d.overlays] }
}

/** Whether a piece can go back into the flag: it came from this one, and its shapes are still out. */
export const canPutBack = (d: Pick<Design, "base" | "parts">, o: Overlay) =>
  o.kind === "piece" && !!o.piece && o.piece.from === d.base && o.piece.ids.some(i => !!d.parts[i]?.x)

/** The piece's shapes back in the flag where they were, in the colours they
 *  have, and its layer gone. The same design when it can't go back. */
export function putBackPiece(d: Design, id: string): Design {
  const o = d.overlays.find(x => x.id === id)
  if (!o || !canPutBack(d, o)) return d
  const p = o.piece!
  const parts = { ...d.parts }
  for (const i of p.ids) {
    if (!parts[i]?.x) continue
    const c = p.cols?.[i] ?? parts[i]
    if (c && (c.f || c.s)) parts[i] = { ...(c.f ? { f: c.f } : {}), ...(c.s ? { s: c.s } : {}) }
    else delete parts[i]
  }
  return { ...d, parts, overlays: d.overlays.filter(x => x.id !== id) }
}

/** The piece (or flag in the corner) with one of its shapes' fill or outline
 *  colour changed, or (null) given back its own. */
export function pieceSetColour(o: Overlay, i: number, prop: "f" | "s", hex: string | null): Overlay {
  if (o.kind === "canton" && o.canton && Number.isInteger(i) && i >= 0 && i < 100000) {
    const { [i]: was, ...others } = o.canton.cols ?? {}
    const now: PartColor = { ...was }
    if (hex && HEX.test(hex)) now[prop] = hex.toLowerCase(); else delete now[prop]
    const cols = { ...others, ...(now.f || now.s ? { [i]: now } : {}) }
    const { cols: _old, ...canton } = o.canton
    return { ...o, canton: Object.keys(cols).length ? { ...canton, cols } : canton }
  }
  if (o.kind !== "piece" || !o.piece || !o.piece.ids.includes(i)) return o
  const { [i]: old, ...rest } = o.piece.cols ?? {}
  const next: PartColor = { ...old }
  if (hex && HEX.test(hex)) next[prop] = hex.toLowerCase(); else delete next[prop]
  const cols = { ...rest, ...(next.f || next.s ? { [i]: next } : {}) }
  const { cols: _gone, ...piece } = o.piece
  return { ...o, piece: Object.keys(cols).length ? { ...piece, cols } : piece }
}

// What the emblems lifted out of real flags are, for "Move the eagle".
// Anything else detailed is an "emblem"; a few plain shapes are "shapes".
const PIECE_THINGS: Record<string, string> = {
  al: msg("eagle"), mx: msg("eagle"), eg: msg("eagle"), zm: msg("eagle"), ug: msg("crane"), zw: msg("bird"), pg: msg("bird of paradise"), ki: msg("frigatebird"),
  bt: msg("dragon"), lk: msg("lion"), cy: msg("island"), kz: msg("sun and eagle"), lb: msg("cedar"), ca: msg("maple leaf"), br: msg("globe"), tr: msg("crescent and star"),
  ar: msg("sun"), uy: msg("sun"), kh: msg("temple"), np: msg("sun and moon"), by: msg("ornament"),
  rs: msg("coat of arms"), me: msg("coat of arms"), es: msg("coat of arms"), pt: msg("coat of arms"), ec: msg("coat of arms"), ad: msg("coat of arms"), md: msg("coat of arms"),
  sm: msg("coat of arms"), gt: msg("coat of arms"), sv: msg("coat of arms"), ni: msg("coat of arms"), cr: msg("coat of arms"), do: msg("coat of arms"), bo: msg("coat of arms"),
  hr: msg("coat of arms"), sk: msg("coat of arms"), si: msg("coat of arms"), fj: msg("coat of arms"), ht: msg("coat of arms"), pe: msg("coat of arms"), ve: msg("coat of arms"),
  mt: msg("George Cross"), li: msg("crown"), va: msg("keys and tiara"), af: msg("emblem"), ir: msg("emblem"), sa: msg("inscription"),
}
/** What a piece is called: "eagle", "coat of arms", "emblem", or "shape(s)" for plain bits of the flag. */
export function pieceThing(p: Pick<Piece, "from" | "ids" | "e">): string {
  if (p.e) return PIECE_THINGS[p.from.replace(/^(real|flag):/, "")] ?? msg("emblem")
  return p.ids.length === 1 ? msg("shape") : msg("shapes")
}

const pieceCache = new Map<string, string | null>()
const keyHash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) }

/** The piece's shapes on their own: the flag file at the shape it was then,
 *  with every other shape left out. Null until the file loads, or when the
 *  file isn't the one it came from. */
function pieceMarkup(p: Piece): string | null {
  const text = baseTexts.get(p.from)
  if (!text) return null
  const key = `${p.from}|${text.length}|${p.fh}|${p.n}|${p.ids.join(",")}|${p.cols ? JSON.stringify(p.cols) : ""}`
  if (pieceCache.has(key)) {
    const hit = pieceCache.get(key) ?? null
    pieceCache.delete(key); pieceCache.set(key, hit)
    return hit
  }
  let out: string | null = null
  try { out = buildPiece(text, p) } catch { out = null }
  pieceCache.set(key, out)
  if (pieceCache.size > 16) pieceCache.delete(pieceCache.keys().next().value!)
  return out
}

// Shapes of the flag drawn over the piece's shapes cover them where they
// overlap (Malawi's red stripe hides the bottom of its rising sun), so the
// piece is cut by them, in its own frame, through masks: what it shows is
// what showed on the flag, wherever it's moved. Its shapes go in runs between
// the shapes drawn over them, each run cut only by what's drawn after it.
const SVG_NS = "http://www.w3.org/2000/svg"
function buildPiece(text: string, p: Piece): string | null {
  const doc = parsedCopy(text)
  const root = doc.documentElement
  if (!root || root.nodeName !== "svg") return null
  fitRoot(root, FLAG_W / p.fh)
  const els = partElements(root)
  if (els.length !== p.n) return null
  const keep = new Set(p.ids)
  const first = Math.min(...p.ids)
  const shown = (el: Element) => !el.closest(PAINTS_NOWHERE)
  // Colours go on its shapes, and on shapes it draws copies of (in <defs>, or
  // in place through a <use>): a copy shows the colour it had on the flag.
  els.forEach((el, i) => {
    el.setAttribute("data-i", String(i))
    if (keep.has(i)) el.setAttribute("data-q", String(i))
    paintPart(el, p.cols?.[i])
  })
  detachUses(root)
  const over = els.flatMap((el, i) => (i > first && !keep.has(i) && shown(el) ? [i] : []))
  const runs: { ids: Set<number>; cut: Set<number> }[] = []
  let run: number[] = []
  for (let i = first; i < els.length; i++) {
    if (keep.has(i)) run.push(i)
    else if (run.length && shown(els[i])) { runs.push({ ids: new Set(run), cut: new Set(over.filter(j => j >= i)) }); run = [] }
  }
  if (run.length) runs.push({ ids: new Set(run), cut: new Set() })
  const template = root.cloneNode(true) as Element
  /** The flag with only these shapes drawn (and everything that only clips, fills or is copied). */
  const only = (ids: Set<number>) => {
    const c = template.cloneNode(true) as Element
    c.querySelectorAll("[data-i]").forEach(el => { if (!ids.has(Number(el.getAttribute("data-i"))) && shown(el)) el.remove() })
    c.querySelectorAll("image, foreignObject").forEach(el => { if (shown(el)) el.remove() })
    return c
  }
  const mk = (tag: string, attrs: Record<string, string>) => {
    const el = doc.createElementNS(SVG_NS, tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    return el
  }
  const vb = (root.getAttribute("viewBox") || "0 0 1 1").trim().split(/[\s,]+/).map(Number)
  const region = { x: String(vb[0] - vb[2]), y: String(vb[1] - vb[3]), width: String(vb[2] * 3), height: String(vb[3] * 3) }
  // The flag's own <defs> and styles stay once; each run is a copy of the flag with just its shapes.
  for (const c of Array.from(root.childNodes)) if (!(c instanceof Element) || !/^(defs|style)$/i.test(c.tagName)) c.remove()
  const defs = defsOf(root)
  if (runs.some(r => r.cut.size)) {
    const black = mk("filter", { id: "lift-black", ...region, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })
    black.appendChild(mk("feColorMatrix", { type: "matrix", values: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" }))
    defs.appendChild(black)
  }
  runs.forEach((r, k) => {
    const body = only(r.ids)
    body.querySelectorAll("defs, style").forEach(el => el.remove())
    const g = mk("g", {})
    for (const c of Array.from(body.childNodes)) g.appendChild(c)
    if (r.cut.size) {
      // What's drawn over this run, as it's drawn, turned black in a mask.
      const cover = only(r.cut)
      cover.querySelectorAll("defs, style, title, desc, metadata").forEach(el => el.remove())
      cover.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"))
      cover.querySelectorAll("[data-q]").forEach(el => el.removeAttribute("data-q"))
      const mask = mk("mask", { id: `lift-cover-${k}`, maskUnits: "userSpaceOnUse", ...region })
      mask.appendChild(mk("rect", { ...region, fill: "#fff" }))
      const ink = mk("g", { filter: "url(#lift-black)" })
      for (const c of Array.from(cover.childNodes)) ink.appendChild(c)
      mask.appendChild(ink)
      defs.appendChild(mask)
      g.setAttribute("mask", `url(#lift-cover-${k})`)
    }
    root.appendChild(g)
  })
  root.querySelectorAll("[data-i]").forEach(el => el.removeAttribute("data-i"))
  // Its ids apart from the flag's own, so a recoloured copy never points at the flag's.
  const pre = `pc${keyHash(`${p.from}|${p.fh}|${p.ids.join()}|${JSON.stringify(p.cols ?? {})}`)}-`
  return new XMLSerializer().serializeToString(root)
    .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
    .replace(/(\s(?:xlink:)?href)="#([^"]+)"/g, `$1="#${pre}$2"`)
}

/** How many parts a flag file has (partElements), which a piece keeps to
 *  know its file again. */
const partCounts = new Map<string, number>()
export function partCount(text: string): number {
  let n = partCounts.get(text)
  if (n === undefined) {
    const root = parsedCopy(text).documentElement
    n = root && root.nodeName === "svg" ? partElements(root).length : 0
    partCounts.set(text, n)
    if (partCounts.size > 8) partCounts.delete(partCounts.keys().next().value!)
  }
  return n
}

/** A piece in its own frame (centred on 0,0): tinted if it has a colour, traced if it's an outline. */
export function pieceInner(o: Overlay, uid = o.id): string {
  const p = o.piece
  const m = p ? pieceMarkup(p) : null
  if (!p || !m) return ""
  const body = `<g transform="scale(${+(o.size / p.s).toFixed(5)}) translate(${-p.c[0]} ${-p.c[1]})">${m}</g>`
  const { w, h } = overlaySize(o)
  return o.outline ? traced(o, uid, w, h, body) : tinted(o, body, uid)
}
/** Whether a piece can be drawn: its flag's file has loaded, and it's the file it came from. */
export const pieceReady = (o: Overlay) => !!o.piece && pieceMarkup(o.piece) !== null

// ── A flag in the corner ──────────────────────────────────────────────────
// Australia, New Zealand, Fiji and Tuvalu fly the Union Jack in the upper
// corner by the pole (the canton); so did Hawaii and many old ensigns. "Put a
// flag in the corner" lays any flag there as one layer (kind "canton"): the
// flag's own file, as Templates would open it, stretched to fill its box and
// cut off at its edges, so it moves, resizes, stretches, locks and hides like
// an emblem. A link names the flag the way a design names its own (real:gb,
// flag:cf-…), with its box's shape and any colours changed, so it stays short.
// Its shapes can be recoloured one by one, like a piece lifted out of a flag:
// each carries its part number (data-q), and `cols` keeps the changes. Its
// `color`, when set, is a thin line round it, outside its box: over the field
// it sits on, as a fimbriation is. Its ids and class names are its own
// (prefixed), so two flags' styles never mix.

/** A flag a canton can hold: a country's (real:<cc>, flag:<cc>) or the Codex's. */
export const CANTON_FROM = /^(flag|real):[a-z0-9-]{1,24}$/

/** How a flag goes in the corner: "quarter", half as tall and half as wide as
 *  the flag (Australia, New Zealand), stretched to fill it; or "canton", two
 *  fifths as wide as the flag (the US flag's canton is), at its own shape (no
 *  taller than three fifths of the flag: a square flag's is narrower). */
export type CantonSize = "quarter" | "canton"
export const CANTON_SIZES: { id: CantonSize; label: string; note: string }[] = [
  { id: "quarter", label: msg("Quarter"), note: msg("Half as tall and half as wide as your flag, like Australia's and New Zealand's.") },
  { id: "canton", label: msg("Canton"), note: msg("Two fifths as wide as your flag, like the US flag's canton, at its own shape so nothing is stretched.") },
]

/** A flag file's own shape (width / height), once it has loaded, else null. */
export function cantonOwnRatio(from: string): number | null {
  const text = baseTexts.get(from)
  return text ? svgOwnRatio(text) : null
}

const even = (v: number) => Math.max(2, 2 * Math.round(v / 2))
/** The box (whole, even numbers, so its centre is a whole number a link keeps
 *  exactly) a canton of this size fills on a flag `flagH` tall; `own` is the
 *  flag's own shape, for "canton". */
export function cantonBox(size: CantonSize, flagH: number, own = 1.5): { w: number; h: number } {
  if (size === "quarter") return { w: FLAG_W / 2, h: even(flagH / 2) }
  const r = own > 0 && Number.isFinite(own) ? own : 1.5
  let w = FLAG_W * 0.4, h = w / r
  if (h > flagH * 0.6) { h = flagH * 0.6; w = h * r }
  return { w: even(w), h: even(h) }
}

/** The overlay that puts a box `w` × `h` in the upper corner by the pole, square to the flag. */
export function cantonAt(o: Overlay, w: number, h: number): Overlay {
  const { sw: _w, sh: _h, ...rest } = o
  return { ...rest, x: w / 2, y: h / 2, rot: 0, size: Math.max(w, h), ratio: +(w / h).toFixed(4) }
}

/** A new canton layer: flag `from` in the upper corner of a flag `flagH`
 *  tall, at this size (`own`: the flag's own shape), no edge line. */
export function newCanton(from: string, flagH: number, size: CantonSize = "quarter", own = 1.5, id = newId(), name?: string): Overlay {
  const { w, h } = cantonBox(size, flagH, own)
  return cantonAt({ id, kind: "canton", canton: { from, ...(name ? { name: name.slice(0, 80) } : {}) }, x: 0, y: 0, size: 0, rot: 0, color: "" }, w, h)
}

/** A canton refitted from a flag `h0` tall to one `h1` tall: as wide, its
 *  height and place scaled with the flag's, so a quarter stays a quarter. One
 *  that sat at the top edge stays there. One at its own flag's shape that
 *  isn't the quarter (a Canton) keeps that shape. */
function refitCanton(o: Overlay, h0: number, h1: number): Overlay {
  const { w, h } = overlaySize(o), k = h1 / h0
  const sh = o.sh ?? 1, top = Math.abs(o.y - h * sh / 2) < 1
  const own = o.canton ? cantonOwnRatio(o.canton.from) : null, q = cantonBox("quarter", h0)
  const quarter = Math.abs(w - q.w) < 1.5 && Math.abs(h - q.h) < 1.5
  if (own && !quarter && !o.sw && !o.sh && Math.abs(w / h - own) / own < 0.01) return top ? o : { ...o, y: o.y * k }
  let nh = h * k, y = o.y * k
  if (top && sh === 1) { nh = even(nh); y = nh / 2 }
  return { ...o, y, size: Math.max(4, Math.round(Math.max(w, nh))), ratio: +(w / nh).toFixed(4) }
}

/** How thick a canton's edge line is: a share of its shorter side. */
const CANTON_LINE = 0.025

const cantonCache = new Map<string, { svg: string; h: number } | null>()
/** The canton's flag on its own: FLAG_W wide at its own shape, its colour
 *  changes laid on, every shape numbered. Null until the file loads. */
function cantonMarkup(c: Canton): { svg: string; h: number } | null {
  const text = baseTexts.get(c.from)
  if (!text) return null
  const cols = c.cols && Object.keys(c.cols).length ? c.cols : undefined
  const key = `${c.from}|${text.length}|${cols ? JSON.stringify(cols) : ""}`
  if (cantonCache.has(key)) {
    const hit = cantonCache.get(key) ?? null
    cantonCache.delete(key); cantonCache.set(key, hit)
    return hit
  }
  let out: { svg: string; h: number } | null = null
  try { out = buildCanton(text, key, cols) } catch { out = null }
  cantonCache.set(key, out)
  if (cantonCache.size > 16) cantonCache.delete(cantonCache.keys().next().value!)
  return out
}

function buildCanton(text: string, key: string, cols?: Record<string, PartColor>): { svg: string; h: number } | null {
  const doc = parsedCopy(text)
  const root = doc.documentElement
  if (!root || root.nodeName !== "svg") return null
  const h = fitRoot(root)
  partElements(root).forEach((el, i) => {
    paintPart(el, cols?.[i])
    // Shapes only drawn through copies (or that only clip) aren't picked on the flag.
    if (!el.closest(PAINTS_NOWHERE)) el.setAttribute("data-q", String(i))
  })
  root.querySelectorAll("title, desc, metadata").forEach(el => el.remove())
  // Its class names its own, in its <style> too, so its rules never reach the flag it's on (or another's reach it).
  const pre = `cn${keyHash(key)}-`
  const classes = new Set<string>()
  root.querySelectorAll("[class]").forEach(el => {
    const names = (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean)
    names.forEach(n => classes.add(n))
    el.setAttribute("class", names.map(n => pre + n).join(" "))
  })
  if (classes.size) {
    const sel = /\.(-?[_a-zA-Z][\w-]*)/g
    root.querySelectorAll("style").forEach(st => st.childNodes.forEach(n => {
      if (n.nodeType === 3 || n.nodeType === 4) (n as CharacterData).data = (n as CharacterData).data.replace(sel, (m, name: string) => (classes.has(name) ? `.${pre}${name}` : m))
    }))
  }
  const svg = new XMLSerializer().serializeToString(root)
    .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
    .replace(/(\s(?:xlink:)?href)="#([^"]+)"/g, `$1="#${pre}$2"`)
  return { svg, h }
}

/** A canton in its own frame (centred on 0,0): its flag filling its box, cut
 *  off at its edges, and its edge line when it has one. "" until its file loads. */
export function cantonInner(o: Overlay): string {
  const m = o.canton ? cantonMarkup(o.canton) : null
  if (!m) return ""
  const { w, h } = overlaySize(o)
  const flag = `<g transform="translate(${n2(-w / 2)} ${n2(-h / 2)}) scale(${n4(w / FLAG_W)} ${n4(h / m.h)})">${m.svg}</g>`
  return flag + cantonLine(o, w, h)
}

/** The edge line: as thick along every side however the canton's stretched,
 *  just outside its box. */
export function cantonLine(o: Pick<Overlay, "color" | "sw" | "sh">, w: number, h: number): string {
  if (!o.color || !HEX.test(o.color)) return ""
  const [sw, sh] = stretchOf(o), W = w * sw, H = h * sh
  const t = Math.max(2, Math.min(W, H) * CANTON_LINE)
  const rect = `<rect x="${n2(-W / 2 - t / 2)}" y="${n2(-H / 2 - t / 2)}" width="${n2(W + t)}" height="${n2(H + t)}" fill="none" stroke="${o.color}" stroke-width="${n2(t)}"/>`
  return sw === 1 && sh === 1 ? rect : `<g transform="scale(${n4(1 / sw)} ${n4(1 / sh)})">${rect}</g>`
}

/** Whether a canton can be drawn: its flag's file has loaded. */
export const cantonReady = (o: Overlay) => !!o.canton && cantonMarkup(o.canton) !== null

/** Part numbers as a link keeps them: runs of three or more as [first, last]. */
export function packIds(ids: number[]): (number | [number, number])[] {
  const s = [...new Set(ids)].sort((a, b) => a - b)
  const out: (number | [number, number])[] = []
  for (let i = 0; i < s.length;) {
    let j = i
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++
    if (j - i >= 2) out.push([s[i], s[j]]); else for (let k = i; k <= j; k++) out.push(s[k])
    i = j + 1
  }
  return out
}
/** Part numbers read back from a link (each under `n`), or null if any is malformed. */
export function unpackIds(raw: unknown, n: number, max = 6000): number[] | null {
  if (!Array.isArray(raw) || !raw.length) return null
  const ok = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < n
  const out = new Set<number>()
  for (const r of raw.slice(0, max)) {
    if (ok(r)) out.add(r)
    else if (Array.isArray(r) && r.length === 2 && ok(r[0]) && ok(r[1]) && r[0] <= r[1] && r[1] - r[0] <= max) for (let i = r[0]; i <= r[1]; i++) out.add(i)
    else return null
    if (out.size > max) return null
  }
  return [...out].sort((a, b) => a - b)
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

/** Rasterise a finished SVG to a PNG blob, `width` pixels wide. */
export function svgToPng(svg: string, width: number, h: number, srcW = FLAG_W): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = Math.round(width * h / srcW)
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("no canvas")
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(b => (b ? resolve(b) : reject(new Error("export failed"))), "image/png")
      } catch (e) { reject(e) } finally { URL.revokeObjectURL(url) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("export failed")) }
    img.src = url
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const fileSlug = (name: string) =>
  (name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-flag").slice(0, 60)

// ── Random flags ───────────────────────────────────────────────────────────
// A fresh flag that follows the design rules: one structure, two or three
// colours from different families, and sometimes one symbol.

const FAMILIES = [
  ["#C8102E", "#E4002B", "#9E1B32", "#7A1F3D"],
  ["#0B3D91", "#002868", "#0072CE", "#00A3E0", "#75AADB"],
  ["#007A3D", "#009639", "#00843D"],
  ["#FCD116", "#FFC72C", "#F77F00"],
  ["#FFFFFF"], ["#000000"],
]
// Colour family letters, the way Real or Bot compares flags with real ones.
const FAMILY_LETTER: Record<string, string> = {}
FAMILIES.forEach((f, i) => f.forEach(c => { FAMILY_LETTER[c.toLowerCase()] = "rbgywk"[i] }))
FAMILY_LETTER["#f77f00"] = "o"
export const familyOf = (hex: string) => FAMILY_LETTER[hex.toLowerCase()] ?? "?"

type Rand = () => number
const pickR = <T,>(a: T[], r: Rand) => a[Math.floor(r() * a.length)]

function randomColours(n: number, r: Rand): string[] {
  const fams = [...FAMILIES].map(f => ({ f, k: r() })).sort((a, b) => a.k - b.k).map(x => x.f).slice(0, n)
  // Most flags have a light colour; make sure one is white or gold.
  if (!fams.some(f => f[0] === "#FFFFFF" || f[0] === "#FCD116")) fams[n - 1] = r() < 0.6 ? FAMILIES[4] : FAMILIES[3]
  return fams.map(f => pickR(f, r).toLowerCase())
}

const NAME_START = ["Val", "Mor", "Kar", "Lun", "Ost", "Bel", "Dra", "Sel", "Tor", "Ar", "Cal", "Ver", "Nor", "Zan", "El", "Mar", "Quel", "Ish", "Rav", "Tal"]
const NAME_MID = ["", "", "a", "e", "o", "an", "en", "or", "ir", "el"]
const NAME_END = ["ia", "ora", "ova", "land", "stan", "eria", "ania", "is", "aro", "enia", "ica", "mark"]
// The same keys as NATION_FORMS in designCheck.ts, which knows them for the Design check.
const NAME_FORM = [msg("Republic of {name}"), msg("Kingdom of {name}"), msg("Federation of {name}"), msg("Free State of {name}"), msg("Principality of {name}"),
  msg("Commonwealth of {name}"), msg("United Provinces of {name}"), msg("Grand Duchy of {name}"), ""]

export function randomNationName(r: Rand = Math.random): string {
  const core = pickR(NAME_START, r) + pickR(NAME_MID, r) + pickR(NAME_END, r)
  const form = pickR(NAME_FORM, r)
  return form ? t(form, { name: core }) : core
}

/** A fresh flag that follows the design rules: one structure, two or three
 *  colours from different families, and sometimes one symbol or emblem.
 *  Pass a seeded `r` for a repeatable flag (Real or Bot does). */
export function randomDesign(emblemCodes: string[] = [], r: Rand = Math.random): Design {
  const name = randomNationName(r)
  let d: Design
  if (r() < 0.4) {
    const n = pickR([2, 3, 3, 3, 4, 5], r)
    const cols = randomColours(n === 2 ? 2 : Math.min(3, n), r)
    const bands = Array.from({ length: n }, (_, i) => (n === 5 ? cols[i % 2] : cols[i % cols.length]))
    d = stripesDesign(r() < 0.6 ? "h" : "v", bands, name)
    if (n === 3 && r() < 0.25) d.stripes!.w = [1, 2, 1] // a wide centre band, like Spain
  } else {
    const l = pickR(LAYOUTS.filter(x => !x.stripes && x.id !== "plain"), r)
    d = newDesign(`layout:${l.id}`, name)
    // Recolour the layout's shapes, keeping its own colour pattern.
    const fills = [...l.body(600).matchAll(/fill="([^"]+)"/g)].map(m => m[1].toLowerCase())
    const distinct = [...new Set(fills)]
    const cols = randomColours(Math.min(3, Math.max(2, distinct.length)), r)
    fills.forEach((f, i) => { d.parts[i] = { f: cols[distinct.indexOf(f) % cols.length] } })
  }
  const roll = r()
  if (roll < 0.55) {
    // A symbol colour from a family the flag doesn't use yet, so it stands out.
    const used = new Set(drawnFills(d).map(familyOf))
    const color = [...FAMILIES[4], ...FAMILIES[3], ...FAMILIES[0], ...FAMILIES[5]].map(c => c.toLowerCase()).find(c => !used.has(familyOf(c))) ?? "#ffffff"
    const useEmblem = emblemCodes.length > 0 && roll < 0.12
    const kind = pickR<SymbolKind>(["star5", "star5", "sun", "crescentstar", "star7", "disc", "maple", "star6", "wheel", "laurel"], r)
    const h = FLAG_W / 1.5
    const atHoist = r() < 0.4
    d.overlays.push(useEmblem
      ? { id: newId(), kind: "emblem", emblem: pickR(emblemCodes, r), x: FLAG_W / 2, y: h / 2, size: Math.round(h * 0.55), rot: 0, color: r() < 0.5 ? "" : color }
      : { id: newId(), kind, x: atHoist ? FLAG_W / 4 : FLAG_W / 2, y: h / 2, size: Math.round(h * (atHoist ? 0.35 : 0.42)), rot: 0, color })
  }
  return d
}

// "Reroll this" swaps a symbol for another of its kind: a shield for another
// shield, a star for a sun or a maple leaf, a full-width stripe for a cross.
const REROLL_FAMILIES: SymbolKind[][] = [
  ["shield", "shieldround", "shieldfrench", "shieldcurved", "cartouche", "shieldborder"],
  ["stripe", "nordic", "saltire"],
  ["crown", "muralcrown"],
  ["mountains", "waves"],
  ["scroll"],
]
const IN_FAMILY = new Set(REROLL_FAMILIES.flat())
const CHARGES = SYMBOLS.map(s => s.kind).filter(k => !IN_FAMILY.has(k))

/** Another symbol of the same family as `kind` (itself when it's the only one, like the scroll). */
export function rerollKind(kind: SymbolKind, r: Rand = Math.random): SymbolKind {
  const family = REROLL_FAMILIES.find(f => f.includes(kind)) ?? CHARGES
  const others = family.filter(k => k !== kind)
  return others.length ? others[Math.floor(r() * others.length)] : kind
}

/** "<name> copy", in 60 characters at most (a share link's limit). */
const copyName = (name: string) => t("{name} copy", { name: name.slice(0, 60 - t("{name} copy").replace("{name}", "").length) })

/** A copy of a saved flag, kept apart from it: a new id, "<name> copy". */
export function duplicateDesign(d: Design, now = Date.now()): Design {
  const copy = JSON.parse(JSON.stringify(d)) as Design
  return { ...copy, id: newId(), name: copyName(d.name.trim() || t("Untitled")), updated: now, edited: true }
}

/** The list with a copy of the flag `id` right after it (null when it isn't there). */
export function withDuplicate(list: Design[], id: string, now = Date.now()): { list: Design[]; copy: Design } | null {
  const at = list.findIndex(d => d.id === id)
  if (at < 0) return null
  const copy = duplicateDesign(list[at], now)
  return { list: [...list.slice(0, at + 1), copy, ...list.slice(at + 1)], copy }
}

/** The colours of a drawn (layout or stripes) base, part by part, after the design's changes. */
export function drawnFills(d: Pick<Design, "base" | "ratio" | "stripes" | "bars" | "parts">): string[] {
  const text = baseTextSync(d) ?? ""
  const parts = migrateParts(d.base, d.parts)
  return [...text.matchAll(/fill="([^"]+)"/g)].map((m, i) => (parts[i]?.f ?? m[1]).toLowerCase())
}

/** A finished SVG for a drawn base (layouts and stripes) without the DOM, so
 *  it also runs in Node. Symbols only: emblems and arms need their files loaded. */
export function drawnSvg(d: Design): string {
  const text = baseTextSync(d)
  if (!text) return ""
  let i = 0
  const parts = migrateParts(d.base, d.parts)
  const body = text.replace(/<(\w+) ([^>]*?)fill="([^"]+)"/g, (m, tag: string, attrs: string, fill: string) => {
    const p = parts[i++]
    if (!p) return m
    return `<${tag} ${attrs}fill="${p.f ?? fill}"${p.h ? ' visibility="hidden"' : ""}`
  })
  const vb = text.match(/viewBox="0 0 (\d+) (\d+)"/)
  const w = vb ? +vb[1] : 900, hh = vb ? +vb[2] : 600
  const H = Math.round(FLAG_W * hh / w)
  const inner = body.replace(/^<svg[^>]*>/, `<svg width="${FLAG_W}" height="${H}" viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none">`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLAG_W} ${H}" preserveAspectRatio="none">${inner}${d.overlays.filter(o => o.kind !== "emblem" && o.kind !== "arms" && o.kind !== "piece" && o.kind !== "canton").map(o => overlayMarkup(o)).join("")}</svg>`
}

// ── Locking a layer ────────────────────────────────────────────────────────
// The padlock next to a layer's eye in Layers ("Lock layer") keeps it where
// it is: on the flag it can't be selected, dragged, resized, stretched or
// turned, and a tap or a drag goes through it to the layer underneath (or
// the flag). It's left out of several picked together, of nudges and of the
// Delete key. Locking is about where a layer is, not its colour: Shuffle, a
// mix and a colour picked for it still change it. (The colour strip's
// padlocks, "Lock colour", are another thing: they keep a colour through
// Shuffle.) `baseLocked` locks the flag's own artwork, all its parts at once.

/** Whether a layer can be grabbed on the flag: shown and not locked. */
export const canGrab = (o: Pick<Overlay, "hidden" | "locked">) => !o.hidden && !o.locked

/** The layers that can be grabbed on the flag, in the order their grab boxes
 *  are laid down (each one over those before it): the picked ones above the
 *  rest, so a picked layer under another can still be dragged. Hidden and
 *  locked layers have no box, so a touch goes through them. */
export function grabOrder<O extends Pick<Overlay, "id" | "hidden" | "locked">>(overlays: O[], picked: Iterable<string> = []): O[] {
  const on = new Set(picked), list = overlays.filter(canGrab)
  return [...list.filter(o => !on.has(o.id)), ...list.filter(o => on.has(o.id))]
}

/** These layers (by id) without the locked ones (or any that are gone). */
export function unlockedIds(overlays: Pick<Overlay, "id" | "locked">[], ids: Iterable<string>): string[] {
  const want = new Set(ids)
  return overlays.filter(o => want.has(o.id) && !o.locked).map(o => o.id)
}

/** A layer locked, or unlocked (left without the key). */
export function withLock<O extends Overlay>(o: O, on: boolean): O {
  if (on) return o.locked ? o : { ...o, locked: true }
  if (!("locked" in o)) return o
  const { locked: _locked, ...rest } = o
  return rest as O
}

/** The flag's own artwork locked, or unlocked. */
export function withBaseLock<D extends Design>(d: D, on: boolean): D {
  if (on) return d.baseLocked ? d : { ...d, baseLocked: true }
  if (!("baseLocked" in d)) return d
  const { baseLocked: _b, ...rest } = d
  return rest as D
}

/** The design with these layers moved by (dx, dy), each kept on a flag `h`
 *  tall; locked ones stay put. The same design when nothing could move. */
export function nudgeOverlays(d: Design, ids: Iterable<string>, dx: number, dy: number, h: number): Design {
  const move = new Set(unlockedIds(d.overlays, ids))
  if (!move.size) return d
  return { ...d, overlays: d.overlays.map(o => (move.has(o.id) ? { ...o, x: Math.max(0, Math.min(FLAG_W, o.x + dx)), y: Math.max(0, Math.min(h, o.y + dy)) } : o)) }
}

// ── Share links ────────────────────────────────────────────────────────────
// The whole design rides in the URL (?play=flagstudio&design=…), so sharing
// needs no account and no server.

const SYMBOL_KINDS = new Set(SYMBOLS.map(s => s.kind))
const HEX = /^#[0-9a-f]{6}$/i

/** "#0055ff" → "05f", "#d52b1e" → "d52b1e": a colour as a link writes it. */
const linkColour = (c: string) => (/^#(.)\1(.)\2(.)\3$/.test(c) ? c[1] + c[3] + c[5] : c.slice(1))

/** A coat of arms' edits in a link: x, the parts hidden; c, each part's own
 *  colour; a, colours changed across the whole coat of arms. */
function linkEdits(e: ArmsEdits | undefined) {
  if (!e) return {}
  const own = Object.entries(e.recolor ?? {}).filter((kv): kv is [string, string] => kv[0] !== "*" && typeof kv[1] === "string")
  const all = Object.entries(e.recolor?.["*"] ?? {})
  return {
    ...(e.hidden?.length ? { x: e.hidden } : {}),
    ...(own.length ? { c: Object.fromEntries(own.map(([k, v]) => [k, linkColour(v)])) } : {}),
    ...(all.length ? { a: Object.fromEntries(all.map(([k, v]) => [linkColour(k), linkColour(v)])) } : {}),
  }
}

const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
/** Edits read back from a link, checked against the country's parts when they're known. */
function readLinkEdits(opt: { x?: unknown; c?: unknown; a?: unknown } | undefined, code: string): ArmsEdits | undefined {
  if (!opt || (opt.x === undefined && opt.c === undefined && opt.a === undefined)) return undefined
  const own = isPlain(opt.c) ? Object.fromEntries(Object.entries(opt.c).filter(([k]) => k !== "*")) : {}
  return cleanArmsEdits({ hidden: opt.x, recolor: { ...own, ...(isPlain(opt.a) ? { "*": opt.a } : {}) } }, code)
}

// A nation's facts in a link: {c: capital, d: demonym, a: anthem, k: colours}, only the ones filled in.
const NATION_LINK = [["c", "capital", 40], ["d", "demonym", 40], ["a", "anthem", 60], ["k", "colours", 160]] as const
function linkNation(n: NationFacts | undefined): Record<string, string> | null {
  const out: Record<string, string> = {}
  for (const [k, field, max] of NATION_LINK) { const v = n?.[field]?.trim(); if (v) out[k] = v.slice(0, max) }
  return Object.keys(out).length ? out : null
}
function readNation(v: unknown): NationFacts | undefined {
  if (!isPlain(v)) return undefined
  const out: NationFacts = {}
  for (const [k, field, max] of NATION_LINK) { const s = v[k]; if (typeof s === "string" && s.trim()) out[field] = s.trim().slice(0, max) }
  return Object.keys(out).length ? out : undefined
}

/** Part colours from a link (or a lifted piece's): f and s as "#rrggbb", and,
 *  for the flag's own parts, h (hidden) and x (lifted out). */
function readPartColours(raw: unknown, flags: boolean): Record<string, PartColor> {
  const parts: Record<string, PartColor> = {}
  if (!isPlain(raw)) return parts
  for (const [k, v] of Object.entries(raw as Record<string, PartColor>).slice(0, 20000)) {
    if (!/^\d{1,5}$/.test(k) || !v || typeof v !== "object") continue
    const pc: PartColor = {}
    if (typeof v.f === "string" && HEX.test(v.f)) pc.f = v.f
    if (typeof v.s === "string" && HEX.test(v.s)) pc.s = v.s
    if (flags && v.h === 1) pc.h = 1
    if (flags && v.x === 1) pc.x = 1
    if (pc.f || pc.s || pc.h || pc.x) parts[k] = pc
  }
  const lifted = flags ? unpackIds((raw as Record<string, unknown>).x, 100000, 20000) : null
  for (const i of lifted ?? []) parts[i] = { ...parts[i], x: 1 }
  return parts
}

/** A piece's shapes, box and colours as a link keeps them (see encodeDesign). */
const linkPiece = (p: Piece) => ({
  k: [packIds(p.ids), p.n, p.fh, p.c[0], p.c[1], p.s, p.w, p.h, ...(p.e ? [1] : [])],
  ...(p.cols && Object.keys(p.cols).length ? { q: p.cols } : {}),
})
function readLinkPiece(from: unknown, k: unknown, q: unknown): Piece | null {
  if (typeof from !== "string" || !canLift(from) || !/^(flag|real):[a-z0-9-]{1,24}$/.test(from) || !Array.isArray(k)) return null
  const [raw, n, fh, cx, cy, sz, w, h, e] = k as unknown[]
  const num = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi
  if (!num(n, 1, 100000) || !num(fh, 20, 5000) || !num(cx, -5000, 5000) || !num(cy, -5000, 5000) || !num(sz, 1, 5000) || !num(w, 0.1, 5000) || !num(h, 0.1, 5000)) return null
  const ids = unpackIds(raw, Math.round(n))
  if (!ids) return null
  // Its own shapes' colours, and those of shapes it draws copies of.
  const cols = Object.fromEntries(Object.entries(readPartColours(q, false)).filter(([i]) => Number(i) < n))
  return { from, ids, n: Math.round(n), fh: Math.round(fh), c: [Math.round(cx), Math.round(cy)], s: Math.round(sz), w: +w.toFixed(1), h: +h.toFixed(1),
    ...(e === 1 ? { e: 1 as const } : {}), ...(Object.keys(cols).length ? { cols } : {}) }
}

/** A flag in the corner as a link keeps it, after its flag's name: its box's
 *  shape, {cr: width / height}, and its shapes' colour changes, {q} (see encodeDesign). */
const linkCanton = (o: Overlay) => ({
  cr: +(o.ratio && o.ratio > 0 ? o.ratio : 1).toFixed(4),
  ...(o.canton?.cols && Object.keys(o.canton.cols).length ? { q: o.canton.cols } : {}),
})
function readLinkCanton(from: unknown, cr: unknown, q: unknown): { canton: Canton; ratio: number } | null {
  if (typeof from !== "string" || !CANTON_FROM.test(from) || typeof cr !== "number" || !Number.isFinite(cr) || cr < 0.05 || cr > 20) return null
  const cols = readPartColours(q, false)
  return { canton: { from, ...(Object.keys(cols).length ? { cols } : {}) }, ratio: +cr.toFixed(4) }
}

/** The flag's part colours as a link keeps them. Parts lifted out into a
 *  piece (only `x`, often hundreds: Ecuador's coat of arms) ride together as
 *  one list of part numbers, `x`, which a link from before pieces never has. */
function linkParts(parts: Record<string, PartColor>): Record<string, unknown> {
  const out: Record<string, unknown> = {}, lifted: number[] = []
  for (const [k, v] of Object.entries(parts)) {
    if (v?.x && !v.f && !v.s && !v.h) lifted.push(Number(k)); else out[k] = v
  }
  if (lifted.length) out.x = packIds(lifted)
  return out
}

export function encodeDesign(d: Design): string {
  const payload = {
    n: d.name.slice(0, 60),
    b: d.base,
    p: linkParts(migrateParts(d.base, d.parts)),
    // [kind, x, y, size, rot, colour] plus the emblem's code, or the country
    // whose coat of arms it is: ["arms", 500, 333, 400, 0, "", "fr"], or a
    // star pattern's kind, count and points: ["pattern", 500, 333, 520, 0,
    // "fcd116", "ring.12.5"] (see patternRef). Last, and
    // only when needed, its options: {h: 1} hidden, {l: 6} outline thickness,
    // {fx: 1} / {fy: 1} flipped left to right / upside down, {sw: 2.5} /
    // {sh: 0.5} stretched across / down (two decimals; never written as 1),
    // {lk: 1} locked in Layers,
    // and a coat of arms' edits, {x: ["cows"], c: {cows: "05f"}, a: {d52b1e: "0a0"}}
    // (see linkEdits). A piece lifted out of a real flag names that flag,
    // with its shapes and box in {k: [parts, n, fh, cx, cy, s, w, h, e?]}
    // (see Piece; parts as packIds writes them) and their colours in {q}:
    // ["piece", 500, 357, 437, 0, "", "real:al", {k: [[1, 2], 3, 714, 500, 357, 437, 408, 436.2, 1]}].
    // A flag in the corner names its flag the same way, its colour is its
    // edge line ("" for none), and its box's shape and colour changes ride
    // in {cr, q} (see linkCanton): ["canton", 250, 167, 500, 0, "", "real:gb", {cr: 1.497}].
    // Overlays stay in their layer order, bottom first.
    o: d.overlays.filter(o => o.kind !== "image" && (o.kind !== "piece" || o.piece) && (o.kind !== "canton" || (o.canton && CANTON_FROM.test(o.canton.from)))).map(o => {
      const [sw, sh] = [cleanStretch(o.sw ?? 1), cleanStretch(o.sh ?? 1)]
      const opt = { ...(o.hidden ? { h: 1 } : {}), ...(o.locked ? { lk: 1 } : {}), ...(o.outline ? { l: +o.outline.toFixed(1) } : {}),
        ...(o.fx ? { fx: 1 } : {}), ...(o.fy ? { fy: 1 } : {}), ...(sw !== 1 ? { sw } : {}), ...(sh !== 1 ? { sh } : {}),
        ...(o.kind === "arms" ? linkEdits(o.edits) : {}),
        ...(o.kind === "piece" && o.piece ? linkPiece(o.piece) : {}),
        ...(o.kind === "canton" && o.canton ? linkCanton(o) : {}) }
      return [o.kind, Math.round(o.x), Math.round(o.y), Math.round(o.size), Math.round(o.rot), o.color,
        ...(o.kind === "arms" ? [armsCode(o.arms ?? "")] : o.kind === "pattern" ? [patternRef(cleanPattern(o.pattern))]
          : o.kind === "piece" && o.piece ? [o.piece.from] : o.kind === "canton" && o.canton ? [o.canton.from] : o.emblem ? [o.emblem] : []),
        ...(Object.keys(opt).length ? [opt] : [])]
    }),
    ...(d.ratio ? { r: +d.ratio.toFixed(4) } : {}),
    ...(d.stripes ? { s: { d: d.stripes.dir, w: d.stripes.w.map(n => +n.toFixed(3)) } } : {}),
    // A cross layout's bars, {w: thickness, x: where the Nordic cross's upright
    // is} (see Bars), only when they're set: a link without them is as it always was.
    ...(cleanBars(d.bars, d.base) ? { g: cleanBars(d.bars, d.base) } : {}),
    ...(d.motto ? { m: d.motto.slice(0, 80) } : {}),
    ...(linkNation(d.nation) ? { f: linkNation(d.nation) } : {}),
  }
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  let bin = ""
  bytes.forEach(b => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/** Parse a shared design, ignoring anything malformed. Null if unusable. */
export function decodeDesign(s: string): Design | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"))
    const json = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))))
    const base = typeof json.b === "string" && (/^(flag|real|layout):[a-z0-9-]{1,24}$/.test(json.b) || json.b === "stripes") ? json.b : null
    if (!base) return null
    const parts = readPartColours(json.p, true)
    const overlays: Overlay[] = Array.isArray(json.o) ? (json.o as unknown[]).slice(0, 60).flatMap(raw => {
      if (!Array.isArray(raw)) return []
      const [kind, x, y, size, rot, color, ref] = raw
      const isEmblem = kind === "emblem", isArms = kind === "arms", isPattern = kind === "pattern", isPiece = kind === "piece", isCanton = kind === "canton"
      // A kind this version doesn't know (from a newer one) is left out; the rest of the flag still opens.
      if (!(SYMBOL_KINDS.has(kind as SymbolKind) || isEmblem || isArms || isPattern || isPiece || isCanton) || ![x, y, size, rot].every(n => typeof n === "number" && isFinite(n))) return []
      if (typeof color !== "string" || !(HEX.test(color) || ((isEmblem || isArms || isPiece || isCanton) && color === ""))) return []
      if (isEmblem && !(typeof ref === "string" && /^[a-z-]{2,10}$/.test(ref))) return []
      if (isArms && !(typeof ref === "string" && ARMS_CODE.test(ref))) return []
      const pattern = isPattern ? readPatternRef(ref) : null
      if (isPattern && !pattern) return []
      // Options ride last, after the code if there is one. Older links have none.
      const opt = raw.slice(6).find(v => !!v && typeof v === "object" && !Array.isArray(v)) as { h?: unknown; lk?: unknown; l?: unknown; fx?: unknown; fy?: unknown; sw?: unknown; sh?: unknown; x?: unknown; c?: unknown; a?: unknown; k?: unknown; q?: unknown; cr?: unknown } | undefined
      const piece = isPiece ? readLinkPiece(ref, opt?.k, opt?.q) : null
      if (isPiece && !piece) return []
      const canton = isCanton ? readLinkCanton(ref, opt?.cr, opt?.q) : null
      if (isCanton && !canton) return []
      // A flag in the corner has no outline: its colour is its edge line.
      const outline = !isCanton && typeof opt?.l === "number" && isFinite(opt.l) && opt.l > 0 ? Math.max(OUTLINE_MIN, Math.min(OUTLINE_MAX, opt.l)) : undefined
      const edits = isArms ? readLinkEdits(opt, ref as string) : undefined
      const sw = cleanStretch(opt?.sw), sh = cleanStretch(opt?.sh)
      return [{ id: newId(), kind, x, y, size: Math.max(4, Math.min(3000, size)), rot: ((rot % 360) + 360) % 360, color,
        ...(isEmblem ? { emblem: ref } : isArms ? { arms: ref } : pattern ? { pattern } : piece ? { piece } : canton ? { canton: canton.canton, ratio: canton.ratio } : {}),
        ...(opt?.h === 1 ? { hidden: true } : {}), ...(opt?.lk === 1 ? { locked: true } : {}), ...(outline ? { outline } : {}),
        ...(opt?.fx === 1 ? { fx: true } : {}), ...(opt?.fy === 1 ? { fy: true } : {}),
        ...(sw !== 1 ? { sw } : {}), ...(sh !== 1 ? { sh } : {}), ...(edits ? { edits } : {}) }]
    }) : []
    const name = typeof json.n === "string" && json.n.trim() ? json.n.slice(0, 60) : t("Shared flag")
    const ratio = typeof json.r === "number" && json.r >= 0.5 && json.r <= 3 ? json.r : undefined
    const st = json.s
    const stripes: StripeSpec | undefined = base === "stripes" && st && (st.d === "h" || st.d === "v") && Array.isArray(st.w) && st.w.length >= 2 && st.w.length <= 9 && st.w.every((n: unknown) => typeof n === "number" && n > 0 && n < 100)
      ? { dir: st.d, w: st.w } : base === "stripes" ? { dir: "h", w: [1, 1, 1] } : undefined
    const motto = typeof json.m === "string" ? json.m.slice(0, 80) : undefined
    const nation = readNation(json.f)
    const bars = cleanBars(json.g, base)
    return { id: newId(), name, base, parts: migrateParts(base, parts), overlays, updated: Date.now(), ...(ratio ? { ratio } : {}), ...(stripes ? { stripes } : {}),
      ...(bars ? { bars } : {}), ...(motto ? { motto } : {}), ...(nation ? { nation } : {}) }
  } catch { return null }
}

// ── Saving on this device ──────────────────────────────────────────────────
// `saved` is My flags: the flags the player saved, on purpose, with Save. It
// goes to their account when they're signed in (src/utils/mergeProgress.ts →
// flagStudio), and only flags in it can go on their profile. `current` is the
// working draft, kept as it's edited so nothing is lost if the page closes,
// but never in My flags until it's saved. Before Save existed every edited
// flag was put in `saved` by itself; those stay saved.

const STORE_KEY = "globalio_flagstudio_v1"
/** How many flags My flags keeps. */
export const MAX_SAVED = 60

interface Store { current: Design | null; saved: Design[] }

/** Everything a saved flag keeps, as one string to compare: the design
 *  without its id or when it was changed. An uploaded picture counts by its
 *  length and ends (comparing a 600 KB picture at every drag would be slow). */
export function designKey(d: Design): string {
  const pic = (src: string) => `${src.length}:${src.slice(0, 48)}:${src.slice(-48)}`
  return JSON.stringify([d.name, d.base, d.ratio ?? null, d.stripes ?? null, d.motto ?? "", d.nation ?? null, d.parts ?? {},
    (d.overlays ?? []).map(o => (o.src ? { ...o, src: pic(o.src) } : o)), ...(d.baseLocked ? ["locked"] : []), ...(d.bars ? [{ bars: d.bars }] : [])])
}

/** Where the flag being edited stands with My flags: not in it ("new"), in it
 *  as it is ("saved"), or in it with changes since ("changed"). */
export type SaveState = "new" | "saved" | "changed"
export function saveStateOf(d: Design, saved: Design[]): SaveState {
  const s = saved.find(x => x.id === d.id)
  return !s ? "new" : designKey(s) === designKey(d) ? "saved" : "changed"
}

/** Whether leaving (or opening another flag) would leave work out of My
 *  flags: changes since it was saved, or a flag that was changed and never
 *  saved. An untouched template, a random flag or a shared one doesn't count. */
export function hasUnsavedWork(d: Design, saved: Design[]): boolean {
  const st = saveStateOf(d, saved)
  return st === "changed" || (st === "new" && !!d.edited)
}

/** Opening another flag (a template, Random, a flag from My flags) never
 *  asks: it's one undo step, and Undo brings the flag before it back exactly.
 *  Leaving the studio drops that history, so leaving asks about every flag
 *  whose changes would go with it: the one being edited, and each other flag
 *  in Undo's history as it was last left there. The one being edited first,
 *  then the most recently left. */
export function unsavedFlags(d: Design, past: Design[], saved: Design[]): Design[] {
  const out: Design[] = []
  const seen = new Set<string>()
  for (const x of [d, ...[...past].reverse()]) {
    if (seen.has(x.id)) continue
    seen.add(x.id)
    if (hasUnsavedWork(x, saved)) out.push(x)
  }
  return out
}

/** My flags with each of these flags saved (or its saved copy updated), the
 *  first of them newest. Null when My flags has no room for the new ones. */
export function saveDesigns(saved: Design[], list: Design[], now = Date.now()): Design[] | null {
  const fresh = list.filter(d => !saved.some(x => x.id === d.id)).length
  if (saved.length + fresh > MAX_SAVED) return null
  return [...list].reverse().reduce((s, d) => saveDesign(s, d, now), saved)
}

/** My flags with this flag saved: its saved copy replaced, newest first. */
export function saveDesign(saved: Design[], d: Design, now = Date.now()): Design[] {
  return [{ ...d, edited: true, updated: now }, ...saved.filter(x => x.id !== d.id)]
}

/** A name no other saved flag has: "New Albania", then "New Albania 2", "New Albania 3"… */
export function freshName(name: string, saved: Design[]): string {
  const own = name.trim() || t("My flag")
  const taken = new Set(saved.map(d => d.name.trim().toLowerCase()))
  if (!taken.has(own.toLowerCase())) return own
  // "New Albania 2" counts on from "New Albania"; "Area 51" is a name of its own.
  const stem = own.replace(/\s+\d+$/, "")
  const base = (stem !== own && taken.has(stem.toLowerCase()) ? stem : own).slice(0, 56)
  for (let n = 2; n < 1000; n++) if (!taken.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`
  return copyName(base.slice(0, 54))
}

/** "Save as a new flag": a copy of the flag with a new id and a name of its
 *  own, saved next to the one it came from, which stays as it was saved. The
 *  copy is the one being edited from then on. */
export function saveAsNew(saved: Design[], d: Design, now = Date.now()): { saved: Design[]; design: Design } {
  const copy: Design = { ...(JSON.parse(JSON.stringify(d)) as Design), id: newId(), name: freshName(d.name, saved), edited: true, updated: now }
  return { saved: [copy, ...saved], design: copy }
}

/** Whether My flags has room for this flag (one already in it always does). */
export const roomToSave = (d: Design, saved: Design[]) => saved.length < MAX_SAVED || saved.some(x => x.id === d.id)

export function loadStore(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || "null")
    // A coat of arms' edits are checked like a link's.
    const fixArms = (d: Design) => (Array.isArray(d.overlays) && d.overlays.some(o => o?.kind === "arms" && o.edits)
      ? { ...d, overlays: d.overlays.map(o => (o?.kind === "arms" && o.edits ? withArmsEdits(o, o.edits) : o)) } : d)
    const fix = (d: Design) => (d && typeof d.base === "string" && d.parts ? fixArms(migrated(d)) : d)
    if (s && Array.isArray(s.saved)) return { current: s.current ? fix(s.current) : null, saved: s.saved.map(fix) }
  } catch { /* ignore */ }
  return { current: null, saved: [] }
}

/** False when the device's storage is full or blocked. */
export function saveStore(s: Store): boolean {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ current: s.current, saved: s.saved.slice(0, MAX_SAVED) }))
    return true
  } catch { return false /* the design still works for this visit */ }
}

// ── Mixing: this flag in that flag's colours ──────────────────────────────
// A flag's main colours (largest first) are repainted with another flag's.
// The first plan keeps the field when both flags share it (Saudi Arabia with
// Ireland stays green) and brings in the other flag's new colours before
// repeating ones (the writing turns orange, not white); the rest run through
// every other pairing, so "Next mix" can cycle them.

const hexRgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
/** Straight-line distance between two #rrggbb colours (0–441). */
export const hexDistance = (a: string, b: string) => {
  const p = hexRgb(a), q = hexRgb(b)
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}
const NEAR = 40

function* permutations(n: number): Generator<number[]> {
  const a = [...Array(n).keys()]
  yield [...a]
  // Heap's algorithm, iterative.
  const c = Array(n).fill(0)
  for (let i = 1; i < n;) {
    if (c[i] < i) {
      const k = i % 2 ? c[i] : 0
      ;[a[i], a[k]] = [a[k], a[i]]
      yield [...a]
      c[i]++; i = 1
    } else { c[i] = 0; i++ }
  }
}

/** Target colours for `base` (main colours, largest first), one plan per pairing. */
export function mixPlans(base: string[], donor: string[], max = 24): string[][] {
  if (!base.length || !donor.length) return []
  const first: string[] = []
  const used = new Set<string>()
  base.forEach((b, j) => {
    const free = donor.filter(d => !used.has(d))
    const fresh = free.filter(d => !base.some(x => hexDistance(x, d) <= NEAR))
    const pick = (j === 0 ? donor.find(d => hexDistance(d, b) <= NEAR) : undefined)
      ?? fresh[0] ?? free[0] ?? donor[j % donor.length]
    used.add(pick)
    first.push(pick)
  })
  const plans = [first]
  const seen = new Set([first.join()])
  const same = (p: string[]) => p.every((c, j) => hexDistance(c, base[j]) <= 8)
  for (const perm of permutations(Math.min(donor.length, 6))) {
    if (plans.length >= max) break
    const plan = base.map((_, j) => donor[perm[j % perm.length]])
    const key = plan.join()
    if (seen.has(key) || same(plan)) continue
    seen.add(key)
    plans.push(plan)
  }
  return plans
}

/** The new colour for `hex` under a plan: its nearest main colour's target, or unchanged. */
export function mixColor(hex: string, base: string[], plan: string[]): string | undefined {
  let best = -1, bd = NEAR + 1
  base.forEach((b, j) => { const d = hexDistance(hex, b); if (d < bd) { bd = d; best = j } })
  return best >= 0 ? plan[best] : undefined
}

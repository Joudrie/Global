// Flag Studio's Ideas wall: riffs on the flag you're making, each one change
// away from it. New colours (the palette-aware Shuffle), another real flag's
// colours, the two main colours swapped, the same colours on another layout,
// the symbol moved, resized, mirrored or swapped for another of its kind, a
// symbol added to a bare flag, or one taken off a busy one.
//
// A layer locked in Layers (src/utils/flagStudio.ts → "Locking a layer")
// stays where and what it is: no riff moves, mirrors, swaps or removes it,
// though the colour riffs still recolour it. A locked flag (its own artwork)
// keeps its layout.
//
// Pure and seeded: the same design, context and random numbers give the same
// riffs, so it runs (and is tested) in Node. A riff keeps the design's id,
// name and motto; only how it looks changes. No two riffs on a wall share a
// share code, and none matches the design itself.
//
// Colours on a real flag's artwork can only be read by a browser (fills come
// from CSS, groups and <use> targets), so the studio hands over what it has
// measured (`RiffContext`). Layouts and stripes are drawn in code, so without
// a context their colours are worked out here.

import {
  FLAG_W, LAYOUTS, FULL_WIDTH_SYMBOLS, symbolOf, newDesign, stripesDesign, drawnFills, refitOverlays,
  shuffleColours, pickContrasting, rerollKind, mixPlans, mixColor, encodeDesign, deltaE, oklab, mirrorOverlay,
  overlayExtent,
} from "./flagStudio"
import type { Design, Overlay, PartColor, SymbolKind } from "./flagStudio"
import { FLAG_PALETTES } from "../data/flagPalettes"
import { FLAGS } from "../data/flags"
import { t, msg, lang } from "../i18n"
import { countryName as localName } from "../i18n/places"

type Rand = () => number

export type RiffKind = "colours" | "mix" | "invert" | "layout" | "move" | "flip" | "swap" | "add" | "remove"
export const RIFF_KINDS: RiffKind[] = ["colours", "mix", "invert", "layout", "move", "flip", "swap", "add", "remove"]

/** One idea: the design it would make, what kind of change it is, and what
 *  it did in words: `label` in full ("Italy's colours"), `lines` the same in
 *  one or two short lines for a small tile (["Italy's", "colours"]). */
export interface Riff { design: Design; kind: RiffKind; label: string; lines: string[] }

/** What the studio knows about the flag as it's painted now. Every field is optional. */
export interface RiffContext {
  /** The flag's colours, most used first: its colour strip. */
  strip?: string[]
  /** How much of the flag each strip colour covers (any unit), for its main colours. */
  areas?: number[]
  /** Each part's painted fill and outline, by part number (null: none). */
  fills?: (string | null)[]
  strokes?: (string | null)[]
  /** A near-identical shade → the strip colour it's counted as. */
  group?: Map<string, string>
  /** Padlocked strip colours: recolouring riffs keep them. */
  locked?: Iterable<string>
  /** Pairs of strip indices whose colours touch on the flag. */
  touching?: [number, number][]
  /** The flag's height in flag units (it's always FLAG_W wide). */
  h?: number
  /** The colour of the flag's own artwork (not its symbols) at a point, in flag units. */
  colourAt?: (x: number, y: number) => string | null
  /** Emblems and coats of arms a swap can pick from. */
  emblems?: string[]
  arms?: { code: string; ratio: number }[]
}

interface Ctx {
  strip: string[]; main: string[]; base: string[]; fills: (string | null)[]; strokes: (string | null)[]
  group: Map<string, string>; locked: Set<string>; touching: [number, number][]; h: number; drawn: boolean
  colourAt?: (x: number, y: number) => string | null
  emblems: string[]; arms: { code: string; ratio: number }[]
}

const lc = (c: string | null | undefined) => (c ? c.toLowerCase() : null)
const pick = <T,>(a: T[], r: Rand): T => a[Math.floor(r() * a.length)]
const isDrawn = (d: Pick<Design, "base">) => d.base === "stripes" || d.base.startsWith("layout:")
const isLight = (hex: string) => oklab(hex)[0] >= 0.8
/** Two colours that read apart where they meet: clearly different, and never two metals. */
const contrasts = (a: string, b: string) => !(isLight(a) && isLight(b)) && deltaE(a, b) >= 0.25

/** A flag's height in flag units, the way it's composed. */
export function flagHeight(d: Pick<Design, "base" | "ratio">, fallback = Math.round(FLAG_W / 1.5)): number {
  if (d.ratio) return Math.round(FLAG_W / d.ratio)
  return isDrawn(d) ? Math.round(FLAG_W / 1.5) : fallback
}

// ── Reading a drawn flag ───────────────────────────────────────────────────

/** Which part of a layout or striped flag is at (x, y) in flag units: the
 *  same geometry LAYOUTS draws. -1 for a real flag's artwork. */
export function partAt(d: Pick<Design, "base" | "ratio" | "stripes">, x: number, y: number): number {
  const h = flagHeight(d)
  const fx = Math.max(0, Math.min(1, x / FLAG_W)), fy = Math.max(0, Math.min(1, y / h))
  if (d.base === "stripes") {
    const s = d.stripes ?? { dir: "h", w: [1, 1, 1] }
    const total = s.w.reduce((a, b) => a + b, 0) || 1
    const t = s.dir === "h" ? fy : fx
    let at = 0
    for (let i = 0; i < s.w.length; i++) { at += s.w[i] / total; if (t < at) return i }
    return s.w.length - 1
  }
  if (!d.base.startsWith("layout:")) return -1
  // In the layout's own units: 900 wide, its height following the ratio.
  const H = Math.round(900 / (d.ratio ?? 1.5)), X = fx * 900, Y = fy * H
  const side = (ax: number, ay: number, bx: number, by: number) => (bx - ax) * (Y - ay) - (by - ay) * (X - ax)
  switch (d.base.slice(7)) {
    case "bicolour": return fy < 0.5 ? 0 : 1
    case "tricolour-h": return Math.min(2, Math.floor(fy * 3))
    case "tricolour-v": return Math.min(2, Math.floor(fx * 3))
    case "stripes": return Math.min(4, Math.floor(fy * 5))
    case "nordic": return (X >= H * 5 / 12 && X <= H * 7 / 12) || (Y >= H * 5 / 12 && Y <= H * 7 / 12) ? 1 : 0
    case "cross": return Math.abs(X - 450) <= H / 10 || (Y >= H * 2 / 5 && Y <= H * 3 / 5) ? 1 : 0
    case "saltire": {
      // Each band lies between two parallel edges (see saltireOutline: t = 75, s = 50).
      const a = side(75, 0, 900, H - 50) * side(0, 50, 825, H) <= 0
      const b = side(825, 0, 0, H - 50) * side(900, 50, 75, H) <= 0
      return a || b ? 1 : 0
    }
    case "canton": return X < 400 && Y < H / 2 ? 1 : 0
    case "triangle": return X < 0.75 * H * (1 - Math.abs(Y - H / 2) / (H / 2)) ? 2 : Y < H / 2 ? 0 : 1
    case "diagonal": return Y > H - X * H / 900 ? 1 : 0
    case "quartered": return (X < 450 ? 0 : 1) + (Y < H / 2 ? 0 : 2)
    case "disc": return Math.hypot(X - 450, Y - H / 2) < 0.3 * H ? 1 : 0
    case "border": return X > H / 10 && X < 900 - H / 10 && Y > H / 10 && Y < H * 0.9 ? 1 : 0
    default: return 0
  }
}

/** The colour of a drawn flag's field at a point (symbols aside), or null for a real flag. */
function drawnColourAt(d: Design, x: number, y: number): string | null {
  const i = partAt(d, x, y)
  return i < 0 ? null : lc(drawnFills(d)[i])
}

/** A drawn flag's colours, most used first (sampled), then its symbols' colours. */
function drawnStrip(d: Design): { strip: string[]; areas: number[] } {
  const fills = drawnFills(d), h = flagHeight(d), area = new Map<string, number>()
  for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 20; j++) {
      const p = partAt(d, (i + 0.5) * FLAG_W / 30, (j + 0.5) * h / 20)
      const c = lc(fills[p])
      if (c && !d.parts[p]?.h) area.set(c, (area.get(c) ?? 0) + 1)
    }
  }
  for (const o of d.overlays) { const c = lc(o.color); if (c && !o.hidden && !area.has(c)) area.set(c, 0.5) }
  const ranked = [...area.entries()].sort((a, b) => b[1] - a[1])
  return { strip: ranked.map(([c]) => c), areas: ranked.map(([, a]) => a) }
}

/** The studio's colour-at-a-point, asked once per point (it reads the page,
 *  so each ask costs), for as long as the studio hands over the same one. */
const memos = new WeakMap<(x: number, y: number) => string | null, (x: number, y: number) => string | null>()
function memoAt(at: (x: number, y: number) => string | null) {
  const had = memos.get(at)
  if (had) return had
  const seen = new Map<string, string | null>()
  const memo = (x: number, y: number) => {
    const k = `${Math.round(x)},${Math.round(y)}`
    if (!seen.has(k)) seen.set(k, at(x, y))
    return seen.get(k)!
  }
  memos.set(at, memo)
  return memo
}

const realCode = (base: string) => (/^(real|flag):[a-z]{2}$/.test(base) ? base.slice(-2).toUpperCase() : null)

function resolve(d: Design, ctx: RiffContext = {}): Ctx {
  const drawn = isDrawn(d)
  const fills = (ctx.fills ?? (drawn ? drawnFills(d).map((c, i) => (d.parts[i]?.h ? null : c)) : [])).map(lc)
  const strokes = (ctx.strokes ?? []).map(lc)
  const group = new Map([...(ctx.group ?? new Map<string, string>())].map(([a, b]) => [a.toLowerCase(), b.toLowerCase()]))
  let strip: string[], areas: number[] | undefined
  if (ctx.strip) { strip = ctx.strip.map(c => c.toLowerCase()); areas = ctx.areas }
  else if (drawn) ({ strip, areas } = drawnStrip(d))
  else { strip = [...new Set(d.overlays.flatMap(o => (o.color && !o.hidden ? [o.color.toLowerCase()] : [])))]; areas = undefined }
  const rep = (c: string | null) => (c ? group.get(c) ?? c : null)
  // Colours the flag's own artwork paints (not only its symbols).
  const painted = new Set([...fills, ...strokes].map(rep).filter((c): c is string => !!c))
  const base = strip.filter(c => painted.has(c))
  // Main colours, for mixing: an untouched real flag's own palette, else the
  // strip's colours that cover at least 2% of the flag (like the studio's mix).
  const code = realCode(d.base)
  const pal = code && !Object.keys(d.parts).length ? FLAG_PALETTES[code]?.map(([hx]) => hx.toLowerCase()) : undefined
  const total = areas?.reduce((a, b) => a + b, 0) || 0
  const main = pal?.length ? pal : (total ? strip.filter((_, i) => (areas![i] ?? 0) / total >= 0.02) : strip).slice(0, 6)
  return {
    strip, main, base, fills, strokes, group, drawn,
    locked: new Set([...(ctx.locked ?? [])].map(c => c.toLowerCase())),
    touching: ctx.touching ?? [], h: ctx.h ?? flagHeight(d), colourAt: ctx.colourAt && memoAt(ctx.colourAt),
    emblems: ctx.emblems ?? [], arms: ctx.arms ?? [],
  }
}

// ── Pieces shared by the riffs ─────────────────────────────────────────────

/** Repaint the flag: each strip colour in `map` becomes its new colour,
 *  wherever it's painted (parts, outlines and symbols), shades included. */
function recolour(d: Design, c: Ctx, map: Map<string, string>): Design {
  const to = (x: string | null | undefined) => { const k = lc(x); return k ? map.get(c.group.get(k) ?? k) : undefined }
  const parts = { ...d.parts }
  c.fills.forEach((x, i) => { const n = to(x); if (n) parts[i] = { ...parts[i], f: n } })
  c.strokes.forEach((x, i) => { const n = to(x); if (n) parts[i] = { ...parts[i], s: n } })
  const overlays = d.overlays.map(o => { const n = to(o.color); return n ? { ...o, color: n } : o })
  return { ...d, parts, overlays }
}

// A flag in the corner (Australia's Union Jack) is where it belongs and is
// what it is: no riff moves, mirrors, swaps or removes it. A layout riff keeps
// it in the corner (refitOverlays), and its edge line takes new colours like a symbol.
const isCanton = (o: Overlay) => (o.kind as string) === "canton"
const visibleOf = (d: Design) => d.overlays.filter(o => !o.hidden && !isCanton(o))
/** Symbols that sit on the flag (not a full-width stripe or cross). */
const chargesOf = (d: Design) => visibleOf(d).filter(o => !FULL_WIDTH_SYMBOLS.has(o.kind as SymbolKind))
/** Of these, the ones a riff may move, mirror, swap or take away: not locked. */
const free = (list: Overlay[]) => list.filter(o => !o.locked)
// A crest's centrepiece outranks the crown, scroll or wreath around it.
const RANK: Record<string, number> = { arms: 1.5, emblem: 1.5, image: 1.5, piece: 1.5, shield: 1.5, shieldround: 1.5, shieldfrench: 1.5, shieldcurved: 1.5, cartouche: 1.5,
  scroll: 0.5, laurel: 0.6, crown: 0.6, muralcrown: 0.6, shieldborder: 0.8 }
/** The flag's main symbol: the one a riff swaps first, and keeps when it takes one away. */
const mainCharge = (d: Design) => [...chargesOf(d)].sort((a, b) => b.size * (RANK[b.kind] ?? 1) - a.size * (RANK[a.kind] ?? 1))[0]

// Star patterns ("pattern" overlays, src/utils/starPatterns.ts) move, mirror
// and recolour like any symbol, but a swap leaves them alone: they aren't one
// of the symbols a swap picks from. Compared as a string, since the kind may
// not be in this file's types.
const isPattern = (o: Overlay) => (o.kind as string) === "pattern"

const ovName = (o: Overlay) => (o.kind === "emblem" || o.kind === "piece" ? "emblem" : o.kind === "arms" ? "coat of arms" : o.kind === "image" ? "picture"
  : isPattern(o) ? "star pattern" : symbolOf(o.kind).name.toLowerCase())

let names: Map<string, string> | null = null
const countryName = (code: string) => (names ??= new Map(FLAGS.map(f => [f.code.toUpperCase(), f.name]))).get(code.toUpperCase()) ?? code.toUpperCase()
const possessive = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`)

// ── A riff's name in the language in use ──
// English keeps its hand-split lines ("In the" / "middle"); another language
// says the whole name (t()) and splits it where its two lines come out most even.
/** "{country}'s colours" (or "Chad's emblem"): the English possessive picks the key. */
const whose = (code: string, key: "colours" | "emblem" | "arms") => {
  const country = localName(code.toUpperCase(), countryName(code)), s = /s$/i.test(countryName(code))
  if (key === "colours") return s ? t("{country}' colours", { country }) : t("{country}'s colours", { country })
  if (key === "emblem") return s ? t("{country}' emblem", { country }) : t("{country}'s emblem", { country })
  return s ? t("{country}' arms", { country }) : t("{country}'s arms", { country })
}
/** A symbol's name in the middle of a riff's name: lowercase in English ("With a star"), as it is in German ("Mit Stern"). */
/** A symbol's name inside a sentence ("With a {symbol}"): a common noun, so
 *  lower case in English and Spanish ("Sin estrella"); German capitalises nouns. */
const symbolSaid = (kind: SymbolKind) => {
  if (lang() === "en") return symbolOf(kind).name.toLowerCase()
  const name = t(symbolOf(kind).name)
  // French lowers only the first letter: « croix de Saint-André » keeps its saint.
  return lang() === "de" ? name : lang() === "fr" ? name.charAt(0).toLocaleLowerCase("fr") + name.slice(1) : name.toLocaleLowerCase(lang())
}
/** What a symbol is, after "Without the …". */
const ovSaid = (o: Overlay) => (o.kind === "emblem" || o.kind === "piece" ? t("emblem") : o.kind === "arms" ? t("coat of arms") : o.kind === "image" ? t("picture")
  : isPattern(o) ? t("star pattern") : symbolSaid(o.kind as SymbolKind))
/** A name in one or two lines, split at the space that makes them most even. */
export function splitLabel(text: string): string[] {
  let best = [text], worst = text.length
  for (let i = text.indexOf(" "); i > 0; i = text.indexOf(" ", i + 1)) {
    const a = text.slice(0, i), b = text.slice(i + 1), w = Math.max(a.length, b.length)
    if (w < worst) { best = [a, b]; worst = w }
  }
  return best
}

/** Where a symbol can go: the middle, the canton (top hoist corner) or the
 *  hoist; with a flag in the corner, the fly or under the corner too (as
 *  Australia's stars are). */
type Spot = "centre" | "canton" | "hoist" | "fly" | "under"
const SPOTS: Spot[] = ["centre", "canton", "hoist"]
const SPOT_LINES: Record<Spot, string[]> = { centre: ["In the", "middle"], canton: ["In the", "corner"], hoist: ["By the", "pole"], fly: ["In the", "fly"], under: ["Under the", "corner"] }
const SPOT_SAID: Record<Spot, string> = { centre: msg("In the middle"), canton: msg("In the corner"), hoist: msg("By the pole"), fly: msg("In the fly"), under: msg("Under the corner") }
function spotBox(s: Spot, h: number) {
  // Centre and the box a symbol (or a group of them) is fitted into there.
  if (s === "centre") return { x: FLAG_W / 2, y: h / 2, w: Math.min(FLAG_W * 0.5, h * 0.62), h: h * 0.62 }
  if (s === "canton") return { x: FLAG_W / 4, y: h / 4, w: FLAG_W * 0.34, h: h * 0.36 }
  if (s === "fly") return { x: FLAG_W * 0.74, y: h / 2, w: FLAG_W * 0.34, h: h * 0.5 }
  if (s === "under") return { x: FLAG_W / 4, y: h * 0.75, w: FLAG_W * 0.3, h: h * 0.3 }
  return { x: Math.min(FLAG_W * 0.24, h * 0.36), y: h / 2, w: h * 0.42, h: h * 0.42 }
}
/** Where a riff may put a symbol on a flag `h` tall: anywhere clear of a flag in the corner. */
function spotsFree(d: Design, h: number): Spot[] {
  const cantons = d.overlays.filter(o => isCanton(o) && !o.hidden).map(o => { const e = overlayExtent(o); return { x: o.x, y: o.y, w: e.w, h: e.h } })
  if (!cantons.length) return SPOTS
  const apart = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => Math.abs(a.x - b.x) * 2 >= a.w + b.w || Math.abs(a.y - b.y) * 2 >= a.h + b.h
  return (["fly", "under", "centre", "hoist", "canton"] as Spot[]).filter(s => cantons.every(c => apart(spotBox(s, h), c)))
}

/** The box around a group of symbols, in flag units (their turns aside). */
function groupBox(list: Overlay[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const o of list) {
    const { w, h } = overlayExtent(o)
    x0 = Math.min(x0, o.x - w / 2); x1 = Math.max(x1, o.x + w / 2)
    y0 = Math.min(y0, o.y - h / 2); y1 = Math.max(y1, o.y + h / 2)
  }
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }
}

/** The group scaled by `k` and centred on (x, y), whole numbers as a link keeps them. */
function placeGroup(d: Design, ids: Set<string>, x: number, y: number, k: number): Design {
  const g = groupBox(d.overlays.filter(o => ids.has(o.id)))
  return {
    ...d, overlays: d.overlays.map(o => (ids.has(o.id)
      ? { ...o, x: Math.round(x + (o.x - g.x) * k), y: Math.round(y + (o.y - g.y) * k), size: Math.max(4, Math.round(o.size * k)) }
      : o)),
  }
}

/** The colour of the flag's own artwork under a point: drawn geometry, else what the studio measured. */
function fieldAt(d: Design, c: Ctx, x: number, y: number): string | null {
  if (isDrawn(d)) return drawnColourAt(d, x, y)
  const v = c.colourAt?.(x, y)
  return v ? (c.group.get(v.toLowerCase()) ?? v.toLowerCase()) : null
}

/** Whether the flag's own artwork is one plain colour all over a symbol's
 *  footprint (radius `rad` around x, y): true, false, or null when it can't tell. */
// The middle and three rings of eight out to the symbol's edge: close enough
// to land on a small star in a field of them (the US canton) or on a band's edge.
const GRID = [[0, 0], ...[0.35, 0.7, 1].flatMap(k => Array.from({ length: 8 }, (_, i) =>
  [k * Math.cos(i * Math.PI / 4 + k), k * Math.sin(i * Math.PI / 4 + k)]))]
function plainUnder(d: Design, c: Ctx, x: number, y: number, rad: number): boolean | null {
  let first: string | null = null
  for (const [dx, dy] of GRID) {
    const col = fieldAt(d, c, x + dx * rad, y + dy * rad)
    if (!col) return null
    if (first === null) first = col
    else if (col !== first && deltaE(col, first) > 0.05) return false
  }
  return true
}

/** A colour that stands out on `bg`: one of the flag's own colours when one does, else a real flag colour. */
function standOut(bg: string | null, own: string[], r: Rand, avoid?: string): string {
  const ok = own.filter(c => c !== avoid && (!bg || contrasts(c, bg)))
  // Light on dark, dark on light: the boldest of the flag's colours first.
  if (ok.length) return bg ? [...ok].sort((a, b) => Math.abs(oklab(b)[0] - oklab(bg)[0]) - Math.abs(oklab(a)[0] - oklab(bg)[0]))[0] : ok[0]
  return pickContrasting(avoid ?? bg ?? "#ffffff", bg ? [bg] : [], r)
}

/** The flag's own colours under a symbol's footprint (radius `rad` around
 *  x, y), each with its share of it, the one it covers most first. */
function coloursUnder(d: Design, c: Ctx, x: number, y: number, rad: number): [string, number][] {
  const n = new Map<string, number>()
  let all = 0
  for (const [dx, dy] of GRID) {
    const col = fieldAt(d, c, x + dx * rad, y + dy * rad)
    if (col) { n.set(col, (n.get(col) ?? 0) + 1); all++ }
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v / all])
}

/** Symbols that would vanish into the field under them (white on white) take
 *  a colour that shows. Judged by all the symbol covers, not just its middle:
 *  a white square where Sweden's cross meets shows on the blue around it, so
 *  it stays white rather than turning the field's own blue for the gold in
 *  its middle. A symbol that shows on less than half of what it covers takes
 *  a colour that shows on all of it, the flag's own when one does. */
function keepVisible(d: Design, c: Ctx, own: string[], r: Rand): Design {
  let changed = false
  const overlays = d.overlays.map(o => {
    if (o.hidden || !o.color || FULL_WIDTH_SYMBOLS.has(o.kind as SymbolKind)) return o
    const { w, h } = overlayExtent(o)
    const under = coloursUnder(d, c, o.x, o.y, Math.min(w, h) / 2 * 0.9), col = o.color.toLowerCase()
    if (!under.length || under.reduce((a, [u, share]) => a + (contrasts(col, u) ? share : 0), 0) >= 0.5) return o
    changed = true
    const all = under.map(([u]) => u)
    const clear = own.filter(x => x !== col && all.every(u => contrasts(x, u)))
    return { ...o, color: clear.length ? standOut(all[0], clear, r, col) : pickContrasting(col, all, r) }
  })
  return changed ? { ...d, overlays } : d
}

// Symbols that look different mirrored. The rest (stars, discs, shields…)
// are symmetric, so mirroring one in the middle of the flag changes nothing.
const MIRRORS = new Set<string>(["crescent", "crescentstar", "chevron", "mountains", "nordic", "emblem", "arms", "image"])
/** How a set of symbols looks, ignoring a mirror flip on a symmetric one and their order. */
const looks = (list: Overlay[]) => JSON.stringify(list.filter(o => !o.hidden).map(o =>
  [o.kind, Math.round(o.x), Math.round(o.y), Math.round(o.size), Math.round(o.rot) % 360, o.color.toLowerCase(), MIRRORS.has(o.kind) && o.fx ? 1 : 0, o.fy ? 1 : 0,
    o.sw ?? 1, o.sh ?? 1, o.outline ?? 0, o.emblem ?? o.arms ?? "", o.src?.length ?? 0].join()).sort())

/** A short id for a symbol a riff adds, from the riff's own random numbers. */
const riffId = (r: Rand) => `v${Math.floor(r() * 2 ** 31).toString(36)}`

// ── The riffs ──────────────────────────────────────────────────────────────

const SIMPLE: SymbolKind[] = ["star5", "star5", "disc", "crescentstar", "star6", "sun", "crescent"]

/** `lines`: the English name in one or two lines; `say`: the whole name in the language in use. */
type Maker = (d: Design, c: Ctx, r: Rand) => { design: Design; lines: string[]; say: string } | null
/** A name in at most two short lines, split after its first word ("Hoist" / "triangle"). */
const twoLines = (name: string) => { const i = name.indexOf(" "); return i < 0 ? [name] : [name.slice(0, i), name.slice(i + 1)] }
const MAKERS: Record<RiffKind, Maker> = {
  // The palette-aware Shuffle: real flag colours, apart from each other, locks kept.
  colours: (d, c, r) => {
    if (!c.strip.some(h => !c.locked.has(h))) return null
    const next = shuffleColours(c.strip, { locked: c.locked, touching: c.touching, r, tries: 160 })
    const map = new Map(c.strip.flatMap((h, i) => (next[i] !== h ? [[h, next[i]] as [string, string]] : [])))
    return map.size ? { design: recolour(d, c, map), lines: ["New", "colours"], say: t("New colours") } : null
  },

  // This flag in a real flag's colours (Templates' "Mix in its colours").
  mix: (d, c, r) => {
    if (!c.main.length) return null
    const own = realCode(d.base)
    const donors = Object.keys(FLAG_PALETTES).filter(k => k !== own && FLAG_PALETTES[k].length >= 2)
    for (let t = 0; t < 6; t++) {
      const code = pick(donors, r)
      const plans = mixPlans(c.main, FLAG_PALETTES[code].map(([hx]) => hx.toLowerCase()))
      if (!plans.length) continue
      const plan = plans[Math.floor(r() * Math.min(3, plans.length))]
      const map = new Map<string, string>()
      for (const h of c.strip) {
        if (c.locked.has(h)) continue
        const n = lc(mixColor(h, c.main, plan))
        if (n && n !== h) map.set(h, n)
      }
      if (map.size) return { design: recolour(d, c, map), lines: [possessive(countryName(code)), "colours"], say: whose(code, "colours") }
    }
    return null
  },

  // The two main colours trade places (a red flag with a white cross becomes
  // a white one with a red cross).
  invert: (d, c) => {
    const free = c.strip.filter(h => !c.locked.has(h))
    if (free.length < 2) return null
    const [a, b] = free
    if (deltaE(a, b) < 0.08) return null
    return { design: recolour(d, c, new Map([[a, b], [b, a]])), lines: ["Colours", "swapped"], say: t("Colours swapped") }
  },

  // The same colours on another layout, its symbols kept and fitted.
  layout: (d, c, r) => {
    if (d.baseLocked) return null
    const own = [...new Set([...c.base, ...c.strip])]
    const cols = (c.base.length ? c.base : c.strip).slice(0, 3)
    if (!cols.length) return null
    // A one-colour field needs a second: one that also shows the symbols on it.
    if (cols.length < 2) cols.push(pickContrasting(cols[0], [cols[0], ...c.strip.filter(x => !c.base.includes(x))], r))
    const need = (pattern: string[]) => new Set(pattern).size
    const patternOf = (l: (typeof LAYOUTS)[number]) => l.stripes?.colors.map(x => x.toLowerCase()) ?? [...l.body(600).matchAll(/fill="([^"]+)"/g)].map(m => m[1].toLowerCase())
    const choices = LAYOUTS.filter(l => l.id !== "plain" && `layout:${l.id}` !== d.base && !(d.base === "stripes" && l.stripes
      && l.stripes.dir === d.stripes?.dir && l.stripes.colors.length === d.stripes?.w.length && d.stripes.w.every(w => w === d.stripes!.w[0])))
    const fit = choices.filter(l => need(patternOf(l)) === cols.length)
    const pool = fit.length ? fit : choices.filter(l => need(patternOf(l)) <= cols.length)
    if (!pool.length) return null
    const l = pick(pool, r)
    const pattern = patternOf(l), distinct = [...new Set(pattern)]
    const colour = (p: string) => cols[distinct.indexOf(p) % cols.length]
    let nd: Design
    if (l.stripes) nd = stripesDesign(l.stripes.dir, pattern.map(colour), d.name)
    else {
      const parts: Record<string, PartColor> = {}
      pattern.forEach((p, i) => { parts[i] = { f: colour(p) } })
      nd = { ...newDesign(`layout:${l.id}`, d.name), parts }
    }
    // A real flag's own shape carries over when it's a flag shape (1:1 to 1:2).
    const r0 = FLAG_W / c.h
    const ratio = d.ratio ?? (Math.abs(r0 - 1.5) > 0.01 && r0 >= 1 && r0 <= 2 ? +r0.toFixed(4) : undefined)
    const { stripes: _old, ratio: _r, ...rest } = d
    const out: Design = { ...rest, base: nd.base, parts: nd.parts, ...(nd.stripes ? { stripes: nd.stripes } : {}), ...(ratio ? { ratio } : {}) }
    out.overlays = refitOverlays(d.overlays, c.h, flagHeight(out)).map(o => ({ ...o, x: Math.round(o.x), y: Math.round(o.y) }))
    return { design: keepVisible(out, { ...c, h: flagHeight(out) }, own, r), lines: twoLines(l.name), say: t(l.name) }
  },

  // The symbols, as one group (a crest stays in one piece), somewhere else
  // on the flag, or bigger or smaller where they are.
  move: (d, c, r) => {
    const list = free(chargesOf(d))
    if (!list.length) return null
    const ids = new Set(list.map(o => o.id)), g = groupBox(list), h = c.h
    const at = SPOTS.map(s => ({ s, b: spotBox(s, h) })).sort((p, q) => Math.hypot(p.b.x - g.x, p.b.y - g.y) - Math.hypot(q.b.x - g.x, q.b.y - g.y))[0]
    const near = Math.hypot(at.b.x - g.x, at.b.y - g.y) < h * 0.12 ? at.s : null
    const grow = g.w * 1.3 <= FLAG_W * 0.92 && g.h * 1.3 <= h * 0.92
    const shrink = Math.min(...list.map(o => o.size)) * 0.72 >= 16
    const spots = spotsFree(d, h).filter(s => s !== near)
    const resize = near && (grow || shrink) && (r() < 0.35 || !spots.length)
    if (!resize && !spots.length) return null
    let out: Design, lines: string[], say: string
    if (resize) {
      const k = grow && (!shrink || r() < 0.5) ? 1.3 : 0.72
      const x = Math.max(g.w * k / 2, Math.min(FLAG_W - g.w * k / 2, g.x)), y = Math.max(g.h * k / 2, Math.min(h - g.h * k / 2, g.y))
      out = placeGroup(d, ids, x, y, k)
      lines = [k > 1 ? "Bigger" : "Smaller"]
      say = k > 1 ? t("Bigger") : t("Smaller")
    } else {
      const fitIn = (s: Spot) => { const b = spotBox(s, h); return Math.min(b.w / g.w, b.h / g.h) }
      // On a real flag's artwork, somewhere plain (not over its own emblem or stars) when it can tell.
      const plain = isDrawn(d) ? spots : spots.filter(s => { const b = spotBox(s, h); return plainUnder(d, c, b.x, b.y, Math.max(g.w, g.h) * fitIn(s) * 0.4) !== false })
      const spot = pick(plain.length ? plain : spots, r), b = spotBox(spot, h)
      const k = Math.max(0.25, Math.min(3, fitIn(spot) * (0.85 + r() * 0.2)))
      out = placeGroup(d, ids, b.x, b.y, k)
      lines = SPOT_LINES[spot]
      say = t(SPOT_SAID[spot])
    }
    const own = [...new Set([...c.strip, ...c.base])]
    // Bigger or smaller where it is keeps the colour it was given there.
    return { design: resize ? out : keepVisible(out, c, own, r), lines, say }
  },

  // The symbols mirrored to the other side of the flag (and flipped, so a
  // crescent faces the other way).
  flip: d => {
    const list = free(visibleOf(d))
    if (!list.length) return null
    const overlays = d.overlays.map(o => (o.hidden || o.locked || isCanton(o) ? o : { ...mirrorOverlay(o), id: o.id }))
    if (looks(overlays) === looks(d.overlays)) return null
    return { design: { ...d, overlays }, lines: ["Mirrored"], say: t("Mirrored") }
  },

  // The main symbol swapped for another of its kind (a star for a sun, a
  // shield for another shield, one country's emblem or arms for another's).
  swap: (d, c, r) => {
    // A piece lifted out of a real flag (its eagle) is that flag's own artwork: nothing to swap it for.
    const o = [mainCharge(d), ...chargesOf(d), ...visibleOf(d)].find(x => x && !x.locked && x.kind !== "image" && x.kind !== "piece" && !isPattern(x))
    if (!o) return null
    let next: Overlay, lines: string[], say: string
    if (o.kind === "emblem") {
      const others = c.emblems.filter(e => e !== o.emblem)
      if (!others.length) return null
      const e = pick(others, r)
      next = { ...o, emblem: e }
      lines = [possessive(countryName(e)), "emblem"]
      say = whose(e, "emblem")
    } else if (o.kind === "arms") {
      const others = c.arms.filter(a => a.code !== o.arms)
      if (!others.length) return null
      const a = pick(others, r)
      const { edits: _edits, ...rest } = o // its edits were for the other country's parts
      next = { ...rest, arms: a.code, ratio: a.ratio }
      lines = [possessive(countryName(a.code)), "arms"]
      say = whose(a.code, "arms")
    } else {
      const kind = rerollKind(o.kind as SymbolKind, r)
      if (kind === o.kind) return null
      next = { ...o, kind }
      lines = [symbolOf(kind).name, "instead"]
      say = t("{symbol} instead", { symbol: t(symbolOf(kind).name) })
    }
    return { design: { ...d, overlays: d.overlays.map(x => (x.id === o.id ? next : x)) }, lines, say }
  },

  // A bare flag gets one simple symbol, in a colour that shows on it.
  add: (d, c, r) => {
    if (chargesOf(d).length) return null
    const kind = pick(SIMPLE, r)
    const sizeAt = (s: Spot) => Math.round(c.h * (s === "centre" ? 0.42 : s === "canton" || s === "under" ? 0.3 : s === "fly" ? 0.4 : 0.34))
    // A real flag's artwork has its own emblem or stars somewhere: only a
    // plain spot will do (when the studio can't tell, the corner or the hoist).
    // With a flag in the corner, anywhere clear of it.
    const free = spotsFree(d, c.h)
    const order = free !== SPOTS ? free : pick<Spot[]>(c.drawn ? [["centre", "canton", "hoist"], ["canton", "centre", "hoist"], ["hoist", "centre", "canton"]]
      : [["canton", "hoist", "centre"], ["hoist", "canton", "centre"], ["centre", "canton", "hoist"]], r)
    const plainAt = (s: Spot) => { const b = spotBox(s, c.h); return plainUnder(d, c, b.x, b.y, sizeAt(s) / 2) }
    // A drawn flag takes a symbol anywhere (a star where a cross's bars meet), on one colour if it can.
    const spot = c.drawn ? order.find(s => plainAt(s)) ?? order[0] : order.find(s => plainAt(s) ?? s !== "centre")
    if (!spot) return null
    const b = spotBox(spot, c.h)
    const bg = fieldAt(d, c, b.x, b.y) ?? c.strip[0] ?? null
    const color = standOut(bg, [...new Set([...c.base, ...c.strip])], r)
    const o: Overlay = { id: riffId(r), kind, x: Math.round(b.x), y: Math.round(b.y), size: sizeAt(spot), rot: 0, color }
    return { design: { ...d, overlays: [...d.overlays, o] }, lines: ["With a", symbolOf(kind).name.toLowerCase()], say: t("With a {symbol}", { symbol: symbolSaid(kind) }) }
  },

  // A busy flag loses one of its smaller symbols.
  remove: (d, _c, r) => {
    const list = visibleOf(d)
    if (list.length < 2) return null
    const keep = mainCharge(d) ?? list[0]
    const off = free(list).filter(x => x.id !== keep.id)
    if (!off.length) return null
    const o = pick(off, r)
    return { design: { ...d, overlays: d.overlays.filter(x => x.id !== o.id) }, lines: ["Without", `the ${ovName(o)}`], say: t("Without the {thing}", { thing: ovSaid(o) }) }
  },
}

/** A share code, plus uploaded pictures (they stay out of links), so two riffs that look different never match. */
export function riffKey(d: Design): string {
  const pics = d.overlays.filter(o => o.kind === "image")
  return encodeDesign(d) + (pics.length ? `|${JSON.stringify(pics.map(o =>
    [Math.round(o.x), Math.round(o.y), Math.round(o.size), Math.round(o.rot), o.color, o.fx ? 1 : 0, o.fy ? 1 : 0, o.sw ?? 1, o.sh ?? 1, o.hidden ? 1 : 0, o.outline ?? 0, o.src?.length ?? 0]))}` : "")
}

/** One riff of the given kind, or null when it doesn't apply (no symbol to
 *  move, every colour locked) or changes nothing. Keeps the id, name and motto. */
export function variation(design: Design, kind: RiffKind, rand: Rand = Math.random, ctx?: RiffContext): Riff | null {
  return make(design, kind, rand, resolve(design, ctx))
}

function make(design: Design, kind: RiffKind, r: Rand, c: Ctx): Riff | null {
  const out = MAKERS[kind](design, c, r)
  if (!out) return null
  const d = out.design
  // Rotations as a link keeps them (0–359), so a riff reads back exactly.
  const overlays = d.overlays.map(o => (o.rot >= 0 && o.rot < 360 ? o : { ...o, rot: ((o.rot % 360) + 360) % 360 }))
  const en = lang() === "en"
  return {
    kind, label: en ? out.lines.join(" ") : out.say, lines: en ? out.lines : splitLabel(out.say),
    design: { ...d, overlays, id: design.id, name: design.name, ...(design.motto !== undefined ? { motto: design.motto } : {}), updated: design.updated },
  }
}

/** Which kinds a wall of `n` gets, in a shuffled order: two of the colour
 *  ideas, a layout, and the symbol ideas that fit this flag. */
function plan(d: Design, n: number, r: Rand): RiffKind[] {
  const charges = chargesOf(d), visible = visibleOf(d), loose = free(visible)
  // Locked symbols stay put: the symbol ideas are for the ones that aren't.
  const symbol: RiffKind[] = free(charges).length
    ? ["move", loose.some(o => MIRRORS.has(o.kind) || Math.abs(o.x - FLAG_W / 2) > 15) && r() < 0.5 ? "flip" : "swap"]
    : charges.length ? [] : ["add"]
  if (visible.length >= 2) symbol.push("remove")
  // A real flag's own artwork goes in a layout riff, so one is plenty there.
  const layout: RiffKind[] = charges.length || !isDrawn(d) ? ["layout"] : ["layout", "layout"]
  const colour: RiffKind[] = ["colours", "mix", "invert", "colours", "mix", "colours", "mix"]
  const kinds = [...symbol, ...layout, ...colour].slice(0, Math.max(n, 1))
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]] }
  return kinds
}

/** Up to `n` riffs on the design, every one different from it and from each
 *  other. Fewer only when the flag leaves nothing to vary. */
export function variations(design: Design, n = 8, rand: Rand = Math.random, ctx?: RiffContext): Riff[] {
  const c = resolve(design, ctx)
  const out: Riff[] = []
  const seen = new Set([riffKey(design)])
  const tryKind = (kind: RiffKind, tries: number) => {
    for (let t = 0; t < tries; t++) {
      const riff = make(design, kind, rand, c)
      if (!riff) return false // doesn't apply: another try won't change that
      const key = riffKey(riff.design)
      if (!seen.has(key)) { seen.add(key); out.push(riff); return true }
    }
    return false
  }
  for (const kind of plan(design, n, rand)) if (out.length < n) tryKind(kind, 3)
  // Something didn't apply or kept repeating: fill up from whatever still gives new ideas.
  // (A real flag's artwork is lost in a layout riff, so there more colours come first.)
  const backup: RiffKind[] = isDrawn(design)
    ? ["swap", "move", "flip", "layout", "colours", "mix", "add", "remove", "invert"]
    : ["swap", "move", "flip", "colours", "mix", "layout", "add", "remove", "invert"]
  for (let i = 0; out.length < n && i < backup.length * 3; i++) tryKind(backup[i % backup.length], 2)
  return out
}

/** A new riff for tile `index`: the same kind of idea when it gives a new
 *  one, else any kind. Never the design itself or another tile. */
export function rerollRiff(design: Design, riffs: Riff[], index: number, rand: Rand = Math.random, ctx?: RiffContext): Riff | null {
  const c = resolve(design, ctx)
  const seen = new Set([riffKey(design), ...riffs.map(x => riffKey(x.design))])
  const kinds: RiffKind[] = [riffs[index]?.kind ?? "colours", "colours", "mix", "layout", "move", "swap", "add", "flip", "invert", "remove"]
  for (const [i, kind] of kinds.entries()) {
    for (let t = 0; t < (i === 0 ? 6 : 2); t++) {
      const riff = make(design, kind, rand, c)
      if (!riff) break
      if (!seen.has(riffKey(riff.design))) return riff
    }
  }
  return null
}

// Poster Maker's layout (components/PosterMakerScreen.tsx): where everything
// goes on the poster, in the exported picture's pixels. Pure, so the live
// preview (the same boxes, scaled down), the export (utils/posterRender.ts)
// and the tests (scripts/postermaker.test.mjs) agree to the pixel.
//
// Built for print: the background runs to the paper's edge (a printer's
// bleed), everything that matters keeps a safe margin of at least half an
// inch, and the picture is at least 150 dpi for its paper size. The 150 dpi
// export is written into the PNG (pHYs) and the PDF's page is the paper's size.
import { msg } from "../i18n"
import type { SortId } from "./posterSort"
import type { TextureId } from "./posterTexture"

/** Pixels per inch of the export. */
export const POSTER_DPI = 150
const MM = 1 / 25.4

export type PaperId = "18x24" | "24x36" | "a2" | "a1"
export interface Paper { id: PaperId; w: number; h: number; metric: boolean }
/** The paper sizes, portrait, in inches (A sizes from their millimeters). */
export const PAPERS: Paper[] = [
  { id: "18x24", w: 18, h: 24, metric: false },
  { id: "24x36", w: 24, h: 36, metric: false },
  { id: "a2", w: 420 * MM, h: 594 * MM, metric: true },
  { id: "a1", w: 594 * MM, h: 841 * MM, metric: true },
]
export const paperOf = (id: PaperId): Paper => PAPERS.find(p => p.id === id) ?? PAPERS[0]

/** The export's size in pixels: the paper at POSTER_DPI, turned for landscape. */
export function exportSize(paper: PaperId, landscape: boolean, dpi = POSTER_DPI): { w: number; h: number } {
  const p = paperOf(paper)
  const w = Math.round(p.w * dpi), h = Math.round(p.h * dpi)
  return landscape ? { w: h, h: w } : { w, h }
}
/** The page's size in PDF points (1/72 in). */
export function pageSize(paper: PaperId, landscape: boolean): { w: number; h: number } {
  const p = paperOf(paper)
  return landscape ? { w: p.h * 72, h: p.w * 72 } : { w: p.w * 72, h: p.h * 72 }
}

export type Shape = "rect" | "square" | "circle"
/** rect: "true" (each flag's own proportions) or "fill" (every flag 3:2);
 *  square: "crop" (filled) or "fit" (the whole flag inside the tile). */
export type Fit = "true" | "fill" | "crop" | "fit"
/** How the flags are laid out: rows and columns; rings round the middle (a
 *  wreath); or long bands, one per group, each with its name at the start. */
export type Arrangement = "grid" | "circle" | "bands"
export type FrameId = "none" | "thin" | "double"
/** The title's type: Playfair Display, Inter, or Playfair in capitals (the old charts'). */
export type TitleFont = "serif" | "sans" | "caps"
export type BackgroundId = "paper" | "parchment" | "warm" | "white" | "gray" | "sage" | "sky" | "navy" | "forest" | "burgundy" | "charcoal" | "black"
export interface Background { id: BackgroundId; label: string; bg: string; ink: string; soft: string; edge: string; tile: string }
/** The poster's backgrounds, light to dark: its color, the text's, the
 *  quieter text's, the hairline around each flag (so a white flag shows on
 *  white) and a contained flag's tile. Poster colors, not the app's. */
export const BACKGROUNDS: Background[] = [
  { id: "paper", label: msg("Cream"), bg: "#F4EEE1", ink: "#1F2A33", soft: "#5D6670", edge: "#00000026", tile: "#EAE2D0" },
  { id: "parchment", label: msg("Parchment"), bg: "#EADBBE", ink: "#3A2A1A", soft: "#6B5741", edge: "#3A2A1A33", tile: "#DFCDAB" },
  { id: "warm", label: msg("Warm white"), bg: "#FBF8F2", ink: "#22201C", soft: "#66615A", edge: "#00000024", tile: "#F0EBE1" },
  { id: "white", label: msg("White"), bg: "#FFFFFF", ink: "#1B1B1B", soft: "#5F5F5F", edge: "#00000026", tile: "#F1F1F1" },
  { id: "gray", label: msg("Light gray"), bg: "#E8E9EB", ink: "#1E2126", soft: "#5A6069", edge: "#00000026", tile: "#DCDEE1" },
  { id: "sage", label: msg("Sage"), bg: "#DCE3D2", ink: "#1F2B22", soft: "#53604D", edge: "#00000026", tile: "#CED7C2" },
  { id: "sky", label: msg("Sky blue"), bg: "#DAE7F1", ink: "#15263A", soft: "#4D6073", edge: "#00000026", tile: "#CADBE9" },
  { id: "navy", label: msg("Navy"), bg: "#14213D", ink: "#F4EEE1", soft: "#B9C0CC", edge: "#FFFFFF33", tile: "#1E2D4F" },
  { id: "forest", label: msg("Forest green"), bg: "#1D3A2E", ink: "#F1EEE2", soft: "#B5C3B8", edge: "#FFFFFF33", tile: "#27493B" },
  { id: "burgundy", label: msg("Burgundy"), bg: "#561D2A", ink: "#F6ECE4", soft: "#D8BEC1", edge: "#FFFFFF33", tile: "#672836" },
  { id: "charcoal", label: msg("Charcoal"), bg: "#2D3034", ink: "#F0F0EE", soft: "#B8BBBF", edge: "#FFFFFF33", tile: "#3A3E43" },
  { id: "black", label: msg("Black"), bg: "#111111", ink: "#F2F2F2", soft: "#B5B5B5", edge: "#FFFFFF33", tile: "#1E1E1E" },
]
export const backgroundOf = (id: BackgroundId) => BACKGROUNDS.find(b => b.id === id) ?? BACKGROUNDS[0]

export const TITLE_FONT = "'Playfair Display', Georgia, serif"
export const TEXT_FONT = "'Inter', system-ui, sans-serif"
export const font = (weight: number, size: number, family: string) => `${weight} ${size.toFixed(1)}px ${family}`

/** A text's width in pixels for a CSS font (canvas measureText in the app, an estimate in the tests). */
export type Measure = (text: string, font: string) => number
/** A width estimate where there's no canvas (the tests): about half an em per letter. */
export const roughMeasure: Measure = (text, f) => text.length * 0.55 * Number(/([\d.]+)px/.exec(f)?.[1] ?? 16)

export interface PosterOptions {
  paper: PaperId
  landscape: boolean
  shape: Shape
  fit: Fit
  /** Columns, or 0 for automatic (as many as make the flags largest). The grid's only. */
  columns: number
  labels: boolean
  title: string
  subtitle: string
  background: BackgroundId
  arrangement: Arrangement
  /** The flags' order (utils/posterSort.ts); the layout gets them sorted, with their groups. */
  sort: SortId
  texture: TextureId
  frame: FrameId
  titleFont: TitleFont
  /** The names without their dates in brackets (utils/posterSort.ts → stripDates). */
  hideDates: boolean
  /** The grid heads each group of the sort (National, Historical…; Red, Blue…). */
  headings: boolean
}
export const DEFAULT_OPTIONS: PosterOptions = {
  paper: "18x24", landscape: false, shape: "rect", fit: "true", columns: 0, labels: true, title: "", subtitle: "", background: "paper",
  arrangement: "grid", sort: "type", texture: "none", frame: "none", titleFont: "serif", hideDates: false, headings: true,
}

/** One tap sets several options: the poster styles (Sean asked for a few
 *  ways to lay it out; ideas from vintage "Flags of All Nations" charts,
 *  Nicholas Rougeux's "Colors of World Flags" and minimal modern prints). */
export interface PosterStyle { id: string; label: string; note: string; set: Partial<PosterOptions> }
export const POSTER_STYLES: PosterStyle[] = [
  { id: "modern", label: msg("Modern"), note: msg("Round flags, no names, white"),
    set: { background: "white", texture: "none", frame: "none", shape: "circle", fit: "crop", labels: false, arrangement: "grid", columns: 0, titleFont: "sans", headings: false } },
  { id: "vintage", label: msg("Vintage chart"), note: msg("Parchment, a frame, names"),
    set: { background: "parchment", texture: "vintage", frame: "thin", shape: "rect", fit: "true", labels: true, arrangement: "grid", columns: 0, titleFont: "caps" } },
  { id: "spectrum", label: msg("Spectrum"), note: msg("Sorted by color, no names"),
    set: { background: "white", texture: "none", frame: "none", shape: "rect", fit: "fill", labels: false, arrangement: "grid", columns: 0, sort: "color", titleFont: "sans", headings: false } },
  { id: "classroom", label: msg("Classroom"), note: msg("Names under the flags, A–Z"),
    set: { background: "white", texture: "none", frame: "none", shape: "rect", fit: "true", labels: true, arrangement: "grid", columns: 0, sort: "az", titleFont: "sans", headings: false } },
]
/** The style the options match, if any. */
export const styleOf = (o: PosterOptions): PosterStyle | undefined =>
  POSTER_STYLES.find(s => (Object.keys(s.set) as (keyof PosterOptions)[]).every(k => o[k] === s.set[k]))

export interface TextBlock { lines: string[]; x: number; y: number; size: number; lineH: number; font: string; color: string; align: "center" | "left" }
export interface Cell {
  /** The tile (the flag's box: 3:2 for rectangles, square otherwise). */
  x: number; y: number; w: number; h: number
  /** The flag inside the tile (for true proportions: its own shape, centered). */
  fx: number; fy: number; fw: number; fh: number
  label?: TextBlock
}
/** A filled box: the frame's lines, the bands' rules. */
export interface Rule { x: number; y: number; w: number; h: number; color: string }
export interface PosterLayout {
  w: number; h: number
  /** Everything but the frame keeps this far from the edges. */
  margin: number
  background: Background
  title?: TextBlock
  subtitle?: TextBlock
  cells: Cell[]
  /** The grid's or the bands' columns (0 for the circle). */
  columns: number
  /** Group headings (a grid's continents) and the bands' names. */
  headings: TextBlock[]
  rules: Rule[]
  credits?: TextBlock
  footer: TextBlock
  /** The flags' area, between the header and the footer. */
  grid: { x: number; y: number; w: number; h: number }
  texture: TextureId
}
/** A run of flags with a name (utils/posterSort.ts → SortGroup, named). */
export interface LayoutGroup { label: string; count: number }

/** Wraps a text to lines no wider than `width`, at most `max` lines (the last one then ends in "…"). */
export function wrapText(text: string, width: number, f: string, measure: Measure, max = Infinity): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const fits = (s: string) => measure(s, f) <= width
  const lines: string[] = []
  let line = ""
  let cut = false
  for (let i = 0; i < words.length && !cut; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]
    if (fits(next)) { line = next; continue }
    if (line) {
      lines.push(line)
      line = ""
      if (lines.length >= max) { cut = true; break }
    }
    // A word wider than the line on its own is cut into pieces.
    let rest = words[i]
    while (!fits(rest) && rest.length > 1) {
      let at = rest.length - 1
      while (at > 1 && !fits(rest.slice(0, at))) at--
      lines.push(rest.slice(0, at))
      rest = rest.slice(at)
      if (lines.length >= max) { cut = true; break }
    }
    line = cut ? "" : rest
  }
  if (line) {
    if (lines.length < max) lines.push(line)
    else cut = true
  }
  if (cut && lines.length) {
    let last = lines[lines.length - 1]
    while (last.length > 1 && !fits(`${last}…`)) last = last.slice(0, -1).trimEnd()
    lines[lines.length - 1] = `${last}…`
  }
  return lines
}

/** Each flag's proportions, width ÷ height (3:2 is 1.5), where known. */
export type Aspects = (i: number) => number

/** The tile's height ÷ width, for the shape. */
const tileRatio = (shape: Shape) => (shape === "rect" ? 2 / 3 : 1)
// Gaps and the names' room, as shares of a tile's width.
const GAP_X = 0.16
const LABEL_LINES = 2
const LABEL_SIZE = 0.085

/** The largest value in [lo, hi] for which ok() holds (ok is true at lo and turns false once). */
function largest(lo: number, hi: number, ok: (v: number) => boolean): number {
  if (ok(hi)) return hi
  for (let k = 0; k < 40 && hi - lo > 0.05; k++) {
    const mid = (lo + hi) / 2
    if (ok(mid)) lo = mid; else hi = mid
  }
  return lo
}

/**
 * The layout for `n` flags with these options. `names` gives each flag's
 * label; `aspect` its proportions (true-proportion rectangles); `credits`
 * the line of image credits, if any (placed above the footer); `groups` the
 * runs of flags with a name (a sort's continents or colors): the bands
 * arrangement names each band after one, and a grid heads each with its name
 * when that leaves the flags nearly as large.
 */
export function layoutPoster(n: number, o: PosterOptions, names: (i: number) => string, aspect: Aspects, measure: Measure = roughMeasure, credits = "",
  groups: LayoutGroup[] | null = null): PosterLayout {
  const { w: W, h: H } = exportSize(o.paper, o.landscape)
  const bg = backgroundOf(o.background)
  const short = Math.min(W, H)
  // At least half an inch from every edge: printers trim a little. A frame
  // sits on that line, and everything else keeps clear of it.
  const safe = Math.max(Math.round(short * 0.055), POSTER_DPI / 2)
  const rules: Rule[] = []
  const frame = o.frame ?? "none"
  if (frame !== "none") {
    const box = (inset: number, t: number) => {
      const x = inset, y = inset, w = W - inset * 2, h = H - inset * 2
      rules.push({ x, y, w, h: t, color: bg.ink }, { x, y: y + h - t, w, h: t, color: bg.ink },
        { x, y: y + t, w: t, h: h - t * 2, color: bg.ink }, { x: x + w - t, y: y + t, w: t, h: h - t * 2, color: bg.ink })
    }
    const thin = Math.max(2, Math.round(short * 0.0011))
    if (frame === "thin") box(safe, thin)
    else { box(safe, thin * 2); box(safe + thin * 2 + Math.round(short * 0.004), thin) }
  }
  const margin = frame === "none" ? safe : safe + Math.round(short * 0.035)
  const innerW = W - margin * 2
  let y = margin

  // Title and subtitle, centered, up to two lines each.
  let title: TextBlock | undefined
  const tf = o.titleFont ?? "serif"
  if (o.title.trim()) {
    const size = Math.round(short * (tf === "caps" ? 0.048 : tf === "sans" ? 0.052 : 0.058))
    const f = tf === "sans" ? font(700, size, TEXT_FONT) : font(tf === "caps" ? 700 : 800, size, TITLE_FONT)
    const text = tf === "caps" ? o.title.toLocaleUpperCase() : o.title
    const lines = wrapText(text, innerW, f, measure, 2)
    title = { lines, x: W / 2, y, size, lineH: size * 1.12, font: f, color: bg.ink, align: "center" }
    y += lines.length * title.lineH
  }
  let subtitle: TextBlock | undefined
  if (o.subtitle.trim()) {
    const size = Math.round(short * 0.021)
    const f = font(500, size, TEXT_FONT)
    if (title) y += size * 0.5
    const lines = wrapText(o.subtitle, innerW, f, measure, 2)
    subtitle = { lines, x: W / 2, y, size, lineH: size * 1.3, font: f, color: bg.soft, align: "center" }
    y += lines.length * subtitle.lineH
  }
  if (title || subtitle) {
    // The old charts' short rule under the title.
    if (tf === "caps") {
      y += short * 0.016
      const t = Math.max(2, Math.round(short * 0.0011)), w = Math.round(innerW * 0.16)
      rules.push({ x: Math.round((W - w) / 2), y: Math.round(y), w, h: t, color: bg.ink })
      y += t
    }
    y += short * 0.04
  }

  // The footer: globalio.app, centered on the bottom margin's line; the credits above it.
  const footSize = Math.round(short * 0.012)
  const footFont = font(600, footSize, TEXT_FONT)
  const footer: TextBlock = { lines: ["globalio.app"], x: W / 2, y: H - margin - footSize * 1.2, size: footSize, lineH: footSize * 1.2, font: footFont, color: bg.soft, align: "center" }
  let bottom = footer.y - short * 0.02
  let creditBlock: TextBlock | undefined
  if (credits.trim()) {
    // Small but legible: about 6 pt at 150 dpi, never below 5 pt.
    let size = Math.max(Math.round(short * 0.0052), Math.round(POSTER_DPI * 5 / 72))
    let lines: string[] = []
    for (; ; size -= 1) {
      const f = font(400, size, TEXT_FONT)
      lines = wrapText(credits, innerW, f, measure)
      // Keep the credits to a fifth of the poster; at 5 pt they take what they need.
      if (lines.length * size * 1.35 <= H * 0.2 || size <= Math.round(POSTER_DPI * 5 / 72)) break
    }
    const lineH = size * 1.35
    const top = bottom - lines.length * lineH
    creditBlock = { lines, x: margin, y: top, size, lineH, font: font(400, size, TEXT_FONT), color: bg.soft, align: "left" }
    bottom = top - short * 0.02
  }

  const grid = { x: margin, y, w: innerW, h: Math.max(0, bottom - y) }
  const ctx: Ctx = { n, o, names, aspect, measure, bg, short, grid, ratio: tileRatio(o.shape), labelRoom: o.labels ? LABEL_SIZE * (0.5 + LABEL_LINES * 1.2) : 0 }
  const named = o.headings !== false && groups && groups.length > 1 && groups.reduce((a, g) => a + g.count, 0) === n ? groups : null
  const arr = o.arrangement ?? "grid"
  const placed = arr === "circle" ? circleLayout(ctx) : arr === "bands" ? bandsLayout(ctx, groups && groups.reduce((a, g) => a + g.count, 0) === n ? groups : null) : gridLayout(ctx, named)
  return {
    w: W, h: H, margin, background: bg, title, subtitle, cells: placed.cells, columns: placed.columns, headings: placed.headings,
    rules: [...rules, ...placed.rules], credits: creditBlock, footer, grid, texture: o.texture ?? "none",
  }
}

interface Ctx {
  n: number; o: PosterOptions; names: (i: number) => string; aspect: Aspects; measure: Measure; bg: Background; short: number
  grid: { x: number; y: number; w: number; h: number }
  /** The tile's height ÷ width; the names' room under it, as a share of its width. */
  ratio: number; labelRoom: number
}
interface Placed { cells: Cell[]; columns: number; headings: TextBlock[]; rules: Rule[] }

/** Flag i's cell: a tile `tileW` wide at (x, y), the flag inside it, its name under it. */
function cellAt(c: Ctx, i: number, x: number, y: number, tileW: number): Cell {
  const { o } = c
  const tileH = tileW * c.ratio
  let fx = x, fy = y, fw = tileW, fh = tileH
  if (o.shape === "rect" && o.fit === "true") {
    // The flag's own proportions inside the 3:2 tile, centered.
    const a = c.aspect(i) || 1.5
    if (a > 1.5) { fh = tileW / a; fy = y + (tileH - fh) / 2 } else { fw = tileH * a; fx = x + (tileW - fw) / 2 }
  } else if (o.shape === "rect" && o.fit === "fill") {
    // Every flag 3:2, but a square or upright one (Switzerland, Nepal) keeps its shape.
    const a = c.aspect(i) || 1.5
    if (a < 1.2) { fw = tileH * a; fx = x + (tileW - fw) / 2 }
  } else if (o.shape === "square" && o.fit === "fit") {
    const a = c.aspect(i) || 1.5
    const pad = tileW * 0.08
    const box = tileW - pad * 2
    if (a >= 1) { fw = box; fh = box / a } else { fh = box; fw = box * a }
    fx = x + (tileW - fw) / 2; fy = y + (tileH - fh) / 2
  }
  const cell: Cell = { x, y, w: tileW, h: tileH, fx, fy, fw, fh }
  if (o.labels) {
    const lSize = Math.max(8, tileW * LABEL_SIZE)
    const lFont = font(600, lSize, TEXT_FONT)
    const lines = wrapText(c.names(i), tileW * 1.12, lFont, c.measure, LABEL_LINES)
    cell.label = { lines, x: x + tileW / 2, y: y + tileH + lSize * 0.45, size: lSize, lineH: lSize * 1.2, font: lFont, color: c.bg.ink, align: "center" }
  }
  return cell
}

// ── Grid: rows and columns ──────────────────────────────────────────────────

function gridLayout(c: Ctx, groups: LayoutGroup[] | null): Placed {
  const { n, o, grid, ratio, labelRoom } = c
  const gapY = o.labels ? 0.08 : GAP_X
  /** The tile width that fits `cols` columns, all in one run. */
  const widthFor = (cols: number) => {
    const rows = Math.ceil(n / cols)
    const byW = grid.w / (cols + (cols - 1) * GAP_X)
    const byH = grid.h / (rows * (ratio + labelRoom) + (rows - 1) * gapY)
    return Math.min(byW, byH)
  }
  /** A group heading's size for a tile width. */
  const headSize = (tw: number) => Math.min(c.short * 0.018, Math.max(c.short * 0.009, tw * 0.13))
  const headRoom = (tw: number) => headSize(tw) * 1.7
  /** The height `groups` take in `cols` columns of tiles `tw` wide, each under its heading. */
  const groupedH = (cols: number, tw: number) => {
    let h = 0
    for (const g of groups!) {
      const rows = Math.ceil(g.count / cols)
      h += headRoom(tw) + rows * tw * (ratio + labelRoom) + (rows - 1) * tw * gapY
    }
    return h + (groups!.length - 1) * tw * gapY * 2.5
  }
  const groupedWidth = (cols: number) => {
    const byW = grid.w / (cols + (cols - 1) * GAP_X)
    return largest(1, byW, tw => groupedH(cols, tw) <= grid.h)
  }
  const pick = (width: (cols: number) => number) => {
    let cols = Math.max(1, Math.min(n || 1, Math.round(o.columns) || 0))
    if (!o.columns) {
      let best = 0
      for (let k = 1; k <= Math.max(1, n); k++) {
        const tw = width(k)
        if (tw > best + 0.01) { best = tw; cols = k }
      }
    }
    return { cols, tw: Math.max(1, width(cols)) }
  }
  const plain = pick(widthFor)
  // Headings only when there's room: the flags stay at least 4/5 as large.
  const headed = groups ? pick(groupedWidth) : null
  const cells: Cell[] = []
  const headings: TextBlock[] = []
  if (headed && headed.tw >= plain.tw * 0.8) {
    const { cols, tw } = headed
    const blockW = cols * tw + (cols - 1) * tw * GAP_X
    const left = grid.x + (grid.w - blockW) / 2
    let y = grid.y + Math.max(0, (grid.h - groupedH(cols, tw)) / 2)
    let i = 0
    const hs = headSize(tw), hFont = font(700, hs, TEXT_FONT)
    groups!.forEach((g, gi) => {
      if (gi) y += tw * gapY * 2.5
      headings.push({ lines: wrapText(g.label.toLocaleUpperCase(), blockW, hFont, c.measure, 1), x: left, y, size: hs, lineH: hs * 1.2, font: hFont, color: c.bg.soft, align: "left" })
      y += headRoom(tw)
      const rows = Math.ceil(g.count / cols)
      for (let k = 0; k < g.count; k++, i++) {
        const r = Math.floor(k / cols), col = k % cols
        cells.push(cellAt(c, i, left + col * tw * (1 + GAP_X), y + r * tw * (ratio + labelRoom + gapY), tw))
      }
      y += rows * tw * (ratio + labelRoom) + (rows - 1) * tw * gapY
    })
    return { cells, columns: cols, headings, rules: [] }
  }
  const { cols, tw: tileW } = plain
  const rows = Math.ceil(n / cols)
  const cellH = tileW * (ratio + labelRoom)
  const blockH = rows * cellH + (rows - 1) * tileW * gapY
  const top = grid.y + Math.max(0, (grid.h - blockH) / 2)
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), col = i % cols
    const inRow = r === rows - 1 ? n - r * cols : cols
    const rowW = inRow * tileW + (inRow - 1) * tileW * GAP_X
    cells.push(cellAt(c, i, grid.x + (grid.w - rowW) / 2 + col * tileW * (1 + GAP_X), top + r * (cellH + tileW * gapY), tileW))
  }
  return { cells, columns: cols, headings, rules: [] }
}

// ── Circle: rings round the middle, a wreath ───────────────────────────────

function circleLayout(c: Ctx): Placed {
  const { n, o, grid, ratio, labelRoom } = c
  const cx = grid.x + grid.w / 2, cy = grid.y + grid.h / 2
  const R = Math.min(grid.w, grid.h) / 2
  if (n <= 1) {
    const tw = Math.min(grid.w, grid.h / (ratio + labelRoom)) * 0.6
    return { cells: n ? [cellAt(c, 0, cx - tw / 2, cy - tw * (ratio + labelRoom) / 2, tw)] : [], columns: 0, headings: [], rules: [] }
  }
  /** A flag's footprint (tile and name) for a tile width, and the circle it fits in. */
  const foot = (tw: number) => {
    const bw = o.labels ? tw * 1.12 : tw, bh = tw * (ratio + labelRoom)
    // Round flags without names are their own circle; anything else, the circle round its box.
    const d = o.shape === "circle" && !o.labels ? tw : Math.hypot(bw, bh)
    return { bw, bh, d, pitch: d * 1.14 }
  }
  // The middle stays open (a wreath), unless there are only a few flags.
  const hole = n > 8 ? R * 0.24 : 0
  /** The rings for a tile width, outside in: radius and how many flags each holds. */
  const ringsFor = (tw: number) => {
    const { d, pitch } = foot(tw)
    const rings: { r: number; cap: number }[] = []
    for (let r = R - d / 2; r >= Math.max(hole, pitch / 2) - 1e-9 && r > 0; r -= pitch) {
      const cap = Math.floor(Math.PI / Math.asin(Math.min(1, pitch / (2 * r))) + 1e-9)
      if (cap < 3) break
      rings.push({ r, cap })
    }
    return rings
  }
  const fits = (tw: number) => ringsFor(tw).reduce((a, r) => a + r.cap, 0) >= n
  const tw = largest(1, R * 2 / Math.max(1, Math.hypot(1, ratio + labelRoom)), fits)
  const all = ringsFor(tw)
  // The fewest outer rings that hold them, the flags shared out by each ring's room.
  const used: { r: number; cap: number }[] = []
  for (let k = 0, sum = 0; k < all.length && sum < n; k++) { used.push(all[k]); sum += all[k].cap }
  const capSum = used.reduce((a, r) => a + r.cap, 0)
  const counts = used.map(r => Math.min(r.cap, Math.floor(n * r.cap / capSum)))
  for (let k = 0, left = n - counts.reduce((a, b) => a + b, 0); left > 0; k = (k + 1) % used.length) {
    if (counts[k] < used[k].cap) { counts[k]++; left-- }
  }
  const { bh } = foot(tw)
  const cells: Cell[] = []
  let i = 0
  used.forEach((ring, k) => {
    const m = counts[k]
    for (let j = 0; j < m; j++, i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * j) / m + (k % 2 ? Math.PI / m : 0)
      const px = cx + ring.r * Math.cos(a), py = cy + ring.r * Math.sin(a)
      cells.push(cellAt(c, i, px - tw / 2, py - bh / 2, tw))
    }
  })
  return { cells, columns: 0, headings: [], rules: [] }
}

// ── Bands: one long band per group, its name at the start ─────────────────

function bandsLayout(c: Ctx, groups: LayoutGroup[] | null): Placed {
  const { n, o, grid, ratio, labelRoom, short, measure, bg } = c
  const gapY = o.labels ? 0.08 : GAP_X * 0.75
  const named = !!groups && groups.some(g => g.label)
  const lSize = Math.round(short * 0.0135)
  const lFont = font(700, lSize, TEXT_FONT)
  const lineH = lSize * 1.2
  // The names' column: as wide as the longest name, at most a fifth of the poster.
  const colW = named ? Math.min(grid.w * 0.2, Math.max(...groups!.map(g => g.label.split(/\s+/).reduce((a, w) => Math.max(a, measure(w, lFont)), measure(g.label, lFont))))) : 0
  const colGap = named ? short * 0.02 : 0
  const labels = named ? groups!.map(g => wrapText(g.label, colW, lFont, measure, 3)) : []
  const flagsW = grid.w - colW - colGap
  const hair = Math.max(1, Math.round(short * 0.0007))
  const colsFor = (tw: number) => Math.max(1, Math.floor((flagsW + tw * GAP_X) / (tw * (1 + GAP_X)) + 1e-9))
  const bandGap = (tw: number) => Math.max(tw * 0.32, short * 0.012)
  /** Each band's flags (a group's, or a row's when there are no groups). */
  const bandsFor = (tw: number) => (groups && named ? groups.map(g => g.count)
    : Array.from({ length: Math.ceil(n / colsFor(tw)) }, (_, k) => Math.min(colsFor(tw), n - k * colsFor(tw))))
  const bandH = (count: number, k: number, tw: number) => {
    const rows = Math.ceil(count / colsFor(tw))
    const h = rows * tw * (ratio + labelRoom) + (rows - 1) * tw * gapY
    return Math.max(h, named ? (labels[k]?.length ?? 1) * lineH : 0)
  }
  const totalH = (tw: number) => {
    const bands = bandsFor(tw)
    return bands.reduce((a, cnt, k) => a + bandH(cnt, k, tw), 0) + (bands.length - 1) * bandGap(tw)
  }
  const tw = largest(1, Math.min(flagsW, grid.h / Math.max(0.01, ratio + labelRoom)), v => totalH(v) <= grid.h)
  const cols = colsFor(tw)
  const bands = bandsFor(tw)
  const cells: Cell[] = []
  const headings: TextBlock[] = []
  const rules: Rule[] = []
  let y = grid.y + Math.max(0, (grid.h - totalH(tw)) / 2)
  let i = 0
  const left = grid.x + colW + colGap
  bands.forEach((count, k) => {
    if (k) {
      const gap = bandGap(tw)
      rules.push({ x: grid.x, y: Math.round(y + gap / 2 - hair / 2), w: grid.w, h: hair, color: bg.edge })
      y += gap
    }
    if (named) {
      const lines = labels[k]
      headings.push({ lines, x: grid.x, y: y + Math.max(0, (tw * ratio - lines.length * lineH) / 2), size: lSize, lineH, font: lFont, color: bg.ink, align: "left" })
    }
    for (let j = 0; j < count; j++, i++) {
      const r = Math.floor(j / cols), col = j % cols
      cells.push(cellAt(c, i, left + col * tw * (1 + GAP_X), y + r * tw * (ratio + labelRoom + gapY), tw))
    }
    y += bandH(count, k, tw)
  })
  return { cells, columns: cols, headings, rules }
}

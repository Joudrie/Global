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
export type BackgroundId = "paper" | "white" | "navy" | "black"
export interface Background { id: BackgroundId; label: string; bg: string; ink: string; soft: string; edge: string; tile: string }
/** The poster's backgrounds: its color, the text's, the quieter text's, the
 *  hairline around each flag (so a white flag shows on white) and a
 *  contained flag's tile. Poster colors, not the app's. */
export const BACKGROUNDS: Background[] = [
  { id: "paper", label: msg("Cream"), bg: "#F4EEE1", ink: "#1F2A33", soft: "#5D6670", edge: "#00000026", tile: "#EAE2D0" },
  { id: "white", label: msg("White"), bg: "#FFFFFF", ink: "#1B1B1B", soft: "#5F5F5F", edge: "#00000026", tile: "#F1F1F1" },
  { id: "navy", label: msg("Navy"), bg: "#14213D", ink: "#F4EEE1", soft: "#B9C0CC", edge: "#FFFFFF33", tile: "#1E2D4F" },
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
  /** Columns, or 0 for automatic (as many as make the flags largest). */
  columns: number
  labels: boolean
  title: string
  subtitle: string
  background: BackgroundId
}
export const DEFAULT_OPTIONS: PosterOptions = {
  paper: "18x24", landscape: false, shape: "rect", fit: "true", columns: 0, labels: true, title: "", subtitle: "", background: "paper",
}

export interface TextBlock { lines: string[]; x: number; y: number; size: number; lineH: number; font: string; color: string; align: "center" | "left" }
export interface Cell {
  /** The tile (the flag's box: 3:2 for rectangles, square otherwise). */
  x: number; y: number; w: number; h: number
  /** The flag inside the tile (for true proportions: its own shape, centered). */
  fx: number; fy: number; fw: number; fh: number
  label?: TextBlock
}
export interface PosterLayout {
  w: number; h: number
  margin: number
  background: Background
  title?: TextBlock
  subtitle?: TextBlock
  cells: Cell[]
  columns: number
  credits?: TextBlock
  footer: TextBlock
  /** The grid's area, between the header and the footer. */
  grid: { x: number; y: number; w: number; h: number }
}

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

/**
 * The layout for `n` flags with these options. `names` gives each flag's
 * label; `aspect` its proportions (true-proportion rectangles); `credits`
 * the line of image credits, if any (placed above the footer).
 */
export function layoutPoster(n: number, o: PosterOptions, names: (i: number) => string, aspect: Aspects, measure: Measure = roughMeasure, credits = ""): PosterLayout {
  const { w: W, h: H } = exportSize(o.paper, o.landscape)
  const bg = backgroundOf(o.background)
  const short = Math.min(W, H)
  // At least half an inch from every edge: printers trim a little.
  const margin = Math.max(Math.round(short * 0.055), POSTER_DPI / 2)
  const innerW = W - margin * 2
  let y = margin

  // Title and subtitle, centered, up to two lines each.
  let title: TextBlock | undefined
  if (o.title.trim()) {
    const size = Math.round(short * 0.058)
    const f = font(800, size, TITLE_FONT)
    const lines = wrapText(o.title, innerW, f, measure, 2)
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
  if (title || subtitle) y += short * 0.04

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
  const ratio = tileRatio(o.shape)
  // Gaps and label room, as shares of a tile's width.
  const gapX = 0.16
  const labelLines = 2
  const labelSize = 0.085
  const labelRoom = o.labels ? labelSize * (0.5 + labelLines * 1.2) : 0
  const gapY = o.labels ? 0.08 : gapX
  /** The tile width that fits `cols` columns. */
  const widthFor = (cols: number) => {
    const rows = Math.ceil(n / cols)
    const byW = grid.w / (cols + (cols - 1) * gapX)
    const byH = grid.h / (rows * (ratio + labelRoom) + (rows - 1) * gapY)
    return Math.min(byW, byH)
  }
  let cols = Math.max(1, Math.min(n || 1, Math.round(o.columns) || 0))
  if (!o.columns) {
    let best = 0
    for (let c = 1; c <= Math.max(1, n); c++) {
      const tw = widthFor(c)
      if (tw > best + 0.01) { best = tw; cols = c }
    }
  }
  const tileW = Math.max(1, widthFor(cols))
  const tileH = tileW * ratio
  const rows = Math.ceil(n / cols)
  const cellH = tileH + tileW * labelRoom
  const blockH = rows * cellH + (rows - 1) * tileW * gapY
  const top = grid.y + Math.max(0, (grid.h - blockH) / 2)
  const lSize = Math.max(8, tileW * labelSize)
  const lFont = font(600, lSize, TEXT_FONT)
  const cells: Cell[] = []
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols
    const inRow = r === rows - 1 ? n - r * cols : cols
    const rowW = inRow * tileW + (inRow - 1) * tileW * gapX
    const x = grid.x + (grid.w - rowW) / 2 + c * tileW * (1 + gapX)
    const yy = top + r * (cellH + tileW * gapY)
    let fx = x, fy = yy, fw = tileW, fh = tileH
    if (o.shape === "rect" && o.fit === "true") {
      // The flag's own proportions inside the 3:2 tile, on its bottom line, centered.
      const a = aspect(i) || 1.5
      if (a > 1.5) { fh = tileW / a; fy = yy + (tileH - fh) / 2 } else { fw = tileH * a; fx = x + (tileW - fw) / 2 }
    } else if (o.shape === "rect" && o.fit === "fill") {
      // Every flag 3:2, but a square or upright one (Switzerland, Nepal) keeps its shape.
      const a = aspect(i) || 1.5
      if (a < 1.2) { fw = tileH * a; fx = x + (tileW - fw) / 2 }
    } else if (o.shape === "square" && o.fit === "fit") {
      const a = aspect(i) || 1.5
      const pad = tileW * 0.08
      const box = tileW - pad * 2
      if (a >= 1) { fw = box; fh = box / a } else { fh = box; fw = box * a }
      fx = x + (tileW - fw) / 2; fy = yy + (tileH - fh) / 2
    }
    const cell: Cell = { x, y: yy, w: tileW, h: tileH, fx, fy, fw, fh }
    if (o.labels) {
      const name = names(i)
      const lines = wrapText(name, tileW * 1.12, lFont, measure, labelLines)
      cell.label = { lines, x: x + tileW / 2, y: yy + tileH + lSize * 0.45, size: lSize, lineH: lSize * 1.2, font: lFont, color: bg.ink, align: "center" }
    }
    cells.push(cell)
  }
  return { w: W, h: H, margin, background: bg, title, subtitle, cells, columns: cols, credits: creditBlock, footer, grid }
}

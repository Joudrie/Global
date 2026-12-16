// Poster Maker's export (components/PosterMakerScreen.tsx): draws the poster
// at print size and writes a PNG and a PDF (utils/posterEncode.ts).
//
// Phones run out of memory on a print-size canvas, so nothing here holds the
// whole picture: the flags are fetched once (their files, a few at a time),
// then the poster is drawn a band of rows at a time on one small canvas, each
// band's flags decoded only while they're drawn, and each band's rows go
// straight to the compressor. A flag that can't be fetched or decoded (a
// server that doesn't allow drawing its pictures on a canvas, a dead file) is
// left out, and the poster is laid out again without it.
import type { PosterLayout, Cell, TextBlock, Shape, Fit } from "./posterLayout"
import { PosterEncoder } from "./posterEncode"
import { paintTexture, rgbOf } from "./posterTexture"
import { familyOf } from "./posterSort"
import type { Family } from "./posterSort"

/** A flag's picture, fetched: an SVG's text or a raster's file, and its proportions. */
export interface FlagSource { svg?: string; blob?: Blob; aspect: number }

/** The root <svg> tag's numbers: its width, height and viewBox, where it has them. */
function svgBox(text: string): { w: number; h: number; viewBox: [number, number, number, number] | null } | null {
  const tag = /<svg\b[^>]*>/i.exec(text)?.[0]
  if (!tag) return null
  const attr = (name: string) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1]
  const vb = attr("viewBox")?.trim().split(/[\s,]+/).map(Number)
  const viewBox = vb && vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0 ? vb as [number, number, number, number] : null
  // Only plain numbers (and px, pt, mm…) count as a size; a percentage doesn't.
  // A size in inches, mm or points is turned into CSS pixels: read as a bare
  // number, "5in" framed a 5 × 3 corner of the flag (Cascadia printed as a blue tile).
  const PX: Record<string, number> = { in: 96, cm: 96 / 2.54, mm: 96 / 25.4, pt: 96 / 72, pc: 16 }
  const size = (v?: string) => (v && !v.includes("%") ? parseFloat(v) * (PX[/[a-z]+\s*$/i.exec(v)?.[0].trim().toLowerCase() ?? ""] ?? 1) : NaN)
  const w = size(attr("width")), h = size(attr("height"))
  return { w, h, viewBox }
}

/** The SVG's text with its size set to w × h pixels, drawn to fill it. */
function sizedSvg(text: string, w: number, h: number): string {
  const box = svgBox(text)
  return text.replace(/<svg\b[^>]*>/i, tag => {
    let t = tag.replace(/\s(width|height|preserveAspectRatio)\s*=\s*["'][^"']*["']/gi, "")
    if (!box?.viewBox && Number.isFinite(box?.w) && Number.isFinite(box?.h)) t = t.replace(/<svg\b/i, `<svg viewBox="0 0 ${box!.w} ${box!.h}"`)
    return t.replace(/<svg\b/i, `<svg width="${Math.round(w)}" height="${Math.round(h)}" preserveAspectRatio="none"`)
  })
}

/** A Commons Special:FilePath link → the file's own address on upload.wikimedia.org,
 *  which a canvas may draw (the redirect in between doesn't allow it). From
 *  the Commons API (CORS-open); unchanged when it doesn't answer. */
async function drawableUrl(url: string, signal?: AbortSignal): Promise<string> {
  const file = /^https?:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?#]+)/.exec(url)?.[1]
  if (!file) return url
  try {
    const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", redirects: "1", prop: "imageinfo", iiprop: "url", titles: `File:${decodeURIComponent(file)}` })
    const json = await (await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { signal })).json() as { query?: { pages?: { imageinfo?: { url?: string }[] }[] } }
    return json.query?.pages?.[0]?.imageinfo?.[0]?.url ?? url
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e
    return url
  }
}

/** An SVG without what would stop a canvas from being read: a <foreignObject>
 *  (Inkscape's text fallbacks; Chrome marks the canvas "tainted" once one is
 *  drawn, and the export can't read its rows back) and pictures it links from
 *  elsewhere (an SVG drawn as a picture never loads them anyway). */
export function canvasSafeSvg(svg: string): string {
  return svg
    .replace(/<foreignObject\b[^>]*\/>/gi, "")
    .replace(/<foreignObject\b[\s\S]*?<\/foreignObject\s*>/gi, "")
    .replace(/<image\b[^>]*\bhref\s*=\s*["'](?:https?:)?\/\/[^"']*["'][^>]*?(?:\/>|>[\s\S]*?<\/image\s*>)/gi, "")
}

/** Fetches a flag's picture and works out its proportions; null when it can't be used. */
export async function fetchFlag(url: string, signal?: AbortSignal): Promise<FlagSource | null> {
  try {
    const res = await fetch(await drawableUrl(url, signal), { mode: "cors", signal })
    if (!res.ok) return null
    const type = res.headers.get("content-type") ?? ""
    if (type.includes("svg") || /\.svg(\?|$)/i.test(url)) {
      const svg = canvasSafeSvg(await res.text())
      const box = svgBox(svg)
      if (!box) return null
      const aspect = box.viewBox ? box.viewBox[2] / box.viewBox[3] : box.w / box.h
      if (!Number.isFinite(aspect) || aspect <= 0) return { svg, aspect: 1.5 }
      return { svg, aspect }
    }
    const blob = await res.blob()
    const bmp = await createImageBitmap(blob)
    const aspect = bmp.width / bmp.height
    bmp.close()
    return { blob, aspect: Number.isFinite(aspect) && aspect > 0 ? aspect : 1.5 }
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e
    return null
  }
}

type Drawable = HTMLImageElement | ImageBitmap
/** The picture, decoded at about the size it's drawn (an SVG is drawn sharp at any size). */
async function decode(src: FlagSource, w: number, h: number): Promise<Drawable> {
  if (src.blob) return createImageBitmap(src.blob)
  // At least the box's size, in the flag's own proportions (it's cropped or fitted when drawn).
  const dw = Math.max(1, Math.ceil(Math.max(w, h * src.aspect)))
  const dh = Math.max(1, Math.ceil(dw / src.aspect))
  const url = URL.createObjectURL(new Blob([sizedSvg(src.svg!, dw, dh)], { type: "image/svg+xml" }))
  try {
    const img = new Image()
    img.decoding = "async"
    img.src = url
    await img.decode()
    return img
  } finally {
    // The decoded picture stays usable once its address is gone.
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}
const sizeOf = (d: Drawable) => ("naturalWidth" in d ? { w: d.naturalWidth, h: d.naturalHeight } : { w: d.width, h: d.height })

function drawText(ctx: CanvasRenderingContext2D, b: TextBlock) {
  ctx.font = b.font
  ctx.fillStyle = b.color
  ctx.textAlign = b.align
  ctx.textBaseline = "top"
  b.lines.forEach((line, i) => ctx.fillText(line, b.x, b.y + i * b.lineH))
}
const textBottom = (b: TextBlock) => b.y + b.lines.length * b.lineH + b.size

/** Draws one flag in its cell: cropped, fitted or stretched by the options, with a hairline round it. */
function drawFlag(ctx: CanvasRenderingContext2D, img: Drawable, c: Cell, shape: Shape, fit: Fit, edge: string, tile: string, unit: number) {
  const { w: iw, h: ih } = sizeOf(img)
  const line = Math.max(1, unit * 0.0012)
  ctx.save()
  if (shape === "circle") {
    const r = c.w / 2
    ctx.beginPath()
    ctx.arc(c.x + r, c.y + r, r, 0, Math.PI * 2)
    ctx.clip()
    coverInto(ctx, img, iw, ih, c.x, c.y, c.w, c.h)
    ctx.restore()
    ctx.beginPath()
    ctx.arc(c.x + r, c.y + r, r - line / 2, 0, Math.PI * 2)
    ctx.strokeStyle = edge; ctx.lineWidth = line; ctx.stroke()
    return
  }
  if (shape === "square" && fit === "fit") {
    ctx.fillStyle = tile
    ctx.fillRect(c.x, c.y, c.w, c.h)
  }
  if (shape === "square" && fit === "crop") coverInto(ctx, img, iw, ih, c.fx, c.fy, c.fw, c.fh)
  else ctx.drawImage(img, 0, 0, iw, ih, c.fx, c.fy, c.fw, c.fh)
  ctx.restore()
  ctx.strokeStyle = edge; ctx.lineWidth = line
  ctx.strokeRect(c.fx + line / 2, c.fy + line / 2, c.fw - line, c.fh - line)
}
/** Draws the picture over the box, cropped to it from the middle. */
function coverInto(ctx: CanvasRenderingContext2D, img: Drawable, iw: number, ih: number, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / iw, h / ih)
  const sw = w / s, sh = h / s
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h)
}

/** Draws the rows y0…y1 of the poster (in its pixels) onto ctx, scaled by `scale`; `image(i)` decodes flag i. */
async function drawBand(ctx: CanvasRenderingContext2D, L: PosterLayout, shape: Shape, fit: Fit, y0: number, y1: number, scale: number,
  image: (i: number, c: Cell) => Promise<Drawable | null>) {
  ctx.setTransform(scale, 0, 0, scale, 0, -y0 * scale)
  if (L.texture !== "none") {
    // The paper's texture, worked out for these rows' pixels (utils/posterTexture.ts).
    const cw = ctx.canvas.width, ch = Math.min(ctx.canvas.height, Math.ceil((y1 - y0) * scale))
    const img = ctx.createImageData(cw, ch)
    paintTexture(img.data, cw, ch, rgbOf(L.background.bg), L.texture, L.w, L.h, 0, y0, 1 / scale)
    ctx.putImageData(img, 0, 0)
  } else {
    ctx.fillStyle = L.background.bg
    ctx.fillRect(0, y0, L.w, y1 - y0)
  }
  const unit = Math.min(L.w, L.h)
  for (const r of L.rules) if (r.y < y1 && r.y + r.h > y0) { ctx.fillStyle = r.color; ctx.fillRect(r.x, r.y, r.w, r.h) }
  for (const b of [L.title, L.subtitle, L.credits, L.footer, ...L.headings]) if (b && b.y < y1 && textBottom(b) > y0) drawText(ctx, b)
  for (let i = 0; i < L.cells.length; i++) {
    const c = L.cells[i]
    const bottom = c.label ? textBottom(c.label) : c.y + c.h
    if (c.y >= y1 || bottom <= y0) continue
    if (c.y < y1 && c.y + c.h > y0) {
      const img = await image(i, c)
      if (img) drawFlag(ctx, img, c, shape, fit, L.background.edge, L.background.tile, unit)
    }
    if (c.label) drawText(ctx, c.label)
  }
}

/** Waits for the poster's fonts, so the canvas doesn't draw the fallback. */
export async function loadFonts(L: PosterLayout) {
  if (typeof document === "undefined" || !document.fonts) return
  const fonts = new Set([L.title, L.subtitle, L.credits, L.footer, L.cells[0]?.label, L.headings[0]].filter((b): b is TextBlock => !!b).map(b => b.font))
  await Promise.all([...fonts].map(f => document.fonts.load(f, "Flags Ąę Ünï 123").catch(() => [])))
}

export interface RenderProgress { done: number; total: number }

/** The poster at full size, as a PNG and a PDF. `sources[i]` is flag i's picture. */
export async function renderPoster(L: PosterLayout, shape: Shape, fit: Fit, sources: FlagSource[],
  opts: { dpi: number; page: { w: number; h: number }; title: string; signal?: AbortSignal; onProgress?: (p: RenderProgress) => void }): Promise<{ png: Blob; pdf: Blob }> {
  await loadFonts(L)
  // About 4 million pixels a band: 16 MB of canvas, well inside any phone's limit.
  const bandH = Math.max(64, Math.min(L.h, Math.floor(4_000_000 / L.w)))
  const canvas = document.createElement("canvas")
  canvas.width = L.w
  canvas.height = bandH
  const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true }) as CanvasRenderingContext2D | null
  if (!ctx) throw new Error("no canvas")
  ctx.imageSmoothingQuality = "high"
  const enc = new PosterEncoder(L.w, L.h)
  const bands = Math.ceil(L.h / bandH)
  const cache = new Map<number, Drawable>()
  const image = async (i: number, c: Cell) => {
    let d = cache.get(i)
    if (!d) {
      try { d = await decode(sources[i], c.fw, c.fh) } catch { return null }
      cache.set(i, d)
    }
    return d
  }
  for (let b = 0; b < bands; b++) {
    if (opts.signal?.aborted) throw new DOMException("cancelled", "AbortError")
    const y0 = b * bandH, y1 = Math.min(L.h, y0 + bandH)
    await drawBand(ctx, L, shape, fit, y0, y1, 1, image)
    const data = ctx.getImageData(0, 0, L.w, y1 - y0).data
    await enc.addRows(data, y1 - y0)
    // Flags wholly above the next band are done: let their pictures go.
    for (const [i, d] of cache) {
      const c = L.cells[i]
      if (c.y + c.h <= y1) { if ("close" in d) d.close(); cache.delete(i) }
    }
    opts.onProgress?.({ done: b + 1, total: bands })
    // Let the page breathe (the progress bar, a Cancel tap) between bands.
    await new Promise(r => setTimeout(r, 0))
  }
  for (const d of cache.values()) if ("close" in d) d.close()
  canvas.width = canvas.height = 1
  return enc.finish({ dpi: opts.dpi, page: opts.page, title: opts.title })
}

/** A small copy of the poster (`width` pixels wide) as a PNG, for sharing. */
export async function renderPreview(L: PosterLayout, shape: Shape, fit: Fit, sources: (FlagSource | null)[], width: number): Promise<Blob> {
  await loadFonts(L)
  const scale = width / L.w
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(L.w * scale)
  canvas.height = Math.round(L.h * scale)
  const ctx = canvas.getContext("2d", { alpha: false }) as CanvasRenderingContext2D | null
  if (!ctx) throw new Error("no canvas")
  ctx.imageSmoothingQuality = "high"
  await drawBand(ctx, L, shape, fit, 0, L.h, scale, async (i, c) => {
    const s = sources[i]
    if (!s) return null
    try { return await decode(s, c.fw * scale, c.fh * scale) } catch { return null }
  })
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error("no blob"))), "image/png"))
}

/** A picture's colors, measured: each color family's share of the flag
 *  (0–1), largest first, families under 3% left out. For flags the data has
 *  no colors for (utils/posterSort.ts → dataColors). */
export async function measureColors(src: FlagSource): Promise<[Family, number][]> {
  const w = 48, h = Math.max(8, Math.round(48 / (src.aspect || 1.5)))
  const img = await decode(src, w, h)
  try {
    const canvas = document.createElement("canvas")
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return []
    const { w: iw, h: ih } = sizeOf(img)
    ctx.drawImage(img, 0, 0, iw, ih, 0, 0, w, h)
    const data = ctx.getImageData(0, 0, w, h).data
    const tally = new Map<Family, number>()
    let total = 0
    for (let p = 0; p < data.length; p += 4) {
      // Transparent pixels (a shaped flag's surroundings) aren't the flag's.
      if (data[p + 3] < 128) continue
      const f = familyOf(data[p], data[p + 1], data[p + 2])
      tally.set(f, (tally.get(f) ?? 0) + 1)
      total++
    }
    return [...tally].map(([f, k]) => [f, k / (total || 1)] as [Family, number]).filter(([, k]) => k >= 0.03).sort((a, b) => b[1] - a[1])
  } finally {
    if ("close" in img) img.close()
  }
}

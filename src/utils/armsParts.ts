// Edits editable coats of arms (public/arms-svg/<code>.svg, listed in
// src/data/armsParts.ts) as text: hide parts, recolour them, preview one.
// Pure string functions, no DOM or React, so they run the same in the browser,
// in workers and in tests.
//
// The files are written by scripts/arms/parts.mjs in a fixed shape:
//   line 1      <svg … viewBox="x y w h" …>
//   [line 2]    <defs>…</defs>                       shared clip paths, masks, filters
//   one line per part segment:
//               <g data-part="<id>" data-main="#rrggbb" data-bbox="x y w h">…</g>
//   last line   </svg>
// A part can have several segments (its shapes are painted between other
// parts'). Every shape and gradient stop carries its own colour as
// fill="#rrggbb", stroke="#rrggbb" or stop-color="#rrggbb", so recolouring is
// a replacement of exact values within the part's lines.

/** What to do to a coat of arms. Colours are "#rgb" or "#rrggbb". */
export interface ArmsEdits {
  /** Part ids to leave out. */
  hidden?: string[]
  /**
   * Per part id: a map of colour → colour ("#d52b1e" → "#0055a4"), or one
   * colour, which replaces the part's main colour (`fills[0]` in the data,
   * `data-main` in the file) and leaves outlines and details alone.
   * The key "*" applies its map to every part ("all red to blue"); a part's
   * own entry wins for the colours it names.
   */
  recolor?: Record<string, Record<string, string> | string>
}

const PART_LINE = /^<g data-part="([^"]+)"/
const COLOUR_ATTR = /\b(fill|stroke|stop-color|data-main)="(#[0-9a-f]{6})"/g

/** "#ABC" → "#aabbcc"; anything that isn't a hex colour → null. */
export function normalizeColour(c: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim())
  if (!m) return null
  const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1]
  return `#${h.toLowerCase()}`
}

function colourMap(edit: Record<string, string> | undefined): Map<string, string> {
  const map = new Map<string, string>()
  for (const [from, to] of Object.entries(edit ?? {})) {
    const f = normalizeColour(from), t = normalizeColour(to)
    if (f && t) map.set(f, t)
  }
  return map
}

/** The part id of a part line, or null for the header, defs and closing tag. */
const partOf = (line: string): string | null => PART_LINE.exec(line)?.[1] ?? null

/** Returns the SVG with `edits` applied. Unknown part ids are ignored. */
export function applyPartEdits(svgText: string, edits: ArmsEdits): string {
  const hidden = new Set(edits.hidden ?? [])
  const recolor = edits.recolor ?? {}
  const everywhere = typeof recolor['*'] === 'object' ? colourMap(recolor['*']) : new Map<string, string>()
  const out: string[] = []
  for (const line of svgText.split('\n')) {
    const id = partOf(line)
    if (id === null) { out.push(line); continue }
    if (hidden.has(id)) continue
    const own = recolor[id]
    const map = new Map(everywhere)
    if (typeof own === 'string') {
      const main = /data-main="(#[0-9a-f]{6})"/.exec(line)?.[1]
      const to = normalizeColour(own)
      if (main && to) map.set(main, to)
    } else for (const [f, t] of colourMap(own)) map.set(f, t)
    out.push(map.size ? line.replace(COLOUR_ATTR, (m, attr: string, c: string) => map.has(c) ? `${attr}="${map.get(c)}"` : m) : line)
  }
  return out.join('\n')
}

/** The bounding box of a part ([x, y, width, height]), from its first line. */
export function partBox(svgText: string, partId: string): [number, number, number, number] | null {
  const line = svgText.split('\n').find(l => partOf(l) === partId)
  const m = line && /data-bbox="([^"]+)"/.exec(line)
  if (!m) return null
  const v = m[1].split(' ').map(Number)
  return v.length === 4 && v.every(Number.isFinite) ? [v[0], v[1], v[2], v[3]] : null
}

/**
 * An SVG of one part alone, cropped to it (with a little margin), for the
 * parts list's thumbnails. Null when the file has no such part.
 */
export function partPreview(svgText: string, partId: string, margin = 0.04): string | null {
  const box = partBox(svgText, partId)
  if (!box) return null
  const lines = svgText.split('\n')
  const pad = Math.max(box[2], box[3]) * margin
  const vb = [box[0] - pad, box[1] - pad, box[2] + 2 * pad, box[3] + 2 * pad].map(v => +v.toFixed(3))
  const head = lines[0]
    .replace(/viewBox="[^"]*"/, `viewBox="${vb.join(' ')}"`)
    .replace(/ width="[^"]*"/, ` width="${Math.max(1, Math.round(vb[2]))}"`)
    .replace(/ height="[^"]*"/, ` height="${Math.max(1, Math.round(vb[3]))}"`)
  const keep = lines.slice(1).filter(l => l.startsWith('<defs>') || partOf(l) === partId)
  return [head, ...keep, '</svg>'].join('\n')
}

/** The part ids in a file, in paint order (each once). */
export function partIds(svgText: string): string[] {
  const ids: string[] = []
  for (const line of svgText.split('\n')) {
    const id = partOf(line)
    if (id !== null && !ids.includes(id)) ids.push(id)
  }
  return ids
}

/**
 * The distinct colours a coat of arms paints with ("#rrggbb"), most used
 * first, so the UI can offer "change all red to blue" (recolor["*"]).
 * Pass edited text to list what is left after edits.
 */
export function armsColours(svgText: string): string[] {
  const count = new Map<string, number>()
  for (const line of svgText.split('\n')) {
    if (partOf(line) === null) continue
    for (const m of line.matchAll(/\b(?:fill|stroke|stop-color)="(#[0-9a-f]{6})"/g)) count.set(m[1], (count.get(m[1]) ?? 0) + 1)
  }
  return [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c)
}

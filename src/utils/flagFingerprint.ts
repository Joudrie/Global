// A flag's "fingerprint" for Flag Studio's twin finder ("Looks 92% like
// Chad"): the flag drawn small and stretched to 3:2, so a 1:1 or 2:1 flag
// compares on its pattern and colours rather than its shape, then averaged
// into a 24 × 16 grid of colours in OKLab, where equal distances look equally
// different. Two fingerprints compare cell by cell.
//
// The real flags' fingerprints are made once by scripts/flags/fingerprints.mjs
// (src/data/flagFingerprints.ts); the studio makes one for the flag being
// designed. Both go through fingerprintFromPixels, so an untouched template
// matches its own flag at 100%. Pure functions: no DOM, no data.

export const GRID_W = 24, GRID_H = 16
export const CELLS = GRID_W * GRID_H
/** The size a flag is drawn at before it's averaged: 10 × 10 pixels a cell. */
export const RASTER_W = 240, RASTER_H = 160

/** CELLS colours, each [L, a, b] in OKLab, row by row from the top left. */
export type Fingerprint = Float32Array

const toLinear = (v: number) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const LIN = Array.from({ length: 256 }, (_, i) => toLinear(i))
const toByte = (c: number) => Math.max(0, Math.min(255, Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))))

/** Linear sRGB to OKLab (Björn Ottosson's matrices). */
function linToLab(r: number, g: number, b: number, out: Float32Array | number[], at: number) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  out[at] = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
  out[at + 1] = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
  out[at + 2] = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
}

function labToHex(L: number, a: number, b: number): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ]
  return rgb.map(c => toByte(Math.max(0, Math.min(1, c))).toString(16).padStart(2, "0")).join("")
}

/** The fingerprint of a flag's pixels (RGBA, as a canvas gives them), w × h.
 *  See-through pixels (Nepal's corners) count as white, the way the page shows them. */
export function fingerprintFromPixels(rgba: ArrayLike<number>, w: number, h: number): Fingerprint {
  const sum = new Float64Array(CELLS * 3), n = new Float64Array(CELLS)
  for (let y = 0; y < h; y++) {
    const row = Math.min(GRID_H - 1, Math.floor(y * GRID_H / h)) * GRID_W
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, a = rgba[i + 3] / 255
      const c = row + Math.min(GRID_W - 1, Math.floor(x * GRID_W / w))
      sum[c * 3] += LIN[rgba[i]] * a + 1 - a
      sum[c * 3 + 1] += LIN[rgba[i + 1]] * a + 1 - a
      sum[c * 3 + 2] += LIN[rgba[i + 2]] * a + 1 - a
      n[c]++
    }
  }
  const fp = new Float32Array(CELLS * 3)
  for (let c = 0; c < CELLS; c++) {
    const k = n[c]
    if (k) linToLab(sum[c * 3] / k, sum[c * 3 + 1] / k, sum[c * 3 + 2] / k, fp, c * 3)
    else linToLab(1, 1, 1, fp, c * 3) // a picture smaller than the grid: white
  }
  return fp
}

const dist2 = (a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number) => {
  const dl = a[i] - b[j], da = a[i + 1] - b[j + 1], db = a[i + 2] - b[j + 2]
  return dl * dl + da * da + db * db
}

// ── Storing ────────────────────────────────────────────────────────────────
// A fingerprint is stored as its own small palette (up to 16 colours, picked
// so every cell is close to one) and one hex digit per cell naming its colour:
// "rrggbb…|0012…". A flag's main colours come through exactly; only a few
// cells on an edge or inside a crest move to the nearest colour kept.

const MAX_COLOURS = 16
const CLOSE = 0.012 // OKLab distance under which two cell colours count as one

export function encodeFingerprint(fp: Fingerprint): string {
  const at = (c: number) => c * 3
  // Start from the colour most cells share, then keep adding the cell least
  // like any colour so far, until every cell is close to one.
  const counts = new Map<string, { n: number; c: number }>()
  for (let c = 0; c < CELLS; c++) {
    const key = [0, 1, 2].map(k => Math.round(fp[at(c) + k] / CLOSE)).join()
    const e = counts.get(key)
    if (e) e.n++
    else counts.set(key, { n: 1, c })
  }
  const first = [...counts.values()].sort((a, b) => b.n - a.n || a.c - b.c)[0].c
  let pal: number[][] = [[fp[at(first)], fp[at(first) + 1], fp[at(first) + 2]]]
  const nearest = (c: number) => {
    let best = 0, bd = Infinity
    pal.forEach((p, k) => { const d = dist2(fp, at(c), p, 0); if (d < bd) { bd = d; best = k } })
    return { k: best, d: Math.sqrt(bd) }
  }
  while (pal.length < MAX_COLOURS) {
    let far = -1, fd = CLOSE
    for (let c = 0; c < CELLS; c++) { const { d } = nearest(c); if (d > fd) { fd = d; far = c } }
    if (far < 0) break
    pal.push([fp[at(far)], fp[at(far) + 1], fp[at(far) + 2]])
  }
  // A few rounds of k-means settle each colour on the middle of its cells.
  for (let round = 0; round < 4; round++) {
    const acc = pal.map(() => [0, 0, 0, 0])
    for (let c = 0; c < CELLS; c++) {
      const { k } = nearest(c)
      for (let j = 0; j < 3; j++) acc[k][j] += fp[at(c) + j]
      acc[k][3]++
    }
    pal = pal.map((p, k) => (acc[k][3] ? [acc[k][0] / acc[k][3], acc[k][1] / acc[k][3], acc[k][2] / acc[k][3]] : p))
  }
  const hex = pal.map(p => labToHex(p[0], p[1], p[2])).join("")
  // Colours are stored as hex, so cells pick from the colours as stored.
  pal = decodePalette(hex)
  let idx = ""
  for (let c = 0; c < CELLS; c++) idx += nearest(c).k.toString(16)
  return `${hex}|${idx}`
}

function decodePalette(hex: string): number[][] {
  const out: number[][] = []
  for (let i = 0; i + 6 <= hex.length; i += 6) {
    const v = [0, 2, 4].map(k => LIN[parseInt(hex.slice(i + k, i + k + 2), 16)])
    const lab = [0, 0, 0]
    linToLab(v[0], v[1], v[2], lab, 0)
    out.push(lab)
  }
  return out
}

export function decodeFingerprint(s: string): Fingerprint {
  const [hex, idx] = s.split("|")
  const pal = decodePalette(hex)
  const fp = new Float32Array(CELLS * 3)
  for (let c = 0; c < CELLS; c++) {
    const p = pal[parseInt(idx[c], 16)] ?? pal[0]
    fp[c * 3] = p[0]; fp[c * 3 + 1] = p[1]; fp[c * 3 + 2] = p[2]
  }
  return fp
}

// ── Comparing ──────────────────────────────────────────────────────────────
// Flags are told apart by their colours' families and where they go, much
// more than by exact shades: Indonesia's red and Monaco's are one flag to
// anyone, a blue and a green never are. In each cell:
//  - lightness counts half: a light and a dark blue are closer than a blue
//    and a green, though OKLab alone puts them further apart;
//  - two shades of one colour (a difference under SHADE_LO) count a quarter,
//    two different colours (over SHADE_HI) in full, with a smooth step between.
// The average over the flag is how much of it differs. A symbol is small but
// it's what you notice, so the cells that differ most (a symbol's worth) count
// again, up to a cap: any clear mark counts, whatever its size. That's what
// makes a star on Chad's flag a cousin of Chad's (81%), not its twin.

const L_WEIGHT = 0.5
const SHADE_LO = 0.06, SHADE_HI = 0.14, SHADE_SHARE = 0.25
const SPOT_CELLS = 16, SPOT_WEIGHT = 0.6, SPOT_CAP = 0.1

const cellDiff = (d: number) => {
  const t = Math.max(0, Math.min(1, (d - SHADE_LO) / (SHADE_HI - SHADE_LO)))
  return d * (SHADE_SHARE + (1 - SHADE_SHARE) * t * t * (3 - 2 * t))
}

const diffs = new Float64Array(CELLS)
/** How different two flags look (0 = identical; two random flags are about 0.3 apart).
 *  `mirror` compares `a` flipped left to right: a flag's back, which is how
 *  Ireland and Côte d'Ivoire are the same flag. */
export function fingerprintDistance(a: Fingerprint, b: Fingerprint, mirror = false): number {
  let sum = 0
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const c = y * GRID_W + x, i = c * 3, j = (y * GRID_W + (mirror ? GRID_W - 1 - x : x)) * 3
      const dl = (a[i] - b[j]) * L_WEIGHT, da = a[i + 1] - b[j + 1], db = a[i + 2] - b[j + 2]
      sum += diffs[c] = cellDiff(Math.sqrt(dl * dl + da * da + db * db))
    }
  }
  diffs.sort()
  let spot = 0
  for (let k = CELLS - SPOT_CELLS; k < CELLS; k++) spot += diffs[k]
  return sum / CELLS + SPOT_WEIGHT * Math.min(SPOT_CAP, spot / SPOT_CELLS)
}

// A distance as a percentage: 100 for the same flag, 50 at HALF. Chad and
// Romania come out at 99, Indonesia and Monaco 97, Moldova and Romania 76 (a
// coat of arms apart), France and Italy 54, two flags picked at random about 28.
const HALF = 0.16, STEEP = 1.6
/** A mirrored match is the flag's back: it ranks just behind the same flag the right way round. */
const MIRROR_COST = 0.012

export const distanceToScore = (d: number) => Math.round(100 / (1 + (Math.max(0, d) / HALF) ** STEEP))

/** How much `a` looks like `b`, 0–100, straight on or mirrored, whichever is closer. */
export function similarity(a: Fingerprint, b: Fingerprint): { score: number; mirrored: boolean; distance: number } {
  const straight = fingerprintDistance(a, b), back = fingerprintDistance(a, b, true) + MIRROR_COST
  const mirrored = back < straight, distance = mirrored ? back : straight
  return { score: distanceToScore(distance), mirrored, distance }
}

// What the score means for NAVA's fifth rule, "Be distinctive or be related".
export const TWIN_COPY = 90, TWIN_RELATED = 75
export const twinVerdict = (score: number): "copy" | "related" | "distinctive" =>
  score >= TWIN_COPY ? "copy" : score >= TWIN_RELATED ? "related" : "distinctive"

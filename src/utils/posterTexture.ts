// Poster Maker's paper textures (utils/posterLayout.ts → PosterOptions.texture):
// paper grain, linen and vintage parchment, made from seeded noise, never
// pictures, so they cost nothing to download and need no license.
//
// Each texture is a function of the poster's own pixels (x, y at 150 dpi)
// and a fixed seed, so any part of it can be drawn on its own: the export
// draws a band of rows at a time (utils/posterRender.ts), the preview the
// whole poster scaled down, and both get the same paper. paintTexture()
// fills a block of pixels with the background color, shaded by the texture.
//
// Fast enough for a phone at print size (tens of millions of pixels): the
// slow, soft part (blotches, the vintage edges) is worked out every LATTICE
// pixels and blended in between; the grain is looked up in a seeded table.

export type TextureId = "none" | "grain" | "linen" | "vintage"
export const TEXTURE_IDS: TextureId[] = ["none", "grain", "linen", "vintage"]

/** Each texture's seed: fixed, so every poster with it gets the same paper. */
export const TEXTURE_SEEDS: Record<TextureId, number> = { none: 0, grain: 0x1e3779b1, linen: 0x05ebca6b, vintage: 0x42b2ae35 }

/** A number 0 ≤ h < 1 from two whole numbers and a seed, spread evenly. */
export function hash2(x: number, y: number, seed: number): number {
  let h = (Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ seed) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}
const smooth = (t: number) => t * t * (3 - 2 * t)
/** Smooth noise (−0.5…0.5) with features `cell` pixels apart. */
function valueNoise(x: number, y: number, cell: number, seed: number): number {
  const gx = x / cell, gy = y / cell
  const ix = Math.floor(gx), iy = Math.floor(gy)
  const fx = smooth(gx - ix), fy = smooth(gy - iy)
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5
}

/** The grain: a seeded 256 × 256 table of specks (−0.5…0.5), repeating every 256 specks. */
const GRAIN = new Map<number, Float32Array>()
function grainTable(seed: number): Float32Array {
  let g = GRAIN.get(seed)
  if (!g) {
    g = new Float32Array(65536)
    for (let i = 0; i < 65536; i++) g[i] = hash2(i & 255, i >> 8, seed) - 0.5
    GRAIN.set(seed, g)
  }
  return g
}
/** The soft part's grid: worked out exactly every LATTICE poster pixels. */
export const LATTICE = 8

/** The soft part of a texture at a poster pixel, exactly: [shade, age]. */
function softExact(kind: TextureId, x: number, y: number, W: number, H: number, unit: number, seed: number): [number, number] {
  if (kind === "grain") return [valueNoise(x, y, unit * 0.025, seed ^ 0x51ed27) * 0.03, 0]
  if (kind === "linen") return [valueNoise(x, y, unit * 0.05, seed ^ 0x51ed27) * 0.025, 0]
  // Vintage: blotchy parchment, browner and darker toward the edges.
  const big = valueNoise(x, y, unit * 0.11, seed ^ 0x68e31da4)
  const mid = valueNoise(x, y, unit * 0.03, seed ^ 0x35297a4d)
  const vx = Math.abs(x / W - 0.5) * 2, vy = Math.abs(y / H - 0.5) * 2
  const r = Math.sqrt(Math.sqrt(vx ** 4 + vy ** 4))
  const edge = r <= 0.62 ? 0 : r >= 1.04 ? 1 : smooth((r - 0.62) / 0.42)
  return [big * 0.07 + mid * 0.04 - edge * 0.16, Math.min(1, edge * 0.85 + Math.max(0, big) * 0.5)]
}

/** The specks' and threads' share of a texture's shade at a poster pixel. */
const FINE = { none: 0, grain: 0.05, linen: 0.015, vintage: 0.035 }
const threadOf = (unit: number) => Math.max(2, unit / 700)
const speckOf = (unit: number) => Math.max(1, Math.round(unit / 1600))

const AGED = [122, 88, 44]
/**
 * Fills `out` (RGBA, `w` × `h` pixels) with the background `bg` ([r, g, b])
 * shaded by the texture. Pixel (i, j) of the block is poster pixel
 * (x0 + i·step, y0 + j·step): step 1 for the export's bands, more for a
 * smaller copy (which then works the soft part out at each pixel). W, H: the
 * poster's size.
 */
export function paintTexture(out: Uint8ClampedArray, w: number, h: number, bg: [number, number, number], kind: TextureId,
  W: number, H: number, x0 = 0, y0 = 0, step = 1) {
  const [r, g, b] = bg
  if (kind === "none") {
    for (let p = 0; p < w * h * 4; p += 4) { out[p] = r; out[p + 1] = g; out[p + 2] = b; out[p + 3] = 255 }
    return
  }
  const unit = Math.min(W, H), seed = TEXTURE_SEEDS[kind]
  const table = grainTable(seed), sp = speckOf(unit), th = threadOf(unit), fine = FINE[kind]
  // The threads' shade per column (linen), worked out once per block.
  const cols = new Float32Array(w)
  const gx = new Int32Array(w)
  for (let i = 0; i < w; i++) {
    const x = x0 + i * step
    gx[i] = Math.floor(x / sp) & 255
    if (kind === "linen") cols[i] = (hash2(Math.floor(x / th), 2, seed) - 0.5) * 0.045
  }
  // The soft part: on the lattice (step 1), else exactly at each pixel.
  const onLattice = step === 1
  const LW = Math.floor((x0 + w) / LATTICE) - Math.floor(x0 / LATTICE) + 2
  const lx0 = Math.floor(x0 / LATTICE)
  let rowA = -1, softA: Float32Array | null = null, softB: Float32Array | null = null
  const latticeRow = (ly: number) => {
    const s = new Float32Array(LW * 2)
    for (let k = 0; k < LW; k++) {
      const [d, a] = softExact(kind, (lx0 + k) * LATTICE, ly * LATTICE, W, H, unit, seed)
      s[k * 2] = d; s[k * 2 + 1] = a
    }
    return s
  }
  for (let j = 0; j < h; j++) {
    const y = y0 + j * step
    const gy = (Math.floor(y / sp) & 255) << 8
    const rowShade = kind === "linen" ? (hash2(Math.floor(y / th), 1, seed) - 0.5) * 0.045 : 0
    let fy = 0
    if (onLattice) {
      const ly = Math.floor(y / LATTICE)
      if (ly !== rowA) {
        softA = ly === rowA + 1 && softB ? softB : latticeRow(ly)
        softB = latticeRow(ly + 1)
        rowA = ly
      }
      fy = (y - rowA * LATTICE) / LATTICE
    }
    for (let i = 0; i < w; i++) {
      const x = x0 + i * step
      let soft: number, age: number
      if (onLattice) {
        const k = Math.floor(x / LATTICE) - lx0, fx = (x - (lx0 + k) * LATTICE) / LATTICE
        const A = softA!, B = softB!
        const k2 = k * 2
        soft = (A[k2] * (1 - fx) + A[k2 + 2] * fx) * (1 - fy) + (B[k2] * (1 - fx) + B[k2 + 2] * fx) * fy
        age = (A[k2 + 1] * (1 - fx) + A[k2 + 3] * fx) * (1 - fy) + (B[k2 + 1] * (1 - fx) + B[k2 + 3] * fx) * fy
      } else {
        const s = softExact(kind, x, y, W, H, unit, seed)
        soft = s[0]; age = s[1]
      }
      const d = soft + table[gy | gx[i]] * fine + rowShade + cols[i]
      // Lighter or darker by d (a little more on dark paper, where a share shows less), then aged.
      const kk = 1 + d, add = d * 36, mix = age * 0.28, keep = 1 - mix
      const at = (j * w + i) * 4
      out[at] = (r * kk + add) * keep + AGED[0] * mix
      out[at + 1] = (g * kk + add) * keep + AGED[1] * mix
      out[at + 2] = (b * kk + add) * keep + AGED[2] * mix
      out[at + 3] = 255
    }
  }
}

/** "#F4EEE1" → [244, 238, 225]. */
export const rgbOf = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Turning a flag into an enamel pin's maps: run once per country by
// scripts/pins/bake.mjs (in a browser), never in the app. The app loads what it
// wrote (public/pins/) and src/pins/view.ts draws it.
//
// The flag, at its official proportions, gets a metal frame all round. Borders
// between colours become raised metal lines, white becomes polished silver,
// each colour field a glossy enamel dome, and fine artwork (an eagle, a coat
// of arms) stays printed flat so it doesn't turn into a blob of metal. The
// pin's outline is the flag's own shape grown by the frame, so Nepal's pin is
// Nepal-shaped.
//
// Out:
//   color    RGBA: the face's colour; alpha is the pin's shape
//   surface  RGB: R height, G roughness, B metalness (three.js reads G and B)
//   shape    the outline, in canvas pixels, clockwise from the top left

export interface PinMaps {
  color: HTMLCanvasElement
  surface: HTMLCanvasElement
  shape: [number, number][]
  w: number
  h: number
}

/** The longer side of the maps, in pixels. */
export const PIN_SIDE = 1024

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = w; c.height = h; return c
}

/** The flag drawn with its longer side PIN_SIDE, trimmed to what it paints,
 *  with a margin for the frame. */
export async function flagCanvas(svg: string): Promise<{ c: HTMLCanvasElement; pad: number }> {
  const vb = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? "").split(/[\s,]+/).map(Number)
  let vw = vb[2], vh = vb[3]
  if (!(vw > 0 && vh > 0)) {
    // width="1e3" happens: read the whole number, units dropped
    vw = parseFloat(svg.match(/<svg[^>]*\swidth="([^"]+)"/)?.[1] ?? "") || 640
    vh = parseFloat(svg.match(/<svg[^>]*\sheight="([^"]+)"/)?.[1] ?? "") || 480
  }
  const inner = PIN_SIDE * 0.94
  const sc = inner / Math.max(vw, vh)
  const w0 = Math.round(vw * sc), h0 = Math.round(vh * sc)
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  const img = new Image(w0, h0)
  try {
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url })
  } finally { URL.revokeObjectURL(url) }
  const t = canvas(w0, h0)
  const tg = t.getContext("2d")!
  tg.drawImage(img, 0, 0, w0, h0)
  const a = tg.getImageData(0, 0, w0, h0).data
  let x0 = w0, y0 = h0, x1 = -1, y1 = -1
  for (let y = 0; y < h0; y++) for (let x = 0; x < w0; x++) {
    if (a[(y * w0 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  }
  if (x1 < 0) throw new Error("empty flag")
  const fw = x1 - x0 + 1, fh = y1 - y0 + 1
  const pad = Math.round(Math.max(fw, fh) * 0.03)
  const c = canvas(fw + pad * 2, fh + pad * 2)
  c.getContext("2d")!.drawImage(t, x0, y0, fw, fh, pad, pad, fw, fh)
  return { c, pad }
}

/** Chamfer distance to the nearest zero, in place (two passes). */
function distance(D: Float32Array, W: number, H: number): Float32Array {
  const d2 = Math.SQRT2
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let v = D[i]
    if (x > 0) v = Math.min(v, D[i - 1] + 1)
    if (y > 0) {
      v = Math.min(v, D[i - W] + 1)
      if (x > 0) v = Math.min(v, D[i - W - 1] + d2)
      if (x < W - 1) v = Math.min(v, D[i - W + 1] + d2)
    }
    D[i] = v
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; let v = D[i]
    if (x < W - 1) v = Math.min(v, D[i + 1] + 1)
    if (y < H - 1) {
      v = Math.min(v, D[i + W] + 1)
      if (x < W - 1) v = Math.min(v, D[i + W + 1] + d2)
      if (x > 0) v = Math.min(v, D[i + W - 1] + d2)
    }
    D[i] = v
  }
  return D
}

/** A mask's outer outline (Moore-neighbour tracing), simplified to within a pixel. */
export function outline(mask: Uint8Array, W: number, H: number): [number, number][] {
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1] // clockwise on screen
  const fg = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x] === 1
  let s = -1
  for (let i = 0; i < W * H; i++) if (mask[i]) { s = i; break }
  if (s < 0) return []
  const sx = s % W, sy = (s / W) | 0
  let px = sx, py = sy, bx = sx - 1, by = sy // came in from the west
  const pts: [number, number][] = [[px, py]]
  for (let guard = 0; guard < W * H; guard++) {
    let bi = 0
    for (; bi < 8; bi++) if (px + DX[bi] === bx && py + DY[bi] === by) break
    let found = false
    for (let k = 1; k <= 8; k++) {
      const d = (bi + k) % 8, nx = px + DX[d], ny = py + DY[d]
      if (fg(nx, ny)) {
        const pd = (bi + k - 1) % 8
        bx = px + DX[pd]; by = py + DY[pd]; px = nx; py = ny; found = true
        break
      }
    }
    if (!found || (px === sx && py === sy)) break
    pts.push([px, py])
  }
  // Ramer–Douglas–Peucker
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack: [number, number][] = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    let md = 0, mi = -1
    const [ax, ay] = pts[a], [bx2, by2] = pts[b], L = Math.hypot(bx2 - ax, by2 - ay) || 1
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((bx2 - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by2 - ay)) / L
      if (d > md) { md = d; mi = i }
    }
    if (md > 0.8) { keep[mi] = 1; stack.push([a, mi], [mi, b]) }
  }
  return pts.filter((_, i) => keep[i])
}

export function makePinMaps(src: HTMLCanvasElement, pad: number): PinMaps {
  const W = src.width, H = src.height, N = W * H
  const px = src.getContext("2d")!.getImageData(0, 0, W, H).data
  // The pin's body: the flag grown by the frame.
  const Df = new Float32Array(N)
  for (let i = 0; i < N; i++) Df[i] = px[i * 4 + 3] >= 128 ? 0 : 1e6
  distance(Df, W, H)
  const inside = new Uint8Array(N)
  for (let i = 0; i < N; i++) inside[i] = Df[i] <= pad ? 1 : 0
  // Metal: the frame (2), and white (1). Edges: where the colour changes.
  const metal = new Uint8Array(N), edge = new Uint8Array(N)
  const diff = (a: number, b: number) => Math.abs(px[a] - px[b]) + Math.abs(px[a + 1] - px[b + 1]) + Math.abs(px[a + 2] - px[b + 2])
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, p = i * 4
    if (px[p + 3] < 128) { metal[i] = 2; continue }
    if (x < W - 1 && px[p + 7] >= 128 && diff(p, p + 4) > 60) edge[i] = 1
    if (y < H - 1 && px[p + W * 4 + 3] >= 128 && diff(p, p + W * 4) > 60) edge[i] = 1
    if (px[p] > 225 && px[p + 1] > 225 && px[p + 2] > 225) metal[i] = 1
  }
  const D = new Float32Array(N)
  for (let i = 0; i < N; i++) D[i] = metal[i] || edge[i] ? 0 : 1e6
  distance(D, W, H)
  // Fine artwork is crowded with edges: nowhere near it is more than a few
  // pixels from one. It stays printed enamel.
  const F = Math.max(W, H), R2 = Math.round(F * 0.012)
  const tmp = new Float32Array(N), near = new Float32Array(N)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0
    for (let k = Math.max(0, x - R2); k <= Math.min(W - 1, x + R2); k++) if (D[y * W + k] > v) v = D[y * W + k]
    tmp[y * W + x] = v
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0
    for (let k = Math.max(0, y - R2); k <= Math.min(H - 1, y + R2); k++) if (tmp[k * W + x] > v) v = tmp[k * W + x]
    near[y * W + x] = v
  }
  const line = F * 0.0035, dome = F * 0.03
  const color = canvas(W, H), surface = canvas(W, H)
  const C = color.getContext("2d")!.createImageData(W, H)
  const S = surface.getContext("2d")!.createImageData(W, H)
  const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
  for (let i = 0; i < N; i++) {
    const p = i * 4
    let m = metal[i] ? 1 : 1 - sm((D[i] - line) / 1.2)
    let h: number
    if (metal[i] === 2) h = 1
    else if (near[i] < F * 0.007) { m = 0; h = 0.62 }
    else { const t = sm((D[i] - line) / dome); h = m * 0.92 + (1 - m) * (0.5 + 0.32 * t) }
    const r = px[p], g = px[p + 1], b = px[p + 2]
    // Enamel: a little deeper and more saturated than the printed flag.
    const L = (r + g + b) / 3
    const deep = (c: number) => 255 * Math.pow(Math.max(0, Math.min(255, L + (c - L) * 1.15)) / 255, 1.25)
    C.data[p] = m * 224 + (1 - m) * deep(r)
    C.data[p + 1] = m * 227 + (1 - m) * deep(g)
    C.data[p + 2] = m * 232 + (1 - m) * deep(b)
    C.data[p + 3] = inside[i] ? 255 : 0
    S.data[p] = Math.round(h * 255)
    S.data[p + 1] = Math.round(m * 38 + (1 - m) * 10)
    S.data[p + 2] = Math.round(m * 255)
    S.data[p + 3] = 255
  }
  color.getContext("2d")!.putImageData(C, 0, 0)
  surface.getContext("2d")!.putImageData(S, 0, 0)
  return { color, surface, shape: outline(inside, W, H), w: W, h: H }
}

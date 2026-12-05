// Flag Map: which area a map point is in, for taps (engine.ts). Pure, so
// scripts/flagmap.test.mjs can check it.
import type { AreaData, Box, LayerData } from "./types"
import { mapPoints, pick, type View } from "./globe"

/** A coarse grid over a layer's areas. */
export interface Grid { box: Box; n: number; cells: number[][] }
export function makeGrid(layer: LayerData): Grid {
  const n = Math.max(1, Math.min(32, Math.round(Math.sqrt(layer.areas.length))))
  const [x0, y0, x1, y1] = layer.box
  const cw = (x1 - x0) / n || 1, ch = (y1 - y0) / n || 1
  const cells: number[][] = Array.from({ length: n * n }, () => [])
  layer.areas.forEach((a, i) => {
    const cx0 = Math.max(0, Math.floor((a.box[0] - x0) / cw)), cx1 = Math.min(n - 1, Math.floor((a.box[2] - x0) / cw))
    const cy0 = Math.max(0, Math.floor((a.box[1] - y0) / ch)), cy1 = Math.min(n - 1, Math.floor((a.box[3] - y0) / ch))
    for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) cells[y * n + x].push(i)
  })
  return { box: layer.box, n, cells }
}
function inRing(pos: Float32Array, start: number, count: number, x: number, y: number): boolean {
  let inside = false
  for (let i = 0, j = count - 1; i < count; j = i++) {
    const xi = pos[(start + i) * 2], yi = pos[(start + i) * 2 + 1]
    const xj = pos[(start + j) * 2], yj = pos[(start + j) * 2 + 1]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
/** The area of `layer` under map point (x, y), or null. */
export function hitTest(layer: LayerData, grid: Grid, x: number, y: number): AreaData | null {
  const [x0, y0, x1, y1] = grid.box
  if (x < x0 || x > x1 || y < y0 || y > y1) return null
  const cx = Math.min(grid.n - 1, Math.floor(((x - x0) / (x1 - x0 || 1)) * grid.n))
  const cy = Math.min(grid.n - 1, Math.floor(((y - y0) / (y1 - y0 || 1)) * grid.n))
  const lx = x - layer.origin[0], ly = y - layer.origin[1]
  for (const i of grid.cells[cy * grid.n + cx]) {
    const a = layer.areas[i]
    if (x < a.box[0] || x > a.box[2] || y < a.box[1] || y > a.box[3]) continue
    for (const rings of a.polys) {
      if (!inRing(layer.ringPos, rings[0][0], rings[0][1], lx, ly)) continue
      let hole = false
      for (let r = 1; r < rings.length && !hole; r++) hole = inRing(layer.ringPos, rings[r][0], rings[r][1], lx, ly)
      if (!hole) return a
    }
  }
  return null
}

/** The area of `layer` under a point of the globe's screen, given in radii from
 *  its centre (u right, w up), and the map point it was found at; null off the
 *  globe or over water. Only the near side can be touched. A point near ±180°
 *  is tried a turn east and west too, where a country carried past the map's
 *  edge (Russia's Chukotka, Fiji's Lau Islands) has its land. */
export function hitGlobe(layer: LayerData, grid: Grid, view: View, u: number, w: number): { area: AreaData; at: [number, number] } | null {
  const ll = pick(view, u, w)
  if (!ll) return null
  for (const at of mapPoints(ll[0], ll[1])) {
    const area = hitTest(layer, grid, at[0], at[1])
    if (area) return { area, at }
  }
  return null
}

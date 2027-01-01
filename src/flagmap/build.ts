// Flag Map: one level's TopoJSON decoded and cut into what the GPU draws
// (triangles per landmass, border quads, at a few levels of detail) and what
// taps are tested against (rings). Run by the worker (worker.ts), off the main
// thread; pure, so scripts/flagmap.test.mjs can build a level too. With
// `globe`, a level also gets its globe's mesh (globe.ts): built only while the
// globe is shown, for the levels it shows.
import earcut from "earcut"
import { feature, mesh } from "topojson-client"
import { presimplify, simplify } from "topojson-simplify"
import type { Topology, GeometryCollection } from "topojson-specification"
import type { AreaData, AreaProps, Box, LayerData, Lod } from "./types"
import { fitOf, flagRects } from "./fit"
import { bandOf } from "./bands"
import { capOf, globeFlagRects, globeLod, layerFrame, mapToSphere } from "./globe"

/** A credit's Commons page, which the data gives without this (scripts/flagmap/geo.mjs). */
const COMMONS_PAGE = "https://commons.wikimedia.org/wiki/"

type Ring = number[][]
type Poly = Ring[]

function grow(a: Float32Array<ArrayBuffer>, n: number): Float32Array<ArrayBuffer> {
  if (n <= a.length) return a
  const b = new Float32Array(Math.max(n, a.length * 2))
  b.set(a)
  return b
}
function growU(a: Uint32Array<ArrayBuffer>, n: number): Uint32Array<ArrayBuffer> {
  if (n <= a.length) return a
  const b = new Uint32Array(Math.max(n, a.length * 2))
  b.set(a)
  return b
}

const polygons = (topo: Topology, obj: GeometryCollection<AreaProps>): Poly[][] =>
  feature(topo, obj).features.map(f => {
    const g = f.geometry
    return !g ? [] : g.type === "Polygon" ? [g.coordinates as Poly] : g.type === "MultiPolygon" ? (g.coordinates as Poly[]) : []
  })

/** Triangles and border quads for one simplification of the layer. Fills:
 *  the areas, then the patches; borders: the areas' only. */
function cut(topo: Topology, obj: GeometryCollection<AreaProps>, patchObj: GeometryCollection<AreaProps> | null, props: AreaProps[], ox: number, oy: number, box: Box, tol: number): { lod: Lod; segs: number[] } {
  let fillPos = new Float32Array(1 << 14), nPos = 0
  let fillIdx = new Uint32Array(1 << 15), nIdx = 0
  const shapes = polygons(topo, obj)
  if (patchObj) shapes.push(...polygons(topo, patchObj))
  const draws = shapes.map((polys, ai) => {
    const p = props[ai]
    const groups = polys.map((_, i) => p.fg?.[i] ?? 0)
    const order = polys.map((_, i) => i).sort((a, b) => groups[a] - groups[b])
    const out: [number, number, number][] = []
    for (const pi of order) {
      const poly = polys[pi]
      const flat: number[] = []
      const holes: number[] = []
      for (let r = 0; r < poly.length; r++) {
        if (r) holes.push(flat.length / 2)
        for (const pt of poly[r]) flat.push(pt[0] - ox, pt[1] - oy)
      }
      const tri = earcut(flat, holes, 2)
      if (!tri.length) continue
      const base = nPos / 2
      fillPos = grow(fillPos, nPos + flat.length)
      fillPos.set(flat, nPos)
      nPos += flat.length
      fillIdx = growU(fillIdx, nIdx + tri.length)
      const start = nIdx
      for (let i = 0; i < tri.length; i++) fillIdx[nIdx++] = base + tri[i]
      const g = groups[pi]
      const last = out[out.length - 1]
      if (last && last[0] === g && last[1] + last[2] === start) last[2] += tri.length
      else out.push([g, start, tri.length])
    }
    return out
  })

  // Borders: every arc once, as quads a vertex shader widens to a set number
  // of pixels; filed into a grid of tiles so the screen draws only what it sees.
  const G = 6
  const tw = (box[2] - box[0]) / G || 1, th = (box[3] - box[1]) / G || 1
  const tiles: number[][] = Array.from({ length: G * G }, () => [])
  const segs: number[] = [] // ax, ay, bx, by
  for (const l of mesh(topo, obj).coordinates) {
    for (let i = 0; i + 1 < l.length; i++) {
      const ax = l[i][0], ay = l[i][1], bx = l[i + 1][0], by = l[i + 1][1]
      if (ax === bx && ay === by) continue
      const tx = Math.min(G - 1, Math.max(0, Math.floor(((ax + bx) / 2 - box[0]) / tw)))
      const ty = Math.min(G - 1, Math.max(0, Math.floor(((ay + by) / 2 - box[1]) / th)))
      tiles[ty * G + tx].push(segs.length / 4)
      segs.push(ax, ay, bx, by)
    }
  }
  const nSeg = segs.length / 4
  const linePos = new Float32Array(nSeg * 4 * 7)
  const lineIdx = new Uint32Array(nSeg * 6)
  const lineTiles: Lod["lineTiles"] = []
  let v = 0, k = 0, q = 0
  for (const list of tiles) {
    if (!list.length) continue
    const first = k
    let b: Box = [Infinity, Infinity, -Infinity, -Infinity]
    for (const si of list) {
      const ax = segs[si * 4], ay = segs[si * 4 + 1], bx = segs[si * 4 + 2], by = segs[si * 4 + 3]
      b = [Math.min(b[0], ax, bx), Math.min(b[1], ay, by), Math.max(b[2], ax, bx), Math.max(b[3], ay, by)]
      const dx = bx - ax, dy = by - ay
      const len = Math.hypot(dx, dy)
      const tx = dx / len, ty = dy / len, nx = -ty, ny = tx
      // Corners (a, ±n, -t), (b, ±n, +t): the square ends close the joins.
      const corner = (x: number, y: number, s: number, e: number) => {
        linePos[v++] = x - ox; linePos[v++] = y - oy; linePos[v++] = nx * s; linePos[v++] = ny * s
        linePos[v++] = tx * e; linePos[v++] = ty * e; linePos[v++] = s
      }
      corner(ax, ay, 1, -1); corner(ax, ay, -1, -1); corner(bx, by, 1, 1); corner(bx, by, -1, 1)
      lineIdx[k++] = q; lineIdx[k++] = q + 1; lineIdx[k++] = q + 2
      lineIdx[k++] = q + 1; lineIdx[k++] = q + 3; lineIdx[k++] = q + 2
      q += 4
    }
    lineTiles.push([first, k - first, b[0], b[1], b[2], b[3]])
  }
  return { lod: { tol, fillPos: fillPos.slice(0, nPos), fillIdx: fillIdx.slice(0, nIdx), draws, linePos, lineIdx, lineTiles }, segs }
}

export function buildLayer(topo: Topology, globe = false): Omit<LayerData, "key"> {
  const obj = topo.objects.areas as GeometryCollection<AreaProps>
  const patchObj = (topo.objects.patches as GeometryCollection<AreaProps> | undefined) ?? null
  const nAreas = obj.geometries.length
  const props = [...obj.geometries, ...(patchObj?.geometries ?? [])].map(g => g.properties as AreaProps)
  const full = polygons(topo, obj)
  let box: Box = [Infinity, Infinity, -Infinity, -Infinity]
  for (const polys of full) for (const p of polys) for (const [x, y] of p[0]) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]
  const ox = box[0], oy = box[1]
  if (patchObj) full.push(...polygons(topo, patchObj))

  // Rings for taps, at full detail (patches too: a patch's box and label come from them).
  let ringPos = new Float32Array(1 << 14), nRing = 0
  // On a globe, each area's cap of the sphere, so only what can be seen is drawn.
  const caps = globe ? new Float64Array(full.length * 4) : null
  const all: AreaData[] = full.map((polys, ai) => {
    const p = props[ai]
    let abox: Box = [Infinity, Infinity, -Infinity, -Infinity]
    if (caps) {
      const pts = polys.flatMap(poly => poly[0].flatMap(([x, y]) => mapToSphere(x, y)))
      caps.set(capOf(pts, pts.length / 3), ai * 4)
    }
    const hit = polys.map(poly => {
      for (const [x, y] of poly[0]) abox = [Math.min(abox[0], x), Math.min(abox[1], y), Math.max(abox[2], x), Math.max(abox[3], y)]
      return poly.map(ring => {
        ringPos = grow(ringPos, nRing + ring.length * 2)
        const at: [number, number] = [nRing / 2, ring.length]
        for (const [x, y] of ring) { ringPos[nRing++] = x - ox; ringPos[nRing++] = y - oy }
        return at
      })
    })
    const groups = polys.map((_, i) => p.fg?.[i] ?? 0)
    return {
      id: p.id, name: p.n, ...(p.en ? { en: p.en } : {}), kids: p.k ?? null, box: abox, label: p.lp ?? null,
      // Where the flag is glued: worked out here from the shapes drawn (fit.ts), one rectangle per
      // landmass; only a flag of stripes (bands.ts) is stretched to fill it. On a globe, each
      // landmass's flag is placed likewise in its own plane (globe.ts → globeFlagRects).
      flag: p.f && p.fa ? {
        url: p.f, aspect: p.fa, rects: flagRects(polys, groups, p.fa, fitOf(p.f, bandOf(p.f))), credit: p.fc ? [COMMONS_PAGE + p.fc[0], ...p.fc.slice(1)] : null,
        ...(globe ? { globe: globeFlagRects(polys, groups, p.fa, bandOf(p.f)) } : {}),
      } : null,
      polys: hit,
      ...(p.p ? { parent: p.p } : {}),
    }
  })
  const areas = all.slice(0, nAreas), patches = all.slice(nAreas)

  // Levels of detail: full, then coarser for when the layer is seen from further out.
  // Every arc keeps its few most telling points, so no island vanishes.
  const pre = presimplify(topo as Parameters<typeof presimplify>[0])
  for (const arc of pre.arcs as unknown as number[][][]) {
    const keep = arc.map((p, i) => [p[2], i]).sort((a, b) => b[0] - a[0]).slice(0, 8)
    for (const [, i] of keep) arc[i][2] = Infinity
  }
  const size = Math.max(box[2] - box[0], box[3] - box[1])
  const cuts = [0, size / 3200, size / 800, size / 200].map(tol =>
    cut(tol ? (simplify(pre, tol * tol) as unknown as Topology) : topo, obj, patchObj, props, ox, oy, box, tol))
  const lods = cuts.map(c => c.lod)

  return {
    origin: [ox, oy], box, areas, patches, lods, ringPos: ringPos.slice(0, nRing),
    ...(caps ? {
      globe: cuts.map(c => globeLod(c.lod, c.segs, ox, oy, box, all.map(a => a.flag?.globe ?? null))),
      caps, frame: layerFrame(full.slice(0, nAreas).flat()),
    } : {}),
  }
}

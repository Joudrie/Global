// Flag Map: a level's geometry as the app loads it, shared by geo.mjs and
// country.mjs: features in map units (Equal Earth: project) → a simplified,
// quantized TopoJSON with each area's label point, flag placement and credit
// (build, finish), at the most detail that fits its size budget (fitted).
import { topology } from 'topojson-server'
import { presimplify, simplify, filter, planarRingArea } from 'topojson-simplify'
import { feature, quantize } from 'topojson-client'
import polylabel from 'polylabel'
import { flagPatches, landmassGroups, equalEarth, ringBox } from './match.mjs'

const r4 = v => Math.round(v * 1e4) / 1e4

export const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

/** A feature in longitude and latitude → in map units. `unwrap`: carry
 *  longitudes east of 90°E on west past 180° (only the US has any: the
 *  western Aleutians). */
export function project(f, unwrap = false) {
  const ring = r => r.map(([lon, lat]) => equalEarth(unwrap && lon > 90 ? lon - 360 : lon, lat))
  return { type: 'Feature', properties: f.properties, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(ring)) } }
}

export function bboxOf(features) {
  let b = [Infinity, Infinity, -Infinity, -Infinity]
  for (const f of features) for (const poly of polysOf(f.geometry)) for (const [x, y] of poly[0]) {
    b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]
  }
  return b
}

/** Features → a simplified, quantized topology with the object `areas` and,
 *  when there are any, `patches` (what shows through unflagged areas).
 *  `detail`: how far in the level is meant to be zoomed (larger keeps more).
 *  A small area (an island nation beside a continent) is kept in proportion
 *  to its own size, not the level's: it never melts into a blob, or vanishes.
 *  `span`: the level's size to measure all this by, where not its own box's;
 *  `specks`: the detail whose specks are dropped, where not `detail`'s (a
 *  level simplified further to fit its budget keeps the islands it had). */
export function build(features, detail = 1, patches = [], floor = false, maxQ = 1e5, span = null, specks = null) {
  const b = bboxOf(features)
  const size = span ?? Math.max(b[2] - b[0], b[3] - b[1])
  const eps = size / 6400 / detail                // ~½ px at 8× past fitting the screen
  // Fresh properties each time: finish() writes into them, and fitted() may build a level twice.
  const fresh = list => list.map(f => ({ ...f, properties: { ...f.properties } }))
  const objects = { areas: { type: 'FeatureCollection', features: fresh(features) } }
  if (patches.length) objects.patches = { type: 'FeatureCollection', features: fresh(patches) }
  let topo = presimplify(topology(objects))
  // Each area's own tolerance: the level's, or (with `floor`) finer for an area much smaller than the level.
  const geoms = Object.values(topo.objects).flatMap(o => o.geometries)
  const all = [...features, ...patches]
  // (An area's own size: the side of a square of its land, so a few islands
  // strewn over the sea count as small, which they are.)
  const epsOf = geoms.map((g, i) => {
    const own = Math.sqrt(polysOf(all[i].geometry).reduce((a, poly) => a + Math.abs(planarRingArea(poly[0])), 0))
    return floor && own > 0 && own < size / 100 ? Math.min(eps, own / 300 / detail) : eps
  })
  const arcEps = new Float64Array(topo.arcs.length).fill(eps)
  const ringsOf = g => (g.type === 'Polygon' ? g.arcs : g.type === 'MultiPolygon' ? g.arcs.flat() : [])
  const ringEps = new Map()
  // Each area's biggest piece is never a speck: no area vanishes (Brazil's smallest municipalities).
  const biggest = new Set()
  /** A ring's area, straight from its arcs (unquantized: absolute positions). */
  const ringArea = (t, ring) => {
    let a = 0
    for (const i of ring) {
      const arc = t.arcs[i < 0 ? ~i : i]
      const n = arc.length
      for (let k = 0; k + 1 < n; k++) {
        const p = arc[i < 0 ? n - 1 - k : k], q = arc[i < 0 ? n - 2 - k : k + 1]
        a += p[0] * q[1] - q[0] * p[1]
      }
    }
    return Math.abs(a / 2)
  }
  for (const g of geoms) {
    const outers = g.type === 'Polygon' ? [g.arcs[0]] : g.type === 'MultiPolygon' ? g.arcs.map(p => p[0]) : []
    let best = null, bestA = -1
    for (const r of outers) { const a = ringArea(topo, r); if (a > bestA) { bestA = a; best = r } }
    if (best) biggest.add(best)
  }
  geoms.forEach((g, i) => {
    for (const ring of ringsOf(g)) {
      ringEps.set(ring, epsOf[i])
      for (const a of ring) { const k = a < 0 ? ~a : a; arcEps[k] = Math.min(arcEps[k], epsOf[i]) }
    }
  })
  // Points of a finer area's arcs weigh more, so the one threshold keeps more of
  // them; and every arc keeps its three most telling points, so no island
  // collapses to nothing before the speck filter has weighed it.
  // Around a small, compact area (with `floor`: Singapore, Bahrain, a
  // microstate), every coast within its own width is kept as finely as the
  // area itself (Malaysia's across the strait from Singapore), so a coarse
  // coast never crosses it. (Island chains strewn over the sea are left out:
  // their box is no longer small.)
  const nearSmall = floor ? features.map((f, i) => {
    if (!(epsOf[i] < eps)) return null
    const bx = bboxOf([f]), m = Math.max(bx[2] - bx[0], bx[3] - bx[1])
    return m < size / 200 ? [bx[0] - m, bx[1] - m, bx[2] + m, bx[3] + m, epsOf[i]] : null
  }).filter(Boolean) : []
  topo.arcs.forEach((arc, k) => {
    const boost = (eps / arcEps[k]) ** 2
    if (boost > 1) for (const p of arc) p[2] *= boost
    if (nearSmall.length) {
      const ab = ringBox(arc)
      const hits = nearSmall.filter(h => h[0] <= ab[2] && ab[0] <= h[2] && h[1] <= ab[3] && ab[1] <= h[3] && h[4] < arcEps[k])
      if (hits.length) for (const p of arc) {
        let e = arcEps[k]
        for (const h of hits) if (p[0] >= h[0] && p[0] <= h[2] && p[1] >= h[1] && p[1] <= h[3]) e = Math.min(e, h[4])
        if (e < arcEps[k]) p[2] *= (arcEps[k] / e) ** 2
      }
    }
    for (const [, i] of arc.map((p, i) => [p[2], i]).sort((a, b) => b[0] - a[0]).slice(0, 3)) arc[i][2] = Infinity
  })
  topo = simplify(topo, eps * eps)
  // Drop specks: rings smaller than a few pixels at the deepest zoom of the area's own scale.
  const speck = detail / (specks ?? detail)
  topo = filter(topo, ring => {
    const e = (ringEps.get(ring) ?? eps) * speck
    return biggest.has(ring) || ringArea(topo, ring) >= (e * 4) ** 2
  })
  // Fine enough for the finest area, within reason (an island nation, not every speck).
  // (`maxQ`: the finest grid allowed. The first level spans the world and holds
  // the Vatican, half a kilometre across: it gets a finer grid than the rest.)
  const finest = Math.max(maxQ > 1e5 ? 4 * size / maxQ : eps / 8, Math.min(eps, ...epsOf))
  return quantize(topo, Math.min(maxQ, Math.max(1e4, Math.ceil(4 * size / finest))))
}

/** Every credit's Commons page starts with this; the files keep only the rest. */
export const COMMONS_PAGE = 'https://commons.wikimedia.org/wiki/'
/** Writes each area's (and patch's) flag placement and label point into the topology. */
export function finish(topo, flagOf) {
  for (const name of ['areas', 'patches']) if (topo.objects[name]) place(topo, topo.objects[name], flagOf)
  // A patch whose every ring was too small to keep at this level's zoom is dropped.
  if (topo.objects.patches) {
    topo.objects.patches.geometries = topo.objects.patches.geometries.filter(g => g.type)
    if (!topo.objects.patches.geometries.length) delete topo.objects.patches
  }
  return topo
}
function place(topo, obj, flagOf) {
  const fc = feature(topo, obj)
  obj.geometries.forEach((g, i) => {
    const f = fc.features[i]
    const polys = polysOf(f.geometry)
    const props = g.properties
    // Label: the point deepest inside the biggest piece.
    let best = null, bestA = -1
    for (const poly of polys) {
      const a = Math.abs(planarRingArea(poly[0]))
      if (a > bestA) { bestA = a; best = poly }
    }
    // (The rest of a county, outside its towns, `r`, is never labelled: it's no place's name.)
    if (best && !props.r) {
      // (A sliver too thin to have an inside: its first point. polylabel would never finish.)
      const p = bestA > 1e-10 ? polylabel(best, Math.sqrt(bestA) / 50) : best[0][0]
      props.lp = [r4(p[0]), r4(p[1])]
    }
    const flag = flagOf(props)
    if (flag && polys.length) {
      const groups = landmassGroups(polys.map(p => ringBox(p[0])), 0.03)
      props.f = flag.file
      props.fa = r4(flag.w / flag.h)
      if (Math.max(...groups) > 0) props.fg = groups
      // The credit: the Commons page (its name after COMMONS_PAGE, which the worker puts back), licence and author.
      if (flag.commons) props.fc = [flag.commons.replace(COMMONS_PAGE, ''), flag.licence, flag.author ?? ''].filter((v, j) => v || j < 2)
    }
  })
}

/** finish(build(…)) at the most detail that fits the budget (KB), giving up at
 *  a third of the detail (a sixth with `maxTries` 8), `step` less each try (as geo.mjs's). */
export function fitted(budget, features, detail, patches, flagOf, { maxTries = 5, floor = false, maxQ = 1e5, step = 0.8, log = '', span = null, specks = null } = {}) {
  for (let d = detail, tries = 0; ; d *= step, tries++) {
    const topo = finish(build(features, d, patches, floor, maxQ, span, specks), flagOf)
    const size = JSON.stringify(topo).length
    if (log) process.stderr.write(`${log}: detail ${d.toFixed(3)}, ${(size / 1024).toFixed(1)} KB\n`)
    if (size <= budget * 1024 || tries >= maxTries) return topo
  }
}

/** A level's area: its feature, flag and the areas one level down. */
export const node = (feature, flag, kids = []) => ({ id: feature.properties.id, feature, flag, kids })
/** What shows through a level's unflagged areas: each flagged descendant's
 *  shape, marked with the area it sits in. */
export const patchesOf = nodes => nodes.filter(n => !n.flag).flatMap(n => flagPatches(n).map(d =>
  ({ ...d.feature, properties: { id: d.id, n: d.feature.properties.n, ...(d.feature.properties.en ? { en: d.feature.properties.en } : {}), p: n.id } })))
/** A flag as a level's file has it (`f`, `fa`, `fc`), back as a node's flag. */
export const flagOfProps = p => (p.f ? { file: p.f, w: p.fa, h: 1, commons: p.fc ? COMMONS_PAGE + p.fc[0] : undefined, licence: p.fc?.[1], author: p.fc?.[2] } : null)

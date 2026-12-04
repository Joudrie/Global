// Flag Map: the map's geometry, from the US Census Bureau's cartographic
// boundary files (2023, 1:500,000, public domain: www2.census.gov/geo/tiger/GENZ2023).
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/geo.mjs
//
// Writes public/flagmap/geo/:
//   us.json         the nation: the lower 48, Alaska and Hawaii (the screen's first level)
//   states.json     the 50 states and DC, with their flags (src/data/challenges.ts)
//   c/<SS>.json     one state's counties
//   t/<SSCCC>.json  one county's towns (county subdivisions; TOWN_STATES only)
// Each is TopoJSON, simplified for the zoom it's seen at and quantized. Every
// area carries its name, its flag (scripts/flagmap/flags.json, from flags.mjs)
// and where the flag is glued: one rectangle in map units per landmass
// (match.mjs → flagPlacement), so the flag never moves when the map zooms.
// Layers (match.mjs → flagPatches): an area without a flag shows its flagged
// descendants through it, so each file also has a second object, `patches`:
// those descendants' shapes and flags, each with `p`, the id of the area it
// shows through. A state's file thus carries its flagged towns that sit in
// unflagged counties, and the state view needs nothing else.
//
// Everything here is rebuilt from flags.json and the Census files: re-run it
// after flags.mjs; never edit its output by hand.
// Also writes src/data/flagMapPoster.ts, the Play tile's outline of the lower 48.
//
// Map units: the usual US composite (d3's geoAlbersUsa: Albers equal-area,
// Alaska at 0.35 scale and Hawaii moved below the lower 48), scale 1070.
import fs from 'node:fs'
import path from 'node:path'
import shapefile from 'shapefile'
import { geoConicEqualArea } from 'd3-geo'
import { topology } from 'topojson-server'
import { presimplify, simplify, filter, filterWeight, planarRingArea } from 'topojson-simplify'
import { feature, merge, quantize } from 'topojson-client'
import polylabel from 'polylabel'
import { ROOT, MANIFEST, GEO_DIR, TOWN_STATES, STATE_FIPS, censusFile, imageSize } from './common.mjs'
import { flagPlacement, flagPatches } from './match.mjs'

const K = 1070, TX = 480, TY = 250
const lower48 = geoConicEqualArea().parallels([29.5, 45.5]).rotate([96, 0]).center([-0.6, 38.7]).scale(K).translate([TX, TY])
const alaska = geoConicEqualArea().rotate([154, 0]).center([-2, 58.5]).parallels([55, 65]).scale(K * 0.35).translate([TX - 0.307 * K, TY + 0.201 * K])
const hawaii = geoConicEqualArea().rotate([157, 0]).center([-3, 19.9]).parallels([8, 18]).scale(K).translate([TX - 0.205 * K, TY + 0.212 * K])
const projectionFor = st => (st === '02' ? alaska : st === '15' ? hawaii : lower48)
const r4 = v => Math.round(v * 1e4) / 1e4

async function readShp(base) {
  const src = await shapefile.open(base + '.shp', base + '.dbf')
  const out = []
  for (;;) {
    const r = await src.read()
    if (r.done) return out
    out.push(r.value)
  }
}

/** A Census feature in map units. */
function project(f, st) {
  const p = projectionFor(st)
  const ring = r => r.map(pt => p(pt))
  const g = f.geometry
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
  return { type: 'Feature', properties: f.properties, geometry: { type: 'MultiPolygon', coordinates: polys.map(poly => poly.map(ring)) } }
}

function bboxOf(features) {
  let b = [Infinity, Infinity, -Infinity, -Infinity]
  for (const f of features) for (const poly of f.geometry.coordinates) for (const [x, y] of poly[0]) {
    b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]
  }
  return b
}

/** Features → a simplified, quantized topology with the object `areas` and,
 *  when there are any, `patches` (what shows through unflagged areas).
 *  `detail`: how far in the level is meant to be zoomed (larger keeps more). */
function build(features, detail = 1, patches = []) {
  const b = bboxOf(features)
  const size = Math.max(b[2] - b[0], b[3] - b[1])
  const eps = size / 6400 / detail                // ~½ px at 8× past fitting the screen
  const objects = { areas: { type: 'FeatureCollection', features } }
  if (patches.length) objects.patches = { type: 'FeatureCollection', features: patches }
  let topo = topology(objects)
  topo = presimplify(topo)
  topo = simplify(topo, eps * eps)
  // Drop specks: rings smaller than a few pixels at the level's deepest zoom.
  topo = filter(topo, filterWeight(topo, (eps * 4) ** 2, planarRingArea))
  return quantize(topo, Math.min(1e5, Math.max(1e4, Math.ceil(4 * size / eps))))
}

/** Writes each area's (and patch's) flag placement and label point into the topology. */
function finish(topo, flagOf) {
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
    const polys = f.geometry ? (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) : []
    const props = g.properties
    // Label: the point deepest inside the biggest piece.
    let best = null, bestA = -1
    for (const poly of polys) {
      const a = Math.abs(planarRingArea(poly[0]))
      if (a > bestA) { bestA = a; best = poly }
    }
    if (best) {
      const p = polylabel(best, Math.sqrt(bestA) / 50)
      props.lp = [r4(p[0]), r4(p[1])]
    }
    const flag = flagOf(props)
    if (flag && polys.length) {
      const { groups, rects } = flagPlacement(polys.map(p => p[0]), flag.w / flag.h, 0.03)
      props.f = flag.file
      props.fa = r4(flag.w / flag.h)
      props.fr = rects.map(r => r.map(r4))
      if (rects.length > 1) props.fg = groups
      if (flag.commons) props.fc = [flag.commons, flag.licence, flag.author ?? ''].filter((v, j) => v || j < 2)
    }
  })
}

const write = (rel, topo) => {
  const file = path.join(GEO_DIR, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(topo))
  return fs.statSync(file).size
}

// ── flags ───────────────────────────────────────────────────────────────────
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const hosted = id => manifest[id] ?? null
const { CHALLENGE_CONTINENTS } = await import(path.join(ROOT, 'src/data/challenges.ts'))
const { commonsFlag } = await import(path.join(ROOT, 'src/data/flagUrl.ts'))
const usSubs = CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === 'US').subRegions
/** A flag already in the app (state flags, the US flag): its file under public/. */
function appFlag(url, commonsName) {
  if (!url?.startsWith('/')) throw new Error(`not self-hosted: ${url}`)
  const { w, h } = imageSize(path.join(ROOT, 'public', url))
  return { file: url.slice(1), w, h, commons: 'https://commons.wikimedia.org/wiki/File:' + commonsName.replace(/ /g, '_'), licence: 'Public domain' }
}
const STATE_FLAG_FILE = { 'us-ga': 'Flag of the State of Georgia.svg', 'us-dc': 'Flag of Washington, D.C..svg' }
const stateFlag = new Map()
for (const s of usSubs) {
  if (!s.flagUrl) continue
  const name = s.name === 'Washington, D.C.' ? 'District of Columbia' : s.name
  stateFlag.set(name, appFlag(s.flagUrl, STATE_FLAG_FILE[s.code] ?? `Flag of ${s.name}.svg`))
}
const US_FLAG = appFlag(commonsFlag('Flag_of_the_United_States.svg'), 'Flag of the United States.svg')

// ── counties and towns ──────────────────────────────────────────────────────
// Read first, then written: a county's file needs its towns (its patches).
/** A level's area: its feature, flag and the areas one level down. */
const node = (feature, flag, kids = []) => ({ id: feature.properties.id, feature, flag, kids })
const counties = await readShp(await censusFile('cb_2023_us_county_500k'))
const townsOf = new Map() // county GEOID → town nodes
for (const st of TOWN_STATES) {
  const subs = (await readShp(await censusFile(`cb_2023_${st}_cousub_500k`))).filter(f => f.properties.COUSUBFP !== '00000')
  for (const f of subs.sort((a, b) => a.properties.GEOID.localeCompare(b.properties.GEOID))) {
    const p = f.properties
    const c = p.STATEFP + p.COUNTYFP
    const g = project(f, st)
    g.properties = { id: p.GEOID, n: p.NAME }
    if (!townsOf.has(c)) townsOf.set(c, [])
    townsOf.get(c).push(node(g, hosted(p.GEOID)))
  }
}
const countiesOf = new Map() // state FIPS → county nodes
for (const st of STATE_FIPS) {
  if (st === '11') continue // DC is its own last level
  countiesOf.set(st, counties.filter(f => f.properties.STATEFP === st)
    .sort((a, b) => a.properties.GEOID.localeCompare(b.properties.GEOID))
    .map(f => {
      const p = f.properties
      const g = project(f, st)
      g.properties = { id: p.GEOID, n: p.NAMELSAD, k: townsOf.has(p.GEOID) ? 1 : undefined }
      return node(g, hosted(p.GEOID), townsOf.get(p.GEOID) ?? [])
    }))
}

/** What shows through a level's unflagged areas: each flagged descendant's
 *  shape, marked with the area it sits in. */
const patchesOf = nodes => nodes.filter(n => !n.flag).flatMap(n => flagPatches(n).map(d =>
  ({ ...d.feature, properties: { id: d.id, n: d.feature.properties.n, p: n.id } })))
const flagById = new Map()
for (const list of [...countiesOf.values(), ...townsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// ── states and the nation ───────────────────────────────────────────────────
const sizes = {}
const states = (await readShp(await censusFile('cb_2023_us_state_500k')))
  .filter(f => STATE_FIPS.includes(f.properties.STATEFP))
  .sort((a, b) => a.properties.STATEFP.localeCompare(b.properties.STATEFP))
const stateFeatures = states.map(f => {
  const p = f.properties
  const g = project(f, p.STATEFP)
  g.properties = { id: p.STATEFP, n: p.NAME, k: p.STATEFP === '11' ? undefined : 1 }
  return g
})
for (const s of stateFeatures) if (!stateFlag.has(s.properties.n)) throw new Error(`no state flag: ${s.properties.n}`)
// Every state has a flag, so nothing shows through today; the rule still applies.
const stateNodes = stateFeatures.map(g => node(g, stateFlag.get(g.properties.n), countiesOf.get(g.properties.id) ?? []))
sizes['states.json'] = write('states.json', finish(build(stateFeatures, 1.5, patchesOf(stateNodes)),
  p => (p.id.length === 2 ? stateFlag.get(p.n) : flagById.get(p.id)) ?? null))

// The nation: the lower 48, Alaska and Hawaii, each merged from its states.
const full = topology({ s: { type: 'FeatureCollection', features: stateFeatures } }, 1e6)
const part = ids => ({ type: 'Feature', properties: { id: 'us', n: 'United States', k: 1 },
  geometry: merge(full, full.objects.s.geometries.filter(g => ids(g.properties.id))) })
const nation = [part(id => id !== '02' && id !== '15'), part(id => id === '02'), part(id => id === '15')]
sizes['us.json'] = write('us.json', finish(build(nation, 0.5), () => US_FLAG))

// The Play tile's art: the lower 48's outline, coarse.
{
  let t = topology({ a: { type: 'FeatureCollection', features: [nation[0]] } }, 1e5)
  t = presimplify(t)
  t = simplify(t, 12)
  t = filter(t, filterWeight(t, 60, planarRingArea))
  const g = feature(t, t.objects.a).features[0].geometry
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
  const b = bboxOf([{ geometry: { coordinates: polys } }])
  const d = polys.map(p => p.map(r => 'M' + r.map(([x, y]) => `${Math.round(x - b[0])} ${Math.round(y - b[1])}`).join('L') + 'Z').join('')).join('')
  const vb = `0 0 ${Math.ceil(b[2] - b[0])} ${Math.ceil(b[3] - b[1])}`
  fs.writeFileSync(path.join(ROOT, 'src/data/flagMapPoster.ts'),
    `// The lower 48's outline for Flag Map's tile on Play (components/GamePoster.tsx).\n` +
    `// Written by scripts/flagmap/geo.mjs from the Census Bureau's state boundaries.\n` +
    `export const FLAG_MAP_VIEWBOX = "${vb}"\nexport const FLAG_MAP_OUTLINE = "${d}"\n`)
}

// ── counties and towns: written ─────────────────────────────────────────────
let countyFlags = 0, countyAll = 0, patchAll = 0
for (const [st, list] of countiesOf) {
  countyAll += list.length
  const patches = patchesOf(list)
  const topo = finish(build(list.map(n => n.feature), 0.7, patches), p => flagById.get(p.id) ?? null)
  countyFlags += topo.objects.areas.geometries.filter(g => g.properties.f).length
  patchAll += topo.objects.patches?.geometries.length ?? 0
  sizes[`c/${st}.json`] = write(`c/${st}.json`, topo)
}

let townFlags = 0, townAll = 0
for (const [c, list] of townsOf) {
  townAll += list.length
  const topo = finish(build(list.map(n => n.feature), 0.8, patchesOf(list)), p => flagById.get(p.id) ?? null)
  townFlags += topo.objects.areas.geometries.filter(g => g.properties.f).length
  sizes[`t/${c}.json`] = write(`t/${c}.json`, topo)
}

const total = Object.values(sizes).reduce((a, b) => a + b, 0)
const kb = n => `${(n / 1024).toFixed(1)} KB`
console.log(`us.json ${kb(sizes['us.json'])}, states.json ${kb(sizes['states.json'])}`)
const group = pre => { const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, s]) => s); return `${v.length} files, ${kb(v.reduce((a, b) => a + b, 0))} (largest ${kb(Math.max(...v))})` }
console.log(`counties: ${group('c/')}; ${countyFlags} of ${countyAll} with a flag; ${patchAll} flagged towns showing through`)
console.log(`towns: ${group('t/')}; ${townFlags} of ${townAll} with a flag`)
console.log(`total ${kb(total)}`)

// Flag Map: the map's geometry, from the US Census Bureau's cartographic
// boundary files (2023, 1:500,000, public domain: www2.census.gov/geo/tiger/GENZ2023)
// and Statistics Canada's 2016 Census boundary files (via Natural Resources
// Canada's ftp.maps.canada.ca), clipped to the Atlas of Canada 1:1,000,000
// landmass (Natural Resources Canada), both Open Government Licence – Canada
// (common.mjs → statcanFeatures, which tries the 2021 files first).
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/geo.mjs
//
// Writes public/flagmap/geo/:
//   na.json              the first level: the United States (the lower 48, Alaska
//                        and Hawaii) and Canada, each with its national flag
//   states.json          the 50 states and DC, with their flags (src/data/challenges.ts)
//   c/<SS>.json          one state's counties
//   t/<SSCCC>.json       one county's towns (county subdivisions; TOWN_STATES only)
//   ca/provinces.json    Canada's 13 provinces and territories, with their flags (challenges.ts)
//   ca/d/<PR>.json       one province's census divisions (counties, regional
//                        municipalities, districts)
//   ca/s/<CDUID>.json    one census division's census subdivisions (municipalities)
// Each is TopoJSON, simplified for the zoom it's seen at and quantized. Every
// area carries its name, its flag (scripts/flagmap/flags.json, from flags.mjs),
// where the flag is glued (one rectangle in map units per landmass: match.mjs →
// flagPlacement, so the flag never moves when the map zooms) and, when there's
// a level below, its file (`k`). Canadian ids are "ca" + Statistics Canada's
// code ("ca35", "ca3520", "ca3520005"), so they never meet a US GEOID.
// Layers (match.mjs → flagPatches): an area without a flag shows its flagged
// descendants through it, so each file also has a second object, `patches`:
// those descendants' shapes and flags, each with `p`, the id of the area it
// shows through. A state's file thus carries its flagged towns that sit in
// unflagged counties, and the state view needs nothing else.
//
// Everything here is rebuilt from flags.json and the boundary files: re-run it
// after flags.mjs; never edit its output by hand.
// Also writes src/data/flagMapPoster.ts, the Play tile's outlines of both countries.
//
// Map units: one Albers equal-area conic for North America (standard parallels
// 50°N and 70°N, central meridian 96°W, scale 1070), so Alaska sits next to the
// Yukon where it belongs; only Hawaii is moved, as a small inset off California.
import fs from 'node:fs'
import path from 'node:path'
import shapefile from 'shapefile'
import { geoConicEqualArea } from 'd3-geo'
import { topology } from 'topojson-server'
import { presimplify, simplify, filter, filterWeight, planarRingArea } from 'topojson-simplify'
import { feature, merge, quantize } from 'topojson-client'
import polylabel from 'polylabel'
import { ROOT, MANIFEST, GEO_DIR, TOWN_STATES, STATE_FIPS, censusFile, statcanFeatures, imageSize } from './common.mjs'
import { flagPlacement, flagPatches, licenceOf } from './match.mjs'

const K = 1070, TX = 480, TY = 250
const PARALLELS = [50, 70]
const northAmerica = geoConicEqualArea().parallels(PARALLELS).rotate([96, 0]).center([0, 40]).scale(K).translate([TX, TY])
// Hawaii at its own scale, off southern California (no Mexico is drawn, so it's open water).
const HAWAII_AT = northAmerica([-121, 26.5])
const hawaii = geoConicEqualArea().rotate([157, 0]).center([-0.5, 20.4]).parallels([8, 18]).scale(K).translate(HAWAII_AT)
/** The projection for a state (its FIPS) or Canada ('ca'). */
const projectionFor = st => (st === '15' ? hawaii : northAmerica)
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

/** A boundary file's feature in map units. */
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

/** Size budgets in KB, so every file loads quickly on a phone: a level whose
 *  build comes out bigger is rebuilt with less detail until it fits.
 *  (Coastlines like British Columbia's or the Arctic islands would otherwise
 *  outweigh a whole state.) */
const BUDGET = { 'na.json': 100, 'states.json': 330, 'ca/provinces.json': 330, c: 240, t: 58, 'ca/d': 240, 'ca/s': 100 }
/** finish(build(…)) at the most detail that fits the budget, giving up at a third of the detail. */
function fitted(budget, features, detail, patches, flagOf) {
  for (let d = detail, tries = 0; ; d *= 0.8, tries++) {
    const topo = finish(build(features, d, patches), flagOf)
    if (JSON.stringify(topo).length <= budget * 1024 || tries >= 5) return topo
  }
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
// Licence and author of the app's own flags, where flags.mjs read their Commons page.
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/flagmap/commons.json'), 'utf8'))
const { CHALLENGE_CONTINENTS } = await import(path.join(ROOT, 'src/data/challenges.ts'))
const { commonsFlag } = await import(path.join(ROOT, 'src/data/flagUrl.ts'))
const country = code => CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === code)
/** A flag already in the app (state and province flags, the national flags): its file under public/. */
function appFlag(url, commonsName) {
  if (!url?.startsWith('/')) throw new Error(`not self-hosted: ${url}`)
  const { w, h } = imageSize(path.join(ROOT, 'public', url))
  const page = pages[commonsName]
  const lic = page ? licenceOf(page) : null
  return {
    file: url.slice(1), w, h, commons: 'https://commons.wikimedia.org/wiki/File:' + commonsName.replace(/ /g, '_'),
    licence: lic?.ok ? lic.licence : 'Public domain',
  }
}
const STATE_FLAG_FILE = { 'us-ga': 'Flag of the State of Georgia.svg', 'us-dc': 'Flag of Washington, D.C..svg' }
const stateFlag = new Map()
for (const s of country('US').subRegions) {
  if (!s.flagUrl) continue
  const name = s.name === 'Washington, D.C.' ? 'District of Columbia' : s.name
  stateFlag.set(name, appFlag(s.flagUrl, STATE_FLAG_FILE[s.code] ?? `Flag of ${s.name}.svg`))
}
const PROVINCE_FLAG_FILE = { 'ca-nt': 'Flag of the Northwest Territories.svg' }
const provinceFlag = new Map()
for (const s of country('CA').subRegions) provinceFlag.set(s.name, appFlag(s.flagUrl, PROVINCE_FLAG_FILE[s.code] ?? `Flag of ${s.name}.svg`))
const US_FLAG = appFlag(commonsFlag('Flag_of_the_United_States.svg'), 'Flag of the United States.svg')
const CA_FLAG = appFlag(commonsFlag('Flag_of_Canada.svg'), 'Flag of Canada.svg')

/** A level's area: its feature, flag and the areas one level down. */
const node = (feature, flag, kids = []) => ({ id: feature.properties.id, feature, flag, kids })
/** What shows through a level's unflagged areas: each flagged descendant's
 *  shape, marked with the area it sits in. */
const patchesOf = nodes => nodes.filter(n => !n.flag).flatMap(n => flagPatches(n).map(d =>
  ({ ...d.feature, properties: { id: d.id, n: d.feature.properties.n, p: n.id } })))
const flagById = new Map()
const sizes = {}
const counts = {}
const byId = (a, b) => a.properties.id.localeCompare(b.properties.id)

// ── the United States: counties and towns ───────────────────────────────────
// Read first, then written: a county's file needs its towns (its patches).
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
      g.properties = { id: p.GEOID, n: p.NAMELSAD, k: townsOf.has(p.GEOID) ? `t/${p.GEOID}` : undefined }
      return node(g, hosted(p.GEOID), townsOf.get(p.GEOID) ?? [])
    }))
}
for (const list of [...countiesOf.values(), ...townsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// ── Canada: census divisions and subdivisions ───────────────────────────────
const subdivisionsOf = new Map() // CDUID → subdivision nodes
for (const f of (await statcanFeatures('subdivisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f, 'ca')
  g.properties = { id: 'ca' + p.CSDUID, n: p.CSDNAME }
  if (!subdivisionsOf.has(p.CDUID)) subdivisionsOf.set(p.CDUID, [])
  subdivisionsOf.get(p.CDUID).push(node(g, hosted(g.properties.id)))
}
for (const list of subdivisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
const divisionsOf = new Map() // PRUID → division nodes
for (const f of (await statcanFeatures('divisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f, 'ca')
  g.properties = { id: 'ca' + p.CDUID, n: p.CDNAME, k: subdivisionsOf.has(p.CDUID) ? `ca/s/${p.CDUID}` : undefined }
  if (!divisionsOf.has(p.PRUID)) divisionsOf.set(p.PRUID, [])
  divisionsOf.get(p.PRUID).push(node(g, hosted(g.properties.id), subdivisionsOf.get(p.CDUID) ?? []))
}
for (const list of divisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
for (const list of [...divisionsOf.values(), ...subdivisionsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

const provinceFiles = (await statcanFeatures('provinces')).filter(f => f.geometry)

// ── states and provinces ────────────────────────────────────────────────────
// Everything is read; the output starts afresh, so no file outlives its area.
fs.rmSync(GEO_DIR, { recursive: true, force: true })
const states = (await readShp(await censusFile('cb_2023_us_state_500k')))
  .filter(f => STATE_FIPS.includes(f.properties.STATEFP))
  .sort((a, b) => a.properties.STATEFP.localeCompare(b.properties.STATEFP))
const stateFeatures = states.map(f => {
  const p = f.properties
  const g = project(f, p.STATEFP)
  g.properties = { id: p.STATEFP, n: p.NAME, k: p.STATEFP === '11' ? undefined : `c/${p.STATEFP}` }
  return g
})
for (const s of stateFeatures) if (!stateFlag.has(s.properties.n)) throw new Error(`no state flag: ${s.properties.n}`)
// Every state has a flag, so nothing shows through today; the rule still applies.
const stateNodes = stateFeatures.map(g => node(g, stateFlag.get(g.properties.n), countiesOf.get(g.properties.id) ?? []))
sizes['states.json'] = write('states.json', fitted(BUDGET['states.json'], stateFeatures, 1.5, patchesOf(stateNodes),
  p => (p.id.length === 2 ? stateFlag.get(p.n) : flagById.get(p.id)) ?? null))

const provinceFeatures = provinceFiles.map(f => {
  const p = f.properties
  const g = project(f, 'ca')
  g.properties = { id: 'ca' + p.PRUID, n: p.PRENAME, k: divisionsOf.has(p.PRUID) ? `ca/d/${p.PRUID}` : undefined }
  return g
}).sort(byId)
if (provinceFeatures.length !== 13) throw new Error(`${provinceFeatures.length} provinces and territories, not 13`)
for (const s of provinceFeatures) if (!provinceFlag.has(s.properties.n)) throw new Error(`no province flag: ${s.properties.n}`)
// Every province and territory has a flag, so nothing shows through; the rule still applies.
const provinceNodes = provinceFeatures.map(g => node(g, provinceFlag.get(g.properties.n), divisionsOf.get(g.properties.id.slice(2)) ?? []))
sizes['ca/provinces.json'] = write('ca/provinces.json', fitted(BUDGET['ca/provinces.json'], provinceFeatures, 1.5, patchesOf(provinceNodes),
  p => (p.id.length === 4 ? provinceFlag.get(p.n) : flagById.get(p.id)) ?? null))

// ── the first level: the United States and Canada ───────────────────────────
// The US in three parts (the lower 48, Alaska, Hawaii), each merged from its
// states, so each part's islands are grouped on their own; Canada merged from
// its provinces and territories.
const usTopo = topology({ s: { type: 'FeatureCollection', features: stateFeatures } }, 1e6)
const usPart = ids => ({ type: 'Feature', properties: { id: 'us', n: 'United States', k: 'states' },
  geometry: merge(usTopo, usTopo.objects.s.geometries.filter(g => ids(g.properties.id))) })
const caTopo = topology({ p: { type: 'FeatureCollection', features: provinceFeatures } }, 1e6)
const canada = { type: 'Feature', properties: { id: 'ca', n: 'Canada', k: 'ca/provinces' }, geometry: merge(caTopo, caTopo.objects.p.geometries) }
const lower48 = usPart(id => id !== '02' && id !== '15'), alaska = usPart(id => id === '02')
const nation = [lower48, alaska, usPart(id => id === '15'), canada]
sizes['na.json'] = write('na.json', fitted(BUDGET['na.json'], nation, 0.5, [], p => (p.id === 'ca' ? CA_FLAG : US_FLAG)))

// The Play tile's art: both countries (the lower 48, Alaska and Canada) as
// coarse outlines, each landmass with its own country's flag, as the map draws them.
{
  const s = 0.4 // map units → poster units
  const scaled = f => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(poly => poly.map(r => r.map(([x, y]) => [x * s, y * s]))) } })
  let t = topology({ a: { type: 'FeatureCollection', features: [lower48, alaska, canada].map(scaled) } }, 1e5)
  t = presimplify(t)
  t = simplify(t, 24)
  t = filter(t, filterWeight(t, 250, planarRingArea))
  const feats = feature(t, t.objects.a).features
  const all = feats.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
  const b = bboxOf([{ geometry: { coordinates: all } }])
  const pt = ([x, y]) => `${Math.round(x - b[0])} ${Math.round(y - b[1])}`
  const parts = []
  feats.forEach((f, i) => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    const flag = i === 2 ? CA_FLAG : US_FLAG
    const { groups, rects } = flagPlacement(polys.map(p => p[0]), flag.w / flag.h, 0.03)
    rects.forEach((r, gi) => {
      const ring = r => 'M' + r.map(pt).filter((v, k, a) => v !== a[k - 1]).join('L') + 'Z'
      const d = polys.filter((_, j) => groups[j] === gi).map(p => p.map(ring).join('')).join('')
      parts.push({ flag: i === 2 ? 'ca' : 'us', d, rect: [r[0] - b[0], r[1] - b[1], r[2], r[3]].map(v => Math.round(v * 10) / 10) })
    })
  })
  const vb = `0 0 ${Math.ceil(b[2] - b[0])} ${Math.ceil(b[3] - b[1])}`
  fs.writeFileSync(path.join(ROOT, 'src/data/flagMapPoster.ts'),
    `// The United States' and Canada's outlines for Flag Map's tile on Play (components/GamePoster.tsx).\n` +
    `// Written by scripts/flagmap/geo.mjs from the Census Bureau's state boundaries and\n` +
    `// Statistics Canada's 2016 province and territory boundaries, clipped to the Atlas of Canada's landmass.\n` +
    `export const FLAG_MAP_VIEWBOX = "${vb}"\n` +
    `/** Each landmass: its country's flag, its outline and where the flag sits (x, y, width, height). */\n` +
    `export const FLAG_MAP_PARTS: { flag: "us" | "ca"; d: string; rect: [number, number, number, number] }[] = [\n` +
    parts.map(p => `  { flag: "${p.flag}", rect: [${p.rect.join(', ')}], d: "${p.d}" },\n`).join('') + `]\n`)
}

// ── deeper levels: written ──────────────────────────────────────────────────
/** Writes one level's file per parent; counts its areas, flags and patches. */
function writeLevel(name, dir, parents, detail) {
  const c = counts[name] = { files: 0, areas: 0, flags: 0, patches: 0 }
  for (const [id, list] of parents) {
    const topo = fitted(BUDGET[dir], list.map(n => n.feature), detail, patchesOf(list), p => flagById.get(p.id) ?? null)
    c.files++
    c.areas += list.length
    c.flags += topo.objects.areas.geometries.filter(g => g.properties.f).length
    c.patches += topo.objects.patches?.geometries.length ?? 0
    sizes[`${dir}/${id}.json`] = write(`${dir}/${id}.json`, topo)
  }
}
writeLevel('counties', 'c', countiesOf, 0.7)
writeLevel('towns', 't', townsOf, 0.8)
writeLevel('census divisions', 'ca/d', divisionsOf, 0.7)
writeLevel('census subdivisions', 'ca/s', subdivisionsOf, 0.8)

const total = Object.values(sizes).reduce((a, b) => a + b, 0)
const kb = n => `${(n / 1024).toFixed(1)} KB`
console.log(`na.json ${kb(sizes['na.json'])}, states.json ${kb(sizes['states.json'])}, ca/provinces.json ${kb(sizes['ca/provinces.json'])}`)
const group = pre => { const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, s]) => s); return `${v.length} files, ${kb(v.reduce((a, b) => a + b, 0))} (largest ${kb(Math.max(...v))})` }
for (const [name, pre] of [['counties', 'c/'], ['towns', 't/'], ['census divisions', 'ca/d/'], ['census subdivisions', 'ca/s/']]) {
  const c = counts[name]
  console.log(`${name}: ${group(pre)}; ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
}
console.log(`total ${kb(total)}`)

// Flag Map: the map's geometry.
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/geo.mjs
//
// Sources (all downloaded into the gitignored .cache/ by common.mjs):
//   - the United States: the Census Bureau's cartographic boundary files (2023,
//     1:500,000, public domain: www2.census.gov/geo/tiger/GENZ2023): states,
//     counties and New England's towns;
//   - Canada: Statistics Canada's 2016 Census boundary files (via Natural
//     Resources Canada's ftp.maps.canada.ca), clipped to the Atlas of Canada
//     1:1,000,000 landmass, both Open Government Licence – Canada
//     (common.mjs → statcanFeatures, which tries the 2021 files first);
//   - Brazil: IBGE's municipal mesh (servicodados.ibge.gov.br), its states
//     being the union of their municipalities;
//   - everywhere else in the Americas: Natural Earth's 1:10m admin 0 map units
//     (the countries and territories) and admin 1 states and provinces (public
//     domain, naciscdn.org), fitted to the Census and IBGE borders where they
//     meet (conform.py, with Python: no slivers along the Rio Grande or
//     Brazil's borders).
//
// Writes public/flagmap/geo/:
//   countries.json       the first level: every country and territory of the
//                        Americas (americas.mjs → UNITS), each with its flag
//   a1/<cc>.json         a country's first-level divisions ("a1/mx": Mexico's
//                        states; "a1/us": the 50 states and DC, with the
//                        app's state flags; "a1/ca": the 13 provinces and
//                        territories); only countries with more than one
//   c/<SS>.json          one US state's counties
//   t/<SSCCC>.json       one county's towns (county subdivisions; TOWN_STATES only)
//   ca/d/<PR>.json       one province's census divisions
//   ca/s/<CDUID>.json    one census division's census subdivisions (municipalities)
//   br/m/<UF>.json       one Brazilian state's municipalities ("br/m/35": São Paulo's)
// Each is TopoJSON, simplified for the zoom it's seen at and quantized. Every
// area carries its id, its name, its flag (scripts/flagmap/flags.json, from
// flags.mjs), where the flag is glued (one rectangle in map units per
// landmass: match.mjs → flagPlacement, so the flag never moves when the map
// zooms) and, when there's a level below, its file (`k`). Ids: a country's ISO
// code in lower case ("mx"); a division's ISO 3166-2 code ("MX-JAL", else
// Natural Earth's own: "GRL-2742"); US Census GEOIDs ("25", "25017",
// "2501711000"); "ca" + Statistics Canada's code ("ca35", "ca3520005"); "br" +
// IBGE's municipality code ("br3550308"). None can meet another.
// Layers (match.mjs → flagPatches): an area without a flag shows its flagged
// descendants through it, so each file also has a second object, `patches`:
// those descendants' shapes and flags, each with `p`, the id of the area it
// shows through (the Caribbean Netherlands shows Bonaire, Saba and Sint Eustatius).
//
// Everything here is rebuilt from flags.json and the boundary files: re-run it
// after flags.mjs; never edit its output by hand.
// Also writes src/data/flagMapPoster.ts, the Play tile's outlines of the Americas.
//
// Map units: Equal Earth (match.mjs → equalEarth), the projection the whole
// world will use, so a country added later fits without moving any other.
// Hawaii sits in its true place in the Pacific; Alaska's western Aleutians,
// across the antimeridian, are carried on west of it so Alaska stays in one piece.
import fs from 'node:fs'
import path from 'node:path'
import shapefile from 'shapefile'
import { topology } from 'topojson-server'
import { presimplify, simplify, filter, planarRingArea } from 'topojson-simplify'
import { feature, quantize } from 'topojson-client'
import polylabel from 'polylabel'
import { ROOT, CACHE, MANIFEST, GEO_DIR, TOWN_STATES, STATE_FIPS, NE, censusFile, statcanFeatures, naturalEarth, ibgeStates, ibgeMesh, ibgeMunicipalities, readShapefile, python, imageSize } from './common.mjs'
import { flagPlacement, flagPatches, licenceOf, equalEarth } from './match.mjs'
import { UNITS, americasAdmin1, RENAMED, APP_CODE } from './americas.mjs'

const r4 = v => Math.round(v * 1e4) / 1e4
/** A flag's rectangle [x, y, w, h] to 4 decimals, rounded outward: still covering
 *  its land (an islet's flag is a few hundredths of a unit across). */
const outward = ([x, y, w, h]) => {
  const x0 = Math.floor(x * 1e4) / 1e4, y0 = Math.floor(y * 1e4) / 1e4
  return [x0, y0, Math.ceil((x + w - x0) * 1e4) / 1e4, Math.ceil((y + h - y0) * 1e4) / 1e4]
}

async function readShp(base) {
  const src = await shapefile.open(base + '.shp', base + '.dbf')
  const out = []
  for (;;) {
    const r = await src.read()
    if (r.done) return out
    out.push(r.value)
  }
}
/** Natural Earth's fields can end in NUL padding. */
const trimmed = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/^[\s\0]+|[\s\0]+$/g, '') : v]))

const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

/** A feature in longitude and latitude → in map units. `unwrap`: carry
 *  longitudes east of 90°E on west past 180° (only the US has any: the
 *  western Aleutians). */
function project(f, unwrap = false) {
  const ring = r => r.map(([lon, lat]) => equalEarth(unwrap && lon > 90 ? lon - 360 : lon, lat))
  return { type: 'Feature', properties: f.properties, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(ring)) } }
}

function bboxOf(features) {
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
 *  to its own size, not the level's: it never melts into a blob, or vanishes. */
function build(features, detail = 1, patches = [], floor = false) {
  const b = bboxOf(features)
  const size = Math.max(b[2] - b[0], b[3] - b[1])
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
  topo.arcs.forEach((arc, k) => {
    const boost = (eps / arcEps[k]) ** 2
    if (boost > 1) for (const p of arc) p[2] *= boost
    for (const [, i] of arc.map((p, i) => [p[2], i]).sort((a, b) => b[0] - a[0]).slice(0, 3)) arc[i][2] = Infinity
  })
  topo = simplify(topo, eps * eps)
  // Drop specks: rings smaller than a few pixels at the deepest zoom of the area's own scale.
  topo = filter(topo, ring => {
    const e = ringEps.get(ring) ?? eps
    return biggest.has(ring) || ringArea(topo, ring) >= (e * 4) ** 2
  })
  // Fine enough for the finest area, within reason (an island nation, not every speck).
  const finest = Math.max(eps / 8, Math.min(eps, ...epsOf))
  return quantize(topo, Math.min(1e5, Math.max(1e4, Math.ceil(4 * size / finest))))
}

/** Every credit's Commons page starts with this; the files keep only the rest. */
const COMMONS_PAGE = 'https://commons.wikimedia.org/wiki/'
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
    const polys = polysOf(f.geometry)
    const props = g.properties
    // Label: the point deepest inside the biggest piece.
    let best = null, bestA = -1
    for (const poly of polys) {
      const a = Math.abs(planarRingArea(poly[0]))
      if (a > bestA) { bestA = a; best = poly }
    }
    if (best) {
      // (A sliver too thin to have an inside: its first point. polylabel would never finish.)
      const p = bestA > 1e-10 ? polylabel(best, Math.sqrt(bestA) / 50) : best[0][0]
      props.lp = [r4(p[0]), r4(p[1])]
    }
    const flag = flagOf(props)
    if (flag && polys.length) {
      const { groups, rects } = flagPlacement(polys.map(p => p[0]), flag.w / flag.h, 0.03)
      props.f = flag.file
      props.fa = r4(flag.w / flag.h)
      props.fr = rects.map(outward)
      if (rects.length > 1) props.fg = groups
      // The credit: the Commons page (its name after COMMONS_PAGE, which the worker puts back), licence and author.
      if (flag.commons) props.fc = [flag.commons.replace(COMMONS_PAGE, ''), flag.licence, flag.author ?? ''].filter((v, j) => v || j < 2)
    }
  })
}

/** Size budgets in KB, so every file loads quickly on a phone: a level whose
 *  build comes out bigger is rebuilt with less detail until it fits.
 *  (Coastlines like British Columbia's or the Arctic islands would otherwise
 *  outweigh a whole state.) */
// A Brazilian state has up to 853 municipalities (Minas Gerais), more than three
// times Texas's counties, and their names and flag credits alone come to
// 170 KB: its budget is bigger, and it may lose more detail (each file is
// about a third of this size as sent, compressed).
const BUDGET = { 'countries.json': 150, 'a1/us.json': 330, 'a1/ca.json': 330, a1: 240, c: 240, t: 58, 'ca/d': 240, 'ca/s': 100, 'br/m': 400 }
/** finish(build(…)) at the most detail that fits the budget, giving up at a
 *  third of the detail (a sixth with `maxTries` 8). `floor`: keep small areas
 *  in proportion to their own size (the first two levels' islands). */
function fitted(budget, features, detail, patches, flagOf, { maxTries = 5, floor = false } = {}) {
  for (let d = detail, tries = 0; ; d *= 0.8, tries++) {
    const topo = finish(build(features, d, patches, floor), flagOf)
    if (JSON.stringify(topo).length <= budget * 1024 || tries >= maxTries) return topo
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
const country = code => CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === code)
/** A flag already in the app (state and province flags): its file under public/. */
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
/** The app's English name of a division (its code: "mx-cmx"), the key its translations use. */
const appName = new Map(CHALLENGE_CONTINENTS.flatMap(c => c.countries).flatMap(c => c.subRegions).map(s => [s.code, s.name]))

/** A level's area: its feature, flag and the areas one level down. */
const node = (feature, flag, kids = []) => ({ id: feature.properties.id, feature, flag, kids })
/** What shows through a level's unflagged areas: each flagged descendant's
 *  shape, marked with the area it sits in. */
const patchesOf = nodes => nodes.filter(n => !n.flag).flatMap(n => flagPatches(n).map(d =>
  ({ ...d.feature, properties: { id: d.id, n: d.feature.properties.n, ...(d.feature.properties.en ? { en: d.feature.properties.en } : {}), p: n.id } })))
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
    const g = project(f, true)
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
      const g = project(f, true)
      g.properties = { id: p.GEOID, n: p.NAMELSAD, k: townsOf.has(p.GEOID) ? `t/${p.GEOID}` : undefined }
      return node(g, hosted(p.GEOID), townsOf.get(p.GEOID) ?? [])
    }))
}
for (const list of [...countiesOf.values(), ...townsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// ── Canada: census divisions and subdivisions ───────────────────────────────
const subdivisionsOf = new Map() // CDUID → subdivision nodes
for (const f of (await statcanFeatures('subdivisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.CSDUID, n: p.CSDNAME }
  if (!subdivisionsOf.has(p.CDUID)) subdivisionsOf.set(p.CDUID, [])
  subdivisionsOf.get(p.CDUID).push(node(g, hosted(g.properties.id)))
}
for (const list of subdivisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
const divisionsOf = new Map() // PRUID → division nodes
for (const f of (await statcanFeatures('divisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.CDUID, n: p.CDNAME, k: subdivisionsOf.has(p.CDUID) ? `ca/s/${p.CDUID}` : undefined }
  if (!divisionsOf.has(p.PRUID)) divisionsOf.set(p.PRUID, [])
  divisionsOf.get(p.PRUID).push(node(g, hosted(g.properties.id), subdivisionsOf.get(p.CDUID) ?? []))
}
for (const list of divisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
for (const list of [...divisionsOf.values(), ...subdivisionsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

const provinceFiles = (await statcanFeatures('provinces')).filter(f => f.geometry)
const stateFiles = (await readShp(await censusFile('cb_2023_us_state_500k')))
  .filter(f => STATE_FIPS.includes(f.properties.STATEFP))
  .sort((a, b) => a.properties.STATEFP.localeCompare(b.properties.STATEFP))

// ── Brazil (IBGE) and the rest of the Americas (Natural Earth) ──────────────
// conform.py fits Natural Earth's outlines to the Census's and IBGE's where they meet.
const ufs = await ibgeStates()
const meshes = new Map()
for (const uf of ufs) meshes.set(uf.id, await ibgeMesh(uf.id))
const neRows = async name => (await readShapefile(await naturalEarth(name))).map(f => ({ ...trimmed(f.properties), geometry: f.geometry }))
// Only the Americas' rows are kept (Natural Earth's world is big).
const unitRows = (await neRows(NE.units)).filter(r => UNITS.some(u => u.gu.includes(r.GU_A3)))
const admin1All = americasAdmin1(await neRows(NE.admin1))
const admin1Rows = admin1All.filter(r => r.unit !== 'br')
const brAdmin1 = admin1All.filter(r => r.unit === 'br').map(({ geometry, ...r }) => r)
const CONFORM = path.join(CACHE, 'conform')
fs.rmSync(CONFORM, { recursive: true, force: true })
fs.mkdirSync(path.join(CONFORM, 'br'), { recursive: true })
const fc = features => JSON.stringify({ type: 'FeatureCollection', features })
const merged = geoms => ({ type: 'MultiPolygon', coordinates: geoms.flatMap(polysOf) })
fs.writeFileSync(path.join(CONFORM, 'units.geojson'), fc(UNITS.filter(u => !['us', 'ca', 'br'].includes(u.id)).map(u => {
  const parts = unitRows.filter(r => u.gu.includes(r.GU_A3))
  if (!parts.length) throw new Error(`no Natural Earth unit for ${u.id} (${u.gu})`)
  return { type: 'Feature', properties: { id: u.id }, geometry: merged(parts.map(r => r.geometry)) }
})))
fs.writeFileSync(path.join(CONFORM, 'admin1.geojson'), fc(admin1Rows.map(r => ({ type: 'Feature', properties: { id: r.id, unit: r.unit, name: r.name }, geometry: r.geometry }))))
fs.writeFileSync(path.join(CONFORM, 'us.geojson'), fc(stateFiles.map(f => ({ type: 'Feature', properties: { id: f.properties.STATEFP }, geometry: f.geometry }))))
fs.writeFileSync(path.join(CONFORM, 'ca.geojson'), fc(provinceFiles.map(f => ({ type: 'Feature', properties: {}, geometry: f.geometry }))))
for (const [uf, mesh] of meshes) fs.writeFileSync(path.join(CONFORM, 'br', `${uf}.geojson`), JSON.stringify(mesh))
unitRows.length = admin1All.length = admin1Rows.length = 0 // done with Natural Earth's own shapes
python('conform.py', CONFORM)
const conformed = name => JSON.parse(fs.readFileSync(path.join(CONFORM, 'out', `${name}.geojson`), 'utf8')).features

// ── Brazil: municipalities, then states ─────────────────────────────────────
const muniName = new Map((await ibgeMunicipalities()).map(m => [m.id, m.nome]))
const municipalitiesOf = new Map() // UF code → municipality nodes
for (const [uf, mesh] of meshes) {
  const list = mesh.features.map(f => {
    const code = String(f.properties.codarea)
    const g = project(f)
    g.properties = { id: 'br' + code, n: muniName.get(code) ?? code }
    return node(g, hosted(g.properties.id))
  }).sort((a, b) => byId(a.feature, b.feature))
  municipalitiesOf.set(uf, list)
  for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
}

/** A division's names: `n` official, `en` its English name in the app's own
 *  lists when it's there (the key its translations are found by). */
function names(id, official) {
  const n = RENAMED[id] ?? official
  const en = appName.get(APP_CODE[id] ?? id.toLowerCase())
  return en ? { n, en } : { n }
}

// ── every country's first-level divisions ───────────────────────────────────
/** Unit id → its division nodes (only for units with more than one division). */
const divisionsByUnit = new Map()
// The US: states (Census), with the app's state flags; Canada: provinces and territories.
const stateFeatures = stateFiles.map(f => {
  const p = f.properties
  const g = project(f, true)
  g.properties = { id: p.STATEFP, n: p.NAME, k: p.STATEFP === '11' ? undefined : `c/${p.STATEFP}` }
  return g
})
for (const s of stateFeatures) if (!stateFlag.has(s.properties.n)) throw new Error(`no state flag: ${s.properties.n}`)
divisionsByUnit.set('us', stateFeatures.map(g => node(g, stateFlag.get(g.properties.n), countiesOf.get(g.properties.id) ?? [])))
const provinceFeatures = provinceFiles.map(f => {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.PRUID, n: p.PRENAME, k: divisionsOf.has(p.PRUID) ? `ca/d/${p.PRUID}` : undefined }
  return g
}).sort(byId)
if (provinceFeatures.length !== 13) throw new Error(`${provinceFeatures.length} provinces and territories, not 13`)
for (const s of provinceFeatures) if (!provinceFlag.has(s.properties.n)) throw new Error(`no province flag: ${s.properties.n}`)
divisionsByUnit.set('ca', provinceFeatures.map(g => node(g, provinceFlag.get(g.properties.n), divisionsOf.get(g.properties.id.slice(2)) ?? [])))
// Brazil: its states (the union of their IBGE municipalities), named by IBGE, flagged through Natural Earth's items.
const brStates = conformed('br-states').map(f => {
  const uf = ufs.find(u => String(u.id) === String(f.properties.uf))
  const row = brAdmin1.find(r => r.iso_3166_2 === `BR-${uf.sigla}`)
  if (!row) throw new Error(`no Natural Earth row for BR-${uf.sigla}`)
  const kids = municipalitiesOf.get(uf.id)
  const g = project(f)
  g.properties = { id: row.id, ...names(row.id, uf.nome), k: kids.length > 1 ? `br/m/${uf.id}` : undefined }
  return node(g, hosted(row.id), kids.length > 1 ? kids : [])
}).sort((a, b) => byId(a.feature, b.feature))
divisionsByUnit.set('br', brStates)
// Everyone else: Natural Earth's divisions, as fitted.
const admin1Out = conformed('admin1')
for (const u of UNITS) {
  if (divisionsByUnit.has(u.id)) continue
  const list = admin1Out.filter(f => f.properties.unit === u.id).map(f => {
    const g = project(f)
    g.properties = { id: f.properties.id, ...names(f.properties.id, f.properties.name) }
    return node(g, hosted(f.properties.id))
  }).sort((a, b) => byId(a.feature, b.feature))
  if (list.length > 1) divisionsByUnit.set(u.id, list)
}
for (const [unit, list] of divisionsByUnit) if (unit !== 'us' && unit !== 'ca') for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// Everything is read; the output starts afresh, so no file outlives its area.
fs.rmSync(GEO_DIR, { recursive: true, force: true })
const levelFlag = unit => p => (unit === 'us' && /^\d\d$/.test(p.id) ? stateFlag.get(p.n) : unit === 'ca' && /^ca\d\d$/.test(p.id) ? provinceFlag.get(p.n) : flagById.get(p.id)) ?? null
for (const [unit, list] of divisionsByUnit) {
  const rel = `a1/${unit}.json`
  sizes[rel] = write(rel, fitted(BUDGET[rel] ?? BUDGET.a1, list.map(n => n.feature), 1.5, patchesOf(list), levelFlag(unit), { floor: true }))
}

// ── the first level: the countries and territories ──────────────────────────
// The US in three parts (the lower 48, Alaska, Hawaii), so each part's
// islands are grouped on their own; it, Canada and Brazil are the union of
// their divisions (conform.py); the rest as fitted.
const nations = conformed('nations')
const nation = (id, part) => {
  const f = nations.find(x => x.properties.id === id && (!part || x.properties.part === part))
  const g = project(f, id === 'us')
  g.properties = { id, n: UNITS.find(u => u.id === id).name, k: `a1/${id}` }
  return g
}
const lower48 = nation('us', 'lower48'), alaska = nation('us', 'alaska')
const countryFeatures = []
const unitsOut = conformed('units')
for (const u of UNITS) {
  const k = divisionsByUnit.has(u.id) ? `a1/${u.id}` : undefined
  if (u.id === 'us') countryFeatures.push(lower48, alaska, nation('us', 'hawaii'))
  else if (u.id === 'ca' || u.id === 'br') countryFeatures.push(nation(u.id))
  else {
    const f = unitsOut.find(x => x.properties.id === u.id)
    const g = project(f)
    g.properties = { id: u.id, n: u.name, ...(k ? { k } : {}) }
    countryFeatures.push(g)
  }
}
const countryNodes = UNITS.map(u => ({ id: u.id, flag: u.flag ? hosted(u.id) : null, kids: divisionsByUnit.get(u.id) ?? [], feature: countryFeatures.find(f => f.properties.id === u.id) }))
for (const n of countryNodes) if (UNITS.find(u => u.id === n.id).flag && !n.flag) throw new Error(`no flag in flags.json for ${n.id}: run flags.mjs`)
const countryFlag = id => countryNodes.find(n => n.id === id)?.flag ?? null
sizes['countries.json'] = write('countries.json', fitted(BUDGET['countries.json'], countryFeatures, 0.5, patchesOf(countryNodes),
  p => (/^[a-z]{2}$/.test(p.id) ? countryFlag(p.id) : flagById.get(p.id)) ?? null, { floor: true }))

// The Play tile's art: the Americas as coarse outlines, each landmass with its
// own country's flag, as the map draws them. The islands too small to see at
// that size are left out, and so are Hawaii and the far Aleutians, which would
// only make the tile wider.
{
  const s = 0.16 // map units → poster units
  const farWest = equalEarth(-170, 52)[0]
  const scaled = f => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry)
    .filter(poly => poly[0].some(([x]) => x > farWest))
    .map(poly => poly.map(r => r.map(([x, y]) => [x * s, y * s]))) } })
  const shown = countryFeatures.filter(f => f === lower48 || f === alaska || f.properties.id !== 'us').map(scaled).filter(f => f.geometry.coordinates.length)
  let t = topology({ a: { type: 'FeatureCollection', features: shown } }, 1e5)
  t = presimplify(t)
  t = simplify(t, 14)
  t = filter(t, ring => Math.abs(planarRingArea(feature(t, { type: 'Polygon', arcs: [ring] }).geometry.coordinates[0])) >= 25)
  const feats = feature(t, t.objects.a).features.filter(f => f.geometry)
  const b = bboxOf(feats)
  const pt = ([x, y]) => `${Math.round(x - b[0])} ${Math.round(y - b[1])}`
  const parts = []
  for (const f of feats) {
    const flag = countryFlag(f.properties.id)
    if (!flag) continue
    const polys = polysOf(f.geometry)
    const { groups, rects } = flagPlacement(polys.map(p => p[0]), flag.w / flag.h, 0.03)
    rects.forEach((r, gi) => {
      const ring = r => 'M' + r.map(pt).filter((v, k, a) => v !== a[k - 1]).join('L') + 'Z'
      const d = polys.filter((_, j) => groups[j] === gi).map(p => p.map(ring).join('')).join('')
      parts.push({ flag: '/' + flag.file, d, rect: [r[0] - b[0], r[1] - b[1], r[2], r[3]].map(v => Math.round(v * 10) / 10) })
    })
  }
  const vb = `0 0 ${Math.ceil(b[2] - b[0])} ${Math.ceil(b[3] - b[1])}`
  fs.writeFileSync(path.join(ROOT, 'src/data/flagMapPoster.ts'),
    `// The Americas' outlines for Flag Map's tile on Play (components/GamePoster.tsx).\n` +
    `// Written by scripts/flagmap/geo.mjs from the map's own first level (Natural Earth, the Census\n` +
    `// Bureau, Statistics Canada and IBGE), each country in its own flag.\n` +
    `export const FLAG_MAP_VIEWBOX = "${vb}"\n` +
    `/** Each landmass: its country's flag (a file under public/), its outline and where the flag sits (x, y, width, height). */\n` +
    `export const FLAG_MAP_PARTS: { flag: string; d: string; rect: [number, number, number, number] }[] = [\n` +
    parts.map(p => `  { flag: "${p.flag}", rect: [${p.rect.join(', ')}], d: "${p.d}" },\n`).join('') + `]\n`)
}

// ── deeper levels: written ──────────────────────────────────────────────────
/** Writes one level's file per parent; counts its areas, flags and patches. */
function writeLevel(name, dir, parents, detail) {
  const c = counts[name] = { files: 0, areas: 0, flags: 0, patches: 0 }
  for (const [id, list] of parents) {
    if (list.length < 2 && dir === 'br/m') continue // a state that is one municipality (the Federal District) is the last level
    const topo = fitted(BUDGET[dir], list.map(n => n.feature), detail, patchesOf(list), p => flagById.get(p.id) ?? null, { maxTries: dir === 'br/m' ? 8 : 5 })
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
writeLevel('Brazilian municipalities', 'br/m', municipalitiesOf, 0.7)

const total = Object.values(sizes).reduce((a, b) => a + b, 0)
const kb = n => `${(n / 1024).toFixed(1)} KB`
console.log(`countries.json ${kb(sizes['countries.json'])}, a1/us.json ${kb(sizes['a1/us.json'])}, a1/ca.json ${kb(sizes['a1/ca.json'])}, a1/br.json ${kb(sizes['a1/br.json'])}`)
const group = pre => { const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, s]) => s); return `${v.length} files, ${kb(v.reduce((a, b) => a + b, 0))} (largest ${kb(Math.max(...v))})` }
console.log(`first-level divisions: ${group('a1/')}`)
for (const [unit, list] of divisionsByUnit) {
  const flags = list.filter(n => levelFlag(unit)(n.feature.properties)).length
  console.log(`  ${unit}: ${list.length} divisions, ${flags} with a flag`)
}
for (const [name, pre] of [['counties', 'c/'], ['towns', 't/'], ['census divisions', 'ca/d/'], ['census subdivisions', 'ca/s/'], ['Brazilian municipalities', 'br/m/']]) {
  const c = counts[name]
  console.log(`${name}: ${group(pre)}; ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
}
console.log(`total ${kb(total)}`)

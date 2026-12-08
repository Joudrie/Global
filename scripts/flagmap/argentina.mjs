// Flag Map: Argentina below its provinces, its departments, partidos and comunas. Shared by flags.mjs and geo.mjs.
//
//   a1/ar            the 23 provinces and the Ciudad Autónoma de Buenos Aires
//                    (Natural Earth's, as before: "AR-B")
//   ar/d/<PP>        one province's departments, by INDEC's two-digit province
//                    code ("ar/d/06": Buenos Aires Province's partidos,
//                    "ar/d/02": the city's 15 comunas); ids "ar" + the
//                    five-digit INDEC code ("ar06427": La Matanza)
// Buenos Aires Province's are partidos, the city's are comunas, every other
// province's are departamentos: all three are Argentina's second-level
// divisions, and INDEC numbers them alike.
//
// Boundaries: IGN's (the Instituto Geográfico Nacional, Argentina's mapping
// authority) "Departamentos de la República Argentina", its layer
// "departamento" as its open map service serves it (wms.ign.gob.ar, WFS
// ign:departamento: 529 departments, partidos and comunas with their INDEC
// code, `in1`). Its metadata: "Libre uso de la información, cumpliendo con la
// cita adecuada del Instituto Geográfico Nacional" (free use, with IGN
// credited): credited "IGN – Departamentos de la República Argentina".
// Two of the 529 are left out: Tierra del Fuego's departments Islas del
// Atlántico Sur and Antártida Argentina, Argentina's claims to the Falklands,
// South Georgia and the South Sandwich Islands and to a sector of Antarctica,
// which the map draws as their own (fk, gs, aq), not as the province.
// Each province's departments are fitted to the province as the map already
// draws it (argentina.py), so each province is their union.
// Names: IGN's (`nam`), the official ones ("Coronel de Marina Leonardo Rosales").
//
// Flags (arWanted, for flags.mjs): Wikidata has no property for INDEC's codes,
// so each department is matched to its item by its province (P131) and its
// name ("Partido de La Matanza", "Departamento Capital" → "La Matanza",
// "Capital"; AR_ITEM for the 20 Wikidata names otherwise: "Nueve de Julio"
// for "9 de Julio"): the item's own flag (P41), only a current, not
// deprecated one, never the arms (match.mjs → pickMexicanFlag). Where the
// department is the municipality (Buenos Aires Province's partidos, and the
// departments of Mendoza, San Juan and La Rioja, each governed whole by one
// municipalidad), a department whose item has no flag takes its
// municipality's: the item of a municipality, city or town of the department's own
// name inside it (P131), as Mexico takes its seat's.
//
// FLAGMAP_ONLY=ar: flags.mjs and geo.mjs rebuild only Argentina's (its
// departments' flags; ar/, and a1/ar given each province's key to its
// departments), downloading only IGN's file and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import { CACHE, GEO_DIR, fetchRetry, python } from './common.mjs'
import { buildIndex, pickMexicanFlag, qid, MAP_SCALE } from './match.mjs'

const DIR = path.join(CACHE, 'ar')
/** IGN's departments, partidos and comunas: its open map service's WFS layer. */
const IGN_WFS = 'https://wms.ign.gob.ar/geoserver/ows'

/** INDEC's province codes → the province's id on the map (a1/ar.json:
 *  Natural Earth's ISO 3166-2 codes) and its Wikidata item (what a
 *  department's item is located in, P131). */
export const AR_PROVS = {
  '02': ['AR-C', 'Q1486'], '06': ['AR-B', 'Q44754'], 10: ['AR-K', 'Q44756'], 14: ['AR-X', 'Q44759'], 18: ['AR-W', 'Q44758'], 22: ['AR-H', 'Q44757'],
  26: ['AR-U', 'Q45007'], 30: ['AR-E', 'Q44762'], 34: ['AR-P', 'Q44761'], 38: ['AR-Y', 'Q44764'], 42: ['AR-L', 'Q44795'], 46: ['AR-F', 'Q44796'],
  50: ['AR-M', 'Q44797'], 54: ['AR-N', 'Q44798'], 58: ['AR-Q', 'Q44800'], 62: ['AR-R', 'Q44802'], 66: ['AR-A', 'Q44803'], 70: ['AR-J', 'Q44805'],
  74: ['AR-D', 'Q44818'], 78: ['AR-Z', 'Q44821'], 82: ['AR-S', 'Q44823'], 86: ['AR-G', 'Q44827'], 90: ['AR-T', 'Q44829'], 94: ['AR-V', 'Q44832'],
}
/** IGN's departments not drawn: Argentina's claims the map draws as their own
 *  places (Islas del Atlántico Sur: fk, gs; Antártida Argentina: aq). */
export const AR_LEFT_OUT = ['94021', '94028']
/** The countries around Argentina on the map (countries.json): an island
 *  Natural Earth gives one of them isn't drawn as Argentina's (argentina.py). */
const AR_NEIGHBOURS = ['cl', 'bo', 'py', 'br', 'uy', 'fk', 'gs']
/** Provinces whose departments are their municipalities: a department with no
 *  flag of its own takes its municipality's (arWanted). */
const MUNICIPAL = new Set(['06', '46', '50', '70'])
/** Departments whose Wikidata item has another name than IGN's: INDEC code → item. */
export const AR_ITEM = {
  '06182': 'Q653605',  // Coronel de Marina Leonardo Rosales: "Partido de Coronel Rosales"
  '06315': 'Q1009146', // General Juan Madariaga: "Partido de General Madariaga"
  '06371': 'Q2157253', // General San Martín: "Partido de San Martín"
  '06854': 'Q2438138', // 25 de Mayo: "partido de Veinticinco de Mayo"
  '22036': 'Q389021',  // 12 de Octubre: "Departamento Doce de Octubre"
  '22039': 'Q909282',  // 2 de Abril: "Departamento Dos de Abril"
  '22098': 'Q586608',  // Mayor Luis J. Fontana: "Departamento Mayor Luis Jorge Fontana"
  '22105': 'Q942143',  // 9 de Julio: "Departamento Nueve de Julio"
  '22126': 'Q1063333', // 1° de Mayo: "Departamento Primero de Mayo"
  '22168': 'Q537561',  // 25 de Mayo: "Departamento Veinticinco de Mayo"
  '38021': 'Q907577',  // Dr. Manuel Belgrano: "Departamento Doctor Manuel Belgrano"
  '46028': 'Q535484',  // General Felipe Varela: "Departamento Coronel Felipe Varela"
  '46056': 'Q1190571', // Ángel Vicente Peñaloza: "Departamento General Ángel V. Peñaloza"
  '54119': 'Q1190177', // 25 de Mayo: "Departamento Veinticinco de Mayo"
  '62049': 'Q1121540', // 9 de Julio: "Departamento Nueve de Julio"
  '62091': 'Q1191263', // 25 de Mayo: "Departamento Veinticinco de Mayo"
  '66028': 'Q1190331', // Capital: "Departamento de la Capital"
  '70063': 'Q1190873', // 9 de Julio: "Departamento Nueve de Julio"
  '70126': 'Q373588',  // 25 de Mayo: "Departamento Veinticinco de Mayo"
  '82077': 'Q1190875', // 9 de Julio: "Departamento Nueve de Julio"
}

/** flags.json entries FLAGMAP_ONLY=ar replaces: Argentina's departments ("ar06427"). */
export const arOwns = id => /^ar\d{5}$/.test(id)

/** A province's level below, by its id on the map: "AR-B" → "ar/d/06";
 *  undefined for anything not an Argentine province. */
export function arProvKey(id) {
  const pp = Object.keys(AR_PROVS).find(k => AR_PROVS[k][0] === id)
  return pp ? `ar/d/${pp}` : undefined
}

/** A name to match Wikidata's labels by: "Partido de La Matanza" →
 *  "la matanza", "Departamento de la Capital" → "la capital", "Comuna 1" →
 *  "comuna 1" (no accents, no case, no punctuation). */
export function arKey(name) {
  return String(name).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/^(partido|departamento)\s+(de\s+|del\s+)?/, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

/** IGN's departments, partidos and comunas as one GeoJSON file (props: in1,
 *  the INDEC code; nam, the name), in longitude and latitude, downloaded once,
 *  a hundred at a time. */
export async function ignFile() {
  const file = path.join(DIR, 'ign-departamentos.geojson')
  if (fs.existsSync(file)) return file
  fs.mkdirSync(DIR, { recursive: true })
  const q = o => new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'ign:departamento', outputFormat: 'application/json',
    srsName: 'EPSG:4326', propertyName: 'geom,in1,nam', sortBy: 'in1', count: '100', startIndex: String(o) })
  const features = []
  for (let o = 0; ; o += 100) {
    process.stderr.write(`download ${IGN_WFS} ign:departamento ${o}–${o + 100}\n`)
    const page = (await (await fetchRetry(`${IGN_WFS}?${q(o)}`, { tries: 4, timeout: 600_000 })).json()).features
    features.push(...page)
    if (page.length < 100) break
  }
  if (features.length < 529) throw new Error(`argentina.mjs: ${features.length} of IGN's departments`)
  for (const f of features) f.properties = { in1: String(f.properties.in1).trim(), nam: String(f.properties.nam).trim() }
  fs.writeFileSync(file + '.part', JSON.stringify({ type: 'FeatureCollection', features }))
  fs.renameSync(file + '.part', file)
  return file
}

/** IGN's departments, partidos and comunas on the map: [{ code, name }]
 *  (code the five-digit INDEC code), without AR_LEFT_OUT. */
export async function arDepartments() {
  const all = JSON.parse(fs.readFileSync(await ignFile(), 'utf8')).features.map(f => ({ code: f.properties.in1, name: f.properties.nam }))
  return all.filter(d => !AR_LEFT_OUT.includes(d.code)).sort((a, b) => a.code.localeCompare(b.code))
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
// Every department, partido and comuna item, with its province, Spanish name and flag.
const deptQuery = `
SELECT ?item ?label ?prov ?flag ?rank WHERE {
  VALUES ?cls { wd:Q952274 wd:Q13997861 wd:Q5780448 }
  ?item wdt:P31 ?cls .
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  OPTIONAL { ?item rdfs:label ?label FILTER(lang(?label) = "es") }
  OPTIONAL { ?item wdt:P131 ?prov }
  OPTIONAL {
    ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
    FILTER(?rank != wikibase:DeprecatedRank)
    FILTER NOT EXISTS { ?st pq:P582 ?end }
  }
}`
// The municipalities, cities and towns with a flag inside a department (P131), for MUNICIPAL's provinces.
const muniQuery = `
SELECT ?item ?label ?dept ?flag ?rank WHERE {
  VALUES ?cls { wd:Q15284 wd:Q3243765 wd:Q5770918 wd:Q515 wd:Q486972 }
  ?item wdt:P17 wd:Q414 ; wdt:P31 ?cls ; wdt:P131 ?dept .
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  ?item rdfs:label ?label FILTER(lang(?label) = "es")
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`

/** An item's flag (never its arms: match.mjs → pickMexicanFlag), or null. `by`: buildIndex's, of 'wd' rows. */
const flagOf = (q, by) => { const it = [...(by.wd.get(q) ?? [])][0]; return it ? pickMexicanFlag(it) : null }

/** Argentina's departments' flags for flags.mjs: [{ geoid, name, kind, item,
 *  file, via }]. `sparql`: flags.mjs's (cached) Wikidata query. */
export async function arWanted({ sparql }) {
  const depts = await arDepartments()
  const rows = await sparql(deptQuery)
  const byName = new Map() // province item + arKey(label) → items
  for (const x of rows) {
    if (!x.prov || !x.label) continue
    const key = qid(x.prov.value) + ' ' + arKey(x.label.value)
    if (!byName.has(key)) byName.set(key, new Set())
    byName.get(key).add(qid(x.item.value))
  }
  const by = buildIndex(rows.filter(x => x.flag).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value })))
  const munis = await sparql(muniQuery)
  const byMuni = buildIndex(munis.map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value })))
  const muniOf = new Map() // department item + arKey(label) → municipality items
  for (const x of munis) {
    const key = qid(x.dept.value) + ' ' + arKey(x.label.value)
    if (!muniOf.has(key)) muniOf.set(key, new Set())
    muniOf.get(key).add(qid(x.item.value))
  }
  const wanted = []
  let matched = 0
  const unmatched = []
  for (const { code, name } of depts) {
    const pp = code.slice(0, 2)
    const items = AR_ITEM[code] ? new Set([AR_ITEM[code]]) : byName.get(AR_PROVS[pp][1] + ' ' + arKey(name))
    if (items?.size !== 1) { unmatched.push(`${code} ${name} (${items?.size ?? 0} items)`); continue }
    matched++
    const item = [...items][0]
    const own = flagOf(item, by)
    if (own) { wanted.push({ geoid: 'ar' + code, name, kind: 'municipality', item, file: own, via: 'Wikidata (province and name)' }); continue }
    if (!MUNICIPAL.has(pp)) continue
    const m = [...(muniOf.get(item + ' ' + arKey(name)) ?? [])]
    const files = new Set(m.map(q => flagOf(q, byMuni)).filter(Boolean))
    if (files.size === 1) wanted.push({ geoid: 'ar' + code, name, kind: 'municipality', item: m.sort()[0], file: [...files][0], via: 'Wikidata, its municipality' })
  }
  process.stderr.write(`ar: ${matched} of ${depts.length} departments matched to Wikidata, ${wanted.length} with a flag${unmatched.length ? `; not matched: ${unmatched.join(', ')}` : ''}\n`)
  if (matched < depts.length - 5) throw new Error(`argentina.mjs: only ${matched} of ${depts.length} departments matched to Wikidata`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Argentina's departments (by province: "06") as Flag Map nodes, fitted to
 *  the provinces as a1/ar.json draws them (argentina.py), so call this once
 *  a1/ar.json is written. `project`, `node`, `hosted`: geo.mjs's.
 *  Returns Map(province code → nodes). */
export async function arLevels({ project, node, hosted }) {
  const ign = await ignFile()
  const work = path.join(CACHE, 'argentina')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/ar.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
  const provs = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (provs.length !== 24) throw new Error(`argentina.mjs: ${provs.length} provinces in a1/ar.json, not 24`)
  fs.writeFileSync(path.join(work, 'provinces.geojson'), JSON.stringify({ type: 'FeatureCollection', features: provs }))
  // The countries around it, as the map draws them: an island Natural Earth gives one of them stays theirs (argentina.py).
  const world = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'countries.json'), 'utf8'))
  const neighbours = feature(world, world.objects.areas).features.filter(f => AR_NEIGHBOURS.includes(f.properties.id)).map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (neighbours.length !== AR_NEIGHBOURS.length) throw new Error(`argentina.mjs: ${neighbours.length} of its ${AR_NEIGHBOURS.length} neighbours in countries.json`)
  fs.writeFileSync(path.join(work, 'neighbours.geojson'), JSON.stringify({ type: 'FeatureCollection', features: neighbours }))
  fs.writeFileSync(path.join(work, 'config.json'), JSON.stringify({ provinces: Object.fromEntries(Object.entries(AR_PROVS).map(([k, [id]]) => [k, id])), leftOut: AR_LEFT_OUT }))
  python('argentina.py', ign, path.join(work, 'provinces.geojson'), path.join(work, 'neighbours.geojson'), path.join(work, 'config.json'), work)
  const names = new Map((await arDepartments()).map(d => [d.code, d.name]))
  const deptsOf = new Map() // province code → department nodes
  for (const f of JSON.parse(fs.readFileSync(path.join(work, 'departments.geojson'), 'utf8')).features) {
    const { code } = f.properties
    if (!names.has(code)) throw new Error(`argentina.mjs: ${code} isn't one of IGN's departments`)
    const pp = code.slice(0, 2)
    const g = project(f)
    g.properties = { id: 'ar' + code, n: names.get(code) }
    if (!deptsOf.has(pp)) deptsOf.set(pp, [])
    deptsOf.get(pp).push(node(g, hosted(g.properties.id)))
  }
  for (const list of deptsOf.values()) list.sort((a, b) => a.id.localeCompare(b.id))
  const n = [...deptsOf.values()].reduce((a, l) => a + l.length, 0)
  if (n !== names.size) throw new Error(`argentina.mjs: ${n} of ${names.size} departments drawn`)
  fs.rmSync(work, { recursive: true, force: true })
  return new Map([...deptsOf].sort(([a], [b]) => a.localeCompare(b)))
}

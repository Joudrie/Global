// Flag Map: Colombia below its departments, its municipalities. Shared by flags.mjs and geo.mjs.
//
//   a1/co            the 32 departments and Bogotá (Natural Earth's, as before:
//                    "CO-ANT"; Cundinamarca "COL-1398" and Bogotá "COL-1399",
//                    which Natural Earth gives no ISO code)
//   co/m/<DD>        one department's municipalities, by DANE's two-digit
//                    department code ("co/m/05": Antioquia's); ids "co" + the
//                    five-digit DIVIPOLA code ("co05001": Medellín)
// Bogotá, D.C. is one municipality (11001): the last level, as Mexico City's
// alcaldías are not (DANE has no level between). The 18 áreas no
// municipalizadas of Amazonas, Guainía and Vaupés are DIVIPOLA's units with a
// code like any municipality's, and are on the map as DANE draws them.
//
// Boundaries: IGAC's (the Instituto Geográfico Agustín Codazzi, the authority
// on Colombia's territorial limits) municipalities and districts, as its open
// map service serves them (mapas2.igac.gov.co, "limites", its layer
// "municipios"; CC BY 4.0, credited "IGAC – Límites de entidades
// territoriales"). IGAC draws no áreas no municipalizadas: theirs are DANE's,
// from geoBoundaries' COL ADM2 (DANE's Marco Geoestadístico Nacional, CC BY
// 4.0 as geoBoundaries records it), and take the rest of their department.
// (DANE's own newest MGN, MGN2025, can't be used: its metadata forbids
// modifying or redistributing it without DANE's written leave.)
// Each department's municipalities are fitted to the department as the map
// already draws it (colombia.py), so each department is their union.
// Codes and names: DANE's DIVIPOLA (datos.gov.co, "DIVIPOLA - Códigos
// municipios", CC BY-SA 4.0), the official names ("SAN JOSÉ DE CÚCUTA"),
// written as Spanish writes them ("San José de Cúcuta": coName).
//
// Flags (coWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the municipality's DANE code (P7325), when they agree, and only a current,
// not deprecated one, of a place not dissolved; never the arms (a file named
// as an "escudo", seal or logo is never taken: match.mjs → pickMexicanFlag).
//
// FLAGMAP_ONLY=co: flags.mjs and geo.mjs rebuild only Colombia's (its
// municipal flags; co/, and a1/co given each department's key to its
// municipalities), downloading only DIVIPOLA, IGAC's and geoBoundaries'
// files and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import { CACHE, GEO_DIR, download, fetchRetry, python } from './common.mjs'
import { buildIndex, pickMexicanFlag, qid, MAP_SCALE } from './match.mjs'

const DIR = path.join(CACHE, 'co')
/** IGAC's municipalities and districts: its open map service's layer "municipios". */
const IGAC = 'https://mapas2.igac.gov.co/server/rest/services/limites/limites/MapServer/1'
/** DIVIPOLA, DANE's codes and names, on datos.gov.co (Socrata). */
const DIVIPOLA = 'https://www.datos.gov.co/resource/gdxc-w37w.json?$limit=5000&$order=cod_mpio'
/** geoBoundaries' COL ADM2 (gbOpen, the snapshot of 2 November 2026), for the áreas no municipalizadas. */
export const GB_COL = 'https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/COL/ADM2/geoBoundaries-COL-ADM2_simplified.geojson'

/** The 18 áreas no municipalizadas (DIVIPOLA code) → their name in
 *  geoBoundaries' COL ADM2, where IGAC has none (each found inside its own
 *  department: Puerto Colombia is also a town of Atlántico's). */
export const CO_ANM = {
  91263: 'El Encanto', 91405: 'La Chorrera', 91407: 'La Pedrera', 91430: 'La Victoria (Pacoa)', 91460: 'Mirití-paraná (Campoamor)',
  91530: 'Puerto Alegría', 91536: 'Puerto Arica', 91669: 'Santander (Araracuara)', 91798: 'Tarapacá',
  94883: 'San Felipe', 94884: 'Puerto Colombia', 94885: 'La Guadalupe', 94886: 'Cacahual', 94887: 'Paná-paná (Campo Alegre)', 94888: 'Morichal (Morichal Nuevo)',
  97511: 'Pacoa (Cor. Departamental)', 97777: 'Papunaua(cor. Departamental)', 97889: 'Yavaraté  (Cor. Departamental)',
}

/** DANE's department codes → the department's id on the map (a1/co.json: Natural Earth's). */
export const CO_DEPTS = {
  '05': 'CO-ANT', '08': 'CO-ATL', '11': 'COL-1399', '13': 'CO-BOL', '15': 'CO-BOY', '17': 'CO-CAL', '18': 'CO-CAQ', '19': 'CO-CAU',
  '20': 'CO-CES', '23': 'CO-COR', '25': 'COL-1398', '27': 'CO-CHO', '41': 'CO-HUI', '44': 'CO-LAG', '47': 'CO-MAG', '50': 'CO-MET',
  '52': 'CO-NAR', '54': 'CO-NSA', '63': 'CO-QUI', '66': 'CO-RIS', '68': 'CO-SAN', '70': 'CO-SUC', '73': 'CO-TOL', '76': 'CO-VAC',
  '81': 'CO-ARA', '85': 'CO-CAS', '86': 'CO-PUT', '88': 'CO-SAP', '91': 'CO-AMA', '94': 'CO-GUA', '95': 'CO-GUV', '97': 'CO-VAU', '99': 'CO-VID',
}
/** Bogotá, D.C.: its department's one municipality, the last level. */
const BOGOTA = '11'

/** flags.json entries FLAGMAP_ONLY=co replaces: Colombia's municipalities ("co05001"). */
export const coOwns = id => /^co\d{5}$/.test(id)

/** A department's level below, by its id on the map: "CO-ANT" → "co/m/05";
 *  undefined for Bogotá (one municipality) and anything not Colombian. */
export function coDeptKey(id) {
  const dd = Object.keys(CO_DEPTS).find(k => CO_DEPTS[k] === id)
  return dd && dd !== BOGOTA ? `co/m/${dd}` : undefined
}

// Words Spanish writes in lower case inside a name ("San Juan de Río Seco",
// "Valle del Guamuez"), never at its start ("El Carmen de Bolívar").
const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en'])
/** DANE's capitals → the name as Spanish writes it: "SAN JOSÉ DE CÚCUTA" →
 *  "San José de Cúcuta", "MIRITÍ - PARANÁ" → "Mirití - Paraná",
 *  "BOGOTÁ, D.C." → "Bogotá, D.C.". */
export function coName(upper) {
  let first = true
  return upper.trim().replace(/\s+/g, ' ').split(' ').map(w => {
    if (/^(\p{Lu}\.)+$/u.test(w) || w === '-') return w // "D.C.", a dash
    const lower = w.toLocaleLowerCase('es')
    const out = !first && SMALL.has(lower) ? lower : lower.replace(/(^|[-'(])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('es'))
    first = false
    return out
  }).join(' ')
}

/** DIVIPOLA's municipalities, districts and áreas no municipalizadas:
 *  [{ code, name }], code the five-digit DANE code, name as coName writes
 *  it. Downloaded once into the cache. */
export async function coMunicipalities() {
  const file = path.join(DIR, 'divipola.json')
  await download(DIVIPOLA, file, { tries: 4 })
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (rows.length < 1100) throw new Error(`colombia.mjs: DIVIPOLA has ${rows.length} rows`)
  return rows.map(r => ({ code: String(r.cod_mpio).trim(), name: coName(String(r.nom_mpio)) }))
}

/** IGAC's municipalities and districts as one GeoJSON file (props: MpCodigo,
 *  MpNombre), in longitude and latitude, downloaded once, a hundred at a time. */
export async function igacFile() {
  const file = path.join(DIR, 'igac-municipios.geojson')
  if (fs.existsSync(file)) return file
  fs.mkdirSync(DIR, { recursive: true })
  const q = o => new URLSearchParams({ where: '1=1', outFields: 'MpCodigo,MpNombre', outSR: '4326', geometryPrecision: '6', orderByFields: 'MpCodigo', resultOffset: String(o), resultRecordCount: '100', f: 'geojson' })
  const count = (await (await fetchRetry(`${IGAC}/query?where=1%3D1&returnCountOnly=true&f=json`, { tries: 4 })).json()).count
  const features = []
  for (let o = 0; o < count; o += 100) {
    process.stderr.write(`download ${IGAC} ${o}–${Math.min(count, o + 100)} of ${count}\n`)
    features.push(...(await (await fetchRetry(`${IGAC}/query?${q(o)}`, { tries: 4, timeout: 600_000 })).json()).features)
  }
  if (features.length !== count) throw new Error(`colombia.mjs: ${features.length} of IGAC's ${count} municipalities`)
  fs.writeFileSync(file + '.part', JSON.stringify({ type: 'FeatureCollection', features }))
  fs.renameSync(file + '.part', file)
  return file
}

/** geoBoundaries' COL ADM2 (simplified: only its áreas no municipalizadas are used), downloaded once. */
export async function gbFile() {
  const file = path.join(DIR, 'geoBoundaries-COL-ADM2_simplified.geojson')
  await download(GB_COL, file, { tries: 4, timeout: 600_000 })
  return file
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
const daneQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P7325 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** A DANE code as Wikidata may write it ("05001", "5001") → its five digits, or ''. */
export const daneKey = s => { const d = String(s ?? '').replace(/\D/g, ''); return d.length === 5 ? d : d.length === 4 ? '0' + d : '' }

/** The one flag a code's items agree on (each item's flag, never its arms:
 *  match.mjs → pickMexicanFlag), or null. `by`: buildIndex's, of 'wd' rows. */
function agreed(items, by) {
  const picks = new Map()
  for (const q of [...items].sort()) {
    const it = [...(by.wd.get(q) ?? [])][0]
    const f = it ? pickMexicanFlag(it) : null
    if (f && !picks.has(f)) picks.set(f, q)
  }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

/** Colombia's municipalities' flags for flags.mjs: [{ geoid, name, kind, item,
 *  file, via }]. `sparql`: flags.mjs's (cached) Wikidata query. Bogotá is a
 *  department on the map: its flag is the department's, not here. */
export async function coWanted({ sparql }) {
  const munis = await coMunicipalities()
  const rows = (await sparql(daneQuery)).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: daneKey(x.id.value) }))
  const by = buildIndex(rows)
  const itemsOf = new Map() // DANE code → its items
  for (const r of rows) {
    if (!r.code) continue
    if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
    itemsOf.get(r.code).add(r.item)
  }
  const wanted = []
  for (const { code, name } of munis) {
    if (code.slice(0, 2) === BOGOTA) continue
    const f = itemsOf.has(code) ? agreed(itemsOf.get(code), by) : null
    if (f) wanted.push({ geoid: 'co' + code, name, kind: 'municipality', ...f, via: 'DANE code' })
  }
  process.stderr.write(`co: ${wanted.length} of ${munis.length} municipalities with a flag on Wikidata\n`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Colombia's municipalities (by department: "05") as Flag Map nodes, fitted
 *  to the departments as a1/co.json draws them (colombia.py), so call this
 *  once a1/co.json is written. `project`, `node`, `hosted`: geo.mjs's.
 *  Returns Map(department code → nodes), without Bogotá (the last level). */
export async function coLevels({ project, node, hosted }) {
  const [igac, gb] = [await igacFile(), await gbFile()]
  const work = path.join(CACHE, 'colombia')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/co.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
  const depts = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (depts.length !== 33) throw new Error(`colombia.mjs: ${depts.length} departments in a1/co.json, not 33`)
  fs.writeFileSync(path.join(work, 'departments.geojson'), JSON.stringify({ type: 'FeatureCollection', features: depts }))
  fs.writeFileSync(path.join(work, 'config.json'), JSON.stringify({ departments: CO_DEPTS, anm: CO_ANM }))
  python('colombia.py', igac, gb, path.join(work, 'departments.geojson'), path.join(work, 'config.json'), work)
  const munisOf = new Map() // department code → municipality nodes
  const names = new Map((await coMunicipalities()).map(m => [m.code, m.name]))
  for (const f of JSON.parse(fs.readFileSync(path.join(work, 'municipalities.geojson'), 'utf8')).features) {
    const { code } = f.properties
    if (!names.has(code)) throw new Error(`colombia.mjs: ${code} isn't in DIVIPOLA`)
    const dd = code.slice(0, 2)
    if (dd === BOGOTA) continue
    const g = project(f)
    g.properties = { id: 'co' + code, n: names.get(code) }
    if (!munisOf.has(dd)) munisOf.set(dd, [])
    munisOf.get(dd).push(node(g, hosted(g.properties.id)))
  }
  for (const list of munisOf.values()) list.sort((a, b) => a.id.localeCompare(b.id))
  const n = [...munisOf.values()].reduce((a, l) => a + l.length, 0)
  const want = [...names.keys()].filter(c => c.slice(0, 2) !== BOGOTA).length
  if (n !== want) throw new Error(`colombia.mjs: ${n} of ${want} municipalities drawn`)
  return new Map([...munisOf].sort(([a], [b]) => a.localeCompare(b)))
}

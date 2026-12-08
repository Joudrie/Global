// Flag Map: Spain below its provinces, its 8,000-odd municipalities. Shared by flags.mjs and geo.mjs.
//
//   a1/es            the 17 autonomous communities, Ceuta and Melilla (europe.mjs → SPAIN, as before)
//   a2/ES-<x>        a community's provinces (as before)
//   es/m/<NN>        one province's municipalities, by the INE's two-digit
//                    province code ("es/m/08": Barcelona's); ids "es" + the
//                    INE's five-digit municipality code ("es08019": Barcelona)
// A community that is one province (Madrid, Murcia, Asturias, Cantabria, La
// Rioja, Navarre, the Balearic Islands) goes straight from the first level to
// its municipalities; Ceuta and Melilla, each one municipality, are the last
// level themselves.
//
// Boundaries: the Instituto Geográfico Nacional's administrative units
// (INSPIRE Administrative Units, www.ign.es/wfs-inspire/unidades-administrativas,
// the municipal boundaries of its Base de Datos de Delimitaciones Territoriales;
// CC BY 4.0, "© Instituto Geográfico Nacional"), read from its open WFS
// (the download centre's file needs a form), fitted to the provinces the map
// already draws (spain.py), so each province is the union of its municipalities
// and the levels meet.
//
// Flags (esWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the municipality's INE code (P772), when they agree, and only a current,
// not deprecated one, of a place not dissolved. No coat of arms (P94) stands in
// for a flag, nor a file named as one ("Escudo de…") that P41 lists; a file
// whose licence isn't free is skipped by flags.mjs.
//
// FLAGMAP_ONLY=es: flags.mjs and geo.mjs rebuild only Spain's (its municipal
// flags; a1/es, a2/ES-*, es/m/), downloading only Natural Earth's divisions, the
// IGN's municipalities and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { CACHE, NE, naturalEarth, readShapefile, fetchRetry, python, sleep } from './common.mjs'
import { buildIndex, matchWikidata, qid } from './match.mjs'
import { worldAdmin1 } from './world.mjs'

const DIR = path.join(CACHE, 'es')
const WFS = 'https://www.ign.es/wfs-inspire/unidades-administrativas'
/** flags.json kind of Spain's municipalities (FLAGMAP_ONLY=es rebuilds only these). */
export const ES_KIND = 'municipality'
/** A Spanish municipality's id: "es" + its INE code. */
export const ES_ID = /^es\d{5}$/

/** The INE's province codes → Natural Earth's division id (ISO 3166-2) the map uses, and the province's name in English. */
export const PROVINCE = {
  '01': ['ES-VI', 'Álava'], '02': ['ES-AB', 'Albacete'], '03': ['ES-A', 'Alicante'], '04': ['ES-AL', 'Almería'], '05': ['ES-AV', 'Ávila'],
  '06': ['ES-BA', 'Badajoz'], '07': ['ES-PM', 'Balearic Islands'], '08': ['ES-B', 'Barcelona'], '09': ['ES-BU', 'Burgos'], '10': ['ES-CC', 'Cáceres'],
  '11': ['ES-CA', 'Cádiz'], '12': ['ES-CS', 'Castellón'], '13': ['ES-CR', 'Ciudad Real'], '14': ['ES-CO', 'Córdoba'], '15': ['ES-C', 'A Coruña'],
  '16': ['ES-CU', 'Cuenca'], '17': ['ES-GI', 'Girona'], '18': ['ES-GR', 'Granada'], '19': ['ES-GU', 'Guadalajara'], '20': ['ES-SS', 'Gipuzkoa'],
  '21': ['ES-H', 'Huelva'], '22': ['ES-HU', 'Huesca'], '23': ['ES-J', 'Jaén'], '24': ['ES-LE', 'León'], '25': ['ES-L', 'Lleida'],
  '26': ['ES-LO', 'La Rioja'], '27': ['ES-LU', 'Lugo'], '28': ['ES-M', 'Madrid'], '29': ['ES-MA', 'Málaga'], '30': ['ES-MU', 'Murcia'],
  '31': ['ES-NA', 'Navarre'], '32': ['ES-OR', 'Ourense'], '33': ['ES-O', 'Asturias'], '34': ['ES-P', 'Palencia'], '35': ['ES-GC', 'Las Palmas'],
  '36': ['ES-PO', 'Pontevedra'], '37': ['ES-SA', 'Salamanca'], '38': ['ES-TF', 'Santa Cruz de Tenerife'], '39': ['ES-S', 'Cantabria'], '40': ['ES-SG', 'Segovia'],
  '41': ['ES-SE', 'Seville'], '42': ['ES-SO', 'Soria'], '43': ['ES-T', 'Tarragona'], '44': ['ES-TE', 'Teruel'], '45': ['ES-TO', 'Toledo'],
  '46': ['ES-V', 'Valencia'], '47': ['ES-VA', 'Valladolid'], '48': ['ES-BI', 'Biscay'], '49': ['ES-ZA', 'Zamora'], '50': ['ES-Z', 'Zaragoza'],
  '51': ['ES-CE', 'Ceuta'], '52': ['ES-ML', 'Melilla'],
}

// ── the IGN's municipalities ────────────────────────────────────────────────
const unescape = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
/** One WFS page (GML 3.2) → features { code, name, geometry }. */
function parsePage(gml) {
  const out = []
  for (const m of gml.split('<wfs:member>').slice(1)) {
    const code = m.match(/<au:nationalCode>(\d+)<\/au:nationalCode>/)?.[1]
    const name = m.match(/<gn:text>([^<]*)<\/gn:text>/)?.[1]
    const polys = []
    for (const p of m.split('<gml:Polygon ').slice(1)) {
      const rings = [...p.split('</gml:Polygon>')[0].matchAll(/<gml:posList[^>]*>([^<]*)<\/gml:posList>/g)].map(x => {
        const v = x[1].trim().split(/\s+/).map(Number)
        const r = []
        for (let i = 0; i + 1 < v.length; i += 2) r.push([Math.round(v[i] * 1e5) / 1e5, Math.round(v[i + 1] * 1e5) / 1e5])
        return r
      })
      if (rings.length) polys.push(rings)
    }
    out.push({ type: 'Feature', properties: { code, name: name ? unescape(name) : '' }, geometry: { type: 'MultiPolygon', coordinates: polys } })
  }
  return out
}

/** The IGN's municipalities (GeoJSON, longitude and latitude, props code: the
 *  IGN's national code, its last five digits the INE's; name), downloaded once,
 *  a page at a time (kept, so an interrupted download goes on where it stopped). */
export async function esMunicipalitiesFile() {
  const file = path.join(DIR, 'municipios.geojson')
  if (fs.existsSync(file)) return file
  const pages = path.join(DIR, 'pages')
  fs.mkdirSync(pages, { recursive: true })
  const filter = '<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0" xmlns:au="http://inspire.ec.europa.eu/schemas/au/4.0" xmlns:gmd="http://www.isotc211.org/2005/gmd">'
    + '<fes:PropertyIsEqualTo><fes:ValueReference>au:nationalLevelName/gmd:LocalisedCharacterString</fes:ValueReference><fes:Literal>Municipio</fes:Literal></fes:PropertyIsEqualTo></fes:Filter>'
  const PAGE = 100
  const features = []
  for (let start = 0; ; start += PAGE) {
    const part = path.join(pages, `${String(start).padStart(5, '0')}.json`)
    let got
    if (fs.existsSync(part)) got = JSON.parse(fs.readFileSync(part, 'utf8'))
    else {
      const q = new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'au:AdministrativeUnit', srsName: 'EPSG:4326',
        count: String(PAGE), startIndex: String(start), sortBy: 'au:nationalCode', FILTER: filter })
      process.stderr.write(`IGN municipalities from ${start}\n`)
      const gml = await (await fetchRetry(`${WFS}?${q}`, { tries: 6, timeout: 600_000 })).text()
      if (!/<wfs:FeatureCollection/.test(gml)) throw new Error(`IGN: ${gml.slice(0, 300)}`)
      got = parsePage(gml)
      fs.writeFileSync(part, JSON.stringify(got))
      await sleep(1000)
    }
    features.push(...got)
    if (got.length < PAGE) break
  }
  if (features.length < 8100) throw new Error(`IGN: ${features.length} municipalities`)
  fs.writeFileSync(file + '.part', JSON.stringify({ type: 'FeatureCollection', features }))
  fs.renameSync(file + '.part', file)
  fs.rmSync(pages, { recursive: true, force: true })
  return file
}

/** Spain's municipalities: [{ id, code (INE), n, province (INE code) }], by id. */
export async function esMunicipalities() {
  const { features } = JSON.parse(fs.readFileSync(await esMunicipalitiesFile(), 'utf8'))
  return features.map(f => ineOf(f.properties)).filter(Boolean).sort((a, b) => a.id.localeCompare(b.id))
}
/** An IGN unit's properties → its municipality, or null. The IGN's code is
 *  "34", the community's and the province's INE codes and the INE's
 *  municipality code ("34090808019": Barcelona, 08019); a condominium, land two
 *  or more municipalities hold in common (the Bardenas Reales, Burgos's
 *  "Comunidad de…"), has "53" where the municipality's province code would be,
 *  and isn't a municipality: its land joins the municipality beside it (spain.py). */
function ineOf(p) {
  const c = String(p.code ?? '')
  if (!/^34\d{9}$/.test(c) || c.slice(6, 8) !== c.slice(4, 6) || !PROVINCE[c.slice(4, 6)]) return null
  const code = c.slice(6)
  return { id: 'es' + code, code, n: p.name, province: code.slice(0, 2) }
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
/** A file whose name says it's a coat of arms, not a flag (P41 now and then
 *  lists one), or a proposal or an unofficial flag. */
const NOT_FLAG = /^(escudo|coat[ _]of[ _]arms|blas[oó]n)|bandera y escudo|unofficial|no oficial|propuesta|proposal/i
const ineQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P772 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** Spain's municipalities' flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  `sparql`: flags.mjs's (cached) Wikidata query. */
export async function esWanted({ sparql }) {
  const munis = await esMunicipalities()
  const rows = (await sparql(ineQuery)).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: x.id.value.trim() }))
  const by = buildIndex(rows.filter(r => !NOT_FLAG.test(decodeURIComponent(r.flag.replace(/^.*\//, '')))))
  const itemsOf = new Map() // INE code → its items
  for (const r of rows) {
    if (!/^\d{5}$/.test(r.code)) continue // (an 11-digit code is a village's, a singular population entity)
    if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
    itemsOf.get(r.code).add(r.item)
  }
  /** The one flag the items agree on, or null. */
  const agreed = list => {
    const ms = [...list].sort().map(q => matchWikidata(q, by)).filter(Boolean)
    return ms.length && ms.every(m => m.file === ms[0].file) ? ms[0] : null
  }
  const wanted = []
  // (Ceuta and Melilla, their province's one municipality, are the first level's: their flags are the communities'.)
  const one = new Set(Object.keys(PROVINCE).filter(p => munis.filter(m => m.province === p).length === 1))
  for (const m of munis) {
    if (one.has(m.province)) continue
    const f = itemsOf.has(m.code) ? agreed(itemsOf.get(m.code)) : null
    if (f) wanted.push({ geoid: m.id, name: `${m.n}, ${PROVINCE[m.province][1]}`, kind: ES_KIND, ...f, via: 'INE code' })
  }
  process.stderr.write(`es: ${wanted.length} of ${munis.length} municipalities with a flag on Wikidata\n`)
  return wanted
}

/** flags.json entries FLAGMAP_ONLY=es replaces: Spain's municipalities. */
export const esOwns = id => ES_ID.test(id)

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Natural Earth's Spanish provinces, as geo.mjs gives them to conform.py
 *  (world.mjs → worldAdmin1: id, name, name_en, region), for a build of Spain
 *  alone (FLAGMAP_ONLY=es), with their geometry. */
export async function esNaturalEarthRows() {
  const trim = v => (typeof v === 'string' ? v.replace(/^[\s\0]+|[\s\0]+$/g, '') : v)
  const rows = (await readShapefile(await naturalEarth(NE.admin1))).filter(f => trim(f.properties.adm0_a3) === 'ESP')
    .map(f => ({ ...Object.fromEntries(Object.entries(f.properties).map(([k, v]) => [k, trim(v)])), geometry: f.geometry }))
  return worldAdmin1(rows).filter(r => r.unit === 'es')
}

const INE_OF = new Map(Object.entries(PROVINCE).map(([code, [id]]) => [id, code]))
/** Spain's municipalities as Flag Map nodes, fitted to the given provinces
 *  (features in longitude and latitude with props id: "ES-B", and region).
 *  `project`, `node`, `hosted`: geo.mjs's. `regions`: also give back the
 *  provinces and the regions dissolved from them (FLAGMAP_ONLY=es).
 *  Returns { municipalitiesOf: Map(INE province code → nodes), key: Map(province id → its level's file), provinces?, regions? }. */
export async function esLevels({ project, node, hosted, provinces, regions = false }) {
  const work = path.join(DIR, 'work')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const munis = new Map((await esMunicipalities()).map(m => [m.code, m]))
  const fc = features => JSON.stringify({ type: 'FeatureCollection', features })
  const { features } = JSON.parse(fs.readFileSync(await esMunicipalitiesFile(), 'utf8'))
  const rows = []
  for (const f of features) {
    const c = String(f.properties.code ?? '')
    const m = c.slice(6, 8) === c.slice(4, 6) ? munis.get(c.slice(6)) : null
    if (m) rows.push({ type: 'Feature', properties: { id: m.id, province: m.province }, geometry: f.geometry })
  }
  features.length = 0
  fs.writeFileSync(path.join(work, 'municipios.geojson'), fc(rows))
  rows.length = 0
  const ps = provinces.map(f => {
    const code = INE_OF.get(f.properties.id)
    if (!code) throw new Error(`spain.mjs: no INE code for ${f.properties.id}`)
    return { type: 'Feature', properties: { province: code, region: f.properties.region ?? null }, geometry: f.geometry }
  })
  if (ps.length !== 52) throw new Error(`spain.mjs: ${ps.length} provinces, not 52`)
  fs.writeFileSync(path.join(work, 'provinces.geojson'), fc(ps))
  python('spain.py', work, ...(regions ? ['regions'] : []))
  const read = name => JSON.parse(fs.readFileSync(path.join(work, 'out', `${name}.geojson`), 'utf8')).features
  const municipalitiesOf = new Map()
  for (const f of read('municipalities')) {
    const m = munis.get(f.properties.id.slice(2))
    const g = project(f)
    g.properties = { id: m.id, n: m.n }
    if (!municipalitiesOf.has(m.province)) municipalitiesOf.set(m.province, [])
    municipalitiesOf.get(m.province).push(node(g, hosted(m.id)))
  }
  for (const list of municipalitiesOf.values()) list.sort((a, b) => a.id.localeCompare(b.id))
  const count = [...municipalitiesOf.values()].reduce((a, l) => a + l.length, 0)
  if (count !== munis.size) throw new Error(`spain.mjs: ${count} of ${munis.size} municipalities drawn`)
  // (Ceuta and Melilla are one municipality each: the last level themselves.)
  const key = new Map([...INE_OF].filter(([, code]) => (municipalitiesOf.get(code)?.length ?? 0) > 1).map(([id, code]) => [id, `es/m/${code}`]))
  const out = { municipalitiesOf: new Map([...municipalitiesOf].filter(([code]) => municipalitiesOf.get(code).length > 1)), key }
  if (regions) {
    out.provinces = read('provinces').map(f => ({ ...f, properties: { id: PROVINCE[f.properties.province][0], region: f.properties.region } }))
    out.regions = read('regions').map(f => ({ ...f, properties: { id: f.properties.region } }))
  }
  return out
}

/** Hangs each province's municipalities below it: a community's provinces
 *  (`regionKids`), or the community itself where it is one province (a1/es). */
export function esAttach(es, list, regionKids, provinceOfRegion) {
  const attach = (n, provinceId) => {
    const k = es.key.get(provinceId)
    if (!k) return
    n.feature.properties.k = k
    n.kids = es.municipalitiesOf.get(k.slice(5))
  }
  for (const n of list) {
    if (regionKids.has(n.id)) for (const p of regionKids.get(n.id)) attach(p, p.id)
    else if (provinceOfRegion.has(n.id)) attach(n, provinceOfRegion.get(n.id))
  }
}

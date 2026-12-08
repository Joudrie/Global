// Flag Map: the United Kingdom below its four nations. Shared by flags.mjs and geo.mjs.
//
//   a1/gb            England, Scotland, Wales and Northern Ireland (ids GB-ENG…, as before)
//   gb/c/ENG         England's 48 ceremonial counties (id "gb-" + the county's name: "gb-kent";
//                    "gb-east-riding"),
//                    the counties people know, each the union of its districts
//   gb/c/SCT, WLS,   Scotland's 32 council areas, Wales's 22 principal areas and Northern
//   NIR              Ireland's 11 districts (id "gb" + the GSS code: "gbS12000047")
//   gb/d/<county>    an English county's districts and unitary authorities
//                    ("gbE07000106"); a county that is one district (Rutland,
//                    Bristol, the Isle of Wight…) is the last level itself
//
// Boundaries: the ONS's Local Authority Districts (December 2025, generalised
// and clipped, UK: geoportal.statistics.gov.uk, Open Government Licence v3:
// "Contains OS data © Crown copyright and database right 2025"; Northern
// Ireland's "Contains LPS Intellectual Property © Crown copyright and database
// right 2025"), fitted to Natural Earth's outline of each nation (uk.py), so
// the nations are the union of their districts and the first level's outline.
// England's ceremonial counties are unions of whole districts (Lieutenancies
// Act 1997, Schedule 1, as amended to 2025): CEREMONIAL below. (Stockton-on-Tees,
// which the Act divides along the Tees between Durham and North Yorkshire, is
// shown whole in Durham, where most of it lies.)
//
// Northern Ireland: its 11 districts, not the six traditional counties. The
// districts are the local government; the counties have no flag on Wikidata
// (none of the six county items has one) and no open, current boundary in the
// ONS's series, so a county layer would only add six plain areas.
//
// Parishes and communities, a level further down, are left out: Wikidata has
// a flag for barely ten of England's 10,000 parishes by GSS code, and
// Wikimedia was throttling this build's address, so Commons' categories
// couldn't be read to find more (see flags below).
//
// Flags (ukWanted, for flags.mjs), each only through the place's own record:
//   - a ceremonial county: its own Wikidata item's flag (P41; CEREMONIAL →
//     `item`), or, where that item has none, the item of the county it
//     continues whose registered flag it flies (`flag`: Cornwall, County
//     Durham, Gloucestershire's Severn Cross, the East Riding of Yorkshire);
//   - a district: the flag of the Wikidata items with its GSS code (P836),
//     when they agree; else Natural Earth's item for the same district (the
//     same name, in the same nation: "Coventry"); else the flag of the one
//     town or city of its own name that Wikidata places in it (P131: Lincoln
//     in the City of Lincoln, St Albans); else the app's own flag for a
//     council area of the same name (src/data/challenges.ts: Gwynedd, Powys).
// A file whose name says it's unofficial is never used.
import fs from 'node:fs'
import path from 'node:path'
import { CACHE, ROOT, NE, naturalEarth, readShapefile, fetchRetry, python } from './common.mjs'
import { buildIndex, matchWikidata, qid } from './match.mjs'

export const ONS_LAD = 'Local_Authority_Districts_DEC_2025_Boundaries_UK_BGC'
const ONS = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/ArcGIS/rest/services/'
const DIR = path.join(CACHE, 'uk')
/** The four nations: Natural Earth's map unit, the level's file, the ISO code. */
export const NATIONS = { ENG: 'GB-ENG', SCT: 'GB-SCT', WLS: 'GB-WLS', NIR: 'GB-NIR' }
const NATION_NAME = { ENG: 'England', SCT: 'Scotland', WLS: 'Wales', NIR: 'Northern Ireland' }
/** flags.json kinds of the UK's places (FLAGMAP_ONLY=gb rebuilds only these). */
export const UK_KINDS = ['gb-county', 'gb-district']

const range = (pre, from, to, skip = []) => Array.from({ length: to - from + 1 }, (_, i) => pre + String(from + i).padStart(6, '0')).filter(c => !skip.includes(c))
/** England's 48 ceremonial counties: name, Wikidata item, the item whose flag it flies where its own has none, and its districts (GSS codes). */
export const CEREMONIAL = [
  ['Bedfordshire', 'Q23143', null, ['E06000055', 'E06000056', 'E06000032']],
  ['Berkshire', 'Q23220', null, range('E06', 36, 41)],
  ['Bristol', 'Q23154', null, ['E06000023']],
  ['Buckinghamshire', 'Q23229', null, ['E06000060', 'E06000042']],
  ['Cambridgeshire', 'Q23112', null, [...range('E07', 8, 12), 'E06000031']],
  ['Cheshire', 'Q23064', null, ['E06000049', 'E06000050', 'E06000006', 'E06000007']],
  ['City of London', 'Q23311', null, ['E09000001']],
  ['Cornwall', 'Q48790202', 'Q23148', ['E06000052', 'E06000053']],
  ['Cumbria', 'Q23066', null, ['E06000063', 'E06000064']],
  ['Derbyshire', 'Q23098', null, [...range('E07', 32, 39), 'E06000015']],
  ['Devon', 'Q23156', null, [...range('E07', 40, 47), 'E06000026', 'E06000027']],
  ['Dorset', 'Q23159', null, ['E06000059', 'E06000058']],
  ['Durham', 'Q23082', 'Q67300436', ['E06000047', 'E06000005', 'E06000001', 'E06000004']],
  ['East Riding of Yorkshire', 'Q23088', 'Q2194352', ['E06000011', 'E06000010']],
  ['East Sussex', 'Q23293', null, [...range('E07', 61, 65), 'E06000043']],
  ['Essex', 'Q23240', null, [...range('E07', 66, 77), 'E06000033', 'E06000034']],
  ['Gloucestershire', 'Q23165', 'Q67508687', [...range('E07', 78, 83), 'E06000025']],
  ['Greater London', 'Q23306', null, range('E09', 2, 33)],
  ['Greater Manchester', 'Q23099', null, range('E08', 1, 10)],
  ['Hampshire', 'Q23204', null, [...range('E07', 84, 94), 'E06000044', 'E06000045']],
  ['Herefordshire', 'Q23129', null, ['E06000019']],
  ['Hertfordshire', 'Q3410', null, ['E07000095', 'E07000096', 'E07000098', 'E07000099', 'E07000102', 'E07000103', ...range('E07', 240, 243)]],
  ['Isle of Wight', 'Q9679', null, ['E06000046']],
  ['Kent', 'Q23298', null, [...range('E07', 105, 116), 'E06000035']],
  ['Lancashire', 'Q23077', null, [...range('E07', 117, 128), 'E06000008', 'E06000009']],
  ['Leicestershire', 'Q23106', null, [...range('E07', 129, 135), 'E06000016']],
  ['Lincolnshire', 'Q23090', null, [...range('E07', 136, 142), 'E06000012', 'E06000013']],
  ['Merseyside', 'Q23100', null, range('E08', 11, 15)],
  ['Norfolk', 'Q23109', null, range('E07', 143, 149)],
  ['North Yorkshire', 'Q23086', null, ['E06000065', 'E06000014', 'E06000002', 'E06000003']],
  ['Northamptonshire', 'Q23115', null, ['E06000061', 'E06000062']],
  ['Northumberland', 'Q23079', null, ['E06000057']],
  ['Nottinghamshire', 'Q23092', null, [...range('E07', 170, 176), 'E06000018']],
  ['Oxfordshire', 'Q23169', null, range('E07', 177, 181)],
  ['Rutland', 'Q23107', null, ['E06000017']],
  ['Shropshire', 'Q23103', null, ['E06000051', 'E06000020']],
  ['Somerset', 'Q23157', null, ['E06000066', 'E06000022', 'E06000024']],
  ['South Yorkshire', 'Q23095', null, ['E08000017', 'E08000018', 'E08000038', 'E08000039']],
  ['Staffordshire', 'Q23105', null, [...range('E07', 192, 199), 'E06000021']],
  ['Suffolk', 'Q23111', null, ['E07000200', 'E07000202', 'E07000203', 'E07000244', 'E07000245']],
  ['Surrey', 'Q23276', null, range('E07', 207, 217)],
  ['Tyne and Wear', 'Q23080', null, [...range('E08', 21, 24), 'E08000037']],
  ['Warwickshire', 'Q23140', null, range('E07', 218, 222)],
  ['West Midlands', 'Q23124', null, range('E08', 25, 31)],
  ['West Sussex', 'Q23287', null, range('E07', 223, 229)],
  ['West Yorkshire', 'Q23083', null, range('E08', 32, 36)],
  ['Wiltshire', 'Q23183', null, ['E06000054', 'E06000030']],
  ['Worcestershire', 'Q23135', null, range('E07', 234, 239)],
].map(([n, item, flag, lads]) => ({ id: 'gb-' + slug(n), slug: slug(n), n, item, flag, lads }))
/** A county's id after "gb-": its name, in short where a deep link's 24 characters (flagmap/deepLink.ts) need it. */
function slug(n) { return n === 'East Riding of Yorkshire' ? 'east-riding' : n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') }

/** A district's name as shown: "Kingston upon Hull, City of" → "Kingston upon Hull". */
export const districtName = n => n.replace(/, (City|County) of$/, '')
/** A name for comparing districts' names across sources: "City of Edinburgh",
 *  "Edinburgh"; "Aberdeen City", "Aberdeen"; "Isle of Anglesey", "Anglesey". */
const nameKey = n => districtName(n).toLowerCase().replace(/^(city of|isle of) | (city|islands)$/g, '').replace(/[^a-z]+/g, ' ').trim()

// ── the ONS's districts ─────────────────────────────────────────────────────
/** The ONS's districts (GeoJSON, longitude and latitude), downloaded once, 50 a request. */
export async function ladFile() {
  const file = path.join(DIR, 'lad.geojson')
  if (fs.existsSync(file)) return file
  fs.mkdirSync(DIR, { recursive: true })
  const features = []
  for (let offset = 0; ; offset += 50) {
    const q = new URLSearchParams({ where: '1=1', outFields: 'LAD25CD,LAD25NM', outSR: '4326', f: 'geojson', geometryPrecision: '5',
      orderByFields: 'LAD25CD', resultOffset: String(offset), resultRecordCount: '50' })
    process.stderr.write(`ONS districts from ${offset}\n`)
    const j = await (await fetchRetry(`${ONS}${ONS_LAD}/FeatureServer/0/query?${q}`, { tries: 6 })).json()
    if (!Array.isArray(j.features)) throw new Error(`ONS: ${JSON.stringify(j).slice(0, 200)}`)
    features.push(...j.features)
    if (j.features.length < 50) break
  }
  if (features.length !== 361) throw new Error(`ONS: ${features.length} districts, not 361`)
  fs.writeFileSync(file + '.part', JSON.stringify({ type: 'FeatureCollection', features }))
  fs.renameSync(file + '.part', file)
  return file
}

/** Every district: { id, code, n, nation, county } (county: England's ceremonial county's slug). */
export async function ukDistricts() {
  const countyOf = new Map(CEREMONIAL.flatMap(c => c.lads.map(l => [l, c.slug])))
  const { features } = JSON.parse(fs.readFileSync(await ladFile(), 'utf8'))
  return features.map(f => {
    const code = f.properties.LAD25CD
    return { id: 'gb' + code, code, n: districtName(f.properties.LAD25NM), nation: { E: 'ENG', S: 'SCT', W: 'WLS', N: 'NIR' }[code[0]], county: countyOf.get(code) ?? null }
  }).sort((a, b) => a.code.localeCompare(b.code))
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
const UNOFFICIAL = /unofficial/i
const itemsQuery = ids => `
SELECT ?item ?flag ?rank WHERE {
  VALUES ?item { ${ids.map(q => 'wd:' + q).join(' ')} }
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`
const gssQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P836 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** Places with a flag that Wikidata puts in a district (P131), with their English names. */
const inDistrictQuery = `
SELECT ?item ?label ?gss WHERE {
  ?d wdt:P836 ?gss . FILTER(REGEX(?gss, "^(E0[6789]|S12|W06|N09)"))
  ?item wdt:P131 ?d ; wdt:P41 ?flag ; rdfs:label ?label . FILTER(LANG(?label) = "en")
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** The UK's places' flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  `sparql`: flags.mjs's (cached) Wikidata query; `neRows`: Natural Earth's
 *  first-level rows of the UK ({ name, region, wikidataid }); `appFlag(url)`: the
 *  Commons file of one of the app's own hosted flags, or null. */
export async function ukWanted({ sparql, neRows, appFlag }) {
  const districts = await ukDistricts()
  const gss = await sparql(gssQuery)
  const inDistrict = await sparql(inDistrictQuery)
  const items = [...new Set([...inDistrict.map(x => qid(x.item.value)), ...CEREMONIAL.flatMap(c => [c.item, c.flag].filter(Boolean)), ...neRows.map(r => qid(r.wikidataid)).filter(Boolean),
    ...gss.map(x => qid(x.item.value))])].sort()
  const rows = []
  for (let i = 0; i < items.length; i += 400) {
    for (const x of await sparql(itemsQuery(items.slice(i, i + 400)))) rows.push({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value })
  }
  const by = buildIndex(rows.filter(r => !UNOFFICIAL.test(decodeURIComponent(r.flag))))
  const itemsOf = new Map() // GSS code → its items
  for (const x of gss) {
    const code = x.id.value.trim()
    if (!itemsOf.has(code)) itemsOf.set(code, new Set())
    itemsOf.get(code).add(qid(x.item.value))
  }
  /** The one flag the items agree on, or null. */
  const agreed = list => {
    const ms = [...list].sort().map(q => matchWikidata(q, by)).filter(Boolean)
    return ms.length && ms.every(m => m.file === ms[0].file) ? ms[0] : null
  }
  const wanted = []
  for (const c of CEREMONIAL) {
    const m = matchWikidata(c.item, by) ?? (c.flag ? matchWikidata(c.flag, by) : null)
    if (m) wanted.push({ geoid: c.id, name: `${c.n}, England`, kind: 'gb-county', ...m })
  }
  // Natural Earth's districts, by name within their nation (only names that are one district's).
  const neByKey = new Map()
  for (const r of neRows) {
    const k = `${r.region}|${nameKey(r.name)}`
    neByKey.set(k, neByKey.has(k) ? null : r)
  }
  const { CHALLENGE_CONTINENTS } = await import(path.join(ROOT, 'src/data/challenges.ts'))
  const app = new Map()
  for (const s of CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === 'GB').subRegions) {
    const k = nameKey(s.name)
    app.set(k, app.has(k) ? null : s)
  }
  // A district's own town or city: of its name, in it (the only one of that name there).
  const townOf = new Map()
  for (const x of inDistrict) {
    const k = `${x.gss.value.trim()}|${nameKey(x.label.value)}`
    if (!townOf.has(k)) townOf.set(k, new Set())
    townOf.get(k).add(qid(x.item.value))
  }
  const keys = new Map()
  for (const d of districts) keys.set(`${d.nation}|${nameKey(d.n)}`, (keys.get(`${d.nation}|${nameKey(d.n)}`) ?? 0) + 1)
  const alone = new Set(CEREMONIAL.filter(c => c.lads.length === 1).flatMap(c => c.lads))
  for (const d of districts) {
    if (alone.has(d.code)) continue // the county itself, with the county's flag
    const key = `${d.nation}|${nameKey(d.n)}`
    const unique = keys.get(key) === 1
    const ne = unique ? neByKey.get(`${NATIONS[d.nation]}|${nameKey(d.n)}`) : null
    const s = unique && d.nation !== 'ENG' ? app.get(nameKey(d.n)) : null
    const fromApp = s?.flagUrl && appFlag(s.flagUrl)
    const via = (m, v) => (m ? { ...m, via: v } : null)
    const town = townOf.get(`${d.code}|${nameKey(d.n)}`)
    const m = (itemsOf.has(d.code) ? via(agreed(itemsOf.get(d.code)), 'GSS code') : null)
      ?? (ne ? via(matchWikidata(ne.wikidataid, by), 'Natural Earth') : null)
      ?? (town?.size === 1 ? via(agreed(town), 'Wikidata, its town') : null)
      ?? (fromApp && !UNOFFICIAL.test(fromApp) ? { file: fromApp, via: 'app' } : null)
    if (m) wanted.push({ geoid: d.id, name: `${d.n}, ${NATION_NAME[d.nation]}`, kind: 'gb-district', ...m })
  }
  process.stderr.write(`uk: ${wanted.filter(w => w.kind === 'gb-county').length} of ${CEREMONIAL.length} ceremonial counties, ${wanted.filter(w => w.kind === 'gb-district').length} districts with a flag\n`)
  return wanted
}

/** flags.json entries FLAGMAP_ONLY=gb replaces: the UK's places, and the
 *  Natural Earth divisions the map showed before ("GB-KEN"), never the nations. */
export const ukOwns = (id, m) => UK_KINDS.includes(m.kind) || (/^GB-/.test(id) && !Object.values(NATIONS).includes(id))

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** The UK's levels as Flag Map nodes: { nations, counties: Map(nation → nodes), districts: Map(county slug → nodes) }.
 *  `project`, `node`, `hosted`: geo.mjs's. */
export async function ukLevels({ project, node, hosted }) {
  const work = path.join(DIR, 'work')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  fs.copyFileSync(await ladFile(), path.join(work, 'lad.geojson'))
  const units = (await readShapefile(await naturalEarth(NE.units))).filter(f => f.properties.GU_A3?.replace(/\0/g, '').trim() in NATIONS)
  if (units.length !== 4) throw new Error(`${units.length} of the UK's nations in Natural Earth`)
  fs.writeFileSync(path.join(work, 'outline.geojson'), JSON.stringify({ type: 'FeatureCollection',
    features: units.map(f => ({ type: 'Feature', properties: { nation: f.properties.GU_A3.replace(/\0/g, '').trim() }, geometry: f.geometry })) }))
  fs.writeFileSync(path.join(work, 'counties.json'), JSON.stringify(Object.fromEntries(CEREMONIAL.flatMap(c => c.lads.map(l => [l, c.slug])))))
  python('uk.py', work)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, 'out', `${name}.geojson`), 'utf8')).features
  const byId = (a, b) => a.id.localeCompare(b.id)

  const districtNodes = read('districts').map(f => {
    const p = f.properties
    const g = project(f)
    g.properties = { id: 'gb' + p.code, n: districtName(p.name) }
    return { ...node(g, hosted(g.properties.id)), nation: p.nation, county: p.county }
  }).sort(byId)
  const districts = new Map() // county slug → its district nodes (only counties of more than one)
  const counties = new Map() // nation → the nodes of its level
  const shapes = new Map(read('counties').map(f => [f.properties.county, f]))
  counties.set('ENG', CEREMONIAL.map(c => {
    const kids = districtNodes.filter(d => d.county === c.slug)
    if (kids.length !== c.lads.length) throw new Error(`${c.n}: ${kids.length} of ${c.lads.length} districts`)
    const g = project(shapes.get(c.slug))
    g.properties = { id: c.id, n: c.n, k: kids.length > 1 ? `gb/d/${c.slug}` : undefined }
    if (kids.length > 1) districts.set(c.slug, kids)
    return node(g, hosted(c.id), kids.length > 1 ? kids : [])
  }).sort((a, b) => a.id.localeCompare(b.id)))
  for (const n of ['SCT', 'WLS', 'NIR']) counties.set(n, districtNodes.filter(d => d.nation === n))
  const nations = read('nations').map(f => {
    const code = f.properties.nation, id = NATIONS[code]
    const g = project(f)
    g.properties = { id, n: NATION_NAME[code], en: NATION_NAME[code], k: `gb/c/${code}` }
    return node(g, hosted(id), counties.get(code))
  }).sort((a, b) => a.id.localeCompare(b.id))
  return { nations, counties, districts }
}

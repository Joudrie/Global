// Flag Map: Portugal below its districts and autonomous regions, its 308
// municipalities (concelhos) and 3,259 parishes (freguesias). Shared by flags.mjs and geo.mjs.
//
//   a1/pt            the 18 districts, the Azores and Madeira (Natural Earth's, as before)
//   pt/m/<DD>        one district's or region's municipalities ("pt/m/11": Lisbon
//                    District's; "pt/m/20": the Azores', "pt/m/30": Madeira's); ids
//                    "pt" + the municipality's DICO, its four-digit INE code ("pt1106": Lisboa)
//   pt/f/<DICO>      one municipality's parishes ("pt/f/1106": Lisboa's 24); ids
//                    "pt" + the parish's DICOFRE, its six-digit code ("pt110658")
// A municipality that is one parish (São João da Madeira, Barrancos, São Brás
// de Alportel, Castanheira de Pêra, Alpiarça, Porto Santo, Corvo) is the last level.
//
// Boundaries: the Direção-Geral do Território's Carta Administrativa Oficial
// de Portugal, CAOP2025 (approved 28 January 2026: the parishes restored in
// 2025 among them; CC BY 4.0, credited "© DGT – CAOP2025"), its four
// GeoPackages (the mainland, Madeira, the Azores' two), fitted to the
// districts and regions the map already draws (portugal.py), so each is the
// union of its municipalities, and each municipality of its parishes.
//
// Flags (ptWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the place's INE code (P6324: four digits for a municipality, six for a
// parish), when they agree, and only a current, not deprecated one, of a place
// not dissolved. A municipality whose own item has none takes its city's
// (Lisbon: the municipality's item has the code, the city's the flag). Never a
// coat of arms (a "brasão") in a flag's place; a parish's flag before its
// estandarte (the square standard many have too); a parish never takes its
// municipality's flag (some parishes' items give it). The Azores and Madeira
// take the autonomous regions' flags, by their items (Natural Earth's are
// another's). A file whose licence isn't free is skipped by flags.mjs.
//
// FLAGMAP_ONLY=pt: flags.mjs and geo.mjs rebuild only Portugal's (its
// municipal, parish and regional flags; a1/pt's keys and patches, pt/),
// downloading only the CAOP and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { feature } from 'topojson-client'
import { geoEqualEarthRaw } from 'd3-geo'
import { CACHE, download, python } from './common.mjs'
import { commonsFile, usableFile, qid, MAP_SCALE } from './match.mjs'

const DIR = path.join(CACHE, 'pt')
const CAOP = 'https://geo2.dgterritorio.gov.pt/caop/'
/** The CAOP's three downloads and the GeoPackages in them (portugal.py reads these four). */
const ZIPS = {
  'CAOP_Continente_2025-gpkg.zip': ['Continente_CAOP2025.gpkg'],
  'CAOP_RAA_2025-gpkg.zip': ['ArqAcores_GOcidental_CAOP2025.gpkg', 'ArqAcores_GCentral_GOriental_CAOP2025.gpkg'],
  'CAOP_RAM_2025-gpkg.zip': ['ArqMadeira_CAOP2025.gpkg'],
}
/** flags.json kinds of Portugal's places (FLAGMAP_ONLY=pt rebuilds only these, and the two regions). */
export const PT_KIND = { municipality: 'municipality', parish: 'parish' }
/** A Portuguese municipality's id ("pt1106") or parish's ("pt110658"; Barcelos and Guimarães,
 *  past 99 parish codes, go on with letters: "pt0302FA"). */
export const PT_ID = /^pt\d{4}([0-9A-Z]{2})?$/
/** The autonomous regions' own items: Natural Earth gives the Azores and Madeira others, with no flag. */
const REGION_ITEM = { 'PT-20': ['Q25263', 'Azores'], 'PT-30': ['Q26253', 'Madeira'] }
/** Municipalities whose item (with the INE code) has no flag: their city's item, which has it. */
const CITY_ITEM = { '1106': 'Q597' } // Lisboa

/** The CAOP's folder, its GeoPackages downloaded and unzipped once. */
export async function caopDir() {
  for (const [zip, files] of Object.entries(ZIPS)) {
    if (files.every(f => fs.existsSync(path.join(DIR, f)))) continue
    const to = path.join(DIR, zip)
    await download(CAOP + zip, to, { tries: 4, timeout: 900_000 })
    execFileSync('unzip', ['-o', '-q', '-j', to, '-d', DIR])
    fs.rmSync(to)
    for (const f of files) if (!fs.existsSync(path.join(DIR, f))) throw new Error(`CAOP: no ${f} in ${zip}`)
  }
  return DIR
}

/** The CAOP's places by code: { m: { DICO: [name, district or island] }, f: { DICOFRE: name } }. */
export async function ptPlaces() {
  const file = path.join(DIR, 'places.json')
  if (!fs.existsSync(file)) python('portugal.py', '--list', await caopDir(), file)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

/** A municipality's district or autonomous region (a1/pt's id): the first two
 *  digits of its code, Madeira's islands' 31 and 32, the Azores' 41 to 49. */
export const ptRegion = dico => (dico[0] === '3' ? 'PT-30' : dico[0] === '4' ? 'PT-20' : `PT-${dico.slice(0, 2)}`)
/** The level below a district or region: "PT-11" → "pt/m/11". */
export const ptRegionKey = id => `pt/m/${id.slice(3)}`

/** Names told apart where two in one parent share one: by their codes. (The
 *  CAOP has none so far: two Lagoas and two Calhetas are in different regions.) */
function names(list) {
  const count = new Map()
  for (const [, n] of list) count.set(n, (count.get(n) ?? 0) + 1)
  return new Map(list.map(([code, n]) => [code, count.get(n) > 1 ? `${n} (${code})` : n]))
}
/** Each place's display name: { m: DICO → name, f: DICOFRE → name }. */
function displayNames(places) {
  const m = new Map(), f = new Map()
  const byRegion = new Map(), byMuni = new Map()
  for (const [code, [n]] of Object.entries(places.m)) byRegion.set(ptRegion(code), [...(byRegion.get(ptRegion(code)) ?? []), [code, n]])
  for (const [code, n] of Object.entries(places.f)) byMuni.set(code.slice(0, 4), [...(byMuni.get(code.slice(0, 4)) ?? []), [code, n]])
  for (const list of byRegion.values()) for (const [k, v] of names(list)) m.set(k, v)
  for (const list of byMuni.values()) for (const [k, v] of names(list)) f.set(k, v)
  return { m, f }
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
/** A file named as a coat of arms, seal or logo, never a flag unless it says it's one too. */
const NOT_FLAG = /bras[aã]o|brasao|escudo|\bcoa\b|coat[ _]of[ _]arms|\barms\b|\barmas\b|\bselo\b|\bseal\b|\blogo|embl[eE]m/i
const FLAG_WORD = /flag|bandeira/i
/** A parish's estandarte (a square standard, carried, not flown): its flag comes first. */
const STANDARD = /estandarte|standard/i
/** An item's one flag: never arms; Wikidata's preferred one first, then a flag before a standard, then by name. */
function pick(files) {
  const ok = [...files.keys()].filter(f => !NOT_FLAG.test(f) || FLAG_WORD.test(f))
  const rank = f => (files.get(f) ? 0 : 2) + (STANDARD.test(f) ? 1 : 0)
  return ok.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0] ?? null
}
/** The one flag a set of items agrees on ({ item, file }), or null. */
function agreed(items) {
  if (!items?.size) return null
  const picks = new Map()
  for (const [item, files] of [...items].sort(([a], [b]) => a.localeCompare(b))) {
    const f = pick(files)
    if (f && !picks.has(f)) picks.set(f, item)
  }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

const codeQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P6324 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`
const itemQuery = ids => `
SELECT ?item ?flag ?rank WHERE {
  VALUES ?item { ${ids.map(q => 'wd:' + q).join(' ')} }
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`

/** Rows → key → Map(item → Map(file → preferred)). */
function index(rows, keyOf) {
  const out = new Map()
  for (const r of rows) {
    const file = commonsFile(r.flag.value)
    const key = keyOf(r)
    if (!key || !usableFile(file)) continue
    const item = qid(r.item.value)
    if (!out.has(key)) out.set(key, new Map())
    const items = out.get(key)
    if (!items.has(item)) items.set(item, new Map())
    items.get(item).set(file, (items.get(item).get(file) ?? false) || /PreferredRank$/.test(r.rank.value))
  }
  return out
}

/** Portugal's flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  `sparql`: flags.mjs's (cached) Wikidata query. */
export async function ptWanted({ sparql }) {
  const places = await ptPlaces()
  const shown = displayNames(places)
  const byCode = index(await sparql(codeQuery), r => (/^\d{4}([0-9A-Z]{2})?$/.test(r.id.value.trim()) ? r.id.value.trim() : ''))
  const byItem = index(await sparql(itemQuery([...Object.values(CITY_ITEM), ...Object.values(REGION_ITEM).map(([q]) => q)])), r => qid(r.item.value))
  const wanted = []
  for (const [id, [item, name]] of Object.entries(REGION_ITEM)) {
    const f = agreed(byItem.get(item))
    if (f) wanted.push({ geoid: id, name: `${name}, Portugal`, kind: 'region', ...f, via: 'Wikidata' })
  }
  const parishCount = new Map()
  for (const code of Object.keys(places.f)) parishCount.set(code.slice(0, 4), (parishCount.get(code.slice(0, 4)) ?? 0) + 1)
  const muniFlag = new Map()
  for (const [code, [, district]] of Object.entries(places.m)) {
    const f = agreed(byCode.get(code)) ?? (CITY_ITEM[code] ? agreed(byItem.get(CITY_ITEM[code])) : null)
    if (!f) continue
    muniFlag.set(code, f.file)
    wanted.push({ geoid: 'pt' + code, name: `${shown.m.get(code)}, ${district}`, kind: PT_KIND.municipality, ...f, via: byCode.has(code) ? 'INE code' : 'Wikidata (city)' })
  }
  for (const code of Object.keys(places.f)) {
    // (A municipality that is one parish is the last level: its parish is never shown.)
    if (parishCount.get(code.slice(0, 4)) < 2) continue
    const f = agreed(byCode.get(code))
    // (Some parishes' items give their municipality's flag: not theirs.)
    if (!f || f.file === muniFlag.get(code.slice(0, 4))) continue
    wanted.push({ geoid: 'pt' + code, name: `${shown.f.get(code)}, ${places.m[code.slice(0, 4)][0]}`, kind: PT_KIND.parish, ...f, via: 'INE code' })
  }
  const n = k => wanted.filter(w => w.kind === k).length
  process.stderr.write(`pt: ${n('municipality')} of ${Object.keys(places.m).length} municipalities and ${n('parish')} of ${Object.keys(places.f).length} parishes with a flag on Wikidata\n`)
  return wanted
}

/** flags.json entries FLAGMAP_ONLY=pt replaces: Portugal's municipalities, parishes and its two regions. */
export const ptOwns = id => PT_ID.test(id) || id in REGION_ITEM

/** Cuts the municipalities' and parishes' flags drawn on their staffs, with
 *  cords and tassels, down to their cloth (portugal_crop.py, by the boxes in
 *  scripts/flagmap/pt-crops.json), and says so in their credits. `manifest`:
 *  flags.json as flags.mjs is writing it, changed in place. */
export function ptCrop(manifest) {
  const work = path.join(CACHE, 'pt-crop')
  fs.mkdirSync(work, { recursive: true })
  const todo = Object.entries(manifest).filter(([id]) => PT_ID.test(id)).map(([id, m]) => ({ id, file: m.file }))
  fs.writeFileSync(path.join(work, 'in.json'), JSON.stringify(todo))
  python('portugal_crop.py', path.join(work, 'in.json'), path.join(path.dirname(CACHE), 'pt-crops.json'), path.join(work, 'out.json'))
  for (const [id, c] of Object.entries(JSON.parse(fs.readFileSync(path.join(work, 'out.json'), 'utf8')))) {
    const m = manifest[id]
    manifest[id] = { ...m, file: c.file, w: c.w, h: c.h, author: m.author ? `${m.author} (cropped)` : 'cropped' }
  }
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Portugal's municipalities and parishes as Flag Map nodes, fitted to the
 *  districts and regions as a1/pt.json draws them (portugal.py), kept out of
 *  Spain as a1/es.json draws it, so call this once both are written.
 *  `geoDir`, `project`, `node`, `hosted`, `polysOf`: geo.mjs's.
 *  Returns { munisOf: Map("11" → municipality nodes), parishesOf: Map(DICO → parish nodes) }. */
export async function ptLevels({ geoDir, project, node, hosted, polysOf }) {
  const work = path.join(CACHE, 'portugal')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const lonLat = rel => {
    const t = JSON.parse(fs.readFileSync(path.join(geoDir, rel), 'utf8'))
    const features = feature(t, t.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
      geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
    return JSON.stringify({ type: 'FeatureCollection', features })
  }
  fs.writeFileSync(path.join(work, 'districts.geojson'), lonLat('a1/pt.json'))
  fs.writeFileSync(path.join(work, 'spain.geojson'), lonLat('a1/es.json'))
  python('portugal.py', await caopDir(), path.join(work, 'districts.geojson'), path.join(work, 'spain.geojson'), work)
  const places = await ptPlaces()
  const shown = displayNames(places)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const byId = (a, b) => a.id.localeCompare(b.id)
  const parishesOf = new Map() // DICO → parish nodes
  for (const f of read('parishes')) {
    const code = f.properties.dicofre
    const g = project(f)
    g.properties = { id: 'pt' + code, n: shown.f.get(code) }
    if (!parishesOf.has(code.slice(0, 4))) parishesOf.set(code.slice(0, 4), [])
    parishesOf.get(code.slice(0, 4)).push(node(g, hosted(g.properties.id)))
  }
  for (const list of parishesOf.values()) list.sort(byId)
  const munisOf = new Map() // "11", "20", "30" → municipality nodes
  for (const f of read('municipalities')) {
    const code = f.properties.dico
    const kids = parishesOf.get(code) ?? []
    const g = project(f)
    g.properties = { id: 'pt' + code, n: shown.m.get(code), ...(kids.length > 1 ? { k: `pt/f/${code}` } : {}) }
    const r = ptRegion(code).slice(3)
    if (!munisOf.has(r)) munisOf.set(r, [])
    munisOf.get(r).push(node(g, hosted(g.properties.id), kids.length > 1 ? kids : []))
  }
  for (const list of munisOf.values()) list.sort(byId)
  const count = [...munisOf.values()].reduce((a, l) => a + l.length, 0)
  if (count !== Object.keys(places.m).length) throw new Error(`portugal.mjs: ${count} of ${Object.keys(places.m).length} municipalities drawn`)
  const shownParishes = Object.keys(places.f).filter(c => Object.keys(places.f).filter(d => d.startsWith(c.slice(0, 4))).length > 1).length
  const drawn = [...parishesOf.values()].reduce((a, l) => a + l.length, 0)
  if (drawn !== shownParishes) throw new Error(`portugal.mjs: ${drawn} of ${shownParishes} parishes drawn`)
  return { munisOf, parishesOf: new Map([...parishesOf].filter(([, l]) => l.length > 1)) }
}

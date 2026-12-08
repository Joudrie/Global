// Flag Map: Belgium below its provinces and the Brussels-Capital Region: its 43
// arrondissements and 565 municipalities (as of the mergers of 1 January
// 2025). Shared by flags.mjs and geo.mjs.
//
//   a1/be            the 10 provinces and the Brussels-Capital Region ("BE-VAN",
//                    "BE-BRU"): each the union of its municipalities (Statbel's),
//                    fitted to Belgium's outline as the map draws it
//   be/a/<XXX>       one province's arrondissements, by its ISO 3166-2 code
//                    ("be/a/VAN": Antwerp's three); ids "be" + the arrondissement's
//                    NIS code ("be11000": Arrondissement Antwerpen)
//   be/m/<NNNNN>     one arrondissement's municipalities, by its NIS code
//                    ("be/m/11000"); ids "be" + the municipality's NIS code
//                    ("be11002": Antwerpen)
// Walloon Brabant is one arrondissement (Nivelles), and the Brussels-Capital
// Region is one (Brussels-Capital): each opens straight to its municipalities
// (be/m/25000, be/m/21000), the arrondissement adding nothing.
// (Natural Earth's outline of Belgium left Brussels out, a hole where the
// region is: conform.py's make_valid of Belgium's three map units, the region
// inside Flanders's ring, read the region as a hole. geo.mjs → writeBelgium
// fills it, on the first level and here.)
//
// Boundaries: Statbel's statistical sectors, the 2026 edition (Statbel,
// the Belgian statistical office: CC BY 4.0, credited "© Statbel – statistical
// sectors 2026"), its municipalities those of the mergers of 1 January 2025,
// each municipality the union of its sectors (belgium.py).
// Names: the official ones, Statbel's, in the region's language: Dutch in
// Flanders, French in Wallonia, German in the nine municipalities of the
// German-speaking Community, French and Dutch in Brussels ("Ixelles /
// Elsene") where the two differ. Arrondissements likewise ("Arrondissement
// Leuven", "Arrondissement de Namur").
//
// Flags (beWanted, for flags.mjs): the flag (P41) of the Wikidata item with
// the place's NIS code (P1567), only a current, not deprecated one, of a place
// not dissolved. Never a coat of arms in a flag's place. A municipality formed
// by the 2025 mergers (a new NIS code) takes only a flag of its own: the old
// municipalities' flags lapsed with the merger (the decree of 27 April 2007 on
// municipal arms and flags), so a flag counts only from an item founded for
// the new municipality or a statement dated from 2025 (Lokeren's new flag), not
// a predecessor's (Hasselt's, Tielt's, Wingene's, Lochristi's on Wikidata are the
// old ones). The provinces and the region take their items' flags too.
//
// FLAGMAP_ONLY=be: flags.mjs and geo.mjs rebuild only Belgium's (its
// provincial, arrondissement and municipal flags; a1/be, be/, and Belgium's
// outline on the first level), downloading only Statbel's file and Wikidata's
// and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { feature } from 'topojson-client'
import { geoEqualEarthRaw } from 'd3-geo'
import { CACHE, download, python } from './common.mjs'
import { commonsFile, usableFile, qid, MAP_SCALE } from './match.mjs'

const DIR = path.join(CACHE, 'belgium')
const STATBEL = 'https://statbel.fgov.be/sites/default/files/files/opendata/Statistische%20sectoren/sh_statbel_statistical_sectors_3812_20260101.shp.zip'
const SHP = 'sh_statbel_statistical_sectors_3812_20260101'

/** The provinces and the region by NIS code → their id on the map (ISO 3166-2) and name. */
export const BE_PROVINCES = {
  10000: ['BE-VAN', 'Antwerp'], 20001: ['BE-VBR', 'Flemish Brabant'], 20002: ['BE-WBR', 'Walloon Brabant'],
  30000: ['BE-VWV', 'West Flanders'], 40000: ['BE-VOV', 'East Flanders'], 50000: ['BE-WHT', 'Hainaut'],
  60000: ['BE-WLG', 'Liège'], 70000: ['BE-VLI', 'Limburg'], 80000: ['BE-WLX', 'Luxembourg'], 90000: ['BE-WNA', 'Namur'],
  '04000': ['BE-BRU', 'Brussels'],
}
/** The German-speaking Community's nine municipalities: named in German. */
const GERMAN = new Set(['63001', '63012', '63013', '63023', '63040', '63048', '63061', '63067', '63087'])
/** The municipalities the mergers of 1 January 2025 formed, each with a new NIS
 *  code: Pajottegem, Wingene, Tielt, Nazareth-De Pinte, Lochristi,
 *  Merelbeke-Melle, Lokeren, Beveren-Kruibeke-Zwijndrecht, Tessenderlo-Ham,
 *  Hasselt, Bilzen-Hoeselt, Tongeren-Borgloon and Bastogne. (Borsbeek joined
 *  Antwerpen, which kept its code.) */
export const BE_MERGED = ['23106', '37021', '37022', '44086', '44087', '44088', '46029', '46030', '71071', '71072', '73110', '73111', '82039']
/** flags.json's entries FLAGMAP_ONLY=be replaces: arrondissements and municipalities, the provinces and the region. */
export const beOwns = id => /^be\d{5}$/.test(id) || Object.values(BE_PROVINCES).some(([p]) => p === id)

/** Statbel's sectors, downloaded and unzipped once. */
export async function statbelDir() {
  if (fs.existsSync(path.join(DIR, SHP + '.shp'))) return DIR
  const zip = path.join(DIR, 'sectors.zip')
  await download(STATBEL, zip, { tries: 4, timeout: 900_000 })
  execFileSync('unzip', ['-o', '-q', '-j', zip, '*.shp', '*.shx', '*.dbf', '*.prj', '*.cpg', '-d', DIR])
  fs.rmSync(zip)
  if (!fs.existsSync(path.join(DIR, SHP + '.shp'))) throw new Error(`Statbel: no ${SHP}.shp in the download`)
  return DIR
}

/** Statbel's places by NIS code: { m: { NIS: [nl, fr, de, arrondissement] }, a: { NIS: [nl, fr, province or null] } }. */
export async function bePlaces() {
  const file = path.join(DIR, 'places.json')
  if (!fs.existsSync(file)) python('belgium.py', '--list', await statbelDir(), file)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

/** An arrondissement's province or the region (NIS: "10000", "04000"). */
const provinceOf = (places, arr) => places.a[arr][2] ?? '04000'
/** A place's official name in its region's language ("Antwerpen", "Namur", "Sankt Vith", "Ixelles / Elsene"). */
function officialName(places, nis) {
  const [nl, fr, de, arr] = places.m[nis]
  const prov = provinceOf(places, arr)
  if (prov === '04000') return nl === fr ? fr : `${fr} / ${nl}`
  if (GERMAN.has(nis)) return de
  return ['10000', '20001', '30000', '40000', '70000'].includes(prov) ? nl : fr
}
const arrName = (places, nis) => (['10000', '20001', '30000', '40000', '70000'].includes(provinceOf(places, nis)) ? places.a[nis][0] : places.a[nis][1])

/** Each municipality's display name (NIS → name), two of one name in an arrondissement told apart by their codes. */
export function beNames(places) {
  const out = new Map()
  const byArr = new Map()
  for (const nis of Object.keys(places.m)) byArr.set(places.m[nis][3], [...(byArr.get(places.m[nis][3]) ?? []), nis])
  for (const list of byArr.values()) {
    const count = new Map()
    for (const nis of list) count.set(officialName(places, nis), (count.get(officialName(places, nis)) ?? 0) + 1)
    for (const nis of list) out.set(nis, count.get(officialName(places, nis)) > 1 ? `${officialName(places, nis)} (${nis})` : officialName(places, nis))
  }
  for (const nis of Object.keys(places.a)) out.set(nis, arrName(places, nis))
  return out
}

/** Walloon Brabant and the Brussels-Capital Region are one arrondissement each (Nivelles, Brussels-Capital). */
const ONE_ARRONDISSEMENT = { 'BE-WBR': '25000', 'BE-BRU': '21000' }
/** The level below a province or the region: its arrondissements ("BE-VAN" →
 *  "be/a/VAN"), or, for one that is one arrondissement, its municipalities
 *  ("BE-WBR" → "be/m/25000"). Undefined for anything else. */
export function beProvinceKey(id) {
  if (!Object.values(BE_PROVINCES).some(([p]) => p === id)) return undefined
  return ONE_ARRONDISSEMENT[id] ? `be/m/${ONE_ARRONDISSEMENT[id]}` : `be/a/${id.slice(3)}`
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
/** A file named as a coat of arms, seal or logo: never a flag unless it says it's one too. */
const NOT_FLAG = /wapen|blason|armoiries|wappen|escudo|coat[ _]of[ _]arms|\barms\b|logo|embl[eè]m|\bseal\b|sceau|zegel/i
const FLAG_WORD = /flag|vlag|drapeau|fahne|flagge/i
/** An item's one flag: never arms; Wikidata's preferred one first, then by name. */
function pick(files) {
  const ok = [...files.keys()].filter(f => !NOT_FLAG.test(f) || FLAG_WORD.test(f))
  return ok.sort((a, b) => (files.get(b) ? 1 : 0) - (files.get(a) ? 1 : 0) || a.localeCompare(b))[0] ?? null
}

const codeQuery = `
SELECT ?item ?id ?flag ?rank ?start ?inception WHERE {
  ?item wdt:P1567 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  OPTIONAL { ?st pq:P580 ?start }
  OPTIONAL { ?item wdt:P571 ?inception }
}`

/** Belgium's flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  `sparql`: flags.mjs's (cached) Wikidata query. */
export async function beWanted({ sparql }) {
  const places = await bePlaces()
  const shown = beNames(places)
  const merged = new Set(BE_MERGED)
  // NIS code → item → Map(file → preferred)
  const byCode = new Map()
  for (const r of await sparql(codeQuery)) {
    const code = r.id.value.trim()
    const file = commonsFile(r.flag.value)
    if (!/^\d{5}$/.test(code) || !usableFile(file)) continue
    // A merged municipality: only a flag of its own (an item founded for it, or one dated from the merger on).
    if (merged.has(code) && !((r.inception?.value ?? '') >= '2025-01-01' || (r.start?.value ?? '') >= '2025-01-01')) continue
    const item = qid(r.item.value)
    if (!byCode.has(code)) byCode.set(code, new Map())
    const items = byCode.get(code)
    if (!items.has(item)) items.set(item, new Map())
    items.get(item).set(file, (items.get(item).get(file) ?? false) || /PreferredRank$/.test(r.rank.value))
  }
  /** The one flag the items with a code agree on ({ item, file }), or null. */
  const agreed = code => {
    const picks = new Map()
    for (const [item, files] of [...(byCode.get(code) ?? [])].sort(([a], [b]) => a.localeCompare(b))) {
      const f = pick(files)
      if (f && !picks.has(f)) picks.set(f, item)
    }
    return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
  }
  const wanted = []
  const provName = nis => BE_PROVINCES[nis][1]
  for (const [nis, [id, name]] of Object.entries(BE_PROVINCES)) {
    const f = agreed(nis)
    if (f) wanted.push({ geoid: id, name: `${name}, Belgium`, kind: 'region', ...f, via: 'NIS code' })
  }
  for (const nis of Object.keys(places.a)) {
    const f = agreed(nis)
    if (f) wanted.push({ geoid: 'be' + nis, name: `${shown.get(nis)}, ${provName(provinceOf(places, nis))}`, kind: 'district', ...f, via: 'NIS code' })
  }
  for (const nis of Object.keys(places.m)) {
    const f = agreed(nis)
    if (f) wanted.push({ geoid: 'be' + nis, name: `${shown.get(nis)}, ${provName(provinceOf(places, places.m[nis][3]))}`, kind: 'municipality', ...f, via: 'NIS code' })
  }
  const n = k => wanted.filter(w => w.kind === k).length
  process.stderr.write(`be: ${n('municipality')} of ${Object.keys(places.m).length} municipalities, ${n('district')} of ${Object.keys(places.a).length} arrondissements and ${n('region')} provinces and regions with a flag on Wikidata\n`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Fills the holes in Belgium's shape in a level's TopoJSON (countries.json:
 *  Natural Earth's map units, read by conform.py, leave the Brussels-Capital
 *  Region a hole). Changes `topo` in place; true when there was one. */
export function fillBelgium(topo) {
  const g = topo.objects.areas.geometries.find(x => x.properties?.id === 'be')
  if (!g) return false
  const had = g.type === 'Polygon' ? g.arcs.length > 1 : g.arcs.some(p => p.length > 1)
  if (g.type === 'Polygon') g.arcs = g.arcs.slice(0, 1)
  else if (g.type === 'MultiPolygon') g.arcs = g.arcs.map(p => p.slice(0, 1))
  return had
}

/** Belgium's provinces, arrondissements and municipalities as Flag Map nodes,
 *  fitted to Belgium's outline as a1/be.json draws it (belgium.py), so call
 *  this once a1/be.json is written. `geoDir`, `project`, `node`, `hosted`,
 *  `polysOf`, `names` (a division's { n, en } by its id and name): geo.mjs's.
 *  Returns { provinces: the 11 nodes of a1/be, arrsOf: Map("VAN" → arrondissement nodes),
 *  munisOf: Map("11000" → municipality nodes) }. */
export async function beLevels({ geoDir, project, node, hosted, polysOf, names }) {
  const work = path.join(CACHE, 'belgium-out')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const t = JSON.parse(fs.readFileSync(path.join(geoDir, 'a1/be.json'), 'utf8'))
  const outline = feature(t, t.objects.areas).features.map(f => ({ type: 'Feature', properties: {},
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  fs.writeFileSync(path.join(work, 'outline.geojson'), JSON.stringify({ type: 'FeatureCollection', features: outline }))
  python('belgium.py', await statbelDir(), path.join(work, 'outline.geojson'), work)
  const places = await bePlaces()
  const shown = beNames(places)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const byId = (a, b) => a.id.localeCompare(b.id)
  const munisOf = new Map() // arrondissement NIS → municipality nodes
  for (const f of read('municipalities')) {
    const nis = f.properties.nis
    const g = project(f)
    g.properties = { id: 'be' + nis, n: shown.get(nis) }
    const arr = places.m[nis][3]
    if (!munisOf.has(arr)) munisOf.set(arr, [])
    munisOf.get(arr).push(node(g, hosted(g.properties.id)))
  }
  for (const list of munisOf.values()) list.sort(byId)
  const arrNodes = new Map() // arrondissement NIS → its node
  for (const f of read('arrondissements')) {
    const nis = f.properties.nis
    const kids = munisOf.get(nis) ?? []
    const g = project(f)
    g.properties = { id: 'be' + nis, n: shown.get(nis), ...(kids.length > 1 ? { k: `be/m/${nis}` } : {}) }
    arrNodes.set(nis, node(g, hosted(g.properties.id), kids.length > 1 ? kids : []))
  }
  const arrsOf = new Map() // province ISO suffix ("VAN") → arrondissement nodes, where it has more than one
  const provinces = []
  for (const f of read('provinces')) {
    const nis = f.properties.nis
    const [id, name] = BE_PROVINCES[nis]
    const arrs = Object.keys(places.a).filter(a => provinceOf(places, a) === nis).sort()
    const g = project(f)
    g.properties = { id, ...names(id, name), k: beProvinceKey(id) }
    // (One arrondissement: the province opens straight to its municipalities.)
    if ((arrs.length === 1) !== (id in ONE_ARRONDISSEMENT) || (arrs.length === 1 && ONE_ARRONDISSEMENT[id] !== arrs[0])) throw new Error(`belgium.mjs: ${id} has ${arrs.length} arrondissements`)
    const kids = arrs.length > 1 ? arrs.map(a => arrNodes.get(a)) : munisOf.get(arrs[0]) ?? []
    if (arrs.length > 1) arrsOf.set(id.slice(3), kids)
    provinces.push(node(g, hosted(id), kids))
  }
  provinces.sort(byId)
  for (const list of arrsOf.values()) list.sort(byId)
  const count = [...munisOf.values()].reduce((a, l) => a + l.length, 0)
  if (count !== Object.keys(places.m).length) throw new Error(`belgium.mjs: ${count} of ${Object.keys(places.m).length} municipalities drawn`)
  if (provinces.length !== 11) throw new Error(`belgium.mjs: ${provinces.length} provinces and regions, not 11`)
  return { provinces, arrsOf, munisOf }
}

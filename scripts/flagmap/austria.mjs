// Flag Map: Austria below its states, its districts and municipalities. Shared by flags.mjs and geo.mjs.
//
//   a1/at            the nine Bundesländer (Natural Earth's, "AT-3", as before)
//   at/b/<L>         one state's districts ("at/b/3": Lower Austria's), by the
//                    state's digit: its politische Bezirke ("at317": "at" + the
//                    three-digit Bezirkskennziffer) and Statutarstädte; Vienna's
//                    ("at/b/9") its 23 Gemeindebezirke ("at901" to "at923")
//   at/g/<BBB>       one Bezirk's municipalities ("at/g/317": Bezirk Mödling's),
//                    ids "at" + the five-digit Gemeindekennziffer ("at31717")
// A Statutarstadt (Graz, Linz, Eisenstadt…) is its district's only
// municipality: it's the last level, as a German kreisfreie Stadt is; so is
// each of Vienna's Bezirke, which is one Gemeinde's part, not a Gemeinde.
//
// Boundaries: Statistik Austria's generalised municipalities and districts
// (data.statistik.gv.at: "Gliederung Österreichs in Gemeinden" and "… in
// politische Bezirke", the edition of 1 January 2026, CC BY 4.0, credited
// "Statistik Austria – data.statistik.gv.at"), in MGI / Austria Lambert,
// fitted to the states the map already draws (austria.py).
//
// Flags (atWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the municipality's Gemeindekennziffer (P964), when they agree, and only a
// current, not deprecated one, of a place not dissolved: a flag, or a
// hanging banner (a Gemeindefahne) where that is what P41 gives; never the
// arms (a file named as arms is never taken: match.mjs → pickGermanFlag).
// A Statutarstadt's district, and a Bezirk of Vienna, take the flag of the
// city's or Bezirk's own item, by its Gemeindekennziffer ("60101": Graz;
// "90101": Innere Stadt). Wikidata has no code for the other districts, and
// they have no flags: their municipalities' flags show through them.
//
// FLAGMAP_ONLY=at: flags.mjs and geo.mjs rebuild only Austria's (its
// district and municipal flags; at/, and a1/at given each state's key to its
// districts), downloading only Statistik Austria's files and Wikidata's and
// Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import { CACHE, GEO_DIR, download, readShapefile, python } from './common.mjs'
import { buildIndex, pickGermanFlag, qid, MAP_SCALE } from './match.mjs'

/** Statistik Austria's edition: the boundaries as of this date. */
export const AT_STAND = '20260101'
const WFS = 'https://www.statistik.at/gs-open/GEODATA/ows'
const DIR = path.join(CACHE, `at_${AT_STAND}`)

/** flags.json entries FLAGMAP_ONLY=at replaces: Austria's districts ("at317") and municipalities ("at31717"). */
export const atOwns = id => /^at\d{3}(\d{2})?$/.test(id)

/** Statistik Austria's shapefiles (base paths, without ".shp"): GEM, the
 *  municipalities, and POLBEZ, the districts, downloaded once from its open
 *  WFS (the links its open-data catalogue gives) and unzipped. */
export async function atFiles() {
  const out = {}
  for (const layer of ['GEM', 'POLBEZ']) {
    const name = `STATISTIK_AUSTRIA_${layer}_${AT_STAND}`
    const base = path.join(DIR, layer, name)
    if (!fs.existsSync(base + '.shp')) {
      const zip = path.join(DIR, `${name}.zip`)
      const q = new URLSearchParams({ service: 'WFS', version: '1.0.0', request: 'GetFeature', typeName: `GEODATA:${name}`, outputFormat: 'SHAPE-ZIP', format_options: 'CHARSET:UTF-8' })
      await download(`${WFS}?${q}`, zip, { tries: 4, timeout: 600_000 })
      fs.mkdirSync(path.join(DIR, layer), { recursive: true })
      execFileSync('unzip', ['-o', '-q', zip, '-d', path.join(DIR, layer)])
    }
    out[layer] = base
  }
  return out
}

/** Statistik Austria's districts and municipalities (names and codes, no
 *  shapes): { districts: [{ bkz, name }], municipalities: [{ gkz, name }] },
 *  Vienna as its 23 Bezirke (districts "901" to "923"; not "900", the city,
 *  nor the Bezirke again as municipalities). */
export async function atAreas() {
  const files = await atFiles()
  const rows = async base => (await readShapefile(base, false)).map(f => ({ code: String(f.properties.g_id).trim(), name: String(f.properties.g_name).trim() }))
  const districts = (await rows(files.POLBEZ)).filter(r => r.code !== '900').map(r => ({ bkz: r.code, name: r.name }))
  const municipalities = (await rows(files.GEM)).filter(r => r.code[0] !== '9').map(r => ({ gkz: r.code, name: r.name }))
  return { districts, municipalities }
}

/** A district's name as it's called: a Statutarstadt by its city's name (the
 *  municipality's, "Klagenfurt am Wörthersee", not Statistik Austria's
 *  "Klagenfurt Stadt"); a Bezirk of Vienna by its own ("Wien  1.,Innere
 *  Stadt" → "Innere Stadt"); any other as "Bezirk …", the Bezirk named for a
 *  Statutarstadt it surrounds told apart from it as "-Land" ("Krems(Land)" →
 *  "Bezirk Krems-Land", "Villach Land" → "Bezirk Villach-Land").
 *  `city`: the name of its one municipality, where it has only one. */
export function atDistrictName(bkz, name, city = null) {
  if (bkz[0] === '9') return name.replace(/^Wien\s+\d+\.,\s*/, '')
  if (city) return city
  return 'Bezirk ' + name.replace(/\s*\(Land\)$|\s+Land$/, '-Land')
}

/** Each state's districts and each district's municipalities, by code, with
 *  their names as the map gives them: { districts: Map(bkz → name),
 *  municipalities: Map(gkz → name), cities: Set(bkz of a district that is one
 *  municipality) }. (No two of a district's municipalities share a name.) */
export async function atNames() {
  const { districts, municipalities } = await atAreas()
  const per = new Map()
  for (const m of municipalities) per.set(m.gkz.slice(0, 3), [...(per.get(m.gkz.slice(0, 3)) ?? []), m])
  const cities = new Set([...per].filter(([, l]) => l.length === 1).map(([b]) => b))
  return {
    districts: new Map(districts.map(d => [d.bkz, atDistrictName(d.bkz, d.name, cities.has(d.bkz) ? per.get(d.bkz)[0].name : null)])),
    municipalities: new Map(municipalities.map(m => [m.gkz, m.name])),
    cities,
  }
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
const gkzQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P964 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** A Gemeindekennziffer as Wikidata may write it ("6 01 01", "60101") → its five digits, or ''. */
export const gkzKey = s => { const d = String(s ?? '').replace(/\D/g, ''); return d.length === 5 ? d : '' }

/** The one flag a code's items agree on (each item's flag, never its arms:
 *  match.mjs → pickGermanFlag), or null. `by`: buildIndex's, of 'wd' rows. */
function agreed(items, by) {
  const picks = new Map()
  for (const q of [...items].sort()) {
    const it = [...(by.wd.get(q) ?? [])][0]
    const f = it ? pickGermanFlag(it) : null
    if (f && !picks.has(f)) picks.set(f, q)
  }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

/** Austria's districts' and municipalities' flags for flags.mjs:
 *  [{ geoid, name, kind, item, file, via }]. `sparql`: flags.mjs's (cached) Wikidata query. */
export async function atWanted({ sparql }) {
  const names = await atNames()
  const rows = (await sparql(gkzQuery)).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: gkzKey(x.id.value) }))
  const by = buildIndex(rows)
  const itemsOf = new Map() // Gemeindekennziffer → its items
  for (const r of rows) {
    if (!r.code) continue
    if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
    itemsOf.get(r.code).add(r.item)
  }
  const wanted = []
  const want = (geoid, name, kind, code) => {
    const f = itemsOf.has(code) ? agreed(itemsOf.get(code), by) : null
    if (f) wanted.push({ geoid, name, kind, ...f, via: 'Gemeindekennziffer' })
  }
  // A Statutarstadt by its city's code, a Bezirk of Vienna by its own ("901" → "90101").
  for (const [bkz, name] of names.districts) {
    if (bkz[0] === '9') want('at' + bkz, `${name}, Wien`, 'district', bkz + '01')
    else if (names.cities.has(bkz)) want('at' + bkz, name, 'district', [...names.municipalities.keys()].find(g => g.startsWith(bkz)))
  }
  // (A Statutarstadt's one municipality is never shown: its district, the city, has the flag.)
  for (const [gkz, name] of names.municipalities) if (!names.cities.has(gkz.slice(0, 3))) want('at' + gkz, name, 'municipality', gkz)
  process.stderr.write(`at: ${wanted.length} of ${names.districts.size} districts and ${names.municipalities.size} municipalities with a flag on Wikidata\n`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** A state's level below: "AT-3" → "at/b/3". */
export const atStateKey = iso => `at/b/${iso.slice(3)}`

/** Austria's districts (by state: "3") and municipalities (by district:
 *  "317") as Flag Map nodes, fitted to the states as a1/at.json draws them
 *  (austria.py), so call this once a1/at.json is written. `project`, `node`,
 *  `hosted`: geo.mjs's. A district that is one municipality (a Statutarstadt,
 *  a Bezirk of Vienna) is the last level.
 *  Returns { districtsOf: Map(state digit → nodes), municipalitiesOf: Map(bkz → nodes) }. */
export async function atLevels({ project, node, hosted }) {
  const files = await atFiles()
  const names = await atNames()
  const work = path.join(CACHE, 'austria')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/at.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
  const states = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (states.length !== 9) throw new Error(`austria.mjs: ${states.length} states in a1/at.json, not 9`)
  fs.writeFileSync(path.join(work, 'states.geojson'), JSON.stringify({ type: 'FeatureCollection', features: states }))
  python('austria.py', files.GEM + '.shp', files.POLBEZ + '.shp', path.join(work, 'states.geojson'), work)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const munisOf = new Map() // bkz → municipality nodes
  for (const f of read('municipalities')) {
    const { gkz, bkz } = f.properties
    if (names.cities.has(bkz)) continue
    const g = project(f)
    g.properties = { id: 'at' + gkz, n: names.municipalities.get(gkz) }
    if (!munisOf.has(bkz)) munisOf.set(bkz, [])
    munisOf.get(bkz).push(node(g, hosted(g.properties.id)))
  }
  const districtsOf = new Map() // state digit → district nodes
  for (const f of read('districts')) {
    const { bkz } = f.properties
    const kids = munisOf.get(bkz) ?? []
    const g = project(f)
    g.properties = { id: 'at' + bkz, n: names.districts.get(bkz), ...(kids.length > 1 ? { k: `at/g/${bkz}` } : {}) }
    if (!districtsOf.has(bkz[0])) districtsOf.set(bkz[0], [])
    districtsOf.get(bkz[0]).push(node(g, hosted(g.properties.id), kids.length > 1 ? kids : []))
  }
  const byId = (a, b) => a.id.localeCompare(b.id)
  for (const list of [...districtsOf.values(), ...munisOf.values()]) list.sort(byId)
  const municipalitiesOf = new Map([...munisOf].filter(([, list]) => list.length > 1))
  const nd = [...districtsOf.values()].reduce((a, l) => a + l.length, 0), nm = [...municipalitiesOf.values()].reduce((a, l) => a + l.length, 0)
  if (nd !== names.districts.size) throw new Error(`austria.mjs: ${nd} of ${names.districts.size} districts drawn`)
  if (nm !== names.municipalities.size - names.cities.size) throw new Error(`austria.mjs: ${nm} municipalities drawn`)
  return { districtsOf, municipalitiesOf }
}

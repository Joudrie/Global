// Flag Map: a country's level below its first, built from a small config
// (scripts/flagmap/countries/<cc>.json) instead of a script of its own; or the
// first level itself of a country the map draws as one area (`parents`
// "countries": Puerto Rico's municipios, Luxembourg's communes).
//
//   node scripts/flagmap/country.mjs <cc> [--out <dir>] [--no-flags] [--offline]
//   node scripts/flagmap/country.mjs --batch <cc>,<cc>… [--dry-run]
//
// For <cc> it does what colombia.mjs/.py and argentina.mjs/.py do by hand:
//   1. downloads the boundaries the config names (an ArcGIS map service, a WFS,
//      a GeoJSON file, or geoBoundaries' ADMn, the default), paged and cached in
//      .cache/country/<cc>/, and its official names where they're elsewhere;
//   2. fits them to the parents as the map already draws them (a1/<cc>.json:
//      country.py, the same fit as colombia.py's), so each parent is the union
//      of its areas, with no sliver of sea and nothing over a border; islands
//      the map's outline leaves out are kept;
//   3. finds each area's flag on Wikidata (P41): by an official code (the
//      config's property, as colombia.mjs by DANE code) or by name within its
//      parent (as argentina.mjs), never the arms or a logo (match.mjs →
//      pickMexicanFlag), never the parent's own flag, never a WRONG_FLAG; reads
//      each file's licence and author on Commons, downloads it (Commons' 500px
//      thumbnails, re-encoded as WebP by webp.py; a flag already on a region
//      site is copied from its checkout, not downloaded again), crops any the
//      config says to (portugal_crop.py), and keeps the records in
//      countries/<cc>.flags.json (the country's own flags.json);
//   4. writes the level (one file per parent, `key`), simplified to its size
//      budget, and a1/<cc>.json again with each parent's key to it (and, where
//      a parent has no flag, its flagged areas showing through);
//   5. writes the place card's credit and report code for the country
//      (src/flagmap/countries/<cc>.json, which FlagMapScreen reads), and a
//      numbered review sheet of the flags (.cache/country/<cc>/review.png).
// Then: look through the sheet, add anything wrong to the config's `wrong`,
// run it again, and publish with publish-regions.mjs --push-country <cc>.
//
// The config (countries/lt.json, co.json, ar.json are examples):
//   country, status ("live" | "standby"), about (what it is, in a sentence),
//   parents: the parent level's key (default a1/<cc>), or a list of them (the
//     Philippines' provinces, a file per region), parentBudget (KB); or
//     "countries", the map's first level, for a country it draws as one area
//     (geo.mjs gives it no divisions: world.mjs): its areas are the country's
//     first level, `key` "a1/<cc>", and parent.ids { <code>: "<cc>" } names the
//     country; only its `k` changes in countries.json (geo.mjs's full run
//     writes countries.json before it builds the configs); continent: the
//     Codex's continent ("Americas") for a territory src/data/flags.ts hasn't
//     (codex.mjs lists it under that one in Counties & Towns)
//   level: name; kind ("municipality": 500px flags); key ("lt/m/{parent}": one
//     file per parent, by its code); id ("lt{code}"); budget (KB, 240),
//     detail (0.8), maxKB (warn past it, 300); expect (areas drawn); floor:
//     true keeps small areas in proportion to their own size (a first level's
//     islands, as geo.mjs draws a1/<cc>);
//     source: { type: arcgis | wfs | geojson | geoboundaries | cod | overture | adminexpress, url, typeName,
//       geometry, iso3, adm, layer, simplify, fields: { code, name }, filter:
//       { field: pattern } (only the features whose field matches), min } (default:
//       geoBoundaries ADM2 of `iso3`; "cod": one `layer` of an HDX COD-AB
//       geodatabase, zipped, simplified to `simplify` degrees, 0.0005;
//       "overture": { release, country, subtypes, classes, bbox, lang, more },
//       OpenStreetMap's boundaries from Overture Maps' divisions, overture.py,
//       code the Wikidata item; "adminexpress": IGN's ADMIN EXPRESS COG CARTO
//       communes, the edition France's communes come from (common.mjs →
//       aeCommunes), `where` an OGR filter on it: "code_insee LIKE '971%'");
//       code: { only, strip, digits } (a code as
//       the map writes it; `strip` may be a list, taken off in turn), { sequence: 4, byName } (numbered by name; byName:
//       pieces of one name are one area) or { wikidata: { property, normalize } }
//       (the item's official code; areas whose item has none are left out); merge: { code: code } (parts drawn
//       apart, one area: a city's gu); case: { lang, small } (names in capitals,
//       as nameCase writes them); tidy: a pattern taken out of the names;
//       rename: { code: name } (where the source's is in another script); skip: codes
//       left out; extra: { source, areas: { code: name } } (areas the source
//       doesn't draw, cut from a second one); names: { url, code, name, min,
//       case: { lang, small } } or { wikidata: { property, lang, normalize } } or
//       { aliases: { lang, strip } } (the labels of flags.match.aliases' items;
//       `lang` and `strip` may be lists); fallback: true (or "source") takes the source's
//       name where these have none;
//       accents: { strip } (a source that writes its names without accents,
//       "Giron": each as the label of the item flags.match finds by name
//       writes it, "Girón", less `strip`, where only accents and case differ;
//       `names`: { code: name } where the item's spelling differs);
//       source.member: the file inside a zip archive (HDX's COD-AB);
//       source.wrap: longitudes west of 90°W carried past 180°, as the map
//       draws Russia;
//     parent: { slice: [0, 2], ids: { code: parent id } } (by the code), or
//       { strip: "^LT-" } (by where the land lies; the parent's code is its id
//       less `strip`; one the map's outline leaves out whole goes to the
//       nearest); overrides: { code: parent code } (by hand); lenient: true
//       (the parent a code or override names wins wherever the map's coarser
//       outline of it holds any of the area); islands: { minArea, neighbours: [country ids] }
//   flags: match: { by: "code", property, normalize, via } | { by: "name",
//     classes, in, lang (or a list), strip, parentItems: { parent code: item }, parentSlice
//     (the parent from the code, not where the land lies), aliases:
//     { code: item }, unmatched, fallback: { classes, country, parents, via } } |
//     { by: "country", country, langs, strip }; wrong: { id: Commons file }
//     (WRONG_FLAG's, for this country; `wrongWhy` says why); crop: { ids }
//     (portugal_crop.py, boxes in countries/<cc>.crops.json); parentFlag: true
//     lets an area show its parent's flag; landscape: true drops banners
//     taller than they are wide
//   card: [{ ids (a pattern), code ("DANE code {code}"), source: [credit, link] }]
//
// A config whose `status` is "standby" is a country an older script still
// builds (colombia.mjs, argentina.mjs): country.mjs builds it only when asked
// by name, into --out, to check the two agree; geo.mjs and flags.mjs leave it
// to its script. "live" configs are geo.mjs's too (a full run rebuilds their
// levels, FLAGMAP_ONLY=<cc> runs this), and flags.mjs keeps their flags.
//
// --batch: Part 2's countries, whose towns have no flags: for each, the next
// level geoBoundaries has below what the map draws (ADM1, or ADM2 below a
// first level), placed by where its land lies, and any Wikidata flags (P41)
// of those divisions, matched by name within the country. --dry-run reports
// what it would add and writes nothing. A build sets the config's `expect` to
// the areas it drew; a country that fails (an area in none of the parents, a
// sliver: put its code in `skip`) doesn't stop the rest: fix its config, then
// country.mjs <cc>. Check the names land in the right parents before
// publishing: some geoBoundaries files have them shuffled (Congo's, Namibia's).
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import { ROOT, CACHE, DIR, FLAG_DIR, GEO_DIR, download as fetchFile, fetchRetry, cachedJson, python, imageSize, sleep, aeCommunes } from './common.mjs'
import { buildIndex, pickMexicanFlag, qid, licenceOf, WRONG_FLAG, MAP_SCALE } from './match.mjs'
import { commonsInfo, download, hostedByApp, authorOf, pause, resetThrottle, unread } from './wikimedia.mjs'
import { project, fitted, node, patchesOf, flagOfProps, polysOf } from './topo.mjs'
import { REGIONS, regionDir, haveWorkData } from './regions.mjs'

export const CONFIG_DIR = path.join(DIR, 'countries')
/** The place card's data for the countries built from a config (FlagMapScreen → src/flagmap/countries.ts). */
export const UI_DIR = path.join(ROOT, 'src/flagmap/countries')
const SPARQL = 'https://query.wikidata.org/sparql'
const GEOBOUNDARIES = 'https://www.geoboundaries.org/api/current/gbOpen/'
// A municipality's flag comes as Commons' 500px thumbnail (as flags.mjs's BIG_MUNICIPAL), a region's at 960px.
const BIG = { municipality: { svg: 120_000, raster: 120_000, w: 500, thumb: true }, region: { svg: 600_000, raster: 700_000, w: 960, thumb: true } }

// ── configs ─────────────────────────────────────────────────────────────────
/** A country's config, or null. */
export function loadConfig(cc) {
  const file = path.join(CONFIG_DIR, `${String(cc).toLowerCase()}.json`)
  return /^[a-z]{2}$/i.test(cc ?? '') && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null
}
/** Every config's country code (`status` "live" only, unless `all`). */
export function configCountries({ all = false } = {}) {
  if (!fs.existsSync(CONFIG_DIR)) return []
  return fs.readdirSync(CONFIG_DIR).filter(f => /^[a-z]{2}\.json$/.test(f)).map(f => f.slice(0, 2))
    .filter(cc => all || loadConfig(cc).status === 'live').sort()
}
/** Whether FLAGMAP_ONLY names countries built from a live config (flags.mjs, geo.mjs hand them over). */
export const isConfigOnly = only => !!only && only.split(',').every(cc => configCountries().includes(cc.trim()))
/** A country's own flags.json: { flags: { id: record }, pages: { Commons file: its page's record } }. */
export const manifestFile = (cc, out = null) => (out && loadConfig(cc)?.status !== 'live' ? path.join(out, `${cc}.flags.json`) : path.join(CONFIG_DIR, `${cc}.flags.json`))
export function readManifest(cc, out = null) {
  const f = manifestFile(cc, out)
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { flags: {}, pages: {} }
}
/** Every flag file the live configs' countries show (flags.mjs keeps them in public/flagmap/f/). */
export const configFlagFiles = () => new Set(configCountries().flatMap(cc => Object.values(readManifest(cc).flags).map(m => path.basename(m.file))))

/** "co{code}" with code "05001" → "co05001"; "{parent}" likewise. */
const fill = (pattern, vals) => pattern.replace(/\{(\w+)\}/g, (_, k) => vals[k] ?? '')

/** A code as the config writes it: `only` (a pattern it must match: "^LT-\\d{2}$"), `replace` ([[pattern, with], …]), `strip` (a pattern taken off, or a list of them), `digits`
 *  (only digits, one leading zero put back where a source dropped it:
 *  "5001" → "05001"), or '' when it can't be one. */
export function codeKey(value, { only, replace, strip, digits } = {}) {
  let v = String(value ?? '').trim()
  if (only && !new RegExp(only).test(v)) return ''
  // (`replace`: [[pattern, with], …] first: two prefixes told apart, "XJK." → "9" and "PAK." → "0" in Pakistan's.)
  for (const [a, b] of replace ?? []) v = v.replace(new RegExp(a), b)
  for (const s of [strip ?? []].flat()) v = v.replace(new RegExp(s), '')
  if (digits) {
    v = v.replace(/\D/g, '')
    if (v.length === digits - 1) v = '0' + v
    if (v.length !== digits) return ''
  }
  return v
}

/** A name to match Wikidata's labels by: no accents, case or punctuation, and
 *  `strip` (a pattern: "^(partido|departamento)\\s+(de\\s+)?") taken off:
 *  "Partido de La Matanza" → "la matanza". */
export function nameKey(name, strip) {
  let v = String(name).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  if (strip) v = v.replace(new RegExp(strip), '')
  return v.replace(/[^a-z0-9]+/g, ' ').trim()
}

/** A name in capitals ("SAN JOSÉ DE CÚCUTA") as the language writes it
 *  ("San José de Cúcuta"): `small`, words kept in lower case but at the start;
 *  initials ("D.C.") and dashes kept. */
export function nameCase(upper, { lang = 'es', small = [] } = {}) {
  const lower = new Set(small)
  let first = true
  return String(upper).trim().replace(/\s+/g, ' ').split(' ').map(w => {
    if (/^(\p{Lu}\.)+$/u.test(w) || w === '-') return w
    const l = w.toLocaleLowerCase(lang)
    const out = !first && lower.has(l) ? l : l.replace(/(^|[-'(])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase(lang))
    first = false
    return out
  }).join(' ')
}

/** Names told apart inside one parent's file: a second of a name gets its code ("Neuenkirchen (13075093)"). */
export function distinctNames(list) {
  const count = new Map()
  for (const a of list) count.set(a.name, (count.get(a.name) ?? 0) + 1)
  return list.map(a => (count.get(a.name) > 1 ? { ...a, name: `${a.name} (${a.code})` } : a))
}

/** The parent code of a member: `parent.slice` of its code, or null (placed by where its land lies). */
const parentCodeOf = (level, code) => (level.parent?.slice ? code.slice(...level.parent.slice) : null)

// ── downloads ───────────────────────────────────────────────────────────────
const cacheDir = cc => path.join(CACHE, 'country', cc)
const RAW = { type: 'FeatureCollection' }

/** A boundary source as one GeoJSON file in longitude and latitude, props
 *  { code, name }, downloaded once into the cache. Types: "arcgis" (a map
 *  service layer, a hundred at a time), "wfs" (WFS 2.0, a hundred at a time),
 *  "geojson" (a file), "geoboundaries" ({ iso3, adm }: its current gbOpen
 *  release, the default where a country has no better source). */
export async function sourceFile(cc, src, tag) {
  const file = path.join(cacheDir(cc), `${tag}.geojson`)
  if (fs.existsSync(file)) return file
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const { code = 'code', name = 'name' } = src.fields ?? {}
  let features = []
  if (src.type === 'arcgis') {
    const q = o => new URLSearchParams({ where: src.where ?? '1=1', outFields: `${code},${name}`, outSR: '4326', geometryPrecision: '6', orderByFields: code, resultOffset: String(o), resultRecordCount: '100', f: 'geojson' })
    const count = (await (await fetchRetry(`${src.url}/query?where=${encodeURIComponent(src.where ?? '1=1')}&returnCountOnly=true&f=json`, { tries: 4 })).json()).count
    for (let o = 0; o < count; o += 100) {
      process.stderr.write(`download ${src.url} ${o}–${Math.min(count, o + 100)} of ${count}\n`)
      features.push(...(await (await fetchRetry(`${src.url}/query?${q(o)}`, { tries: 4, timeout: 600_000 })).json()).features)
    }
    if (features.length !== count) throw new Error(`country.mjs: ${features.length} of ${count} features from ${src.url}`)
  } else if (src.type === 'wfs') {
    const q = o => new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: src.typeName, outputFormat: 'application/json',
      srsName: 'EPSG:4326', propertyName: `${src.geometry ?? 'geom'},${code},${name}`, sortBy: code, count: '100', startIndex: String(o) })
    for (let o = 0; ; o += 100) {
      process.stderr.write(`download ${src.url} ${src.typeName} ${o}–${o + 100}\n`)
      const page = (await (await fetchRetry(`${src.url}?${q(o)}`, { tries: 4, timeout: 600_000 })).json()).features
      features.push(...page)
      if (page.length < 100) break
    }
  } else if (src.type === 'geojson' || src.type === 'geoboundaries') {
    const url = src.type === 'geojson' ? src.url : (await geoBoundariesMeta(src.iso3, src.adm))[src.simplified ? 'simplifiedGeometryGeoJSON' : 'gjDownloadURL']
    const raw = file + '.raw'
    await fetchFile(url, raw, { tries: 4, timeout: 600_000 })
    // (`member`: the file inside a zip archive, as HDX's COD-AB downloads come.)
    const text = src.member ? execFileSync('unzip', ['-p', raw, src.member], { maxBuffer: 2 ** 31 - 1 }).toString('utf8') : fs.readFileSync(raw, 'utf8')
    features = JSON.parse(text).features
    fs.rmSync(raw)
  } else if (src.type === 'overture') {
    // Overture Maps' divisions (OpenStreetMap's boundaries): overture.py reads
    // only what it needs of the public GeoParquet files; code is each
    // division's Wikidata item (else Overture's id), name its `lang` name.
    const opts = path.join(cacheDir(cc), `${tag}.overture.json`)
    fs.writeFileSync(opts, JSON.stringify(src))
    python('overture.py', opts, file + '.raw')
    features = JSON.parse(fs.readFileSync(file + '.raw', 'utf8')).features
    fs.rmSync(file + '.raw')
    fs.rmSync(opts)
  } else if (src.type === 'cod') {
    // (An HDX COD-AB, OCHA's zipped geodatabase of a country's every level: one layer of it, simplified (`simplify`, degrees), the zip deleted after.)
    // (Named as the download is: GDAL opens a zipped geodatabase by its ".gdb.zip".)
    const zip = file.replace(/\.geojson$/, src.url.match(/(\.gdb)?\.zip$/)?.[0] ?? '.zip'), conv = file + '.cod'
    await fetchFile(src.url, zip, { tries: 4, timeout: 900_000 })
    python('country.py', 'layer', zip, src.layer, code, name, String(src.simplify ?? 0.0005), conv)
    fs.rmSync(zip)
    features = JSON.parse(fs.readFileSync(conv, 'utf8')).features.map(f => ({ ...f, properties: { [code]: f.properties.code, [name]: f.properties.name } }))
    fs.rmSync(conv)
  } else if (src.type === 'adminexpress') {
    // (IGN's ADMIN EXPRESS COG CARTO communes (commune.fgb, longitude and latitude), as geo.mjs reads
    // metropolitan France's: only those `where` picks, e.g. one overseas département's. The download
    // stays in the cache, where geo.mjs's full run finds it; delete it when done.)
    const conv = file + '.ae'
    python('country.py', 'layer', await aeCommunes(), 'commune', code, name, String(src.simplify ?? 0), conv, src.where ?? '')
    features = JSON.parse(fs.readFileSync(conv, 'utf8')).features.map(f => ({ ...f, properties: { [code]: f.properties.code, [name]: f.properties.name } }))
    fs.rmSync(conv)
  } else throw new Error(`country.mjs: no source type ${src.type}`)
  // (`filter`: { field: pattern }, only the features whose field matches: Serbia's, not Kosovo's.)
  for (const [k, re] of Object.entries(src.filter ?? {})) features = features.filter(f => new RegExp(re).test(String(f.properties[k] ?? '')))
  if (src.min && features.length < src.min) throw new Error(`country.mjs: ${features.length} features from ${src.url ?? src.iso3}, fewer than ${src.min}`)
  const out = features.map(f => ({ type: 'Feature', properties: { code: String(f.properties[code] ?? '').trim(), name: String(f.properties[name] ?? '').trim() }, geometry: f.geometry }))
  fs.writeFileSync(file + '.part', JSON.stringify({ ...RAW, features: out }))
  fs.renameSync(file + '.part', file)
  return file
}

/** geoBoundaries' record of a country's ADMn (gbOpen, current), cached. */
export async function geoBoundariesMeta(iso3, adm) {
  return cachedJson(`${GEOBOUNDARIES}${iso3}/ADM${adm}/`)
}

/** Official names where they're not the boundaries' own: Map(code → name).
 *  From a JSON list ({ url, code, name, case }: DIVIPOLA's), or Wikidata's
 *  labels ({ wikidata: { property, lang, normalize } }: the item with the
 *  area's code, its label in the country's language). */
async function namesOf(cc, names, cfg) {
  // (`aliases`: the label of the item flags.match.aliases gives each area, less `strip`: a source with no code Wikidata knows.)
  if (names.aliases) {
    const al = cfg.flags?.match?.aliases ?? {}
    // (`lang` may be a list, the first that has a label wins; `strip` too, taken off in turn.)
    const langs = [names.aliases.lang].flat(), strip = [names.aliases.strip ?? []].flat()
    const rows = await sparql(`SELECT ?item ?label WHERE { VALUES ?item { ${[...new Set(Object.values(al))].map(q => 'wd:' + q).join(' ')} } ?item rdfs:label ?label . FILTER(${langs.map(l => `lang(?label) = "${l}"`).join(' || ')}) }`)
    const label = new Map()
    for (const x of rows.sort((a, b) => langs.indexOf(b.label['xml:lang']) - langs.indexOf(a.label['xml:lang']))) label.set(qid(x.item.value), strip.reduce((v, r) => v.replace(new RegExp(r), ''), x.label.value).trim())
    return new Map(Object.entries(al).filter(([, q]) => label.has(q)).map(([code, q]) => [code, label.get(q)]))
  }
  if (names.wikidata) {
    const { property, lang, normalize } = names.wikidata
    const rows = await sparql(`SELECT ?id ?label WHERE { ?item wdt:${property} ?id ; rdfs:label ?label . FILTER(lang(?label) = "${lang}")${onlyFilter(normalize)} FILTER NOT EXISTS { ?item wdt:P576 ?gone } }`)
    const seen = new Map()
    for (const x of rows) { const k = codeKey(x.id.value, normalize); if (k) seen.set(k, [...new Set([...(seen.get(k) ?? []), x.label.value])]) }
    return new Map([...seen].filter(([, v]) => v.length === 1).map(([k, [v]]) => [k, v]))
  }
  const file = path.join(cacheDir(cc), 'names.json')
  await fetchFile(names.url, file, { tries: 4 })
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (names.min && rows.length < names.min) throw new Error(`country.mjs: ${rows.length} names from ${names.url}, fewer than ${names.min}`)
  return new Map(rows.map(r => [String(r[names.code]).trim(), names.case ? nameCase(String(r[names.name]), names.case) : String(r[names.name]).trim()]))
}

/** Each area's parent as Wikidata has it ({ wikidata: { property, normalize },
 *  strip }: the item with the area's code, the item it's in (P131), and that
 *  one's code of the same property, less `strip`): Map(code → parent code).
 *  Where a source has no parent field, this beats placing by where the land
 *  lies, which the map's coarser outline of the parents can get wrong. */
async function parentsOnWikidata({ wikidata: { property, normalize }, strip }) {
  const rows = await sparql(`SELECT ?id ?pid WHERE { ?item wdt:${property} ?id ; wdt:P131 ?p . ?p wdt:${property} ?pid .${onlyFilter(normalize)} FILTER NOT EXISTS { ?item wdt:P576 ?gone } }`)
  const seen = new Map()
  for (const x of rows) { const k = codeKey(x.id.value, normalize); if (k) seen.set(k, new Set([...(seen.get(k) ?? []), x.pid.value.replace(new RegExp(strip ?? '^'), '')])) }
  return new Map([...seen].filter(([, v]) => v.size === 1).map(([k, v]) => [k, [...v][0]]))
}

/** Wikidata items' codes ({ property, normalize }): Map(item → code), for items with one code. */
async function officialCodes({ property, normalize }) {
  const rows = await sparql(`SELECT ?item ?id WHERE { ?item wdt:${property} ?id .${onlyFilter(normalize)} FILTER NOT EXISTS { ?item wdt:P576 ?gone } }`)
  const seen = new Map()
  for (const x of rows) { const k = codeKey(x.id.value, normalize); if (k) seen.set(qid(x.item.value), new Set([...(seen.get(qid(x.item.value)) ?? []), k])) }
  return new Map([...seen].filter(([, v]) => v.size === 1).map(([k, v]) => [k, [...v][0]]))
}

// ── the map's own files ─────────────────────────────────────────────────────
/** A level of the map: the output's, else the working copy's, else its region checkout's. */
function readLevel(key, out) {
  for (const dir of [out && path.join(out, 'geo'), GEO_DIR, ...REGIONS.map(regionDir).filter(Boolean).map(d => path.join(d, 'flagmap/geo'))]) {
    const f = dir && path.join(dir, key + '.json')
    if (f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'))
  }
  throw new Error(`country.mjs: no ${key}.json (in public/flagmap/geo/ or a region checkout)`)
}
const RAD = Math.PI / 180
const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
/** A level's areas in longitude and latitude, as GeoJSON features (props: id, and whatever `props` adds). */
function lonLat(topo, props = () => ({})) {
  return feature(topo, topo.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id, ...props(f.properties) },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
}

// ── flags ───────────────────────────────────────────────────────────────────
// (A few tries only: a query Wikidata times out on won't do better the tenth time.)
const sparql = async query => (await cachedJson(SPARQL, {
  method: 'POST', tries: 5, body: new URLSearchParams({ query }).toString(),
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' },
})).results.bindings
const flagRows = rows => rows.filter(x => x.flag).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value }))
/** An item's flag, never its arms or a logo (match.mjs → pickMexicanFlag), or null. */
const flagOf = (q, by) => { const it = [...(by.wd.get(q) ?? [])][0]; return it ? pickMexicanFlag(it) : null }
/** The one flag several items agree on, or null. */
function agreed(items, by) {
  const picks = new Map()
  for (const q of [...items].sort()) { const f = flagOf(q, by); if (f && !picks.has(f)) picks.set(f, q) }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

/** A SPARQL filter keeping only codes the config's `only` pattern allows (a big property's other countries'). */
const onlyFilter = n => (n?.only ? ` FILTER(REGEX(STR(?id), "${n.only.replace(/\\/g, '\\\\')}"))` : '')
const codeQuery = (prop, dissolved, normalize) => `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:${prop} ?id .${onlyFilter(normalize)}
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }${dissolved ? `
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }` : ''}
}`
/** A SPARQL filter on ?label's language: `lang`, or any of a list (["es", "en"]: Bolivia's items labelled only in English). */
const langIs = lang => [lang].flat().map(l => `lang(?label) = "${l}"`).join(' || ')
const nameQuery = (classes, inProp, lang) => `
SELECT ?item ?label ?prov ?flag ?rank WHERE {
  VALUES ?cls { ${classes.map(c => 'wd:' + c).join(' ')} }
  ?item wdt:P31 ?cls .
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  OPTIONAL { ?item rdfs:label ?label FILTER(${langIs(lang)}) }
  OPTIONAL { ?item wdt:${inProp} ?prov }
  OPTIONAL {
    ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
    FILTER(?rank != wikibase:DeprecatedRank)
    FILTER NOT EXISTS { ?st pq:P582 ?end }
  }
}`
const insideQuery = (classes, country, inProp, lang) => `
SELECT ?item ?label ?dept ?flag ?rank WHERE {
  VALUES ?cls { ${classes.map(c => 'wd:' + c).join(' ')} }
  ?item wdt:P17 wd:${country} ; wdt:P31 ?cls ; wdt:${inProp} ?dept .
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  ?item rdfs:label ?label FILTER(${langIs(lang)})
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`

/** The members' flags on Wikidata: [{ geoid, name, kind, item, file, via }].
 *  `members`: [{ code, name, parent }] (the areas drawn). By code: the items
 *  with the area's code (the config's property) that agree on one flag. By
 *  name: the one item of the area's name (less `strip`) in its parent's item
 *  (`in`, P131), or `aliases`' item; where `fallback` says so, a place of the
 *  area's own name inside it (its seat, a municipality of the same name). */
export async function wantedFlags(cfg, members, { query = sparql, log = s => process.stderr.write(s + '\n') } = {}) {
  const level = cfg.level, m = cfg.flags.match, kind = level.kind ?? 'municipality'
  const geoid = code => fill(level.id, { code })
  const wanted = []
  if (m.by === 'code') {
    const rows = (await query(codeQuery(m.property, m.dissolved !== false, m.normalize))).map(x => ({ ...x, code: codeKey(x.id.value, m.normalize) }))
    const by = buildIndex(flagRows(rows))
    const itemsOf = new Map()
    for (const r of rows) if (r.code) { if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set()); itemsOf.get(r.code).add(qid(r.item.value)) }
    for (const a of members) {
      const f = itemsOf.has(a.code) ? agreed(itemsOf.get(a.code), by) : null
      if (f) wanted.push({ geoid: geoid(a.code), name: a.name, kind, ...f, via: m.via ?? `${m.property}` })
    }
    log(`${cfg.country}: ${wanted.length} of ${members.length} with a flag on Wikidata (by ${m.property})`)
    return wanted
  }
  if (m.by === 'country') {
    // Part 2's countries: every current flag of a place in the country (P17)
    // that is an administrative division, by its name (the area's, less
    // `strip`), where exactly one such place has it.
    const rows = await query(`
SELECT ?item ?label ?flag ?rank WHERE {
  ?item wdt:P17 wd:${m.country} ; p:P41 ?st .
  ?st ps:P41 ?flag ; wikibase:rank ?rank .
  ?item rdfs:label ?label .
  FILTER(${(m.langs ?? ['en']).map(l => `lang(?label) = "${l}"`).join(' || ')})
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`)
    const by = buildIndex(flagRows(rows))
    const items = new Map()
    for (const x of rows) { const k = nameKey(x.label.value, m.strip); if (!items.has(k)) items.set(k, new Set()); items.get(k).add(qid(x.item.value)) }
    const hits = members.map(a => ({ a, its: items.get(nameKey(a.name, m.strip)) })).filter(h => h.its?.size === 1).map(h => ({ ...h, item: [...h.its][0] }))
    const admin = new Set(hits.length ? (await query(`SELECT DISTINCT ?item WHERE { VALUES ?item { ${[...new Set(hits.map(h => 'wd:' + h.item))].join(' ')} } ?item wdt:P31/wdt:P279* wd:Q56061 . }`)).map(x => qid(x.item.value)) : [])
    for (const { a, item } of hits) {
      const f = admin.has(item) ? flagOf(item, by) : null
      if (f && !/\b(map|districts of|location|locator)\b/i.test(f)) wanted.push({ geoid: geoid(a.code), name: a.name, kind, item, file: f, via: m.via ?? 'Wikidata (country and name)' })
    }
    log(`${cfg.country}: ${wanted.length} of ${members.length} with a flag on Wikidata (by name in the country)`)
    return wanted
  }
  if (m.by !== 'name') throw new Error(`country.mjs: flags.match.by is "code", "name" or "country", not ${m.by}`)
  const rows = await query(nameQuery(m.classes, m.in ?? 'P131', m.lang))
  const byName = new Map()
  for (const x of rows) {
    if (!x.prov || !x.label) continue
    const key = qid(x.prov.value) + ' ' + nameKey(x.label.value, m.strip)
    if (!byName.has(key)) byName.set(key, new Set())
    byName.get(key).add(qid(x.item.value))
  }
  const by = buildIndex(flagRows(rows))
  let byInside = null
  const inside = new Map()
  if (m.fallback) {
    const r2 = await query(insideQuery(m.fallback.classes, m.fallback.country, m.in ?? 'P131', m.lang))
    byInside = buildIndex(flagRows(r2))
    for (const x of r2) { const key = qid(x.dept.value) + ' ' + nameKey(x.label.value, m.strip); if (!inside.has(key)) inside.set(key, new Set()); inside.get(key).add(qid(x.item.value)) }
  }
  let matched = 0
  const unmatched = []
  for (const a of members) {
    // (`parentSlice`: the parent its code names, where the map's outline places it in another: Croatia's.)
    const parent = m.parentSlice ? a.code.slice(...m.parentSlice) : a.parent
    const items = m.aliases?.[a.code] ? new Set([m.aliases[a.code]]) : byName.get(m.parentItems[parent] + ' ' + nameKey(a.name, m.strip))
    if (items?.size !== 1) { unmatched.push(`${a.code} ${a.name} (${items?.size ?? 0} items)`); continue }
    matched++
    const item = [...items][0]
    const own = flagOf(item, by)
    if (own) { wanted.push({ geoid: geoid(a.code), name: a.name, kind, item, file: own, via: m.via ?? 'Wikidata (parent and name)' }); continue }
    if (!m.fallback?.parents?.includes(a.parent)) continue
    const q = [...(inside.get(item + ' ' + nameKey(a.name, m.strip)) ?? [])]
    const files = new Set(q.map(x => flagOf(x, byInside)).filter(Boolean))
    if (files.size === 1) wanted.push({ geoid: geoid(a.code), name: a.name, kind, item: q.sort()[0], file: [...files][0], via: m.fallback.via ?? 'Wikidata, its seat' })
  }
  log(`${cfg.country}: ${matched} of ${members.length} matched to Wikidata, ${wanted.length} with a flag${unmatched.length ? `; not matched: ${unmatched.join(', ')}` : ''}`)
  if (matched < members.length - (m.unmatched ?? 0)) throw new Error(`country.mjs: only ${matched} of ${members.length} matched to Wikidata (the config allows ${m.unmatched ?? 0} unmatched)`)
  return wanted
}

/** `level.accents`: the members' names as Wikidata's labels write them, where
 *  the source drops the accents ("Giron" → "Girón"): the item flags.match
 *  finds by name (its `lang` label, less `accents.strip`: "Cantón "), only
 *  where the two differ in nothing but accents and case. Renames `members`. */
async function withAccents(cfg, members, log) {
  const m = cfg.flags?.match
  if (m?.by !== 'name') throw new Error('country.mjs: level.accents needs flags.match.by "name"')
  const drop = new RegExp(cfg.level.accents.strip ?? '^$', 'iu')
  const label = new Map(), byName = new Map()
  for (const x of await sparql(nameQuery(m.classes, m.in ?? 'P131', m.lang))) {
    if (!x.prov || !x.label) continue
    if (!label.has(qid(x.item.value)) || x.label['xml:lang'] === [m.lang].flat()[0]) label.set(qid(x.item.value), x.label.value.replace(drop, '').trim())
    const key = qid(x.prov.value) + ' ' + nameKey(x.label.value, m.strip)
    if (!byName.has(key)) byName.set(key, new Set())
    byName.get(key).add(qid(x.item.value))
  }
  let n = 0
  for (const a of members) {
    const items = m.aliases?.[a.code] ? new Set([m.aliases[a.code]]) : byName.get(m.parentItems[a.parent] + ' ' + nameKey(a.name, m.strip))
    const l = items?.size === 1 ? label.get([...items][0]) : null
    if (cfg.level.accents.names?.[a.code]) { a.name = cfg.level.accents.names[a.code]; n++ } else if (l && l !== a.name && nameKey(l, m.strip) === nameKey(a.name, m.strip)) { a.name = l; n++ }
  }
  log(`${cfg.country}: ${n} names given their accents from Wikidata`)
}

/** A flag's file on disk: ours ("flagmap/f/…", in `flagDir`), or the app's ("cf/…", under public/). */
const fileOf = (f, flagDir) => (f.startsWith('flagmap/f/') ? path.join(flagDir, f.slice('flagmap/f/'.length)) : path.join(ROOT, 'public', f))
/** Commons' file name from a level's credit ("File:Flag_of_X.svg" → "Flag of X.svg"). */
const fileOfCredit = fc => (fc?.[0] ? decodeURIComponent(fc[0]).replace(/^File:/, '').replace(/_/g, ' ') : null)
/** A flag already published (a region checkout's flagmap/f/), for `name0` (its file's name stem). */
function published(name0) {
  for (const d of REGIONS.map(regionDir).filter(Boolean)) {
    const dir = path.join(d, 'flagmap/f')
    const hit = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.startsWith(name0 + '.'))
    if (hit) return path.join(dir, hit)
  }
  return null
}

/** The flags' records (as flags.json's), downloaded into `flagDir`: { flags, pages, skipped }. */
async function fetchFlags(cfg, wanted, { parentFlags, flagDir, known, offline = false, log }) {
  const skipped = []
  const wrong = { ...WRONG_FLAG, ...(cfg.flags.wrong ?? {}) }
  const list = wanted.filter(w => {
    if (wrong[w.geoid] === w.file) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: WRONG_FLAG`); return false }
    if (cfg.flags.parentFlag !== true && parentFlags.get(w.geoid) === w.file) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: its parent's own flag`); return false }
    return true
  })
  let pages = {}
  const info = await commonsInfo(list.map(w => w.file), { known, save: p => { pages = p } })
  fs.mkdirSync(flagDir, { recursive: true })
  const local = new Map()
  for (const w of list.sort((a, b) => a.geoid.localeCompare(b.geoid))) {
    const ii = info.get(w.file)
    if (!licenceOf(ii).ok || local.has(w.file)) continue
    const app = hostedByApp(w.file, ii)
    if (app) { local.set(w.file, app); continue }
    const name0 = createHash('sha1').update(w.file).digest('hex').slice(0, 16)
    const have = fs.readdirSync(flagDir).find(f => f.startsWith(name0 + '.') && !f.endsWith('.part'))
    const pub = !have && published(name0)
    if (pub) fs.copyFileSync(pub, path.join(flagDir, path.basename(pub)))
    if (have || pub) { local.set(w.file, `flagmap/f/${have || path.basename(pub)}`); continue }
    if (offline) { local.set(w.file, new Error('not downloaded (--offline)')); continue }
    for (;;) {
      try { local.set(w.file, await download(w.file, ii, BIG[w.kind] ?? BIG.municipality, flagDir)) } catch (e) {
        if (/^429\b/.test(e.message) && await pause()) { resetThrottle(); continue }
        local.set(w.file, e)
      }
      break
    }
  }
  const RASTER = /\.(png|jpe?g|gif)$/i
  if (fs.readdirSync(flagDir).some(f => RASTER.test(f))) python('webp.py', flagDir)
  // (Only ours were re-encoded: the app's own copies under public/cf/ keep their names.)
  for (const [k, v] of local) if (typeof v === 'string' && v.startsWith('flagmap/f/')) local.set(k, v.replace(RASTER, '.webp'))
  const flags = {}
  for (const w of list) {
    const ii = info.get(w.file), lic = licenceOf(ii)
    if (!lic.ok) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: ${unread.has(w.file) ? 'not read yet (Commons is throttling; re-run later)' : lic.why}`); continue }
    const got = local.get(w.file)
    if (!got || got instanceof Error) { skipped.push(`${w.geoid} ${w.name}: ${String(got?.message ?? 'not downloaded').slice(0, 120)}`); continue }
    const { w: iw, h: ih } = imageSize(fileOf(got, flagDir))
    if (iw / ih >= 4 || ih / iw >= 5) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: not a flag's shape (${Math.round(iw)} × ${Math.round(ih)})`); continue }
    // (`landscape`: a cloth taller than it's wide is a hanging banner, its arms and lettering drawn on it, not a flag: italy_crop.py's rule.)
    if (cfg.flags.landscape && ih > iw * 1.02) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: a banner taller than it is wide (${Math.round(iw)} × ${Math.round(ih)})`); continue }
    flags[w.geoid] = {
      name: w.name, kind: w.kind, file: got, w: Math.round(iw), h: Math.round(ih),
      commons: 'https://commons.wikimedia.org/wiki/' + encodeURI(ii.title.replace(/ /g, '_')),
      licence: lic.licence, author: authorOf(ii) || undefined, wikidata: w.item, via: w.via,
    }
  }
  // Flags drawn on their staffs, cut to their cloth (portugal_crop.py; the boxes kept in countries/<cc>.crops.json).
  if (cfg.flags.crop) {
    const work = path.join(cacheDir(cfg.country), 'crop')
    fs.mkdirSync(work, { recursive: true })
    const only = cfg.flags.crop.ids ? new RegExp(cfg.flags.crop.ids) : null
    fs.writeFileSync(path.join(work, 'in.json'), JSON.stringify(Object.entries(flags).filter(([id]) => !only || only.test(id)).map(([id, m]) => ({ id, file: m.file }))))
    python('portugal_crop.py', path.join(work, 'in.json'), path.join(CONFIG_DIR, `${cfg.country}.crops.json`), path.join(work, 'out.json'))
    for (const [id, c] of Object.entries(JSON.parse(fs.readFileSync(path.join(work, 'out.json'), 'utf8')))) {
      const m = flags[id]
      flags[id] = { ...m, file: c.file, w: c.w, h: c.h, author: m.author ? `${m.author} (cropped)` : 'cropped' }
    }
  }
  log(`${cfg.country}: ${Object.keys(flags).length} flags; skipped ${skipped.length}`)
  for (const s of skipped) log('  skipped ' + s)
  return { flags: Object.fromEntries(Object.entries(flags).sort(([a], [b]) => a.localeCompare(b))), pages, skipped }
}

// ── the build ───────────────────────────────────────────────────────────────
/** Builds a country's level from its config. `out`: where the map's files go
 *  (public/flagmap/, the working copy, by default; a scratch folder to compare
 *  with what's published); `flags`: false keeps the flags the country's own
 *  flags.json has (geo.mjs's full run); `offline`: download nothing new.
 *  Returns { members, written: { key: bytes }, flags, skipped, sheet }. */
export async function buildCountry(cc, { out = null, flags: refresh = true, offline = false, log = s => process.stderr.write(s + '\n') } = {}) {
  const cfg = loadConfig(cc)
  if (!cfg) throw new Error(`country.mjs: no config for ${cc} (scripts/flagmap/countries/${cc}.json)`)
  // (Into a working copy that has only the first level, the country's files would look like the whole map's to the tests and the full publish.)
  if (!out && !haveWorkData()) throw new Error('country.mjs: public/flagmap/ has only the first level: fill it first (publish-regions.mjs --pull), or build into --out <dir> and publish with --push-country <cc> --from <dir>')
  const level = cfg.level
  const geoOut = out ? path.join(out, 'geo') : GEO_DIR
  const flagDir = out ? path.join(out, 'f') : FLAG_DIR
  const work = path.join(cacheDir(cc), 'build')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })

  // The parents, as the map draws them: one level's file, or several (`parents`
  // a list: the Philippines' provinces, one file per region).
  const parentKeys = [].concat(cfg.parents ?? `a1/${cc}`)
  // (`parents` "countries": the first level of a country the map draws as one area.)
  const first = parentKeys.includes('countries')
  if (first && (parentKeys.length !== 1 || level.key !== `a1/${cc}` || Object.values(level.parent?.ids ?? {}).join() !== cc)) {
    throw new Error(`country.mjs: a first level ("parents": "countries") is key "a1/${cc}", with parent.ids { <code>: "${cc}" }`)
  }
  const parentLevels = parentKeys.map(key => [key, readLevel(key, out)])
  const codeOfParent = id => {
    if (level.parent?.ids) return Object.keys(level.parent.ids).find(k => level.parent.ids[k] === id) ?? null
    return level.parent?.strip ? id.replace(new RegExp(level.parent.strip), '') : id
  }
  const parents = parentLevels.flatMap(([, a1]) => lonLat(a1, p => ({ code: codeOfParent(p.id) })).filter(f => f.properties.code))
  if (level.parent?.ids && parents.length !== Object.keys(level.parent.ids).length) throw new Error(`country.mjs: ${parents.length} of the config's ${Object.keys(level.parent.ids).length} parents in ${parentKeys.join(', ')}`)
  fs.writeFileSync(path.join(work, 'parents.geojson'), JSON.stringify({ ...RAW, features: parents }))

  // The source's areas, their codes, names and parents.
  let src = JSON.parse(fs.readFileSync(await sourceFile(cc, level.source ?? { type: 'geoboundaries', iso3: cfg.iso3, adm: 2 }, 'source'), 'utf8')).features
  // (`code.wikidata`: a source whose code is each area's Wikidata item (Overture's):
  // the item's official code instead (`property`, `normalize`d); areas whose item
  // has none are not this level's (Overture's hamlets and neighbourhoods).)
  if (level.code?.wikidata) {
    const byItem = await officialCodes(level.code.wikidata)
    const before = src.length
    src = src.filter(f => byItem.has(f.properties.code)).map(f => ({ ...f, properties: { ...f.properties, code: byItem.get(f.properties.code) } }))
    log(`${cc}: ${src.length} of the source's ${before} areas have a ${level.code.wikidata.property} code on Wikidata`)
  }
  const skip = new Set(level.skip ?? [])
  // (`code.sequence`: a source with no short code of its own (geoBoundaries'
  // shapeID): its areas numbered in the order of their names, "0001" on.)
  // (`code.byName`: features of the same name are one area in pieces, one number: Cameroon's Ndian.)
  if (level.code?.sequence) {
    const number = new Map()
    ;[...src].sort((a, b) => a.properties.name.localeCompare(b.properties.name) || a.properties.code.localeCompare(b.properties.code))
      .forEach((f, i) => {
        const k = level.code.byName ? f.properties.name : f.properties.code
        if (!number.has(k)) number.set(k, String((level.code.byName ? number.size : i) + 1).padStart(level.code.sequence, '0'))
        f.properties.code = number.get(k)
      })
  }
  // (`code.merge`: { code: code }: areas the source draws in parts, one area: a South Korean city's gu.)
  const codeOf = f => { const c = codeKey(f.properties.code, level.code?.sequence ? {} : level.code); return level.code?.merge?.[c] ?? c }
  const stated = level.parent?.wikidata ? await parentsOnWikidata(level.parent) : new Map()
  // (`source.wrap`: longitudes west of 90°W carried east past 180°, as europe.mjs's `wrap` draws Russia's Chukotka.)
  const wrapped = g => (level.source?.wrap ? { ...g, coordinates: JSON.parse(JSON.stringify(g.coordinates), (k, v) => (Array.isArray(v) && typeof v[0] === 'number' && v[0] < -90 ? [v[0] + 360, ...v.slice(1)] : v)) } : g)
  const members = src.filter(f => !skip.has(codeOf(f))).map(f => ({ type: 'Feature', properties: { code: codeOf(f), parent: level.parent?.overrides?.[codeOf(f)] ?? parentCodeOf(level, codeOf(f)) ?? stated.get(codeOf(f)) ?? null }, geometry: wrapped(f.geometry) }))
  if (members.some(f => !f.properties.code)) throw new Error(`country.mjs: ${members.filter(f => !f.properties.code).length} areas without a code in the source`)
  fs.writeFileSync(path.join(work, 'members.geojson'), JSON.stringify({ ...RAW, features: members }))
  const officialName = level.names ? await namesOf(cc, level.names, cfg) : null
  // (`case`: a source that writes its names in capitals ("BELET WEYNE"), as the language writes them: nameCase.)
  // (`tidy`: a pattern taken out of the source's names: " (Capital)" after a provincial capital's.)
  const tidy = n => (level.tidy ? n.replace(new RegExp(level.tidy, 'g'), '').replace(/\s+/g, ' ').trim() : n)
  const sourceName = new Map(src.map(f => [codeOf(f), tidy(level.case ? nameCase(f.properties.name, level.case) : f.properties.name)]))
  const opts = { islands: { minArea: level.islands?.minArea ?? 0, neighbours: null }, extra: null, lenient: level.parent?.lenient === true }
  if (level.islands?.neighbours?.length) {
    const world = readLevel('countries', out)
    const near = lonLat(world).filter(f => level.islands.neighbours.includes(f.properties.id))
    if (near.length !== level.islands.neighbours.length) throw new Error(`country.mjs: ${near.length} of ${level.islands.neighbours.length} neighbours in countries.json`)
    opts.islands.neighbours = path.join(work, 'neighbours.geojson')
    fs.writeFileSync(opts.islands.neighbours, JSON.stringify({ ...RAW, features: near }))
  }
  if (level.extra) {
    const extra = JSON.parse(fs.readFileSync(await sourceFile(cc, level.extra.source, 'extra'), 'utf8')).features
    opts.extra = { file: path.join(work, 'extra.geojson'), areas: Object.fromEntries(Object.entries(level.extra.areas).map(([code, name]) => [code, [name, parentCodeOf(level, code)]])) }
    fs.writeFileSync(opts.extra.file, JSON.stringify({ ...RAW, features: extra }))
  }
  fs.writeFileSync(path.join(work, 'options.json'), JSON.stringify(opts))
  python('country.py', 'fit', path.join(work, 'members.geojson'), path.join(work, 'parents.geojson'), path.join(work, 'options.json'), path.join(work, 'fitted.geojson'))
  const fittedAreas = JSON.parse(fs.readFileSync(path.join(work, 'fitted.geojson'), 'utf8')).features
  const nameOf = code => {
    const n = level.rename?.[code] ?? (officialName ? officialName.get(code) ?? (level.names.fallback ? sourceName.get(code) : undefined) : level.extra?.areas?.[code] ?? sourceName.get(code))
    if (!n) throw new Error(`country.mjs: no name for ${code}${officialName ? ` in ${level.names.url}` : ''}`)
    return n
  }
  // A parent with one area is that area: the last level (Bogotá), not drawn again.
  const count = new Map()
  for (const f of fittedAreas) count.set(f.properties.parent, (count.get(f.properties.parent) ?? 0) + 1)
  const drawn = fittedAreas.filter(f => count.get(f.properties.parent) > 1)
  const memberList = drawn.map(f => ({ code: f.properties.code, name: nameOf(f.properties.code), parent: f.properties.parent }))
  if (level.accents) await withAccents(cfg, memberList, log)
  if (level.expect && memberList.length !== level.expect) throw new Error(`country.mjs: ${memberList.length} areas drawn, the config expects ${level.expect}`)

  // Flags.
  const parentFlags = new Map() // member id → its parent's Commons file
  const parentFile = new Map(parentLevels.flatMap(([, a1]) => feature(a1, a1.objects.areas).features.map(f => [codeOfParent(f.properties.id), fileOfCredit(f.properties.fc)])))
  for (const a of memberList) parentFlags.set(fill(level.id, { code: a.code }), parentFile.get(a.parent))
  let manifest = readManifest(cc, out)
  let skipped = []
  if (refresh && cfg.flags) {
    const wanted = await wantedFlags(cfg, memberList, { log })
    const known = { ...JSON.parse(fs.readFileSync(path.join(DIR, 'commons.json'), 'utf8')), ...manifest.pages }
    const got = await fetchFlags(cfg, wanted, { parentFlags, flagDir, known, offline, log })
    skipped = got.skipped
    manifest = { flags: got.flags, pages: got.pages }
    fs.mkdirSync(path.dirname(manifestFile(cc, out)), { recursive: true })
    fs.writeFileSync(manifestFile(cc, out), JSON.stringify(manifest, null, 1) + '\n')
  }
  const flagById = id => manifest.flags[id] ?? null

  // The level: one file per parent.
  const byParent = new Map()
  for (const f of drawn) {
    const g = project(f)
    const a = memberList.find(x => x.code === f.properties.code)
    g.properties = { id: fill(level.id, { code: a.code }), n: a.name }
    if (!byParent.has(a.parent)) byParent.set(a.parent, [])
    byParent.get(a.parent).push({ ...node(g, flagById(g.properties.id)), code: a.code, name: a.name })
  }
  const written = {}
  for (const [parent, list] of [...byParent].sort(([a], [b]) => a.localeCompare(b))) {
    list.sort((a, b) => a.id.localeCompare(b.id))
    for (const [i, d] of distinctNames(list).entries()) list[i].feature.properties.n = d.name
    const key = fill(level.key, { parent })
    const topo = fitted(level.budget ?? 240, list.map(n => n.feature), level.detail ?? 0.8, patchesOf(list), p => flagById(p.id), { maxTries: level.maxTries ?? 5, floor: level.floor === true })
    const file = path.join(geoOut, key + '.json')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify(topo))
    written[key] = fs.statSync(file).size
  }
  // The parents again, each with its key to its level; through a parent with no
  // flag, its flagged areas (re-fitted then, as portugal's a1 is); else only the keys.
  const keyOf = id => { const c = codeOfParent(id); return c && byParent.has(c) ? fill(level.key, { parent: c }) : undefined }
  for (const [parentKey, a1] of parentLevels) {
    const geoms = a1.objects.areas.geometries
    const needPatches = geoms.some(g => !g.properties.f && byParent.get(codeOfParent(g.properties.id))?.some(n => n.flag))
    // (The first level is geo.mjs's to fit: a country without a flag of its own, its areas showing through, is a case for world.mjs.)
    if (needPatches && first) throw new Error(`country.mjs: ${cc} has no flag on the first level: its areas would show through countries.json, which only geo.mjs fits`)
    if (needPatches) {
      const nodes = feature(a1, a1.objects.areas).features.map(f => {
        // (A parent the config doesn't name (`parent.ids`) keeps the key it has: Iraqi Kurdistan's, to its governorates.)
        const p = f.properties, k = codeOfParent(p.id) === null ? p.k : keyOf(p.id)
        const kids = byParent.get(codeOfParent(p.id)) ?? []
        return node({ type: 'Feature', properties: { id: p.id, n: p.n, ...(p.en ? { en: p.en } : {}), ...(k ? { k } : {}) }, geometry: f.geometry }, flagOfProps(p), k ? kids : [])
      })
      const own = new Map(nodes.map(n => [n.id, n.flag]))
      const topo = fitted(cfg.parentBudget ?? 240, nodes.map(n => n.feature), 1.5, patchesOf(nodes), p => own.get(p.id) ?? flagById(p.id), { floor: true, maxTries: 10 })
      fs.mkdirSync(path.join(geoOut, path.dirname(parentKey)), { recursive: true })
      fs.writeFileSync(path.join(geoOut, parentKey + '.json'), JSON.stringify(topo))
    } else {
      for (const g of geoms) {
        if (codeOfParent(g.properties.id) === null) continue
        delete g.properties.k
        const k = keyOf(g.properties.id)
        if (k) g.properties.k = k
      }
      // (An earlier build's areas showing through, whose flags have since gone to `wrong`, go too.)
      const ours = new RegExp('^' + level.id.replace(/\{code\}/, '.+') + '$')
      if (a1.objects.patches) {
        a1.objects.patches.geometries = a1.objects.patches.geometries.filter(g => !ours.test(g.properties?.id ?? ''))
        if (!a1.objects.patches.geometries.length) delete a1.objects.patches
      }
      fs.mkdirSync(path.join(geoOut, path.dirname(parentKey)), { recursive: true })
      fs.writeFileSync(path.join(geoOut, parentKey + '.json'), JSON.stringify(a1))
    }
    written[parentKey] = fs.statSync(path.join(geoOut, parentKey + '.json')).size
  }

  // The place card's credit and report code (live configs: FlagMapScreen reads them).
  if (cfg.status === 'live') writeCardInfo(cfg)
  // The review sheet: every flag found, numbered, with its place.
  const sheet = path.join(out ?? cacheDir(cc), out ? `${cc}-review.png` : 'review.png')
  const rows = Object.entries(manifest.flags).map(([id, m]) => ({ id, name: m.name, path: fileOf(m.file, flagDir), note: m.via }))
  if (rows.length) {
    fs.writeFileSync(path.join(work, 'sheet.json'), JSON.stringify(rows))
    python('country.py', 'sheet', path.join(work, 'sheet.json'), sheet)
  }
  const sizes = Object.entries(written).filter(([k]) => !parentKeys.includes(k)).map(([, b]) => b)
  log(`${level.name ?? cc}: ${sizes.length} files, ${(sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...sizes) / 1024).toFixed(1)} KB); ` +
    `${memberList.filter(a => flagById(fill(level.id, { code: a.code }))).length} of ${memberList.length} with a flag; ${parentKeys.map(k => `${k}.json ${(written[k] / 1024).toFixed(1)} KB`).join(', ')}`)
  // (Not countries.json: the first level has its own budget, geo.mjs's.)
  const tooBig = Object.entries(written).filter(([k, b]) => k !== 'countries' && b > (level.maxKB ?? 300) * 1024)
  if (tooBig.length) log(`warning: over ${level.maxKB ?? 300} KB: ${tooBig.map(([k, b]) => `${k} ${(b / 1024).toFixed(0)} KB`).join(', ')}`)
  fs.rmSync(work, { recursive: true, force: true })
  return { members: memberList, written, flags: manifest.flags, skipped, sheet: rows.length ? sheet : null }
}

/** The place card's data for a live config: { country, card: [{ ids, code?, source? }] }. */
export function cardInfo(cfg) {
  return { country: cfg.country, card: cfg.card }
}
function writeCardInfo(cfg) {
  fs.mkdirSync(UI_DIR, { recursive: true })
  fs.writeFileSync(path.join(UI_DIR, `${cfg.country}.json`), JSON.stringify(cardInfo(cfg), null, 2) + '\n')
}

// ── Part 2: one more level, for many countries at once ───────────────────────
/** What the map draws for a country now: its first level's key and whether any of its areas goes deeper. */
function depthOf(cc) {
  try {
    const a1 = readLevel(`a1/${cc}`, null)
    return { a1, deeper: a1.objects.areas.geometries.some(g => g.properties.k) }
  } catch { return { a1: null, deeper: false } }
}
const ISO3 = async cc => (await sparql(`SELECT ?iso3 ?item WHERE { ?item wdt:P297 "${cc.toUpperCase()}" ; wdt:P298 ?iso3 . }`))[0]

/** The next level for each country (geoBoundaries' ADM1, or ADM2 below a
 *  first level), and its Wikidata flags matched by name within the country:
 *  a report; nothing written. */
export async function batchPlan(codes, { log = s => process.stderr.write(s + '\n') } = {}) {
  const report = []
  for (const cc of codes) {
    const { a1, deeper } = depthOf(cc)
    if (deeper) { report.push({ cc, skip: 'already deeper than its first level' }); continue }
    const row = await ISO3(cc)
    if (!row) { report.push({ cc, skip: 'no ISO 3166-1 code on Wikidata' }); continue }
    const iso3 = row.iso3.value, country = qid(row.item.value)
    const adm = a1 ? 2 : 1
    let meta
    try { meta = await geoBoundariesMeta(iso3, adm) } catch (e) { report.push({ cc, skip: `geoBoundaries has no ${iso3} ADM${adm} (${e.message.slice(0, 60)})` }); continue }
    const file = await sourceFile(cc, { type: 'geoboundaries', iso3, adm, simplified: true, fields: { code: 'shapeID', name: 'shapeName' } }, `gb-adm${adm}-simplified`)
    const units = JSON.parse(fs.readFileSync(file, 'utf8')).features
    // Where each lies: the first level's area most of it is in (country.py places them in the real build; here, by its middle).
    const placed = new Map()
    if (a1) {
      const areas = lonLat(a1)
      for (const u of units) {
        const c = middle(u.geometry)
        const hit = areas.find(a => polysOf(a.geometry).some(p => inside(c, p)))
        placed.set(u.properties.code, hit?.properties.id ?? '?')
      }
    }
    // Every current flag of a place in the country (few: a cheap query), matched by name below.
    const rows = await sparql(`
SELECT ?item ?label ?flag ?rank WHERE {
  ?item wdt:P17 wd:${country} ; p:P41 ?st .
  ?st ps:P41 ?flag ; wikibase:rank ?rank .
  ?item rdfs:label ?label .
  FILTER(lang(?label) = "en" || lang(?label) = "fr" || lang(?label) = "pt")
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`)
    const by = buildIndex(flagRows(rows))
    const items = new Map()
    for (const x of rows) { const k = nameKey(x.label.value, '\\s+(district|region|province|county|prefecture|department|municipality|commune|division)$'); if (!items.has(k)) items.set(k, new Set()); items.get(k).add(qid(x.item.value)) }
    const candidates = []
    for (const u of units) {
      const its = items.get(nameKey(u.properties.name, '\\s+(district|region|province|county|prefecture|department|municipality|commune|division)$'))
      const f = its?.size === 1 ? flagOf([...its][0], by) : null
      if (f) candidates.push({ name: u.properties.name, parent: placed.get(u.properties.code), item: [...its][0], file: f })
    }
    // Only places that are administrative divisions (not a people of the same name), and never the parent's own flag.
    const admin = new Set(candidates.length ? (await sparql(`SELECT DISTINCT ?item WHERE { VALUES ?item { ${candidates.map(c => 'wd:' + c.item).join(' ')} } ?item wdt:P31/wdt:P279* wd:Q56061 . }`)).map(x => qid(x.item.value)) : [])
    const parentFile = new Map(a1 ? a1.objects.areas.geometries.map(g => [g.properties.id, fileOfCredit(g.properties.fc)]) : [])
    const flags = [], dropped = []
    for (const c of candidates) {
      const why = !admin.has(c.item) ? 'not an administrative division' : parentFile.get(c.parent) === c.file ? "its parent's own flag"
        : /\b(map|districts of|location|locator)\b/i.test(c.file) ? 'a map, not a flag' : null
      if (why) dropped.push({ ...c, why }); else flags.push(c)
    }
    const perParent = {}
    for (const p of placed.values()) perParent[p] = (perParent[p] ?? 0) + 1
    report.push({ cc, iso3, country, sourceName: meta.boundarySource, licence: meta.boundaryLicense, adm, units: units.length, source: `geoBoundaries ${meta.boundaryID} (${meta.boundarySource}; ${meta.boundaryLicense}; ${meta.boundaryYearRepresented})`,
      parents: a1 ? a1.objects.areas.geometries.length : 1, perParent, flags, dropped,
      caps: units.filter(u => /\p{Lu}{3}/u.test(u.properties.name) && u.properties.name === u.properties.name.toUpperCase()).length > units.length / 2 })
    log(`${cc}: ADM${adm}, ${units.length} units, ${flags.length} with a Wikidata flag`)
    await sleep(1000)
  }
  return report
}
/** A Part 2 country's config, from its batchPlan row: geoBoundaries' ADM2
 *  below its first level, each area in the division most of its land lies in,
 *  numbered by name; flags by name within the country. */
export function batchConfig(r) {
  return {
    country: r.cc, status: 'live',
    about: `${r.cc.toUpperCase()}'s ${r.units} ADM2 areas below its first level, from ${r.source}, each in the division most of its land lies in; flags by name in the country (country.mjs --batch).`,
    level: {
      name: `${r.cc} ADM2`, kind: 'municipality', key: `${r.cc}/d/{parent}`, id: `${r.cc}{code}`,
      source: { type: 'geoboundaries', iso3: r.iso3, adm: 2, fields: { code: 'shapeID', name: 'shapeName' } },
      code: { sequence: 4 },
      ...(r.caps ? { case: { lang: 'en', small: ['de', 'del', 'la', 'le', 'les', 'du', 'des', 'el', 'al'] } } : {}),
      parent: { strip: `^${r.cc.toUpperCase()}-?` },
    },
    flags: { match: { by: 'country', country: r.country, langs: ['en', 'fr', 'pt'], strip: '\\s+(district|region|province|county|prefecture|department|municipality|commune|division)$' }, wrong: {} },
    card: [{ ids: `^${r.cc}\\d{4}$`, code: `geoBoundaries ${r.iso3} ADM2 area {code}`, source: [`geoBoundaries ${r.iso3} ADM2 – ${r.sourceName} (adapted) · ${r.licence}`, 'https://www.geoboundaries.org/countryDownloads.html'] }],
  }
}

/** A polygon's middle (its first ring's vertex average) and a point-in-ring test, for the dry run's placing. */
function middle(g) {
  const ring = polysOf(g).sort((a, b) => b[0].length - a[0].length)[0][0]
  return [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length]
}
function inside([x, y], poly) {
  let c = false
  for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null }
  try {
    if (args.includes('--batch')) {
      const codes = opt('--batch').toLowerCase().split(',').filter(Boolean)
      const report = await batchPlan(codes)
      if (!args.includes('--dry-run')) {
        let failed = 0
        for (const r of report) {
          if (r.skip) { console.log(`${r.cc}: skipped: ${r.skip}`); continue }
          if (r.adm !== 2) { console.log(`${r.cc}: skipped: the map has no first level for it yet (ADM1 would be its first: give it one in world.mjs first)`); continue }
          if (loadConfig(r.cc)) { console.log(`${r.cc}: has a config already: country.mjs ${r.cc} builds it`); continue }
          fs.writeFileSync(path.join(CONFIG_DIR, `${r.cc}.json`), JSON.stringify(batchConfig(r), null, 2) + '\n')
          let b
          try { b = await buildCountry(r.cc, { out: opt('--out') && path.resolve(opt('--out')) }) } catch (e) {
            // (One country's trouble, e.g. a source area that lies in none of the parents, doesn't stop the rest: fix its config, then country.mjs <cc>.)
            console.log(`${r.cc}: failed: ${e.message.split('\n').at(-1).slice(0, 200)}; fix countries/${r.cc}.json (\`skip\`, \`expect\`), then country.mjs ${r.cc}`)
            failed++
            continue
          }
          // (`expect`: the areas this first build drew, fewer than the source's when a parent has only one, so a rebuild checks it.)
          const cfg = loadConfig(r.cc)
          cfg.level = { ...cfg.level, expect: b.members.length }
          fs.writeFileSync(path.join(CONFIG_DIR, `${r.cc}.json`), JSON.stringify(cfg, null, 2) + '\n')
          console.log(`${r.cc}: ${b.members.length} areas, ${Object.keys(b.flags).length} flags${b.sheet ? `; review sheet: ${b.sheet}` : ''}`)
        }
        process.exit(failed ? 1 : 0)
      }
      for (const r of report) {
        if (r.skip) { console.log(`${r.cc}: skipped: ${r.skip}`); continue }
        console.log(`${r.cc}: would add ADM${r.adm}: ${r.units} areas below its ${r.parents} ${r.adm === 2 ? 'first-level divisions' : 'country'} (${r.source})`)
        console.log(`  per parent: ${Object.entries(r.perParent).sort().map(([k, v]) => `${k} ${v}`).join(', ')}`)
        console.log(`  ${r.flags.length} with a flag on Wikidata${r.flags.length ? ':' : ''}`)
        for (const f of r.flags) console.log(`    ${f.name} (${f.parent ?? r.cc}): ${f.file} [${f.item}]`)
        for (const f of r.dropped) console.log(`  not taken: ${f.name} (${f.parent ?? r.cc}): ${f.file} [${f.item}]: ${f.why}`)
      }
    } else {
      const cc = args.find(a => /^[a-z]{2}$/i.test(a))?.toLowerCase()
      if (!cc) throw new Error('usage: country.mjs <cc> [--out <dir>] [--no-flags] [--offline] | --batch <cc>,<cc>… --dry-run')
      const r = await buildCountry(cc, { out: opt('--out') && path.resolve(opt('--out')), flags: !args.includes('--no-flags'), offline: args.includes('--offline') })
      if (r.sheet) console.log(`review sheet: ${r.sheet}`)
    }
  } catch (e) { console.error(e.message); process.exit(1) }
}

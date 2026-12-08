// Flag Map: Italy below its provinces, its 7,896 comuni. Shared by flags.mjs and geo.mjs.
//
//   a1/it            the 20 regions (europe.mjs → ITALY, as before); the Aosta
//                    Valley, its region's only province, goes straight to its
//                    comuni ("it/c/AO")
//   a2/IT-<RR>       a region's provinces (Natural Earth's, as before: "IT-MI")
//   it/c/<XX>        one province's comuni, by its sigla ("it/c/MI": the
//                    Metropolitan City of Milan's); ids "it" + ISTAT's six-digit
//                    comune code, PRO_COM_T ("it015146": Milano)
//
// Boundaries: ISTAT's "Limiti delle unità amministrative a fini statistici"
// (istat.it, Confini delle unità amministrative, the generalised edition of
// 1 January 2026, CC BY 4.0, credited "ISTAT – Limiti amministrativi 2026"),
// in WGS 84 / UTM 32N, fitted to the provinces the map already draws
// (italy.py), so each province is the union of its comuni. A comune's
// province is ISTAT's (its sigla: Sardinia's eight of 2026 have the same
// siglas as Natural Earth's eight of 2005, OT, OG, VS, CI among them).
// Names: ISTAT's (COMUNE), South Tyrol's in both languages as ISTAT gives them
// ("Bolzano/Bozen"; one the same in both, "Gais/Gais", once).
//
// Flags (itWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the comune's ISTAT code (P635), when they agree, only a current, not
// deprecated one, of a place not dissolved. A comune's flag (its "bandiera")
// comes before its gonfalone, the banner it hangs from a crossbar in
// processions. Only flags are kept: a picture drawn on a ground is cut to its
// cloth (italy_crop.py: no staff, crossbar, cords or fringe), and a cloth
// taller than it is wide, a gonfalone with its lettering, wreath and
// scrollwork, is dropped, as is a flag lettered across ("COMUNE DI …":
// match.mjs → WRONG_FLAG, found by eye). Never a coat of arms: a file named
// as arms ("Stemma", "coat of arms") is never taken, nor a flag that is the
// arms on a plain white cloth (italy_crop.py).
//
// FLAGMAP_ONLY=it: flags.mjs and geo.mjs rebuild only Italy's (its comuni's
// flags; it/, the provinces' files a2/IT-* given each province's key to its
// comuni, and a1/it's Aosta Valley its key), downloading only ISTAT's
// boundaries and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import { CACHE, GEO_DIR, ROOT, download, readShapefile, python } from './common.mjs'
import { buildIndex, qid, MAP_SCALE, WRONG_FLAG } from './match.mjs'

/** ISTAT's edition: the boundaries as of this date (the place card credits its year). */
export const IT_EDITION = '01012026'
export const IT_YEAR = 2026
const ZIP = `https://www.istat.it/storage/cartografia/confini_amministrativi/generalizzati/${IT_YEAR}/Limiti${IT_EDITION}_g.zip`
const DIR = path.join(CACHE, `it_${IT_EDITION}`)
/** What italy_crop.py did to each comune's flag (kept in the repo). */
const CROPS = path.join(ROOT, 'scripts/flagmap/it-crops.json')
/** flags.json's ids for Italy's comuni: "it" + ISTAT's six-digit code. */
export const IT_ID = /^it\d{6}$/
/** flags.json entries FLAGMAP_ONLY=it replaces: Italy's comuni. */
export const itOwns = id => IT_ID.test(id)
/** The Aosta Valley: a region that is one province (IT-AO, never drawn), straight to its comuni. */
export const IT_AOSTA = { region: 'IT-23', province: 'AO' }

/** A province's level below, by its id on the map: "IT-MI" → "it/c/MI"; the
 *  Aosta Valley's region, "IT-23" → "it/c/AO"; undefined for anything else. */
export const itKey = id => (id === IT_AOSTA.region ? `it/c/${IT_AOSTA.province}` : /^IT-[A-Z]{2}$/.test(id) && id !== `IT-${IT_AOSTA.province}` ? `it/c/${id.slice(3)}` : undefined)

/** ISTAT's comuni (Com…) and provinces (ProvCM…) shapefiles (base paths,
 *  without ".shp"), downloaded once (10 MB) and unzipped. */
export async function itFiles() {
  const base = name => path.join(DIR, `${name}${IT_EDITION}_g`, `${name}${IT_EDITION}_g_WGS84`)
  const out = { com: base('Com'), prov: base('ProvCM') }
  if (!fs.existsSync(out.com + '.shp') || !fs.existsSync(out.prov + '.shp')) {
    const zip = path.join(DIR, `Limiti${IT_EDITION}_g.zip`)
    await download(ZIP, zip, { tries: 4, timeout: 600_000 })
    execFileSync('unzip', ['-o', '-q', zip, `Com${IT_EDITION}_g/*`, `ProvCM${IT_EDITION}_g/*`, '-d', DIR])
    fs.rmSync(zip)
  }
  return out
}

/** A comune's name as the map gives it: ISTAT's, one the same in both of
 *  South Tyrol's languages once ("Gais/Gais" → "Gais"). */
export const itName = s => { const t = String(s).trim().replace(/\s+/g, ' '); const [a, b] = t.split('/'); return b !== undefined && a === b ? a : t }

/** ISTAT's provinces and comuni (no shapes): { provinces: Map(ISTAT province
 *  code → { sigla, name }), comuni: [{ code, name, sigla }] }, code the
 *  six-digit PRO_COM_T. No two of a province's comuni share a name (checked). */
export async function itAreas() {
  const files = await itFiles()
  const provinces = new Map((await readShapefile(files.prov, false)).map(({ properties: p }) => [String(p.COD_PROV), { sigla: String(p.SIGLA).trim(), name: String(p.DEN_UTS).trim() }]))
  const comuni = (await readShapefile(files.com, false)).map(({ properties: p }) => {
    const pr = provinces.get(String(p.COD_PROV))
    if (!pr) throw new Error(`italy.mjs: comune ${p.PRO_COM_T} in no province (${p.COD_PROV})`)
    return { code: String(p.PRO_COM_T).trim(), name: itName(p.COMUNE), sigla: pr.sigla }
  }).sort((a, b) => a.code.localeCompare(b.code))
  if (comuni.length < 7800 || provinces.size !== 110) throw new Error(`italy.mjs: ${comuni.length} comuni in ${provinces.size} provinces`)
  const seen = new Set()
  for (const c of comuni) {
    const k = `${c.sigla}|${c.name}`
    if (seen.has(k)) throw new Error(`italy.mjs: two comuni named ${c.name} in ${c.sigla}: tell them apart`)
    seen.add(k)
  }
  return { provinces, comuni }
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
const istatQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P635 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** An ISTAT comune code as Wikidata may write it ("015146", "15146") → its six digits, or ''. */
export const istatKey = s => { const d = String(s ?? '').replace(/\D/g, ''); return d.length === 6 ? d : d.length === 5 ? '0' + d : '' }

/** A file named as a coat of arms, a seal or a logo, not a flag (P41 lists
 *  one now and then), unless it says it's a flag too. */
const NOT_FLAG = /stemma|scudo|blasone|coat[ _]of[ _]arms|\bcoa\b|wappen|emblem|\blogo|\bseal\b|sigillo/i
const FLAG_WORD = /bandiera|\bflag|flagge|gonfalone/i
/** A gonfalone, the banner hung from a crossbar ("Alpignano-Gonfalone.svg"). */
export const GONFALONE = /gonfalone|gonfanon/i
/** A variant, the other side, or a flag no longer flown: after the one in use. */
const LESSER = /variant|retro|\(until|\bold\b|antic|storic|histor|former|\(\d{4}\)/i
/** An Italian comune's one flag: never a file named as arms; its flag (a
 *  "bandiera") before its gonfalone; Wikidata's preferred one first; one in
 *  use before a variant; else the first by name. `not`: a file it must not take
 *  (match.mjs → WRONG_FLAG: another place's), so the next one is. */
export function pickItalianFlag(item, not = null) {
  const files = [...item.flags.keys()].filter(f => f !== not && (!NOT_FLAG.test(f) || FLAG_WORD.test(f)))
  const rank = f => (GONFALONE.test(f) ? 4 : 0) + (LESSER.test(f) ? 2 : 0) + (item.flags.get(f) ? 0 : 1)
  return files.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0] ?? null
}

/** The one flag a code's items agree on, or null. `by`: buildIndex's, of 'wd' rows. */
function agreed(items, by, not) {
  const picks = new Map()
  for (const q of [...items].sort()) {
    const it = [...(by.wd.get(q) ?? [])][0]
    const f = it ? pickItalianFlag(it, not) : null
    if (f && !picks.has(f)) picks.set(f, q)
  }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

/** Italy's comuni's flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  `sparql`: flags.mjs's (cached) Wikidata query. */
export async function itWanted({ sparql }) {
  const { provinces, comuni } = await itAreas()
  const provName = new Map([...provinces.values()].map(p => [p.sigla, p.name]))
  const rows = (await sparql(istatQuery)).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: istatKey(x.id.value) }))
  const by = buildIndex(rows)
  const itemsOf = new Map() // ISTAT code → its items
  for (const r of rows) {
    if (!r.code) continue
    if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
    itemsOf.get(r.code).add(r.item)
  }
  // A file italy_crop.py dropped before (the arms on white, a gonfalone, one it
  // can't cut: it-crops.json, by flags.mjs's name for the download) isn't fetched again.
  const crops = fs.existsSync(CROPS) ? JSON.parse(fs.readFileSync(CROPS, 'utf8')) : {}
  const dropped = file => crops[createHash('sha1').update(file).digest('hex').slice(0, 16) + '.webp']?.drop
  const wanted = []
  let drops = 0
  for (const c of comuni) {
    const f = itemsOf.has(c.code) ? agreed(itemsOf.get(c.code), by, WRONG_FLAG['it' + c.code]) : null
    if (f && dropped(f.file)) drops++
    else if (f) wanted.push({ geoid: 'it' + c.code, name: `${c.name}, ${provName.get(c.sigla)}`, kind: 'municipality', ...f, via: 'ISTAT code' })
  }
  process.stderr.write(`it: ${wanted.length + drops} of ${comuni.length} comuni with a flag on Wikidata (${drops} dropped before: italy_crop.py)\n`)
  return wanted
}

/** Cuts each comune's flag to its cloth, and drops the arms on white and
 *  every banner taller than it is wide, a gonfalone (italy_crop.py, by the
 *  boxes and drops kept in scripts/flagmap/it-crops.json), after flags.mjs's
 *  downloads: `manifest` (flags.json's entries) is changed in place; a flag
 *  cut says so in its credit. Returns the ids dropped, each with why. */
export function itCrop(manifest) {
  const work = path.join(CACHE, 'it-crop')
  fs.mkdirSync(work, { recursive: true })
  const todo = Object.entries(manifest).filter(([id, m]) => itOwns(id) && m.file.startsWith('flagmap/f/'))
    .map(([id, m]) => ({ id, file: m.file, gonfalone: GONFALONE.test(decodeURIComponent(m.commons)) }))
  fs.writeFileSync(path.join(work, 'in.json'), JSON.stringify(todo))
  python('italy_crop.py', path.join(work, 'in.json'), CROPS, path.join(work, 'out.json'))
  const out = JSON.parse(fs.readFileSync(path.join(work, 'out.json'), 'utf8'))
  // (An SVG italy_crop.py doesn't read: a banner taller than it's wide is dropped here, as there.)
  for (const [id, m] of Object.entries(manifest)) if (itOwns(id) && !out[id] && m.h > m.w) out[id] = { drop: 'a gonfalone: a banner taller than it is wide, not a flag' }
  const dropped = []
  for (const [id, c] of Object.entries(out)) {
    const m = manifest[id]
    if (c.drop) { dropped.push(`${id} ${m.name}: ${m.commons.replace(/^.*File:/, '')}: ${c.drop}`); delete manifest[id]; continue }
    if (c.whole) { manifest[id] = { ...m, w: c.w, h: c.h }; continue } // cut before, whole again
    manifest[id] = { ...m, file: c.file, w: c.w, h: c.h, author: m.author ? `${m.author} (cropped)` : 'cropped' }
  }
  return dropped
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Italy's comuni as Flag Map nodes by province sigla ("MI"), fitted to the
 *  provinces as a2/IT-*.json draw them, and the Aosta Valley's to its region
 *  as a1/it.json does (italy.py), so call this once those are written.
 *  `project`, `node`, `hosted`, `polysOf`: geo.mjs's.
 *  Returns { comuniOf: Map(sigla → nodes), files: the a2/IT-*.json file names }. */
export async function itLevels({ project, node, hosted, polysOf }) {
  const files = await itFiles()
  const { comuni } = await itAreas()
  const work = path.join(CACHE, 'italy')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const read = rel => { const t = JSON.parse(fs.readFileSync(path.join(GEO_DIR, rel), 'utf8')); return feature(t, t.objects.areas).features }
  const lonlat = (f, id) => ({ type: 'Feature', properties: { id }, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } })
  const a2 = fs.readdirSync(path.join(GEO_DIR, 'a2')).filter(f => /^IT-\d+\.json$/.test(f)).sort()
  const provinces = a2.flatMap(file => read(`a2/${file}`).map(f => lonlat(f, f.properties.id)))
  const aosta = read('a1/it.json').find(f => f.properties.id === IT_AOSTA.region)
  if (!aosta) throw new Error(`italy.mjs: no ${IT_AOSTA.region} in a1/it.json`)
  provinces.push(lonlat(aosta, `IT-${IT_AOSTA.province}`))
  if (provinces.length !== 110) throw new Error(`italy.mjs: ${provinces.length} provinces drawn, not 110`)
  fs.writeFileSync(path.join(work, 'provinces.geojson'), JSON.stringify({ type: 'FeatureCollection', features: provinces }))
  python('italy.py', files.com + '.shp', files.prov + '.shp', path.join(work, 'provinces.geojson'), work)
  const names = new Map(comuni.map(c => [c.code, c]))
  const comuniOf = new Map() // sigla → comune nodes
  for (const f of JSON.parse(fs.readFileSync(path.join(work, 'comuni.geojson'), 'utf8')).features) {
    const c = names.get(f.properties.code)
    if (!c || c.sigla !== f.properties.sigla) throw new Error(`italy.mjs: ${f.properties.code} isn't ISTAT's comune of ${f.properties.sigla}`)
    const g = project(f)
    g.properties = { id: 'it' + c.code, n: c.name }
    if (!comuniOf.has(c.sigla)) comuniOf.set(c.sigla, [])
    comuniOf.get(c.sigla).push(node(g, hosted(g.properties.id)))
  }
  for (const list of comuniOf.values()) list.sort((a, b) => a.id.localeCompare(b.id))
  const n = [...comuniOf.values()].reduce((a, l) => a + l.length, 0)
  if (n !== comuni.length) throw new Error(`italy.mjs: ${n} of ${comuni.length} comuni drawn`)
  return { comuniOf: new Map([...comuniOf].sort(([a], [b]) => a.localeCompare(b))), files: a2 }
}

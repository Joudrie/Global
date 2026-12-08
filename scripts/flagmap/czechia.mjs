// Flag Map: Czechia below its regions (kraje), its districts (okresy) and
// municipalities (obce). Shared by flags.mjs and geo.mjs.
//
//   a1/cz            the 14 kraje (Natural Earth's, "CZ-JC", as before)
//   cz/o/<XX>        one kraj's okresy, by the kraj's ISO letters ("cz/o/JC":
//                    the South Bohemian Region's), ids "cz" + the okres's
//                    four-digit RÚIAN code ("cz3301": okres České Budějovice);
//                    Prague's ("cz/o/PR") its 57 městské části, the city's
//                    self-governing districts, ids "cz" + their six-digit
//                    code ("cz500054": Praha 1)
//   cz/g/<KKKK>      one okres's obce ("cz/g/3301"), ids "cz" + the obec's
//                    six-digit code ("cz544256": České Budějovice)
// Prague is one okres and one obec, so its kraj opens to its městské části
// (as Vienna does to its Bezirke), each the last level. Okres Brno-město is
// one obec, Brno: it's shown as Brno, the last level (as a German kreisfreie
// Stadt is). (Obec and městská část codes are one code list, ZÚJ, so never
// meet; okres codes are four digits.)
//
// Boundaries: ČÚZK's RÚIAN, its state-wide shapefiles (services.cuzk.gov.cz:
// "Vybraná data RÚIAN poskytovaná pro stát ve formátu SHP", the edition of
// CZ_STAND, CC BY 4.0, credited "ČÚZK – RÚIAN"), in S-JTSK / Krovak East
// North (EPSG:5514), fitted to the kraje the map already draws (czechia.py).
// Only the layers needed are kept from the download: the okresy, obce, the
// voting districts (Prague's městské části are the union of theirs: the file
// has no layer of them) and the names of the obce with a delegated office
// (POU), which tell apart two obce of one name in one okres. The městské
// části's names are RÚIAN's too, from ČÚZK's RÚIAN map service.
//
// Flags (czWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the obec's code (Czech municipality ID, P7606), or a městská část's (Czech
// city district ID, P7577), when they agree, and only a current, not
// deprecated one, of a place not dissolved: a flag (vlajka) or banner
// (prapor), never the arms (a file named as arms is never taken:
// pickCzechFlag). Okres Brno-město takes Brno's, by its obec code. The other
// okresy have had no government since 2003, and no flags: their obce's flags
// show through them.
//
// FLAGMAP_ONLY=cz: flags.mjs and geo.mjs rebuild only Czechia's (its okres,
// obec and městská část flags; cz/, and a1/cz given each kraj's key to its
// okresy), downloading only ČÚZK's file and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { geoEqualEarthRaw } from 'd3-geo'
import { feature } from 'topojson-client'
import shapefile from 'shapefile'
import { CACHE, GEO_DIR, download, python } from './common.mjs'
import { buildIndex, qid, MAP_SCALE } from './match.mjs'
import { fitted, patchesOf } from './topo.mjs'

/** RÚIAN's edition: the state-wide shapefiles as ČÚZK published them on this date. */
export const CZ_STAND = '2026-12-07'
const SHP_URL = 'https://services.cuzk.gov.cz/shp/stat/epsg-5514/1.zip'
const DIR = path.join(CACHE, `cz_${CZ_STAND}`)
/** The layers kept from the download. */
const LAYERS = ['OKRESY_P', 'OBCE_P', 'VO_P', 'POU_P']
/** Prague's městské části (codes and names) from ČÚZK's RÚIAN map service. */
const MOMC_URL = 'https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer/8/query?where=obec%3D554782&outFields=kod,nazev&returnGeometry=false&orderByFields=kod&f=json'

/** The kraje by their NUTS 3 code, as the map names them (ISO 3166-2's letters, a1/cz.json). */
export const CZ_KRAJE = { CZ010: 'PR', CZ020: 'ST', CZ031: 'JC', CZ032: 'PL', CZ041: 'KA', CZ042: 'US', CZ051: 'LI', CZ052: 'KR', CZ053: 'PA', CZ063: 'VY', CZ064: 'JM', CZ071: 'OL', CZ072: 'ZL', CZ080: 'MO' }
/** Prague: its territory's code in RÚIAN's okresy (not an okres: "9999") and its obec's. */
export const PRAHA = { okres: '9999', obec: '554782' }

/** flags.json entries FLAGMAP_ONLY=cz replaces: Czechia's okresy ("cz3702"), obce and městské části ("cz582786"). */
export const czOwns = id => /^cz(\d{4}|\d{6})$/.test(id)

/** ČÚZK's shapefiles (base paths, without ".shp"), downloaded once and only
 *  the layers needed unzipped: { OKRESY_P, OBCE_P, VO_P, POU_P }; and
 *  momc.json, Prague's městské části ({ kod: name }). */
export async function czFiles() {
  const out = {}
  const zip = path.join(DIR, 'ruian-stat.zip')
  if (LAYERS.some(l => !fs.existsSync(path.join(DIR, l + '.shp')))) {
    await download(SHP_URL, zip, { tries: 4, timeout: 1_800_000 })
    const names = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
    for (const l of LAYERS) {
      const want = names.filter(n => new RegExp(`(^|/)${l}\\.(shp|shx|dbf|prj|cpg)$`, 'i').test(n))
      if (!want.some(n => /\.shp$/i.test(n))) throw new Error(`czechia.mjs: no ${l} in ČÚZK's file`)
      execFileSync('unzip', ['-o', '-q', '-j', zip, ...want, '-d', DIR])
    }
    fs.rmSync(zip) // the rest (buildings, addresses, parcels…) isn't needed
  }
  for (const l of LAYERS) out[l] = path.join(DIR, l)
  out.momc = path.join(DIR, 'momc.json')
  if (!fs.existsSync(out.momc)) {
    const tmp = path.join(DIR, 'momc-query.json')
    await download(MOMC_URL, tmp)
    const rows = JSON.parse(fs.readFileSync(tmp, 'utf8')).features.map(f => f.attributes)
    fs.writeFileSync(out.momc, JSON.stringify(Object.fromEntries(rows.map(r => [String(r.kod), String(r.nazev).trim()]))))
    fs.rmSync(tmp)
  }
  return out
}

/** A layer's records (no shapes), its names decoded as its .cpg says: windows-1250. */
async function records(base) {
  const cpg = fs.readFileSync(base + '.cpg', 'utf8').trim()
  const src = await shapefile.openDbf(base + '.dbf', { encoding: /^\d+$/.test(cpg) ? `windows-${cpg}` : cpg })
  const out = []
  for (;;) { const r = await src.read(); if (r.done) return out; out.push(r.value) }
}

const str = v => String(v ?? '').trim()

/** RÚIAN's okresy, obce and Prague's městské části (codes and names, no shapes):
 *  { okresy: [{ kod, name, kraj }], obce: [{ kod, name, okres, pou }], momc: [{ kod, name }] }
 *  (`pou`: the name of the obec with its delegated office). */
export async function czAreas() {
  const files = await czFiles()
  const pou = new Map((await records(files.POU_P)).map(p => [str(p.KOD), str(p.NAZEV)]))
  const okresy = (await records(files.OKRESY_P)).map(p => ({ kod: str(p.KOD), name: str(p.NAZEV), kraj: CZ_KRAJE[str(p.NUTS3_KOD)] }))
  const obce = (await records(files.OBCE_P)).map(p => ({ kod: str(p.KOD), name: str(p.NAZEV), okres: str(p.OKRES_KOD), pou: pou.get(str(p.POU_KOD)) }))
  const momc = Object.entries(JSON.parse(fs.readFileSync(files.momc, 'utf8'))).map(([kod, name]) => ({ kod, name }))
  return { okresy, obce, momc }
}

/** An okres's name as the map gives it: "Okres Benešov"; one that is one obec (Brno-město) by its city's name, `city`. */
export function czOkresName(name, city = null) {
  return city ?? `Okres ${name}`
}

/** An obec's name as the map gives it: RÚIAN's, and where another obec of
 *  its okres has it too, the obec with its delegated office (POU) after it:
 *  "Mezholezy (Kdyně)", "Mezholezy (Horšovský Týn)". */
export function czObecName(name, pou, shared = false) {
  return shared ? `${name} (${pou})` : name
}

/** Names by code: { okresy: Map(kod → name), krajOf: Map(okres kod → kraj),
 *  obce: Map(kod → name), okresOf: Map(obec kod → okres kod), momc: Map(kod →
 *  name), cities: Map(okres kod → its one obec's kod) }. (Prague is neither
 *  an okres nor an obec here: its městské části are.) */
export async function czNames() {
  const { okresy, obce, momc } = await czAreas()
  const per = new Map()
  for (const o of obce) per.set(o.okres, [...(per.get(o.okres) ?? []), o])
  const cities = new Map([...per].filter(([k, l]) => l.length === 1 && k !== PRAHA.okres).map(([k, l]) => [k, l[0].kod]))
  const name = new Map()
  for (const [k, l] of per) {
    const count = new Map()
    for (const o of l) count.set(o.name, (count.get(o.name) ?? 0) + 1)
    for (const o of l) name.set(o.kod, czObecName(o.name, o.pou, count.get(o.name) > 1))
    if (new Set(l.map(o => name.get(o.kod))).size !== l.length) throw new Error(`czechia.mjs: two obce of okres ${k} named alike`)
  }
  if (momc.length !== 57) throw new Error(`czechia.mjs: ${momc.length} městské části of Prague, not 57`)
  return {
    okresy: new Map(okresy.filter(o => o.kod !== PRAHA.okres).map(o => [o.kod, czOkresName(o.name, cities.has(o.kod) ? name.get(cities.get(o.kod)) : null)])),
    krajOf: new Map(okresy.map(o => [o.kod, o.kraj])),
    obce: new Map(obce.filter(o => o.okres !== PRAHA.okres).map(o => [o.kod, name.get(o.kod)])),
    okresOf: new Map(obce.map(o => [o.kod, o.okres])),
    momc: new Map(momc.map(m => [m.kod, m.name])),
    cities,
  }
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
const codeQuery = prop => `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:${prop} ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** An obec's or městská část's code as Wikidata may write it ("554 782") → its six digits, or ''. */
export const czKey = s => { const d = String(s ?? '').replace(/\D/g, ''); return d.length === 6 ? d : '' }

/** A Czech flag, not a coat of arms in its place: a file named as arms
 *  ("znak", "CoA"), seal or logo is never taken unless it also says it's a
 *  flag ("vlajka", "prapor", "flag"). */
const CZECH_NOT_FLAG = /\bznak|\bcoa\b|coat[ _]of[ _]arms|\barms\b|\blogo|emblem|\bseal\b|pečeť|pecet|\berb\b/i
const CZECH_FLAG_WORD = /flag|vlajk|prapor|banner/i
/** A Czech place's one flag: never a file named as arms (unless it says it's
 *  a flag too); Wikidata's preferred one first; else the first by name. */
export function pickCzechFlag(item) {
  const files = [...item.flags.keys()].filter(f => !CZECH_NOT_FLAG.test(f) || CZECH_FLAG_WORD.test(f))
  return files.sort((a, b) => (item.flags.get(a) ? 0 : 1) - (item.flags.get(b) ? 0 : 1) || a.localeCompare(b))[0] ?? null
}

/** The one flag a code's items agree on, or null. `by`: buildIndex's, of 'wd' rows. */
function agreed(items, by) {
  const picks = new Map()
  for (const q of [...items].sort()) {
    const it = [...(by.wd.get(q) ?? [])][0]
    const f = it ? pickCzechFlag(it) : null
    if (f && !picks.has(f)) picks.set(f, q)
  }
  return picks.size === 1 ? { item: [...picks.values()][0], file: [...picks.keys()][0] } : null
}

/** Czechia's okres, obec and městská část flags for flags.mjs:
 *  [{ geoid, name, kind, item, file, via }]. `sparql`: flags.mjs's (cached) Wikidata query. */
export async function czWanted({ sparql }) {
  const names = await czNames()
  const wanted = []
  for (const [prop, via] of [['P7606', 'Czech municipality ID'], ['P7577', 'Czech city district ID']]) {
    const rows = (await sparql(codeQuery(prop))).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: czKey(x.id.value) }))
    const by = buildIndex(rows)
    const itemsOf = new Map() // code → its items
    for (const r of rows) {
      if (!r.code) continue
      if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
      itemsOf.get(r.code).add(r.item)
    }
    const want = (geoid, name, kind, code) => {
      const f = itemsOf.has(code) ? agreed(itemsOf.get(code), by) : null
      if (f) wanted.push({ geoid, name, kind, ...f, via })
    }
    if (prop === 'P7606') {
      // Okres Brno-město by Brno's code; Brno itself is never shown (its okres is).
      for (const [okres, obec] of names.cities) want('cz' + okres, names.okresy.get(okres), 'district', obec)
      for (const [kod, name] of names.obce) if (!names.cities.has(names.okresOf.get(kod))) want('cz' + kod, name, 'municipality', kod)
    } else {
      for (const [kod, name] of names.momc) want('cz' + kod, name, 'municipality', kod)
    }
  }
  process.stderr.write(`cz: ${wanted.length} of ${names.okresy.size} okresy, ${names.obce.size} obce and ${names.momc.size} městské části with a flag on Wikidata\n`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** A kraj's level below: "CZ-JC" → "cz/o/JC". */
export const czKrajKey = iso => `cz/o/${iso.slice(3)}`

/** A kraj's file: its okresy, and through them (they have no flags) as many
 *  of their obce's flags as its size budget holds, the biggest obce first
 *  (a kraj has up to 1,144 obce, most with a flag: all of them would be
 *  megabytes). Drawn from czechia.py's coarse shapes. `budget`, `detail`: the
 *  level's, as geo.mjs's writeLevel fits it; `flagOf`: its. */
function fitKraj(okresy, budget, detail, flagOf) {
  const size = n => {
    const keep = new Set(flagged.slice(0, n).map(k => k.id))
    const list = okresy.map(o => ({ ...o, kids: o.all.filter(k => keep.has(k.id)) }))
    return [JSON.stringify(fitted(budget, list.map(o => o.feature), detail, patchesOf(list), flagOf)).length, list]
  }
  const area = n => polysArea(n.feature.geometry)
  const flagged = okresy.flatMap(o => o.all.filter(k => k.flag)).sort((a, b) => area(b) - area(a) || a.id.localeCompare(b.id))
  let [bytes, best] = size(flagged.length)
  if (bytes <= budget * 1024) return best
  // The most that fit, by halving.
  let lo = 0, hi = flagged.length
  best = size(0)[1]
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    const [b, list] = size(mid)
    if (b <= budget * 1024) { lo = mid; best = list } else hi = mid
  }
  return best
}
/** A projected (Multi)Polygon's area, its holes left in. */
function polysArea(g) {
  const ring = r => { let a = 0; for (let i = 0; i + 1 < r.length; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a / 2) }
  return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).reduce((a, p) => a + ring(p[0]), 0)
}

/** Czechia's okresy (by kraj: "JC"; Prague's městské části as "PR") and obce
 *  (by okres: "3301") as Flag Map nodes, fitted to the kraje as a1/cz.json
 *  draws them (czechia.py), so call this once a1/cz.json is written.
 *  `project`, `node`, `hosted`: geo.mjs's; `budget`, `detail`: the okresy's
 *  level's (fitKraj). An okres that is one obec (Brno) and a městská část
 *  are the last level.
 *  Returns { okresyOf: Map(kraj → nodes), obceOf: Map(okres kod → nodes) }. */
export async function czLevels({ project, node, hosted, budget = 240, detail = 0.7 }) {
  const files = await czFiles()
  const names = await czNames()
  const work = path.join(CACHE, 'czechia')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/cz.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
  const kraje = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (kraje.length !== 14) throw new Error(`czechia.mjs: ${kraje.length} kraje in a1/cz.json, not 14`)
  fs.writeFileSync(path.join(work, 'kraje.geojson'), JSON.stringify({ type: 'FeatureCollection', features: kraje }))
  const krajOf = Object.fromEntries([...names.krajOf].map(([k, v]) => [k, v]))
  fs.writeFileSync(path.join(work, 'okres-kraj.json'), JSON.stringify(krajOf))
  python('czechia.py', files.OKRESY_P + '.shp', files.OBCE_P + '.shp', files.VO_P + '.shp', path.join(work, 'okres-kraj.json'), path.join(work, 'kraje.geojson'), work)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const obceOf = new Map() // okres kod → obec nodes
  for (const f of read('obce')) {
    const { kod, okres } = f.properties
    if (names.cities.has(okres) || okres === PRAHA.okres) continue
    const g = project(f)
    g.properties = { id: 'cz' + kod, n: names.obce.get(kod) }
    if (!obceOf.has(okres)) obceOf.set(okres, [])
    obceOf.get(okres).push(node(g, hosted(g.properties.id)))
  }
  // A kraj's file draws its okresy, and their obce showing through, coarse (czechia.py).
  const coarseOf = new Map() // okres kod → its obce, coarse
  for (const f of read('obce-coarse')) {
    const { kod, okres } = f.properties
    if (names.cities.has(okres)) continue
    const g = project(f)
    g.properties = { id: 'cz' + kod, n: names.obce.get(kod) }
    if (!coarseOf.has(okres)) coarseOf.set(okres, [])
    coarseOf.get(okres).push(node(g, hosted(g.properties.id)))
  }
  const okresyOf = new Map() // kraj → okres nodes (Prague's: its městské části)
  const add = (kraj, n) => { if (!okresyOf.has(kraj)) okresyOf.set(kraj, []); okresyOf.get(kraj).push(n) }
  for (const f of read('okresy-coarse')) {
    const { kod } = f.properties
    const kids = obceOf.get(kod) ?? []
    const g = project(f)
    g.properties = { id: 'cz' + kod, n: names.okresy.get(kod), ...(kids.length > 1 ? { k: `cz/g/${kod}` } : {}) }
    add(names.krajOf.get(kod), { ...node(g, hosted(g.properties.id)), all: kids.length > 1 ? coarseOf.get(kod) ?? [] : [] })
  }
  for (const [kraj, list] of okresyOf) okresyOf.set(kraj, fitKraj(list, budget, detail, p => hosted(p.id)).map(({ all, ...n }) => n))
  for (const f of read('momc')) {
    const g = project(f)
    g.properties = { id: 'cz' + f.properties.kod, n: names.momc.get(f.properties.kod) }
    add('PR', node(g, hosted(g.properties.id)))
  }
  const byId = (a, b) => a.id.localeCompare(b.id)
  for (const list of [...okresyOf.values(), ...obceOf.values()]) list.sort(byId)
  const nd = [...okresyOf.values()].reduce((a, l) => a + l.length, 0), nm = [...obceOf.values()].reduce((a, l) => a + l.length, 0)
  if (nd !== names.okresy.size + names.momc.size) throw new Error(`czechia.mjs: ${nd} of ${names.okresy.size} okresy and ${names.momc.size} městské části drawn`)
  if (nm !== names.obce.size - names.cities.size) throw new Error(`czechia.mjs: ${nm} obce drawn`)
  return { okresyOf, obceOf: new Map([...obceOf].filter(([, list]) => list.length > 1)) }
}

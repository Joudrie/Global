// Flag Map: Poland below its voivodeships, its 380 powiaty (counties, the 66
// cities with powiat rights among them) and its 2,477 gminy (communes).
// Shared by flags.mjs and geo.mjs; poland.py fits the shapes.
//
//   a1/pl            the 16 voivodeships (Natural Earth's, as before)
//   pl/p/<WW>        one voivodeship's powiaty, by its two-digit TERYT code
//                    ("pl/p/12": Lesser Poland's); ids "pl" + the powiat's
//                    four-digit TERYT code ("pl1206": powiat krakowski,
//                    "pl1261": Kraków)
//   pl/g/<WWPP>      one powiat's gminy ("pl/g/1206"); ids "pl" + the gmina's
//                    seven-digit TERYT code ("pl1206022": Liszki), its last
//                    digit the kind: 1 urban, 2 rural, 3 urban-rural
// A city with powiat rights (miasto na prawach powiatu: Kraków, Warsaw) is
// its own only gmina, so it's the last level, as Germany's kreisfreie Städte.
//
// Boundaries: GUGiK's Państwowy Rejestr Granic (PRG: the State Register of
// Borders, open data, free to reuse with its source named), its newest
// edition, opendata.geoportal.gov.pl/prg/granice/00_jednostki_administracyjne.zip.
// The zip is 377 MB, most of it cadastral units: only its powiaty
// (A02_Granice_powiatow) and gminy (A03_Granice_gmin) are fetched, by HTTP
// range requests (prgFiles), in Poland's own CS92 (EPSG:2180), which poland.py
// brings back to longitude and latitude and fits to the voivodeships the map
// already draws.
//
// Flags (plWanted, for flags.mjs): the flag (P41) of the Wikidata items with
// the place's TERYT code (P1653), where they agree, only a current one, of a
// place not dissolved; never a coat of arms (a file named as one: "herb",
// "coat of arms"), nor a logo. A city with powiat rights takes its powiat's
// item's flag, else its city's (its gmina code, "1261011").
//
// FLAGMAP_ONLY=pl: flags.mjs and geo.mjs rebuild only Poland's (its powiat and
// gmina flags; a1/pl's keys, pl/p/, pl/g/), downloading only PRG's two layers
// and Wikidata's and Commons' records.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { CACHE, fetchRetry, readShapefile, python } from './common.mjs'
import { buildIndex, matchWikidata, qid } from './match.mjs'

const DIR = path.join(CACHE, 'pl')
export const PRG_ZIP = 'https://opendata.geoportal.gov.pl/prg/granice/00_jednostki_administracyjne.zip'
/** The year of the PRG edition the map is built from (the place card credits it:
 *  "GUGiK – Państwowy Rejestr Granic (PRG) 2026"). This one: 3 December 2026. */
export const PRG_YEAR = 2026
/** flags.json's ids for Poland below its voivodeships: "pl" + a TERYT code of four (powiat) or seven (gmina) digits. */
export const PL_ID = /^pl(\d{4}|\d{7})$/
/** flags.json entries FLAGMAP_ONLY=pl replaces: Poland's powiaty and gminy. */
export const plOwns = id => PL_ID.test(id)

/** The voivodeships by TERYT code → ISO 3166-2 suffix ("12" → "MA": PL-MA, as a1/pl names them). */
export const PL_VOIVODESHIPS = {
  '02': 'DS', '04': 'KP', '06': 'LU', '08': 'LB', '10': 'LD', '12': 'MA', '14': 'MZ', '16': 'OP',
  '18': 'PK', '20': 'PD', '22': 'PM', '24': 'SL', '26': 'SK', '28': 'WN', '30': 'WP', '32': 'ZP',
}
const TERYT_OF = Object.fromEntries(Object.entries(PL_VOIVODESHIPS).map(([t, iso]) => [iso, t]))
/** A voivodeship's level below: "PL-MA" → "pl/p/12". */
export const plVoivodeshipKey = iso => (TERYT_OF[iso.slice(3)] ? `pl/p/${TERYT_OF[iso.slice(3)]}` : undefined)

// ── PRG: two layers out of the zip, by range requests ───────────────────────
/** Bytes `from`…`to` (inclusive) of the zip. */
async function range(from, to) {
  const res = await fetchRetry(PRG_ZIP, { headers: { Range: `bytes=${from}-${to}` }, tries: 6, timeout: 900_000 })
  if (res.status !== 206) throw new Error(`PRG: no range request (${res.status})`)
  return Buffer.from(await res.arrayBuffer())
}

/** The zip's entries (name → { offset, csize, size, method }), from its central directory. */
async function zipEntries() {
  const head = await fetchRetry(PRG_ZIP, { method: 'HEAD', tries: 6 })
  const size = Number(head.headers.get('content-length'))
  const tail = await range(Math.max(0, size - 65_536), size - 1)
  const eocd = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  if (eocd < 0) throw new Error('PRG: no end of central directory')
  let n = tail.readUInt16LE(eocd + 10), cdSize = tail.readUInt32LE(eocd + 12), cdOff = tail.readUInt32LE(eocd + 16)
  if (cdOff === 0xffffffff || n === 0xffff) { // ZIP64
    const loc = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x06, 0x07]))
    const z64 = await range(Number(tail.readBigUInt64LE(loc + 8)), Number(tail.readBigUInt64LE(loc + 8)) + 55)
    n = Number(z64.readBigUInt64LE(32)); cdSize = Number(z64.readBigUInt64LE(40)); cdOff = Number(z64.readBigUInt64LE(48))
  }
  const cd = await range(cdOff, cdOff + cdSize - 1)
  const out = new Map()
  for (let p = 0, i = 0; i < n; i++) {
    if (cd.readUInt32LE(p) !== 0x02014b50) throw new Error('PRG: bad central directory')
    const method = cd.readUInt16LE(p + 10)
    let csize = cd.readUInt32LE(p + 20), usize = cd.readUInt32LE(p + 24), offset = cd.readUInt32LE(p + 42)
    const nl = cd.readUInt16LE(p + 28), xl = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32)
    const name = cd.toString('utf8', p + 46, p + 46 + nl)
    // (ZIP64 sizes and offset in the extra field, in this order, for those set to 0xffffffff.)
    for (let x = p + 46 + nl; x < p + 46 + nl + xl;) {
      const id = cd.readUInt16LE(x), len = cd.readUInt16LE(x + 2)
      if (id === 1) {
        let q = x + 4
        if (usize === 0xffffffff) { usize = Number(cd.readBigUInt64LE(q)); q += 8 }
        if (csize === 0xffffffff) { csize = Number(cd.readBigUInt64LE(q)); q += 8 }
        if (offset === 0xffffffff) offset = Number(cd.readBigUInt64LE(q))
      }
      x += 4 + len
    }
    out.set(name, { offset, csize, size: usize, method })
    p += 46 + nl + xl + cl
  }
  return { entries: out, modified: head.headers.get('last-modified') }
}

/** PRG's powiaty and gminy shapefiles, fetched once into the cache: the path
 *  of each without extension ({ powiaty, gminy }) and the edition's date. */
export async function prgFiles() {
  const layers = { powiaty: 'A02_Granice_powiatow', gminy: 'A03_Granice_gmin' }
  const stamp = path.join(DIR, 'edition.txt')
  const base = name => path.join(DIR, name)
  if (!fs.existsSync(stamp)) {
    fs.mkdirSync(DIR, { recursive: true })
    const { entries, modified } = await zipEntries()
    for (const layer of Object.values(layers)) {
      for (const ext of ['shp', 'shx', 'dbf', 'prj', 'cpg']) {
        const e = entries.get(`${layer}.${ext}`)
        if (!e) throw new Error(`PRG: no ${layer}.${ext} in the zip`)
        process.stderr.write(`PRG ${layer}.${ext} (${(e.csize / 1e6).toFixed(1)} MB)\n`)
        // The local header (30 bytes, then its name and extra field), then the data.
        const lh = await range(e.offset, e.offset + 29)
        const start = e.offset + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28)
        const raw = e.csize ? await range(start, start + e.csize - 1) : Buffer.alloc(0)
        const data = e.method === 0 ? raw : e.method === 8 ? zlib.inflateRawSync(raw) : null
        if (!data || data.length !== e.size) throw new Error(`PRG: ${layer}.${ext} did not unpack`)
        fs.writeFileSync(base(`${layer}.${ext}`), data)
      }
    }
    fs.writeFileSync(stamp, new Date(modified).toISOString().slice(0, 10) + '\n')
  }
  const edition = fs.readFileSync(stamp, 'utf8').trim()
  if (!edition.startsWith(`${PRG_YEAR}-`)) throw new Error(`PRG is the edition of ${edition}, not ${PRG_YEAR}'s: update PRG_YEAR (and the credit)`)
  return { powiaty: base(layers.powiaty), gminy: base(layers.gminy), edition }
}

/** PRG's records (no shapes): { teryt, name, kind } per powiat and gmina.
 *  JPT_KOD_JE: the TERYT code (powiat four digits, gmina seven); JPT_NAZWA_:
 *  the name ("powiat krakowski", "Kraków"). */
export async function plUnits() {
  const { powiaty, gminy } = await prgFiles()
  const rows = async base => (await readShapefile(base, false)).map(f => f.properties)
  const pow = (await rows(powiaty)).map(p => ({ teryt: String(p.JPT_KOD_JE).trim(), name: String(p.JPT_NAZWA_).trim() }))
  const gmi = (await rows(gminy)).map(p => ({ teryt: String(p.JPT_KOD_JE).trim(), name: String(p.JPT_NAZWA_).trim() }))
  return { powiaty: pow, gminy: gmi }
}

// ── names ───────────────────────────────────────────────────────────────────
/** Whether a powiat (its four-digit TERYT code) is a city with powiat rights: its third digit 6 or 7 ("1261", "2479"). */
export const plCity = teryt => /^\d\d[67]\d$/.test(teryt)

/** A powiat's name as it's officially called: a city with powiat rights by its
 *  own name ("Kraków", "Warszawa"); a land powiat as "Powiat krakowski" (PRG:
 *  "powiat krakowski", "powiat Kraków"). */
export function powiatName(teryt, prgName) {
  const n = prgName.replace(/^powiat\s+/i, '').trim()
  return plCity(teryt) ? n : `Powiat ${n}`
}

/** The gminy of one powiat ({ teryt, name }) → Map(teryt → name): PRG's
 *  names, told apart where two share one: a town and the rural gmina around it
 *  named for it ("Augustów", "Augustów (gmina wiejska)"), else by TERYT code. */
export function gminaNames(list) {
  const KIND = { 2: 'gmina wiejska', 3: 'gmina miejsko-wiejska' }
  const count = names => { const c = new Map(); for (const n of names) c.set(n, (c.get(n) ?? 0) + 1); return c }
  const first = count(list.map(g => g.name))
  const named = list.map(g => ({ ...g, n: first.get(g.name) > 1 && KIND[g.teryt.slice(-1)] ? `${g.name} (${KIND[g.teryt.slice(-1)]})` : g.name }))
  const second = count(named.map(g => g.n))
  return new Map(named.map(g => [g.teryt, second.get(g.n) > 1 ? `${g.n} (${g.teryt})` : g.n]))
}

// ── flags (flags.mjs) ───────────────────────────────────────────────────────
/** A file named as a coat of arms, a logo or a seal ("herb", "godło",
 *  "pieczęć"), not a flag, unless it says it's a flag too ("POL powiat
 *  kluczborski flag bez herbu.svg": the flag without the arms). */
const PL_NOT_FLAG = /herb|godło|godlo|coat[ _]of[ _]arms|\bcoa\b|\blogo|piecz[eę][cć]|\bseal\b|emblem|wappen/i
const PL_FLAG_WORD = /flag|banner|baner|chor[aą]giew/i
const terytQuery = `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:P1653 ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`

/** Poland's powiat and gmina flags for flags.mjs: [{ geoid, name, kind, item, file, via }].
 *  A powiat (kind 'district') by its TERYT code; a city with powiat rights,
 *  failing that, by its city's (its one gmina's: "1261011"). A gmina (kind
 *  'municipality') by its own code; an urban-rural one (its code ending 3),
 *  failing that, by its town's (the same code ending 4: the town has no
 *  council of its own, so the flag Wikidata gives it is the gmina's). A city
 *  with powiat rights is its own only gmina: never listed twice.
 *  `sparql`: flags.mjs's (cached) Wikidata query. (flags.mjs drops match.mjs → WRONG_FLAG's.) */
export async function plWanted({ sparql }) {
  const { powiaty, gminy } = await plUnits()
  const rows = (await sparql(terytQuery)).map(x => ({ kind: 'wd', item: qid(x.item.value), id: qid(x.item.value), flag: x.flag.value, rank: x.rank.value, code: x.id.value.trim() }))
  const usable = r => { const f = decodeURIComponent(r.flag.replace(/^.*\//, '')); return !PL_NOT_FLAG.test(f) || PL_FLAG_WORD.test(f) }
  const by = buildIndex(rows.filter(usable))
  const itemsOf = new Map() // TERYT code → its items
  for (const r of rows) {
    if (!/^(\d{4}|\d{7})$/.test(r.code)) continue
    if (!itemsOf.has(r.code)) itemsOf.set(r.code, new Set())
    itemsOf.get(r.code).add(r.item)
  }
  /** The one flag the items with this code agree on, or null. */
  const agreed = code => {
    const ms = [...(itemsOf.get(code) ?? [])].sort().map(q => matchWikidata(q, by)).filter(Boolean)
    return ms.length && ms.every(m => m.file === ms[0].file) ? ms[0] : null
  }
  const voiv = new Map(Object.entries(PL_VOIVODESHIPS))
  const powiatOf = new Map(powiaty.map(p => [p.teryt, powiatName(p.teryt, p.name)]))
  const wanted = []
  for (const p of powiaty) {
    const own = agreed(p.teryt), city = !own && plCity(p.teryt) ? agreed(p.teryt + '011') : null
    const m = own ?? city
    if (m) wanted.push({ geoid: 'pl' + p.teryt, name: `${powiatOf.get(p.teryt)}, PL-${voiv.get(p.teryt.slice(0, 2))}`, kind: 'district', ...m, via: own ? 'TERYT' : 'TERYT (the city)' })
  }
  const byPowiat = new Map()
  for (const g of gminy) {
    if (plCity(g.teryt.slice(0, 4))) continue
    if (!byPowiat.has(g.teryt.slice(0, 4))) byPowiat.set(g.teryt.slice(0, 4), [])
    byPowiat.get(g.teryt.slice(0, 4)).push(g)
  }
  for (const [p, list] of byPowiat) {
    const names = gminaNames(list)
    for (const g of list) {
      const own = agreed(g.teryt), town = !own && g.teryt.endsWith('3') ? agreed(g.teryt.slice(0, 6) + '4') : null
      const m = own ?? town
      if (m) wanted.push({ geoid: 'pl' + g.teryt, name: `${names.get(g.teryt)}, ${powiatOf.get(p)}`, kind: 'municipality', ...m, via: own ? 'TERYT' : 'TERYT (the town)' })
    }
  }
  process.stderr.write(`pl: ${wanted.filter(w => w.kind === 'district').length} of ${powiaty.length} powiaty and ${wanted.filter(w => w.kind === 'municipality').length} of ${[...byPowiat.values()].flat().length} gminy with a flag on Wikidata\n`)
  return wanted
}

// ── geometry (geo.mjs) ──────────────────────────────────────────────────────
/** Poland's powiaty (by voivodeship TERYT code, "12") and gminy (by powiat,
 *  "1206") as Flag Map nodes, fitted to the voivodeships as `a1` (a1/pl.json's
 *  topology, in map units) draws them (poland.py). `back`: map units →
 *  longitude and latitude; `project`, `node`, `hosted`, `feature`, `polysOf`: geo.mjs's.
 *  Returns { powiatyOf, gminyOf } (Maps of node lists; a city with powiat
 *  rights has no gminy: it is the last level). */
export async function plLevels({ a1, back, feature, polysOf, project, node, hosted }) {
  const work = path.join(DIR, 'work')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const voivs = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  if (voivs.length !== 16) throw new Error(`poland.mjs: ${voivs.length} voivodeships, not 16`)
  fs.writeFileSync(path.join(work, 'voivodeships.geojson'), JSON.stringify({ type: 'FeatureCollection', features: voivs }))
  const { gminy: gminyFile } = await prgFiles()
  python('poland.py', gminyFile + '.shp', path.join(work, 'voivodeships.geojson'), work)
  const { powiaty } = await plUnits()
  const prgName = new Map(powiaty.map(p => [p.teryt, p.name]))
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const byPowiat = new Map() // powiat → its gminy's features
  for (const f of read('gminy')) {
    const p = f.properties.teryt.slice(0, 4)
    if (!byPowiat.has(p)) byPowiat.set(p, [])
    byPowiat.get(p).push(f)
  }
  const gminyOf = new Map()
  for (const [p, list] of byPowiat) {
    if (plCity(p)) continue
    const names = gminaNames(list.map(f => ({ teryt: f.properties.teryt, name: f.properties.name })))
    gminyOf.set(p, list.map(f => {
      const g = project(f)
      g.properties = { id: 'pl' + f.properties.teryt, n: names.get(f.properties.teryt) }
      return node(g, hosted(g.properties.id))
    }).sort((a, b) => a.id.localeCompare(b.id)))
  }
  const powiatyOf = new Map()
  for (const f of read('powiaty')) {
    const t = f.properties.teryt
    const kids = gminyOf.get(t) ?? []
    const g = project(f)
    g.properties = { id: 'pl' + t, n: powiatName(t, prgName.get(t)), ...(kids.length > 1 ? { k: `pl/g/${t}` } : {}) }
    if (!powiatyOf.has(t.slice(0, 2))) powiatyOf.set(t.slice(0, 2), [])
    powiatyOf.get(t.slice(0, 2)).push(node(g, hosted(g.properties.id), kids.length > 1 ? kids : []))
  }
  for (const list of powiatyOf.values()) list.sort((a, b) => a.id.localeCompare(b.id))
  const n = [...powiatyOf.values()].reduce((a, l) => a + l.length, 0)
  if (n !== powiaty.length) throw new Error(`poland.mjs: ${n} of ${powiaty.length} powiaty drawn`)
  return { powiatyOf, gminyOf: new Map([...gminyOf].filter(([, l]) => l.length > 1)) }
}

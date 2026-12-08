// Flag Map: county, town, Canadian municipal, first-level division, region,
// German district and Brazilian, Dutch, Swiss, Japanese, German and Mexican municipal flags from Wikidata, hosted
// from Wikimedia Commons, and the records of the national flags the map uses.
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/flags.mjs
//   (behind a proxy: NODE_USE_ENV_PROXY=1)
//
// 1. Asks Wikidata (query.wikidata.org) for every item with a current flag
//    image (P41) and a FIPS code (P882), GNIS id (P590), FIPS 55 code (P774),
//    Statistics Canada Geographic code (P3012), IBGE municipality code
//    (P1585), ISO 3166-2 code (P300), CBS municipality code (P382), Swiss
//    municipality code (P771), Japanese dantai code (P429), German municipality
//    key (Amtlicher Gemeindeschlüssel, P439), German district key (P440), INEGI
//    municipality ID (P3801), INEGI locality ID (P1976), Spanish INE
//    municipality code (P772: spain.mjs) or INSEE municipality code (P374),
//    and for the
//    flags of the Natural Earth first-level divisions of the map's countries
//    (their `wikidataid`). Also the English names of Japan's municipalities
//    (by P429), written to scripts/flagmap/names-jp.json for geo.mjs.
// 2. Matches the Census counties (all states), county subdivisions (in the
//    counties where they're working towns and townships: common.mjs →
//    usTownCounties) and incorporated places (cities, towns, villages and
//    boroughs, every state; never census-designated places), Statistics Canada's census divisions and
//    subdivisions (common.mjs → statcanFeatures), the other countries'
//    first-level divisions (world.mjs; in Africa, Asia and Oceania, failing
//    Natural Earth's item, by ISO 3166-2 code) and the regions dissolved from
//    them (by ISO 3166-2 code), and Brazil's (IBGE), the Netherlands' (CBS),
//    Switzerland's (swisstopo, by BFS number) and Japan's (MLIT, by local
//    government code) municipalities, and Germany's districts and
//    municipalities (BKG's VG250, by Kreisschlüssel and Gemeindeschlüssel: a
//    flag or hanging banner, never the arms; the flag before a banner of it:
//    match.mjs → pickGermanFlag), Mexico's municipalities (INEGI's, by CVEGEO)
//    and France's communes (IGN's ADMIN EXPRESS COG CARTO, by INSEE code: a
//    flag, never the arms: match.mjs → pickFrenchFlag) to them by those ids
//    only (match.mjs).
//    A Canadian division or subdivision Wikidata has no flag for takes the one
//    its own item's (by P3012) English or French Wikipedia article shows in
//    its infobox (where the two differ, the one that's free, if only one is),
//    else, for a subdivision, the file in Commons' categories of municipal
//    flags that names it alone (canada.mjs, match.mjs → canadaWanted). An
//    African or Oceanian division Wikidata has no flag for takes the one the
//    app's own lists give it, by its code there (src/data/challenges.ts).
//    The countries and territories themselves take the app's national flags
//    (world.mjs → UNITS).
// 3. Reads each file's licence and author from its Commons page, skips
//    anything that isn't public domain or Creative Commons, and downloads the
//    rest into public/flagmap/f/ (a very big file as a PNG thumbnail; the
//    divisions and municipalities as Commons' standard thumbnails, which it
//    serves freely, and which keep the site small),
//    then re-encodes every PNG, JPEG and GIF as WebP at the same size
//    (webp.py, with the Pillow pinned in requirements.txt: a quarter of the
//    bytes, for GitHub Pages' 1 GB cap). SVGs stay SVGs.
//    The pages of the app's own province and national flags are read too, so
//    commons.json has their licences for geo.mjs's credits.
// 4. Writes scripts/flagmap/flags.json: per Census GEOID, "ca" + Statistics
//    Canada code, country code ("mx"), division or region id ("MX-JAL",
//    "IT-25"), "br" + IBGE code, "nl" + CBS code, "ch" + BFS number, "jp" +
//    local government code, "de" + Kreisschlüssel or Gemeindeschlüssel or "mx" +
//    INEGI's CVEGEO, the
//    hosted file, its size, the Commons page, licence and author, and the
//    Wikidata item.
// Then run scripts/flagmap/geo.mjs, which reads it.
//
// FLAGMAP_ONLY=us: only the United States' counties, towns and cities are
// matched and fetched again (Wikidata's GNIS, FIPS and FIPS 55 codes, the
// Census files); every other entry in flags.json is kept as it is, so none of
// the other countries' sources is downloaded (then geo.mjs with FLAGMAP_ONLY=us).
// FLAGMAP_ONLY=gb: likewise the United Kingdom's counties and districts (uk.mjs).
// FLAGMAP_ONLY=de likewise for Germany's districts and municipalities
// (Wikidata's Kreisschlüssel and Gemeindeschlüssel, BKG's VG250).
// FLAGMAP_ONLY=mx likewise for Mexico's municipalities (Wikidata's INEGI
// municipality and locality IDs, INEGI's Marco Geoestadístico).
// FLAGMAP_ONLY=es likewise for Spain's municipalities (spain.mjs: Wikidata's
// INE municipality codes, P772, and the IGN's municipalities).
// FLAGMAP_ONLY=fr likewise for France's communes (Wikidata's INSEE codes,
// IGN's ADMIN EXPRESS COG CARTO).
// FLAGMAP_ONLY=at likewise for Austria's districts and municipalities
// (austria.mjs: Wikidata's Gemeindekennziffer, P964, and Statistik Austria's).
// FLAGMAP_ONLY=pl likewise for Poland's powiaty and gminy (poland.mjs:
// Wikidata's TERYT codes, P1653, and GUGiK's PRG).
// FLAGMAP_ONLY=co likewise for Colombia's municipalities (colombia.mjs:
// Wikidata's DANE codes, P7325, and DANE's DIVIPOLA).
// FLAGMAP_ONLY=pt likewise for Portugal's municipalities and parishes and its
// two autonomous regions (portugal.mjs: Wikidata's INE codes, P6324, and DGT's CAOP).
// FLAGMAP_ONLY=ar likewise for Argentina's departments, partidos and comunas
// (argentina.mjs: Wikidata's items by province and name, and IGN's departments).
// FLAGMAP_ONLY=it likewise for Italy's comuni (italy.mjs: Wikidata's ISTAT
// codes, P635, and ISTAT's boundaries).
//
// Safe to re-run, and meant to be: Wikimedia has throttled shared cloud
// addresses (429 with Retry-After up to 10 minutes). Each run keeps what earlier ones
// got (files in public/flagmap/f/, flags the app already hosts under /cf/ and
// /flags/, the file pages' licences in scripts/flagmap/commons.json, answers
// in the gitignored .cache/), pauses through throttles (two minutes at a time,
// up to eight times: pause()), then stops downloading and writes flags.json
// with what it has; the next run picks up the rest.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import shapefile from 'shapefile'
import { ROOT, MANIFEST, FLAG_DIR, STATE_FIPS, NE, usTownCounties, fetchRetry, cached, cachedJson, censusFile, statcanFeatures, naturalEarth, ibgeMunicipalities, cbsLayer, swissTerritories, japanFiles, vg250Dir, mgMunicipalities, aeCommunes, CACHE, readShapefile, imageSize, sleep, python } from './common.mjs'
import { canonName } from '../flags/cf/common.mjs'
import { buildIndex, matchCounty, matchTown, matchPlace, placeName, canadaWanted, indexWikipedia, resolveAlts, matchStatcanNames, matchWikidata, matchIbge, matchIso, matchCbs, matchBfs, matchDantai, matchAgs, matchKrs, matchInegi, matchInsee, dantaiKey, qid, parseFilePage, licenceOf, WRONG_FLAG } from './match.mjs'
import { UNITS, worldAdmin1, WIKIDATA_ITEM, APP_CODE } from './world.mjs'
import { writeBands } from './bands.mjs'
import { AFRICA } from './africa.mjs'
import { ASIA } from './asia.mjs'
import { OCEANIA } from './oceania.mjs'
import { wikipediaRows, commonsCategoryFiles } from './canada.mjs'
import { ukWanted, ukOwns } from './uk.mjs'
import { esWanted, esOwns } from './spain.mjs'
import { germanDistrictName } from './germany.mjs'
import { mexicanName } from './mexico.mjs'
import { frDept, frenchNames } from './france.mjs'
import { atWanted, atOwns } from './austria.mjs'
import { plWanted, plOwns } from './poland.mjs'
import { coWanted, coOwns } from './colombia.mjs'
import { ptWanted, ptOwns, ptCrop } from './portugal.mjs'
import { arWanted, arOwns } from './argentina.mjs'
import { itWanted, itOwns, itCrop } from './italy.mjs'
import { ensureWorkData } from './regions.mjs'

// A fresh checkout has only the first level here: the rest comes from the region checkouts (regions.mjs).
ensureWorkData()

const SPARQL = 'https://query.wikidata.org/sparql'
// A file bigger than this is downloaded as a PNG (or JPEG) thumbnail this wide.
const BIG = { svg: 600_000, raster: 700_000, w: 1280 }
// First-level divisions and regions, and municipalities (thousands, many
// with detailed coats of arms) come as Commons' own thumbnails (`thumb`),
// which it serves freely where it rate-limits originals: 960 px wide for a
// state or province, 500 for a municipality (and a Canadian census division
// or subdivision), so each is a few dozen KB.
// (Commons serves thumbnails at its standard widths only: 250, 500, 960, 1280…)
const BIG_REGION = { svg: 600_000, raster: 700_000, w: 960, thumb: true }
const BIG_MUNICIPAL = { svg: 120_000, raster: 120_000, w: 500, thumb: true }
// (US towns and cities, thousands of them, likewise: New England's first 93
// towns' flags, fetched whole before, are kept as they are.)
const bigFor = kind => (['municipality', 'district', 'division', 'subdivision', 'town', 'place', 'gb-county', 'gb-district', 'parish'].includes(kind) ? BIG_MUNICIPAL : kind === 'region' ? BIG_REGION : BIG)
const ONLY_US = process.env.FLAGMAP_ONLY === 'us'
const ONLY_GB = process.env.FLAGMAP_ONLY === 'gb'
const ONLY_DE = process.env.FLAGMAP_ONLY === 'de'
const ONLY_MX = process.env.FLAGMAP_ONLY === 'mx'
const ONLY_ES = process.env.FLAGMAP_ONLY === 'es'
const ONLY_FR = process.env.FLAGMAP_ONLY === 'fr'
const ONLY_AT = process.env.FLAGMAP_ONLY === 'at'
const ONLY_PL = process.env.FLAGMAP_ONLY === 'pl'
const ONLY_CO = process.env.FLAGMAP_ONLY === 'co'
const ONLY_PT = process.env.FLAGMAP_ONLY === 'pt'
const ONLY_AR = process.env.FLAGMAP_ONLY === 'ar'
const ONLY_IT = process.env.FLAGMAP_ONLY === 'it'
const ONLY = ONLY_US || ONLY_GB || ONLY_DE || ONLY_MX || ONLY_ES || ONLY_FR || ONLY_AT || ONLY_PL || ONLY_CO || ONLY_PT || ONLY_AR || ONLY_IT
/** The kinds of flags.json's entries that are the United States' below its states. */
const US_KINDS = ['county', 'town', 'place']
/** flags.json's entries for Germany's districts ("de09162") and municipalities ("de09162000"). */
const isGerman = id => /^de\d/.test(id)
/** flags.json's entries for Mexico's municipalities ("mx14039"). */
const isMexican = id => /^mx\d/.test(id)
/** flags.json's entries for France's communes ("fr29019", "fr2A004"). */
const isFrench = id => /^fr(\d|2[AB])/.test(id)
/** What FLAGMAP_ONLY rebuilds: the entries it may drop and write again. */
const rebuilt = (id, m) => (ONLY_US ? US_KINDS.includes(m.kind) : ONLY_GB ? ukOwns(id, m) : ONLY_DE ? isGerman(id) : ONLY_MX ? isMexican(id) : ONLY_ES ? esOwns(id) : ONLY_FR ? isFrench(id) : ONLY_AT ? atOwns(id) : ONLY_PL ? plOwns(id) : ONLY_CO ? coOwns(id) : ONLY_PT ? ptOwns(id) : ONLY_AR ? arOwns(id) : ONLY_IT ? itOwns(id) : true)
/** Runs `fn` over `items`, `n` at a time. */
async function pool(items, n, fn) {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k) } }))
}

async function sparql(query) {
  const json = await cachedJson(SPARQL, {
    method: 'POST',
    body: new URLSearchParams({ query }).toString(),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' },
  })
  return json.results.bindings
}

const flagQuery = prop => `
SELECT ?item ?id ?flag ?rank WHERE {
  ?item wdt:${prop} ?id .
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }${['P300', 'P429', 'P439', 'P440', 'P3801', 'P1976', 'P374'].includes(prop) ? `
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }` : ''}
}`
// (ISO 3166-2 codes are reused: Morocco's regions of 2015 have the codes of
// the old ones they replaced, which have flags of their own; and a Japanese
// town merged away keeps its dantai code on its item. A dissolved place's
// item is never matched by its code; nor a German municipality or district merged away.)

/** The current flags of the given items (Wikidata ids), 400 at a time. */
const itemsQuery = ids => `
SELECT ?item ?flag ?rank WHERE {
  VALUES ?item { ${ids.map(q => 'wd:' + q).join(' ')} }
  ?item p:P41 ?st . ?st ps:P41 ?flag ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`

async function wikidataRows(items) {
  const rows = []
  const props = [['fips', 'P882'], ['gnis', 'P590'], ['f55', 'P774'], ['sgc', 'P3012'], ['ibge', 'P1585'], ['iso', 'P300'], ['cbs', 'P382'], ['bfs', 'P771'], ['jp', 'P429'], ['ags', 'P439'], ['krs', 'P440'], ['inegi', 'P3801'], ['inegiloc', 'P1976'], ['insee', 'P374']]
  const only = ONLY_DE ? ['ags', 'krs'] : ONLY_MX ? ['inegi', 'inegiloc'] : ONLY_FR ? ['insee'] : null
  for (const [kind, prop] of ONLY_US ? props.slice(0, 3) : only ? props.filter(([k]) => only.includes(k)) : props) {
    const b = await sparql(flagQuery(prop))
    process.stderr.write(`wikidata ${prop}: ${b.length} rows\n`)
    for (const x of b) rows.push({ kind, item: x.item.value.replace(/^.*\//, ''), id: x.id.value, flag: x.flag.value, rank: x.rank.value })
    await sleep(1500)
  }
  for (let i = 0; i < items.length; i += 400) {
    const b = await sparql(itemsQuery(items.slice(i, i + 400)))
    for (const x of b) { const item = x.item.value.replace(/^.*\//, ''); rows.push({ kind: 'wd', item, id: item, flag: x.flag.value, rank: x.rank.value }) }
  }
  process.stderr.write(`wikidata: ${rows.filter(r => r.kind === 'wd').length} rows for ${items.length} divisions\n`)
  return rows
}

async function readDbf(base) {
  // (The Census's files are UTF-8, as their .cpg says: "Doña Ana County".)
  const src = await shapefile.openDbf(base + '.dbf', { encoding: 'utf-8' })
  const out = []
  for (;;) {
    const r = await src.read()
    if (r.done) return out
    out.push(r.value)
  }
}

// ── Commons: licence, author, download ──────────────────────────────────────
// Read from each file's own page on Commons (its licence box carries
// machine-readable licence fields), since Commons' API throttles shared
// cloud addresses hard; the file itself comes from upload.wikimedia.org.
function authorOf(info) {
  let a = (info?.author ?? '').replace(/^(Original|Author|Image)\s*:\s*/i, '').replace(/\s+/g, ' ').trim()
    .replace(/(unknown author ?){2,}/gi, 'Unknown author ').trim() // Commons' template says it twice
  if (!a || /see file history|^unknown( author)?$|^own work$|no machine-readable author/i.test(a)) return ''
  return a.length > 60 ? a.slice(0, 58).replace(/[\s,;:(]+\S*$/, '') + '…' : a
}

/** Files whose page a throttled run couldn't read: they wait for the next run. */
const unread = new Set()

// What each Commons file page said (licence, author, original's URL), kept in
// the repo so a re-run on another machine skips straight to the downloads.
const PAGES = path.join(ROOT, 'scripts/flagmap/commons.json')
async function commonsInfo(files) {
  const known = fs.existsSync(PAGES) ? JSON.parse(fs.readFileSync(PAGES, 'utf8')) : {}
  const out = new Map()
  // (NO_DOWNLOADS=1: only the pages already read; the rest wait for the next run.)
  let throttled = !!process.env.NO_DOWNLOADS
  const todo = [...new Set(files)].filter(f => {
    if (known[f]) out.set(f, known[f])
    return !known[f]
  })
  process.stderr.write(`commons: ${todo.length} file pages to read\n`)
  // One at a time, a second apart: Commons rate-limits bursts (429), briefly;
  // a block that outlasts the retries is waited out (pause()), then the rest
  // wait for the next run.
  await pool(todo, 1, async (f, k) => {
    const page = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent('File:' + f.replace(/ /g, '_')).replace(/%3A/g, ':')
    const t0 = Date.now()
    for (;;) {
      try {
        out.set(f, await cached(page, { headers: { Accept: 'text/html' }, tries: 6 }, async r => parseFilePage(await r.text()), 'page:', { offline: throttled }))
      } catch (e) {
        if (/^429\b/.test(e.message) && await pause()) continue
        // Once Commons throttles for good, read only what's cached: the rest waits for the next run.
        if (/^429\b/.test(e.message)) throttled = true
        if (throttled) unread.add(f)
        process.stderr.write(`  ${f}: ${e.message.slice(0, 100)}\n`)
        out.set(f, null)
      }
      break
    }
    if (k % 200 === 0) process.stderr.write(`  commons ${k} of ${todo.length}\n`)
    if (Date.now() - t0 > 30) await sleep(1000) // fetched, not cached: be polite
  })
  // (FLAGMAP_ONLY=us: the other countries' pages are kept, though not asked for.)
  const keep = Object.fromEntries([...(ONLY ? Object.entries(known) : []), ...out].filter(([, v]) => v).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(PAGES, JSON.stringify(keep, null, 1) + '\n')
  return out
}

// When Wikimedia keeps refusing (429) past fetchRetry's retries, the run
// pauses two minutes and tries again, up to PAUSES times in all; after that,
// what's left waits for the next run.
const PAUSES = 8
let paused = 0
async function pause() {
  if (paused >= PAUSES) return false
  paused++
  process.stderr.write(`  Wikimedia is throttling: pausing 2 minutes (${paused} of ${PAUSES})\n`)
  await sleep(120_000)
  return true
}

/** Makes an SVG drawable at any size: browsers (Firefox) won't draw an SVG
 *  with no width and height into a canvas, so give it its viewBox's. */
function sizedSvg(text) {
  const tag = text.match(/<svg\b[^>]*>/i)?.[0]
  if (!tag) return text
  const has = a => new RegExp(`\\s${a}\\s*=\\s*["']\\s*[\\d.]+\\s*(px)?\\s*["']`).test(tag)
  if (has('width') && has('height')) return text
  const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)/i)
  if (!vb) return text
  const fixed = tag.replace(/\s(width|height)\s*=\s*["'][^"']*["']/g, '').replace(/^<svg\b/i, `<svg width="${vb[1]}" height="${vb[2]}"`)
  return text.replace(tag, fixed)
}

// Flags the app already hosts (scripts/flags/cf → /cf/, and the /flags/ copies
// in LOCAL_FLAGS) are reused, not downloaded twice.
const appHosted = new Map()
for (const f of ['src/data/hostedFlags.ts', 'src/data/localFlags.ts']) {
  for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/^\s*"([^"]+)":\s*"\/((?:cf|flags)\/[^"]+)",?\s*$/gm)) {
    if (fs.existsSync(path.join(ROOT, 'public', m[2]))) appHosted.set(canonName(m[1]), m[2])
  }
}

// The flags the app's own lists give divisions (src/data/challenges.ts), by
// their code there: for African divisions Wikidata has none for. Each is a
// self-hosted copy of a Commons file (hostedFlags.ts, localFlags.ts), whose page
// gives its licence and author like any other.
const commonsOfHosted = new Map()
for (const f of ['src/data/hostedFlags.ts', 'src/data/localFlags.ts']) {
  for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/^\s*"([^"]+)":\s*"\/((?:cf|flags)\/[^"]+)",?\s*$/gm)) {
    if (!commonsOfHosted.has(m[2])) commonsOfHosted.set(m[2], m[1].replace(/_/g, ' '))
  }
}
const { CHALLENGE_CONTINENTS } = await import(path.join(ROOT, 'src/data/challenges.ts'))
const appDivision = new Map(CHALLENGE_CONTINENTS.flatMap(c => c.countries).flatMap(c => c.subRegions ?? []).map(s => [s.code, s]))
/** The app's flag for a division (its id: "KE-28", the app's "ke-mombasa") → { file, via }, or null. */
function appDivisionFlag(id) {
  const url = appDivision.get(APP_CODE[id] ?? id.toLowerCase())?.flagUrl
  const file = url && commonsOfHosted.get(url.replace(/^\//, ''))
  return file ? { file, via: 'app' } : null
}

/** The flag under public/: the app's copy, else ours, downloading the original
 *  (one too heavy to ship becomes a 1280px PNG thumbnail). Ours is found by
 *  its name's stem whatever its extension, so a flag already re-encoded as
 *  WebP isn't downloaded again; a new one comes back as downloaded (PNG, JPEG,
 *  GIF), for webp.py. Once Wikimedia throttles downloads, the rest wait for the next run. */
let throttled = !!process.env.NO_DOWNLOADS // NO_DOWNLOADS=1: rebuild flags.json from what is already here
async function download(file, info, big = BIG) {
  const hosted = appHosted.get(canonName(file)) ?? appHosted.get(canonName(info.title.replace(/^File:/, '')))
  if (hosted) return hosted
  const name0 = createHash('sha1').update(file).digest('hex').slice(0, 16)
  const have = fs.readdirSync(FLAG_DIR).find(f => f.startsWith(name0 + '.') && !f.endsWith('.part'))
  if (have) return `flagmap/f/${have}`
  if (throttled) throw new Error('not downloaded yet (Wikimedia is throttling; re-run later)')
  let ext = info.url.split('.').pop().toLowerCase()
  if (ext === 'jpeg') ext = 'jpg'
  const get = async url => {
    try { return Buffer.from(await (await fetchRetry(url, { tries: 30 })).arrayBuffer()) } catch (e) {
      if (/^429\b/.test(e.message)) throttled = true
      throw e
    }
  }
  const base = info.url.split('/').pop()
  const thumb = () => get(info.url.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/') + `/${big.w}px-${base}${ext === 'svg' ? '.png' : ''}`)
  let buf = null
  if (big.thumb) {
    // Thumbnail first, from Commons' own thumbnailer (thumb.php): upload.wikimedia.org
    // rate-limits originals and new thumbnails hard; thumb.php much less. A
    // picture narrower than the thumbnail has none (an error): then the original.
    const title = info.title.replace(/^File:/, '')
    try {
      const res = await fetchRetry(`https://commons.wikimedia.org/w/thumb.php?f=${encodeURIComponent(title)}&w=${big.w}`, { tries: 30 })
      const type = res.headers.get('content-type') ?? ''
      const got = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[type.split(';')[0]]
      if (got) { buf = Buffer.from(await res.arrayBuffer()); ext = got }
    } catch (e) { if (!/^(400|404|500)\b/.test(e.message)) throw e }
    await sleep(500)
  }
  if (!buf) {
    buf = await get(info.url)
    await sleep(300)
    if (buf.length > (ext === 'svg' ? big.svg : big.raster)) {
      buf = await thumb()
      if (ext === 'svg') ext = 'png'
      await sleep(300)
    }
  }
  if (ext === 'svg') buf = Buffer.from(sizedSvg(buf.toString('utf8')))
  const name = `${name0}.${ext}`
  fs.writeFileSync(path.join(FLAG_DIR, name), buf)
  return `flagmap/f/${name}`
}

/** Japan's municipalities' English names, by local government code: the
 *  English label of the item with that dantai code (P429), as it stands
 *  ("Chūō"; a ", Tokyo" Wikidata adds to tell two apart, and a "-shi" or
 *  " Town", are dropped). A code
 *  two current items share with different names gets none: the Japanese stays. */
async function japaneseNames(codes) {
  const rows = await sparql(`
SELECT ?item ?id ?label WHERE {
  ?item wdt:P429 ?id ; rdfs:label ?label .
  FILTER(LANG(?label) = "en")
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved }
}`)
  const seen = new Map()
  for (const x of rows) {
    const code = dantaiKey(x.id.value)
    if (!codes.has(code)) continue
    // ("Ōta-shi", "Kitaibaraki City", "Ogasawara Village": the kind of municipality is dropped, as for the rest.)
    const label = x.label.value.replace(/,\s+[^,]+$/, '').replace(/([- ](shi|machi|mura|chō|cho|son|ku)| (City|Town|Village|Ward))$/i, '').trim()
    if (!seen.has(code)) seen.set(code, new Set())
    seen.get(code).add(label)
  }
  const out = {}
  for (const code of [...codes].sort()) if (seen.get(code)?.size === 1) out[code] = [...seen.get(code)][0]
  process.stderr.write(`wikidata: English names for ${Object.keys(out).length} of ${codes.size} Japanese municipalities\n`)
  return out
}

// ── main ────────────────────────────────────────────────────────────────────
// Every country's first-level divisions (Natural Earth), and their countries' own items.
// (Natural Earth's fields can end in NUL padding.)
const trimmed = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/^[\s\0]+|[\s\0]+$/g, '') : v]))
const readAll = async (base, opts) => { const src = await shapefile.openDbf(base + '.dbf', opts); const out = []; for (;;) { const r = await src.read(); if (r.done) return out; out.push(trimmed(r.value)) } }
const admin1 = ONLY_US || ONLY_DE || ONLY_MX || ONLY_ES || ONLY_FR || ONLY_AT || ONLY_PL || ONLY_CO || ONLY_PT || ONLY_AR || ONLY_IT ? [] : worldAdmin1(await readAll(await naturalEarth(NE.admin1), { encoding: 'utf-8' }))
// A division whose Natural Earth item is another place's takes the right one.
for (const r of admin1) if (r.id in WIKIDATA_ITEM) r.wikidataid = WIKIDATA_ITEM[r.id]
const unitItem = new Map(ONLY_US || ONLY_DE || ONLY_MX || ONLY_ES || ONLY_FR || ONLY_AT || ONLY_PL || ONLY_CO || ONLY_PT || ONLY_AR || ONLY_IT ? [] : (await readAll(await naturalEarth(NE.units), { encoding: 'utf-8' })).map(r => [r.GU_A3, qid(r.WIKIDATAID)]))
/** A unit's Wikidata items: its own (`item`, where Natural Earth's is a part of it), else Natural Earth's. */
const itemsOf = u => (u.item ? [u.item] : u.gu.map(g => unitItem.get(g)).filter(Boolean))
const regionItems = UNITS.flatMap(u => Object.values(u.regions?.items ?? {}))
const by = buildIndex(ONLY_GB || ONLY_ES || ONLY_AT || ONLY_PL || ONLY_CO || ONLY_PT || ONLY_AR || ONLY_IT ? [] : await wikidataRows(ONLY ? [] : [...new Set([...admin1.map(r => qid(r.wikidataid)), ...regionItems].filter(Boolean))].sort()))

const wanted = [] // { geoid, name, kind, item, file, via }
if (!ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) {
const counties = ONLY_GB ? [] : await readDbf(await censusFile('cb_2023_us_county_500k'))
for (const p of counties) {
  // (DC is its own last level: the state's flag, the app's; its one county is never shown.)
  if (!STATE_FIPS.includes(p.STATEFP) || p.STATEFP === '11') continue
  const m = matchCounty(p, by)
  if (m) wanted.push({ geoid: p.GEOID, name: p.NAMELSAD, kind: 'county', ...m })
}
// Incorporated places (every state but DC, which is its own last level), then
// the county subdivisions of the counties where they're towns and townships.
const isTownCounty = ONLY_GB ? () => false : await usTownCounties()
const placeNs = new Map() // place GEOID → its GNIS id
for (const st of ONLY_GB ? [] : STATE_FIPS) {
  if (st === '11') continue
  for (const p of await readDbf(await censusFile(`cb_2023_${st}_place_500k`))) {
    if (p.LSAD === '57') continue // a census-designated place: not a town
    placeNs.set(p.GEOID, p.PLACENS)
    const m = matchPlace(p, by)
    if (m) wanted.push({ geoid: p.GEOID, name: `${placeName(p.NAME)}, ${p.STUSPS}`, kind: 'place', ...m })
  }
}
for (const st of STATE_FIPS.filter(st => counties.some(c => c.STATEFP === st && isTownCounty(c.GEOID)))) {
  for (const p of await readDbf(await censusFile(`cb_2023_${st}_cousub_500k`))) {
    if (p.COUSUBFP === '00000' || !isTownCounty(p.STATEFP + p.COUNTYFP)) continue
    const m = matchTown(p, by, placeNs)
    if (m) wanted.push({ geoid: p.GEOID, name: `${p.NAME}, ${p.STUSPS}`, kind: 'town', ...m })
  }
}
} // !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT
// Germany: VG250's districts ("de09162", by Kreisschlüssel; a kreisfreie Stadt,
// failing that, by its city's Gemeindeschlüssel) and municipalities
// ("de09184119", by Amtlicher Gemeindeschlüssel). A kreisfreie Stadt is its own
// only municipality: geo.mjs shows it as a district, with no level below.
if (!ONLY_US && !ONLY_GB && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) {
  const vg = await vg250Dir()
  const krs = (await readAll(path.join(vg, 'VG250_KRS'), { encoding: 'utf-8' })).filter(p => p.GF === 4)
  const gem = (await readAll(path.join(vg, 'VG250_GEM'), { encoding: 'utf-8' })).filter(p => p.GF === 4)
  const munis = new Map() // district key → its municipalities' keys
  for (const p of gem) { const k = p.AGS.slice(0, 5); if (!munis.has(k)) munis.set(k, new Set()); munis.get(k).add(p.AGS) }
  const seen = new Set()
  // (Berlin and Hamburg are each one district, the state itself: the state has the flag.)
  const perState = new Map()
  for (const p of krs) perState.set(p.SN_L, new Set([...(perState.get(p.SN_L) ?? []), p.AGS]))
  for (const p of krs) {
    if (seen.has(p.AGS) || perState.get(p.SN_L).size === 1) continue
    seen.add(p.AGS)
    const city = munis.get(p.AGS)?.size === 1
    const m = matchKrs(p.AGS, by, city)
    if (m) wanted.push({ geoid: 'de' + p.AGS, name: germanDistrictName(p), kind: 'district', ...m })
  }
  for (const p of gem) {
    // (A kreisfreie Stadt's one municipality is never shown: its district, the city, has the flag.)
    if (seen.has(p.AGS) || munis.get(p.AGS.slice(0, 5)).size === 1) continue
    seen.add(p.AGS)
    const m = matchAgs(p.AGS, by)
    if (m) wanted.push({ geoid: 'de' + p.AGS, name: p.GEN, kind: 'municipality', ...m })
  }
}
// Mexico: the Marco Geoestadístico's municipalities ("mx14039", by INEGI's
// CVEGEO: their own item's flag, else their seat's). Never the arms: most have
// only arms, and no flag.
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) {
  for (const { properties: p } of await readShapefile(await mgMunicipalities(), false)) {
    const m = matchInegi(p.CVEGEO, by)
    if (m) wanted.push({ geoid: 'mx' + p.CVEGEO, name: mexicanName(p.CVEGEO, p.NOMGEO), kind: 'municipality', ...m })
  }
}
// France: ADMIN EXPRESS COG CARTO's metropolitan communes ("fr29019", by INSEE
// code: their own item's flag). Never the arms: most communes have only arms,
// and no flag. (Paris is its département's only commune: the département has the flag.)
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) {
  const list = path.join(CACHE, 'france-communes.json')
  python('france.py', '--list', await aeCommunes(), list)
  const communes = Object.entries(JSON.parse(fs.readFileSync(list, 'utf8'))).map(([insee, name]) => ({ insee, name }))
  const perDept = new Map()
  for (const c of communes) perDept.set(frDept(c.insee), [...(perDept.get(frDept(c.insee)) ?? []), c])
  for (const list of perDept.values()) {
    if (list.length < 2) continue
    const names = frenchNames(list)
    for (const c of list) {
      const m = matchInsee(c.insee, by)
      if (m) wanted.push({ geoid: 'fr' + c.insee, name: names.get(c.insee), kind: 'municipality', ...m })
    }
  }
}
// (FLAGMAP_ONLY=us, gb, de, mx, es, fr, at, pl, co, pt, ar or it: the rest of the world is left as flags.json has it.)
if (!ONLY) {
// Canada: census divisions ("ca3520") and subdivisions ("ca3520005"), by their
// Statistics Canada code: Wikidata's flag, else the one their own item's
// Wikipedia article shows, else (a subdivision) a file in Commons' categories of
// municipal flags named for it (canada.mjs).
{
  const subdivisions = (await statcanFeatures('subdivisions', { geometry: false })).map(f => f.properties)
  wanted.push(...canadaWanted(by, indexWikipedia(await wikipediaRows(sparql)),
    (await statcanFeatures('divisions', { geometry: false })).map(f => f.properties),
    subdivisions, matchStatcanNames(await commonsCategoryFiles(), subdivisions)))
}
// The countries and territories (the app's national flags), their first-level
// divisions (by Natural Earth's Wikidata item; in Africa, Asia and Oceania,
// else by ISO 3166-2 code; in Africa and Oceania, else the app's own flag for
// it), the regions dissolved from them (by ISO 3166-2 code; in Africa and
// Oceania, else the app's), and Brazil's (by IBGE code), the Netherlands' (by
// CBS code) and Switzerland's (by BFS number) municipalities.
for (const u of UNITS) {
  if (u.flag) wanted.push({ geoid: u.id, name: u.name, kind: 'country', item: itemsOf(u)[0] || undefined, file: u.flag, via: 'app' })
}
// (The app's own lists have flags Wikidata lacks for Africa's divisions,
// Kenya's counties, and Oceania's, Papua New Guinea's and the Solomon Islands' provinces.)
const african = new Set([...AFRICA, ...OCEANIA].map(u => u.id))
const byIso = new Set([...AFRICA, ...ASIA, ...OCEANIA].map(u => u.id))
for (const r of admin1) {
  const unit = UNITS.find(u => u.id === r.unit)
  if ((r.region && unit.sub === false) || r.merge) continue // dissolved or merged, and never shown on their own
  // (A region that is one division, the Aosta Valley, is the last level: the region has the flag.)
  if (r.region && admin1.filter(x => x.region === r.region).length === 1) continue
  if (unit.id === 'gb') continue // the UK below its nations: uk.mjs
  const m = matchWikidata(r.wikidataid, by, itemsOf(unit))
    ?? (byIso.has(unit.id) ? matchIso(r.id, by) : null) ?? (african.has(unit.id) ? appDivisionFlag(r.id) : null)
  if (m) wanted.push({ geoid: r.id, name: `${r.name}, ${unit.name}`, kind: 'region', ...m })
}
for (const u of UNITS) {
  if (!u.regions) continue
  for (const [id, name] of Object.entries(u.regions.names)) {
    // (A region Wikidata gives no ISO code, the Kurdistan Region: by its item, `regions.items`.)
    const m = matchIso(id, by) ?? matchWikidata(u.regions.items?.[id], by) ?? (african.has(u.id) ? appDivisionFlag(id) : null)
    if (m) wanted.push({ geoid: id, name: `${name}, ${u.name}`, kind: 'region', ...m })
  }
}
for (const p of await ibgeMunicipalities()) {
  const m = matchIbge(p.id, by)
  if (m) wanted.push({ geoid: 'br' + p.id, name: p.nome, kind: 'municipality', ...m })
}
for (const { properties: p } of await cbsLayer('gemeente')) {
  const code = p.statcode.replace(/^GM/, '')
  const m = matchCbs(code, by)
  if (m) wanted.push({ geoid: 'nl' + code, name: p.statnaam, kind: 'municipality', ...m })
}
const swiss = new Map()
for (const { properties: p } of await swissTerritories({ geometry: false })) {
  if (p.ICC === 'CH' && p.OBJEKTART === 'Gemeindegebiet') swiss.set(String(p.BFS_NUMMER), p.NAME)
}
for (const [bfs, name] of swiss) {
  const m = matchBfs(bfs, by)
  if (m) wanted.push({ geoid: 'ch' + bfs, name, kind: 'municipality', ...m })
}
// Japan: MLIT's municipalities (japan.py), by local government code, and their
// English names from the same items' labels (geo.mjs names them with these).
const jpMunis = JSON.parse(fs.readFileSync(path.join(await japanFiles(), 'municipalities.json'), 'utf8'))
const jpNames = await japaneseNames(new Set(Object.keys(jpMunis)))
fs.writeFileSync(path.join(ROOT, 'scripts/flagmap/names-jp.json'), JSON.stringify(jpNames, null, 1) + '\n')
for (const [code, [, name]] of Object.entries(jpMunis)) {
  const m = matchDantai(code, by)
  if (m) wanted.push({ geoid: 'jp' + code, name: jpNames[code] ?? name, kind: 'municipality', ...m })
}
} // !ONLY
// The United Kingdom's ceremonial counties, council areas and districts (uk.mjs).
if (!ONLY_US && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) wanted.push(...await ukWanted({ sparql, neRows: admin1.filter(r => r.unit === 'gb'), appFlag: url => commonsOfHosted.get(url.replace(/^\//, '')) ?? null }))
// Spain's municipalities, by their INE codes (spain.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) wanted.push(...await esWanted({ sparql }))
// Austria's districts and municipalities, by their Gemeindekennziffer (austria.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) wanted.push(...await atWanted({ sparql }))
// Poland's powiaty and gminy, by their TERYT codes (poland.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_CO && !ONLY_PT && !ONLY_AR && !ONLY_IT) wanted.push(...await plWanted({ sparql }))
// Colombia's municipalities, by their DANE codes (colombia.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_PT && !ONLY_AR && !ONLY_IT) wanted.push(...await coWanted({ sparql }))
// Portugal's municipalities and parishes, by their INE codes, and its two autonomous regions (portugal.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_AR && !ONLY_IT) wanted.push(...await ptWanted({ sparql }))
// Argentina's departments, partidos and comunas, by province and name (argentina.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_IT) wanted.push(...await arWanted({ sparql }))
// Italy's comuni, by their ISTAT codes (italy.mjs).
if (!ONLY_US && !ONLY_GB && !ONLY_DE && !ONLY_MX && !ONLY_ES && !ONLY_FR && !ONLY_AT && !ONLY_PL && !ONLY_CO && !ONLY_PT && !ONLY_AR) wanted.push(...await itWanted({ sparql }))
for (let i = wanted.length - 1; i >= 0; i--) if (WRONG_FLAG[wanted[i].geoid] === wanted[i].file) wanted.splice(i, 1)
const count = k => wanted.filter(w => w.kind === k).length
process.stderr.write(`matched ${count('county')} counties, ${count('town')} towns, ${count('place')} cities and other places, ${count('division')} census divisions, ${count('subdivision')} census subdivisions, ${count('country')} countries, ${count('region')} divisions and regions, ${count('district')} German districts, ${count('municipality')} municipalities\n`)

// The app's own flags the map uses (provinces, territories): their pages only, for the credits.
const appFiles = ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'the Northwest Territories', 'Nova Scotia',
  'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'].map(n => `Flag of ${n}.svg`)
const info = await commonsInfo([...appFiles, ...wanted.flatMap(w => [w.file, ...(w.alts ?? []).map(a => a.file)])])
// (A Canadian place whose English and French articles show different files takes the one that's free, if only one is.)
wanted.splice(0, wanted.length, ...resolveAlts(wanted, f => licenceOf(info.get(f)).ok))
fs.mkdirSync(FLAG_DIR, { recursive: true })
// (FLAGMAP_ONLY=us: everything but the US's counties, towns and cities as it was; =gb: but the UK's; =de: but Germany's districts and municipalities; =mx: but Mexico's municipalities.)
const manifest = ONLY ? Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))).filter(([id, m]) => !rebuilt(id, m))) : {}
const skipped = []
// Downloads first, a few at a time (each keeps to its own file), then the manifest in order.
const local = new Map()
const usable = wanted.filter(w => licenceOf(info.get(w.file)).ok)
let done = 0
await pool(usable, 1, async w => {
  const key = w.file + '|' + bigFor(w.kind).w
  if (local.has(key)) return
  local.set(key, null)
  for (;;) {
    try { local.set(key, await download(w.file, info.get(w.file), bigFor(w.kind))) } catch (e) {
      if (/^429\b/.test(e.message) && await pause()) { throttled = !!process.env.NO_DOWNLOADS; continue }
      local.set(key, e)
    }
    break
  }
  if (++done % 200 === 0) process.stderr.write(`  downloaded ${done} of ${usable.length}\n`)
})
// Every PNG, JPEG and GIF here (this run's downloads, and any an interrupted
// run left) becomes a WebP of the same name: webp.py, Pillow pinned.
const RASTER = /\.(png|jpe?g|gif)$/i
if (fs.readdirSync(FLAG_DIR).some(f => RASTER.test(f))) python('webp.py', FLAG_DIR)
for (const [k, v] of local) if (typeof v === 'string' && v.startsWith('flagmap/f/')) local.set(k, v.replace(RASTER, '.webp'))
for (const w of wanted.sort((a, b) => a.geoid.localeCompare(b.geoid))) {
  const ii = info.get(w.file)
  const lic = licenceOf(ii)
  if (!lic.ok) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: ${unread.has(w.file) ? 'not downloaded yet (Commons is throttling; re-run later)' : lic.why}`); continue }
  const got = local.get(w.file + '|' + bigFor(w.kind).w)
  if (!got || got instanceof Error) { skipped.push(`${w.geoid} ${w.name}: ${String(got?.message ?? 'not downloaded').slice(0, 120)}`); continue }
  const { w: iw, h: ih } = imageSize(path.join(ROOT, 'public', got))
  // A pennant (Finland's regions fly 10:1 streamers) can't be glued onto the land as a
  // flag. Hanging banners (Liechtenstein's municipalities, Italy's provinces) can.
  // (A banner hangs at most five times as tall as it's wide: past that, a streamer too.)
  if (iw / ih >= 4 || ih / iw >= 5) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: not a flag's shape (${Math.round(iw)} × ${Math.round(ih)})`); continue }
  manifest[w.geoid] = {
    name: w.name, kind: w.kind, file: got, w: Math.round(iw), h: Math.round(ih),
    commons: 'https://commons.wikimedia.org/wiki/' + encodeURI(ii.title.replace(/ /g, '_')),
    licence: lic.licence, author: authorOf(ii) || undefined,
    wikidata: w.item, via: w.via,
  }
}
// Portugal's flags drawn on their staffs, cut to their cloth (portugal.mjs).
if (!ONLY || ONLY_PT) ptCrop(manifest)
// Italy's gonfaloni cut to their cloth, and arms on white dropped (italy.mjs).
if (!ONLY || ONLY_IT) skipped.push(...itCrop(manifest).map(s => `${s} (italy_crop.py)`))
// Files no longer used by any area.
const used = new Set(Object.values(manifest).map(m => path.basename(m.file)))
for (const f of fs.readdirSync(FLAG_DIR)) if (!used.has(f)) fs.rmSync(path.join(FLAG_DIR, f))

fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n')
const n = k => Object.values(manifest).filter(m => m.kind === k).length
console.log(`flags.json: ${n('county')} counties, ${n('town')} towns, ${n('place')} cities and other places, ${n('division')} census divisions, ${n('subdivision')} census subdivisions, ${n('country')} countries and territories, ${n('region')} divisions and regions, ${n('district')} German districts, ${n('municipality')} municipalities; skipped ${skipped.length}`)
for (const s of skipped) console.log('  skipped ' + s)
// Which of them are only stripes, and may stretch to fill their land (bands.py).
writeBands()

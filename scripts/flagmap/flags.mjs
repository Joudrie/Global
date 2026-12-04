// Flag Map: county, town and Canadian municipal flags from Wikidata, hosted
// from Wikimedia Commons.
//
//   node scripts/flagmap/flags.mjs   (behind a proxy: NODE_USE_ENV_PROXY=1)
//
// 1. Asks Wikidata (query.wikidata.org) for every item with a current flag
//    image (P41) and a FIPS code (P882), GNIS id (P590), FIPS 55 code (P774)
//    or Statistics Canada Geographic code (P3012).
// 2. Matches the Census counties (all states) and county subdivisions (the
//    states in TOWN_STATES), and Statistics Canada's census divisions and
//    subdivisions (common.mjs → statcanFeatures), to them by those ids only
//    (match.mjs).
// 3. Reads each file's licence and author from its Commons page, skips
//    anything that isn't public domain or Creative Commons, and downloads the
//    rest into public/flagmap/f/ (a very big file as a 1280px PNG thumbnail).
//    The pages of the app's own province and national flags are read too, so
//    commons.json has their licences for geo.mjs's credits.
// 4. Writes scripts/flagmap/flags.json: per Census GEOID (or "ca" + Statistics
//    Canada code), the hosted file, its size, the Commons page, licence and
//    author, and the Wikidata item.
// Then run scripts/flagmap/geo.mjs, which reads it.
//
// Safe to re-run, and meant to be: Wikimedia throttles shared cloud addresses
// (429 with Retry-After up to 10 minutes). Each run keeps what earlier ones
// got (files in public/flagmap/f/, flags the app already hosts under /cf/ and
// /flags/, the file pages' licences in scripts/flagmap/commons.json, answers
// in the gitignored .cache/), waits out one throttle, then stops downloading
// and writes flags.json with what it has; the next run picks up the rest.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import shapefile from 'shapefile'
import { ROOT, MANIFEST, FLAG_DIR, TOWN_STATES, STATE_FIPS, fetchRetry, cached, cachedJson, censusFile, statcanFeatures, imageSize, sleep } from './common.mjs'
import { canonName } from '../flags/cf/common.mjs'
import { buildIndex, matchCounty, matchTown, matchStatcan, parseFilePage, licenceOf } from './match.mjs'

const SPARQL = 'https://query.wikidata.org/sparql'
const THUMB_W = 1280
const BIG_SVG = 600_000, BIG_RASTER = 700_000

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
  FILTER NOT EXISTS { ?st pq:P582 ?end }
}`

async function wikidataRows() {
  const rows = []
  for (const [kind, prop] of [['fips', 'P882'], ['gnis', 'P590'], ['f55', 'P774'], ['sgc', 'P3012']]) {
    const b = await sparql(flagQuery(prop))
    process.stderr.write(`wikidata ${prop}: ${b.length} rows\n`)
    for (const x of b) rows.push({ kind, item: x.item.value.replace(/^.*\//, ''), id: x.id.value, flag: x.flag.value, rank: x.rank.value })
    await sleep(1500)
  }
  return rows
}

async function readDbf(base) {
  const src = await shapefile.openDbf(base + '.dbf')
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
  if (!a || /see file history|^unknown( author)?$|^own work$|no machine-readable author/i.test(a)) return ''
  return a.length > 60 ? a.slice(0, 58).replace(/[\s,;:(]+\S*$/, '') + '…' : a
}

// What each Commons file page said (licence, author, original's URL), kept in
// the repo so a re-run on another machine skips straight to the downloads.
const PAGES = path.join(ROOT, 'scripts/flagmap/commons.json')
async function commonsInfo(files) {
  const known = fs.existsSync(PAGES) ? JSON.parse(fs.readFileSync(PAGES, 'utf8')) : {}
  const out = new Map()
  let throttled = false
  for (const f of [...new Set(files)]) {
    if (known[f]) { out.set(f, known[f]); continue }
    const page = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent('File:' + f.replace(/ /g, '_')).replace(/%3A/g, ':')
    const t0 = Date.now()
    try {
      out.set(f, await cached(page, { headers: { Accept: 'text/html' }, tries: 2 }, async r => parseFilePage(await r.text()), 'page:', { offline: throttled }))
    } catch (e) {
      // Once Commons throttles, read only what's cached: the rest waits for the next run.
      if (/^429\b/.test(e.message)) throttled = true
      process.stderr.write(`  ${f}: ${e.message.slice(0, 100)}\n`)
      out.set(f, null)
    }
    if (Date.now() - t0 > 30) await sleep(300) // fetched, not cached: be polite
  }
  const keep = Object.fromEntries([...out].filter(([, v]) => v).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(PAGES, JSON.stringify(keep, null, 1) + '\n')
  return out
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

/** The flag under public/: the app's copy, else ours, downloading the original
 *  (one too heavy to ship becomes a 1280px PNG thumbnail). Once Wikimedia
 *  throttles downloads, the rest wait for the next run. */
let throttled = !!process.env.NO_DOWNLOADS // NO_DOWNLOADS=1: rebuild flags.json from what is already here
async function download(file, info) {
  const hosted = appHosted.get(canonName(file)) ?? appHosted.get(canonName(info.title.replace(/^File:/, '')))
  if (hosted) return hosted
  const name0 = createHash('sha1').update(file).digest('hex').slice(0, 16)
  const have = fs.readdirSync(FLAG_DIR).find(f => f.startsWith(name0 + '.'))
  if (have) return `flagmap/f/${have}`
  if (throttled) throw new Error('not downloaded yet (Wikimedia is throttling; re-run later)')
  let ext = info.url.split('.').pop().toLowerCase()
  if (ext === 'jpeg') ext = 'jpg'
  const get = async url => {
    try { return Buffer.from(await (await fetchRetry(url, { tries: 2 })).arrayBuffer()) } catch (e) {
      if (/^429\b/.test(e.message)) throttled = true
      throw e
    }
  }
  let buf = await get(info.url)
  await sleep(1200)
  if (buf.length > (ext === 'svg' ? BIG_SVG : BIG_RASTER)) {
    const base = info.url.split('/').pop()
    buf = await get(info.url.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/') + `/${THUMB_W}px-${base}${ext === 'svg' ? '.png' : ''}`)
    ext = ext === 'svg' ? 'png' : ext
    await sleep(1200)
  }
  if (ext === 'svg') buf = Buffer.from(sizedSvg(buf.toString('utf8')))
  const name = `${name0}.${ext}`
  fs.writeFileSync(path.join(FLAG_DIR, name), buf)
  return `flagmap/f/${name}`
}

// ── main ────────────────────────────────────────────────────────────────────
const by = buildIndex(await wikidataRows())

const wanted = [] // { geoid, name, kind, item, file, via }
const counties = await readDbf(await censusFile('cb_2023_us_county_500k'))
for (const p of counties) {
  if (!STATE_FIPS.includes(p.STATEFP)) continue
  const m = matchCounty(p, by)
  if (m) wanted.push({ geoid: p.GEOID, name: p.NAMELSAD, kind: 'county', ...m })
}
for (const st of TOWN_STATES) {
  for (const p of await readDbf(await censusFile(`cb_2023_${st}_cousub_500k`))) {
    if (p.COUSUBFP === '00000') continue
    const m = matchTown(p, by)
    if (m) wanted.push({ geoid: p.GEOID, name: `${p.NAME}, ${p.STUSPS}`, kind: 'town', ...m })
  }
}
// Canada: census divisions ("ca3520") and subdivisions ("ca3520005").
for (const [level, kind, code, name] of [['divisions', 'division', 'CDUID', 'CDNAME'], ['subdivisions', 'subdivision', 'CSDUID', 'CSDNAME']]) {
  for (const { properties: p } of await statcanFeatures(level, { geometry: false })) {
    const m = matchStatcan(p[code], by)
    if (m) wanted.push({ geoid: 'ca' + p[code], name: p[name], kind, ...m })
  }
}
const count = k => wanted.filter(w => w.kind === k).length
process.stderr.write(`matched ${count('county')} counties, ${count('town')} towns, ${count('division')} census divisions, ${count('subdivision')} census subdivisions\n`)

// The app's own flags the map uses (provinces, territories, the two countries): their pages only, for the credits.
const appFiles = ['Flag of the United States.svg', 'Flag of Canada.svg',
  ...['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'the Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'].map(n => `Flag of ${n}.svg`)]
const info = await commonsInfo([...appFiles, ...wanted.map(w => w.file)])
fs.mkdirSync(FLAG_DIR, { recursive: true })
const manifest = {}
const skipped = []
for (const w of wanted.sort((a, b) => a.geoid.localeCompare(b.geoid))) {
  const ii = info.get(w.file)
  const lic = licenceOf(ii)
  if (!lic.ok) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: ${lic.why}`); continue }
  let local
  try { local = await download(w.file, ii) } catch (e) { skipped.push(`${w.geoid} ${w.name}: ${e.message.slice(0, 120)}`); continue }
  const { w: iw, h: ih } = imageSize(path.join(ROOT, 'public', local))
  manifest[w.geoid] = {
    name: w.name, kind: w.kind, file: local, w: Math.round(iw), h: Math.round(ih),
    commons: 'https://commons.wikimedia.org/wiki/' + encodeURI(ii.title.replace(/ /g, '_')),
    licence: lic.licence, author: authorOf(ii) || undefined,
    wikidata: w.item, via: w.via,
  }
  // Progress survives an interrupted run (downloads are kept and the answers cached).
  if (Object.keys(manifest).length % 20 === 0) fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n')
}
// Files no longer used by any area.
const used = new Set(Object.values(manifest).map(m => path.basename(m.file)))
for (const f of fs.readdirSync(FLAG_DIR)) if (!used.has(f)) fs.rmSync(path.join(FLAG_DIR, f))

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n')
const n = k => Object.values(manifest).filter(m => m.kind === k).length
console.log(`flags.json: ${n('county')} counties, ${n('town')} towns, ${n('division')} census divisions, ${n('subdivision')} census subdivisions; skipped ${skipped.length}`)
for (const s of skipped) console.log('  skipped ' + s)

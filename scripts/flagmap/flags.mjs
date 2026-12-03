// Flag Map: county and town flags from Wikidata, hosted from Wikimedia Commons.
//
//   node scripts/flagmap/flags.mjs   (behind a proxy: NODE_USE_ENV_PROXY=1)
//
// 1. Asks Wikidata (query.wikidata.org) for every item with a current flag
//    image (P41) and a FIPS code (P882), GNIS id (P590) or FIPS 55 code (P774).
// 2. Matches the Census counties (all states) and county subdivisions (the
//    states in TOWN_STATES) to them by those ids only (match.mjs).
// 3. Reads each file's licence and author from its Commons page, skips
//    anything that isn't public domain or Creative Commons, and downloads the
//    rest into public/flagmap/f/ (a very big file as a 1280px PNG thumbnail).
// 4. Writes scripts/flagmap/flags.json: per Census GEOID, the hosted file, its
//    size, the Commons page, licence and author, and the Wikidata item.
// Then run scripts/flagmap/geo.mjs, which reads it. Safe to re-run: files
// already downloaded are kept.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import shapefile from 'shapefile'
import { MANIFEST, FLAG_DIR, TOWN_STATES, STATE_FIPS, fetchRetry, cached, cachedJson, censusFile, imageSize, sleep } from './common.mjs'
import { buildIndex, matchCounty, matchTown } from './match.mjs'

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
  for (const [kind, prop] of [['fips', 'P882'], ['gnis', 'P590'], ['f55', 'P774']]) {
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
const decode = s => String(s ?? '').replace(/&#95;/g, '_').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ')
const htmlText = s => decode(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const span = (html, cls) => [...html.matchAll(new RegExp(`<span class="licensetpl&#95;${cls}"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map(m => htmlText(m[1]))

/** A Commons file page → { title, url, licences, nonFree, author }, or null. */
export function parseFilePage(html) {
  const canon = html.match(/<link rel="canonical" href="https:\/\/commons\.wikimedia\.org\/wiki\/(File:[^"]+)"/)
  const orig = html.match(/href="(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[^"?]+)/)
  if (!canon || !orig) return null
  const aut = html.match(/id="fileinfotpl&#95;aut"[^>]*>[\s\S]*?<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/)
  return {
    title: decodeURIComponent(canon[1]).replace(/_/g, ' '),
    url: orig[1],
    licences: span(html, 'short'),
    nonFree: /licensetpl&#95;nonfree/.test(html),
    author: aut ? htmlText(aut[1]) : '',
  }
}

/** The first licence that's free to reuse: public domain, CC0 or Creative Commons. */
export function licenceOf(info) {
  if (!info) return { ok: false, why: 'not on Wikimedia Commons' }
  if (info.nonFree) return { ok: false, why: 'non-free' }
  for (const short of info.licences) {
    if (/^(public domain|pd\b|pd-|cc0|no restrictions)/i.test(short)) return { ok: true, licence: /cc0/i.test(short) ? 'CC0' : 'Public domain' }
    if (/^cc[ -]by/i.test(short)) return { ok: true, licence: short.replace(/^CC-BY/i, 'CC BY') }
  }
  return { ok: false, why: `licence "${info.licences.join(', ') || 'unknown'}"` }
}
function authorOf(info) {
  let a = (info?.author ?? '').replace(/^(Original|Author|Image)\s*:\s*/i, '').replace(/\s+/g, ' ').trim()
  if (!a || /see file history|^unknown( author)?$|^own work$|no machine-readable author/i.test(a)) return ''
  return a.length > 60 ? a.slice(0, 58).replace(/[\s,;:(]+\S*$/, '') + '…' : a
}

async function commonsInfo(files) {
  const out = new Map()
  for (const f of [...new Set(files)]) {
    const page = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent('File:' + f.replace(/ /g, '_')).replace(/%3A/g, ':')
    const t0 = Date.now()
    try { out.set(f, await cached(page, { headers: { Accept: 'text/html' } }, async r => parseFilePage(await r.text()), 'page:')) } catch (e) { process.stderr.write(`  ${f}: ${e.message}\n`); out.set(f, null) }
    if (Date.now() - t0 > 30) await sleep(300) // fetched, not cached: be polite
  }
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

/** Downloads the original; one too heavy to ship becomes a 1280px PNG thumbnail. */
async function download(file, info) {
  const name0 = createHash('sha1').update(file).digest('hex').slice(0, 16)
  const have = fs.readdirSync(FLAG_DIR).find(f => f.startsWith(name0 + '.'))
  if (have) return have
  let ext = info.url.split('.').pop().toLowerCase()
  if (ext === 'jpeg') ext = 'jpg'
  let buf = Buffer.from(await (await fetchRetry(info.url)).arrayBuffer())
  await sleep(400)
  if (buf.length > (ext === 'svg' ? BIG_SVG : BIG_RASTER)) {
    const base = info.url.split('/').pop()
    const thumb = info.url.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/') + `/${THUMB_W}px-${base}${ext === 'svg' ? '.png' : ''}`
    buf = Buffer.from(await (await fetchRetry(thumb)).arrayBuffer())
    ext = ext === 'svg' ? 'png' : ext
    await sleep(400)
  }
  if (ext === 'svg') buf = Buffer.from(sizedSvg(buf.toString('utf8')))
  const name = `${name0}.${ext}`
  fs.writeFileSync(path.join(FLAG_DIR, name), buf)
  return name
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
process.stderr.write(`matched ${wanted.filter(w => w.kind === 'county').length} counties, ${wanted.filter(w => w.kind === 'town').length} towns\n`)

const info = await commonsInfo(wanted.map(w => w.file))
fs.mkdirSync(FLAG_DIR, { recursive: true })
const manifest = {}
const skipped = []
for (const w of wanted.sort((a, b) => a.geoid.localeCompare(b.geoid))) {
  const ii = info.get(w.file)
  const lic = licenceOf(ii)
  if (!lic.ok) { skipped.push(`${w.geoid} ${w.name}: ${w.file}: ${lic.why}`); continue }
  let local
  try { local = await download(w.file, ii) } catch (e) { skipped.push(`${w.geoid} ${w.name}: ${e.message.slice(0, 120)}`); continue }
  const { w: iw, h: ih } = imageSize(path.join(FLAG_DIR, local))
  manifest[w.geoid] = {
    name: w.name, kind: w.kind, file: `flagmap/f/${local}`, w: Math.round(iw), h: Math.round(ih),
    commons: 'https://commons.wikimedia.org/wiki/' + encodeURI(ii.title.replace(/ /g, '_')),
    licence: lic.licence, author: authorOf(ii) || undefined,
    wikidata: w.item, via: w.via,
  }
}
// Files no longer used by any area.
const used = new Set(Object.values(manifest).map(m => path.basename(m.file)))
for (const f of fs.readdirSync(FLAG_DIR)) if (!used.has(f)) fs.rmSync(path.join(FLAG_DIR, f))

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n')
const n = k => Object.values(manifest).filter(m => m.kind === k).length
console.log(`flags.json: ${n('county')} counties, ${n('town')} towns; skipped ${skipped.length}`)
for (const s of skipped) console.log('  skipped ' + s)

// Flag Map build: shared paths, the polite fetcher and the Census downloads.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const DIR = path.join(ROOT, 'scripts/flagmap')
export const CACHE = path.join(DIR, '.cache')             // Census zips (gitignored)
export const MANIFEST = path.join(DIR, 'flags.json')       // every flag we host: source, licence, size
export const PUBLIC = path.join(ROOT, 'public/flagmap')
export const FLAG_DIR = path.join(PUBLIC, 'f')             // the downloaded flags
export const GEO_DIR = path.join(PUBLIC, 'geo')            // the map's TopoJSON files

// No personal details in requests (the owner's rule for outside services).
export const UA = 'GlobalioBuild/1.0'
// Except Wikimedia: its User-Agent policy throttles clients that give no
// contact, so Wikimedia hosts get the site and its public contact email
// (the owner approved this on 2026-12-04, for Wikimedia only).
export const WIKI_UA = 'GlobalioFlagMap/1.0 (https://globalio.app; sjoudrie@gmail.com)'
const uaFor = url => /(^|\.)(wikimedia|wikidata|wikipedia)\.org$/.test(new URL(url).hostname) ? WIKI_UA : UA

/** States whose county subdivisions are real towns and cities (New England's
 *  towns): these get the fourth level. Elsewhere a county is the last level. */
export const TOWN_STATES = ['25', '09', '23', '33', '44', '50']

/** The 50 states and DC (FIPS). Territories are left out. */
export const STATE_FIPS = ['01', '02', '04', '05', '06', '08', '09', '10', '11', '12', '13', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '44', '45', '46', '47', '48', '49', '50', '51', '53', '54', '55', '56']

export const sleep = ms => new Promise(r => setTimeout(r, ms))

/** fetch, retrying politely: Wikimedia throttles shared addresses (429) in bursts. */
export async function fetchRetry(url, init = {}) {
  const { tries = 60, ...opts } = init
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { ...opts, headers: { 'User-Agent': uaFor(url), 'Api-User-Agent': uaFor(url), ...opts.headers }, signal: AbortSignal.timeout(180_000) })
      .catch(err => ({ ok: false, status: 0, text: async () => String(err), headers: new Headers() }))
    if (res.ok) return res
    if (attempt >= tries || ![0, 429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${res.status} ${url}: ${(await res.text()).slice(0, 200)}`)
    const wait = Math.min(900, Number(res.headers.get('retry-after')) || 5 * attempt) // honour Retry-After: retrying early only extends the block
    process.stderr.write(`  ${res.status}, retrying in ${wait}s\n`)
    await sleep(wait * 1000)
  }
}

const CENSUS = 'https://www2.census.gov/geo/tiger/GENZ2023/shp/'
/** A Census cartographic boundary file (public domain), downloaded once and
 *  unzipped into the cache. Returns the path without extension. */
export async function censusFile(name) {
  fs.mkdirSync(CACHE, { recursive: true })
  const zip = path.join(CACHE, `${name}.zip`)
  const dir = path.join(CACHE, name)
  if (!fs.existsSync(zip)) {
    process.stderr.write(`download ${name}.zip\n`)
    const res = await fetchRetry(CENSUS + name + '.zip')
    fs.writeFileSync(zip, Buffer.from(await res.arrayBuffer()))
  }
  if (!fs.existsSync(path.join(dir, `${name}.shp`))) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync('unzip', ['-o', '-q', zip, '-d', dir])
  }
  return path.join(dir, name)
}

/** Width and height of an SVG, PNG, GIF, JPEG or WebP file. */
export function imageSize(file) {
  const b = fs.readFileSync(file)
  if (b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
  if (b.toString('latin1', 0, 3) === 'GIF') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) }
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16)
    if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 } }
    return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue }
      const m = b[i + 1]
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }
      i += 2 + b.readUInt16BE(i + 2)
    }
    throw new Error(`no JPEG size: ${file}`)
  }
  const s = b.toString('utf8', 0, Math.min(b.length, 4000))
  const tag = s.match(/<svg\b[^>]*>/i)?.[0]
  if (tag) {
    const num = a => { const m = tag.match(new RegExp(`\\b${a}\\s*=\\s*["']\\s*([\\d.]+)\\s*(px)?\\s*["']`)); return m ? Number(m[1]) : NaN }
    const vb = tag.match(/viewBox\s*=\s*["']\s*([-\d.e]+)[\s,]+([-\d.e]+)[\s,]+([\d.e]+)[\s,]+([\d.e]+)/i)
    let w = num('width'), h = num('height')
    if (vb && (!(w > 0) || !(h > 0))) { w = Number(vb[3]); h = Number(vb[4]) }
    if (w > 0 && h > 0) return { w, h }
  }
  throw new Error(`unknown image size: ${file}`)
}

// Answers from Wikidata and Commons, kept between runs so a re-run after a
// throttled one picks up where it stopped (scripts/flagmap/.cache/http.json).
const HTTP_CACHE = path.join(CACHE, 'http.json')
let httpCache = null
export async function cached(url, init, read, tag = '', { offline = false } = {}) {
  if (!httpCache) httpCache = fs.existsSync(HTTP_CACHE) ? JSON.parse(fs.readFileSync(HTTP_CACHE, 'utf8')) : {}
  const key = tag + (init?.body ? `${url}\n${init.body}` : url)
  if (key in httpCache) return httpCache[key]
  if (offline) throw new Error('not cached (Commons is throttling; re-run later)')
  const value = await read(await fetchRetry(url, init))
  httpCache[key] = value
  fs.mkdirSync(CACHE, { recursive: true })
  fs.writeFileSync(HTTP_CACHE, JSON.stringify(httpCache))
  return value
}
export const cachedJson = (url, init) => cached(url, init, r => r.json())

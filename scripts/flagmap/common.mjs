// Flag Map build: shared paths, the polite fetcher and the boundary downloads
// (the US Census Bureau's and Statistics Canada's).
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import shapefile from 'shapefile'
import { parsePrj, lccInverse } from './match.mjs'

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
  const { tries = 60, timeout = 180_000, ...opts } = init
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { ...opts, headers: { 'User-Agent': uaFor(url), 'Api-User-Agent': uaFor(url), ...opts.headers }, signal: AbortSignal.timeout(timeout) })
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

// ── Statistics Canada ───────────────────────────────────────────────────────
// The 2021 Census cartographic boundary files (land only, so coasts follow the
// shore), Statistics Canada, Open Government Licence – Canada
// (open.canada.ca/en/open-government-licence-canada).
export const STATCAN = {
  provinces: { file: 'lpr_000b21a_e', layer: 0 },     // 13 provinces and territories (PRUID "35")
  divisions: { file: 'lcd_000b21a_e', layer: 4 },     // census divisions (CDUID "3520")
  subdivisions: { file: 'lcsd000b21a_e', layer: 9 },  // census subdivisions (CSDUID "3520005")
}
const STATCAN_ZIP = 'https://www12.statcan.gc.ca/census-recensement/2021/geo/sip-pis/boundary-limites/files-fichiers/'
// The same files as a map service: the fallback when www12 refuses the download.
const STATCAN_REST = 'https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Cartographic_boundary_files/MapServer/'

/** A Statistics Canada level ('provinces', 'divisions', 'subdivisions') as
 *  GeoJSON features in longitude and latitude, with the files' fields (and
 *  CDUID on every subdivision). Read from, in order:
 *    1. STATCAN_DIR=<dir>, when set: <dir>/<level>.shp (any Lambert conformal
 *       conic or longitude/latitude .prj), for a machine that can reach
 *       neither source below. Not for the published map: the runner leaves it unset.
 *    2. the 2021 shapefile, downloaded once from www12.statcan.gc.ca into the cache;
 *    3. else the same layer from Statistics Canada's map service (geo.statcan.gc.ca),
 *       paged, cached as GeoJSON;
 *    4. else, unless STATCAN_REQUIRE=1 (the runner sets it), the map's own
 *       files (public/flagmap/geo/ca/), turned back into longitude and
 *       latitude by `invert`: so a machine Statistics Canada refuses can still
 *       re-run geo.mjs (after a merge, say) and get the Canada it already had.
 *  `geometry: false` reads only the fields. */
export async function statcanFeatures(level, { geometry = true, invert = null } = {}) {
  const { file, layer } = STATCAN[level]
  let features
  if (process.env.STATCAN_DIR) {
    process.stderr.write(`statcan ${level}: from STATCAN_DIR (${process.env.STATCAN_DIR}), not the 2021 download\n`)
    features = await readShapefile(path.join(process.env.STATCAN_DIR, level), geometry)
  } else {
    const base = path.join(CACHE, file, file)
    const json = path.join(CACHE, `${file}.geojson`)
    if (!fs.existsSync(base + '.shp') && !fs.existsSync(json)) {
      try {
        await download(STATCAN_ZIP + file + '.zip', path.join(CACHE, `${file}.zip`))
        fs.mkdirSync(path.dirname(base), { recursive: true })
        execFileSync('unzip', ['-o', '-q', '-j', path.join(CACHE, `${file}.zip`), '-d', path.dirname(base)])
      } catch (e) {
        process.stderr.write(`statcan ${file}.zip: ${e.message.slice(0, 120)}; trying the map service\n`)
        try {
          if (statcanDown) throw statcanDown
          fs.writeFileSync(json, JSON.stringify(await restLayer(layer)))
        } catch (e2) {
          statcanDown = e2
          if (process.env.STATCAN_REQUIRE || !fs.existsSync(path.join(GEO_DIR, 'ca/provinces.json'))) throw e2
          process.stderr.write(`statcan map service: ${e2.message.slice(0, 120)}\nstatcan ${level}: Statistics Canada unreachable; reusing the map's own Canada (public/flagmap/geo/ca/)\n`)
          return committedCanada(level, geometry ? invert : null)
        }
      }
    }
    features = fs.existsSync(base + '.shp') ? await readShapefile(base, geometry) : JSON.parse(fs.readFileSync(json, 'utf8')).features
  }
  for (const f of features) {
    const p = f.properties
    if (p.CSDUID && !p.CDUID) p.CDUID = p.CSDUID.slice(0, 4)
    if (p.CDUID && !p.PRUID) p.PRUID = p.CDUID.slice(0, 2)
    if (!geometry) delete f.geometry
  }
  return features
}

let statcanDown = null // once both sources have failed, the other levels don't wait for them again

/** A Canadian level as geo.mjs last wrote it, its fields named as in
 *  Statistics Canada's files; with `invert` (map units → [longitude,
 *  latitude]) its shapes too. */
async function committedCanada(level, invert) {
  const { feature } = await import('topojson-client')
  const dir = { provinces: null, divisions: 'ca/d', subdivisions: 'ca/s' }[level]
  const files = dir ? fs.readdirSync(path.join(GEO_DIR, dir)).sort().map(f => `${dir}/${f}`) : ['ca/provinces.json']
  const [code, name] = { provinces: ['PRUID', 'PRENAME'], divisions: ['CDUID', 'CDNAME'], subdivisions: ['CSDUID', 'CSDNAME'] }[level]
  const out = []
  for (const rel of files) {
    const topo = JSON.parse(fs.readFileSync(path.join(GEO_DIR, rel), 'utf8'))
    for (const f of feature(topo, topo.objects.areas).features) {
      let geometry = null
      if (invert && f.geometry) {
        const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
        geometry = { type: 'MultiPolygon', coordinates: polys.map(p => p.map(r => r.map(invert))) }
      }
      out.push({ type: 'Feature', properties: { [code]: f.properties.id.slice(2), [name]: f.properties.n }, geometry })
    }
  }
  for (const f of out) {
    const p = f.properties
    if (p.CSDUID) p.CDUID = p.CSDUID.slice(0, 4)
    if (p.CDUID) p.PRUID = p.CDUID.slice(0, 2)
  }
  return out
}

async function download(url, to) {
  if (fs.existsSync(to)) return
  fs.mkdirSync(path.dirname(to), { recursive: true })
  process.stderr.write(`download ${url}\n`)
  const res = await fetchRetry(url, { tries: 4 })
  fs.writeFileSync(to + '.part', Buffer.from(await res.arrayBuffer()))
  fs.renameSync(to + '.part', to)
}

/** Every feature of a layer of the 2021 map service, in longitude and latitude. */
async function restLayer(layer) {
  const out = []
  for (let offset = 0; ; offset += 200) {
    const q = new URLSearchParams({ where: '1=1', outFields: '*', outSR: '4326', f: 'geojson', orderByFields: 'OBJECTID', resultOffset: String(offset), resultRecordCount: '200', geometryPrecision: '6' })
    const page = await (await fetchRetry(`${STATCAN_REST}${layer}/query?${q}`, { tries: offset ? 6 : 2, timeout: 90_000 })).json()
    if (!page.features) throw new Error(`map service: ${JSON.stringify(page).slice(0, 200)}`)
    out.push(...page.features.map(f => ({ type: 'Feature', properties: f.properties, geometry: f.geometry })))
    process.stderr.write(`  map service layer ${layer}: ${out.length}\n`)
    if (page.features.length < 200 && !page.properties?.exceededTransferLimit) break
  }
  return { type: 'FeatureCollection', features: out }
}

/** A shapefile's features in longitude and latitude (its .prj says how it's
 *  projected), its fields decoded as UTF-8 when they are, else Windows-1252. */
async function readShapefile(base, geometry = true) {
  // The .cpg names the encoding; without one, records that are valid UTF-8 are UTF-8.
  const cpg = fs.existsSync(base + '.cpg') ? fs.readFileSync(base + '.cpg', 'utf8').trim() : ''
  let encoding = /^utf-?8$/i.test(cpg) ? 'utf-8' : 'windows-1252'
  if (!cpg) {
    const dbf = fs.readFileSync(base + '.dbf')
    try { new TextDecoder('utf-8', { fatal: true }).decode(dbf.subarray(dbf.readUInt16LE(8))); encoding = 'utf-8' } catch { /* not UTF-8 */ }
  }
  const src = geometry ? await shapefile.open(base + '.shp', base + '.dbf', { encoding }) : await shapefile.openDbf(base + '.dbf', { encoding })
  const prj = geometry && fs.existsSync(base + '.prj') ? parsePrj(fs.readFileSync(base + '.prj', 'utf8')) : null
  const inv = prj ? lccInverse(prj) : null
  const ring = r => r.map(inv)
  const out = []
  for (;;) {
    const r = await src.read()
    if (r.done) return out
    const f = geometry ? r.value : { type: 'Feature', properties: r.value, geometry: null }
    if (inv && f.geometry) {
      const g = f.geometry
      g.coordinates = g.type === 'Polygon' ? g.coordinates.map(ring) : g.coordinates.map(poly => poly.map(ring))
    }
    out.push(f)
  }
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

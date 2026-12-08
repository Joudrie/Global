// Flag Map build: shared paths, the polite fetcher and the boundary downloads
// (the US Census Bureau's, Statistics Canada's, Natural Earth's, IBGE's,
// CBS's, swisstopo's, OCHA's and Japan's MLIT's).
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import shapefile from 'shapefile'
import { parsePrj, lccInverse, lv95Inverse } from './match.mjs'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const DIR = path.join(ROOT, 'scripts/flagmap')
export const CACHE = path.join(DIR, '.cache')             // downloads (gitignored)
export const MANIFEST = path.join(DIR, 'flags.json')       // every flag we host: source, licence, size
export const PUBLIC = path.join(ROOT, 'public/flagmap')  // the working copy: only the first level ships here, the rest is on the region sites (regions.mjs)
export const FLAG_DIR = path.join(PUBLIC, 'f')             // the downloaded flags
export const GEO_DIR = path.join(PUBLIC, 'geo')            // the map's TopoJSON files

// No personal details in requests (the owner's rule for outside services).
export const UA = 'GlobalioBuild/1.0'
// Except Wikimedia: its User-Agent policy throttles clients that give no
// contact, so Wikimedia hosts get the site and its public contact email
// (the owner approved this on 2026-12-04, for Wikimedia only).
export const WIKI_UA = 'GlobalioFlagMap/1.0 (https://globalio.app; sjoudrie@gmail.com)'
const uaFor = url => /(^|\.)(wikimedia|wikidata|wikipedia)\.org$/.test(new URL(url).hostname) ? WIKI_UA : UA

/** New England, whose towns are its county subdivisions throughout: every
 *  county goes down to them (usTownCounties). */
export const TOWN_STATES = ['25', '09', '23', '33', '44', '50']

/** The Census's codes for every county subdivision (2020, public domain), with
 *  each one's functional status: A, B, C and G are working governments (towns,
 *  townships, plantations), F a city that is its own subdivision; I, N and S
 *  are not (inactive, non-functioning, statistical: precincts, census county
 *  divisions). */
const CENSUS_CODES = 'https://www2.census.gov/geo/docs/reference/codes2020/'
/** Whether a county's (GEOID's) subdivisions are working towns and
 *  townships, so its level below is its subdivisions (us_towns.py):
 *  every county of TOWN_STATES, and elsewhere a county where most of its
 *  subdivisions that aren't cities of their own are working governments (New
 *  York's towns, Pennsylvania's and the Midwest's townships; Missouri's and
 *  Nebraska's township counties, not their precinct counties). Everywhere else
 *  a county's level below is its incorporated places. */
export async function usTownCounties() {
  const file = path.join(CACHE, 'national_cousub2020.txt')
  await download(CENSUS_CODES + 'national_cousub2020.txt', file)
  const tally = new Map() // county GEOID → [working, other]
  for (const line of fs.readFileSync(file, 'latin1').split('\n').slice(1)) {
    const [, st, co, , sub, , , , status] = line.trim().split('|')
    if (!status || sub === '00000' || !STATE_FIPS.includes(st)) continue
    const t = tally.get(st + co) ?? [0, 0]
    if ('ABCG'.includes(status)) t[0]++
    else if (status !== 'F') t[1]++
    tally.set(st + co, t)
  }
  const towns = new Set([...tally].filter(([, [w, o]]) => w > 0 && w >= o).map(([id]) => id))
  // (Connecticut's counties of 2020 are its planning regions now: TOWN_STATES are towns throughout.)
  return id => TOWN_STATES.includes(id.slice(0, 2)) || towns.has(id)
}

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
// Canada's boundaries are Statistics Canada's. Its 2021 Census cartographic
// boundary files (land only) are tried first, but www12.statcan.gc.ca and its
// map service refuse cloud machines, GitHub's runners included. So the map is
// built from the 2016 Census boundary files that Natural Resources Canada
// mirrors on ftp.maps.canada.ca, clipped to the Atlas of Canada 1:1,000,000
// landmass (statcan2016.py). All Open Government Licence – Canada
// (open.canada.ca/en/open-government-licence-canada).
export const STATCAN = {
  provinces: { file: 'lpr_000b21a_e', layer: 0 },     // 13 provinces and territories (PRUID "35")
  divisions: { file: 'lcd_000b21a_e', layer: 4 },     // census divisions (CDUID "3520")
  subdivisions: { file: 'lcsd000b21a_e', layer: 9 },  // census subdivisions (CSDUID "3520005")
}
const STATCAN_ZIP = 'https://www12.statcan.gc.ca/census-recensement/2021/geo/sip-pis/boundary-limites/files-fichiers/'
// The same files as a map service: the fallback when www12 refuses the download.
const STATCAN_REST = 'https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Cartographic_boundary_files/MapServer/'
// The 2016 files and the Atlas landmass, on Natural Resources Canada's mirror.
const NRCAN = 'https://ftp.maps.canada.ca/pub/'
const SOURCES_2016 = [
  'statcan_statcan/Census_Recensement/province-territory_province-territoire/province_territory_2016_en.gdb.zip',
  'statcan_statcan/Census_Recensement/census-division-2016_division-recensement-2016/census_division_2016_en.gdb.zip',
  'statcan_statcan/Census_Recensement/census_subdivisions_2016/census_subdivisions_2016_en.gdb.zip',
  'nrcan_rncan/vector/framework_cadre/Atlas_of_Canada_1M/boundary/AC_1M_BoundaryPolygons.shp.zip',
]
// The Python scripts' libraries (statcan2016.py, conform.py, webp.py), pinned so
// every machine clips the same way and writes the same flag bytes.
const PY_REQUIREMENTS = path.join(DIR, 'requirements.txt')

/** A Statistics Canada level ('provinces', 'divisions', 'subdivisions') as
 *  GeoJSON features in longitude and latitude, with the files' fields (and
 *  CDUID on every subdivision). Read from, in order:
 *    1. STATCAN_DIR=<dir>, when set: <dir>/<level>.shp (any Lambert conformal
 *       conic or longitude/latitude .prj);
 *    2. the 2021 shapefile, downloaded once from www12.statcan.gc.ca into the cache;
 *    3. the same layer from Statistics Canada's map service (geo.statcan.gc.ca),
 *       paged, cached as GeoJSON;
 *    4. the 2016 boundaries clipped to the land (statcan2016), what the map
 *       is built from today: 2 and 3 get one short try each.
 *  `geometry: false` reads only the fields. */
export async function statcanFeatures(level, { geometry = true } = {}) {
  const { file, layer } = STATCAN[level]
  let features
  if (process.env.STATCAN_DIR) {
    process.stderr.write(`statcan ${level}: from STATCAN_DIR (${process.env.STATCAN_DIR})\n`)
    features = await readShapefile(path.join(process.env.STATCAN_DIR, level), geometry)
  } else {
    const base = path.join(CACHE, file, file)
    const json = path.join(CACHE, `${file}.geojson`)
    if (!fs.existsSync(base + '.shp') && !fs.existsSync(json) && !statcan2021Down) {
      try {
        await download(STATCAN_ZIP + file + '.zip', path.join(CACHE, `${file}.zip`), { tries: 1, timeout: 30_000 })
        fs.mkdirSync(path.dirname(base), { recursive: true })
        execFileSync('unzip', ['-o', '-q', '-j', path.join(CACHE, `${file}.zip`), '-d', path.dirname(base)])
      } catch (e) {
        process.stderr.write(`statcan ${file}.zip: ${e.message.slice(0, 80)}\n`)
        try {
          fs.writeFileSync(json, JSON.stringify(await restLayer(layer)))
        } catch (e2) {
          process.stderr.write(`statcan map service: ${e2.message.slice(0, 80)}\nstatcan: the 2021 files are out of reach; using the 2016 boundaries\n`)
          statcan2021Down = true
        }
      }
    }
    features = fs.existsSync(base + '.shp') ? await readShapefile(base, geometry)
      : fs.existsSync(json) ? JSON.parse(fs.readFileSync(json, 'utf8')).features
      : await readShapefile(path.join(await statcan2016(), level), geometry)
  }
  for (const f of features) {
    const p = f.properties
    if (p.CSDUID && !p.CDUID) p.CDUID = p.CSDUID.slice(0, 4)
    if (p.CDUID && !p.PRUID) p.PRUID = p.CDUID.slice(0, 2)
    if (!geometry) delete f.geometry
  }
  return features
}

let statcan2021Down = false // once the 2021 sources have failed, the other levels go straight to 2016

/** The 2016 boundaries clipped to the land, built once into the cache:
 *  downloads the files, sets up statcan2016.py's pinned libraries in a
 *  virtual environment (python3 needed) and runs it. Returns its folder. */
async function statcan2016() {
  const dir = path.join(CACHE, 'statcan2016')
  if (['provinces', 'divisions', 'subdivisions'].every(l => fs.existsSync(path.join(dir, `${l}.shp`)))) return dir
  const src = path.join(dir, 'src')
  for (const rel of SOURCES_2016) {
    const zip = path.join(src, path.basename(rel))
    await download(NRCAN + rel, zip, { tries: 4 })
    execFileSync('unzip', ['-o', '-q', zip, '-d', src])
  }
  python('statcan2016.py', CACHE)
  return dir
}

/** Runs one of this folder's Python scripts with the libraries pinned in
 *  requirements.txt, in a virtual environment in the cache (python3 needed):
 *  statcan2016.py, conform.py, webp.py, bands.py. The environment keeps a copy of the
 *  requirements it was set up with, and is brought up to date when they change. */
export function python(script, ...args) {
  const venv = path.join(CACHE, 'py')
  const py = path.join(venv, 'bin', 'python')
  const want = fs.readFileSync(PY_REQUIREMENTS, 'utf8')
  const stamp = path.join(venv, 'requirements.txt')
  if (!fs.existsSync(py)) execFileSync('python3', ['-m', 'venv', venv], { stdio: 'inherit' })
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== want) {
    execFileSync(py, ['-m', 'pip', 'install', '-q', '--disable-pip-version-check', '-r', PY_REQUIREMENTS], { stdio: 'inherit' })
    fs.writeFileSync(stamp, want)
  }
  execFileSync(py, ['-I', path.join(DIR, script), ...args], { stdio: 'inherit' })
}

export async function download(url, to, opts = { tries: 4 }) {
  if (fs.existsSync(to)) return
  fs.mkdirSync(path.dirname(to), { recursive: true })
  process.stderr.write(`download ${url}\n`)
  const res = await fetchRetry(url, opts)
  fs.writeFileSync(to + '.part', Buffer.from(await res.arrayBuffer()))
  fs.renameSync(to + '.part', to)
}

// ── Natural Earth ───────────────────────────────────────────────────────────
// Country outlines (admin 0 map units: France's overseas departments and the
// Caribbean Netherlands on their own), first-level divisions (admin 1
// states and provinces) outside the US and Canada, and the disputed areas
// (the Golan Heights, East Jerusalem: asia.mjs), at 1:10 million. Public
// domain (naturalearthdata.com), from Natural Earth's own CDN.
const NATURAL_EARTH = 'https://naciscdn.org/naturalearth/10m/cultural/'
export const NE = { units: 'ne_10m_admin_0_map_units', admin1: 'ne_10m_admin_1_states_provinces', disputed: 'ne_10m_admin_0_disputed_areas' }

/** A Natural Earth 10m layer, downloaded once and unzipped into the cache.
 *  Returns the path without extension. */
export async function naturalEarth(name) {
  const dir = path.join(CACHE, name)
  const zip = path.join(CACHE, `${name}.zip`)
  await download(NATURAL_EARTH + name + '.zip', zip)
  if (!fs.existsSync(path.join(dir, `${name}.shp`))) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync('unzip', ['-o', '-q', zip, '-d', dir])
  }
  return path.join(dir, name)
}

// ── IBGE (Brazil) ───────────────────────────────────────────────────────────
// Brazil's 27 federative units and 5,570 municipalities, from the Brazilian
// Institute of Geography and Statistics' public APIs (servicodados.ibge.gov.br):
// the names from Localidades, the shapes from Malhas (its current municipal
// mesh, at its middle detail, which the map simplifies further anyway).
const IBGE = 'https://servicodados.ibge.gov.br/api/'

/** The 27 federative units: { id: 35, sigla: 'SP', nome: 'São Paulo' }, by code. */
export async function ibgeStates() {
  const file = path.join(CACHE, 'ibge', 'estados.json')
  await download(IBGE + 'v1/localidades/estados', file)
  return JSON.parse(fs.readFileSync(file, 'utf8')).map(e => ({ id: e.id, sigla: e.sigla, nome: e.nome })).sort((a, b) => a.id - b.id)
}

/** Every municipality: { id: '3550308', nome: 'São Paulo', uf: 35 }. */
export async function ibgeMunicipalities() {
  const file = path.join(CACHE, 'ibge', 'municipios.json')
  await download(IBGE + 'v1/localidades/municipios', file)
  return JSON.parse(fs.readFileSync(file, 'utf8')).map(m => ({ id: String(m.id), nome: m.nome, uf: Number(String(m.id).slice(0, 2)) }))
}

/** One federative unit's municipalities as GeoJSON in longitude and latitude,
 *  each with `codarea` (its 7-digit code). */
export async function ibgeMesh(uf) {
  const file = path.join(CACHE, 'ibge', `malha-${uf}.geojson`)
  await download(`${IBGE}v3/malhas/estados/${uf}?formato=application/vnd.geo+json&intrarregiao=municipio&qualidade=intermediaria`, file)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

// ── CBS (the Netherlands) ───────────────────────────────────────────────────
// The Netherlands' municipalities and provinces as Statistics Netherlands
// (CBS) draws them for the year (its "gebiedsindelingen", generalized, land
// only), from PDOK's map service (service.pdok.nl). CC BY 4.0.
export const CBS_YEAR = 2026
const PDOK = `https://service.pdok.nl/cbs/gebiedsindelingen/${CBS_YEAR}/wfs/v1_0`

/** A CBS layer ('gemeente': the municipalities, 'provincie': the provinces) as
 *  GeoJSON features in longitude and latitude, each with `statcode`
 *  ("GM0363", "PV27") and `statnaam`. */
export async function cbsLayer(layer) {
  const file = path.join(CACHE, 'cbs', `${layer}_${CBS_YEAR}.geojson`)
  const q = new URLSearchParams({
    service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: `gebiedsindelingen:${layer}_gegeneraliseerd`,
    outputFormat: 'application/json', srsName: 'EPSG:4326', count: '5000',
  })
  await download(`${PDOK}?${q}`, file)
  const fc = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (fc.numberMatched && fc.numberMatched !== fc.features.length) throw new Error(`cbs ${layer}: ${fc.features.length} of ${fc.numberMatched}`)
  return fc.features
}

// ── OCHA (much of Africa, Asia and Oceania) ─────────────────────────────────
// The common operational datasets of administrative boundaries (COD-AB) that
// OCHA publishes on the Humanitarian Data Exchange (data.humdata.org), each from
// the country's own statistics or mapping office, CC BY-IGO. Each file is
// pinned in africa.mjs, asia.mjs and oceania.mjs (`cod`): a geodatabase or
// shapefile, zipped, that conform.py reads as it is.

/** A unit's COD-AB file (africa.mjs, asia.mjs, oceania.mjs → `cod`), downloaded once into the cache. Returns its path. */
export async function hdxFile(cod) {
  const file = path.join(CACHE, 'hdx', cod.file)
  await download(cod.url, file)
  return file
}

// ── MLIT (Japan) ────────────────────────────────────────────────────────────
// Japan's municipalities from the Ministry of Land, Infrastructure, Transport
// and Tourism's National Land Numerical Information administrative areas (N03,
// as of 1 January 2026; nlftp.mlit.go.jp, CC BY 4.0), one file per prefecture.
export const N03_DATE = '20260101'
const N03 = `https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-${N03_DATE.slice(0, 4)}/`

/** Japan's municipalities, prefectures and outline, as japan.py writes them
 *  (municipalities.geojson, prefectures.geojson, nation.geojson and
 *  municipalities.json: code → [prefecture, Japanese name]) from the 47
 *  prefectures' N03 files, downloaded once into the cache; built once (again
 *  when japan.py changes). Returns the folder. */
export async function japanFiles() {
  const dir = path.join(CACHE, 'n03')
  for (let p = 1; p <= 47; p++) {
    const name = `N03-${N03_DATE}_${String(p).padStart(2, '0')}_GML.zip`
    await download(N03 + name, path.join(dir, name))
  }
  const out = path.join(dir, `out-${N03_DATE}`)
  const stamp = path.join(out, 'japan.py')
  const script = fs.readFileSync(path.join(DIR, 'japan.py'), 'utf8')
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== script) {
    python('japan.py', dir, out)
    fs.writeFileSync(stamp, script)
  }
  return out
}

// ── BKG (Germany) ───────────────────────────────────────────────────────────
// Germany's districts (Kreise and kreisfreie Städte) and municipalities
// (Gemeinden) from the Federal Agency for Cartography and Geodesy's VG250
// (Verwaltungsgebiete 1:250 000, the levels' edition, as of 1 January 2026;
// daten.gdz.bkg.bund.de, Datenlizenz Deutschland – Namensnennung 2.0:
// "© GeoBasis-DE / BKG (2026)"), in ETRS89 / UTM zone 32N, which germany.py
// brings back to longitude and latitude.
export const VG250_DATE = '0101'
export const VG250_YEAR = 2026
const VG250_ZIP = `https://daten.gdz.bkg.bund.de/produkte/vg/vg250_ebenen_${VG250_DATE}/${VG250_YEAR}/vg250_${VG250_DATE.slice(0, 2)}-${VG250_DATE.slice(2)}.utm32s.shape.ebenen.zip`
const VG250_LATEST = `https://daten.gdz.bkg.bund.de/produkte/vg/vg250_ebenen_${VG250_DATE}/aktuell/vg250_${VG250_DATE.slice(0, 2)}-${VG250_DATE.slice(2)}.utm32s.shape.ebenen.zip`

/** VG250's folder of shapefiles (VG250_KRS: the districts, VG250_GEM: the
 *  municipalities, …), downloaded once into the cache and unzipped. (The
 *  edition's own folder first; the "aktuell" one, the same edition until the next.) */
export async function vg250Dir() {
  const zip = path.join(CACHE, `vg250_${VG250_YEAR}${VG250_DATE}.utm32s.shape.ebenen.zip`)
  const dir = path.join(CACHE, `vg250_${VG250_YEAR}${VG250_DATE}`)
  if (!fs.existsSync(zip)) {
    try { await download(VG250_ZIP, zip, { tries: 1, timeout: 120_000 }) } catch { await download(VG250_LATEST, zip) }
  }
  const base = path.join(dir, `vg250_ebenen_${VG250_DATE}`)
  if (!fs.existsSync(path.join(base, 'VG250_GEM.shp'))) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync('unzip', ['-o', '-q', zip, '-d', dir])
  }
  const stand = fs.readFileSync(path.join(dir, 'dokumentation', 'aktualitaet.txt'), 'latin1').trim()
  if (stand !== `${VG250_DATE.slice(0, 2)}.${VG250_DATE.slice(2)}.${VG250_YEAR}`) throw new Error(`VG250 is as of ${stand}, not ${VG250_DATE}${VG250_YEAR}: update VG250_YEAR (and the credit)`)
  return base
}

// ── INEGI (Mexico) ──────────────────────────────────────────────────────────
// Mexico's municipalities (áreas geoestadísticas municipales) from INEGI's
// Marco Geoestadístico 2024 (December 2024, the newest edition published;
// inegi.org.mx/temas/mg, Términos de Libre Uso de la Información del INEGI:
// free to use with credit, "INEGI, Marco Geoestadístico 2024"), in INEGI's
// Lambert conformal conic (ITRF2008), which readShapefile brings back to
// longitude and latitude. The edition is one 3.3 GB zip of 33 zips, one per
// state and one national ("mg_2024_integrado.zip", 284 MB, stored): only that
// one is fetched, by its byte range, and only 00mun (the municipalities) unzipped.
export const MG_YEAR = 2024
const MG_ZIP = 'https://www.inegi.org.mx/contenidos/productos/prod_serv/contenidos/espanol/bvinegi/productos/geografia/marcogeo/794551132173_s.zip'

/** The bytes [from, to] of a remote file. */
async function range(url, from, to) {
  const res = await fetchRetry(url, { headers: { Range: `bytes=${from}-${to}` }, tries: 4, timeout: 900_000 })
  if (res.status !== 206) throw new Error(`${url}: no byte ranges (${res.status})`)
  return Buffer.from(await res.arrayBuffer())
}

/** One stored member of a remote zip, downloaded to `to` by its byte range. */
async function zipMember(url, name, to) {
  const size = Number((await fetchRetry(url, { headers: { Range: 'bytes=0-0' }, tries: 4 })).headers.get('content-range')?.split('/')[1])
  const tail = await range(url, Math.max(0, size - 65_536), size - 1)
  const eocd = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  if (eocd < 0) throw new Error(`${url}: no zip directory`)
  const cdSize = tail.readUInt32LE(eocd + 12), cdAt = tail.readUInt32LE(eocd + 16)
  const cd = await range(url, cdAt, cdAt + cdSize - 1)
  for (let p = 0; p < cd.length;) {
    const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20)
    const n = cd.readUInt16LE(p + 28), e = cd.readUInt16LE(p + 30), c = cd.readUInt16LE(p + 32)
    const at = cd.readUInt32LE(p + 42), file = cd.subarray(p + 46, p + 46 + n).toString('latin1')
    p += 46 + n + e + c
    if (file !== name) continue
    if (method !== 0) throw new Error(`${name} is compressed in ${url}`)
    const local = await range(url, at, at + 29)
    const start = at + 30 + local.readUInt16LE(26) + local.readUInt16LE(28)
    process.stderr.write(`download ${url} → ${name} (${(csize / 1e6).toFixed(0)} MB)\n`)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to + '.part', await range(url, start, start + csize - 1))
    fs.renameSync(to + '.part', to)
    return
  }
  throw new Error(`no ${name} in ${url}`)
}

/** The Marco Geoestadístico's municipalities (00mun: CVEGEO, CVE_ENT, CVE_MUN,
 *  NOMGEO), downloaded once into the cache and unzipped. Returns the path
 *  without extension. */
export async function mgMunicipalities() {
  const zip = path.join(CACHE, `mg_${MG_YEAR}_integrado.zip`)
  const dir = path.join(CACHE, `mg_${MG_YEAR}`)
  const base = path.join(dir, 'conjunto_de_datos', '00mun')
  if (!fs.existsSync(zip)) await zipMember(MG_ZIP, `mg_${MG_YEAR}_integrado.zip`, zip)
  if (!fs.existsSync(base + '.shp')) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync('unzip', ['-o', '-q', zip, 'conjunto_de_datos/00mun.*', '-d', dir])
  }
  return base
}

// ── IGN (France) ────────────────────────────────────────────────────────────
// France's communes from IGN's ADMIN EXPRESS COG CARTO (the edition of
// 1 January 2026, its communes as the Code officiel géographique has them that
// day; data.geopf.fr, Licence Ouverte / Etalab 2.0, credited "IGN – ADMIN
// EXPRESS COG CARTO 2026, Licence Ouverte 2.0"), in longitude and latitude
// (WGS84G). The edition's FlatGeobuf files are served one by one: only the
// communes' (commune.fgb, 129 MB) is fetched. France.py reads it with pyogrio.
export const AE_EDITION = 'ADMIN-EXPRESS-COG-CARTO_4-0__FLATGEOBUF_WGS84G_FRA_2026-01-01'
const AE_COMMUNES = `https://data.geopf.fr/telechargement/download/ADMIN-EXPRESS-COG-CARTO/${AE_EDITION}/commune.fgb`

/** ADMIN EXPRESS COG CARTO's communes (commune.fgb: code_insee, nom_officiel,
 *  …), downloaded once into the cache. Returns its path. */
export async function aeCommunes() {
  const to = path.join(CACHE, `${AE_EDITION}.commune.fgb`)
  await download(AE_COMMUNES, to, { tries: 4, timeout: 900_000 })
  return to
}

// ── swisstopo (Switzerland) ─────────────────────────────────────────────────
// Switzerland's municipalities from swisstopo's swissBOUNDARIES3D (the edition
// of January 2026, data.geo.admin.ch; free to use with credit), in LV95,
// brought back to longitude and latitude (match.mjs → lv95Inverse).
export const SWISSTOPO = 'swissboundaries3d_2026-01'
const SWISS_ZIP = `https://data.geo.admin.ch/ch.swisstopo.swissboundaries3d/${SWISSTOPO}/${SWISSTOPO}_2056_5728.shp.zip`

/** swissBOUNDARIES3D's territories (HOHEITSGEBIET: every municipality, the
 *  shared and cantonal lands, Liechtenstein's municipalities and the
 *  enclaves Büsingen and Campione), with `BFS_NUMMER`, `KANTONSNUM`, `NAME`,
 *  `OBJEKTART` and `ICC`. `geometry: false` reads only the fields. */
export async function swissTerritories({ geometry = true } = {}) {
  const zip = path.join(CACHE, `${SWISSTOPO}.shp.zip`)
  const dir = path.join(CACHE, SWISSTOPO)
  await download(SWISS_ZIP, zip)
  const base = path.join(dir, 'swissBOUNDARIES3D_1_5_TLM_HOHEITSGEBIET')
  if (!fs.existsSync(base + '.shp')) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync('unzip', ['-o', '-q', '-j', zip, '-d', dir])
  }
  return readShapefile(base, geometry)
}

/** Every feature of a layer of the 2021 map service, in longitude and latitude. */
async function restLayer(layer) {
  const out = []
  for (let offset = 0; ; offset += 200) {
    const q = new URLSearchParams({ where: '1=1', outFields: '*', outSR: '4326', f: 'geojson', orderByFields: 'OBJECTID', resultOffset: String(offset), resultRecordCount: '200', geometryPrecision: '6' })
    const page = await (await fetchRetry(`${STATCAN_REST}${layer}/query?${q}`, { tries: offset ? 6 : 1, timeout: 30_000 })).json()
    if (!page.features) throw new Error(`map service: ${JSON.stringify(page).slice(0, 200)}`)
    out.push(...page.features.map(f => ({ type: 'Feature', properties: f.properties, geometry: f.geometry })))
    process.stderr.write(`  map service layer ${layer}: ${out.length}\n`)
    if (page.features.length < 200 && !page.properties?.exceededTransferLimit) break
  }
  return { type: 'FeatureCollection', features: out }
}

/** A shapefile's features in longitude and latitude (its .prj says how it's
 *  projected), its fields decoded as UTF-8 when they are, else Windows-1252. */
export async function readShapefile(base, geometry = true) {
  // The .cpg names the encoding; without one, records that are valid UTF-8 are UTF-8.
  const cpg = fs.existsSync(base + '.cpg') ? fs.readFileSync(base + '.cpg', 'utf8').trim() : ''
  let encoding = /^utf-?8$/i.test(cpg) ? 'utf-8' : 'windows-1252'
  if (!cpg) {
    const dbf = fs.readFileSync(base + '.dbf')
    try { new TextDecoder('utf-8', { fatal: true }).decode(dbf.subarray(dbf.readUInt16LE(8))); encoding = 'utf-8' } catch { /* not UTF-8 */ }
  }
  const src = geometry ? await shapefile.open(base + '.shp', base + '.dbf', { encoding }) : await shapefile.openDbf(base + '.dbf', { encoding })
  const prj = geometry && fs.existsSync(base + '.prj') ? parsePrj(fs.readFileSync(base + '.prj', 'utf8')) : null
  const inv = !prj ? null : prj.kind === 'lv95' ? lv95Inverse : lccInverse(prj)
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
    // "700", "1e3", "297mm": in px (only the proportions matter).
    const UNIT = { '': 1, px: 1, pt: 4 / 3, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 }
    const num = a => { const m = tag.match(new RegExp(`\\b${a}\\s*=\\s*["']\\s*([\\d.]+(?:e\\d+)?)\\s*(px|pt|pc|mm|cm|in)?\\s*["']`)); return m ? Number(m[1]) * UNIT[m[2] ?? ''] : NaN }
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

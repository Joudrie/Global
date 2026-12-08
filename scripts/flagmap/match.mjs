// Flag Map: pure helpers shared by the build scripts (flags.mjs, geo.mjs) and
// the tests (scripts/flagmap.test.mjs). No network, no files.
import { geoEqualEarthRaw } from 'd3-geo'
import { flagRects } from '../../src/flagmap/fit.ts'
import { bandOf } from '../../src/flagmap/bands.ts'

// ── The map's projection ─────────────────────────────────────────────────────

/** Map units per radian of Equal Earth: about 6.4 km a unit. */
export const MAP_SCALE = 1000
const RAD = Math.PI / 180
/** Longitude and latitude (degrees) → map units: Equal Earth (an equal-area
 *  world projection), central meridian 0°, so the world is cut at the
 *  antimeridian in the Pacific; x grows east, y south (as on screen), and
 *  (0, 0) is where the equator meets the Greenwich meridian. One projection for
 *  every level of every country, so adding a country never moves another.
 *  A longitude beyond ±180° (Alaska's western Aleutians, given as −187°) carries
 *  on past the cut, so an island chain that crosses it stays in one piece. */
export function equalEarth(lon, lat) {
  const [x, y] = geoEqualEarthRaw(lon * RAD, lat * RAD)
  return [MAP_SCALE * x, -MAP_SCALE * y]
}
//
// Matching: a Census area gets a Wikidata item's flag (P41) only through an
// identifier, never a name:
//   - a county (GEOID "25017", COUNTYNS "00606935") by its FIPS code (P882),
//     else by its GNIS id (P590);
//   - a county subdivision, our "town" (GEOID "2501711000", COUSUBNS
//     "00619396"), by its GNIS id (P590), else by its FIPS 55 code (P774,
//     state + place: "25-11000" or "2511000"), else (a city that is its own
//     subdivision) by its city's GNIS id;
//   - an incorporated place, a city, town, village or borough (GEOID
//     "4805000", PLACENS "02409761"), likewise, by GNIS id, else FIPS 55
//     code; a seal or logo listed as a US town's flag is never taken;
//   - in Canada, a census division (CDUID "3520") or census subdivision
//     (CSDUID "3520005") by its Statistics Canada Geographic code (P3012),
//     the same code Statistics Canada's boundary files carry. Province codes
//     ("35") share the property; each level's code has its own length.
//   - elsewhere, a first-level division (a Mexican state, an Argentine
//     province, an Italian province) by the Wikidata item Natural Earth gives
//     it (`wikidataid`); a region dissolved from Natural Earth's divisions (an
//     Italian region, a Spanish autonomous community) by its ISO 3166-2 code
//     (P300: "IT-25");
//   - a Brazilian municipality (IBGE code "3550308") by its IBGE municipality
//     code (P1585), a Dutch one (CBS code "0363") by its CBS municipality code
//     (P382), a Swiss one (BFS number 261) by its Swiss municipality code (P771)
//     and a Japanese one (local government code "13101") by its dantai code
//     (P429: the same code and a check digit, "131016").

/** Digits only. */
export const digits = s => String(s ?? '').replace(/\D/g, '')

/** GNIS ids compare without their leading zeros ("00619396" = "619396"). */
export function gnisKey(s) {
  const d = digits(s)
  return d ? String(Number(d)) : ''
}

/** A FIPS 55 code as 7 digits, state first ("25-11000" → "2511000"), or ''
 *  when it doesn't carry its state (a bare 5-digit code is only unique inside a state). */
export function fips55Key(s) {
  const d = digits(s)
  return d.length === 7 ? d : ''
}

/** A Statistics Canada Geographic code as Wikidata writes it (P3012: "3520005",
 *  sometimes spaced, or as a 2021 DGUID "2021A00053520005") → the bare code
 *  (2 digits: province, 4: census division, 7: census subdivision), or ''. */
export function sgcKey(s) {
  const raw = String(s ?? '').trim()
  const dguid = raw.match(/^\d{4}[A-Z]\d{4}(\d+)$/)
  const d = dguid ? dguid[1] : digits(raw)
  return [2, 4, 7].includes(d.length) ? d : ''
}

/** "http://commons.wikimedia.org/wiki/Special:FilePath/Flag%20of%20X.svg" → "Flag of X.svg". */
export function commonsFile(url) {
  const m = String(url).match(/Special:FilePath\/([^?#]+)/)
  if (!m) return ''
  try { return decodeURIComponent(m[1]).replace(/_/g, ' ') } catch { return m[1].replace(/_/g, ' ') }
}

// Wikidata's P41 is sometimes a photo of a flag on a pole, or a flag the place
// flew once. These are never used.
const NOT_A_FLAG = /^(flags? (in|at|on|of the [a-z ]+ (town|city) hall)|photo)|\b(flying|photograph|pole)\b/i
export const EXCLUDED_FILES = new Set([
  'Flags in Swansea, Massachusetts (cropped).jpg', // a photo of flags outside a building
  'Bedford Minutemen Flag (1775).svg',             // the Revolutionary War standard, not the town's flag
  'US Sons OfLiberty 9Stripes Flag.svg',           // not a place's flag
  'Flag of Acadia.svg',                            // Madawaska's P41: the Acadian people's flag, not the town's
])
export const usableFile = file => !!file && !EXCLUDED_FILES.has(file) && !NOT_A_FLAG.test(file)
/** Areas whose Wikidata item gives another place's flag (two areas sharing one
 *  file showed them up): the area's id → the file it must not take. */
export const WRONG_FLAG = {
  br1300680: 'Flag of Barcelos (Amazonas).svg',  // Boa Vista do Ramos: Barcelos's
  br2707909: 'Bdcoru por reberth.GIF',           // Santa Luzia do Norte: Coruripe's
  br2918100: 'Bandeira de Jarinu.jpg',           // Jeremoabo (Bahia): Jarinu's (São Paulo)
  'PA-EM': 'Flag of Chocó.svg',                  // Panama's Emberá comarca: Colombia's Chocó department
  'PER-591': 'Flag of Lima.svg',                 // Lima Region: the city of Lima's
  'KG-O': 'Flag of Osh.svg',                     // Osh Region: the city of Osh's
}

/** An IBGE municipality code as 7 digits ("3550308"), or ''. */
export function ibgeKey(s) {
  const d = digits(s)
  return d.length === 7 ? d : ''
}

/** A CBS municipality code as 4 digits ("GM0363", "363" → "0363"), or ''. */
export function cbsKey(s) {
  const d = digits(s)
  return d && d.length <= 4 ? d.padStart(4, '0') : ''
}

/** A Swiss municipality code (BFS number) without leading zeros ("0261" → "261"), or ''. */
export function bfsKey(s) {
  const d = digits(s)
  return d && d.length <= 4 ? String(Number(d)) : ''
}

/** A Japanese local government code as 5 digits: Wikidata's dantai code
 *  (P429, "131016") without its check digit, or MLIT's 5-digit code as it is; or ''. */
export function dantaiKey(s) {
  const d = digits(s)
  return d.length === 6 ? d.slice(0, 5) : d.length === 5 ? d : ''
}

/** An ISO 3166-2 code, upper case ("it-25" → "IT-25"), or ''. */
export function isoKey(s) {
  const t = String(s ?? '').trim().toUpperCase()
  return /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(t) ? t : ''
}

/** A Wikidata item id ("Q175", or its URL) → "Q175", or ''. */
export function qid(s) {
  const m = String(s ?? '').match(/(Q\d+)\s*$/)
  return m ? m[1] : ''
}

/** SPARQL rows → indexes from each identifier to the items' flags.
 *  Rows: { item, id, kind: 'fips' | 'gnis' | 'f55' | 'sgc' | 'wd' | 'ibge' | 'iso' | 'cbs' | 'bfs' | 'jp', flag, rank }
 *  ('wd': the id is the item itself). */
export function buildIndex(rows) {
  const items = new Map() // item → { item, flags: Map(file → preferred) }
  const by = { fips: new Map(), gnis: new Map(), f55: new Map(), sgc: new Map(), wd: new Map(), ibge: new Map(), iso: new Map(), cbs: new Map(), bfs: new Map(), jp: new Map() }
  for (const r of rows) {
    const file = commonsFile(r.flag)
    if (!usableFile(file)) continue
    let it = items.get(r.item)
    if (!it) items.set(r.item, it = { item: r.item, flags: new Map() })
    const pref = /PreferredRank$/.test(r.rank ?? '')
    it.flags.set(file, (it.flags.get(file) ?? false) || pref)
    const key = r.kind === 'gnis' ? gnisKey(r.id) : r.kind === 'f55' ? fips55Key(r.id) : r.kind === 'sgc' ? sgcKey(r.id)
      : r.kind === 'wd' ? qid(r.id) : r.kind === 'ibge' ? ibgeKey(r.id) : r.kind === 'iso' ? isoKey(r.id)
      : r.kind === 'cbs' ? cbsKey(r.id) : r.kind === 'bfs' ? bfsKey(r.id) : r.kind === 'jp' ? dantaiKey(r.id) : digits(r.id)
    if (!key) continue
    const m = by[r.kind]
    if (!m.has(key)) m.set(key, new Set())
    m.get(key).add(it)
  }
  return by
}

/** A file named as a seal, logo, emblem or coat of arms: Wikidata's P41
 *  (flag image) sometimes lists one beside the flag, or in its place. */
export const SEALISH = /(seal|logo|emblem|coat[ _]of[ _]arms)(?![a-z])/i // ("AmarilloTexasSeal.gif", not Sealy, Texas)
/** An item's one flag: the preferred one, else the only one, else the first
 *  by name (stable across runs); a flag before a seal or logo listed with it. */
export function pickFlag(item) {
  const all = [...item.flags.keys()].sort()
  const flags = all.filter(f => !SEALISH.test(f))
  const files = flags.length ? flags : all
  return files.find(f => item.flags.get(f)) ?? files[0] ?? null
}

/** The one item a set of candidates agrees on: all candidates must give the
 *  same flag, else nothing (two different flags for one id is a data error). */
function agree(items) {
  if (!items?.size) return null
  const picks = new Map()
  for (const it of [...items].sort((a, b) => a.item.localeCompare(b.item))) {
    const f = pickFlag(it)
    if (f && !picks.has(f)) picks.set(f, it)
  }
  return picks.size === 1 ? { item: [...picks.values()][0].item, file: [...picks.keys()][0] } : null
}

/** A county (Census properties) → { item, file, via } or null. */
export function matchCounty(p, by) {
  const viaFips = agree(by.fips.get(p.GEOID))
  if (viaFips) return { ...viaFips, via: 'FIPS' }
  const viaGnis = agree(by.gnis.get(gnisKey(p.COUNTYNS)))
  return viaGnis ? { ...viaGnis, via: 'GNIS' } : null
}

/** A US town's or city's flag, not a seal or logo in its place (the Census
 *  areas below a county: a file named only as a seal is never a flag). */
const usFlag = m => (m && SEALISH.test(m.file) && !/\bflag\b/i.test(m.file) ? null : m)

/** A county subdivision (Census properties) → { item, file, via } or null.
 *  `placeNs`: each incorporated place's GNIS id by its GEOID (state + place
 *  code), for a city that is its own county subdivision (Cleveland, Ohio),
 *  whose item may carry the place's GNIS id rather than the subdivision's. */
export function matchTown(p, by, placeNs = null) {
  const viaGnis = usFlag(agree(by.gnis.get(gnisKey(p.COUSUBNS))))
  if (viaGnis) return { ...viaGnis, via: 'GNIS' }
  const viaF55 = usFlag(agree(by.f55.get(p.STATEFP + p.COUSUBFP)))
  if (viaF55) return { ...viaF55, via: 'FIPS 55' }
  const ns = placeNs?.get(p.STATEFP + p.COUSUBFP)
  const viaPlace = ns ? usFlag(agree(by.gnis.get(gnisKey(ns)))) : null
  return viaPlace ? { ...viaPlace, via: 'GNIS' } : null
}

/** An incorporated place, a city, town, village or borough (Census
 *  properties: GEOID "4805000", PLACENS "02409761") → { item, file, via } or
 *  null: by its GNIS id (P590), else its FIPS 55 code (P774, state + place). */
export function matchPlace(p, by) {
  const viaGnis = usFlag(agree(by.gnis.get(gnisKey(p.PLACENS))))
  if (viaGnis) return { ...viaGnis, via: 'GNIS' }
  const viaF55 = usFlag(agree(by.f55.get(fips55Key(p.GEOID))))
  return viaF55 ? { ...viaF55, via: 'FIPS 55' } : null
}

/** An incorporated place's name as Flag Map shows it: the Census's name
 *  without its kind ("Indianapolis city (balance)" → "Indianapolis",
 *  "Athens-Clarke County unified government (balance)" → "Athens-Clarke
 *  County"), as for every other town (the Census's NAME already leaves
 *  "city", "town", "village" and "borough" off the rest). */
export function placeName(name) {
  return String(name).replace(/ \(balance\)$/, '')
    .replace(/ (city|consolidated government|unified government|metro government|metropolitan government)$/, '')
}

/** A Canadian census division or subdivision (its code: CDUID or CSDUID) →
 *  { item, file, via } or null. */
export function matchStatcan(code, by) {
  const m = agree(by.sgc.get(sgcKey(code)))
  return m ? { ...m, via: 'SGC' } : null
}

/** A first-level division by its Natural Earth `wikidataid` → { item, file, via } or null.
 *  `not`: items never to take a flag from (the division's own country: Natural
 *  Earth sometimes gives a division its country's item). */
export function matchWikidata(id, by, not = []) {
  const q = qid(id)
  if (!q || not.includes(q)) return null
  const m = agree(by.wd.get(q))
  return m ? { ...m, via: 'Wikidata' } : null
}

/** A Brazilian municipality by its IBGE code → { item, file, via } or null. */
export function matchIbge(code, by) {
  const m = agree(by.ibge.get(ibgeKey(code)))
  return m ? { ...m, via: 'IBGE' } : null
}

/** A region dissolved from Natural Earth's divisions, by its ISO 3166-2 code → { item, file, via } or null. */
export function matchIso(code, by) {
  const m = agree(by.iso.get(isoKey(code)))
  return m ? { ...m, via: 'ISO 3166-2' } : null
}

/** A Dutch municipality by its CBS code → { item, file, via } or null. */
export function matchCbs(code, by) {
  const m = agree(by.cbs.get(cbsKey(code)))
  return m ? { ...m, via: 'CBS' } : null
}

/** A Swiss municipality by its BFS number → { item, file, via } or null. */
export function matchBfs(code, by) {
  const m = agree(by.bfs.get(bfsKey(code)))
  return m ? { ...m, via: 'BFS' } : null
}

/** A Japanese municipality by its local government code → { item, file, via } or null. */
export function matchDantai(code, by) {
  const m = agree(by.jp.get(dantaiKey(code)))
  return m ? { ...m, via: 'dantai code' } : null
}

// ── Projected boundary files ─────────────────────────────────────────────────

/** A shapefile's .prj (ESRI WKT) → its Lambert conformal conic parameters,
 *  { kind: 'lv95' } for Switzerland's LV95 (CH1903+, swisstopo's files), or
 *  null when the file is in longitude and latitude already. Statistics
 *  Canada's files are Lambert conformal conic on the GRS 1980 ellipsoid
 *  (2021: Statistics Canada Lambert, EPSG:3347). */
export function parsePrj(wkt) {
  if (!/^\s*PROJCS\[/i.test(wkt)) return null
  if (/CH1903\+/.test(wkt) && /Hotine_Oblique_Mercator/i.test(wkt)) return { kind: 'lv95' }
  if (!/Lambert_Conformal_Conic/i.test(wkt)) throw new Error(`unsupported projection: ${wkt.slice(0, 120)}`)
  const par = name => {
    const m = wkt.match(new RegExp(`PARAMETER\\["${name}",\\s*([-\\d.eE]+)\\]`, 'i'))
    if (!m) throw new Error(`no ${name} in the .prj`)
    return Number(m[1])
  }
  const sph = wkt.match(/SPHEROID\["[^"]*",\s*([\d.]+),\s*([\d.]+)\]/i)
  return {
    a: sph ? Number(sph[1]) : 6378137, rf: sph ? Number(sph[2]) : 298.257222101,
    lat1: par('Standard_Parallel_1'), lat2: par('Standard_Parallel_2'), lat0: par('Latitude_Of_Origin'),
    lon0: par('Central_Meridian'), x0: par('False_Easting'), y0: par('False_Northing'),
  }
}

/** Lambert conformal conic (two standard parallels, ellipsoidal; Snyder,
 *  "Map Projections: A Working Manual", 15-1 to 15-11) → a function from
 *  projected metres [x, y] to [longitude, latitude] in degrees. */
export function lccInverse({ a, rf, lat1, lat2, lat0, lon0, x0, y0 }) {
  const rad = Math.PI / 180, f = 1 / rf, e = Math.sqrt(2 * f - f * f)
  const m = p => Math.cos(p) / Math.sqrt(1 - e * e * Math.sin(p) ** 2)
  const t = p => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)
  const p1 = lat1 * rad, p2 = lat2 * rad
  const n = p1 === p2 ? Math.sin(p1) : (Math.log(m(p1)) - Math.log(m(p2))) / (Math.log(t(p1)) - Math.log(t(p2)))
  const F = m(p1) / (n * t(p1) ** n)
  const rho0 = a * F * t(lat0 * rad) ** n
  const sn = Math.sign(n)
  return ([x, y]) => {
    const dx = x - x0, dy = rho0 - (y - y0)
    const rho = sn * Math.hypot(dx, dy)
    const theta = Math.atan2(sn * dx, sn * dy)
    const tt = (rho / (a * F)) ** (1 / n)
    let phi = Math.PI / 2 - 2 * Math.atan(tt)
    for (let i = 0; i < 15; i++) {
      const es = e * Math.sin(phi)
      const next = Math.PI / 2 - 2 * Math.atan(tt * ((1 - es) / (1 + es)) ** (e / 2))
      if (Math.abs(next - phi) < 1e-12) { phi = next; break }
      phi = next
    }
    return [theta / n / rad + lon0, phi / rad]
  }
}

/** Switzerland's LV95 (CH1903+, EPSG:2056) metres [E, N] → [longitude,
 *  latitude] in degrees: swisstopo's approximate formulas ("Approximate
 *  formulas for the transformation between Swiss projection coordinates and
 *  WGS84"), good to about a metre, far finer than the map. */
export function lv95Inverse([e, n]) {
  const y = (e - 2600000) / 1e6, x = (n - 1200000) / 1e6
  const lon = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
  const lat = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.014 * x ** 3
  return [lon * 100 / 36, lat * 100 / 36]
}

// ── Layers: which flag each piece of land shows ──────────────────────────────

/** The map is layers (nation, state, county, town) and every piece of land
 *  shows the topmost layer that has a flag. An area with a flag shows it and
 *  hides everything inside. An area without one stays plain, except where a
 *  descendant has a flag: that one shows through, in its own shape, without
 *  the borders of its unflagged siblings. Given an area ({ flag, kids }) without
 *  a flag, this is what shows through it: its topmost flagged descendants.
 *  The level's file carries them as `patches` (geo.mjs), so the view needs no
 *  extra download. */
export function flagPatches(area) {
  const out = []
  for (const k of area.kids ?? []) {
    if (k.flag) out.push(k)
    else out.push(...flagPatches(k))
  }
  return out
}

// ── Geometry: where a flag is glued ──────────────────────────────────────────

/** [minX, minY, maxX, maxY] of a polygon's outer ring. */
export function ringBox(ring) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of ring) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  return [x0, y0, x1, y1]
}
const unionBox = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]

/** Separate landmasses: an area's polygons (outer rings' boxes) clustered so
 *  that pieces whose boxes come within `gap` of each other (a chain of keys, a
 *  river island) share a flag, while a piece across open water (Michigan's
 *  Upper Peninsula, Hawaii's islands, Alaska) gets its own.
 *  `gap` is a share of the whole area's larger side.
 *  Returns the group index of each polygon. */
export function landmassGroups(boxes, gap = 0.04) {
  const all = boxes.reduce(unionBox, [Infinity, Infinity, -Infinity, -Infinity])
  const g = gap * Math.max(all[2] - all[0], all[3] - all[1])
  const parent = boxes.map((_, i) => i)
  const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]
      if (a[0] - g <= b[2] && b[0] - g <= a[2] && a[1] - g <= b[3] && b[1] - g <= a[3]) parent[find(i)] = find(j)
    }
  }
  const ids = new Map()
  return boxes.map((_, i) => {
    const r = find(i)
    if (!ids.has(r)) ids.set(r, ids.size)
    return ids.get(r)
  })
}

/** Each polygon's landmass and each landmass's flag rectangle, for an area
 *  whose polygons (outer ring, then holes) are `polys` and whose flag is
 *  `file` ("cf/….svg", relative to public/), `aspect` wide for its height.
 *  The rectangles follow the app's own rule (src/flagmap/fit.ts: a flag of
 *  stripes, src/flagmap/bands.ts, stretches to fill the landmass's main body;
 *  any other keeps its proportions and covers it, centred; the worker works
 *  them out again from the shapes it draws, so the map files carry only the landmasses). */
export function flagPlacement(polys, file, aspect, gap) {
  const groups = landmassGroups(polys.map(p => ringBox(p[0])), gap)
  return { groups, rects: flagRects(polys, groups, aspect, bandOf(file)) }
}

// ── Commons file pages ───────────────────────────────────────────────────────
const decode = s => String(s ?? '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const htmlText = s => decode(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const span = (html, cls) => [...html.matchAll(new RegExp(`<span class="(?:[^"]* )?licensetpl&#95;${cls}(?: [^"]*)?"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map(m => htmlText(m[1]))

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

/** The first licence that's free to reuse: public domain, CC0, Creative Commons, France's Licence Ouverte or a government's Open Government Licence. */
export function licenceOf(info) {
  if (!info) return { ok: false, why: 'not on Wikimedia Commons' }
  if (info.nonFree) return { ok: false, why: 'non-free' }
  for (const short of info.licences) {
    if (/^(public domain|pd\b|pd-|cc0|no restrictions)/i.test(short)) return { ok: true, licence: /cc0/i.test(short) ? 'CC0' : 'Public domain' }
    if (/^cc[ -]by/i.test(short)) return { ok: true, licence: short.replace(/^CC-BY/i, 'CC BY') }
    // France's Etalab Open Licence: free reuse with credit, like CC BY.
    if (/^licence ouverte|^open licen[cs]e/i.test(short)) return { ok: true, licence: 'Licence Ouverte' }
    // A government's Open Government Licence (Oman's national flag: OGL-om): free reuse with credit, like CC BY.
    if (/^OGL-[a-z]{2} [\d.]+$/i.test(short)) return { ok: true, licence: short.replace(/^ogl/i, 'OGL') }
  }
  return { ok: false, why: `licence "${info.licences.join(', ') || 'unknown'}"` }
}

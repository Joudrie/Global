// Flag Map: pure helpers shared by the build scripts (flags.mjs, geo.mjs) and
// the tests (scripts/flagmap.test.mjs). No network, no files.
//
// Matching: a Census area gets a Wikidata item's flag (P41) only through an
// identifier, never a name:
//   - a county (GEOID "25017", COUNTYNS "00606935") by its FIPS code (P882),
//     else by its GNIS id (P590);
//   - a county subdivision, our "town" (GEOID "2501711000", COUSUBNS
//     "00619396"), by its GNIS id (P590), else by its FIPS 55 code (P774,
//     state + place: "25-11000" or "2511000").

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

/** SPARQL rows → indexes from each identifier to the items' flags.
 *  Rows: { item, id, kind: 'fips' | 'gnis' | 'f55', flag, rank }. */
export function buildIndex(rows) {
  const items = new Map() // item → { item, flags: Map(file → preferred) }
  const by = { fips: new Map(), gnis: new Map(), f55: new Map() }
  for (const r of rows) {
    const file = commonsFile(r.flag)
    if (!usableFile(file)) continue
    let it = items.get(r.item)
    if (!it) items.set(r.item, it = { item: r.item, flags: new Map() })
    const pref = /PreferredRank$/.test(r.rank ?? '')
    it.flags.set(file, (it.flags.get(file) ?? false) || pref)
    const key = r.kind === 'gnis' ? gnisKey(r.id) : r.kind === 'f55' ? fips55Key(r.id) : digits(r.id)
    if (!key) continue
    const m = by[r.kind]
    if (!m.has(key)) m.set(key, new Set())
    m.get(key).add(it)
  }
  return by
}

/** An item's one flag: the preferred one, else the only one, else the first
 *  by name (stable across runs). */
export function pickFlag(item) {
  const files = [...item.flags.keys()].sort()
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

/** A county subdivision (Census properties) → { item, file, via } or null. */
export function matchTown(p, by) {
  const viaGnis = agree(by.gnis.get(gnisKey(p.COUSUBNS)))
  if (viaGnis) return { ...viaGnis, via: 'GNIS' }
  const viaF55 = agree(by.f55.get(p.STATEFP + p.COUSUBFP))
  return viaF55 ? { ...viaF55, via: 'FIPS 55' } : null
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

/** The flag's rectangle [x, y, w, h] for a landmass box: the flag at its own
 *  proportions (`aspect` = width / height), as small as it can be while still
 *  covering the whole box, centred on it. Fixed in map units, so zooming never
 *  moves it. */
export function coverRect(box, aspect) {
  const w = box[2] - box[0], h = box[3] - box[1]
  const fw = Math.max(w, h * aspect)
  const fh = fw / aspect
  return [box[0] + (w - fw) / 2, box[1] + (h - fh) / 2, fw, fh]
}

/** Each polygon's group and each group's flag rectangle, for an area whose
 *  polygons' outer rings are `rings`. */
export function flagPlacement(rings, aspect, gap) {
  const boxes = rings.map(ringBox)
  const groups = landmassGroups(boxes, gap)
  const n = Math.max(-1, ...groups) + 1
  const gb = Array.from({ length: n }, () => [Infinity, Infinity, -Infinity, -Infinity])
  groups.forEach((gi, i) => { gb[gi] = unionBox(gb[gi], boxes[i]) })
  return { groups, rects: gb.map(b => coverRect(b, aspect)) }
}

// ── Commons file pages ───────────────────────────────────────────────────────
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

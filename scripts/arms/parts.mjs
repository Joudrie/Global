// Builds editable coats of arms for Flag Studio: public/arms-svg/<code>.svg
// and src/data/armsParts.ts, from the original SVG of each country's current
// arms on Wikimedia Commons (the files src/data/coatsOfArms.ts credits).
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/arms/parts.mjs
//   --offline     build from the cached originals only, never ask Wikimedia
//   --fetch-only  download the missing originals, build nothing
//   --only=AD,ES  rebuild just these files (src/data/armsParts.ts is left alone)
//   --why=AD      print the units and parts of these, for writing OVERRIDES
//   --keep-big    write files over the hard limits too (to see what's in them)
//
// 1. Download: Special:FilePath, cached in node_modules/.cache/arms-svg/
//    (resumable; 3–6 s between files, backing off on HTTP 429).
// 2. Sanitize (scripts/arms/svg.mjs): a whitelist of SVG elements and
//    attributes; no scripts, foreignObject, links, external references,
//    metadata, comments or editor namespaces. <style> rules and style=""
//    resolve to attributes, <use> is inlined, gradient chains are resolved,
//    and every shape carries its own fill and stroke ("#rrggbb", "none" or a
//    gradient), so recolouring is a plain replacement of values.
// 3. Tidy: single-child groups fold away, identical gradients merge, compound
//    paths split into their separate pieces, near-identical colours merge,
//    defaults and repeated attributes go.
// 4. Parts (partition below): the file's own groups first, then shapes
//    clustered on a coarse grid; 3–15 parts. Labels and ids name them ("Escudo"
//    → "Shield"), else "Part 1…". OVERRIDES name and split the best-known
//    arms by hand (checked by eye on a contact sheet).
// 5. Write: one line per part segment, <g data-part data-main data-bbox>, with
//    the part's own copies of the gradients it uses; coordinates rounded to
//    1/2000 of the size (coarser, up to 8×, for files over 300 KB) and long
//    runs of tiny curves refitted with fewer. The editing helpers in
//    src/utils/armsParts.ts rely on this shape.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CACHE_DIR = path.join(ROOT, 'node_modules/.cache/arms-svg')
const OFFLINE = process.argv.includes('--offline')
const FETCH_ONLY = process.argv.includes('--fetch-only')
const UA = 'GlobalioBuild/1.0 (https://globalio.app)'

const { COATS_OF_ARMS } = await import(path.join(ROOT, 'src/data/coatsOfArms.ts'))

// ── Download, cached and resumable ───────────────────────────────────────────
// Wikimedia throttles shared addresses (HTTP 429) in long bursts: a pause of
// 3–6 s between files, backing off to 20 s a try (or what Retry-After asks),
// and a file that still fails is left for the next run.
const sleep = ms => new Promise(r => setTimeout(r, ms))
const fileName = commons => decodeURIComponent(commons.replace(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, '')).replace(/_/g, ' ')
const cachePath = (code, file) => path.join(CACHE_DIR, `${code.toLowerCase()}-${crypto.createHash('sha1').update(file).digest('hex').slice(0, 10)}.svg`)

async function download(code, file) {
  const out = cachePath(code, file)
  if (fs.existsSync(out)) return out
  if (OFFLINE) return null
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, '_'))}`
  for (let attempt = 1; attempt <= 30; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(120_000) })
      .catch(err => ({ ok: false, status: 0, statusText: String(err), headers: new Headers(), text: async () => '' }))
    if (res.ok) {
      const text = await res.text()
      if (!/<svg[\s>]/.test(text.slice(0, 20000))) throw new Error(`${code}: not an SVG (${url})`)
      fs.mkdirSync(CACHE_DIR, { recursive: true })
      fs.writeFileSync(out + '.part', text)
      fs.renameSync(out + '.part', out) // never leave half a file in the cache
      await sleep(3000 + Math.random() * 3000)
      return out
    }
    if (![0, 429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${code}: HTTP ${res.status} ${url}`)
    const asked = Number(res.headers.get('retry-after'))
    const wait = asked > 0 && asked <= 120 ? asked : Math.min(20, 3 + 2 * attempt)
    process.stderr.write(`  ${code}: ${res.status || res.statusText}, retry ${attempt} in ${wait}s\n`)
    await sleep(wait * 1000)
  }
  process.stderr.write(`  ${code}: gave up for now (the next run resumes)\n`)
  return null
}

const originals = new Map()
const missing = []
for (const a of COATS_OF_ARMS) {
  const file = fileName(a.commons)
  if (!/\.svg$/i.test(file)) continue
  let p = null
  try { p = await download(a.code, file) } catch (err) { process.stderr.write(`  ${err.message}\n`) }
  if (p) originals.set(a.code, p)
  else missing.push(a.code)
}
console.log(`[arms-parts] ${originals.size} originals cached, ${missing.length} missing${missing.length ? ': ' + missing.join(' ') : ''}`)
if (FETCH_ONLY) process.exit(0)

// ── Build ────────────────────────────────────────────────────────────────────
const { sanitize, walk, shapeToSegs, parsePath, simplifyPath, dropRedundant, collapseGroups, flatten, formatPath, parseTransform, multiply, apply, scaleOf, formatMatrix, viewBoxOf, lengthOf, cleanLabel, colourDistance, textOf, refIdOf, SHAPES, IDENTITY } = await import('./svg.mjs')
const PUB = path.join(ROOT, 'public/arms-svg')
const OUT = path.join(ROOT, 'src/data/armsParts.ts')
const WHY = process.argv.find(a => a.startsWith('--why='))?.slice(6).toUpperCase().split(',') ?? []
const ONLY = process.argv.find(a => a.startsWith('--only='))?.slice(7).toUpperCase().split(',') ?? null
/**
 * Aim for files under MAX_BYTES: rounding gets coarser (up to 8×) until they
 * fit. The most detailed ones stay bigger; they ship if they are under both
 * hard limits (what a browser downloads is the gzipped size), else they are
 * skipped with the reason.
 */
const MAX_BYTES = 300 * 1024
const HARD_MAX_BYTES = 1536 * 1024
const HARD_MAX_GZIP = 300 * 1024
const MIN_PARTS = 3, MAX_PARTS = 15

// Geometry, in the root's user space (the original viewBox).
const boxArea = b => b ? Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]) : 0
const union = (a, b) => !a ? (b && [...b]) : !b ? [...a] : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]
const intersect = (a, b) => {
  if (!a || !b) return null
  const r = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]
  return r[2] > r[0] && r[3] > r[1] ? r : null
}
const addTo = (map, k, w) => map.set(k, (map.get(k) ?? 0) + w)
const newGeo = () => ({ box: null, ink: 0, leaves: 0, fills: new Map(), strokes: new Map() })
function mergeGeo(g, h) {
  g.box = union(g.box, h.box); g.ink += h.ink; g.leaves += h.leaves
  for (const [k, v] of h.fills) addTo(g.fills, k, v)
  for (const [k, v] of h.strokes) addTo(g.strokes, k, v)
  return g
}
function scaleGeo(g, f) {
  g.ink *= f
  for (const m of [g.fills, g.strokes]) for (const [k, v] of m) m.set(k, v * f)
}

function measurer(resources) {
  const stopsOf = ref => resources.get(ref)?.children.filter(c => c.name === 'stop').map(s => s.attrs['stop-color']) ?? []
  const paintColours = v => {
    const ref = refIdOf(v)
    if (ref) return stopsOf(ref)
    return v && v !== 'none' ? [v] : []
  }
  function clipBox(el, m, box) {
    const id = refIdOf(el.attrs['clip-path'])
    const clip = id && resources.get(id)
    let out = box
    if (clip) {
      let cm = m
      if (clip.attrs.clipPathUnits === 'objectBoundingBox' && box) cm = [box[2] - box[0], 0, 0, box[3] - box[1], box[0], box[1]]
      if (clip.attrs.transform) cm = multiply(cm, parseTransform(clip.attrs.transform))
      const g = newGeo()
      for (const c of clip.children) if (c.name) mergeGeo(g, measure(c, cm, {}, true))
      out = intersect(out, g.box)
    }
    const mid = refIdOf(el.attrs.mask)
    const mask = mid && resources.get(mid)
    if (mask && out) {
      const g = newGeo()
      const mm = mask.attrs.maskContentUnits === 'objectBoundingBox' && box ? [box[2] - box[0], 0, 0, box[3] - box[1], box[0], box[1]] : m
      for (const c of mask.children) if (c.name) mergeGeo(g, measure(c, mm, {}, true))
      out = intersect(out, g.box)
    }
    return out
  }
  function measure(el, ctm, ctx, geometryOnly = false) {
    const m = el.attrs.transform ? multiply(ctm, parseTransform(el.attrs.transform)) : ctm
    el.ctm = m
    const c = { ...ctx }
    if (el.attrs['font-size'] != null) c.fs = lengthOf(el.attrs['font-size']) || c.fs
    if (el.attrs['stroke-width'] != null) c.sw = lengthOf(el.attrs['stroke-width'])
    if (el.attrs['text-anchor'] != null) c.anchor = el.attrs['text-anchor']
    let g = newGeo()
    if (el.name === 'g' || el.name === 'svg') {
      for (const ch of el.children) if (ch.name) mergeGeo(g, measure(ch, m, c, geometryOnly))
    } else if (SHAPES.has(el.name)) {
      el.segs ??= shapeToSegs(el)
      const polys = flatten(el.segs).map(p => p.map(([x, y]) => apply(m, x, y)))
      let signed = 0, biggest = 0, perim = 0
      for (const p of polys) {
        let a = 0
        for (let k = 0; k < p.length; k++) {
          const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % p.length]
          a += x1 * y2 - x2 * y1
          if (k + 1 < p.length || p.closed) perim += Math.hypot(x2 - x1, y2 - y1)
          g.box = union(g.box, [x1, y1, x1, y1])
        }
        signed += a / 2
        biggest = Math.max(biggest, Math.abs(a / 2))
      }
      let area = Math.abs(signed)
      if (area < biggest * 0.1) area = biggest
      const fill = el.attrs.fill ?? 'none', stroke = el.attrs.stroke ?? 'none'
      const sw = (el.attrs['stroke-width'] != null ? lengthOf(el.attrs['stroke-width']) : c.sw ?? 1) * scaleOf(m)
      const fillW = fill !== 'none' || geometryOnly ? area * (Number(el.attrs['fill-opacity'] ?? 1)) : 0
      const strokeW = stroke !== 'none' ? perim * sw * Number(el.attrs['stroke-opacity'] ?? 1) : 0
      if (stroke !== 'none' && g.box) g.box = [g.box[0] - sw / 2, g.box[1] - sw / 2, g.box[2] + sw / 2, g.box[3] + sw / 2]
      const fc = paintColours(fill), sc = paintColours(stroke)
      for (const col of fc) addTo(g.fills, col, fillW / fc.length)
      for (const col of sc) addTo(g.strokes, col, strokeW / sc.length)
      g.ink = fillW + strokeW
      // Markers (stars set along a line) paint with their own shapes' colours.
      for (const k of ['marker-start', 'marker-mid', 'marker-end']) {
        const mk = el.attrs[k] && resources.get(refIdOf(el.attrs[k]))
        if (!mk) continue
        const w = perim * scaleOf(m) * 2
        g.ink += w
        walk(mk, e => { if (e.attrs?.fill && /^#/.test(e.attrs.fill)) addTo(g.fills, e.attrs.fill, w) })
      }
      g.leaves = 1
    } else if (el.name === 'text') {
      const fs = c.fs ?? 16
      const txt = textOf(el).trim()
      const num = v => lengthOf(String(v ?? '0').trim().split(/[\s,]+/)[0])
      let x = num(el.attrs.x), y = num(el.attrs.y)
      const first = el.children.find(ch => ch.name === 'tspan' && ch.attrs.x != null)
      if (first) { x = num(first.attrs.x); y = num(first.attrs.y ?? el.attrs.y) }
      const w = fs * 0.55 * txt.length
      const x0 = c.anchor === 'middle' ? x - w / 2 : c.anchor === 'end' ? x - w : x
      const pts = [[x0, y - fs * 0.8], [x0 + w, y - fs * 0.8], [x0, y + fs * 0.2], [x0 + w, y + fs * 0.2]].map(([px, py]) => apply(m, px, py))
      for (const [px, py] of pts) g.box = union(g.box, [px, py, px, py])
      g.ink = boxArea(g.box) * 0.3
      const col = el.attrs.fill && el.attrs.fill !== 'none' ? el.attrs.fill : null
      if (col) for (const k of paintColours(col)) addTo(g.fills, k, g.ink)
      g.leaves = 1
    } else if (el.name === 'image') {
      const x = lengthOf(el.attrs.x), y = lengthOf(el.attrs.y), w = lengthOf(el.attrs.width), h = lengthOf(el.attrs.height)
      for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => apply(m, a, b))) g.box = union(g.box, [px, py, px, py])
      g.ink = boxArea(g.box)
      g.leaves = 1
    }
    if (g.box && (el.attrs['clip-path'] || el.attrs.mask)) {
      const before = boxArea(g.box)
      g.box = clipBox(el, m, g.box)
      if (!geometryOnly) el.clip = g.box
      if (!g.box) g = newGeo()
      else if (before > 0) scaleGeo(g, Math.min(1, boxArea(g.box) / before))
    }
    if (!geometryOnly) el.geo = g
    return g
  }
  return measure
}

// Labels: the file's own names for groups (inkscape:label, ids, <title>),
// in English where a heraldic word is known.
const WORDS = {
  shield: 'Shield', escudo: 'Shield', escut: 'Shield', schild: 'Shield', ecu: 'Shield', écu: 'Shield', scudo: 'Shield', štít: 'Shield', щит: 'Shield', tarcza: 'Shield', blason: 'Shield', coat: 'Shield', arms: 'Shield',
  timbre: 'Crest', crest: 'Crest', cimier: 'Crest', helmet: 'Helmet', helm: 'Helmet', yelmo: 'Helmet', casque: 'Helmet',
  crown: 'Crown', corona: 'Crown', krone: 'Crown', couronne: 'Crown', coroa: 'Crown', koruna: 'Crown', korona: 'Crown', корона: 'Crown', coronet: 'Crown',
  muebles: 'Charges', charges: 'Charges', meubles: 'Charges', piezas: 'Ordinaries', pieces: 'Ordinaries',
  ornamentos: 'Ornaments', ornamento: 'Ornaments', ornaments: 'Ornaments', ornements: 'Ornaments', supporters: 'Supporters', tenantes: 'Supporters', soportes: 'Supporters', supports: 'Supporters',
  borde: 'Border', bordure: 'Border', bordura: 'Border', border: 'Border',
  lion: 'Lion', lions: 'Lions', león: 'Lion', leon: 'Lion', leones: 'Lions', löwe: 'Lion', loewe: 'Lion', leone: 'Lion', лев: 'Lion', lev: 'Lion',
  eagle: 'Eagle', águila: 'Eagle', aguila: 'Eagle', adler: 'Eagle', aigle: 'Eagle', aquila: 'Eagle', орёл: 'Eagle', орел: 'Eagle', orel: 'Eagle', orzeł: 'Eagle', condor: 'Condor', cóndor: 'Condor',
  castle: 'Castle', castillo: 'Castle', castelo: 'Castle', castelos: 'Castles', château: 'Castle', burg: 'Castle',
  cross: 'Cross', cruz: 'Cross', kreuz: 'Cross', croix: 'Cross', крест: 'Cross',
  star: 'Star', stars: 'Stars', estrella: 'Star', estrellas: 'Stars', stern: 'Star', étoile: 'Star', звезда: 'Star',
  sun: 'Sun', sol: 'Sun', sonne: 'Sun', soleil: 'Sun', moon: 'Moon', crescent: 'Crescent',
  motto: 'Motto', lema: 'Motto', divisa: 'Motto', devise: 'Motto', scroll: 'Scroll', ribbon: 'Ribbon', cinta: 'Ribbon', band: 'Ribbon', banner: 'Banner', label: 'Scroll', лента: 'Ribbon', стрічка: 'Ribbon', nastro: 'Ribbon', schriftband: 'Scroll',
  wreath: 'Wreath', laurel: 'Laurel', laurels: 'Laurels', laurier: 'Laurel', oak: 'Oak', olive: 'Olive', palm: 'Palm', wheat: 'Wheat', жито: 'Wheat', колосья: 'Wheat', trigo: 'Wheat',
  mantle: 'Mantle', manto: 'Mantle', mantel: 'Mantle', manteau: 'Mantle', pavilion: 'Pavilion', mantling: 'Mantling',
  flags: 'Flags', flag: 'Flag', banderas: 'Flags', bandera: 'Flag', drapeaux: 'Flags',
  collar: 'Collar', collier: 'Collar', collar_: 'Collar', order: 'Order', chain: 'Chain', chains: 'Chains', cadenas: 'Chains',
  cow: 'Cow', cows: 'Cows', vaca: 'Cow', vacas: 'Cows', bull: 'Bull', toro: 'Bull', ox: 'Ox',
  hand: 'Hand', hands: 'Hands', horse: 'Horse', dragon: 'Dragon', tree: 'Tree', mountain: 'Mountain', volcano: 'Volcano', ship: 'Ship', boat: 'Boat', anchor: 'Anchor',
  cog: 'Cog', gear: 'Cog', spear: 'Spear', spears: 'Spears', sword: 'Sword', swords: 'Swords', arrow: 'Arrow', arrows: 'Arrows', mitre: 'Mitre', mitra: 'Mitre', crozier: 'Crozier', báculo: 'Crozier', keys: 'Keys', key: 'Key', tiara: 'Tiara',
  background: 'Background', pozadí: 'Background', fondo: 'Background', field: 'Field', campo: 'Field',
  skjold: 'Shield', løve: 'Lion', гель: 'Carpet gul', звезды: 'Stars', звёзды: 'Stars', хлопок: 'Cotton', колос: 'Wheat',
}
/** Names are shown in American spelling ("Miter and crozier", "Center"), but a
 *  part's id stays the slug of the name as first built ("mitre-and-crozier",
 *  "centre"): saved designs and edits name parts by id. */
const US_SPELLING = { Mitre: 'Miter', Mitres: 'Miters', Centre: 'Center', Centres: 'Centers', Colour: 'Color', Colours: 'Colors', Grey: 'Gray', Armour: 'Armor', Sabre: 'Saber', Sabres: 'Sabers', Harbour: 'Harbor', Sceptre: 'Scepter' }
const usName = s => s.replace(/[A-Za-z]+/g, w => {
  const us = US_SPELLING[w[0].toUpperCase() + w.slice(1)]
  return !us ? w : w[0] === w[0].toUpperCase() ? us : us.toLowerCase()
})
/** Whole labels with an English name of their own. */
const PHRASES = { 'tara romaneasca': 'Wallachia', transilvania: 'Transylvania', olteniei: 'Oltenia', moldova: 'Moldavia' }
function translateLabel(s) {
  if (PHRASES[s.toLowerCase()]) return PHRASES[s.toLowerCase()]
  s = s.replace(/\s+l\s+r$/i, '').replace(/\s+(l|left)$/i, ', left').replace(/\s+(r|right)$/i, ', right')
  const words = s.split(/\s+/)
  const known = words.map(w => WORDS[w.toLowerCase()])
  if (words.length <= 3 && known.some(Boolean)) {
    // "Escudo 2" → "Shield"; "red ribbon" → "Red ribbon"; "Borde 3px" → "Border".
    const en = words.map((w, i) => known[i] ?? (/^\d|px$/.test(w) ? '' : w)).filter(Boolean).join(' ')
    return en.charAt(0).toUpperCase() + en.slice(1).toLowerCase()
  }
  return s.charAt(0).toUpperCase() + s.slice(1)
}
const labelOf = el => {
  for (const raw of [el.attrs['data-label'], el.attrs.id, el.attrs['data-ref']]) {
    const s = cleanLabel(raw)
    // A word of four letters or more, or a known one ("Sun"): not an id like "ADl".
    const words = s ? s.split(/\s+/) : []
    if (!words.some(w => w.length >= 4 || WORDS[w.toLowerCase()])) continue
    const known = words.some(w => WORDS[w.toLowerCase().replace(/\d+$/, '')]) || PHRASES[s.toLowerCase()]
    // Words written on the arms (text elements are labelled with their text).
    if (/^[\p{Lu}\s.,'’-]+$/u.test(s) && s.replace(/\W/g, '').length >= 4 && !known) return `Motto: ${s}`
    // Jokes, notes and foreign words nobody has translated: no name rather than a wrong one.
    if (/[()]/.test(s) || words.length > 4 || /^(reuse|copy|new|temp|test)$/i.test(s)) continue
    if (/[^\p{Script=Latin}\d\s.,'’-]/u.test(s) && !known) continue
    if (!/^(national emblem|coat of arms|emblem|arms|wappen|escudo de|armoiries)\b/i.test(s)) return translateLabel(s)
  }
  return null
}

// ── Parts ────────────────────────────────────────────────────────────────────
// 1. Units: the file's own groups. Groups that hold most of the design's ink
//    or shapes (layers, wrappers) open into their children, and so do
//    labelled groups whose children are labelled too.
// 2. Each unit is drawn onto a coarse grid (about 80 cells across), so the
//    rules below see shapes rather than boxes (a crozier is a thin diagonal,
//    not the square around it):
//    a. the same outline twice (a fill and its stroke) joins;
//    b. pieces of one thing join: shapes painted close together that touch or
//       partly overlap at a similar scale (a cow's body, legs and horns),
//       while a charge lying wholly on a bigger field stays apart from it;
//    c. repeats join: the same colour and size, side by side (stars, pallets);
//    d. specks (an eye, a dot of shading) join the part they lie on;
//    e. then the closest parts merge until there are at most MAX_PARTS.
const visibleKids = el => el.children.filter(c => c.name && c.geo?.box && c.geo.ink > 0)

function grid(content, G) {
  const W = content[2] - content[0], H = content[3] - content[1]
  const cell = Math.max(W, H) / G
  const gw = Math.max(1, Math.ceil(W / cell)), gh = Math.max(1, Math.ceil(H / cell))
  const cx = x => Math.floor((x - content[0]) / cell), cy = y => Math.floor((y - content[1]) / cell)
  function mark(m, x, y) { if (x >= 0 && y >= 0 && x < gw && y < gh) m[y * gw + x] = 1 }
  function line(m, x1, y1, x2, y2, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (cell * 0.5)))
    for (let k = 0; k <= steps; k++) {
      const x = cx(x1 + (x2 - x1) * k / steps), y = cy(y1 + (y2 - y1) * k / steps)
      if (r <= 0) mark(m, x, y)
      else for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) mark(m, x + dx, y + dy)
    }
  }
  function fill(m, polys, evenodd) {
    for (let row = 0; row < gh; row++) {
      const y = content[1] + (row + 0.5) * cell
      const xs = []
      for (const p of polys) for (let k = 0; k < p.length; k++) {
        const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % p.length]
        if ((y1 <= y) !== (y2 <= y)) xs.push([x1 + (y - y1) / (y2 - y1) * (x2 - x1), y2 > y1 ? 1 : -1])
      }
      xs.sort((a, b) => a[0] - b[0])
      let wind = 0
      for (let k = 0; k + 1 < xs.length; k++) {
        wind += evenodd ? 1 : xs[k][1]
        if (evenodd ? wind % 2 : wind) {
          const a = Math.max(0, Math.round((xs[k][0] - content[0]) / cell - 0.5)), b = Math.min(gw - 1, Math.round((xs[k + 1][0] - content[0]) / cell - 0.5))
          for (let x = a; x <= b; x++) m[row * gw + x] = 1
        }
      }
    }
  }
  /** The cells a unit paints. */
  function maskOf(el, clip) {
    const m = new Uint8Array(gw * gh)
    const draw = (e, box) => {
      const b = e.geo?.box && intersect(e.geo.box, box)
      if (!b) return
      if (e.name === 'g' || e.name === 'svg') { for (const c of e.children) if (c.name) draw(c, e.clip ? intersect(b, e.clip) ?? b : b); return }
      const sub = new Uint8Array(gw * gh)
      if (SHAPES.has(e.name)) {
        const polys = flatten(e.segs ?? shapeToSegs(e), 4).map(p => p.map(([x, y]) => apply(e.ctm, x, y)))
        if (e.attrs.fill && e.attrs.fill !== 'none') fill(sub, polys, e.attrs['fill-rule'] === 'evenodd')
        const sw = e.attrs.stroke && e.attrs.stroke !== 'none' ? (lengthOf(e.attrs['stroke-width'] ?? 1) || 1) * scaleOf(e.ctm) : 0
        const r = Math.floor(sw / cell / 2)
        for (const p of polys) for (let k = 0; k + 1 < p.length + (p.closed ? 1 : 0); k++) {
          const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % p.length]
          line(sub, x1, y1, x2, y2, r)
        }
      } else {
        for (let y = Math.max(0, cy(b[1])); y <= Math.min(gh - 1, cy(b[3])); y++) for (let x = Math.max(0, cx(b[0])); x <= Math.min(gw - 1, cx(b[2])); x++) sub[y * gw + x] = 1
      }
      // Clipping: keep the cells inside the clipped box.
      const x0 = Math.max(0, cx(b[0])), x1 = Math.min(gw - 1, cx(b[2])), y0 = Math.max(0, cy(b[1])), y1 = Math.min(gh - 1, cy(b[3]))
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (sub[y * gw + x]) m[y * gw + x] = 1
    }
    draw(el, clip)
    return m
  }
  return { gw, gh, cell, cx, cy, maskOf }
}

function partition(root, contentBox, why, code) {
  const total = boxArea(contentBox)
  const totalInk = root.geo.ink, totalLeaves = root.geo.leaves
  const isGroup = el => el.name === 'g' || el.name === 'svg'
  let units = [{ el: root, label: null }]
  const open = u => visibleKids(u.el).map(k => ({ el: k, label: labelOf(k), from: labelOf(u.el) ?? u.from }))
  for (let pass = 0; pass < 60; pass++) {
    let changed = false
    const next = []
    for (const u of units) {
      const el = u.el
      if (isGroup(el)) {
        const kids = visibleKids(el)
        const big = el.geo.ink > totalInk * 0.4 || (el.geo.leaves > totalLeaves * 0.5 && el.geo.ink > totalInk * 0.2)
        const labelledKids = kids.filter(k => labelOf(k)).length
        if (el === root || kids.length === 1 || (big && kids.length > 1 && (!u.label || labelledKids >= 2))) {
          next.push(...open(u)); changed = true; continue
        }
      }
      next.push(u)
    }
    units = next
    if (!changed) break
  }
  while (units.length < MIN_PARTS) {
    const g = units.filter(u => isGroup(u.el) && visibleKids(u.el).length > 1).sort((a, b) => b.el.geo.ink - a.el.geo.ink)[0]
    if (!g) break
    units.splice(units.indexOf(g), 1, ...open(g))
  }

  // Masks.
  const G = units.length > 3000 ? 48 : units.length > 1200 ? 64 : 80
  const R = grid(contentBox, G)
  const cells = R.gw * R.gh
  units.forEach((u, i) => {
    u.z = i
    let clip = contentBox
    for (let a = u.el.parent; a; a = a.parent) if (a.clip) clip = intersect(clip, a.clip) ?? clip
    u.box = intersect(u.el.geo.box, clip) ?? u.el.geo.box
    u.mask = R.maskOf(u.el, clip)
    u.cb = cellBox(u.mask)
    u.n = u.cb ? count(u.mask, u.cb) : 0
    u.ink = u.el.geo.ink
  })
  units = units.filter(u => u.n > 0)
  units.forEach((u, i) => { u.z = i })
  if (why) {
    const W = contentBox[2] - contentBox[0], H = contentBox[3] - contentBox[1]
    const f = b => [(b[0] - contentBox[0]) / W, (b[1] - contentBox[1]) / H, (b[2] - contentBox[0]) / W, (b[3] - contentBox[1]) / H].map(v => v.toFixed(2)).join(' ')
    for (const u of units) console.log(`   u${String(u.z).padStart(4)} ${u.el.name.padEnd(5)} leaves ${String(u.el.geo.leaves).padStart(4)} ink ${(100 * u.ink / totalInk).toFixed(2).padStart(6)}%  [${f(u.box)}]  ${[...u.el.geo.fills].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(' ') || 'stroke ' + [...u.el.geo.strokes.keys()].join(' ')} ${u.label ?? ''}`)
  }
  function cellBox(m) {
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1
    for (let y = 0; y < R.gh; y++) for (let x = 0; x < R.gw; x++) if (m[y * R.gw + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    return x1 < 0 ? null : [x0, y0, x1, y1]
  }
  function count(m, b) { let n = 0; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) n += m[y * R.gw + x]; return n }
  const both = (a, b) => {
    const x0 = Math.max(a.cb[0], b.cb[0]), y0 = Math.max(a.cb[1], b.cb[1]), x1 = Math.min(a.cb[2], b.cb[2]), y1 = Math.min(a.cb[3], b.cb[3])
    let n = 0
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) n += a.mask[y * R.gw + x] & b.mask[y * R.gw + x]
    return n
  }
  const touches = (a, b) => {
    if (a.cb[0] > b.cb[2] + 1 || b.cb[0] > a.cb[2] + 1 || a.cb[1] > b.cb[3] + 1 || b.cb[1] > a.cb[3] + 1) return false
    const x0 = Math.max(a.cb[0], b.cb[0] - 1), y0 = Math.max(a.cb[1], b.cb[1] - 1), x1 = Math.min(a.cb[2], b.cb[2] + 1), y1 = Math.min(a.cb[3], b.cb[3] + 1)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!a.mask[y * R.gw + x]) continue
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy
        if (X >= 0 && Y >= 0 && X < R.gw && Y < R.gh && b.mask[Y * R.gw + X]) return true
      }
    }
    return false
  }
  const mainColour = u => [...u.el.geo.fills].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...u.el.geo.strokes].sort((a, b) => b[1] - a[1])[0]?.[0]
  for (const u of units) u.colour = mainColour(u)

  // Clusters: union-find over units, each cluster with its own mask.
  const parent = units.map((_, i) => i)
  const find = i => parent[i] === i ? i : (parent[i] = find(parent[i]))
  const C = units.map(u => ({ mask: u.mask, cb: u.cb, n: u.n, ink: u.ink, label: u.label, zmin: u.z, zmax: u.z, box: u.box, colour: u.colour, size: 1 }))
  const join = (i, j, rule) => {
    let a = find(i), b = find(j)
    if (a === b) return false
    const A = C[a], B = C[b]
    if (A.label && B.label && A.label !== B.label) return false
    if (a > b) [a, b] = [b, a]
    parent[b] = a
    const X = C[a], Y = C[b]
    const mask = new Uint8Array(cells)
    for (let k = 0; k < cells; k++) mask[k] = X.mask[k] | Y.mask[k]
    X.mask = mask
    X.cb = [Math.min(X.cb[0], Y.cb[0]), Math.min(X.cb[1], Y.cb[1]), Math.max(X.cb[2], Y.cb[2]), Math.max(X.cb[3], Y.cb[3])]
    X.n = count(mask, X.cb); X.ink += Y.ink; X.label ??= Y.label; X.zmin = Math.min(X.zmin, Y.zmin); X.zmax = Math.max(X.zmax, Y.zmax)
    X.box = union(X.box, Y.box); X.size += Y.size
    if (Y.ink > X.ink - Y.ink) X.colour = Y.colour
    if (why === 'verbose') console.log(`    join ${rule} u${i} u${j}`)
    return true
  }
  const near = (i, j) => {
    const A = units[i].cb, B = units[j].cb
    return !(A[0] > B[2] + 1 || B[0] > A[2] + 1 || A[1] > B[3] + 1 || B[1] > A[3] + 1)
  }
  const n = units.length
  const backdrop = c => c.n > cells * 0.3
  // a. The same outline twice.
  const byX = units.map((_, i) => i).sort((i, j) => units[i].cb[0] - units[j].cb[0])
  for (let s = 0; s < n; s++) {
    const i = byX[s], a = units[i]
    for (let t = s + 1; t < n; t++) {
      const j = byX[t], b = units[j]
      if (b.cb[0] > a.cb[2]) break
      if (Math.max(a.n, b.n) > Math.min(a.n, b.n) * 1.6) continue
      const k = both(a, b)
      if (k / (a.n + b.n - k) > 0.8) join(i, j, 'same')
    }
  }
  // a2. Line art (shapes with a stroke and no fill: outlines, contour lines)
  //     joins the topmost filled shape it is drawn on.
  const filled = u => u.el.geo.fills.size > 0
  for (let j = 0; j < n; j++) {
    const o = units[j]
    if (filled(o) || !o.el.geo.strokes.size) continue
    for (let i = j - 1; i >= 0; i--) {
      const f = units[i]
      if (!filled(f) || !near(i, j)) continue
      if (both(f, o) / o.n >= 0.6) { join(i, j, 'lineart'); break }
    }
  }
  // b. Pieces of one thing, painted close together.
  const WINDOW = 4
  for (let i = 0; i < n; i++) for (let j = i + 1; j < Math.min(n, i + 1 + WINDOW); j++) {
    const a = units[i], b = units[j]
    if (!near(i, j)) continue
    const A = C[find(i)], B = C[find(j)]
    if (A === B || backdrop(A) || backdrop(B)) continue
    const k = both(a, b)
    const small = Math.min(a.n, b.n), large = Math.max(a.n, b.n)
    const onTop = k / b.n // later shape lying on the earlier one
    if (onTop > 0.85 && b.n < a.n * 0.6) continue // a charge on a field (or a detail: step d)
    if (k === 0 && !touches(a, b)) continue
    if (large > small * 12) continue
    if ((A.n + B.n) > cells * 0.3) continue
    join(i, j, 'piece')
  }
  // c. Repeats: the same colour and size, side by side.
  const roots = () => [...new Set(units.map((_, i) => find(i)))]
  for (let pass = 0; pass < 3; pass++) {
    const rs = roots()
    for (let x = 0; x < rs.length; x++) for (let y = x + 1; y < rs.length; y++) {
      const A = C[find(rs[x])], B = C[find(rs[y])]
      if (A === B || !A.colour || A.colour !== B.colour) continue
      if (Math.max(A.n, B.n) > Math.min(A.n, B.n) * 2.5 || backdrop(A) || backdrop(B)) continue
      if (Math.abs(A.zmin - B.zmin) > 8 && Math.abs(A.zmax - B.zmax) > 8) continue
      const gap = Math.max(0, Math.max(A.cb[0], B.cb[0]) - Math.min(A.cb[2], B.cb[2]), Math.max(A.cb[1], B.cb[1]) - Math.min(A.cb[3], B.cb[3]))
      const span = Math.max(A.cb[2] - A.cb[0], A.cb[3] - A.cb[1], B.cb[2] - B.cb[0], B.cb[3] - B.cb[1]) + 1
      if (gap > span * 1.2) continue
      if (A.n + B.n > cells * 0.25) continue
      join(rs[x], rs[y], 'repeat')
    }
  }
  // Clusters as lists of units.
  let clusters = new Map()
  units.forEach((u, i) => {
    const r = find(i)
    if (!clusters.has(r)) clusters.set(r, { ...C[r], units: [] })
    clusters.get(r).units.push(u)
  })
  clusters = [...clusters.values()]
  const cboth = (a, b) => both(a, b)
  const merge = (a, b) => {
    const mask = new Uint8Array(cells)
    for (let k = 0; k < cells; k++) mask[k] = a.mask[k] | b.mask[k]
    a.mask = mask
    a.cb = [Math.min(a.cb[0], b.cb[0]), Math.min(a.cb[1], b.cb[1]), Math.max(a.cb[2], b.cb[2]), Math.max(a.cb[3], b.cb[3])]
    a.n = count(mask, a.cb); a.units.push(...b.units); a.box = union(a.box, b.box); a.ink += b.ink; a.label ??= b.label
    a.zmin = Math.min(a.zmin, b.zmin); a.zmax = Math.max(a.zmax, b.zmax)
    clusters.splice(clusters.indexOf(b), 1)
  }
  // d. Specks join what they lie on (the topmost part beneath them), else
  //    what they touch.
  const speck = c => c.n < cells * 0.012 && c.ink < totalInk * 0.01
  for (;;) {
    const t = clusters.filter(speck).sort((a, b) => a.ink - b.ink)[0]
    if (!t || clusters.length <= MIN_PARTS) break
    const others = clusters.filter(c => c !== t && !(c.label && t.label && c.label !== t.label))
    let host = null, best = -1
    for (const c of others) {
      const k = cboth(t, c)
      const s = k / t.n + (c.zmin < t.zmin ? 0.01 * (c.zmax / (n || 1)) : 0) - (backdrop(c) ? 0.3 : 0)
      if (k && s > best) { best = s; host = c }
    }
    if (!host) {
      const cxm = (t.cb[0] + t.cb[2]) / 2, cym = (t.cb[1] + t.cb[3]) / 2
      const dist = c => Math.hypot(Math.max(0, c.cb[0] - cxm, cxm - c.cb[2]), Math.max(0, c.cb[1] - cym, cym - c.cb[3]))
      host = others.sort((a, b) => dist(a) - dist(b))[0]
    }
    if (!host) break
    merge(host, t)
  }
  // e. At most MAX_PARTS: merge the closest pair (touching or overlapping,
  //    painted close together), never two differently labelled ones.
  const affinity = (a, b) => {
    if (a.label && b.label && a.label !== b.label) return -10
    const k = cboth(a, b)
    const small = Math.min(a.n, b.n)
    let s = k / small
    if (!k) {
      const gap = Math.max(0, Math.max(a.cb[0], b.cb[0]) - Math.min(a.cb[2], b.cb[2]), Math.max(a.cb[1], b.cb[1]) - Math.min(a.cb[3], b.cb[3]))
      s = 0.4 - gap / Math.max(R.gw, R.gh) * 2
    }
    if (backdrop(a) || backdrop(b)) s -= 0.5
    // Small things merge first.
    s -= (a.n + b.n) / cells
    return s
  }
  while (clusters.length > MAX_PARTS) {
    let best = null
    for (let i = 0; i < clusters.length; i++) for (let j = i + 1; j < clusters.length; j++) {
      const s = affinity(clusters[i], clusters[j])
      if (!best || s > best.s) best = { s, i, j }
    }
    if (!best) break
    merge(clusters[best.i], clusters[best.j])
  }
  for (const c of clusters) {
    c.units.sort((a, b) => a.z - b.z)
    c.z = c.units[0].z
    c.box = c.units.reduce((b, u) => union(b, u.box), null)
    c.area = Math.max(boxArea(c.box), 1e-9)
    if (!c.label) {
      const from = c.units.map(u => u.from).filter(Boolean)
      if (from.length === c.units.length && new Set(from).size === 1 && clusters.filter(d => d.units.some(u => u.from === from[0])).length === 1) c.label = from[0]
    }
    delete c.mask
  }
  clusters.sort((a, b) => a.z - b.z)
  clusters = applyOverrides(code, clusters, units, R, contentBox)
  for (const u of units) delete u.mask
  if (why) {
    console.log(`  units ${units.length} (grid ${R.gw}×${R.gh}) → clusters ${clusters.length}`)
    const W = contentBox[2] - contentBox[0], H = contentBox[3] - contentBox[1]
    for (const c of clusters) {
      const cols = new Map()
      for (const u of c.units) addTo(cols, u.colour, u.ink)
      const b = c.box
      console.log(`   c ${String(c.units.length).padStart(4)} units  ink ${(100 * c.ink / totalInk).toFixed(1).padStart(5)}%  [${[(b[0] - contentBox[0]) / W, (b[1] - contentBox[1]) / H, (b[2] - contentBox[0]) / W, (b[3] - contentBox[1]) / H].map(v => v.toFixed(2)).join(' ')}]  ${c.name ?? c.label ?? ''}  ${[...cols].sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]).join(' ')}`)
    }
  }
  return clusters
}

// ── Writing ──────────────────────────────────────────────────────────────────
const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/[\r\n\t]+/g, ' ')
const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\s+/g, ' ')
const SKIP_ATTRS = new Set(['id', 'data-label', 'data-ref'])
const SHAPE_GEOMETRY = new Set(['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points', 'pathLength'])
const PAINT_SERVERS = new Set(['linearGradient', 'radialGradient', 'pattern'])
const REF_ATTRS = ['fill', 'stroke', 'clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end', 'href']
const short = v => {
  const n = Number(v)
  return String(v).trim() !== '' && Number.isFinite(n) ? String(Number(n.toPrecision(5))).replace(/^(-?)0\./, '$1.') : v
}

/** Merges near-identical colours (#fedd00 and #fcd900) into the most used one. */
function snapColours(root, resources) {
  const weight = new Map()
  for (const [k, v] of root.geo.fills) addTo(weight, k, v)
  for (const [k, v] of root.geo.strokes) addTo(weight, k, v)
  const centres = []
  const map = new Map()
  for (const [c] of [...weight].sort((a, b) => b[1] - a[1])) {
    const near = centres.find(x => colourDistance(x, c) <= 10)
    if (near) map.set(c, near); else centres.push(c)
  }
  const fix = el => {
    for (const k of ['fill', 'stroke', 'stop-color']) if (map.has(el.attrs[k])) el.attrs[k] = map.get(el.attrs[k])
  }
  walk(root, fix)
  for (const r of resources.values()) walk(r, fix)
  return map.size
}

function writer(resources, tol, baseTol = tol) {
  const decOf = el => {
    const local = tol / scaleOf(el.ctm ?? IDENTITY)
    return Math.max(0, Math.min(5, Math.ceil(Math.log10(0.5 / local))))
  }
  let common = null
  function attrs(el, rename, shape) {
    let out = ''
    for (const [k, v0] of Object.entries(el.attrs)) {
      if (SKIP_ATTRS.has(k) || (shape && SHAPE_GEOMETRY.has(k))) continue
      if (k === 'fill' && common && v0 === common && (shape || el.name === 'text')) continue
      let v = v0
      if (REF_ATTRS.includes(k) && (k === 'href' ? /^\s*#/.test(v) : /url\(/.test(v))) {
        const id = refIdOf(v, k === 'href')
        if (!id) continue
        v = k === 'href' ? `#${rename(id)}` : `url(#${rename(id)})`
      } else if (k === 'transform' || k === 'gradientTransform' || k === 'patternTransform') {
        v = formatMatrix(parseTransform(v))
        if (!v) continue
      } else if (k !== 'href') v = short(v)
      out += ` ${k}="${escAttr(v)}"`
    }
    return out
  }
  function element(el, rename) {
    if (el.text != null) return escText(el.text)
    if (SHAPES.has(el.name)) {
      // Too small to see at this precision: a dot under `tol` both ways.
      const gb = el.geo?.box
      if (gb && gb[2] - gb[0] < tol && gb[3] - gb[1] < tol) return ''
      el.segs ??= shapeToSegs(el)
      const local = tol / scaleOf(el.ctm ?? IDENTITY)
      // Never a path with markers: they sit on its vertices.
      const marked = ['marker-start', 'marker-mid', 'marker-end'].some(k => el.attrs[k])
      // Coarser tries round harder, but a shape is never simplified by more
      // than 2% of its own size (or the first try's tolerance): letters keep
      // their shape while big outlines lose their wobbles.
      const sc = scaleOf(el.ctm ?? IDENTITY)
      const size = gb ? Math.min(gb[2] - gb[0], gb[3] - gb[1]) / sc : Infinity
      const simp = Math.min(local, Math.max(baseTol / sc, size * 0.02)) * 0.75
      if (el.simplified?.tol !== simp) el.simplified = { tol: simp, segs: marked ? el.segs : simplifyPath(el.segs, simp) }
      return `<path d="${formatPath(el.simplified.segs, decOf(el))}"${attrs(el, rename, true)}/>`
    }
    const inner = el.children.map(c => element(c, rename)).join('')
    if (el.name === 'g' && !inner) return ''
    const a = attrs(el, rename, false)
    if (el.name === 'g' && !a) return inner
    return inner || el.name === 'text' ? `<${el.name}${a}>${inner}</${el.name}>` : `<${el.name}${a}/>`
  }
  /** Every resource a subtree points at, directly or through other resources. */
  function refsOf(el, into = new Set()) {
    walk(el, e => {
      for (const k of REF_ATTRS) {
        const id = e.attrs[k] ? refIdOf(e.attrs[k], k === 'href') : null
        if (id && resources.has(id) && !into.has(id)) { into.add(id); refsOf(resources.get(id), into) }
      }
    })
    return into
  }
  /** Leaves painted `fill` inherit it from the part's line instead. */
  const withCommon = (fill, fn) => { common = fill; try { return fn() } finally { common = null } }
  return { element, refsOf, withCommon }
}
/** The fill most of a segment's shapes use, when it is worth hoisting. */
function commonFill(units) {
  const n = new Map()
  for (const u of units) walk(u.el, e => { if ((SHAPES.has(e.name) || e.name === 'text') && /^#/.test(e.attrs.fill ?? '')) addTo(n, e.attrs.fill, 1) })
  const best = [...n].sort((a, b) => b[1] - a[1])[0]
  return best && best[1] >= 3 ? best[0] : null
}

/**
 * Splits compound paths into their separate pieces (optimizers merge every
 * shape of one colour into one path: the crozier and the field beside it).
 * Only pieces whose boxes don't overlap, so holes stay with their outline and
 * the drawing is unchanged; never paths whose paint or effects depend on
 * their own box (gradients, clips, masks, filters, markers).
 */
function splitCompounds(root) {
  let made = 0
  walk(root, g => {
    if (g.name !== 'g' && g.name !== 'svg') return
    const out = []
    for (const el of g.children) {
      if (el.name !== 'path' || /url\(/.test((el.attrs.fill ?? '') + (el.attrs.stroke ?? '')) || ['clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end'].some(k => el.attrs[k])) { out.push(el); continue }
      const segs = parsePath(el.attrs.d)
      const subs = []
      let cur = null, sx = 0, sy = 0, x = 0, y = 0
      for (const sg of segs) {
        if (sg.c === 'M') { cur = [sg]; subs.push(cur); sx = x = sg.x; sy = y = sg.y; continue }
        if (!cur) { cur = [{ c: 'M', x: sx, y: sy }]; subs.push(cur) }
        cur.push(sg)
        if (sg.c === 'Z') { x = sx; y = sy; cur = null } else { x = sg.x; y = sg.y }
      }
      if (subs.length < 2 || subs.length > 400) { out.push(el); continue }
      const boxes = subs.map(sp => { let b = null; for (const p of flatten(sp, 4)) for (const [px, py] of p) b = union(b, [px, py, px, py]); return b })
      const par = subs.map((_, i) => i)
      const find = i => par[i] === i ? i : (par[i] = find(par[i]))
      const order = subs.map((_, i) => i).sort((i, j) => boxes[i][0] - boxes[j][0])
      for (let a = 0; a < order.length; a++) for (let b = a + 1; b < order.length; b++) {
        const A = boxes[order[a]], B = boxes[order[b]]
        if (B[0] > A[2]) break
        if (B[1] <= A[3] && A[1] <= B[3]) par[find(order[b])] = find(order[a])
      }
      const groups = new Map()
      subs.forEach((sp, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(...sp) })
      if (groups.size < 2 || groups.size > 120) { out.push(el); continue }
      for (const part of groups.values()) out.push({ name: 'path', attrs: { ...el.attrs, d: undefined }, children: [], parent: g, segs: part })
      made += groups.size - 1
    }
    g.children = out
  })
  return made
}

/** Identical gradients (same stops, same geometry) become one. */
function dedupeGradients(root, resources) {
  const first = new Map(), alias = new Map()
  for (const [id, r] of resources) {
    if (r.name !== 'linearGradient' && r.name !== 'radialGradient') continue
    const key = r.name + JSON.stringify(Object.entries(r.attrs).filter(([k]) => k !== 'id').sort()) + JSON.stringify(r.children.map(c => c.attrs))
    if (first.has(key)) alias.set(id, first.get(key)); else first.set(key, id)
  }
  if (!alias.size) return 0
  const fix = el => {
    for (const k of ['fill', 'stroke']) {
      const id = el.attrs[k] && refIdOf(el.attrs[k])
      if (id && alias.has(id)) el.attrs[k] = `url(#${alias.get(id)})`
    }
  }
  walk(root, fix)
  for (const r of resources.values()) walk(r, fix)
  for (const id of alias.keys()) resources.delete(id)
  return alias.size
}

function build(arms, text, why) {
  const { root, resources, warnings } = sanitize(text)
  collapseGroups(root)
  dedupeGradients(root, resources)
  splitCompounds(root)
  dropRedundant(root)
  for (const r of resources.values()) dropRedundant(r)
  const measure = measurer(resources)
  measure(root, IDENTITY, {})
  if (snapColours(root, resources)) measure(root, IDENTITY, {})
  const vb = viewBoxOf(root) ?? (root.attrs.width && root.attrs.height ? [0, 0, lengthOf(root.attrs.width), lengthOf(root.attrs.height)] : null)
  const vbBox = vb && [vb[0], vb[1], vb[0] + vb[2], vb[1] + vb[3]]
  let content = vb ? intersect(root.geo.box, vbBox) : root.geo.box
  if (!content) throw new Error('nothing inside the viewBox')
  const pad = Math.max(content[2] - content[0], content[3] - content[1]) * 0.005
  content = [content[0] - pad, content[1] - pad, content[2] + pad, content[3] + pad]
  if (vb) content = intersect(content, vbBox) ?? content
  const clusters = partition(root, content, why, arms.code)

  // Names and ids.
  const used = new Set()
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part'
  let unnamed = 0
  const parts = clusters.map(c => {
    const name = c.name ?? c.label ?? `Part ${++unnamed}`
    let id = slug(name), k = 2
    while (used.has(id)) id = `${slug(name)}-${k++}`
    used.add(id)
    const geo = c.units.reduce((g, u) => mergeGeo(g, u.el.geo), newGeo())
    const fill = [...geo.fills].sort((a, b) => b[1] - a[1])
    const all = new Map(geo.fills)
    for (const [k2, v] of geo.strokes) addTo(all, k2, v)
    const main = fill[0]?.[0] ?? [...all].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#000000'
    const fills = [main, ...[...all].sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(x => x !== main)].slice(0, 16)
    const box = intersect(c.box, content) ?? c.box
    return { id, name, cluster: c, main, fills, box }
  })
  if (new Set(parts.map(p => p.name)).size !== parts.length) {
    // "Lion", "Lion" → "Lion 1", "Lion 2".
    const count = new Map()
    for (const p of parts) count.set(p.name, (count.get(p.name) ?? 0) + 1)
    const seen = new Map()
    for (const p of parts) if (count.get(p.name) > 1) { const k2 = (seen.get(p.name) ?? 0) + 1; seen.set(p.name, k2); p.name = `${p.name} ${k2}` }
  }

  // Segments: a part's units in paint order; a unit moves back to its part's
  // last segment when nothing it would jump over overlaps it.
  const all = parts.flatMap((p, pi) => p.cluster.units.map(u => ({ u, pi }))).sort((a, b) => a.u.z - b.u.z)
  const segments = []
  for (const it of all) {
    let host = -1
    for (let k = segments.length - 1; k >= 0; k--) {
      if (segments[k].pi === it.pi) { host = k; break }
      if (intersect(segments[k].box, it.u.box)) break
    }
    if (host >= 0) { segments[host].units.push(it.u); segments[host].box = union(segments[host].box, it.u.box) }
    else segments.push({ pi: it.pi, units: [it.u], box: it.u.box })
  }

  const round = (v, step) => Math.round(v / step) * step
  // Edges rounded, so a box never pokes out of the viewBox by a rounding step.
  const box4 = (b, dec) => { const r = b.map(v => Number(v.toFixed(dec))); return [r[0], r[1], Number((r[2] - r[0]).toFixed(dec)), Number((r[3] - r[1]).toFixed(dec))] }
  let tol = Math.max(content[2] - content[0], content[3] - content[1]) / 2000
  const baseTol = tol
  for (let attempt = 0; ; attempt++) {
    const vbDec = Math.max(0, Math.ceil(Math.log10(1 / tol)))
    const { element, refsOf, withCommon } = writer(resources, tol, baseTol)
    // Resource ids: paint servers a part uses are copied into that part (so
    // recolouring a part recolours its gradients); the rest are shared.
    const globalIds = new Map(), partIds = parts.map(() => new Map())
    // What each part points at: its shapes, and the ancestor groups copied
    // around them (a clip path on a wrapper).
    const partRefs = parts.map(p => {
      const s = new Set()
      for (const u of p.cluster.units) {
        refsOf(u.el, s)
        for (let an = u.el.parent; an && an !== root; an = an.parent) refsOf({ name: 'g', attrs: an.attrs, children: [] }, s)
      }
      return s
    })
    const shared = new Set()
    for (const refs of partRefs) for (const id of refs) if (!PAINT_SERVERS.has(resources.get(id).name)) for (const r of refsOf(resources.get(id))) shared.add(r)
    for (const refs of partRefs) for (const id of refs) if (!PAINT_SERVERS.has(resources.get(id).name)) shared.add(id)
    let rn = 0
    for (const id of shared) globalIds.set(id, `r${rn++}`)
    partRefs.forEach((refs, pi) => { let k = 0; for (const id of refs) if (PAINT_SERVERS.has(resources.get(id).name)) partIds[pi].set(id, `p${pi}g${k++}`) })
    const renamer = pi => id => partIds[pi]?.get(id) ?? globalIds.get(id) ?? id
    const defsOf = (ids, rename) => [...ids].map(id => { const r = resources.get(id); const saved = r.attrs.id; const s = element({ ...r, attrs: { ...r.attrs, id: undefined } }, rename).replace(/^<(\w+)/, `<$1 id="${rename(id)}"`); r.attrs.id = saved; return s }).join('')
    const lines = []
    const rootAttrs = Object.entries(root.attrs).filter(([k]) => !['viewBox', 'width', 'height', 'x', 'y', 'preserveAspectRatio', 'id', 'data-label', 'data-ref', 'transform', 'opacity', 'clip-path', 'mask', 'filter', 'display'].includes(k)).map(([k, v]) => ` ${k}="${escAttr(short(v))}"`).join('')
    const vbOut = box4(content, vbDec)
    lines.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbOut.join(' ')}" width="${Math.round(vbOut[2])}" height="${Math.round(vbOut[3])}"${rootAttrs}>`)
    if (shared.size) lines.push(`<defs>${defsOf(shared, id => globalIds.get(id) ?? id)}</defs>`)
    const firstSeg = new Set()
    for (const seg of segments) {
      const p = parts[seg.pi]
      const rename = renamer(seg.pi)
      let inner = ''
      if (!firstSeg.has(seg.pi)) {
        firstSeg.add(seg.pi)
        const own = [...partIds[seg.pi].keys()]
        if (own.length) inner += `<defs>${defsOf(own, rename)}</defs>`
      }
      // Each unit inside copies of its ancestor groups (transforms, clips,
      // opacity), shared between consecutive units of the segment.
      const fill = commonFill(seg.units)
      let open = []
      for (const u of seg.units) {
        const chain = []
        for (let a = u.el.parent; a && a !== root; a = a.parent) chain.unshift(a)
        let k = 0
        while (k < open.length && k < chain.length && open[k].el === chain[k]) k++
        for (let q = open.length - 1; q >= k; q--) if (open[q].tag) inner += '</g>'
        open = open.slice(0, k)
        for (; k < chain.length; k++) {
          const attrText = element({ name: 'g', attrs: chain[k].attrs, children: [{ text: 'x' }] }, rename).replace(/>x<\/g>$/, '>').replace(/^x$/, '')
          const tag = attrText.startsWith('<g')
          if (tag) inner += attrText
          open.push({ el: chain[k], tag })
        }
        inner += withCommon(fill, () => element(u.el, rename))
      }
      for (let q = open.length - 1; q >= 0; q--) if (open[q].tag) inner += '</g>'
      const bb = box4(p.box, vbDec).join(' ')
      lines.push(`<g data-part="${p.id}" data-main="${p.main}" data-bbox="${bb}"${fill ? ` fill="${fill}"` : ''}>${inner}</g>`)
    }
    lines.push('</svg>')
    const svg = lines.join('\n') + '\n'
    const bytes = Buffer.byteLength(svg)
    if (bytes <= MAX_BYTES || attempt >= 3) {
      const gz = zlib.gzipSync(svg, { level: 9 }).length
      if ((bytes > HARD_MAX_BYTES || gz > HARD_MAX_GZIP) && !process.argv.includes('--keep-big')) return { skip: `the vector file is too detailed for the web: ${Math.round(bytes / 1024)} KB (${Math.round(gz / 1024)} KB gzipped) after rounding; the limits are ${Math.round(HARD_MAX_BYTES / 1024)} KB and ${Math.round(HARD_MAX_GZIP / 1024)} KB gzipped` }
      return {
        svg, bytes, gzip: gz, warnings, coarse: attempt,
        viewBox: vbOut,
        parts: parts.map(p => ({ id: p.id, name: usName(p.name), bbox: box4(p.box, vbDec), fills: p.fills })),
        segments: segments.length,
      }
    }
    tol *= 2
  }
}

// ── Human names (checked by eye on the contact sheet) ───────────────────────
// Points and boxes are fractions of the coat of arms' viewBox (0,0 top left;
// 1,1 bottom right).
//   take:  [name, [x0, y0, x1, y1], colours?]: every shape lying inside the
//          box (and, when colours are given, mainly painted one of them; or
//          { in, not, filled, min, whole }: in those colours, not in those,
//          with a fill, a box at least `min` of the take's; `whole` never
//          opens groups)
//          becomes that part, taken
//          from the parts it was in; so a charge can leave the field it was
//          merged with. Groups that straddle the box open up. The smallest
//          box wins a shape (ties: the first listed).
//   merge: [point, point…]: the parts painted at those points join the first.
//   names: [name, point]: the part painted on top at that point takes the name.
// Every part of an overridden coat of arms must end up named.
const OVERRIDES = {
  AD: {
    take: [
      ['Frame', [0, 0, 1, 1], ['#c6aa76', '#713f2a', '#c7b37f']],
      ['Motto', [0.1, 0.7, 0.9, 0.88], { in: ['#713f2a'], filled: true }],
      ['Frame', [0.2, 0.17, 0.8, 0.76], ['#713f2a']], // the quarters' outlines
      ['Top-left quarter', [0.2, 0.18, 0.5, 0.47], ['#d52b1e']],
      ['Mitre and crozier', [0.2, 0.18, 0.5, 0.47], ['#ffffff', '#fedd00']],
      ['Top-right quarter', [0.48, 0.18, 0.8, 0.47], ['#fedd00']],
      ['Stripes, top right', [0.48, 0.18, 0.8, 0.47], ['#d52b1e']],
      ['Bottom-left quarter', [0.2, 0.45, 0.5, 0.76], ['#fedd00']],
      ['Stripes, bottom left', [0.2, 0.45, 0.5, 0.76], ['#d52b1e']],
      ['Bottom-right quarter', [0.48, 0.45, 0.8, 0.76], ['#fedd00']],
      ['Cows', [0.5, 0.45, 0.8, 0.76], ['#d52b1e', '#005eb8']],
    ],
  },
  ES: {
    take: [
      ['Crown', [0.2, 0, 0.8, 0.385]],
      ['Pillars of Hercules', [0, 0.27, 0.25, 1]],
      ['Pillars of Hercules', [0.75, 0.27, 1, 1]],
      ['Motto ribbon', [0, 0.5, 0.27, 0.87], { not: ['#c3c3c3', '#ffffff'] }],
      ['Motto ribbon', [0.73, 0.5, 1, 0.87], { not: ['#c3c3c3', '#ffffff'] }],
      ['Shield', [0.22, 0.35, 0.78, 1.01]],
      ['Castle', [0.24, 0.38, 0.5, 0.66], ['#a07e00', '#0044ad', '#000000', '#2b1100']],
      ['Lion', [0.5, 0.38, 0.77, 0.66], ['#da5aad', '#a07e00', '#b50027', '#000000', '#2b1100', '#0044ad']],
      ['Stripes of Aragon', [0.24, 0.65, 0.5, 1], ['#a07e00', '#b50027']],
      ['Chains of Navarre', [0.5, 0.65, 0.77, 1], ['#a07e00', '#046d44', '#000000', '#2b1100']],
      ['Pomegranate', [0.42, 0.88, 0.58, 1]],
      ['Bourbon shield', [0.4, 0.55, 0.6, 0.77]],
    ],
  },
  PT: {
    take: [
      ['Laurel branches', [0, 0, 1, 1], ['#fff200']],
      ['Armillary sphere', [0.26, 0.13, 0.74, 0.77], ['#fff200']],
      ['Shield', [0.35, 0.22, 0.65, 0.68]],
      ['Castles', [0.36, 0.23, 0.64, 0.67], ['#fff200']],
      ['Quinas (five blue shields)', [0.4, 0.3, 0.6, 0.6], { not: ['#ffffff', '#ed1c24', '#fff200'] }],
      ['Ribbon', [0.2, 0.67, 0.8, 0.98], { not: ['#fff200'] }],
    ],
  },
  MX: {
    take: [
      ['Lake', [0.2, 0.68, 0.75, 0.9], ['#30c2dc', '#0872a7']],
      ['Ribbon', [0.38, 0.86, 0.62, 1], { not: ['#9ca168', '#717732', '#f8c83c', '#aa8c30'] }],
      ['Oak and laurel', [0, 0.4, 1, 1], ['#9ca168', '#717732', '#aa8c30']],
      ['Snake', [0.13, 0.09, 0.36, 0.55], ['#a8ac71', '#c6c7a6', '#ffffff', '#f1a720', '#816c2a', '#6f5b24']],
      ['Cactus', [0.1, 0.42, 0.85, 0.8], ['#8cbebf', '#0c8489', '#04534e', '#f15770', '#e92736']],
      ['Rock', [0.38, 0.72, 0.62, 0.88], ['#f9aa51', '#953220']],
      ['Eagle', [0.25, 0, 0.9, 0.72], ['#8f4620', '#4d2a15', '#ab6d29', '#d2a567', '#dbad6c', '#803f1d', '#312317']],
    ],
    merge: [[[0.6, 0.2], [0.36, 0.5], [0.58, 0.63]], [[0.2, 0.3], [0.32, 0.3]]],
  },
  US: {
    take: [
      ['Scroll', [0.15, 0.15, 0.82, 0.52], ['#f5cb00', '#eff189', '#f5e568', '#000000', '#3c392e']],
      ['Arrows', [0.66, 0.53, 1, 0.96], { not: ['#9a6c38', '#5d5b3f', '#82683b', '#413426', '#ab8152', '#604e3c'] }],
      ['Glory and stars', [0.3, 0, 0.69, 0.37], { not: ['#f5cb00', '#eff189', '#f5e568', '#000000', '#3c392e'] }],
      ['Olive branch', [0, 0.51, 0.3, 0.93], { not: ['#9a6c38', '#5d5b3f', '#82683b', '#413426', '#ab8152', '#604e3c'] }],
      ['Shield', [0.36, 0.51, 0.64, 0.83]],
      ['Eagle', [0, 0.2, 1, 1]],
    ],
  },
  DE: {
    take: [['Beak and claws', [0, 0, 1, 1], ['#ff0000']]],
    names: [['Shield', [0.5, 0.93]], ['Eagle and outline', [0.5, 0.4]]],
  },
  GB: {
    take: [
      ['Helmet and crest', [0.36, 0, 0.64, 0.36]],
      ['Mantling', [0.25, 0.08, 0.75, 0.42]],
      ['Lion', [0, 0.18, 0.36, 0.9]],
      ['Unicorn', [0.64, 0.18, 1, 0.9]],
      ['Shield', [0.35, 0.42, 0.65, 0.85]],
      ['Garter', [0.28, 0.38, 0.72, 0.97], { not: ['#e2e2de'] }],
      ['Motto scroll', [0.12, 0.84, 0.88, 0.99], ['#e2e2de', '#000000', '#d5d5d0']],
      ['Compartment', [0, 0.75, 1, 1]],
    ],
  },
  CA: {
    take: [
      ['Crown', [0.38, 0, 0.62, 0.16]],
      ['Crest lion', [0.36, 0.14, 0.66, 0.32]],
      ['Flags', [0.12, 0.2, 0.32, 0.5]],
      ['Flags', [0.68, 0.2, 0.88, 0.5]],
      ['Helmet', [0.42, 0.3, 0.58, 0.46]],
      ['Mantling', [0.06, 0.32, 0.94, 0.53]],
      ['Shield', [0.33, 0.5, 0.67, 0.86]],
      ['Ring and motto', [0.27, 0.47, 0.73, 0.9]],
      ['Lion', [0, 0.4, 0.42, 0.92]],
      ['Unicorn', [0.6, 0.38, 1, 0.92]],
      ['Motto ribbon', [0.05, 0.76, 0.95, 0.92], ['#0c3fa0']],
      ['Flowers', [0.05, 0.85, 0.95, 1]],
    ],
  },
  RU: {
    take: [
      ['Crowns', [0.33, 0.12, 0.43, 0.27]],
      ['Crowns', [0.57, 0.12, 0.67, 0.27]],
      ['Crowns', [0.42, 0.06, 0.58, 0.23]],
      ['Sceptre', [0.13, 0.48, 0.33, 0.76]],
      ['Orb', [0.7, 0.6, 0.84, 0.74]],
      ['Saint George', [0.41, 0.4, 0.6, 0.62]],
      ['Eagle', [0.1, 0.1, 0.9, 0.86]],
    ],
    names: [['Shield', [0.05, 0.9]]],
  },
  RS: {
    take: [
      ['Crown', [0.31, 0, 0.69, 0.22]],
      ['Shield crown', [0.34, 0.35, 0.67, 0.48]],
      ['Small shield', [0.43, 0.58, 0.57, 0.82]],
      ['Eagle', [0.33, 0.55, 0.67, 0.93], ['#ffffff', '#edb92e', '#21231e']],
      ['Shield', [0.3, 0.45, 0.7, 0.95]],
      ['Mantle', [0, 0.15, 1, 1]],
    ],
  },
  HR: {
    take: [
      ['Star and crescent', [0.02, 0.05, 0.26, 0.31], ['#f7db17', '#ffffff']],
      ['Stripes of Dubrovnik', [0.18, 0.03, 0.42, 0.28], ['#ff0000']],
      ['Leopard heads of Dalmatia', [0.4, 0.03, 0.6, 0.27], ['#f7db17', '#000000']],
      ['Goat of Istria', [0.58, 0.08, 0.76, 0.25], ['#f7db17', '#ff0000', '#000000']],
      ['Marten of Slavonia', [0.74, 0.05, 0.97, 0.3], ['#ff0000', '#000000', '#ffffff', '#f7db17']],
      ['Crown of shields', [0, 0, 1, 0.32]],
    ],
    names: [['Chequy shield', [0.15, 0.4]]],
  },
  KE: {
    take: [
      ['Rooster', [0.38, 0.33, 0.6, 0.53], ['#ffffff', '#000000']],
      ['Shield', [0.32, 0.14, 0.68, 0.86]],
      ['Lion, left', [0, 0.14, 0.42, 0.93], ['#e99a00', '#603813', '#000000']],
      ['Lion, right', [0.58, 0.14, 1, 0.93], ['#e99a00', '#603813', '#000000']],
      ['Motto scroll', [0.05, 0.84, 0.95, 1], ['#603813', '#ffffff']],
      ['Plants', [0.1, 0.65, 0.9, 0.95], { not: ['#000000', '#603813', '#e99a00'] }],
      ['Mount Kenya', [0.04, 0.6, 0.97, 0.98], ['#000000']],
    ],
    names: [['Spears', [0.25, 0.1]]],
  },
  ZA: {
    take: [
      ['Rising sun', [0.22, 0, 0.78, 0.2]],
      ['Secretary bird', [0, 0, 1, 0.45], { not: ['#f57e1f', '#f25524'] }],
      ['Protea', [0.33, 0.36, 0.67, 0.56]],
      ['Spear and knobkierie', [0.2, 0.5, 0.77, 0.6]],
      ['Human figures', [0.36, 0.59, 0.64, 0.83], ['#461519', '#ffffff', '#fcfcd4']],
      ['Shield', [0.3, 0.55, 0.7, 0.9]],
      ['Elephant tusks', [0.03, 0.35, 0.97, 0.9], ['#d19d43']],
      ['Wheat', [0.15, 0.55, 0.85, 0.9], ['#724c2e']],
      ['Motto ribbon', [0.15, 0.82, 0.85, 1], ['#154021', '#ffffff']],
    ],
  },
  BR: {
    take: [
      ['Blue disc and stars', [0.28, 0.22, 0.72, 0.67]],
      ['Sword', [0.38, 0.52, 0.62, 1]],
      ['Star', [0.08, 0, 0.92, 0.8], { min: 0.4 }],
      ['Ribbon', [0, 0.7, 1, 1], ['#007fff', '#0268a0', '#ffd700']],
      ['Coffee and tobacco', [0.05, 0.1, 0.95, 0.88], ['#2a6332', '#008000', '#5d1113', '#ffb6c1', '#1d1d1b']],
      ['Rays', [0, 0, 1, 1]],
    ],
  },
  AR: {
    take: [
      ['Sun of May', [0.2, 0, 0.8, 0.26], ['#fcbf49']],
      ['Phrygian cap and pike', [0.38, 0.3, 0.62, 0.84], { not: ['#75aadb', '#ffffff', '#f1bd89', '#f2ce67'] }],
      ['Clasped hands', [0.15, 0.6, 0.85, 0.79], { not: ['#75aadb', '#ffffff', '#c87137', '#f2ce67'] }],
      ['Oval', [0.14, 0.25, 0.86, 0.86], ['#ffffff', '#75aadb', '#f2ce67']],
      ['Laurel wreath', [0, 0.18, 1, 1]],
    ],
  },
  EC: {
    take: [
      ['Steamship', [0.38, 0.58, 0.62, 0.68]],
      ['Sun and zodiac', [0.33, 0.28, 0.67, 0.41], ['#ffdd00', '#dba05f', '#452c25', '#000000']],
      ['Shield', [0.27, 0.24, 0.73, 0.76]],
      ['Fasces', [0.3, 0.73, 0.7, 0.86], { not: ['#ffdd00', '#007db5', '#c6262c', '#ef3340', '#034ea2'] }],
      ['Laurel and palm', [0.12, 0.18, 0.42, 0.52], ['#006c3c', '#6dbe45', '#009c4f', '#007638', '#39b54a']],
      ['Laurel and palm', [0.58, 0.18, 0.88, 0.52], ['#006c3c', '#6dbe45', '#009c4f', '#007638', '#39b54a']],
      ['Condor', [0.05, 0, 0.97, 0.31], { not: ['#b1babf', '#949699', '#ffdd00', '#007db5', '#c6262c', '#39b54a', '#034ea2', '#ed1c24', '#de2126', '#e8b909', '#ffdf4f', '#023f88'] }],
      ['Flags and lances', [0, 0, 1, 1]],
    ],
  },
  BO: {
    take: [
      ['Laurel and olive', [0.3, 0, 0.7, 0.35], ['#00702d', '#1b402f']],
      ['Condor', [0.25, 0, 0.75, 0.33]],
      ['Shield', [0.34, 0.3, 0.66, 0.87]],
      ['Flags', [0, 0.1, 1, 1], ['#d32011', '#f0e53c', '#00702d']],
      ['Weapons', [0, 0.1, 1, 1], { not: ['#d32011', '#f0e53c', '#00702d'] }],
    ],
  },
  PE: {
    take: [
      ['Vicuña', [0.24, 0.28, 0.49, 0.53]],
      ['Cinchona tree', [0.5, 0.28, 0.75, 0.53]],
      ['Cornucopia', [0.25, 0.53, 0.76, 0.83]],
      ['Shield', [0.19, 0.23, 0.81, 0.88]],
      ['Flags', [0, 0.1, 1, 1]],
    ],
    names: [['Holm oak wreath', [0.36, 0.05]]],
  },
  MD: {
    take: [
      ['Cross', [0.3, 0, 0.42, 0.17]],
      ['Shield', [0.2, 0.25, 0.78, 0.78]],
      ['Olive branch', [0, 0.4, 0.27, 0.9]],
      ['Sceptre', [0.72, 0.4, 1, 0.9]],
      ['Eagle', [0, 0, 1, 1]],
    ],
  },
  ME: {
    take: [
      ['Crown', [0.35, 0.05, 0.65, 0.21]],
      ['Lion', [0.37, 0.43, 0.63, 0.62], ['#ffc000', '#d17624']],
      ['Shield', [0.33, 0.38, 0.67, 0.74]],
      ['Sceptre', [0, 0.5, 0.22, 0.88]],
      ['Orb', [0.78, 0.66, 0.97, 0.84]],
      ['Eagle', [0, 0, 1, 1]],
    ],
  },
  LI: {
    take: [
      ['Princely hat', [0.32, 0, 0.7, 0.24]],
      ['Eagle of Silesia', [0.24, 0.37, 0.5, 0.64], { not: ['#ffe000'] }],
      ['Stripes and crancelin of Kuenring', [0.5, 0.37, 0.76, 0.64], { not: ['#ffe000'] }],
      ['Harpy of East Frisia', [0.5, 0.62, 0.76, 0.86], { not: ['#ffe000'] }],
      ['Hunting horn of Jägerndorf', [0.38, 0.72, 0.62, 0.9], { not: ['#0000db', '#0071bc', '#ffe000'] }],
      ['Shield', [0.22, 0.35, 0.78, 0.92]],
      ['Mantle', [0, 0.15, 1, 1]],
    ],
  },
  MC: {
    take: [
      ['Crown', [0.33, 0, 0.67, 0.26]],
      ['Shield', [0.33, 0.37, 0.67, 0.81]],
      ['Collar of Saint Charles', [0.28, 0.34, 0.72, 0.95], { not: ['#fdfbf7', '#faf5e6', '#f0ebe1', '#e9001a', '#e20000', '#885623', '#e1dcc8', '#ccc4b5', '#dad5d0', '#f4e391'] }],
      ['Motto scroll', [0.25, 0.84, 0.78, 0.99]],
      ['Monks', [0.02, 0.18, 0.36, 0.93], { not: ['#e9001a', '#e20000', '#fdfbf7', '#faf5e6', '#f0ebe1', '#e1dcc8', '#ccc4b5', '#f4e391'] }],
      ['Monks', [0.64, 0.18, 0.98, 0.93], { not: ['#e9001a', '#e20000', '#fdfbf7', '#faf5e6', '#f0ebe1', '#e1dcc8', '#ccc4b5', '#f4e391'] }],
      ['Mantle', [0, 0, 1, 1]],
    ],
  },
  SM: {
    take: [
      ['Crown', [0.27, 0, 0.73, 0.36]],
      ['Three towers', [0.32, 0.43, 0.68, 0.73], ['#ffffff', '#bcbec0', '#000000', '#f1f2f2']],
      ['Shield', [0.22, 0.35, 0.78, 0.92]],
      ['Motto scroll', [0.15, 0.85, 0.85, 1], { not: ['#a17e4a', '#5e8a54', '#395c35'] }],
      ['Laurel branch', [0, 0.35, 0.35, 1]],
      ['Oak branch', [0.65, 0.35, 1, 1]],
    ],
  },
  VA: {
    take: [
      ['Tiara', [0.33, 0.04, 0.67, 0.36]],
      ['Tiara', [0.12, 0.1, 0.88, 0.45], ['#ffffff']],
      ['Keys', [0.12, 0.1, 0.88, 0.92]],
    ],
    names: [['Shield', [0.06, 0.6]]],
  },
  LK: {
    take: [
      ['Dharma wheel', [0.35, 0.02, 0.65, 0.22]],
      ['Lion', [0.32, 0.36, 0.68, 0.6], ['#ffbe29']],
      ['Pot of prosperity', [0.35, 0.78, 0.65, 0.97]],
      ['Moon', [0.08, 0.78, 0.31, 0.97]],
      ['Sun', [0.69, 0.78, 0.92, 0.97]],
      ['Lotus roundel', [0.15, 0.22, 0.85, 0.74]],
      ['Rice sheaves', [0.05, 0.18, 0.95, 0.93], ['#ffb700', '#1f1a17']],
      ['Frame', [0, 0, 1, 1]],
    ],
  },
  CH: { names: [['Shield', [0.5, 0.9]], ['Cross', [0.5, 0.45]]] },
  IT: {
    take: [
      ['Star', [0.2, 0.17, 0.8, 0.7], ['#ffffff', '#ab1b29', '#dbd1cf']],
      ['Cogwheel', [0.1, 0.09, 0.89, 0.78], ['#b8adac']],
      ['Ribbon', [0, 0.7, 1, 1], ['#bd212f', '#ffffff', '#8a0e21', '#830d17', '#601317', '#b7191b']],
      ['Olive branch', [0, 0, 0.5, 1]],
      ['Oak branch', [0.5, 0, 1, 1]],
    ],
  },
  JP: {
    merge: [[[0.5, 0.04], [0.5, 0.96], [0.04, 0.5], [0.96, 0.5]]],
    names: [['Petals', [0.5, 0.04]], ['Centre', [0.5, 0.5]]],
  },
  CN: {
    take: [
      ['Shading and outlines', [0, 0, 1, 1], { in: ['#b66406'], whole: true }],
      ['Red disc and ribbon', [0, 0, 1, 1], { in: ['#ec1b24'], whole: true }],
      ['Gate, stars, grain and cogwheel', [0, 0, 1, 1], { in: ['#fdd334'], whole: true }],
    ],
  },
  IN: {
    take: [['Motto', [0.1, 0.9, 0.9, 1]], ['Lion Capital of Ashoka', [0, 0, 1, 0.92]]],
  },
  AL: {
    names: [['Shield', [0.5, 0.94]], ['Eagle', [0.5, 0.55]], ['Helmet of Skanderbeg', [0.56, 0.13]]],
  },
}
function applyOverrides(code, clusters, units, R, content) {
  const o = OVERRIDES[code]
  if (!o) return clusters
  const W = content[2] - content[0], H = content[3] - content[1]
  const P = ([fx, fy]) => [content[0] + fx * W, content[1] + fy * H]
  const owner = new Map()
  const index = () => { owner.clear(); for (const c of clusters) for (const u of c.units) owner.set(u, c) }
  const refresh = c => { c.units.sort((a, b) => a.z - b.z); c.box = c.units.reduce((b, u) => union(b, u.box), null); c.area = Math.max(boxArea(c.box), 1e-9); c.ink = c.units.reduce((s, u) => s + u.ink, 0); c.z = c.units[0].z }
  const hit = pt => {
    const [x, y] = P(pt)
    const cx = R.cx(x), cy = R.cy(y)
    for (const r of [0, 1, 2]) {
      let best = null
      for (const u of units) {
        if (best && u.z < best.z) continue
        for (let dy = -r; dy <= r && u !== best; dy++) for (let dx = -r; dx <= r; dx++) {
          const X = cx + dx, Y = cy + dy
          if (X >= 0 && Y >= 0 && X < R.gw && Y < R.gh && u.mask[Y * R.gw + X]) { best = u; break }
        }
      }
      if (best) return owner.get(best)
    }
    return null
  }
  // A group that straddles a take's box, or mixes wanted and unwanted
  // colours, opens into its children (each with its own mask).
  const mainColour = el => [...el.geo.fills].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...el.geo.strokes].sort((a, b) => b[1] - a[1])[0]?.[0]
  const explode = u => {
    const kids = visibleKids(u.el)
    let clip = content
    for (let a = u.el.parent; a; a = a.parent) if (a.clip) clip = intersect(clip, a.clip) ?? clip
    const span = u.span ?? 1
    const made = kids.map((k, i) => {
      const mask = R.maskOf(k, u.el.clip ? intersect(clip, u.el.clip) ?? clip : clip)
      return { el: k, label: labelOf(k) ?? u.label, from: u.from, z: u.z + span * i / kids.length, span: span / kids.length, box: intersect(k.geo.box, clip) ?? k.geo.box, mask, ink: k.geo.ink, colour: mainColour(k) }
    }).filter(k => k.mask.some(Boolean))
    units.splice(units.indexOf(u), 1, ...made)
    const c = owner.get(u)
    c.units.splice(c.units.indexOf(u), 1, ...made)
    owner.delete(u)
    for (const k of made) owner.set(k, c)
  }
  index()
  const claimed = new Set()
  const takes = (o.take ?? []).map((t, i) => ({ t, i, area: (t[1][2] - t[1][0]) * (t[1][3] - t[1][1]) })).sort((a, b) => a.area - b.area || a.i - b.i).map(x => x.t)
  for (const [name, [x0, y0, x1, y1], filter] of takes) {
    const [ax, ay] = P([x0, y0]), [bx, by] = P([x1, y1])
    const f = Array.isArray(filter) ? { in: filter } : filter ?? {}
    const wanted = c => (!f.in || f.in.includes(c)) && (!f.not || !f.not.includes(c))
    const takeArea = (bx - ax) * (by - ay)
    const fits = u => wanted(u.colour) && (!f.filled || u.el.geo.fills.size > 0) && (!f.min || boxArea(u.box) >= f.min * takeArea)
    for (let again = true; again;) {
      again = false
      for (const u of [...units]) {
        if (!owner.has(u) || claimed.has(u) || (u.el.name !== 'g' && u.el.name !== 'svg') || !visibleKids(u.el).length) continue
        const inter = boxArea(intersect(u.box, [ax, ay, bx, by])), area = Math.max(boxArea(u.box), 1e-9)
        const straddles = inter > 0 && inter < 0.85 * area
        const mixed = filter && !f.whole && inter >= 0.85 * area && !fits(u) && [...u.el.geo.fills.keys(), ...u.el.geo.strokes.keys()].some(wanted)
        if ((straddles && !f.whole) || mixed) { explode(u); again = true }
      }
    }
    const inside = units.filter(u => boxArea(intersect(u.box, [ax, ay, bx, by])) >= 0.85 * Math.max(boxArea(u.box), 1e-9) && owner.has(u) && !claimed.has(u) && fits(u))
    if (!inside.length) throw new Error(`${code}: nothing inside the box for "${name}"`)
    let target = clusters.find(c => c.name === name)
    if (!target) { target = { units: [], name }; clusters.push(target) }
    for (const u of inside) {
      claimed.add(u)
      const from = owner.get(u)
      if (from === target) continue
      from.units = from.units.filter(x => x !== u)
      target.units.push(u)
    }
    clusters = clusters.filter(c => c.units.length)
    for (const c of clusters) refresh(c)
    index()
  }
  for (const pts of o.merge ?? []) {
    const [first, ...rest] = pts.map(hit)
    if (!first) throw new Error(`${code}: nothing painted at ${pts[0]}`)
    for (const c of rest) {
      if (!c || c === first) continue
      first.units.push(...c.units)
      first.name ??= c.name
      clusters = clusters.filter(x => x !== c)
    }
    refresh(first)
    index()
  }
  for (const [name, pt] of o.names ?? []) {
    const c = hit(pt)
    if (!c) throw new Error(`${code}: nothing painted at ${pt} for "${name}"`)
    if (c.name && c.name !== name) throw new Error(`${code}: "${name}" points at "${c.name}"`)
    c.name = name
  }
  // What's left unnamed (pieces of groups a take opened) joins the named part
  // it overlaps most, else the nearest one; `keep` lists the boxes of parts
  // to leave alone (they then need names).
  const maskOf = c => { const m = new Uint8Array(R.gw * R.gh); for (const u of c.units) for (let k = 0; k < m.length; k++) m[k] |= u.mask[k]; return m }
  const named = clusters.filter(c => c.name)
  if (named.length) {
    const masks = new Map(named.map(c => [c, maskOf(c)]))
    for (const c of clusters.filter(x => !x.name).sort((a, b) => a.ink - b.ink)) {
      const m = maskOf(c)
      let host = null, best = 0
      for (const [h, hm] of masks) { let n = 0; for (let k = 0; k < m.length; k++) n += m[k] & hm[k]; if (n > best) { best = n; host = h } }
      if (!host) {
        const cx = (c.box[0] + c.box[2]) / 2, cy = (c.box[1] + c.box[3]) / 2
        const dist = h => Math.hypot(Math.max(0, h.box[0] - cx, cx - h.box[2]), Math.max(0, h.box[1] - cy, cy - h.box[3]))
        host = named.sort((a, b) => dist(a) - dist(b))[0]
      }
      host.units.push(...c.units)
      for (let k = 0; k < m.length; k++) masks.get(host)[k] |= m[k]
      clusters = clusters.filter(x => x !== c)
      refresh(host)
    }
  }
  return clusters.sort((a, b) => a.z - b.z)
}

// ── Run ──────────────────────────────────────────────────────────────────────
const entries = [], skipped = [], heavy = []
let totalBytes = 0, totalGzip = 0
if (!ONLY) fs.rmSync(PUB, { recursive: true, force: true })
fs.mkdirSync(PUB, { recursive: true })
for (const a of COATS_OF_ARMS) {
  if (ONLY && !ONLY.includes(a.code)) continue
  const code = a.code.toLowerCase()
  const src = originals.get(a.code)
  const credit = { author: a.author, licence: a.licence, ...(a.licenceUrl ? { licenceUrl: a.licenceUrl } : {}), commons: a.commons }
  if (!/\.svg$/i.test(fileName(a.commons))) { skipped.push({ code: a.code, reason: 'its Commons file is not an SVG' }); continue }
  if (!src) { skipped.push({ code: a.code, reason: 'the original SVG has not been downloaded from Wikimedia Commons yet (run the script again)' }); continue }
  const t0 = Date.now()
  let r
  try { r = build(a, fs.readFileSync(src, 'utf8'), WHY.includes(a.code)) } catch (err) {
    console.warn(`  ${a.code}: ${err.message}`)
    if (WHY.includes(a.code)) console.warn(err.stack)
    skipped.push({ code: a.code, reason: `the vector file could not be read: ${err.message}` })
    continue
  }
  if (r.skip) { skipped.push({ code: a.code, reason: r.skip }); console.warn(`  ${a.code}: skipped, ${r.skip}`); continue }
  fs.writeFileSync(path.join(PUB, `${code}.svg`), r.svg)
  totalBytes += r.bytes
  totalGzip += r.gzip
  if (r.bytes > MAX_BYTES) heavy.push(`${a.code} ${Math.round(r.bytes / 1024)} KB (${Math.round(r.gzip / 1024)} KB gzipped)`)
  entries.push({ code: a.code, svg: `/arms-svg/${code}.svg`, viewBox: r.viewBox, parts: r.parts, credit })
  const ms = Date.now() - t0
  console.log(`  ${a.code} ${String(r.parts.length).padStart(2)} parts ${String(r.segments).padStart(3)} segments ${String(Math.round(r.bytes / 1024)).padStart(4)} KB ${ms > 2000 ? ms + 'ms ' : ''}${r.parts.map(p => p.name).join(', ')}${r.warnings.length ? '  (' + r.warnings.slice(0, 2).join('; ') + ')' : ''}`)
}
console.log(`[arms-parts] ${entries.length} editable, ${skipped.length} skipped, ${(totalBytes / 1024 / 1024).toFixed(2)} MB (${(totalGzip / 1024 / 1024).toFixed(2)} MB gzipped)`)
if (heavy.length) console.log(`  over ${MAX_BYTES / 1024} KB even at the coarsest rounding: ${heavy.join(', ')}`)
for (const s of skipped) console.log(`  skipped ${s.code}: ${s.reason}`)
if (ONLY) process.exit(0)

const ts = `// Generated by scripts/arms/parts.mjs from the coats of arms' original SVGs on
// Wikimedia Commons: don't edit by hand, change the script and run it again.
// Each file in public/arms-svg/ is sanitized (no scripts, links or editor
// data; every shape carries its own fill and stroke as #rrggbb) and split into
// parts: one line per <g data-part="<id>" data-main="<colour>" data-bbox="x y w h">.
// A part can appear on several lines when its shapes are drawn between other
// parts' shapes. Edit them with src/utils/armsParts.ts.
// Flag Studio should load this file only when the coats of arms open.

export interface ArmsPart {
  /** Stable within the coat of arms: "cows", "shield", "part-3". */
  id: string
  /** "Cows", "Crown", "Part 3". */
  name: string
  /** [x, y, width, height] in the viewBox's units. */
  bbox: [number, number, number, number]
  /** The colours the part paints with ("#rrggbb"), its main colour first, then by how much is painted. */
  fills: string[]
}
export interface ArmsPartsCredit {
  author: string
  /** "Public domain", "CC BY-SA 4.0"… */
  licence: string
  licenceUrl?: string
  /** The original file's page on Wikimedia Commons. */
  commons: string
}
export interface ArmsParts {
  /** The country's code in src/data/flags.ts. */
  code: string
  /** "/arms-svg/ad.svg" (root-relative: the test site rebases it). */
  svg: string
  /** [minX, minY, width, height], as in the file. */
  viewBox: [number, number, number, number]
  /** Back to front, in paint order. */
  parts: ArmsPart[]
  credit: ArmsPartsCredit
}

export const ARMS_PARTS: ArmsParts[] = [
${entries.map(e => `  {
    code: ${JSON.stringify(e.code)}, svg: ${JSON.stringify(e.svg)}, viewBox: ${JSON.stringify(e.viewBox)},
    credit: ${JSON.stringify(e.credit)},
    parts: [
${e.parts.map(p => `      ${JSON.stringify(p)},`).join('\n')}
    ],
  },`).join('\n')}
]

/** Countries whose arms aren't editable, and why. */
export const ARMS_PARTS_SKIPPED: { code: string; reason: string }[] = [
${skipped.map(x => `  ${JSON.stringify(x)},`).join('\n')}
]
`
fs.writeFileSync(OUT, ts)
console.log(`[arms-parts] wrote ${path.relative(ROOT, OUT)} and public/arms-svg/`)

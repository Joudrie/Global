// Flag Studio's heraldic and iconic symbols (fleur-de-lis, crowns, anchor,
// shields…), taken from real artwork on Wikimedia Commons instead of drawn by
// hand. Writes src/data/studioSymbols.ts: one single-colour path per symbol,
// in the box Flag Studio draws symbols in (centred on 0,0, fitting inside
// -1..1 with the artwork's own proportions), plus who made each file and under
// which licence.
//
// Each file is downloaded once (Special:FilePath, the original) with its
// description page's wikitext, and cached in node_modules/.cache/studio-symbols.
// Two ways to turn a file into one path:
//   vector  the file's own outlines: shapes picked by id or colour, <use>
//           copies and transforms resolved, arcs and basic shapes turned into
//           curves. Exact; for flat, one-colour artwork (Quebec's fleur-de-lis,
//           Canada's maple leaf, escutcheon outlines).
//   trace   the file drawn in a headless browser, then traced: the painted
//           area is the symbol and chosen colours (a tower's windows and
//           door, the outlines where a ribbon folds) become holes, the way
//           flag emblems print in one colour. For detailed, many-coloured
//           artwork (crowns, towers).
//
//   node scripts/studio/symbols.mjs             download what's missing, then build
//   node scripts/studio/symbols.mjs --offline   build from the cache only
//   node scripts/studio/symbols.mjs --only crown,fleur   rebuild some (keeps the rest)
//
// Needs Playwright, which isn't a project dependency:
//   npm i --no-save playwright && node scripts/studio/symbols.mjs
// (or PLAYWRIGHT=/path/to/node_modules/playwright; CHROMIUM=/path/to/chrome)
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'

const ROOT = path.resolve(import.meta.dirname, '../..')
const CACHE = path.join(ROOT, 'node_modules/.cache/studio-symbols')
const OUT = path.join(ROOT, 'src/data/studioSymbols.ts')
const argv = process.argv.slice(2)
const OFFLINE = argv.includes('--offline')
const ONLY = argv.includes('--only') ? new Set(argv[argv.indexOf('--only') + 1].split(',')) : null
const UA = 'flag-studio-symbols/1.0 (one-off import of a few Commons files)'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const log = s => process.stderr.write(s + '\n')

// ── Sources ──────────────────────────────────────────────────────────────────
// `tpl`: the licence template the file page must carry (checked on every run,
// so a relicensed or swapped file is noticed).
// vector: `pick` chooses shapes (by id, tag or fill), `subpaths` which parts of
//   each, and `holes` which shapes cut out of the others (by winding).
// trace: `hide` removes elements first (CSS selectors), `css` restyles, `crop`
//   sets the viewBox. `ink` and `hole` are expressions of a pixel's r, g, b, a
//   and L (luminance), 0–1: how much of it is paint, and how much is a hole
//   (`holeClose` closes up specks in the hole colour). `ops` then clean up the
//   shape: fill (paint enclosed gaps), cut (cut the holes here, grown by N px;
//   by default they're cut first), close/open (fill gaps or drop specks up to
//   N px), grow/shrink, ring (keep an N px band inside the edge). `minArea` and
//   `minHole` drop smaller outlines (px²), `tol` is the fitting error (px),
//   `turn` rotates the result. Sizes are pixels at `res` (default RES) across
//   the longer side.
const RES = 1600
const PD = 'Public domain'
const SOURCES = [
  // ── Basic ──
  // Canada's eleven-point leaf, cut from the flag.
  { kind: 'maple', file: 'Flag of Canada.svg', author: 'Government of Canada', licence: PD, tpl: 'PD-Canada',
    mode: 'vector', pick: e => e.fill === '#ffffff', subpaths: i => i > 0 }, // the leaf is the white pale's hole
  { kind: 'shamrock', file: 'Shamrock of Ireland (Heraldry).svg', author: 'Sodacan', licence: 'CC BY-SA 3.0', tpl: 'cc-by-sa-3.0',
    mode: 'trace', ink: 'a', res: 1000, tol: 1, minHole: 200 },
  { kind: 'laurel', file: 'Greek Roman Laurel wreath vector.svg', author: 'dalovar, after Fyodor Taran', licence: 'CC0', tpl: 'cc-zero', mode: 'vector' },
  { kind: 'wheel', file: 'Ashoka Chakra.svg', author: 'Government of India', licence: PD, tpl: 'PD-India',
    mode: 'vector', holes: e => e.fill === '#ffffff' }, // the rim is the white disc cut from the blue one

  // ── Crest ──
  // Escutcheons: the outline of each shape, from Masur's set and Arlo James
  // Barnes's chart of 20 historical shapes.
  { kind: 'shield', file: '20 escutcheon shapes.svg', author: 'Arlo James Barnes', licence: 'CC0', tpl: 'cc-zero',
    mode: 'vector', pick: e => e.id === 'path173' }, // "Heater, 14th century"
  { kind: 'shieldround', file: 'Spanish Escutcheon.svg', author: 'Masur', licence: PD, tpl: 'PD-self', mode: 'vector', pick: e => e.tag === 'path' },
  { kind: 'shieldfrench', file: 'Modern French Escutcheon.svg', author: 'Masur', licence: PD, tpl: 'PD-self', mode: 'vector', pick: e => e.tag === 'path' },
  { kind: 'shieldcurved', file: '20 escutcheon shapes.svg', author: 'Arlo James Barnes', licence: 'CC0', tpl: 'cc-zero',
    mode: 'vector', pick: e => e.id === 'path2122' }, // "Swiss, 16th century"
  { kind: 'cartouche', file: '20 escutcheon shapes.svg', author: 'Arlo James Barnes', licence: 'CC0', tpl: 'cc-zero',
    mode: 'vector', pick: e => e.id === 'path1372' }, // "Oval (cartouche, Iberian)"
  // The heater again, as a band along its edge.
  { kind: 'shieldborder', file: '20 escutcheon shapes.svg', author: 'Arlo James Barnes', licence: 'CC0', tpl: 'cc-zero',
    mode: 'trace', hide: ['text', 'g#g1161', 'g#g3763', 'path:not(#path173)', 'ellipse', 'circle', 'rect'], crop: [158, 285, 98, 113],
    css: '* { stroke: none !important }', ink: 'a', ops: [['ring', 100]] },
  // St Edward's Crown: arches, pearls, crosses and fleurs as one shape, the
  // open cap as holes.
  { kind: 'crown', file: 'Crown of Saint Edward (Heraldic charge).svg', author: 'Louis de Lauban', licence: 'CC BY-SA 4.0', tpl: 'cc-by-sa-4.0',
    mode: 'trace', ink: 'a', res: 1000, tol: 1, minHole: 300 },
  // A town's mural crown: five towers, the windows and gates as holes.
  { kind: 'muralcrown', file: 'Spanish Mural Crown (Common).svg', author: 'Heralder', licence: 'CC BY-SA 3.0', tpl: 'cc-by-sa-3.0',
    mode: 'trace', ink: 'a', hole: 'a * (L < 0.3 ? 1 : 0)', res: 1000, tol: 1, minHole: 200 },
  // A motto ribbon: the outlines where it folds become gaps.
  { kind: 'scroll', file: 'Georgian heraldry motto.svg', author: 'Gaeser', licence: 'CC BY-SA 3.0', tpl: 'cc-by-sa-3.0',
    mode: 'trace', ink: 'a', hole: 'a * (L < 0.5 ? 1 : 0)', ops: [['fill'], ['cut', 3]], res: 1600, tol: 1, minHole: 200, minArea: 200 },
  // Quebec's fleur-de-lis, cut from the flag.
  { kind: 'fleur', file: 'Flag of Quebec.svg', author: 'Government of Quebec', licence: PD, tpl: 'PD-Canada',
    mode: 'vector', pick: e => e.id === 'a' && !e.clone, subpaths: i => i > 0 }, // the fleur is the blue canton's hole
  // The tower alone (its shield hidden, and the masonry lines), windows and
  // door as holes.
  { kind: 'tower', file: 'Tower (heraldry).svg', author: 'Macondo', licence: 'CC BY-SA 4.0', tpl: 'cc-by-sa-4.0',
    mode: 'trace', hide: ['#layer1', '#g1506'], ink: 'a', hole: 'a * (L < 0.25 ? 1 : 0)', res: 1000, tol: 1, minHole: 200 },
  { kind: 'anchor', file: 'Anchor heraldic.svg', author: 'Christie L. Ward', licence: 'CC BY-SA 3.0', tpl: 'cc-by-sa-3.0',
    mode: 'trace', ink: 'a', res: 1000, tol: 1, minHole: 200 },
  // Drawn point down; stood point up like the old one. The grip's binding
  // shows as gaps; the fuller's line is left out, so the blade stays solid.
  { kind: 'sword', file: 'Meuble Héraldique épée.svg', author: 'Yorick, after Rinaldum', licence: 'CC BY 1.0', tpl: 'cc-by-1.0',
    mode: 'trace', hide: ['#path2773'], ink: 'a', hole: 'a * (L < 0.4 ? 1 : 0)', ops: [['fill'], ['cut', 2]], turn: 180, res: 1600, tol: 1, minHole: 200 },
  { kind: 'pattee', file: 'Cross-Pattee-Heraldry.svg', author: 'Masturbius, after AnonMoos', licence: PD, tpl: 'PD-self', mode: 'vector' },
]
const LICENCE_URLS = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 1.0': 'https://creativecommons.org/licenses/by/1.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
}

// ── Downloads, cached ────────────────────────────────────────────────────────
const under = file => file.replace(/ /g, '_')
const commons = file => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(under(file))}`

const get = url => fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(120_000) })
  .catch(err => ({ ok: false, status: 0, text: async () => String(err) }))

/** The original file. Special:FilePath sends it from upload.wikimedia.org,
 *  which throttles shared addresses for ten minutes at a time (429,
 *  Retry-After: 600); Commons then serves the same original itself, at the
 *  path the file's name hashes to. */
async function original(file) {
  const md5 = createHash('md5').update(under(file)).digest('hex'), name = encodeURIComponent(under(file))
  const urls = [`https://commons.wikimedia.org/wiki/Special:FilePath/${name}`, `https://commons.wikimedia.org/w/img_auth.php/${md5[0]}/${md5.slice(0, 2)}/${name}`]
  for (let attempt = 1; ; attempt++) {
    let res
    for (const url of urls) { res = await get(url); if (res.ok) return res; await sleep(3000) }
    if (attempt >= 12 || ![0, 429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${res.status} ${file}: ${(await res.text()).slice(0, 200)}`)
    log(`  ${res.status}, retrying in ${15 * attempt}s`)
    await sleep(15000 * attempt)
  }
}

async function wikitext(file) {
  const url = `https://commons.wikimedia.org/w/index.php?title=File:${encodeURIComponent(under(file))}&action=raw`
  for (let attempt = 1; ; attempt++) {
    const res = await get(url)
    if (res.ok) return res
    if (attempt >= 8 || ![0, 429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${res.status} ${url}`)
    await sleep(10000 * attempt)
  }
}

async function cached(file) {
  const svgFile = path.join(CACHE, 'files', file), textFile = path.join(CACHE, 'wikitext', `${file}.txt`)
  for (const [to, load] of [[svgFile, original], [textFile, wikitext]]) {
    if (fs.existsSync(to)) continue
    if (OFFLINE) throw new Error(`--offline: ${path.relative(CACHE, to)} isn't cached`)
    log(`  downloading ${path.basename(to)}`)
    const body = Buffer.from(await (await load(file)).arrayBuffer())
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, body)
    await sleep(6000) // be polite between files
  }
  return { svg: fs.readFileSync(svgFile, 'utf8'), wikitext: fs.readFileSync(textFile, 'utf8') }
}

// ── Path geometry ────────────────────────────────────────────────────────────
// A path is a list of subpaths { x, y, segs }, each seg either a line
// { l: [x, y] } or a cubic { c: [x1, y1, x2, y2, x, y] }, all absolute.

function parsePath(d) {
  const out = []
  let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, lc = null, lq = null, sub = null
  const ws = () => { while (i < d.length && /[\s,]/.test(d[i])) i++ }
  const num = () => {
    ws()
    const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i, i + 64))
    if (!m) throw new Error(`bad path data near "${d.slice(i, i + 20)}"`)
    i += m[0].length
    return +m[0]
  }
  const flag = () => { ws(); const c = d[i++]; if (c !== '0' && c !== '1') throw new Error('bad arc flag'); return c === '1' }
  const begin = () => { if (!sub) { sub = { x: cx, y: cy, segs: [] }; out.push(sub) } }
  const line = (x, y) => { begin(); sub.segs.push({ l: [x, y] }); cx = x; cy = y }
  const curve = (x1, y1, x2, y2, x, y) => { begin(); sub.segs.push({ c: [x1, y1, x2, y2, x, y] }); cx = x; cy = y }
  while (true) {
    ws()
    if (i >= d.length) break
    if (/[a-zA-Z]/.test(d[i])) cmd = d[i++]
    else if (!cmd) throw new Error('path data must start with a command')
    const rel = cmd === cmd.toLowerCase() && cmd !== 'z' ? 1 : 0, C = cmd.toUpperCase()
    const ox = rel ? cx : 0, oy = rel ? cy : 0
    let nc = null, nq = null
    if (C === 'M') {
      cx = num() + ox; cy = num() + oy; sx = cx; sy = cy; sub = null; begin()
      cmd = rel ? 'l' : 'L'
    } else if (C === 'Z') {
      if (sub && (cx !== sx || cy !== sy)) line(sx, sy)
      cx = sx; cy = sy; sub = null
      continue
    } else if (C === 'L') line(num() + ox, num() + oy)
    else if (C === 'H') line(num() + ox, cy)
    else if (C === 'V') line(cx, num() + oy)
    else if (C === 'C') { const a = [num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy]; nc = [a[2], a[3]]; curve(...a) }
    else if (C === 'S') {
      const [x1, y1] = lc ? [2 * cx - lc[0], 2 * cy - lc[1]] : [cx, cy]
      const a = [num() + ox, num() + oy, num() + ox, num() + oy]; nc = [a[0], a[1]]; curve(x1, y1, ...a)
    } else if (C === 'Q' || C === 'T') {
      const [qx, qy] = C === 'Q' ? [num() + ox, num() + oy] : lq ? [2 * cx - lq[0], 2 * cy - lq[1]] : [cx, cy]
      const x = num() + ox, y = num() + oy
      nq = [qx, qy]
      curve(cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy), x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x, y)
    } else if (C === 'A') {
      const rx = num(), ry = num(), phi = num(), fa = flag(), fs = flag(), x = num() + ox, y = num() + oy
      for (const c of arcToCubics(cx, cy, rx, ry, phi, fa, fs, x, y)) curve(...c)
    } else throw new Error(`unknown path command ${cmd}`)
    lc = nc; lq = nq
  }
  return out.filter(s => s.segs.length)
}

// SVG arcs as cubics (SVG 1.1 implementation notes F.6.5), at most 90° each.
function arcToCubics(x1, y1, rx, ry, phiDeg, fa, fs, x2, y2) {
  if (x1 === x2 && y1 === y2) return []
  rx = Math.abs(rx); ry = Math.abs(ry)
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]]
  const phi = phiDeg * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi)
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2
  const x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy
  const lam = x1p ** 2 / rx ** 2 + y1p ** 2 / ry ** 2
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam) }
  const num = rx ** 2 * ry ** 2 - rx ** 2 * y1p ** 2 - ry ** 2 * x1p ** 2, den = rx ** 2 * y1p ** 2 + ry ** 2 * x1p ** 2
  const k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / den))
  const cxp = k * rx * y1p / ry, cyp = -k * ry * x1p / rx
  const cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (!fs && dt > 0) dt -= 2 * Math.PI
  if (fs && dt < 0) dt += 2 * Math.PI
  const n = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9), h = dt / n, kk = 4 / 3 * Math.tan(h / 4)
  const pt = t => [cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp]
  const dv = t => [-rx * Math.sin(t) * cp - ry * Math.cos(t) * sp, -rx * Math.sin(t) * sp + ry * Math.cos(t) * cp]
  const out = []
  for (let j = 0; j < n; j++) {
    const a = t1 + j * h, b = a + h, [ax, ay] = pt(a), [bx, by] = j === n - 1 ? [x2, y2] : pt(b), da = dv(a), db = dv(b)
    out.push([ax + kk * da[0], ay + kk * da[1], bx - kk * db[0], by - kk * db[1], bx, by])
  }
  return out
}

const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
function transform(subs, m) {
  return subs.map(s => {
    const [x, y] = apply(m, s.x, s.y)
    return { x, y, segs: s.segs.map(g => g.l ? { l: apply(m, ...g.l) } : { c: [...apply(m, g.c[0], g.c[1]), ...apply(m, g.c[2], g.c[3]), ...apply(m, g.c[4], g.c[5])] }) }
  })
}

// Exact bounds: end points plus each cubic's turning points.
function bounds(subs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const add = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  for (const s of subs) {
    let px = s.x, py = s.y
    add(px, py)
    for (const g of s.segs) {
      if (g.l) { add(...g.l); [px, py] = g.l; continue }
      const [ax, ay, bx, by, ex, ey] = g.c
      add(ex, ey)
      for (const [p0, p1, p2, p3, axis] of [[px, ax, bx, ex, 0], [py, ay, by, ey, 1]]) {
        const a = -p0 + 3 * p1 - 3 * p2 + p3, b = 2 * (p0 - 2 * p1 + p2), c = p1 - p0
        const roots = Math.abs(a) < 1e-12 ? (Math.abs(b) < 1e-12 ? [] : [-c / b]) : (() => {
          const disc = b * b - 4 * a * c
          return disc < 0 ? [] : [(-b + Math.sqrt(disc)) / (2 * a), (-b - Math.sqrt(disc)) / (2 * a)]
        })()
        for (const t of roots) if (t > 0 && t < 1) {
          const mt = 1 - t, v = mt ** 3 * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t ** 3 * p3
          if (axis === 0) add(v, py); else add(px, v)
        }
      }
      ;[px, py] = [ex, ey]
    }
  }
  return { x0, y0, x1, y1 }
}

/** Centred on 0,0 and scaled so the longer side runs from -1 to 1. */
function normalize(subs) {
  const b = bounds(subs), k = 2 / Math.max(b.x1 - b.x0, b.y1 - b.y0)
  return transform(subs, [k, 0, 0, k, -k * (b.x0 + b.x1) / 2, -k * (b.y0 + b.y1) / 2])
}

// Compact path data: relative commands, three decimals (1/2000 of the
// symbol), measured from the rounded points so errors never add up.
function format(subs, digits = 3) {
  const q = 10 ** digits, r = v => Math.round(v * q)
  const num = v => String(v / q).replace(/^(-?)0\./, '$1.')
  let out = '', prev = null
  const cmd = c => { out += c; prev = null }
  // A space goes between numbers only where the next could be read as part
  // of the last: a "-", or a second ".", starts a new number by itself.
  const put = v => {
    const t = num(v)
    out += prev === null || t.startsWith('-') || (t.startsWith('.') && prev.includes('.')) ? t : ` ${t}`
    prev = t
  }
  let cx = 0, cy = 0
  for (const s of subs) {
    const sx = r(s.x), sy = r(s.y)
    if (!out) { cmd('M'); put(sx); put(sy) } else { cmd('m'); put(sx - cx); put(sy - cy) }
    cx = sx; cy = sy
    const segs = [...s.segs]
    const end = segs.at(-1) // the closing line back to the start is implied by "z"
    if (end?.l && r(end.l[0]) === sx && r(end.l[1]) === sy) segs.pop()
    let last = 'm'
    for (const g of segs) {
      if (g.l) {
        const x = r(g.l[0]), y = r(g.l[1])
        // A step of a pixel or two (where a drawing's arc misses its line by
        // a hair) is dropped; the next piece starts from here instead.
        if (Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2) continue
        const [c, vs] = y === cy ? ['h', [x - cx]] : x === cx ? ['v', [y - cy]] : ['l', [x - cx, y - cy]]
        if (c !== last) cmd(c)
        vs.forEach(put)
        last = c; cx = x; cy = y
      } else {
        const p = g.c.map(r)
        if (last !== 'c') cmd('c')
        ;[p[0] - cx, p[1] - cy, p[2] - cx, p[3] - cy, p[4] - cx, p[5] - cy].forEach(put)
        last = 'c'; cx = p[4]; cy = p[5]
      }
    }
    cmd('z')
    cx = sx; cy = sy // after "z" the pen is back at the subpath's start
  }
  return out
}

// ── Tracing ──────────────────────────────────────────────────────────────────

/** Closed outlines where the field crosses `iso` (marching squares, edges
 *  interpolated). Paint is on the left of each outline, so outer edges and
 *  holes wind opposite ways. The field must be 0 along its border. */
function contours(F, W, H, iso = 0.5) {
  const hKey = (x, y) => (y * W + x) * 2, vKey = (x, y) => (y * W + x) * 2 + 1
  const next = new Map(), pos = new Map()
  const at = (x, y) => F[y * W + x]
  const point = key => {
    const e = key >> 1, x = e % W, y = (e - x) / W
    if (key & 1) { const a = at(x, y), b = at(x, y + 1); return [x, y + (iso - a) / (b - a)] }
    const a = at(x, y), b = at(x + 1, y)
    return [x + (iso - a) / (b - a), y]
  }
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const tl = at(x, y) >= iso, tr = at(x + 1, y) >= iso, br = at(x + 1, y + 1) >= iso, bl = at(x, y + 1) >= iso
    if (tl === tr && tr === br && br === bl) continue
    // Edges walked clockwise: top, right, bottom, left.
    const edges = [[tl, tr, hKey(x, y)], [tr, br, vKey(x + 1, y)], [br, bl, hKey(x, y + 1)], [bl, tl, vKey(x, y)]]
    const entries = [], exits = []
    edges.forEach(([a, b], j) => { if (a !== b) (a ? exits : entries).push(j) })
    const joined = entries.length === 2 && (at(x, y) + at(x + 1, y) + at(x + 1, y + 1) + at(x, y + 1)) / 4 >= iso
    for (const e of entries) {
      let best = -1
      for (let k = 1; k < 4; k++) { const j = joined ? (e - k + 4) % 4 : (e + k) % 4; if (exits.includes(j)) { best = j; break } }
      next.set(edges[e][2], edges[best][2])
    }
  }
  const loops = []
  for (const start of next.keys()) {
    if (pos.has(start)) continue
    const loop = []
    let k = start
    while (!pos.has(k)) { pos.set(k, true); loop.push(point(k)); k = next.get(k) }
    if (loop.length > 2) loops.push(loop)
  }
  return loops
}

const area = pts => { let a = 0; for (let j = 0; j < pts.length; j++) { const p = pts[j], q = pts[(j + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1] } return a / 2 }

// Euclidean distance transform (Felzenszwalb & Huttenlocher): squared
// distance from each pixel to the nearest pixel where `mask` is set.
function edt(mask, W, H) {
  const INF = 1e20, D = new Float64Array(W * H)
  for (let j = 0; j < W * H; j++) D[j] = mask[j] ? 0 : INF
  const f = new Float64Array(Math.max(W, H)), d = new Float64Array(Math.max(W, H))
  const v = new Int32Array(Math.max(W, H)), z = new Float64Array(Math.max(W, H) + 1)
  const pass = n => {
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]) }
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity
    }
    k = 0
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]] }
  }
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = D[y * W + x]; pass(H); for (let y = 0; y < H; y++) D[y * W + x] = d[y] }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = D[y * W + x]; pass(W); for (let x = 0; x < W; x++) D[y * W + x] = d[x] }
  return D
}
const grow = (B, W, H, r) => { const D = edt(B, W, H); return B.map((_, j) => (D[j] <= r * r ? 1 : 0)) }
const shrink = (B, W, H, r) => { const D = edt(B.map(b => 1 - b), W, H); return B.map((_, j) => (D[j] > r * r ? 1 : 0)) }
/** Paint every enclosed gap: whatever the outside can't reach. */
function fillHoles(B, W, H) {
  const out = new Uint8Array(W * H).fill(1), stack = [0]
  out[0] = 0
  while (stack.length) {
    const j = stack.pop(), x = j % W, y = (j - x) / W
    for (const k of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1]) {
      if (k >= 0 && out[k] && !B[k]) { out[k] = 0; stack.push(k) }
    }
  }
  return out
}
function blur(B, W, H) {
  // A small binomial blur, so a cleaned-up (binary) shape traces smoothly.
  const w = [1, 4, 6, 4, 1].map(v => v / 16), T = new Float32Array(W * H), O = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += w[k + 2] * (B[y * W + Math.min(W - 1, Math.max(0, x + k))]); T[y * W + x] = s }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += w[k + 2] * T[Math.min(H - 1, Math.max(0, y + k)) * W + x]; O[y * W + x] = s }
  return O
}

// Curve fitting (Schneider, "An Algorithm for Automatically Fitting Digitized
// Curves", Graphics Gems 1990), split at corners.
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], mul2 = (a, s) => [a[0] * s, a[1] * s]
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1], len2 = a => Math.hypot(a[0], a[1])
const unit = a => { const l = len2(a) || 1; return [a[0] / l, a[1] / l] }
const bez = (b, t) => { const m = 1 - t; return [0, 1].map(i => m * m * m * b[0][i] + 3 * m * m * t * b[1][i] + 3 * m * t * t * b[2][i] + t * t * t * b[3][i]) }
const bez1 = (b, t) => { const m = 1 - t; return [0, 1].map(i => 3 * (m * m * (b[1][i] - b[0][i]) + 2 * m * t * (b[2][i] - b[1][i]) + t * t * (b[3][i] - b[2][i]))) }
const bez2 = (b, t) => [0, 1].map(i => 6 * ((1 - t) * (b[2][i] - 2 * b[1][i] + b[0][i]) + t * (b[3][i] - 2 * b[2][i] + b[1][i])))

function fitCubic(P, first, last, t1, t2, tol) {
  const p0 = P[first], p3 = P[last]
  if (last - first === 1) { const d = len2(sub2(p3, p0)) / 3; return [[p0, add2(p0, mul2(t1, d)), add2(p3, mul2(t2, d)), p3]] }
  let u = [0]
  for (let j = first + 1; j <= last; j++) u.push(u.at(-1) + len2(sub2(P[j], P[j - 1])))
  u = u.map(v => v / u.at(-1))
  const generate = u => {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0
    for (let j = 0; j < u.length; j++) {
      const t = u[j], m = 1 - t, b0 = m * m * m, b1 = 3 * m * m * t, b2 = 3 * m * t * t, b3 = t * t * t
      const a1 = mul2(t1, b1), a2 = mul2(t2, b2)
      c00 += dot2(a1, a1); c01 += dot2(a1, a2); c11 += dot2(a2, a2)
      const r = sub2(P[first + j], add2(mul2(p0, b0 + b1), mul2(p3, b2 + b3)))
      x0 += dot2(a1, r); x1 += dot2(a2, r)
    }
    const det = c00 * c11 - c01 * c01, seg = len2(sub2(p3, p0))
    let al = det ? (x0 * c11 - x1 * c01) / det : 0, ar = det ? (c00 * x1 - c01 * x0) / det : 0
    if (al < 1e-6 * seg || ar < 1e-6 * seg || al > 3 * seg || ar > 3 * seg) al = ar = seg / 3
    return [p0, add2(p0, mul2(t1, al)), add2(p3, mul2(t2, ar)), p3]
  }
  const worst = (b, u) => {
    let max = 0, at = Math.floor((first + last) / 2)
    for (let j = 1; j < u.length - 1; j++) { const e = len2(sub2(bez(b, u[j]), P[first + j])) ** 2; if (e > max) { max = e; at = first + j } }
    return [max, at]
  }
  let b = generate(u), [err, split] = worst(b, u)
  if (err < tol * tol) return [b]
  if (err < 16 * tol * tol) {
    for (let it = 0; it < 12; it++) {
      u = u.map((t, j) => {
        const d = sub2(bez(b, t), P[first + j]), q1 = bez1(b, t), q2 = bez2(b, t), den = dot2(q1, q1) + dot2(d, q2)
        return den ? Math.min(1, Math.max(0, t - dot2(d, q1) / den)) : t
      })
      b = generate(u);
      [err, split] = worst(b, u)
      if (err < tol * tol) return [b]
    }
  }
  const tc = unit(sub2(P[split - 1], P[split + 1]))
  return [...fitCubic(P, first, split, t1, tc, tol), ...fitCubic(P, split, last, mul2(tc, -1), t2, tol)]
}

/** A traced outline as one subpath of lines and curves. */
function fitLoop(loop, tol, cornerDeg = 55) {
  // Drop points that nearly coincide (an edge crossing close to a pixel).
  const pts = []
  for (const p of loop) if (!pts.length || len2(sub2(p, pts.at(-1))) > 0.05) pts.push(p)
  if (pts.length > 2 && len2(sub2(pts[0], pts.at(-1))) <= 0.05) pts.pop()
  const n = pts.length, K = 3, at = j => pts[((j % n) + n) % n]
  if (n < 6) return { x: pts[0][0], y: pts[0][1], segs: pts.slice(1).map(p => ({ l: p })) }
  const turn = j => {
    const a = unit(sub2(at(j), at(j - K))), b = unit(sub2(at(j + K), at(j)))
    return Math.acos(Math.max(-1, Math.min(1, dot2(a, b)))) * 180 / Math.PI
  }
  // A corner: a sharp turn, the sharpest within K points either side.
  const tv = pts.map((_, j) => turn(j))
  const corners = []
  for (let j = 0; j < n; j++) {
    if (tv[j] <= cornerDeg) continue
    let peak = true
    for (let k = 1; k <= K && peak; k++) peak = tv[(j - k + n) % n] < tv[j] && tv[(j + k) % n] <= tv[j]
    if (peak) corners.push(j)
  }
  const runs = []
  if (!corners.length) runs.push({ P: [...pts, pts[0]], closed: true })
  else for (let c = 0; c < corners.length; c++) {
    const a = corners[c], b = corners[(c + 1) % corners.length] + (c === corners.length - 1 ? n : 0)
    const P = []
    for (let j = a; j <= b; j++) P.push(at(j))
    runs.push({ P })
  }
  const segs = []
  for (const { P, closed } of runs) {
    if (P.length < 2) continue
    const m = Math.min(K, P.length - 1)
    const t1 = closed ? unit(sub2(P[1], P.at(-2))) : unit(sub2(P[m], P[0]))
    const t2 = closed ? mul2(t1, -1) : unit(sub2(P.at(-1 - m), P.at(-1)))
    for (const b of fitCubic(P, 0, P.length - 1, t1, t2, tol)) {
      // A curve whose handles sit on its chord is a line.
      const chord = sub2(b[3], b[0]), L = len2(chord)
      const off = q => (L ? Math.abs(chord[0] * (q[1] - b[0][1]) - chord[1] * (q[0] - b[0][0])) / L : len2(sub2(q, b[0])))
      const inside = q => { const t = L ? dot2(sub2(q, b[0]), chord) / (L * L) : 0; return t >= -0.01 && t <= 1.01 }
      if (off(b[1]) < tol * 0.5 && off(b[2]) < tol * 0.5 && inside(b[1]) && inside(b[2])) segs.push({ l: b[3] })
      else segs.push({ c: [...b[1], ...b[2], ...b[3]] })
    }
  }
  const s = runs[0].P[0]
  return { x: s[0], y: s[1], segs }
}

// ── The browser's part ───────────────────────────────────────────────────────
// Everything here runs in the page: CSS, inheritance and transforms are the
// browser's own, so the shapes come out exactly as Commons draws them.

/** Every painted shape, with its path data, colour and full transform. */
function pageShapes(src) {
  const host = document.getElementById('host')
  host.innerHTML = src
  const root = host.querySelector('svg')
  root.removeAttribute('width'); root.removeAttribute('height')
  root.style.width = '800px'
  // Inline every <use> as a group holding a copy of its target.
  for (let round = 0; round < 8; round++) {
    const uses = [...root.querySelectorAll('use')]
    if (!uses.length) break
    for (const u of uses) {
      const ref = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').slice(1)
      const target = ref && root.querySelector(`[id="${CSS.escape(ref)}"]`)
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      for (const a of u.attributes) if (!/^(x|y|width|height|href|xlink:href)$/.test(a.name)) g.setAttribute(a.name, a.value)
      const x = u.x.baseVal.value, y = u.y.baseVal.value
      g.setAttribute('transform', `${u.getAttribute('transform') || ''} translate(${x} ${y})`)
      if (target) {
        const copy = target.cloneNode(true)
        copy.removeAttribute('id')
        for (const el of [copy, ...copy.querySelectorAll('*')]) el.setAttribute('data-clone', '1')
        if (copy.tagName === 'symbol') { const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g'); inner.append(...copy.childNodes); g.append(inner) } else g.append(copy)
      }
      u.replaceWith(g)
    }
  }
  const rootInv = root.getScreenCTM().inverse()
  const hex = c => {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c)
    return m ? '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('') : c
  }
  const shapes = []
  for (const el of root.querySelectorAll('path, rect, circle, ellipse, polygon, polyline')) {
    if (el.closest('defs, clipPath, mask, symbol, pattern, marker')) continue
    let hidden = false
    for (let x = el; x && x !== root; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') hidden = true }
    if (hidden) continue
    const cs = getComputedStyle(el), m = rootInv.multiply(el.getScreenCTM())
    let d
    const t = el.tagName
    if (t === 'path') d = el.getAttribute('d') || ''
    else if (t === 'rect') {
      const x = el.x.baseVal.value, y = el.y.baseVal.value, w = el.width.baseVal.value, h = el.height.baseVal.value
      let rx = el.rx.baseVal.value, ry = el.ry.baseVal.value
      if (!el.hasAttribute('rx')) rx = ry; if (!el.hasAttribute('ry')) ry = rx
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2)
      d = rx && ry ? `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`
        : `M${x} ${y}H${x + w}V${y + h}H${x}Z`
    } else if (t === 'circle' || t === 'ellipse') {
      const cx = el.cx.baseVal.value, cy = el.cy.baseVal.value
      const rx = t === 'circle' ? el.r.baseVal.value : el.rx.baseVal.value, ry = t === 'circle' ? rx : el.ry.baseVal.value
      d = `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`
    } else {
      const pts = [...el.points].map(p => `${p.x} ${p.y}`)
      d = `M${pts.join('L')}${t === 'polygon' ? 'Z' : ''}`
    }
    const ids = []
    for (let x = el; x && x !== root; x = x.parentElement) if (x.id) ids.push(x.id)
    shapes.push({ tag: t, id: el.id, ids, clone: el.hasAttribute('data-clone'), d, m: [m.a, m.b, m.c, m.d, m.e, m.f],
      fill: hex(cs.fill), fillRule: cs.fillRule, stroke: hex(cs.stroke), strokeWidth: parseFloat(cs.strokeWidth) || 0 })
  }
  return shapes
}

/** The file drawn `res` pixels across its longer side, as a field of how much
 *  of each pixel is paint (0–255), with an empty margin all round. */
async function pageField([src, res, opts]) {
  const doc = new DOMParser().parseFromString(src, 'image/svg+xml')
  const root = doc.documentElement
  for (const sel of opts.hide || []) for (const el of doc.querySelectorAll(sel)) el.remove()
  for (const [sel, fill] of opts.paint || []) for (const el of doc.querySelectorAll(sel)) { el.style.fill = fill; el.setAttribute('fill', fill) }
  if (opts.css) { const st = doc.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = opts.css; root.append(st) }
  let vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
  if (vb.length !== 4 || vb.some(isNaN)) vb = [0, 0, parseFloat(root.getAttribute('width')), parseFloat(root.getAttribute('height'))]
  if (opts.crop) vb = opts.crop
  root.setAttribute('viewBox', vb.join(' '))
  const k = res / Math.max(vb[2], vb[3]), w = Math.round(vb[2] * k), h = Math.round(vb[3] * k)
  root.setAttribute('width', w); root.setAttribute('height', h)
  root.setAttribute('preserveAspectRatio', 'none')
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' }))
  const img = new Image()
  await new Promise((ok, fail) => { img.onload = ok; img.onerror = () => fail(new Error('the browser could not draw this file')); img.src = url })
  const M = 6, W = w + 2 * M, H = h + 2 * M
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, M, M, w, h)
  const px = ctx.getImageData(0, 0, W, H).data
  // Two fields: how much of each pixel is paint, and (optionally) how much
  // is a hole to cut, both from its colour.
  const fields = [opts.ink || 'a', opts.hole || '0'].map(expr => {
    const f = new Function('r', 'g', 'b', 'a', 'L', `return (${expr})`), out = new Uint8Array(W * H)
    for (let j = 0; j < W * H; j++) {
      const r = px[4 * j] / 255, g = px[4 * j + 1] / 255, b = px[4 * j + 2] / 255, a = px[4 * j + 3] / 255
      const v = a ? f(r, g, b, a, 0.2126 * r + 0.7152 * g + 0.0722 * b) : 0
      out[j] = Math.round(255 * Math.max(0, Math.min(1, v)))
    }
    let bin = ''
    for (let j = 0; j < out.length; j += 0x8000) bin += String.fromCharCode(...out.subarray(j, j + 0x8000))
    return btoa(bin)
  })
  return { W, H, data: fields[0], holes: fields[1] }
}

// ── Building one symbol ──────────────────────────────────────────────────────

/** Turned `deg` degrees clockwise (a sword drawn on the slant, stood upright). */
const turned = (subs, deg) => {
  if (!deg) return subs
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
  return transform(subs, [c, s, -s, c, 0, 0])
}

/** Twice the signed area a subpath encloses (curves sampled). */
function subArea(sp) {
  const pts = [[sp.x, sp.y]]
  let [px, py] = [sp.x, sp.y]
  for (const g of sp.segs) {
    if (g.l) { pts.push(g.l); [px, py] = g.l; continue }
    const b = [[px, py], [g.c[0], g.c[1]], [g.c[2], g.c[3]], [g.c[4], g.c[5]]]
    for (let t = 0.125; t <= 1; t += 0.125) pts.push(bez(b, t))
    ;[px, py] = [g.c[4], g.c[5]]
  }
  return 2 * area(pts)
}
/** The same outline walked the other way round. */
function reversed(sp) {
  const ends = [[sp.x, sp.y], ...sp.segs.map(g => (g.l ? g.l : g.c.slice(4)))]
  const segs = sp.segs.map((g, j) => {
    const to = ends[j]
    return g.l ? { l: to } : { c: [g.c[2], g.c[3], g.c[0], g.c[1], ...to] }
  }).reverse()
  const [x, y] = ends.at(-1)
  return { x, y, segs }
}

async function vectorSymbol(page, src, s) {
  const shapes = await page.evaluate(pageShapes, src)
  const picked = shapes.filter((e, j) => (s.pick ? s.pick(e, j) : e.fill !== 'none'))
  if (!picked.length) throw new Error(`${s.kind}: no shapes picked from ${s.file}`)
  let subs = []
  for (const e of picked) {
    let own = transform(parsePath(e.d).filter((_, j) => !s.subpaths || s.subpaths(j)), e.m)
    // Shapes painted in the background colour (`holes`) cut out of the
    // shapes under them: paint winds one way, holes the other, and the
    // nonzero rule does the rest.
    if (s.holes) { const hole = s.holes(e); own = own.map(sp => ((subArea(sp) < 0) !== hole ? reversed(sp) : sp)) }
    subs.push(...own)
  }
  const evenOdd = s.evenOdd ?? picked.some(e => e.fillRule === 'evenodd')
  return { subs: normalize(turned(subs, s.turn)), evenOdd }
}

async function traceSymbol(page, src, s) {
  const res = s.res || RES
  const { W, H, data, holes } = await page.evaluate(pageField, [src, res, { ink: s.ink, hole: s.hole, hide: s.hide, paint: s.paint, crop: s.crop, css: s.css }])
  let F = Float32Array.from(Buffer.from(data, 'base64'), v => v / 255)
  if (s.ops?.length || s.hole) {
    let B = Uint8Array.from(F, v => (v >= 0.5 ? 1 : 0))
    // Hole colours, with the specks inside them (highlights, shading) closed
    // up, are cut out of the paint: first, or where the ops say "cut" (grown
    // by N px, so a hairline outline becomes a gap that shows).
    let Hb = s.hole && Uint8Array.from(Buffer.from(holes, 'base64'), v => (v >= 128 ? 1 : 0))
    if (Hb && s.holeClose) Hb = shrink(grow(Hb, W, H, s.holeClose), W, H, s.holeClose)
    const ops = Hb && !s.ops?.some(([op]) => op === 'cut') ? [['cut', 0], ...(s.ops || [])] : s.ops || []
    for (const [op, r] of ops) {
      if (op === 'cut') { const C = r ? grow(Hb, W, H, r) : Hb; B = B.map((b, j) => b & (1 - C[j])); continue }
      if (op === 'close') B = shrink(grow(B, W, H, r), W, H, r)
      else if (op === 'open') B = grow(shrink(B, W, H, r), W, H, r)
      else if (op === 'grow') B = grow(B, W, H, r)
      else if (op === 'shrink') B = shrink(B, W, H, r)
      else if (op === 'fill') B = fillHoles(B, W, H)
      else if (op === 'ring') { const inner = shrink(B, W, H, r); B = B.map((b, j) => b & (1 - inner[j])) }
      else throw new Error(`unknown op ${op}`)
    }
    F = blur(B, W, H)
  }
  // Outlines wind one way, holes the other (see contours): each has its own
  // smallest size, so specks of paint and pinholes both go.
  const minArea = s.minArea ?? 40, minHole = s.minHole ?? minArea
  const loops = contours(F, W, H).filter(l => { const a = area(l); return a > 0 ? a >= minArea : -a >= minHole })
  const subs = loops.map(l => fitLoop(l, s.tol ?? 0.7, s.corner))
  return { subs: normalize(turned(subs, s.turn)), evenOdd: true }
}

// ── Main ─────────────────────────────────────────────────────────────────────

const require = createRequire(import.meta.url)
let playwright
try { playwright = require(process.env.PLAYWRIGHT || 'playwright') } catch {
  throw new Error('Playwright is needed: npm i --no-save playwright (or set PLAYWRIGHT=/path/to/playwright)')
}

// What the last run wrote, kept for symbols this run skips (--only) or fails.
const previous = { art: {}, credit: {} }
if (fs.existsSync(OUT)) {
  const text = fs.readFileSync(OUT, 'utf8')
  for (const m of text.matchAll(/^  (\w+): \{ evenOdd: (true|false), d: ("[^"]*") \},$/gm)) previous.art[m[1]] = { evenOdd: m[2] === 'true', d: JSON.parse(m[3]) }
  for (const m of text.matchAll(/^  (\w+): (\{ file: .*\}),$/gm)) previous.credit[m[1]] = JSON.parse(m[2].replace(/(\w+): /g, '"$1": '))
}
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
const page = await browser.newPage()
await page.setContent('<div id="host"></div>')

const art = {}, credit = {}
let failed = 0
for (const s of SOURCES) {
  try {
    const { svg, wikitext } = await cached(s.file)
    if (!new RegExp(`\\{\\{\\s*(self\\s*\\|[^}]*)?${s.tpl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(wikitext)) {
      throw new Error(`${s.file}: its page no longer carries {{${s.tpl}}}; check the licence`)
    }
    credit[s.kind] = { file: s.file, url: commons(s.file), author: s.author, licence: s.licence, ...(LICENCE_URLS[s.licence] ? { licenceUrl: LICENCE_URLS[s.licence] } : {}) }
    if (ONLY && !ONLY.has(s.kind) && previous.art[s.kind]) { art[s.kind] = previous.art[s.kind]; continue }
    const { subs, evenOdd } = s.mode === 'vector' ? await vectorSymbol(page, svg, s) : await traceSymbol(page, svg, s)
    const d = format(subs)
    art[s.kind] = { d, evenOdd }
    log(`${s.kind.padEnd(13)} ${String(d.length).padStart(5)} B  ${subs.length} outlines  ${s.file}`)
  } catch (err) {
    failed++
    log(`${s.kind}: ${err.message}`)
    if (previous.art[s.kind] && previous.credit[s.kind]) { art[s.kind] = previous.art[s.kind]; credit[s.kind] = previous.credit[s.kind] }
  }
}
await browser.close()

const kinds = SOURCES.map(s => s.kind).filter(k => art[k])
const q = JSON.stringify
fs.writeFileSync(OUT, `// Generated by scripts/studio/symbols.mjs from artwork on Wikimedia Commons.
// Don't edit by hand: change the sources there and run it again.
//
// Each symbol is one path, centred on 0,0 and fitting inside -1..1 with the
// artwork's own proportions, painted in one colour (evenOdd: the even-odd fill
// rule, for the holes).

export type ArtKind = ${kinds.map(k => q(k)).join(' | ')}

export const SYMBOL_ART: Record<ArtKind, { d: string; evenOdd: boolean }> = {
${kinds.map(k => `  ${k}: { evenOdd: ${art[k].evenOdd}, d: ${q(art[k].d)} },`).join('\n')}
}

/** Where each symbol's artwork comes from, for crediting it. */
export const credit: Record<ArtKind, { file: string; url: string; author: string; licence: string; licenceUrl?: string }> = {
${kinds.map(k => `  ${k}: { ${Object.entries(credit[k]).map(([a, v]) => `${a}: ${q(v)}`).join(', ')} },`).join('\n')}
}
`)
log(`wrote ${path.relative(ROOT, OUT)} (${kinds.length} symbols${failed ? `, ${failed} failed` : ''})`)
if (failed) process.exitCode = 1

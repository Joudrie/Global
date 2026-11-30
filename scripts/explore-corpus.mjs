// Share codes for testing Explore's check of posted flags: the database's
// (private.explore_design_problem in supabase/migrations/20261129100000_explore.sql)
// and the app's copy of it (designProblem in src/account/explore.ts).
//
//   goodDesigns(ROOT)  flags made with Flag Studio's own code, every kind of
//                      thing a flag can hold: every symbol, emblem, coat of
//                      arms (with its parts hidden and recoloured), star
//                      pattern, layout, stripes, bars and shape, pieces lifted
//                      out of real flags, flags in the corner, stretched,
//                      flipped, locked and outlined layers, real flags and
//                      flags from the Codex, random flags and the Ideas wall's
//                      riffs. Each one, made into an Explore code
//                      (exploreCode), must be accepted.
//   untouchedDesigns(ROOT)  real flags and layouts exactly as they come:
//                      refused as "untouched".
//   attacks()          codes made by hand to hide words or break the check:
//                      text in every string, unknown keys, wrong types, huge
//                      numbers, too many layers, nested objects, keys written
//                      twice, broken encodings. Every one must be refused.
//
// scripts/explore.test.mjs runs them all through designProblem, and checks
// it gives the database's answers, recorded in scripts/explore-fixtures.json.
// After changing the check (in the SQL and in explore.ts) or attacks(),
// record them again against a database with supabase/explore-setup.sql run
// (a local one: the query only reads, through a temporary table):
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/explore-corpus.mjs sql > /tmp/explore-corpus.sql
//   psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f /tmp/explore-corpus.sql > /tmp/explore-answers.tsv
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/explore-corpus.mjs fixtures /tmp/explore-answers.tsv
//
// The last step stops if the database refused a good flag or took an attack.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

/** A deterministic random number generator (Park–Miller), so the corpus is the same every run. */
export const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647

/** A share code from JSON text, byte for byte (base64url, no padding). */
export const codeOf = text => Buffer.from(text, 'utf8').toString('base64url')

export async function goodDesigns(ROOT) {
  const src = f => import(path.join(ROOT, 'src', f))
  const S = await src('utils/flagStudio.ts')
  const { PATTERNS, STAR_KINDS } = await src('utils/starPatterns.ts')
  const { EMBLEMS } = await src('data/emblems.ts')
  const { STUDIO_FLAGS } = await src('data/studioFlags.ts')
  const { FLAGS } = await src('data/flags.ts')
  const { ARMS_PARTS } = await src('data/armsParts.ts')
  const { remixBase } = await src('utils/codexRemix.ts')
  const { HOSTED_FLAGS } = await src('data/hostedFlags.ts')
  const { LOCAL_FLAGS } = await src('data/localFlags.ts')
  const { EUROPE_CITY_FLAGS } = await src('data/cityFlags.ts')
  const { variations } = await src('utils/flagVariations.ts')
  await S.loadArmsParts() // coats of arms' edits are checked against their real parts

  const out = []
  const add = (label, design) => out.push({ label, design })
  let n = 0
  const id = () => `t${n++}`
  const ov = (kind, extra = {}) => ({ id: id(), kind, x: 500, y: 333, size: 300, rot: 0, color: '#ffffff', ...extra })
  const nordic = (over = {}) => ({ ...S.newDesign('layout:nordic', 'My flag'), parts: { 0: { f: '#1f6f6b' }, 1: { f: '#e3b23c' } }, ...over })
  const on = (base, overlays, over = {}) => ({ ...S.newDesign(base, 'My flag'), overlays, ...over })
  const recoloured = base => ({ ...S.newDesign(base, 'My flag'), parts: { 0: { f: '#123456' } } })
  const r = seeded(20261130)
  const pick = a => a[Math.floor(r() * a.length)]

  // Every layout, recoloured part by part, a part hidden, and at every shape.
  for (const l of S.LAYOUTS) {
    const parts = Object.fromEntries(l.parts.map((_, i) => [i, { f: S.FLAG_PALETTE[(i * 5) % S.FLAG_PALETTE.length] }]))
    add(`layout ${l.id}, every part recoloured`, { ...S.newDesign(`layout:${l.id}`, l.name), parts })
    add(`layout ${l.id}, a part hidden`, { ...S.newDesign(`layout:${l.id}`, l.name), parts: { [l.parts.length - 1]: { h: 1 } } })
    add(`layout ${l.id}, outline colour`, { ...S.newDesign(`layout:${l.id}`, l.name), parts: { 0: { s: '#000000', f: '#FFFFFF' } } })
    if (l.stripes) add(`layout ${l.id} as stripes`, S.stripesDesign(l.stripes.dir, l.stripes.colors, l.name))
  }
  for (const ratio of S.RATIOS.filter(x => x.value)) {
    add(`ratio ${ratio.label} on a layout`, nordic({ ratio: ratio.value }))
    add(`ratio ${ratio.label} on a real flag`, { ...recoloured('real:fr'), ratio: ratio.value })
    add(`ratio ${ratio.label} on stripes`, { ...S.stripesDesign('v', ['#ff0000', '#ffffff', '#0000ff'], 'x'), ratio: ratio.value })
  }
  add('ratio 1:2 with a refitted symbol', nordic({ ratio: 2, overlays: S.refitOverlays([ov('star5')], 667, 500) }))

  // Every symbol, in every option a layer can have.
  for (const s of S.SYMBOLS) {
    add(`symbol ${s.kind}`, nordic({ overlays: [ov(s.kind, { color: pick(S.FLAG_PALETTE) })] }))
    add(`symbol ${s.kind}, lower-case colour, turned`, nordic({ overlays: [ov(s.kind, { color: pick(S.FLAG_PALETTE).toLowerCase(), rot: Math.floor(r() * 360) })] }))
  }
  const looks = [
    ['outlined thinnest', o => ({ ...o, outline: S.OUTLINE_MIN })],
    ['outlined thickest', o => ({ ...o, outline: S.OUTLINE_MAX })],
    ['outlined 6.5', o => ({ ...o, outline: 6.5 })],
    ['outlined art default', o => ({ ...o, outline: S.OUTLINE_ART_DEFAULT })],
    ['flipped across', o => S.flipOverlay(o, 'x')],
    ['flipped down', o => S.flipOverlay(o, 'y')],
    ['flipped both ways', o => S.flipOverlay(S.flipOverlay(o, 'x'), 'y')],
    ['stretched widest', o => S.withStretch(o, S.STRETCH_MAX, 1)],
    ['squashed most', o => S.withStretch(o, S.STRETCH_MIN, S.STRETCH_MIN)],
    ['stretched 1.37 by 0.66', o => S.withStretch(o, 1.37, 0.66)],
    ['stretched past the limit (kept tidy)', o => S.withStretch(o, 9, 0.01)],
    ['hidden', o => ({ ...o, hidden: true })],
    ['locked', o => S.withLock(o, true)],
    ['hidden, locked, flipped, stretched and outlined', o => S.withStretch({ ...S.withLock(o, true), hidden: true, fx: true, fy: true, outline: 12 }, 2.5, 0.5)],
    ['turned 359°', o => ({ ...o, rot: 359 })],
    ['turned to 360 by a drag', o => ({ ...o, rot: 359.6 })],
    ['off the flag to the left', o => ({ ...o, x: -240, y: -80 })],
    ['off the flag to the right', o => ({ ...o, x: 1400, y: 900 })],
    ['tiny', o => ({ ...o, size: 4 })],
    ['huge', o => ({ ...o, size: 3000 })],
    ['at fractional places', o => ({ ...o, x: 333.33, y: 166.67, size: 222.5, rot: 12.4 })],
  ]
  for (const [what, f] of looks) {
    add(`star ${what}`, nordic({ overlays: [f(ov('star5'))] }))
    add(`emblem ${what}`, nordic({ overlays: [f(ov('emblem', { emblem: 'mx', color: '' }))] }))
    add(`coat of arms ${what}`, nordic({ overlays: [f(ov('arms', { arms: 'ad', color: '', ratio: 0.93 }))] }))
    add(`star pattern ${what}`, nordic({ overlays: [f(ov('pattern', { pattern: { kind: 'rows', n: 50, star: 'star5' } }))] }))
  }
  add('a symbol mirrored to the other side', nordic({ overlays: [ov('crescent', { x: 200, rot: 30 }), S.mirrorOverlay(ov('crescent', { x: 200, rot: 30 }))] }))

  // Every emblem, in its own colours and tinted.
  for (const e of EMBLEMS) {
    add(`emblem ${e.code}`, recoloured('layout:tricolour-v'))
    out[out.length - 1].design.overlays = [ov('emblem', { emblem: e.code, color: '' })]
    add(`emblem ${e.code}, tinted`, nordic({ overlays: [ov('emblem', { emblem: e.code, color: pick(S.FLAG_PALETTE) })] }))
  }

  // Every coat of arms: as it is, with parts hidden, one part recoloured, a
  // colour changed everywhere, and all three.
  for (const a of ARMS_PARTS) {
    const code = a.code.toLowerCase()
    const ids = a.parts.map(p => p.id)
    const fills = [...new Set(a.parts.flatMap(p => p.fills))]
    const arms = (edits, extra = {}) => S.withArmsEdits(ov('arms', { arms: code, color: '', ratio: a.viewBox[2] / a.viewBox[3], ...extra }), edits)
    add(`arms ${code}`, nordic({ overlays: [arms(undefined)] }))
    add(`arms ${code}, parts hidden`, nordic({ overlays: [arms({ hidden: ids.slice(0, 3) })] }))
    add(`arms ${code}, a part recoloured`, nordic({ overlays: [arms({ recolor: { [ids[ids.length - 1]]: '#0055ff' } })] }))
    add(`arms ${code}, a colour everywhere`, nordic({ overlays: [arms({ recolor: { '*': { [fills[0]]: '#00aa00' } } })] }))
    add(`arms ${code}, every edit, tinted and outlined`, nordic({ overlays: [arms({
      hidden: ids.slice(-2),
      recolor: { [ids[0]]: '#d52b1e', ...(ids[1] ? { [ids[1]]: '#123abc' } : {}), '*': Object.fromEntries(fills.slice(0, 4).map((f, i) => [f, ['#ffffff', '#000000', '#c8102e', '#1f6f6b'][i]])) },
    }, { outline: 2, fx: true })] }))
  }
  // The most parts one coat of arms can have hidden, and colours changed everywhere.
  const busy = [...ARMS_PARTS].sort((x, y) => y.parts.length - x.parts.length)[0]
  add(`arms ${busy.code}, every part hidden`, nordic({ overlays: [S.withArmsEdits(ov('arms', { arms: busy.code.toLowerCase(), color: '' }), { hidden: busy.parts.map(p => p.id) })] }))
  add(`arms ${busy.code}, every colour changed`, nordic({ overlays: [S.withArmsEdits(ov('arms', { arms: busy.code.toLowerCase(), color: '' }),
    { recolor: { '*': Object.fromEntries([...new Set(busy.parts.flatMap(p => p.fills))].map(f => [f, '#0055ff'])) } })] }))

  // Every star pattern: each kind at its smallest, usual and largest count, with each star, and straight rows.
  for (const p of PATTERNS) {
    for (const count of new Set([p.min, p.n, p.max])) for (const star of STAR_KINDS) {
      add(`pattern ${p.kind} ${count} ${star}`, nordic({ overlays: [ov('pattern', { pattern: { kind: p.kind, n: count, star }, color: '#FFFFFF' })] }))
    }
    if (p.kind === 'rows') for (const count of [p.min, 48, p.max]) add(`pattern rows ${count} straight`, nordic({ overlays: [ov('pattern', { pattern: { kind: 'rows', n: count, star: 'star5', grid: true } })] }))
  }
  add('a pattern from before patterns had every field', nordic({ overlays: [ov('pattern', { pattern: undefined })] }))

  // Pieces lifted out of real flags (Move the eagle): a run of shapes, some
  // scattered ones, the emblem, shared shapes, recoloured, moved and turned,
  // and a big emblem whose hundreds of shapes ride in p.x.
  const realOrQuiz = code => S.countryBase(code)
  const pieceOn = (code, ids, nParts, opts = {}) => {
    const d = { ...S.newDesign(realOrQuiz(code), 'x'), parts: opts.parts ?? {} }
    return S.liftPieces(d, { ids, box: opts.box ?? [300, 200, 400, 300], emblem: opts.emblem }, opts.fh ?? 714, nParts, id(), opts.shared ?? [])
  }
  const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
  const PIECES = ['al', 'mx', 'eg', 'zm', 'ug', 'zw', 'pg', 'ki', 'bt', 'lk', 'cy', 'kz', 'lb', 'ca', 'br', 'tr', 'ar', 'uy', 'kh', 'np', 'by',
    'rs', 'me', 'es', 'pt', 'ec', 'ad', 'md', 'sm', 'gt', 'sv', 'ni', 'cr', 'do', 'bo', 'hr', 'sk', 'si', 'fj', 'ht', 'pe', 've', 'mt', 'li', 'va', 'af', 'ir', 'sa']
  for (const [i, code] of PIECES.entries()) {
    const nParts = 40 + i * 37
    const ids = [...run(2, 2 + (i % 9)), ...(i % 2 ? [nParts - 1] : []), ...(i % 3 ? [] : [14, 16, 18])]
    let d = pieceOn(code, ids, nParts, { emblem: i % 4 !== 1, box: [210 + i, 120.5 + i / 3, 380.25, 290.75], fh: 500 + i * 10, shared: i % 5 ? [] : [0] })
    const p = d.overlays[0]
    if (i % 3 === 0) d = { ...d, overlays: [S.pieceSetColour(p, ids[0], 'f', '#C8102E')] }
    if (i % 3 === 1) d = { ...d, overlays: [{ ...S.pieceSetColour(S.pieceSetColour(p, ids[1], 's', '#000000'), ids[0], 'f', '#ffffff'), x: 640, y: 300, rot: 15 }] }
    if (i % 3 === 2) d = { ...d, overlays: [S.withStretch(S.withLock({ ...p, color: '#ffffff', outline: 3, fy: true, hidden: i % 2 === 0 }, true), 1.25, 0.8)] }
    add(`piece of ${code}`, d)
  }
  add('a big emblem lifted out (hundreds of shapes, with gaps)', pieceOn('ec', [...run(5, 400).filter(x => x % 7 !== 3), ...run(410, 420)], 1200, { emblem: true }))
  add('scattered shapes lifted out (a long list of single numbers)', pieceOn('br', run(1, 160).filter(x => x % 3 === 0), 300, { emblem: false }))
  add('two pieces from one flag, one of them put on top', (() => {
    const d = pieceOn('pt', run(3, 40), 120, { emblem: true })
    return S.liftPieces(d, { ids: [50, 51, 52, 60], box: [100, 100, 50, 60] }, 714, 120, id())
  })())

  // Flags in the corner: every way they're made.
  const codexCf = Object.values(HOSTED_FLAGS).map(u => remixBase(u)).filter(Boolean)
  const codexWm = Object.values(LOCAL_FLAGS).filter(u => typeof u === 'string' && u.startsWith('/flags/wm/')).map(u => remixBase(u)).filter(Boolean)
  const codexCt = EUROPE_CITY_FLAGS.map(c => remixBase(c.flagUrl)).filter(Boolean)
  const cantonFroms = ['real:gb', 'flag:us', 'real:au', 'flag:gb-eng', codexCf[3], codexWm[5], codexCt[7]]
  for (const [i, from] of cantonFroms.entries()) {
    for (const size of ['quarter', 'canton']) {
      const c = S.newCanton(from, 667, size, 1.5 + i / 10, id())
      add(`canton ${from} ${size}`, on('layout:plain', [c], { parts: { 0: { f: '#0b3d91' } } }))
      add(`canton ${from} ${size}, edge line, recoloured, stretched`, on(S.countryBase('NZ'), [S.withStretch({ ...S.pieceSetColour(S.pieceSetColour(c, 1, 'f', '#007A3D'), 3, 's', '#ffffff'), color: '#ffffff' }, 1.2, 1)]))
      add(`canton ${from} ${size}, moved, turned, flipped, hidden and locked`, on('stripes', [{ ...S.withLock(c, true), x: 600, y: 300, rot: 15, fx: true, hidden: true }], { stripes: { dir: 'h', w: [1, 1, 1] }, parts: { 0: { f: '#c8102e' } } }))
    }
  }
  add('a canton on a short flag (refitted)', on('layout:tricolour-h', [S.newCanton('real:gb', 333, 'canton', 2, id())], { ratio: 3 }))

  // Stripes: two to nine bands, across and down, even and dragged.
  for (let bands = 2; bands <= 9; bands++) for (const dir of ['h', 'v']) {
    const d = S.stripesDesign(dir, Array.from({ length: bands }, (_, i) => S.STRIPE_COLORS[i % S.STRIPE_COLORS.length]), 'x')
    add(`stripes ${bands} ${dir}`, d)
    const w = d.stripes.w.map((x, i) => (i === 0 ? x * 0.873 : i === 1 ? x + 0.127 : x))
    add(`stripes ${bands} ${dir}, a border dragged`, { ...d, stripes: { dir, w } })
  }
  add('stripes, the thinnest band a drag allows', { ...S.stripesDesign('h', ['#000000', '#ffffff', '#c8102e'], 'x'), stripes: { dir: 'h', w: [0.12, 2.76, 0.12] } })
  add('stripes with a wide centre band', { ...S.stripesDesign('v', ['#c8102e', '#fcd116', '#c8102e'], 'x'), stripes: { dir: 'v', w: [1, 2, 1] } })

  // Bars made thicker and thinner, and the Nordic cross's upright moved.
  for (const [layout, spec] of Object.entries(S.BAR_LAYOUTS)) {
    for (const w of [spec.min, (spec.min + spec.max) / 2, spec.max, 0.1234567]) add(`bars ${layout} ${w}`, S.withBars(S.newDesign(`layout:${layout}`, 'x'), { w }))
  }
  for (const x of [S.CROSS_X_MIN, 0.5, S.CROSS_X_MAX, 0.33333]) {
    add(`nordic upright at ${x}`, S.withBars(S.newDesign('layout:nordic', 'x'), { x }))
    add(`nordic upright at ${x}, thick`, S.withBars(nordic(), { w: 0.3, x }))
  }

  // Real flags: every one with official artwork, and every quiz flag, changed somehow.
  for (const code of Object.keys(STUDIO_FLAGS)) add(`real:${code} recoloured`, recoloured(`real:${code}`))
  for (const f of FLAGS) add(`${S.countryBase(f.code)} with a part hidden`, { ...S.newDesign(S.countryBase(f.code), `New ${f.name}`), parts: { 2: { h: 1 } } })
  // Flags from the Codex (Redesign this flag): every country and region file, and some of each kind of Commons file.
  for (const file of fs.readdirSync(path.join(ROOT, 'public/flags')).filter(f => f.endsWith('.svg'))) {
    const base = remixBase(`/flags/${file}`)
    if (base) add(`codex ${base} recoloured`, recoloured(base))
  }
  for (const base of [...codexCf.slice(0, 25), ...codexWm.slice(0, 25), ...codexCt.slice(0, 25)]) add(`codex ${base} with a star`, on(base, [ov('star5')]))

  // Names, mottos, nation facts and uploaded pictures never reach the code.
  add('named, with a motto and nation facts', nordic({ name: 'Free Kingdom of Teal', motto: 'Unity, Gold & “Peace”', nation: { capital: 'Port Town', demonym: 'Tealish', anthem: 'Hymn', colours: 'Teal for the sea' } }))
  add('an uploaded picture with a symbol', nordic({ overlays: [ov('image', { src: 'data:image/png;base64,AAAA', ratio: 1.5 }), ov('star5')] }))
  add('sixty layers', nordic({ overlays: Array.from({ length: 60 }, (_, i) => ov(S.SYMBOLS[i % S.SYMBOLS.length].kind, { x: 10 + i * 16, y: 20 + (i % 9) * 70, size: 40 })) }))

  // Random flags (Random) and the Ideas wall's riffs on them.
  const emblemCodes = EMBLEMS.map(e => e.code)
  const arms = ARMS_PARTS.slice(0, 40).map(a => ({ code: a.code.toLowerCase(), ratio: a.viewBox[2] / a.viewBox[3] }))
  for (let i = 0; i < 150; i++) add(`random ${i}`, S.randomDesign(emblemCodes, seeded(1000 + i)))
  for (let i = 0; i < 25; i++) {
    const start = i % 5 === 0 ? recoloured(realOrQuiz(pick(FLAGS).code)) : S.randomDesign(emblemCodes, seeded(5000 + i))
    for (const [k, riff] of variations(start, 8, seeded(9000 + i), { emblems: emblemCodes, arms }).entries()) add(`riff ${i}.${k} ${riff.kind}: ${riff.label}`, riff.design)
  }
  return out
}

/** Flags exactly as they come: refused as "untouched" (a name, motto, ratio left as it is, or an uploaded picture, changes nothing). */
export async function untouchedDesigns(ROOT) {
  const S = await import(path.join(ROOT, 'src/utils/flagStudio.ts'))
  return [
    ...S.LAYOUTS.filter(l => !l.stripes).map(l => ({ label: `layout ${l.id} as it comes`, design: S.newDesign(`layout:${l.id}`, l.name) })),
    { label: 'Japan as it comes', design: S.newDesign(S.countryBase('JP'), 'New Japan') },
    { label: 'a quiz flag as it comes', design: S.newDesign('flag:xk', 'x') },
    { label: 'a Codex flag as it comes', design: S.newDesign('flag:cf-87fa2862f2628e1a', 'x') },
    { label: 'France with only an uploaded picture', design: { ...S.newDesign('real:fr', 'x'), overlays: [{ id: 'p', kind: 'image', src: 'data:image/png;base64,AA', x: 500, y: 333, size: 300, rot: 0, color: '' }] } },
    { label: 'an empty part override', design: { ...S.newDesign('real:jp', 'x'), parts: { 0: {} } } },
  ]
}

// ── Codes made by hand ──────────────────────────────────────────────────────

/** A good code with one of every kind of layer, to change one thing at a time. */
export const SAMPLE = () => ({
  n: '', b: 'layout:nordic',
  p: { 0: { f: '#1f6f6b' }, 1: { f: '#e3b23c', s: '#000000' }, 2: { h: 1 }, 3: { f: '#ffffff', x: 1 }, x: [[4, 9], 12] },
  o: [
    ['star5', 139, 139, 150, 0, '#fffcf4'],
    ['crescent', 500, 333, 300, 45, '#FCD116', { h: 1, lk: 1, l: 6, fx: 1, fy: 1, sw: 1.5, sh: 0.5 }],
    ['emblem', 500, 333, 300, 0, '', 'mx'],
    ['arms', 500, 333, 400, 0, '', 'ad', { x: ['cows', 'frame'], c: { cows: '05f' }, a: { d52b1e: '0a0' } }],
    ['pattern', 222, 167, 250, 0, '#e3b23c', 'ring.12.5'],
    ['piece', 500, 357, 437, 0, '', 'real:al', { k: [[1, 2], 3, 714, 500, 357, 437, 408, 436.2, 1], q: { 1: { f: '#000000' } } }],
    ['canton', 250, 167, 500, 0, '#ffffff', 'real:gb', { cr: 1.497, q: { 1: { f: '#007a3d' } } }],
  ],
  r: 1.5,
  g: { w: 0.25, x: 0.4 },
})
const STRIPED = () => ({ n: '', b: 'stripes', p: { 0: { f: '#c8102e' } }, o: [], s: { d: 'h', w: [1, 2, 1] } })
const LAYER = { star: 0, crescent: 1, emblem: 2, arms: 3, pattern: 4, piece: 5, canton: 6 }

/** The sample with one value changed (path into it, new value; undefined deletes it). */
function changed(path, value, from = SAMPLE()) {
  const j = from
  let at = j
  for (const k of path.slice(0, -1)) at = at[k]
  const last = path[path.length - 1]
  if (value === undefined) { if (Array.isArray(at)) at.splice(last, 1); else delete at[last] } else at[last] = value
  return j
}
const opt = (layer, key, value) => {
  const j = SAMPLE()
  const o = j.o[LAYER[layer]]
  const i = o.findIndex(v => v && typeof v === 'object' && !Array.isArray(v))
  if (i < 0) o.push({ [key]: value }); else if (value === undefined) delete o[i][key]; else o[i][key] = value
  return j
}
const long = (n, c = 'a') => c.repeat(n)

export function attacks() {
  const list = []
  const json = (label, j) => list.push({ label, code: codeOf(JSON.stringify(j)) })
  const text = (label, t) => list.push({ label, code: codeOf(t) })
  const raw = (label, code) => list.push({ label, code })
  const base = JSON.stringify(SAMPLE())
  const swap = (label, a, b) => { if (!base.includes(a)) throw new Error(`${label}: ${a}`); text(label, base.replace(a, b)) }

  // ── Words where the flag's own words would go ──
  json('a name', changed(['n'], 'Free Kingdom'))
  json('a name with no spaces', changed(['n'], 'hello'))
  json('a name that is a number', changed(['n'], 5))
  json('a motto', { ...SAMPLE(), m: 'Unity' })
  json('nation facts', { ...SAMPLE(), f: { c: 'Port' } })
  json('an empty motto', { ...SAMPLE(), m: '' })
  json('an unknown top-level key holding words', { ...SAMPLE(), z: 'hello' })
  json('an unknown top-level key holding a number', { ...SAMPLE(), t: 1 })
  swap('a __proto__ key', '"n":""', '"n":"","__proto__":{}')

  // ── The base ──
  for (const b of ['layout:hello-world', 'layout:nordic2', 'layout:', 'flag:hello-world-x', 'flag:helloworld', 'real:buyfakepills', 'flag:a', 'flag:cf-0123456789abcdef0',
    'flag:cf-0123456789abcdeg', 'flag:wm-0123456789abc', 'flag:ct-0123456789a', 'real:FR', 'Stripes', 'stripes-x', 'https://example.com/a.svg',
    'flag:gb-hello-wor', 'image:fr', 'real:cf-0123456789abcdef'])
    json(`base ${b}`, changed(['b'], b))
  json('base missing', changed(['b'], undefined))
  json('base a number', changed(['b'], 5))
  json('base an object', changed(['b'], { b: 'layout:nordic' }))

  // ── Shapes of the top-level values ──
  json('p an array', changed(['p'], [{ f: '#000000' }]))
  json('p a string', changed(['p'], 'hello'))
  json('o an object', changed(['o'], { 0: ['star5', 1, 2, 3, 0, '#ffffff'] }))
  json('o a string', changed(['o'], 'hello'))
  json('r a string', changed(['r'], '1.5'))
  json('r too narrow', changed(['r'], 0.4))
  json('r too wide', changed(['r'], 3.5))
  json('r null', changed(['r'], null))
  json('g an array', changed(['g'], [0.3]))
  json('s an array', { ...STRIPED(), s: ['h', [1, 1]] })

  // ── Too many layers ──
  json('61 layers', changed(['o'], Array.from({ length: 61 }, (_, i) => ['star5', i, 100, 50, 0, '#ffffff'])))
  json('600 layers', changed(['o'], Array.from({ length: 600 }, () => ['disc', 1, 1, 1, 0, '#ffffff'])))
  raw('over 8000 characters', 'A'.repeat(8001))
  json('a real-looking flag over 8000 characters', changed(['o'], Array.from({ length: 60 }, () => ['arms', 500, 333, 400, 0, '', 'ad',
    { x: Array.from({ length: 40 }, (_, i) => `part-${i}`), c: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`part-${i}`, 'fff'])) }])))

  // ── Layers ──
  const layer = (label, i, value) => json(`layer: ${label}`, changed(['o', i], value))
  layer('an uploaded picture', 0, ['image', 500, 333, 300, 0, ''])
  layer('an uploaded picture with its data', 0, ['image', 500, 333, 300, 0, '', 'data:image/png;base64,AAAA'])
  for (const kind of ['hello', 'Star5', '', 'emblems', 'arm', 'symbol', 'text', 'path', 'piece2']) layer(`kind ${JSON.stringify(kind)}`, 0, [kind, 139, 139, 150, 0, '#fffcf4'])
  layer('kind a number', 0, [5, 139, 139, 150, 0, '#fffcf4'])
  layer('an object', 0, { kind: 'star5', x: 139 })
  layer('a string', 0, 'star5')
  layer('the word image', 0, 'image')
  layer('a number', 0, 5)
  layer('null', 0, null)
  layer('empty', 0, [])
  layer('nested', 0, [['star5', 139, 139, 150, 0, '#fffcf4']])
  layer('too short', 0, ['star5', 139, 139, 150, 0])
  layer('a symbol with a reference', 0, ['star5', 139, 139, 150, 0, '#fffcf4', 'hello'])
  layer('a symbol with a reference and options', 0, ['star5', 139, 139, 150, 0, '#fffcf4', 'mx', { h: 1 }])
  layer('a symbol with two options', 0, ['star5', 139, 139, 150, 0, '#fffcf4', { h: 1 }, { h: 1 }])
  for (const [what, i, v] of [['x a string', 1, '139'], ['x not whole', 1, 139.5], ['x too far', 1, 99999], ['y null', 2, null], ['y true', 2, true],
    ['size negative', 3, -1], ['size huge', 3, 50000], ['rot 361', 4, 361], ['rot -720', 4, -720], ['x an object', 1, { v: 1 }], ['x an array', 1, [139]]]) {
    const o = SAMPLE().o[0]
    o[i] = v
    layer(what, 0, o)
  }
  for (const c of ['red', '#fffcf4hello', '#fff', 'fffcf4', '', '#ggggggg', '#fffcf', 5, null, ['#ffffff'], { c: '#ffffff' }, 'hello-world', long(70, 'f')]) {
    const o = SAMPLE().o[0]
    o[5] = c
    layer(`a symbol's colour ${JSON.stringify(c).slice(0, 20)}`, 0, o)
  }
  const pattern = SAMPLE().o[LAYER.pattern]
  layer('a star pattern with no colour', LAYER.pattern, [...pattern.slice(0, 5), '', pattern[6]])
  for (const ref of ['hello-world', 'helloworld', 'a', 'MX', 'mx1', 'gb-wlsxxxx', 'mx-', '-mx', 'm x', long(65)]) layer(`emblem ${ref.slice(0, 20)}`, LAYER.emblem, ['emblem', 500, 333, 300, 0, '', ref])
  layer('emblem a number', LAYER.emblem, ['emblem', 500, 333, 300, 0, '', 5])
  layer('emblem with no reference', LAYER.emblem, ['emblem', 500, 333, 300, 0, ''])
  layer('emblem with options but no reference', LAYER.emblem, ['emblem', 500, 333, 300, 0, '', { h: 1 }])
  for (const ref of ['hello', 'fra', 'FR', 'f1', '', 'f-r']) layer(`arms ${ref}`, LAYER.arms, ['arms', 500, 333, 400, 0, '', ref])
  for (const ref of ['ring.12.5.hello', 'hello.12.5', 'ring.99.5', 'line.12.5', 'ring.12.5.g', 'rows.1.5', 'ring.12.8', 'ring.012.5', 'cross.3.7', 'ring.12', 'ring.2.5', 'arc.16.5', 'rows.61.5', 'ring.12.5.', 'RING.12.5'])
    layer(`pattern ${ref}`, LAYER.pattern, ['pattern', 222, 167, 250, 0, '#e3b23c', ref])
  for (const ref of ['real:hello-world-x', 'layout:nordic', 'stripes', 'real:', 'flag:hello-there-xx', 'flag:cf-0123456789abcdef0'])
    for (const kind of ['piece', 'canton']) {
      const o = SAMPLE().o[LAYER[kind]]
      o[6] = ref
      layer(`${kind} from ${ref}`, LAYER[kind], o)
    }
  layer('piece with no options', LAYER.piece, ['piece', 500, 357, 437, 0, '', 'real:al'])
  layer('canton with no options', LAYER.canton, ['canton', 250, 167, 500, 0, '', 'real:gb'])
  layer('pattern with an empty reference', LAYER.pattern, ['pattern', 222, 167, 250, 0, '#e3b23c', ''])

  // ── Options ──
  for (const [label, layerName, key, value] of [
    ['an unknown key holding words', 'crescent', 'msg', 'hello'],
    ['an unknown key holding a number', 'crescent', 't', 1],
    ['an unknown key holding an object', 'crescent', 'meta', { a: 'hello' }],
    ['hidden as words', 'crescent', 'h', 'hello'],
    ['hidden as true', 'crescent', 'h', true],
    ['hidden as 2', 'crescent', 'h', 2],
    ['locked as "1"', 'crescent', 'lk', '1'],
    ['flipped as an object', 'crescent', 'fx', { x: 'hello' }],
    ['outline as a string', 'crescent', 'l', '6'],
    ['outline too thick', 'crescent', 'l', 26],
    ['outline negative', 'crescent', 'l', -1],
    ['stretch too far', 'crescent', 'sw', 6],
    ['squash too far', 'crescent', 'sh', 0.1],
    ['stretch as words', 'crescent', 'sw', 'x'],
    ['stretch as an array', 'crescent', 'sw', [1.5]],
    ["a coat of arms' hidden parts on a star", 'crescent', 'x', ['cows']],
    ["a coat of arms' colours on an emblem", 'emblem', 'c', { cows: 'fff' }],
    ["a piece's shapes on a coat of arms", 'arms', 'k', [[1, 2], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a canton's shape on a star pattern", 'pattern', 'cr', 1.5],
    ["a piece's colours on a coat of arms", 'arms', 'q', { 1: { f: '#000000' } }],
    ['hidden parts with a space', 'arms', 'x', ['hello world']],
    ['hidden parts in capitals', 'arms', 'x', ['Hello']],
    ['a hidden part id too long', 'arms', 'x', [long(49)]],
    ['a hidden part a number', 'arms', 'x', [1]],
    ['hidden parts a string', 'arms', 'x', 'cows'],
    ['41 hidden parts', 'arms', 'x', Array.from({ length: 41 }, (_, i) => `part-${i}`)],
    ['hidden parts nested', 'arms', 'x', [['cows']]],
    ['a hidden part ending in a hyphen', 'arms', 'x', ['cows-']],
    ['a hidden part starting with a hyphen', 'arms', 'x', ['-cows']],
    ['a hidden part with two hyphens', 'arms', 'x', ['cows--frame']],
    ['a hidden part with punctuation', 'arms', 'x', ['cows!']],
    ["a part's colour as words", 'arms', 'c', { cows: 'hello' }],
    ["a part's id in capitals", 'arms', 'c', { Cows: 'fff' }],
    ["a part's colour with #", 'arms', 'c', { cows: '#ffffff' }],
    ["a part's colour a number", 'arms', 'c', { cows: 5 }],
    ["a part's colour an object", 'arms', 'c', { cows: { x: 'fff' } }],
    ["a part's colour in 4 digits", 'arms', 'c', { cows: 'ffff' }],
    ['81 parts recoloured', 'arms', 'c', Object.fromEntries(Array.from({ length: 81 }, (_, i) => [`part-${i}`, 'fff']))],
    ['part colours an array', 'arms', 'c', ['fff']],
    ['a colour changed from words', 'arms', 'a', { hello: 'fff' }],
    ['a colour changed to words', 'arms', 'a', { fff: 'hello' }],
    ['a colour changed from 4 digits', 'arms', 'a', { ffff: '000' }],
    ['201 colours changed', 'arms', 'a', Object.fromEntries(Array.from({ length: 201 }, (_, i) => [i.toString(16).padStart(6, '0'), 'fff']))],
    ['colours changed an array', 'arms', 'a', [['fff', '000']]],
    ["a piece's shapes as words", 'piece', 'k', [['a'], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a piece's part count as a string", 'piece', 'k', [[1, 2], '3', 714, 500, 357, 437, 408, 436.2]],
    ["a piece's box too short", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437, 408]],
    ["a piece's box too long", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437, 408, 436.2, 1, 1]],
    ["a piece's emblem mark as 2", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437, 408, 436.2, 2]],
    ["a piece's emblem mark as words", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437, 408, 436.2, 'eagle']],
    ["a piece's flag too short", 'piece', 'k', [[1, 2], 3, 10, 500, 357, 437, 408, 436.2]],
    ["a piece's shapes past its flag's", 'piece', 'k', [[1, 5], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a piece's shapes backwards", 'piece', 'k', [[[2, 1]], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a piece with no shapes", 'piece', 'k', [[], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a piece's shapes a run of three", 'piece', 'k', [[[1, 2, 3]], 9, 714, 500, 357, 437, 408, 436.2]],
    ["a piece's centre far away", 'piece', 'k', [[1, 2], 3, 714, 6000, 357, 437, 408, 436.2]],
    ["a piece's box too thin", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437, 0.05, 436.2]],
    ["a piece's size not whole", 'piece', 'k', [[1, 2], 3, 714, 500, 357, 437.5, 408, 436.2]],
    ["a piece's shapes an object", 'piece', 'k', { ids: [1, 2] }],
    ["a piece's shapes holding an object", 'piece', 'k', [[{ a: 'hello' }], 3, 714, 500, 357, 437, 408, 436.2]],
    ["a piece's colour as words", 'piece', 'q', { 1: { f: 'hello' } }],
    ["a piece's colour under an unknown key", 'piece', 'q', { 1: { t: '#000000' } }],
    ["a piece's colours by a word", 'piece', 'q', { a: { f: '#000000' } }],
    ["a piece's part hidden (not a piece option)", 'piece', 'q', { 1: { h: 1 } }],
    ["a piece's part as words", 'piece', 'q', { 1: 'hello' }],
    ["a piece's part number too long", 'piece', 'q', { 123456: { f: '#000000' } }],
    ["a piece's lifted list in its colours", 'piece', 'q', { x: [1, 2] }],
    ['a piece with no shapes key', 'piece', 'k', undefined],
    ["a canton's shape as a string", 'canton', 'cr', '1.5'],
    ["a canton's shape 0", 'canton', 'cr', 0],
    ["a canton's shape 25", 'canton', 'cr', 25],
    ["a canton's shape an object", 'canton', 'cr', { r: 1.5 }],
    ['a canton with no shape', 'canton', 'cr', undefined],
    ["a canton's colour as words", 'canton', 'q', { 1: { f: 'hello' } }],
    ["a canton's colours an array", 'canton', 'q', [{ f: '#000000' }]],
  ]) json(`option: ${label}`, opt(layerName, key, value))
  layer('options an array', 1, ['crescent', 500, 333, 300, 45, '#FCD116', [1]])
  layer('options a string', 1, ['crescent', 500, 333, 300, 45, '#FCD116', 'hello'])
  layer('options null', 1, ['crescent', 500, 333, 300, 45, '#FCD116', null])

  // ── The flag's own parts ──
  for (const [label, p] of [
    ['a part by a word', { hello: { f: '#000000' } }],
    ['a part number too long', { 123456: { f: '#000000' } }],
    ['a negative part number', { '-1': { f: '#000000' } }],
    ['a part number with a point', { '1.5': { f: '#000000' } }],
    ["a part's colour as words", { 0: { f: 'hello' } }],
    ["a part's colour without #", { 0: { f: '000000' } }],
    ["a part's outline as words", { 0: { s: 'hello-world' } }],
    ['a part with an unknown key', { 0: { t: '#000000' } }],
    ['a part with a name', { 0: { f: '#000000', n: 'hello' } }],
    ['a part as words', { 0: 'hello' }],
    ['a part as a number', { 0: 1 }],
    ['a part as an array', { 0: ['#000000'] }],
    ['a part hidden as true', { 0: { h: true } }],
    ['a part hidden as 2', { 0: { h: 2 } }],
    ['a part lifted out as "1"', { 0: { x: '1' } }],
    ["a part's colour an object", { 0: { f: { x: 1 } } }],
    ['the lifted list as words', { x: ['hello'] }],
    ['the lifted list backwards', { x: [[5, 2]] }],
    ['the lifted list empty', { x: [] }],
    ['the lifted list past the last part', { x: [100000] }],
    ['the lifted list not whole', { x: [1.5] }],
    ['the lifted list a string', { x: '1-5' }],
    ['the lifted list a run too long', { x: [[0, 30000]] }],
    ['the lifted list with a run of three', { x: [[1, 2, 3]] }],
    ['the lifted list an object', { x: { 1: 1 } }],
  ]) json(`parts: ${label}`, changed(['p'], p))

  // ── Stripes ──
  for (const [label, s] of [
    ['a direction as words', { d: 'hello', w: [1, 1] }],
    ['a direction as a number', { d: 1, w: [1, 1] }],
    ['one band', { d: 'h', w: [1] }],
    ['ten bands', { d: 'h', w: Array(10).fill(1) }],
    ['a width as words', { d: 'h', w: [1, 'a'] }],
    ['a band 0 wide', { d: 'h', w: [0, 1] }],
    ['a band 100 wide', { d: 'h', w: [100, 1] }],
    ['a negative band', { d: 'h', w: [-1, 1] }],
    ['an unknown key', { d: 'h', w: [1, 1], t: 'x' }],
    ['no direction', { w: [1, 1] }],
    ['no widths', { d: 'h' }],
    ['widths an object', { d: 'h', w: { 0: 1, 1: 1 } }],
    ['widths nested', { d: 'h', w: [[1], [1]] }],
  ]) json(`stripes: ${label}`, { ...STRIPED(), s })

  // ── Bars ──
  for (const [label, b, g] of [
    ['as words', 'layout:nordic', { w: 'thick' }],
    ['too thick', 'layout:nordic', { w: 0.5 }],
    ['too thin', 'layout:cross', { w: 0.01 }],
    ['a border too thick', 'layout:border', { w: 0.35 }],
    ['an upright on a centred cross', 'layout:cross', { x: 0.5 }],
    ['an upright too far', 'layout:nordic', { x: 0.95 }],
    ['on a layout without bars', 'layout:disc', { w: 0.2 }],
    ['on a real flag', 'real:fr', { w: 0.2 }],
    ['on stripes', 'stripes', { w: 0.2 }],
    ['an unknown key', 'layout:nordic', { y: 1 }],
    ['empty', 'layout:nordic', {}],
    ['an object inside', 'layout:nordic', { w: { a: 1 } }],
    ['with words beside', 'layout:saltire', { w: 0.2, note: 'hello' }],
  ]) json(`bars: ${label}`, { ...changed(['b'], b), g })

  // ── Keys written twice (only the last one counts when read, but both are in the code) ──
  swap('a name written twice', '"n":""', '"n":"hello","n":""')
  swap('the base written twice', '"b":"layout:nordic"', '"b":"flag:hello-world","b":"layout:nordic"')
  swap("a part's colour written twice", '"0":{"f":"#1f6f6b"}', '"0":{"f":"hello-world-again","f":"#1f6f6b"}')
  swap('a part written twice', '"0":{"f":"#1f6f6b"}', '"0":{"f":"#000000"},"0":{"f":"#1f6f6b"}')
  swap('an option written twice', '{"h":1,', '{"h":"hello-there","h":1,')
  swap("a coat of arms' colour written twice", '"c":{"cows":"05f"}', '"c":{"cows":"hello-world","cows":"05f"}')
  swap("a piece's colours written twice", '"q":{"1":{"f":"#000000"}}', '"q":{"1":{"f":"#000000","f":"#000000"}}')
  swap('the layers written twice', '"r":1.5', '"o":[],"r":1.5')
  swap('a stretch written twice', '"sw":1.5', '"sw":1.5,"sw":1.5')

  // ── Words, spaces, escapes and other characters ──
  swap('a space in a colour', '"#fffcf4"', '"#fff cf4"')
  swap('an accent in a part id', '"cows"', '"cöws"')
  swap('an emoji in a colour', '"#fffcf4"', '"#fffcf4🙂"')
  swap('an escaped letter in a colour', '"#fffcf4"', '"#fffcf\\u0034"')
  swap('an escaped quote in an emblem', '"mx"', '"m\\"x"')
  swap('a new line between values', ',"b"', ',\n"b"')
  swap('a tab between values', ',"b"', ',\t"b"')
  swap('a long string in a hidden part', '"cows","frame"', `"cows","${long(65)}"`)
  swap('a long key in part colours', '"c":{"cows":"05f"}', `"c":{"${long(70)}":"05f"}`)
  raw('not base64', 'not a code!')
  raw('base64 with padding', codeOf(base) + '==')
  raw('one character too many', codeOf(base) + 'A')
  raw('base64 of bytes that are not UTF-8', Buffer.from([0x7b, 0xff, 0xfe, 0x7d]).toString('base64url'))
  raw('a NUL byte', Buffer.concat([Buffer.from(base.slice(0, -1)), Buffer.from([0]), Buffer.from('}')]).toString('base64url'))
  raw('a byte order mark', Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(base)]).toString('base64url'))
  raw('empty', '')
  text('a JSON array', '[1,2]')
  text('a JSON string', '"layout:nordic"')
  text('a JSON number', '5')
  text('JSON null', 'null')
  text('not JSON', '{"b":"layout:nordic",')
  text('JSON with something after it', base + 'x')
  text('two JSON objects', base + base)
  text('JSON nested very deep', '{"n":"","b":"layout:nordic","o":[' + '['.repeat(2000) + ']'.repeat(2000) + ']}')

  // ── Numbers not written the way Flag Studio writes them ──
  swap('an exponent', '139,139,150', '139,139,1.5e2')
  swap('a capital exponent', '139,139,150', '139,139,15E1')
  swap('an exponent with a sign', '"r":1.5', '"r":15e-1')
  swap('a huge number', '139,139,150', '139,139,1e308')
  swap('a number too big for anything', '139,139,150', '139,139,1e999999')
  swap('seven digits', '139,139,150', '139,139,1500000')
  swap('five decimals', '"r":1.5', '"r":1.50001')
  swap('a long run of digits', '"r":1.5', `"r":1.${'0'.repeat(60)}5`)
  swap('a plus sign', '139,139,150', '139,139,+150')
  swap('a leading zero', '139,139,150', '139,139,0150')
  swap('a bare point', '"r":1.5', '"r":.5')
  swap('a trailing point', '139,139,150', '139,139,150.')
  swap('Infinity', '"r":1.5', '"r":Infinity')
  swap('NaN', '"r":1.5', '"r":NaN')
  swap('a hex number', '139,139,150', '139,139,0x96')

  // ── Not words, but not posted either ──
  json('an uploaded picture among real layers', changed(['o', 0], ['image', 500, 333, 300, 0, '']))
  json('a layout exactly as it comes', { n: '', b: 'layout:disc', p: {}, o: [] })
  json('a real flag exactly as it comes', { n: '', b: 'real:jp', p: {}, o: [] })
  json('a real flag with only lifted-out parts', { n: '', b: 'real:al', p: { x: [[1, 5]] }, o: [] })
  return list
}

// ── Recording the database's answers ───────────────────────────────────────

/** How the fixtures name an attack's code (attacks() makes them again in the test). */
export const fingerprint = code => createHash('sha256').update(code).digest('hex').slice(0, 16)

/** Every code in the corpus: [set, label, code], in a fixed order. */
async function everything(ROOT) {
  const { encodeDesign } = await import(path.join(ROOT, 'src/utils/flagStudio.ts'))
  const { exploreCode } = await import(path.join(ROOT, 'src/account/explore.ts'))
  const made = async (set, list) => list.map(g => [set, g.label, exploreCode(g.design, encodeDesign)])
  return [...await made('good', await goodDesigns(ROOT)), ...await made('untouched', await untouchedDesigns(ROOT)),
    ...attacks().map(a => ['attack', a.label, a.code])]
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, file] = process.argv.slice(2)
  if (mode === 'sql') {
    const rows = await everything(ROOT)
    const missing = rows.filter(r => typeof r[2] !== 'string')
    if (missing.length) throw new Error(`no Explore code for: ${missing.map(r => r[1]).join(', ')}`)
    const lit = t => `'${t.replace(/'/g, "''")}'`
    process.stdout.write([
      '-- Made by scripts/explore-corpus.mjs: what private.explore_design_problem says about each code. Reads only.',
      'create temp table explore_corpus (i int primary key, kind text not null, label text not null, code text not null);',
      'insert into explore_corpus values',
      rows.map(([set, label, code], i) => `(${i}, ${lit(set)}, ${lit(label)}, ${lit(code)})`).join(',\n') + ';',
      "\\copy (select kind, label, code, coalesce(private.explore_design_problem(code), 'null') from explore_corpus order by i) to stdout",
      '',
    ].join('\n'))
  } else if (mode === 'fixtures') {
    const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => l.split('\t')).map(([set, label, code, said]) => ({ set, label, code, said: said === 'null' ? null : said }))
    const wrong = rows.filter(r => (r.set === 'good' ? r.said !== null : r.set === 'untouched' ? r.said !== 'untouched' : r.said === null))
    for (const r of wrong) console.error(`${r.set} ${r.label}: the database said ${r.said}`)
    const count = set => rows.filter(r => r.set === set).length
    console.error(`${count('good')} good flags, ${count('untouched')} untouched, ${count('attack')} attacks; ${wrong.length} answers not as expected`)
    if (wrong.length) process.exit(1)
    // Every attack (by fingerprint), and a fixed sample of real codes in full (they change when the encoder does).
    const good = rows.filter(r => r.set === 'good')
    const sample = good.filter((r, i) => i % 25 === 0 || /^(a big emblem|scattered shapes|sixty layers|canton real:gb quarter$)/.test(r.label))
    const line = x => '    ' + JSON.stringify(x)
    fs.writeFileSync(path.join(ROOT, 'scripts/explore-fixtures.json'), [
      '{',
      '  "about": "What the database (private.explore_design_problem) said about codes from scripts/explore-corpus.mjs: every attack, by fingerprint, and real codes in full. Made by its fixtures step; scripts/explore.test.mjs checks designProblem in src/account/explore.ts says the same.",',
      '  "attacks": [',
      rows.filter(r => r.set === 'attack').map(r => line([r.label, fingerprint(r.code), r.said])).join(',\n'),
      '  ],',
      '  "codes": [',
      [...sample, ...rows.filter(r => r.set === 'untouched')].map(r => line([r.label, r.code, r.said])).join(',\n'),
      '  ]',
      '}',
      '',
    ].join('\n'))
    console.error(`wrote scripts/explore-fixtures.json: ${count('attack')} attacks and ${sample.length + count('untouched')} codes`)
  } else {
    console.error('Usage: explore-corpus.mjs sql | fixtures <answers.tsv>')
    process.exit(2)
  }
}

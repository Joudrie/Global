// Checks for Flag Studio's design logic (src/utils/flagStudio.ts).
// Run: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const S = await import(path.join(ROOT, 'src/utils/flagStudio.ts'))
const { COATS_OF_ARMS } = await import(path.join(ROOT, 'src/data/coatsOfArms.ts'))
const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
const { EMBLEMS } = await import(path.join(ROOT, 'src/data/emblems.ts'))

const crest = [
  { id: 'sh', kind: 'shield', x: 500, y: 333, size: 300, rot: 0, color: '#ffffff' },
  { id: 'cr', kind: 'crown', x: 500, y: 150, size: 186, rot: 0, color: '#fcd116' },
  { id: 'sc', kind: 'scroll', x: 500, y: 520, size: 405, rot: 0, color: '#ffffff' },
]

test('a shorter flag shrinks a crest evenly and keeps it on the flag', () => {
  const out = S.refitOverlays(crest, 667, 500)
  const k = 500 / 667
  for (const [a, b] of crest.map((o, i) => [o, out[i]])) {
    assert.ok(b.y >= 0 && b.y <= 500, `${b.kind} off the flag at y=${b.y}`)
    assert.ok(Math.abs(b.size - a.size * k) <= 1, `${b.kind} size ${b.size}`)
  }
  // The gaps between the pieces shrink by the same factor as the pieces.
  assert.ok(Math.abs((out[0].y - out[1].y) - (crest[0].y - crest[1].y) * k) < 1e-6)
  assert.ok(Math.abs((out[2].y - out[0].y) - (crest[2].y - crest[0].y) * k) < 1e-6)
})

test('a taller flag keeps a crest as it is, centred', () => {
  const out = S.refitOverlays(crest, 667, 1000)
  for (const [a, b] of crest.map((o, i) => [o, out[i]])) {
    assert.equal(b.size, a.size)
    assert.equal(b.x, a.x)
    assert.ok(Math.abs((b.y - 500) - (a.y - 333.5)) < 1e-6)
  }
})

test('full-width symbols keep spanning the flag', () => {
  const [o] = S.refitOverlays([{ id: 's', kind: 'stripe', x: 500, y: 333, size: 1000, rot: 0, color: '#ffffff' }], 667, 500)
  assert.equal(o.size, 1000)
  assert.equal(o.x, 500)
})

test('share links round-trip, and a broken one is rejected', () => {
  const d = { ...S.newDesign('layout:nordic', 'Testland'), motto: 'Onward', overlays: [crest[0]] }
  const back = S.decodeDesign(S.encodeDesign(d))
  assert.equal(back.name, 'Testland')
  assert.equal(back.motto, 'Onward')
  assert.equal(back.base, 'layout:nordic')
  assert.equal(back.overlays[0].kind, 'shield')
  assert.equal(S.decodeDesign('garbage'), null)
  assert.equal(S.decodeDesign(''), null)
})

// ── Coats of arms ──────────────────────────────────────────────────────────

const link = payload => Buffer.from(JSON.stringify(payload)).toString('base64url')

test('a coat of arms rides in a share link as its country code, not its picture', () => {
  const d = { ...S.newDesign('layout:tricolour-v', 'Armsland'), overlays: [
    { id: 'a', kind: 'arms', arms: 'fr', ratio: 0.9, x: 500, y: 333, size: 400, rot: 10, color: '' },
    { id: 'b', kind: 'star5', x: 200, y: 150, size: 120, rot: 0, color: '#fcd116' },
    { id: 'c', kind: 'arms', arms: 'de', x: 800, y: 200, size: 200, rot: 0, color: '#ffffff' },
  ] }
  const code = S.encodeDesign(d)
  assert.ok(code.length < 300, `link is ${code.length} characters`)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.o[0], ['arms', 500, 333, 400, 10, '', 'fr'])
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays.map(o => [o.kind, o.arms, o.emblem, o.x, o.y, o.size, o.rot, o.color]), [
    ['arms', 'fr', undefined, 500, 333, 400, 10, ''],
    ['star5', undefined, undefined, 200, 150, 120, 0, '#fcd116'],
    ['arms', 'de', undefined, 800, 200, 200, 0, '#ffffff'],
  ])
  // Every code in a link points at a picture the site has.
  for (const o of back.overlays.filter(o => o.kind === 'arms')) assert.ok(fs.existsSync(path.join(ROOT, 'public', S.armsUrl(o.arms))))
})

test('a link with a bad coat of arms drops it and keeps the rest', () => {
  const bad = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [
    ['arms', 500, 333, 400, 0, '', '../x'], ['arms', 500, 333, 400, 0, '', 'FRA'], ['arms', 500, 333, 400, 0, ''],
    ['arms', 500, 333, 400, 0, 'red', 'fr'], ['arms', 500, 333, 400, 0, '', 'it'],
  ] }))
  assert.deepEqual(bad.overlays.map(o => o.arms), ['it'])
})

// Made by the encoder before coats of arms existed: an emblem, a star, a
// recoloured part, a ratio and a motto.
const OLD_LINK = 'eyJuIjoiT2xkIEdhdWwiLCJiIjoicmVhbDpmciIsInAiOnsiMCI6eyJmIjoiIzAwN2EzZCJ9fSwibyI6W1siZW1ibGVtIiw1MDAsMzMzLDQwMCwwLCIiLCJlcyJdLFsic3RhcjUiLDI1MCwxNjAsMTIwLDE1LCIjZmNkMTE2Il1dLCJyIjoxLjUsIm0iOiJMaWJlcnR5In0'

test('share links from before coats of arms still open', () => {
  const d = S.decodeDesign(OLD_LINK)
  assert.equal(d.name, 'Old Gaul')
  assert.equal(d.base, 'real:fr')
  assert.equal(d.ratio, 1.5)
  assert.equal(d.motto, 'Liberty')
  assert.deepEqual(d.parts, { 0: { f: '#007a3d' } })
  assert.deepEqual(d.overlays.map(o => [o.kind, o.emblem, o.arms, o.x, o.y, o.size, o.rot, o.color]), [
    ['emblem', 'es', undefined, 500, 333, 400, 0, ''],
    ['star5', undefined, undefined, 250, 160, 120, 15, '#fcd116'],
  ])
  // And it encodes the same way today.
  assert.equal(S.encodeDesign(d), OLD_LINK)
})

test('the coats of arms are listed A to Z by country name, each with its picture and credit', () => {
  const lib = S.armsLibrary(COATS_OF_ARMS, FLAGS)
  assert.equal(lib.length, COATS_OF_ARMS.length)
  const names = lib.map(a => a.country)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })))
  assert.deepEqual(names.slice(0, 3), ['Afghanistan', 'Albania', 'Algeria'])
  for (const a of lib) {
    const data = COATS_OF_ARMS.find(x => x.code.toLowerCase() === a.code)
    assert.match(a.code, S.ARMS_CODE)
    assert.equal(a.country, FLAGS.find(f => f.code.toLowerCase() === a.code).name, 'listed by the country, not the arms')
    // The design's reference finds the same file the Codex shows.
    assert.equal(S.armsUrl(a.code), data.src)
    assert.equal(a.light, data.light)
    assert.ok(a.commons && a.licence && typeof a.author === 'string', `${a.country}: credit`)
  }
  // The nation card's credit: each one once, by name, author and licence.
  const fr = lib.find(a => a.code === 'fr')
  assert.equal(S.armsCreditLine([fr, fr]), `From Wikimedia Commons: ${fr.name} by ${fr.author} (${fr.licence})`)
  assert.equal(S.armsCreditLine([fr, { ...fr, commons: 'x', name: 'Seal', author: '' }]), `From Wikimedia Commons: ${fr.name} by ${fr.author} (${fr.licence}); Seal (${fr.licence})`)
  assert.equal(S.armsCreditLine([]), '')
})

test('the emblems are listed A to Z by country name, with pale ones marked', () => {
  const names = S.emblemLibrary(EMBLEMS).map(e => e.name)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })))
  assert.deepEqual(names.slice(0, 4), ['Afghanistan', 'Albania', 'Andorra', 'Angola'])
  assert.equal(EMBLEMS.find(e => e.code === 'bt').light, true, "Bhutan's white dragon")
  assert.equal(EMBLEMS.find(e => e.code === 'es').light, undefined)
})

test('a coat of arms has its shape before its picture loads, and Node-drawn flags skip it', () => {
  const o = { id: 'a', kind: 'arms', arms: 'fr', ratio: 0.8, x: 500, y: 333, size: 400, rot: 0, color: '' }
  assert.deepEqual(S.overlaySize(o), { w: 320, h: 400 })
  assert.equal(S.armsInner(o), '', 'nothing drawn until it loads')
  const d = { ...S.newDesign('layout:plain', 'X'), overlays: [o] }
  assert.doesNotMatch(S.drawnSvg(d), /<image|<path/, 'no picture, and not a stand-in star')
})

// ── Layers and outlines in share links ─────────────────────────────────────

test('share links keep hidden layers, layer order and outlines', () => {
  const d = { ...S.newDesign('layout:tricolour-v', 'Layered'), parts: { 0: { f: '#007a3d' }, 1: { h: 1 }, 2: { f: '#000000', h: 1 } }, overlays: [
    { id: 'a', kind: 'square', x: 300, y: 300, size: 200, rot: 0, color: '#ffffff', outline: 8 },
    { id: 'b', kind: 'star5', x: 500, y: 333, size: 150, rot: 15, color: '#fcd116', hidden: true },
    { id: 'c', kind: 'emblem', emblem: 'al', x: 700, y: 333, size: 300, rot: 0, color: '', outline: 2, hidden: true },
    { id: 'd', kind: 'arms', arms: 'ad', x: 200, y: 200, size: 250, rot: 0, color: '#ffffff', outline: 3.5 },
    { id: 'e', kind: 'laurel', x: 500, y: 333, size: 400, rot: 0, color: '#ffffff' },
  ] }
  const back = S.decodeDesign(S.encodeDesign(d))
  // Bottom first, as drawn.
  assert.deepEqual(back.overlays.map(o => [o.kind, o.hidden ?? false, o.outline, o.emblem ?? o.arms]), [
    ['square', false, 8, undefined], ['star5', true, undefined, undefined], ['emblem', true, 2, 'al'],
    ['arms', false, 3.5, 'ad'], ['laurel', false, undefined, undefined],
  ])
  assert.deepEqual(back.parts, { 0: { f: '#007a3d' }, 1: { h: 1 }, 2: { f: '#000000', h: 1 } })
  // Nothing extra rides along when no layer uses it: an old-style row.
  const plain = JSON.parse(Buffer.from(S.encodeDesign({ ...d, overlays: [d.overlays[4]] }), 'base64url').toString())
  assert.deepEqual(plain.o, [['laurel', 500, 333, 400, 0, '#ffffff']])
})

test('options in a link are checked: bad ones are dropped, the layer kept', () => {
  const back = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: { 0: { h: 2 }, 1: { h: 1, f: 'red' } }, o: [
    ['square', 500, 333, 200, 0, '#ffffff', { l: 'thick', h: true }],
    ['square', 500, 333, 200, 0, '#ffffff', { l: 900 }],
    ['emblem', 500, 333, 200, 0, '', 'al', { l: -3, h: 1 }],
    ['star5', 500, 333, 200, 0, '#ffffff', 'stray', { l: 4 }],
  ] }))
  assert.deepEqual(back.overlays.map(o => [o.kind, o.hidden, o.outline]), [
    ['square', undefined, undefined], ['square', undefined, S.OUTLINE_MAX], ['emblem', true, undefined], ['star5', undefined, 4],
  ])
  assert.deepEqual(back.parts, { 1: { h: 1 } })
})

// Made by the encoder before Layers and outlines: a Nordic cross coloured on
// its upright and its bar (parts 1 and 2), a symbol, an emblem and arms.
const PRE_LAYERS = link({ n: 'Fjord', b: 'layout:nordic', p: { 0: { f: '#1d4e89' }, 2: { f: '#f2c14e' } }, o: [
  ['star5', 250, 160, 120, 15, '#fcd116'], ['emblem', 500, 333, 400, 0, '', 'es'], ['arms', 700, 333, 300, 0, '#ffffff', 'fr'],
] })

test('links from before Layers and outlines still open, the cross keeping its colour', () => {
  const d = S.decodeDesign(PRE_LAYERS)
  assert.equal(d.name, 'Fjord')
  assert.deepEqual(d.overlays.map(o => [o.kind, o.hidden, o.outline, o.emblem ?? o.arms ?? null]), [
    ['star5', undefined, undefined, null], ['emblem', undefined, undefined, 'es'], ['arms', undefined, undefined, 'fr'],
  ])
  // The cross is one shape now (part 1): it takes the colour the bar had.
  assert.equal(d.parts[1].f, '#f2c14e')
  assert.deepEqual(S.drawnFills(d), ['#1d4e89', '#f2c14e'])
  // The demo profile's Fjordland (both bars set) reads back exactly as it was written.
  const both = link({ n: '', b: 'layout:nordic', p: { 0: { f: '#1d4e89' }, 1: { f: '#f2c14e' }, 2: { f: '#f2c14e' } }, o: [] })
  assert.equal(S.encodeDesign({ ...S.decodeDesign(both), name: '' }), both)
})

test('hidden layers and parts are left out of the finished flag', () => {
  const d = { ...S.newDesign('layout:tricolour-h', 'H'), parts: { 1: { h: 1 } }, overlays: [
    { id: 'a', kind: 'star5', x: 500, y: 333, size: 150, rot: 0, color: '#ffffff', hidden: true },
    { id: 'b', kind: 'disc', x: 200, y: 200, size: 100, rot: 0, color: '#000000' },
  ] }
  const svg = S.drawnSvg(d)
  assert.equal((svg.match(/visibility="hidden"/g) ?? []).length, 1, 'the middle band')
  assert.equal(S.overlayMarkup(d.overlays[0]), '')
  assert.ok(svg.includes(S.overlayMarkup(d.overlays[1])))
  assert.doesNotMatch(svg, new RegExp(S.SYMBOLS.find(s => s.kind === 'star5').d.slice(0, 20).replace(/[.]/g, '\\.')))
})

test('an outline is drawn inside the shape: a clipped stroke, or traced for artwork', () => {
  const sq = { id: 'q', kind: 'square', x: 500, y: 333, size: 200, rot: 0, color: '#ffffff', outline: 10 }
  const m = S.overlayMarkup(sq)
  assert.match(m, /<clipPath id="olc-q"><path d="M-1 -1H1V1H-1Z"\/><\/clipPath>/)
  // 10% of its size each side: in the unit square's own units the stroke is 0.4 (twice 0.2, half of it clipped away).
  assert.match(m, /fill="none" stroke="#ffffff" stroke-width="0.4"[^>]*clip-path="url\(#olc-q\)" transform="scale\(100\.00\)"/)
  // The same thickness at any size: the stroke is in the symbol's own units.
  assert.match(S.overlayMarkup({ ...sq, size: 900 }), /stroke-width="0.4"[^>]*transform="scale\(450\.00\)"/)
  // A ring keeps its hole: the clip uses the even-odd rule.
  assert.match(S.overlayMarkup({ ...sq, kind: 'ring' }), /clip-rule="evenodd"/)
  // Several overlapping pieces (the laurel) are traced from their silhouette, so no inner lines show.
  const laurel = S.overlayMarkup({ ...sq, id: 'l', kind: 'laurel' })
  assert.match(laurel, /<filter id="ol-l"[^>]*>.*feGaussianBlur.*feComponentTransfer.*<\/filter><g filter="url\(#ol-l\)">/)
  assert.doesNotMatch(laurel, /clipPath/)
  // A uid keeps a second copy (a Layers preview) from clashing with the first.
  assert.match(S.overlayBody(sq, 'lp-q'), /id="olc-lp-q"/)
  // Filled is the default, as before.
  assert.doesNotMatch(S.overlayMarkup({ ...sq, outline: undefined }), /clip|filter|stroke/)
})

// ── Seams ──────────────────────────────────────────────────────────────────
// A browser anti-aliases each shape on its own. Where a shape's edge falls
// inside the flag, whatever is under it shows through that edge unless an
// earlier shape covers the spot outright. So: every point on an inner edge of
// a shape must lie strictly inside a shape drawn before it.

function shapesIn(body) {
  return [...body.matchAll(/<(rect|polygon|path|circle) ([^>]*?)\/>/g)].map(([, tag, attrs]) => {
    const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(x => [x[1], x[2]]))
    if (tag === 'circle') return { tag, c: [+a.cx, +a.cy], r: +a.r }
    if (tag === 'rect') { const [x, y, w, h] = [a.x, a.y, a.width, a.height].map(Number); return { tag, rings: [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]] } }
    if (tag === 'polygon') return { tag, rings: [a.points.trim().split(/\s+/).map(p => p.split(',').map(Number))] }
    return { tag, d: a.d, rings: ringsOf(a.d) }
  })
}
/** Straight-edged subpaths (M, L, H, V, Z) as point lists. */
function ringsOf(d) {
  const toks = d.match(/[MLHVZmlhvz]|-?\d*\.?\d+(?:e-?\d+)?/g)
  const rings = []
  let cur = null, x = 0, y = 0, cmd = '', i = 0
  const n = () => Number(toks[i++])
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++]
    if (cmd === 'M') { x = n(); y = n(); cur = [[x, y]]; rings.push(cur); cmd = 'L' }
    else if (cmd === 'L') { x = n(); y = n(); cur.push([x, y]) }
    else if (cmd === 'H') { x = n(); cur.push([x, y]) }
    else if (cmd === 'V') { y = n(); cur.push([x, y]) }
    else if (cmd === 'Z') cmd = ''
    else throw new Error(`unexpected ${cmd} in ${d}`)
  }
  return rings
}
/** Nonzero winding number of a point in some rings. */
function winding([px, py], rings) {
  let w = 0
  for (const r of rings) for (let k = 0; k < r.length; k++) {
    const [x1, y1] = r[k], [x2, y2] = r[(k + 1) % r.length]
    const cross = (x2 - x1) * (py - y1) - (px - x1) * (y2 - y1)
    if (y1 <= py && y2 > py && cross > 0) w++
    else if (y1 > py && y2 <= py && cross < 0) w--
  }
  return w
}
const distToSeg = ([px, py], [x1, y1], [x2, y2]) => {
  const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - x1 - t * dx, py - y1 - t * dy)
}
function strictlyInside(p, s) {
  if (s.tag === 'circle') return Math.hypot(p[0] - s.c[0], p[1] - s.c[1]) < s.r - 1e-6
  const near = s.rings.some(r => r.some((q, k) => distToSeg(p, q, r[(k + 1) % r.length]) < 1e-6))
  return !near && winding(p, s.rings) !== 0
}
/** Sample points along every edge of a shape that lies inside a w × h flag. */
function innerEdgePoints(s, w, h) {
  const pts = []
  const inside = ([x, y]) => x > 1e-6 && y > 1e-6 && x < w - 1e-6 && y < h - 1e-6
  if (s.tag === 'circle') for (let k = 0; k < 24; k++) pts.push([s.c[0] + s.r * Math.cos(k * Math.PI / 12), s.c[1] + s.r * Math.sin(k * Math.PI / 12)])
  else for (const r of s.rings) for (let k = 0; k < r.length; k++) {
    const a = r[k], b = r[(k + 1) % r.length]
    for (const t of [0.13, 0.31, 0.5, 0.69, 0.87]) pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  }
  return pts.filter(inside)
}
function seams(svg) {
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number)
  const shapes = shapesIn(svg)
  const out = []
  shapes.forEach((s, j) => {
    for (const p of innerEdgePoints(s, w, h)) if (!shapes.slice(0, j).some(t => strictlyInside(p, t))) out.push(`shape ${j} at ${p.map(v => v.toFixed(1))}`)
  })
  return out
}

test('no layout leaves a seam: every inner edge is drawn over a colour', () => {
  for (const ratio of [1.5, 1, 5 / 3, 2]) for (const l of S.LAYOUTS) {
    assert.deepEqual(seams(S.layoutSvg(l.body, ratio)), [], `${l.id} at ${ratio}`)
  }
  for (const w of [[1, 1], [1, 2, 1], [3, 1, 1, 2, 5]]) for (const dir of ['h', 'v']) {
    assert.deepEqual(seams(S.stripesSvg({ dir, w })), [], `stripes ${dir} ${w}`)
  }
  // The check does catch the old edge-to-edge tricolour.
  assert.ok(seams('<svg viewBox="0 0 900 600"><rect x="0" y="0" width="900" height="200" fill="#c8102e"/><rect x="0" y="200" width="900" height="200" fill="#fff"/><rect x="0" y="400" width="900" height="200" fill="#007a3d"/></svg>').length > 0)
})

test('the crosses and the saltire are each one outline, with nothing inside to show a line', () => {
  for (const [id, corners] of [['nordic', 12], ['cross', 12], ['saltire', 16]]) {
    for (const ratio of [1.5, 2]) {
      const shapes = shapesIn(S.layoutSvg(S.LAYOUTS.find(l => l.id === id).body, ratio))
      assert.equal(shapes.length, 2, `${id}: a field and one cross`)
      assert.equal(shapes[1].tag, 'path')
      assert.equal(shapes[1].rings.length, 1, `${id}: one outline`)
      assert.equal(shapes[1].rings[0].length, corners, `${id}: ${corners} corners`)
    }
  }
  // Each part has a name in Layers, one per shape.
  for (const l of S.LAYOUTS) assert.equal(l.parts.length, shapesIn(S.layoutSvg(l.body)).length, l.id)
  // A selection box and the colour strip go by the part you see, not the part drawn on underneath.
  const tri = shapesIn(S.layoutSvg(S.LAYOUTS.find(l => l.id === 'tricolour-h').body))
  assert.match(S.layoutSvg(S.LAYOUTS.find(l => l.id === 'tricolour-h').body), /data-box="0 0 900 200"/)
  assert.equal(tri.length, 3)
})

test('the saltire symbol is solid where its bands cross', () => {
  const s = S.SYMBOLS.find(x => x.kind === 'saltire')
  const rings = ringsOf(s.d)
  assert.equal(rings.length, 1)
  for (const p of [[0, 0], [0.05, 0.03], [-0.06, 0.04], [0, 0.08], [0.12, 0], [0.5, 0.33], [-0.9, -0.6]]) assert.notEqual(winding(p, rings), 0, `filled at ${p}`)
  for (const p of [[0, 0.5], [0.5, 0], [0, -0.3]]) assert.equal(winding(p, rings), 0, `open at ${p}`)
  // Two bands wound opposite ways, as before, cancelled out in the middle.
  const old = ringsOf('M-1 -.6667L-.86 -.6667L1 .5733L1 .6667L.86 .6667L-1 -.5733Z' + 'M1 -.6667L.86 -.6667L-1 .5733L-1 .6667L-.86 .6667L1 -.5733Z')
  assert.equal(winding([0, 0], old), 0)
})

test('symbol artwork from Commons is credited, each file once, hidden ones left out', () => {
  const ov = (kind, extra = {}) => ({ id: kind, kind, x: 0, y: 0, size: 100, rot: 0, color: '#ffffff', ...extra })
  assert.equal(S.symbolCredit('star5'), null, 'drawn here')
  const tower = S.symbolCredit('tower')
  assert.match(tower.commons, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
  assert.ok(tower.author && tower.licence && tower.name)
  const list = S.symbolCredits([ov('shield'), ov('cartouche'), ov('tower'), ov('anchor', { hidden: true }), ov('star5')])
  // Top layer first; the shield and the oval share one file.
  assert.deepEqual(list.map(c => c.name), [tower.name, S.symbolCredit('cartouche').name])
  assert.ok(S.needsCredit('CC BY-SA 4.0') && S.needsCredit('CC BY 1.0'))
  assert.ok(!S.needsCredit('CC0') && !S.needsCredit('Public domain'))
})

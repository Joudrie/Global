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

// ── Editable coats of arms: parts hidden or recoloured ────────────────────
// A coat of arms layer keeps its edits ({hidden, recolor}, see
// src/utils/armsParts.ts) in the design, in links and in exports.

const AD_SVG = fs.readFileSync(path.join(ROOT, 'public/arms-svg/ad.svg'), 'utf8')
const armsOv = (edits, extra = {}) => ({ id: 'ad1', kind: 'arms', arms: 'ad', x: 500, y: 333, size: 400, rot: 0, color: '', ...(edits ? { edits } : {}), ...extra })
const ADORRA_EDITS = { hidden: ['cows'], recolor: { 'mitre-and-crozier': '#0055ff', '*': { '#d52b1e': '#00aa00' } } }

test('a coat of arms keeps its edits in a share link, written short', () => {
  const d = { ...S.newDesign('layout:tricolour-v', 'Blue cows'), overlays: [armsOv(ADORRA_EDITS, { outline: 2 }), { id: 's', kind: 'star5', x: 100, y: 100, size: 80, rot: 0, color: '#ffffff' }] }
  const code = S.encodeDesign(d)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  // Part ids as they are, colours without "#" and in three digits when they can be.
  assert.deepEqual(json.o[0], ['arms', 500, 333, 400, 0, '', 'ad', { l: 2, x: ['cows'], c: { 'mitre-and-crozier': '05f' }, a: { d52b1e: '0a0' } }])
  assert.deepEqual(json.o[1], ['star5', 100, 100, 80, 0, '#ffffff'], 'other layers carry nothing extra')
  assert.ok(code.length < 260, `link is ${code.length} characters`)
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays[0].edits, ADORRA_EDITS)
  assert.equal(back.overlays[0].outline, 2)
  assert.equal(back.overlays[1].edits, undefined)
  // And it reads back to the same link.
  assert.equal(S.encodeDesign({ ...back, name: 'Blue cows' }), code)
})

test('links from before arms could be edited still open, unchanged', () => {
  const old = link({ n: 'Old arms', b: 'layout:plain', p: {}, o: [['arms', 700, 333, 300, 0, '', 'ad', { h: 1 }], ['arms', 300, 333, 300, 0, '#ffffff', 'fr']] })
  const d = S.decodeDesign(old)
  assert.deepEqual(d.overlays.map(o => [o.arms, o.hidden, o.edits]), [['ad', true, undefined], ['fr', undefined, undefined]])
  assert.ok(d.overlays.every(o => !('edits' in o)))
  assert.equal(S.encodeDesign(d), old)
  // The Layers-era link above too.
  assert.ok(S.decodeDesign(PRE_LAYERS).overlays.every(o => !('edits' in o)))
})

test('edits in a link are checked: bad part ids and colours are dropped', () => {
  const row = (code, opt) => ['arms', 500, 333, 300, 0, '', code, opt]
  // Before a country's parts are known, ids are only checked for their shape.
  const early = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [row('fr', {
    x: ['Bad Id', '../x', 'ok-part', 5, 'a'.repeat(60), 'ok-part', '__proto__'],
    c: { 'ok-part': 'nothex', shield: '#12345', crown: 'abc', '*': '000', '<b>': 'fff', 'x"y': '000' },
    a: { zzzzzz: '000', fff: 'fff', d52b1e: '0f0', '#000': 'not a colour' },
  })] }))
  assert.deepEqual(early.overlays[0].edits, { hidden: ['ok-part'], recolor: { crown: '#aabbcc', '*': { '#d52b1e': '#00ff00' } } })
  // Nothing at all left: no edits key.
  const none = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [row('fr', { x: 'cows', c: [1], a: 'red' })] }))
  assert.ok(!('edits' in none.overlays[0]))
  assert.equal({}.polluted, undefined)
  // Once its SVG has loaded, a part Andorra doesn't have is dropped too.
  assert.ok(S.primeArmsSvg('ad', AD_SVG))
  assert.ok(!S.primeArmsSvg('fr', '<!doctype html><html></html>'), 'the app page is not a coat of arms')
  const ad = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [row('ad', { x: ['cows', 'no-such-part'], c: { 'no-such-part': '000', cows: '00f' } })] }))
  assert.deepEqual(ad.overlays[0].edits, { hidden: ['cows'], recolor: { cows: '#0000ff' } })
  // A design opened before its parts were known is checked again once they are.
  const d = { overlays: [armsOv({ hidden: ['cows', 'ghost'] }), armsOv(undefined, { id: 'x' })] }
  const pruned = S.pruneArmsEdits(d)
  assert.deepEqual(pruned.overlays[0].edits, { hidden: ['cows'] })
  assert.equal(pruned.overlays[1], d.overlays[1])
  assert.equal(S.pruneArmsEdits(pruned), pruned, 'same object when nothing changes')
})

test('the exported coat of arms is the edited vector: recoloured, hidden parts left out', () => {
  S.primeArmsSvg('ad', AD_SVG)
  const o = armsOv(ADORRA_EDITS)
  const svg = S.overlayMarkup(o)
  assert.match(svg, /^<g transform="translate\(500\.0 333\.0\) rotate\(0\)"><g transform="scale\(0\.4\)"><svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 650 700" x="-464\.29" y="-500" width="928\.57" height="1000">/)
  assert.doesNotMatch(svg, /<image/, 'no PNG')
  assert.doesNotMatch(svg, /data-part="cows"/, 'the cows are gone')
  assert.ok(svg.includes('data-part="motto"') && svg.includes('data-part="frame"'), 'the rest is there')
  assert.doesNotMatch(svg, /#d52b1e/, 'no red left')
  assert.match(svg, /<g data-part="top-left-quarter"[^\n]*fill="#00aa00"/, 'red is green everywhere')
  const mitre = svg.split('\n').filter(l => l.startsWith('<g data-part="mitre-and-crozier"')).join('')
  assert.ok(mitre.includes('#0055ff') && !mitre.includes('fill="#ffffff"'), "the mitre's main colour")
  assert.ok(svg.split('\n').filter(l => l.startsWith('<g data-part="frame"')).join('').includes('#ffffff') === AD_SVG.split('\n').filter(l => l.startsWith('<g data-part="frame"')).join('').includes('#ffffff'), 'white elsewhere is left alone')
  // Unedited, it's the file as it is.
  const plain = S.overlayMarkup(armsOv())
  for (const l of AD_SVG.trimEnd().split('\n').slice(1, -1)) assert.ok(plain.includes(l), 'every part line as in the file')
  // Resizing only changes the scale; outlined, it's traced from the edited drawing.
  assert.equal(S.armsUnitInner({ ...o, size: 90 }), S.armsUnitInner(o))
  assert.match(S.overlayMarkup({ ...o, outline: 3 }), /<filter id="ol-ad1"[^>]*>.*<\/filter><g filter="url\(#ol-ad1\)"><svg [^>]*>\n<g data-part=/s)
  assert.doesNotMatch(S.overlayMarkup({ ...o, outline: 3 }), /data-part="cows"/)
})

test('two copies of an edited coat of arms keep their gradients and clips apart', () => {
  // Ecuador's file has shared defs and part gradients (ids r0…, p3g0…).
  const text = fs.readFileSync(path.join(ROOT, 'public/arms-svg/ec.svg'), 'utf8')
  assert.ok(S.primeArmsSvg('ec', text))
  assert.match(text, /\sid="/)
  const a = S.overlayMarkup(armsOv(undefined, { id: 'one', arms: 'ec' })), b = S.overlayMarkup(armsOv(undefined, { id: 'two', arms: 'ec' }))
  const ids = s => [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  assert.ok(ids(a).length > 0 && ids(a).every(id => id.startsWith('aone-')))
  assert.equal(new Set([...ids(a), ...ids(b)]).size, ids(a).length + ids(b).length, 'no id twice on one page')
  for (const m of a.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) assert.ok(ids(a).includes(m[1] ?? m[2]), `points at #${m[1] ?? m[2]}`)
})

test('arms edits: hide a part, set its colour, recolour one colour everywhere, reset', () => {
  S.primeArmsSvg('ad', AD_SVG)
  let o = armsOv()
  assert.equal(S.armsPartColour(o, 'cows'), '#d52b1e')
  // The cows blue, then hidden.
  o = S.armsSetPartColour(o, 'cows', '#1F4FBF')
  assert.deepEqual(o.edits, { recolor: { cows: '#1f4fbf' } })
  assert.equal(S.armsPartColour(o, 'cows'), '#1f4fbf')
  o = S.armsHidePart(o, 'cows', true)
  assert.deepEqual(o.edits.hidden, ['cows'])
  // All red to green: the colour list says what's red now and where it comes from.
  const red = S.armsColourList(o).find(c => c.hex === '#d52b1e')
  assert.deepEqual(red, { hex: '#d52b1e', from: ['#d52b1e'], own: [] })
  o = S.armsRecolourAll(o, red, '#00aa00')
  const list = S.armsColourList(o)
  assert.ok(list.some(c => c.hex === '#00aa00') && !list.some(c => c.hex === '#d52b1e'))
  assert.equal(S.armsPartColour(o, 'top-left-quarter'), '#00aa00')
  assert.equal(S.armsPartColour(o, 'cows'), '#1f4fbf', "a part's own colour wins")
  // Picking the green again changes the same parts, even onto a colour already there.
  const green = list.find(c => c.hex === '#00aa00')
  o = S.armsRecolourAll(o, green, '#fedd00')
  o = S.armsRecolourAll(o, green, '#00aa00')
  assert.equal(S.armsPartColour(o, 'top-right-quarter'), '#fedd00', 'the gold was never part of it')
  assert.equal(S.armsPartColour(o, 'stripes-top-right'), '#00aa00')
  // Back to red: no change left to keep.
  o = S.armsRecolourAll(o, green, '#d52b1e')
  assert.deepEqual(o.edits, { hidden: ['cows'], recolor: { cows: '#1f4fbf' } })
  // Reset: the colours go, the hidden cows stay; showing them again leaves no edits.
  o = S.armsResetColours(S.armsSetPartColour(o, 'motto', '#000000'))
  assert.deepEqual(o.edits, { hidden: ['cows'] })
  o = S.armsHidePart(o, 'cows', false)
  assert.ok(!('edits' in o))
  // The cows' box on the flag, in the layer's frame (400 tall, 371 wide, centred on 0,0):
  // the file's box scaled by 400 / 700, right of centre and in the lower half of the shield.
  const r = S.armsPartRect(armsOv(), 'cows'), k = 400 / 700
  const near = (a, b) => Math.abs(a - b) < 0.01
  assert.ok(near(r.x, -650 * k / 2 + 360.5 * k) && near(r.y, -200 + 333.7 * k) && near(r.w, 117.7 * k) && near(r.h, 163.7 * k), JSON.stringify(r))
  assert.ok(r.x > 0 && r.x + r.w < 650 * k / 2 && r.y + r.h < 200)
  assert.equal(S.armsPartRect(armsOv(), 'nope'), null)
  assert.deepEqual(S.armsPartIds('ad').at(-1), 'frame', 'top first')
})

test('the parts names load on demand and name every part', async () => {
  const data = await S.loadArmsParts()
  assert.equal(data.get('ad').parts.length, S.armsPartIds('ad').length)
  assert.equal(S.armsPartName('ad', 'cows'), 'Cows')
  assert.equal(S.armsPartName('ad', 'stripes-top-right'), 'Stripes, top right')
  // Its parts known from the data alone (Spain's SVG isn't loaded here).
  const es = S.decodeDesign(link({ n: 'E', b: 'layout:plain', p: {}, o: [['arms', 500, 333, 300, 0, '', 'es', { x: ['castle', 'nope'] }]] }))
  assert.deepEqual(es.overlays[0].edits?.hidden ?? [], data.get('es').parts.some(p => p.id === 'castle') ? ['castle'] : [])
})

// ── Wave it (src/utils/flagWave.ts) ─────────────────────────────────────────
const W = await import(path.join(ROOT, 'src/utils/flagWave.ts'))
const { STUDIO_FLAGS } = await import(path.join(ROOT, 'src/data/studioFlags.ts'))
const WINDS = { pole: W.POLE_WIND, lineup: W.LINEUP_WIND, hand: W.HAND_WIND }

test('Wave it: the cloth is tied to the pole and never ripples further than its wind', () => {
  for (const [scene, wind] of Object.entries(WINDS)) {
    for (const t of [0, 0.37, 1.2, 5, 61.5, 3600]) {
      for (const v of [0, 0.5, 1]) assert.equal(W.depth(0, v, t, wind), 0, `${scene}: the hoist moved at t=${t}`)
      for (let u = 0; u <= 1.0001; u += 0.025) {
        for (const v of [0, 0.3, 0.5, 1]) assert.ok(Math.abs(W.depth(u, v, t, wind)) <= wind.amp + 1e-12, `${scene}: too deep at u=${u}`)
      }
      // The hoist stays put on screen too, top, middle and bottom.
      const f = W.clothFrame(60, t, wind, 300, 200)
      assert.deepEqual([...f.top.slice(0, 2), ...f.mid.slice(0, 2), ...f.bot.slice(0, 2)], [0, 0, 0, 100, 0, 200], scene)
    }
  }
})

test('Wave it: a ripple grows away from the pole', () => {
  const peak = u => Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(W.depth(u, 0.5, i * 0.05, W.POLE_WIND))))
  assert.ok(peak(0.05) < peak(0.3) && peak(0.3) < peak(0.6) && peak(0.6) < peak(1))
  assert.ok(peak(1) > W.POLE_WIND.amp * 0.6, 'the fly end really moves')
})

test('Wave it: the cloth keeps its shape: no folding over, no stretching, light within bounds', () => {
  for (const [scene, wind] of Object.entries(WINDS)) {
    for (const t of [0, 0.8, 2.5, 9.1]) {
      const w = 320, h = 210, f = W.clothFrame(80, t, wind, w, h)
      for (const row of [f.top, f.mid, f.bot]) {
        for (let i = 1; i <= f.cols; i++) assert.ok(row[i * 2] > row[i * 2 - 2], `${scene}: a column went backwards at t=${t}`)
        // Folds make it look a little shorter, never longer than it is (bar a touch of perspective).
        const end = row[f.cols * 2]
        assert.ok(end <= w * 1.05 && end >= w * 0.8, `${scene}: fly end at ${end}`)
        for (let i = 0; i <= f.cols; i++) assert.ok(row[i * 2 + 1] > -h * 0.2 && row[i * 2 + 1] < h * 1.3, `${scene}: off the flag`)
      }
      for (let i = 0; i <= f.cols; i++) {
        assert.ok(f.top[i * 2 + 1] < f.mid[i * 2 + 1] && f.mid[i * 2 + 1] < f.bot[i * 2 + 1], `${scene}: rows crossed`)
        assert.ok(f.light[i] >= -1 && f.light[i] <= 1)
      }
      const light = [...f.light]
      assert.ok(Math.max(...light) > 0.05 && Math.min(...light) < -0.05, `${scene}: the folds are lit and shaded`)
    }
  }
})

test('Wave it: the same moment always draws the same frame, and time moves it', () => {
  const a = W.clothFrame(50, 1.25, W.HAND_WIND, 400, 250)
  const b = W.clothFrame(50, 1.25, W.HAND_WIND, 400, 250)
  assert.deepEqual([...a.top, ...a.mid, ...a.bot, ...a.light], [...b.top, ...b.mid, ...b.bot, ...b.light])
  // Reusing last frame's arrays gives the same answer.
  const reused = W.clothFrame(50, 1.25, W.HAND_WIND, 400, 250, W.clothFrame(50, 0.1, W.HAND_WIND, 400, 250))
  assert.deepEqual([...reused.bot], [...a.bot])
  const later = W.clothFrame(50, 1.5, W.HAND_WIND, 400, 250)
  assert.notDeepEqual([...later.bot], [...a.bot])
  // Flags in a line-up wave out of step.
  const other = W.clothFrame(50, 1.25, { ...W.HAND_WIND, phase: 2.6 }, 400, 250)
  assert.notDeepEqual([...other.bot], [...a.bot])
})

test('Wave it: strips, the hand flag\'s sway and the line-up', () => {
  assert.equal(W.stripCount(4), 16)
  assert.equal(W.stripCount(300), 100)
  assert.equal(W.stripCount(5000), 140)
  for (let t = 0; t < 20; t += 0.1) assert.ok(Math.abs(W.swayAngle(t)) <= 0.065)
  // Every line-up flag is a country the studio has official artwork for, at a shape that sits in a row.
  for (const c of W.LINEUP_POOL) {
    assert.ok(STUDIO_FLAGS[c], `${c}: not in STUDIO_FLAGS`)
    assert.ok(STUDIO_FLAGS[c][1] >= 1 && STUDIO_FLAGS[c][1] <= 2, `${c}: too wide or tall for the row`)
  }
  assert.equal(new Set(W.LINEUP_POOL).size, W.LINEUP_POOL.length)
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const picks = W.pickLineup(9, rand)
  assert.equal(picks.length, 9)
  assert.equal(new Set(picks).size, 9)
  seed = 7
  assert.deepEqual(W.pickLineup(9, rand), picks, 'the same luck picks the same flags')
  assert.notDeepEqual(W.pickLineup(9, rand), picks, 'and a fresh pick shuffles them')
})

test('Wave it is its own chunk, loaded only when opened', () => {
  const studio = fs.readFileSync(path.join(ROOT, 'src/components/FlagStudioScreen.tsx'), 'utf8')
  assert.match(studio, /lazy\(\(\) => import\("\.\/FlagWave"\)\)/)
  const statics = []
  const dir = path.join(ROOT, 'src')
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(p) && /^import\s[^\n]*from\s+["'][^"'\n]*\/FlagWave["']/m.test(fs.readFileSync(p, 'utf8'))) statics.push(path.relative(ROOT, p)) } }
  walk(dir)
  assert.deepEqual(statics, [])
})

// ── Quick wins: smarter Shuffle, locks, flips, mirror, ratios, copies ──────

// A small seeded generator, so every run draws the same "random" colours.
const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

test('Shuffle picks colours that are clearly apart, each from its own family, and changes every one', () => {
  for (let n = 2; n <= 5; n++) {
    for (let seed = 1; seed <= 40; seed++) {
      const cur = ['#c8102e', '#ffffff', '#0b3d91', '#fcd116', '#007a3d'].slice(0, n)
      const out = S.shuffleColours(cur, { r: seeded(seed * 31 + n) })
      assert.equal(out.length, n)
      for (const c of out) assert.ok(S.FLAG_PALETTE.map(x => x.toLowerCase()).includes(c), `${c} is a real flag colour`)
      for (let i = 0; i < n; i++) {
        assert.ok(S.deltaE(out[i], cur[i]) >= 0.05, `seed ${seed}: colour ${i} changed (${cur[i]} → ${out[i]})`)
        for (let j = i + 1; j < n; j++) {
          assert.ok(S.deltaE(out[i], out[j]) >= 0.12, `seed ${seed}: ${out[i]} and ${out[j]} too alike`)
          assert.notEqual(S.hueFamily(out[i]), S.hueFamily(out[j]), `seed ${seed}: ${out[i]} and ${out[j]} are one family`)
        }
      }
    }
  }
  // The families: crimson and scarlet are one, white and gold are not.
  assert.equal(S.hueFamily('#c8102e'), S.hueFamily('#e4002b'))
  assert.equal(S.hueFamily('#0b3d91'), S.hueFamily('#75aadb'))
  assert.notEqual(S.hueFamily('#ffffff'), S.hueFamily('#fcd116'))
  assert.ok(S.deltaE('#fcd116', '#ffc72c') < 0.12, 'yellow and gold read as one colour')
})

test('Shuffle leaves locked colours alone and keeps the others clear of them', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const cur = ['#0b3d91', '#ffffff', '#c8102e']
    const out = S.shuffleColours(cur, { locked: ['#FFFFFF'], r: seeded(seed) })
    assert.equal(out[1], '#ffffff', 'the locked white stays')
    assert.notEqual(out[0], '#0b3d91')
    for (const c of [out[0], out[2]]) assert.ok(S.deltaE(c, '#ffffff') >= 0.12, `${c} stays clear of the locked white`)
  }
  // Everything locked: nothing to do.
  assert.deepEqual(S.shuffleColours(['#000000', '#ffffff'], { locked: ['#000000', '#ffffff'] }), ['#000000', '#ffffff'])
})

test('Shuffle never puts white on gold, or near-twins, where colours touch', () => {
  // A tricolour: band 0 touches band 1, band 1 touches band 2. White in the middle is locked.
  for (let seed = 1; seed <= 80; seed++) {
    const out = S.shuffleColours(['#c8102e', '#ffffff', '#007a3d'], { locked: ['#ffffff'], touching: [[0, 1], [1, 2]], r: seeded(seed) })
    for (const i of [0, 2]) {
      assert.ok(S.oklab(out[i])[0] < 0.8, `seed ${seed}: ${out[i]} next to white is a light colour`)
      assert.ok(S.deltaE(out[i], '#ffffff') >= 0.22, `seed ${seed}: ${out[i]} too close to the white it touches`)
    }
  }
  // Navy locked in the middle: no black or maroon beside it, which would blur into it.
  for (let seed = 1; seed <= 60; seed++) {
    const out = S.shuffleColours(['#ffffff', '#0b3d91', '#fcd116'], { locked: ['#0b3d91'], touching: [[0, 1], [1, 2]], r: seeded(seed) })
    for (const i of [0, 2]) assert.ok(S.oklab(out[i])[0] >= 0.45, `seed ${seed}: ${out[i]} beside navy is too dark`)
  }
  // Colour on colour needs a clear step in hue and tone: no navy on green.
  for (let seed = 1; seed <= 40; seed++) {
    const c = S.pickContrasting('#ffffff', ['#007a3d'], seeded(seed))
    assert.ok(S.oklab(c)[0] >= 0.8 || S.deltaE(c, '#007a3d') >= 0.3, `${c} on green`)
  }
  // One new colour for a piece: it stands out against what it touches.
  for (let seed = 1; seed <= 40; seed++) {
    const c = S.pickContrasting('#c8102e', ['#ffffff', '#fcd116'], seeded(seed))
    assert.ok(S.deltaE(c, '#c8102e') >= 0.12, 'a different colour')
    assert.ok(S.oklab(c)[0] < 0.8, `${c} on white and gold`)
  }
})

test('Reroll swaps a symbol for another of its kind', () => {
  const r = seeded(7)
  for (let i = 0; i < 30; i++) {
    const star = S.rerollKind('star5', r)
    assert.notEqual(star, 'star5')
    assert.ok(!['shield', 'stripe', 'nordic', 'saltire', 'crown', 'scroll'].includes(star), `${star} is a charge`)
    assert.ok(['shieldround', 'shieldfrench', 'shieldcurved', 'cartouche', 'shieldborder'].includes(S.rerollKind('shield', r)))
    assert.ok(['nordic', 'saltire'].includes(S.rerollKind('stripe', r)))
    assert.equal(S.rerollKind('crown', r), 'muralcrown')
  }
  assert.equal(S.rerollKind('scroll', r), 'scroll', 'the only one of its kind')
})

test('a flip is drawn everywhere and rides in share links; old links decode unchanged', () => {
  const star = { id: 's', kind: 'star5', x: 250, y: 200, size: 120, rot: 30, color: '#fcd116' }
  assert.equal(S.overlayTransform(star, false), 'translate(250.0 200.0) rotate(30)', 'no flip, as before')
  assert.match(S.overlayMarkup({ ...star, fx: true }), /transform="translate\(250\.0 200\.0\) rotate\(30\) scale\(-1 1\)"/)
  assert.match(S.overlayMarkup({ ...star, fy: true }), /rotate\(30\) scale\(1 -1\)"/)
  assert.match(S.overlayMarkup({ ...star, fx: true, fy: true }), /scale\(-1 -1\)/)
  const d = { ...S.newDesign('layout:tricolour-v', 'Flipland'), overlays: [
    { ...star, fx: true }, { ...star, id: 't', fy: true, hidden: true }, { ...star, id: 'u' },
    { id: 'e', kind: 'emblem', emblem: 'al', x: 700, y: 333, size: 300, rot: 0, color: '', fx: true, fy: true, outline: 2 },
  ] }
  const code = S.encodeDesign(d)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.o[0], ['star5', 250, 200, 120, 30, '#fcd116', { fx: 1 }])
  assert.deepEqual(json.o[2], ['star5', 250, 200, 120, 30, '#fcd116'], 'an unflipped layer writes no options')
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays.map(o => [o.kind, !!o.fx, !!o.fy, !!o.hidden]), [
    ['star5', true, false, false], ['star5', false, true, true], ['star5', false, false, false], ['emblem', true, true, false],
  ])
  assert.ok(!('fx' in back.overlays[2]) && !('fy' in back.overlays[2]), 'nothing added to a plain layer')
  assert.equal(S.encodeDesign({ ...back, name: 'Flipland' }), code)
  // Junk flips are dropped, the layer kept.
  const odd = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [['star5', 500, 333, 200, 0, '#ffffff', { fx: 'yes', fy: 2 }]] }))
  assert.equal(odd.overlays.length, 1)
  assert.ok(!odd.overlays[0].fx && !odd.overlays[0].fy)
  // Links made before flips existed read back exactly as they were written.
  for (const old of [OLD_LINK, PRE_LAYERS]) {
    const o = S.decodeDesign(old)
    assert.ok(o.overlays.every(x => !('fx' in x) && !('fy' in x)))
  }
  assert.equal(S.encodeDesign(S.decodeDesign(OLD_LINK)), OLD_LINK)
  // Flipping twice is back to as drawn, with no flag left on it.
  const twice = S.flipOverlay(S.flipOverlay(star, 'x'), 'x')
  assert.deepEqual(twice, star)
  assert.deepEqual(S.flipOverlay({ ...star, fx: true }, 'y'), { ...star, fx: true, fy: true })
  // Node-drawn flags (Real or Bot, thumbnails) draw it flipped too.
  assert.match(S.drawnSvg({ ...S.newDesign('layout:plain', 'X'), overlays: [{ ...star, fx: true }] }), /scale\(-1 1\)/)
})

test('Mirror puts a flipped copy on the other side of the flag', () => {
  const o = { id: 'a', kind: 'crescentstar', x: 250, y: 180, size: 200, rot: 20, color: '#ffffff', outline: 6 }
  const m = S.mirrorOverlay(o)
  assert.notEqual(m.id, o.id)
  assert.equal(m.x, S.FLAG_W - 250)
  assert.equal(m.y, 180)
  assert.equal(m.rot, 340, 'turned the other way')
  assert.equal(m.fx, true)
  assert.equal(m.outline, 6)
  assert.equal(m.color, '#ffffff')
  // A flipped piece's mirror is unflipped, and a mirror of the mirror is back where it began.
  const back = S.mirrorOverlay(m)
  assert.equal(back.x, 250)
  assert.equal(back.rot, 20)
  assert.ok(!('fx' in back))
  assert.equal(S.mirrorOverlay({ ...o, rot: 0 }).rot, 0)
})

test('the flag shapes are the official ones, each once, named by a flag that uses it', () => {
  assert.equal(S.RATIOS[0].label, 'Original')
  assert.equal(S.RATIOS[0].value, undefined)
  const by = Object.fromEntries(S.RATIOS.slice(1).map(r => [r.label, r]))
  const want = { '1:1': [1, 'Switzerland'], '2:3': [1.5, 'France'], '3:5': [5 / 3, 'Germany'], '1:2': [2, 'UK'], '10:19': [1.9, 'USA'], '4:7': [1.75, 'Mexico'], '7:10': [10 / 7, 'Brazil'], '5:8': [1.6, 'Sweden'] }
  for (const [label, [value, example]] of Object.entries(want)) {
    assert.ok(by[label], `${label} is offered`)
    assert.ok(Math.abs(by[label].value - value) < 1e-9, label)
    assert.equal(by[label].example, example)
  }
  const values = S.RATIOS.slice(1).map(r => r.value)
  assert.equal(new Set(values.map(v => v.toFixed(4))).size, values.length, 'no shape twice')
  assert.deepEqual(values, [...values].sort((a, b) => a - b), 'squarest first')
  assert.equal(new Set(S.RATIOS.map(r => r.label)).size, S.RATIOS.length)
  // Every shape survives a share link, and reads back as the same chip.
  for (const r of S.RATIOS.slice(1)) {
    const back = S.decodeDesign(S.encodeDesign({ ...S.newDesign('layout:plain', 'R'), ratio: r.value }))
    assert.ok(S.sameRatio(back.ratio, r.value), r.label)
    assert.ok(S.RATIOS.filter(x => S.sameRatio(back.ratio, x.value)).length === 1, `${r.label} matches one chip`)
  }
  assert.ok(S.sameRatio(undefined, undefined) && !S.sameRatio(undefined, 1.5))
})

test('a copy in My flags sits right after the original, with its own id', () => {
  const a = { ...S.newDesign('layout:nordic', 'Fjordland'), edited: true, overlays: [{ id: 'x', kind: 'star5', x: 1, y: 2, size: 3, rot: 0, color: '#ffffff' }] }
  const b = { ...S.newDesign('stripes', 'Other'), edited: true }
  const out = S.withDuplicate([a, b], a.id, 1234)
  assert.deepEqual(out.list.map(d => d.name), ['Fjordland', 'Fjordland copy', 'Other'])
  assert.notEqual(out.copy.id, a.id)
  assert.equal(out.copy.updated, 1234)
  assert.equal(out.copy.edited, true)
  assert.deepEqual(out.copy.overlays, a.overlays)
  assert.notEqual(out.copy.overlays, a.overlays, 'its own copy, not shared')
  assert.equal(S.withDuplicate([a], 'nope'), null)
  assert.ok(S.duplicateDesign({ ...a, name: 'x'.repeat(60) }).name.length <= 60, 'still fits the name box')
  assert.equal(S.duplicateDesign({ ...a, name: '  ' }).name, 'Untitled copy')
})

test('a wallpaper backdrop is a deep shade of the flag', () => {
  const back = S.backdropColour(['#ffffff', '#c8102e'])
  assert.match(back, /^#[0-9a-f]{6}$/)
  assert.ok(S.oklab(back)[0] < 0.35, 'deep')
  assert.equal(S.hueFamily(back), 'r', 'red, from the flag')
  assert.ok(S.oklab(S.backdropColour(['#ffffff']))[0] < 0.35, 'white: a charcoal')
  assert.ok(S.oklab(S.backdropColour(['#000000']))[0] > 0.1, 'black: lifted, so a black flag still shows')
  // The main colour, not a small dark detail: Barbados' blue, not its black trident.
  const bb = S.backdropColour(['#00267f', '#ffc726', '#000000'])
  assert.equal(S.hueFamily(bb), 'b')
  assert.ok(S.oklab(bb)[0] < S.oklab('#00267f')[0] - 0.05, 'a step deeper than the flag, so its edge shows')
  assert.match(S.backdropColour([]), /^#[0-9a-f]{6}$/)
  // OKLab goes there and back.
  for (const c of S.FLAG_PALETTE) assert.equal(S.oklabHex(S.oklab(c)), c.toLowerCase())
})

// ── Ideas: riffs on a flag (src/utils/flagVariations.ts) ───────────────────

const V = await import(path.join(ROOT, 'src/utils/flagVariations.ts'))
const { seededRandom } = await import(path.join(ROOT, 'src/utils/prng.ts'))

const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const ideaCtx = { emblems: EMBLEMS.map(e => e.code), arms: COATS_OF_ARMS.map(a => ({ code: S.armsCode(a.code), ratio: a.ratio })) }
// An untouched real flag, its colours as the studio measures them in the browser.
const japan = S.newDesign('real:jp', 'New Japan')
const japanCtx = { ...ideaCtx, strip: ['#ffffff', '#bc002d'], areas: [80, 20], fills: ['#ffffff', '#bc002d'], strokes: [null, null], h: 667 }
const ideaDesigns = () => ({
  tricolour: S.stripesDesign('v', ['#0b3d91', '#ffffff', '#c8102e'], 'Tricolouria'),
  nordic: { ...S.newDesign('layout:nordic', 'Fjordland'), motto: 'Onward', overlays: [{ id: 's1', kind: 'star5', x: 250, y: 160, size: 150, rot: 0, color: '#ffffff' }] },
  crest: { ...S.newDesign('layout:tricolour-h', 'Crestia'), overlays: crest.map(o => ({ ...o })) },
  plain: S.newDesign('layout:plain', 'Plainland'),
  art: { ...S.newDesign('layout:tricolour-v', 'Armsland'), motto: 'Ever', overlays: [
    { id: 'a', kind: 'arms', arms: 'fr', ratio: 0.9, x: 500, y: 333, size: 400, rot: 0, color: '', edits: { hidden: ['part-1'] } },
    { id: 'e', kind: 'emblem', emblem: 'ad', x: 200, y: 150, size: 120, rot: 0, color: '' },
    { id: 'i', kind: 'image', src: PIXEL, ratio: 1, x: 800, y: 500, size: 100, rot: 0, color: '' },
  ] },
})
const ctxFor = (k, d) => (d.base === 'real:jp' ? japanCtx : ideaCtx)
const allIdeas = () => ({ ...ideaDesigns(), japan })

test('Ideas: eight riffs, every one different from the flag and from each other', () => {
  for (const [k, d] of Object.entries(allIdeas())) {
    const riffs = V.variations(d, 8, seededRandom(`wall-${k}`), ctxFor(k, d))
    assert.equal(riffs.length, 8, `${k}: ${riffs.length} riffs`)
    const keys = riffs.map(r => V.riffKey(r.design))
    assert.equal(new Set(keys).size, 8, `${k}: two riffs are the same`)
    assert.ok(!keys.includes(V.riffKey(d)), `${k}: a riff is the flag itself`)
    if (!d.overlays.some(o => o.kind === 'image')) {
      const codes = riffs.map(r => S.encodeDesign(r.design))
      assert.equal(new Set(codes).size, 8, `${k}: two riffs share a share code`)
      assert.ok(!codes.includes(S.encodeDesign(d)), `${k}: a riff has the flag's own share code`)
    }
    // A mix of ideas, not eight of one kind; each with a label for its tile.
    assert.ok(new Set(riffs.map(r => r.kind)).size >= 4, `${k}: only ${[...new Set(riffs.map(r => r.kind))]}`)
    for (const r of riffs) {
      assert.ok(V.RIFF_KINDS.includes(r.kind))
      assert.ok(r.lines.length >= 1 && r.lines.length <= 2 && r.lines.every(l => l.trim()), `${k}: ${r.kind} lines ${r.lines}`)
      assert.equal(r.label, r.lines.join(' '))
    }
  }
})

test('Ideas: the same seed gives the same wall', () => {
  for (const [k, d] of Object.entries(allIdeas())) {
    const wall = seed => V.variations(d, 8, seededRandom(seed), ctxFor(k, d)).map(r => `${r.kind}|${V.riffKey(r.design)}`)
    assert.deepEqual(wall('same'), wall('same'), k)
    assert.notDeepEqual(wall('one'), wall('two'), `${k}: two seeds, one wall`)
  }
})

test('Ideas: every riff reads back from its share link exactly', () => {
  for (const [k, d] of Object.entries(allIdeas())) {
    for (const seed of ['a', 'b', 'c']) {
      for (const r of V.variations(d, 8, seededRandom(`${seed}${k}`), ctxFor(k, d))) {
        const code = S.encodeDesign(r.design)
        const back = S.decodeDesign(code)
        assert.ok(back, `${k}: ${r.kind} doesn't decode`)
        assert.equal(S.encodeDesign(back), code, `${k}: ${r.kind} changes when it's read back`)
        for (const o of r.design.overlays) {
          assert.ok(o.rot >= 0 && o.rot < 360 && Number.isFinite(o.x) && Number.isFinite(o.y) && o.size >= 4, `${k}: ${r.kind} overlay ${JSON.stringify(o)}`)
          if (o.color) assert.match(o.color, /^#[0-9a-f]{6}$/i)
        }
        for (const p of Object.values(r.design.parts)) for (const c of [p.f, p.s].filter(Boolean)) assert.match(c, /^#[0-9a-f]{6}$/i)
      }
    }
  }
})

test('Ideas: a riff keeps the flag\'s id, name and motto', () => {
  for (const [k, d] of Object.entries(allIdeas())) {
    for (const r of V.variations(d, 8, seededRandom(`words-${k}`), ctxFor(k, d))) {
      assert.equal(r.design.id, d.id, `${k}: ${r.kind}`)
      assert.equal(r.design.name, d.name, `${k}: ${r.kind}`)
      assert.equal(r.design.motto, d.motto, `${k}: ${r.kind}`)
    }
  }
})

test('Ideas: coats of arms, emblems and pictures come through every riff', () => {
  const d = ideaDesigns().art
  const seen = new Set()
  for (let s = 0; s < 12; s++) {
    for (const r of V.variations(d, 8, seededRandom(`art${s}`), ideaCtx)) {
      seen.add(r.kind)
      const pic = r.design.overlays.find(o => o.kind === 'image')
      if (r.kind !== 'remove') assert.ok(pic && pic.src === PIXEL, `${r.kind}: the picture is gone`)
      for (const o of r.design.overlays.filter(o => o.kind === 'arms')) {
        assert.match(o.arms, S.ARMS_CODE)
        assert.ok(fs.existsSync(path.join(ROOT, 'public', S.armsUrl(o.arms))), `${o.arms}'s arms aren't on the site`)
        if (o.arms !== 'fr') assert.equal(o.edits, undefined, 'a new coat of arms keeps none of the old one\'s edits')
      }
      for (const o of r.design.overlays.filter(o => o.kind === 'emblem')) assert.ok(EMBLEMS.some(e => e.code === o.emblem))
    }
  }
  for (const kind of ['swap', 'move', 'layout', 'remove', 'colours']) assert.ok(seen.has(kind), `never a ${kind} riff`)
  // Without the studio's lists, nothing to swap a coat of arms for: other ideas instead.
  assert.equal(V.variations(d, 8, seededRandom('bare')).length, 8)
})

test('Ideas: each kind of riff does what its label says', () => {
  const r = seededRandom('kinds')
  const { nordic, tricolour, crest: crestFlag, plain } = ideaDesigns()
  const fills = d => S.drawnFills(d)
  // Another layout, the same colours, the star still on it.
  const lay = V.variation(nordic, 'layout', r)
  assert.notEqual(lay.design.base, nordic.base)
  assert.equal(lay.design.overlays.length, 1)
  assert.ok(fills(lay.design).every(c => fills(nordic).includes(c)), 'a layout riff keeps the colours')
  // The star moves, or grows or shrinks.
  const mv = V.variation(nordic, 'move', r)
  const [a, b] = [nordic.overlays[0], mv.design.overlays[0]]
  assert.ok(a.x !== b.x || a.y !== b.y || a.size !== b.size)
  // Mirrored to the fly.
  const fl = V.variation(nordic, 'flip', r)
  assert.equal(fl.design.overlays[0].x, 750)
  // Two main colours trade places.
  const inv = V.variation(tricolour, 'invert', r)
  const [c0, c1] = [fills(tricolour), fills(inv.design)]
  assert.deepEqual(c1.filter((c, i) => c !== c0[i]).length, 2)
  // A bare flag gets one symbol, a crest loses one piece but keeps its shield.
  const add = V.variation(plain, 'add', r)
  assert.equal(add.design.overlays.length, 1)
  assert.match(add.design.overlays[0].color, /^#[0-9a-f]{6}$/)
  assert.notEqual(add.design.overlays[0].color, fills(plain)[0], 'it shows on the field')
  assert.equal(V.variation(nordic, 'add', r), null, 'a flag with a symbol gets none added')
  const rm = V.variation(crestFlag, 'remove', r)
  assert.equal(rm.design.overlays.length, 2)
  assert.ok(rm.design.overlays.some(o => o.kind === 'shield'))
  // A symbol swapped for another of its family: a shield for a shield.
  const sw = V.variation(crestFlag, 'swap', r)
  assert.ok(['shieldround', 'shieldfrench', 'shieldcurved', 'cartouche', 'shieldborder'].includes(sw.design.overlays[0].kind), sw.design.overlays[0].kind)
  // Things that can't apply say so.
  assert.equal(V.variation(plain, 'invert', r), null, 'one colour: nothing to swap')
  assert.equal(V.variation(tricolour, 'move', r), null, 'no symbol to move')
  assert.equal(V.variation(S.newDesign('layout:plain', 'X'), 'flip', r), null)
})

test('Ideas: padlocked colours stay through every colour riff', () => {
  const d = ideaDesigns().tricolour
  const blue = '#0b3d91'
  for (let s = 0; s < 20; s++) {
    for (const kind of ['colours', 'mix', 'invert']) {
      const riff = V.variation(d, kind, seededRandom(`lock${kind}${s}`), { locked: [blue] })
      if (riff) assert.equal(S.drawnFills(riff.design)[0], blue, `${kind} changed a locked colour`)
    }
  }
  // Every colour locked: no colour ideas, the rest still work.
  const all = V.variations(d, 8, seededRandom('locked'), { locked: S.drawnFills(d) })
  assert.ok(all.every(x => !['colours', 'mix', 'invert'].includes(x.kind)))
  assert.ok(all.length >= 4)
})

test('Ideas: a star pattern is never swapped for a plain symbol', () => {
  // "pattern" overlays (star patterns) arrive from another branch: whatever they hold, a swap leaves them be.
  const pat = { id: 'p', kind: 'pattern', pattern: { kind: 'ring', n: 12, star: 'star5' }, x: 500, y: 333, size: 300, rot: 0, color: '#fcd116' }
  const d = { ...S.newDesign('layout:plain', 'Starland'), overlays: [pat] }
  for (let s = 0; s < 20; s++) assert.equal(V.variation(d, 'swap', seededRandom(`pat${s}`)), null)
  for (const r of V.variations(d, 8, seededRandom('pattern'))) {
    const o = r.design.overlays.find(x => x.id === 'p')
    if (o) { assert.equal(o.kind, 'pattern'); assert.deepEqual(o.pattern, pat.pattern) }
  }
  // It moves and recolours like any symbol.
  assert.ok(V.variation(d, 'move', seededRandom('pm')))
})

test('Ideas: the dice on a tile gives a new idea, never one already on the wall', () => {
  for (const [k, d] of Object.entries(allIdeas())) {
    const riffs = V.variations(d, 8, seededRandom(`dice-${k}`), ctxFor(k, d))
    for (let i = 0; i < 8; i++) {
      const next = V.rerollRiff(d, riffs, i, seededRandom(`die${i}${k}`), ctxFor(k, d))
      assert.ok(next, `${k}: tile ${i} has no other idea`)
      const key = V.riffKey(next.design)
      assert.ok(key !== V.riffKey(d) && riffs.every(r => V.riffKey(r.design) !== key), `${k}: tile ${i} rerolled to a repeat`)
    }
  }
})

test('Ideas: partAt reads the drawn layouts the way they are drawn', () => {
  const at = (base, x, y, extra = {}) => V.partAt({ base, ...extra }, x, y)
  assert.equal(at('layout:nordic', 375, 333), 1, 'the cross where its bars meet')
  assert.equal(at('layout:nordic', 800, 100), 0)
  assert.equal(at('layout:canton', 100, 100), 1)
  assert.equal(at('layout:canton', 800, 500), 0)
  assert.equal(at('layout:disc', 500, 333), 1)
  assert.equal(at('layout:disc', 50, 50), 0)
  assert.equal(at('layout:triangle', 30, 333), 2)
  assert.equal(at('layout:triangle', 900, 100), 0)
  assert.equal(at('layout:triangle', 900, 600), 1)
  assert.equal(at('layout:quartered', 900, 600), 3)
  assert.equal(at('layout:saltire', 500, 333), 1)
  assert.equal(at('layout:saltire', 500, 30), 0)
  assert.equal(at('layout:border', 10, 10), 0)
  assert.equal(at('stripes', 500, 600, { stripes: { dir: 'h', w: [1, 2, 1] } }), 2)
  assert.equal(at('stripes', 500, 333, { stripes: { dir: 'h', w: [1, 2, 1] } }), 1)
  assert.equal(at('real:jp', 500, 333), -1)
})

test('Ideas is its own chunk, loaded only when opened, and the studio reads its helpers as types only', () => {
  const studio = fs.readFileSync(path.join(ROOT, 'src/components/FlagStudioScreen.tsx'), 'utf8')
  assert.match(studio, /lazy\(\(\) => import\("\.\/FlagStudioVariations"\)\)/)
  assert.doesNotMatch(studio, /^import\s+\{[^\n]*\}\s+from\s+["']\.\.\/utils\/flagVariations["']/m, 'only `import type` from flagVariations in the studio')
  const statics = []
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(p) && /^import\s(?!type\b)[^\n]*from\s+["'][^"'\n]*\/(FlagStudioVariations|flagVariations)["']/m.test(fs.readFileSync(p, 'utf8')) && !p.endsWith('FlagStudioVariations.tsx')) statics.push(path.relative(ROOT, p)) } }
  walk(path.join(ROOT, 'src'))
  assert.deepEqual(statics, [])
})

// ── Roll a nation (src/utils/nationRoll.ts) ─────────────────────────────────

const NR = await import(path.join(ROOT, 'src/utils/nationRoll.ts'))
const NW = await import(path.join(ROOT, 'src/data/nationWords.ts'))
const { CAPITALS } = await import(path.join(ROOT, 'src/data/capitals.ts'))
const gwg = NR.flagSigns({ base: 'stripes', overlays: [] }, ['#009639', '#FFFFFF', '#FCD116'])

test('a roll is the same for the same seed, and differs between seeds', () => {
  assert.deepEqual(NR.rollNation(gwg, 42), NR.rollNation(gwg, 42))
  const a = NR.rollNation(gwg, 42), b = NR.rollNation(gwg, 43)
  assert.notDeepEqual(a, b)
  for (const k of ['name', 'motto', 'capital', 'demonym', 'anthem', 'colours']) assert.ok(a[k].trim(), `${k} is filled in`)
  const names = new Set(Array.from({ length: 200 }, (_, i) => NR.rollNation(gwg, i).name))
  assert.ok(names.size > 150, `plenty of different names (${names.size} of 200)`)
  // The same seed on the same flag gives the same design.
  const d = { ...S.newDesign('stripes', 'My flag'), stripes: { dir: 'h', w: [1, 1, 1] } }
  assert.deepEqual(NR.rollInto(d, gwg, 7), NR.rollInto(d, gwg, 7))
})

test('the colours line follows the flag: its colours in order, then its symbols', () => {
  for (let seed = 0; seed < 300; seed++) {
    const line = NR.coloursLine(gwg, seed)
    const at = ['Green ', 'white ', 'gold '].map(w => line.indexOf(w))
    assert.ok(at.every(i => i >= 0) && at[0] === 0 && at[0] < at[1] && at[1] < at[2], line)
    assert.ok(line.endsWith('.') && line.length <= NR.COLOURS_MAX, line)
  }
  // Most prominent first: the same colours with gold the biggest.
  assert.match(NR.coloursLine(NR.flagSigns({ base: 'stripes', overlays: [] }, ['#fcd116', '#009639', '#ffffff']), 1), /^Gold for .+, green for .+, white for /)
  // Two shades of one colour are one colour; a symbol says its colour and how many there are.
  const stars = [1, 2, 3].map(i => ({ id: `s${i}`, kind: 'star5', x: i * 100, y: 100, size: 80, rot: 0, color: '#FFFFFF' }))
  const sun = { id: 'sun', kind: 'sun', x: 500, y: 300, size: 300, rot: 0, color: '#FCD116' }
  const signs = NR.flagSigns({ base: 'stripes', overlays: [...stars, sun, { ...sun, id: 'h', kind: 'heart', hidden: true }] }, ['#c8102e', '#e4002b', '#0b3d91'])
  assert.deepEqual(signs.symbols.map(s => [s.kind, s.n]), [['sun', 1], ['star', 3]], 'largest first, hidden ones left out')
  for (let seed = 0; seed < 50; seed++) {
    const line = NR.coloursLine(signs, seed)
    assert.match(line, /^Red for .+, blue for .+, the gold sun for .+, the three white stars for .+\.$/, line)
    assert.ok(!/, red for /.test(line), 'crimson and scarlet are one red')
  }
  // A country's own flag brings the symbols drawn in it.
  assert.ok(NR.flagSigns({ base: 'real:tr', overlays: [] }, ['#e30a17', '#ffffff']).symbols.some(s => s.kind === 'crescentstar'))
  // Colour names for real flag colours.
  const named = Object.fromEntries(['#C8102E', '#7A1F3D', '#F77F00', '#FCD116', '#007A3D', '#00A3E0', '#0B3D91', '#002868', '#5B2C83', '#8B5A2B', '#FFFFFF', '#000000'].map(c => [c, NR.colourWord(c)]))
  assert.deepEqual(Object.values(named), ['red', 'maroon', 'orange', 'gold', 'green', 'light blue', 'blue', 'blue', 'purple', 'brown', 'white', 'black'])
  assert.equal(NR.coloursLine({ colours: [], symbols: [] }, 1), '')
  // A meaning never repeats its colour ("white for the white cliffs").
  for (const [w, list] of Object.entries(NW.COLOUR_MEANINGS)) for (const m of list) assert.ok(!m.split(' ').includes(w) && !m.includes(`${w}en`), `${w} for ${m}`)
})

test('old share codes decode as they did, with no nation', () => {
  // Made the way links were made before nations: no "f" in the payload.
  const payload = { n: 'Fjordland', b: 'layout:nordic', p: { 0: { f: '#0b3d91' } }, o: [['star5', 250, 333, 120, 0, '#ffffff']], m: 'Ever onward' }
  const old = Buffer.from(JSON.stringify(payload)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const d = S.decodeDesign(old)
  assert.equal(d.name, 'Fjordland')
  assert.equal(d.motto, 'Ever onward')
  assert.ok(!('nation' in d), 'no nation on an old link')
  assert.equal(S.encodeDesign(d), old, 'and it encodes back to exactly the same link')
})

test('nation facts ride in a share link, without the roll bookkeeping', () => {
  const d = { ...S.newDesign('layout:nordic', 'Valoria'), motto: 'By the sea, for the sea',
    nation: { capital: 'Porto Valena', demonym: 'Valorian', anthem: 'Hymn of the Northern Shore', colours: 'Blue for the sea, gold for the sun.', auto: 'nmcdak', seed: 99 } }
  const back = S.decodeDesign(S.encodeDesign(d))
  assert.deepEqual(back.nation, { capital: 'Porto Valena', demonym: 'Valorian', anthem: 'Hymn of the Northern Shore', colours: 'Blue for the sea, gold for the sun.' })
  assert.equal(back.name, 'Valoria')
  // Only what's filled in, and nothing at all for an empty nation.
  const json = c => JSON.parse(Buffer.from(c.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString())
  assert.deepEqual(json(S.encodeDesign({ ...d, nation: { capital: ' Ostvik ', demonym: '', anthem: '  ' } })).f, { c: 'Ostvik' })
  assert.ok(!('f' in json(S.encodeDesign({ ...d, nation: { demonym: '', auto: 'd', seed: 3 } }))))
  assert.equal(S.decodeDesign(S.encodeDesign({ ...d, nation: {} })).nation, undefined)
  // Junk in a link is dropped; long text is cut to the box's size.
  const junk = Buffer.from(JSON.stringify({ b: 'stripes', p: {}, o: [], f: { c: 5, d: ['x'], a: 'A'.repeat(200), k: '' } })).toString('base64')
  assert.deepEqual(S.decodeDesign(junk).nation, { anthem: 'A'.repeat(60) })
  assert.equal(S.decodeDesign(Buffer.from(JSON.stringify({ b: 'stripes', p: {}, o: [], f: 'x' })).toString('base64')).nation, undefined)
})

test('a public profile never carries a nation (free text, like the name and motto)', async () => {
  const { encodeForProfile } = await import(path.join(ROOT, 'src/profile/designs.ts'))
  const PUB = await import(path.join(ROOT, 'src/profile/public.ts'))
  const design = { ...S.newDesign('stripes', 'Secret Land'), stripes: { dir: 'h', w: [1, 1] }, motto: 'Private motto',
    nation: { capital: 'Hiddenholm', demonym: 'Hiddener', anthem: 'Song of Secrets', colours: 'Red for privacy.', auto: 'c', seed: 1 }, edited: true }
  const pic = S.decodeDesign(encodeForProfile(design))
  assert.equal(pic.nation, undefined)
  assert.equal(pic.motto, undefined)
  const seen = []
  const snap = { globalio_flagstudio_v1: JSON.stringify({ current: null, saved: [design] }), globalio_profile: JSON.stringify({ picture: { kind: 'design', id: design.id }, designs: [design.id] }) }
  const row = PUB.publicRowOf(snap, d => { seen.push(d); return S.encodeDesign(d) })
  assert.ok(seen.length > 0 && seen.every(d => d.nation === undefined && d.name === '' && d.motto === undefined), 'stripped before encoding')
  assert.equal(S.decodeDesign(row.picture.design).nation, undefined)
  for (const secret of ['Hiddenholm', 'Hiddener', 'Song of Secrets', 'privacy']) {
    assert.ok(!JSON.stringify(row).includes(secret) && !row.designs.some(c => Buffer.from(c, 'base64').toString().includes(secret)), secret)
  }
})

test('rolled names, capitals and people never spell anything on the blocklist or a real country', () => {
  const real = new Set([...FLAGS.map(f => f.name), ...CAPITALS.map(c => c.capital), ...CAPITALS.map(c => c.country)].map(s => s.toLowerCase()))
  const words = new Set(NW.BLOCKED)
  const colours = [['#c8102e', '#ffffff'], ['#0b3d91', '#fcd116', '#000000'], ['#007a3d', '#ffffff', '#f77f00'], ['#5b2c83']]
  for (let seed = 0; seed < 5000; seed++) {
    const r = NR.rollNation(NR.flagSigns({ base: 'stripes', overlays: [] }, colours[seed % 4]), seed * 2654435761 >>> 0)
    for (const w of [r.name, r.capital, r.demonym, NR.nameCore(r.name)]) {
      const low = w.toLowerCase()
      assert.ok(!NW.BLOCKED.some(b => low.includes(b)), `${w} (seed ${seed})`)
      assert.ok(!real.has(low), `${w} is a real place`)
    }
    for (const text of [r.motto, r.anthem, r.colours]) assert.ok(!text.toLowerCase().split(/[^a-z]+/).some(t => words.has(t)), text)
    assert.ok(r.name.length <= 60 && r.capital.length <= 40 && r.demonym.length <= 40 && r.anthem.length <= 60 && r.motto.length <= 80, JSON.stringify(r))
    assert.match(r.name, /^[A-Z][A-Za-z -]+$/)
    assert.match(r.capital, /^[A-Z][A-Za-z ]+$/)
  }
  assert.ok(!NR.cleanWord('Ostmark') && !NR.cleanWord('France') && NR.cleanWord('Valoria'))
  // Real places the syllables can spell (nationWords.ts AVOID).
  for (const w of ['Naxos', 'Delos', 'Falmouth', 'Savona', 'Valetta', 'Halland', 'Zelenograd']) assert.ok(!NR.cleanWord(w), w)
})

test('a people for any name, rolled or typed', () => {
  const want = { Valoria: 'Valorian', Ostland: 'Ostlander', Brekheim: 'Brekheimer', 'Kalea Islands': 'Kalea Islander', 'Republic of Thalos': 'Thalian',
    'Grand Duchy of Lumenza': 'Lumenzan', Zanstan: 'Zanstani', Kord: 'Kordian', Belaro: 'Belarian', 'New Zork': 'New Zorkian', '  ': '' }
  for (const [name, people] of Object.entries(want)) assert.equal(NR.demonymOf(name), people, name)
  assert.equal(NR.nameCore('United Provinces of the Ostheim'), 'Ostheim')
  assert.equal(NR.nameCore('the Kalea Islands'), 'Kalea')
})

test('Roll fills in the blanks and its own words, and never a word you typed', () => {
  const base = { ...S.newDesign('layout:tricolour-h', 'New Chad'), edited: true }
  const one = NR.rollInto(base, gwg, 1)
  assert.notEqual(one.name, 'New Chad', 'a template name is the studio\'s, so it rolls')
  assert.ok(one.motto && one.nation.capital && one.nation.demonym && one.nation.anthem && one.nation.colours)
  assert.equal(one.nation.auto, 'nmcdak')
  assert.equal(one.nation.demonym, NR.demonymOf(one.name))
  // Rolling again rewrites everything Roll wrote.
  const two = NR.rollInto(one, gwg, 2)
  assert.equal(two.name, NR.rollNation(gwg, 2).name)
  assert.equal(two.nation.capital, NR.rollNation(gwg, 2).capital)
  // A typed name stays; the rolled people follow it as it's typed.
  const named = NR.typedWords(two, { name: 'Fernland' })
  assert.equal(named.nation.demonym, 'Fernlander')
  assert.ok(!named.nation.auto.includes('n'))
  const three = NR.rollInto(named, gwg, 3)
  assert.equal(three.name, 'Fernland')
  assert.equal(three.nation.demonym, 'Fernlander', 'people made from the typed name')
  // A typed capital stays too, and a cleared box rolls again.
  const typed = NR.rollInto(NR.typedFact(three, 'c', 'Lanterngate'), gwg, 4)
  assert.equal(typed.nation.capital, 'Lanterngate')
  assert.equal(NR.rollInto(NR.typedFact(typed, 'c', ''), gwg, 5).nation.capital, NR.rollNation(gwg, 5).capital)
  // A name you typed before ever rolling is yours, and so is a motto.
  const own = NR.rollInto({ ...base, name: 'Bobland', motto: 'Mine' }, gwg, 6)
  assert.equal(own.name, 'Bobland')
  assert.equal(own.motto, 'Mine')
  assert.equal(own.nation.demonym, 'Boblander')
  // Everything typed: nothing to roll.
  let all = own
  for (const f of ['c', 'd', 'a', 'k']) all = NR.typedFact(all, f, 'x')
  assert.ok(NR.rolledNothing(NR.rollInto(all, gwg, 8)))
  // A nation from a share link: its facts roll again, its name doesn't.
  const shared = S.decodeDesign(S.encodeDesign({ ...base, name: 'Their Land', nation: { capital: 'Theirton' } }))
  const mine = NR.rollInto(shared, gwg, 9)
  assert.equal(mine.name, 'Their Land')
  assert.notEqual(mine.nation.capital, 'Theirton')
})

test('a rolled colours line follows a repainted flag; a typed one stays', () => {
  const d = NR.rollInto({ ...S.newDesign('stripes', 'My flag'), stripes: { dir: 'h', w: [1, 1, 1] } }, gwg, 11)
  assert.equal(NR.followFlag(d, gwg), d, 'nothing changed: the same design')
  const red = NR.flagSigns({ base: 'stripes', overlays: [] }, ['#c8102e', '#ffffff'])
  const repainted = NR.followFlag(d, red)
  assert.match(repainted.nation.colours, /^Red for .+, white for [^,]+\.$/)
  assert.equal(repainted.nation.capital, d.nation.capital)
  const typed = NR.typedFact(d, 'k', 'Green for my garden.')
  assert.equal(NR.followFlag(typed, red), typed)
  // A shared nation has no roll behind it, so it stays as it came.
  const shared = S.decodeDesign(S.encodeDesign(d))
  assert.equal(NR.followFlag(shared, red), shared)
})

// ── Star patterns ──────────────────────────────────────────────────────────

const SP = await import(path.join(ROOT, 'src/utils/starPatterns.ts'))
const pathNumbers = d => d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number)

test('every star pattern draws exactly its count of stars, inside the symbol box, never touching', () => {
  for (const info of SP.PATTERNS) {
    for (let n = info.min; n <= info.max; n++) {
      for (const star of SP.STAR_KINDS) {
        for (const grid of info.kind === 'rows' ? [false, true] : [false]) {
          const s = SP.patternPath(info.kind, n, star, grid)
          const label = `${info.kind} ${n} ${star}${grid ? ' straight' : ''}`
          assert.equal((s.d.match(/M/g) ?? []).length, n, `${label}: one closed shape per star`)
          assert.equal(s.stars.length, n, label)
          const nums = pathNumbers(s.d)
          assert.ok(nums.every(v => v >= -1.0001 && v <= 1.0001), `${label}: within -1..1`)
          assert.ok(Math.max(...nums.map(Math.abs)) > 0.999, `${label}: reaches its box`)
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
            const a = s.stars[i], b = s.stars[j]
            assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, `${label}: stars ${i} and ${j} overlap`)
          }
        }
      }
    }
  }
})

test('a ring of stars is evenly spaced round its centre, the first at the top, every star upright', () => {
  for (const n of [3, 5, 10, 12, 24]) {
    const { stars } = SP.patternPath('ring', n, 'star5')
    const R = Math.hypot(stars[0].x, stars[0].y)
    for (const [i, s] of stars.entries()) {
      assert.ok(Math.abs(Math.hypot(s.x, s.y) - R) < 1e-9, `ring ${n}: star ${i} on the circle`)
      const want = -Math.PI / 2 + 2 * Math.PI * i / n
      assert.ok(Math.abs(Math.atan2(s.y, s.x) - Math.atan2(Math.sin(want), Math.cos(want))) < 1e-9, `ring ${n}: star ${i} at its hour`)
      assert.equal(s.rot, 0)
    }
    // Turned by one step, the ring lands on itself.
    const a = 2 * Math.PI / n
    for (const s of stars) {
      const x = s.x * Math.cos(a) - s.y * Math.sin(a), y = s.x * Math.sin(a) + s.y * Math.cos(a)
      assert.ok(stars.some(t => Math.hypot(t.x - x, t.y - y) < 1e-9), `ring ${n} is symmetric`)
    }
  }
  // The European flag's proportions: each star 1/6 of the ring's radius.
  const eu = SP.patternPath('ring', 12, 'star5').stars
  assert.ok(Math.abs(eu[0].r / Math.hypot(eu[0].x, eu[0].y) - 1 / 6) < 1e-6)
})

test('50 stars in rows are the US canton: 9 offset rows of 6 and 5', () => {
  const us = SP.rowsLayout(50)
  assert.deepEqual(us.rows, [6, 5, 6, 5, 6, 5, 6, 5, 6])
  assert.equal(us.style, 'offset')
  // Each short row sits between the stars of the long rows around it.
  const row = i => us.pts.filter(p => p[1] === i).map(p => p[0])
  const [long, short] = [row(0), row(1)]
  short.forEach((x, j) => assert.ok(Math.abs(x - (long[j] + long[j + 1]) / 2) < 1e-9))
  assert.match(SP.patternNote({ kind: 'rows', n: 50, star: 'star5' }), /US flag/)
  // Straight rows: the 48-star flag's 6 rows of 8.
  assert.deepEqual(SP.rowsLayout(48, false).rows, [8, 8, 8, 8, 8, 8])
  // Every count gets rows that add up, none of them empty, and never a lone star left at the bottom.
  for (let n = 2; n <= 60; n++) for (const offset of [true, false]) {
    const { rows, pts } = SP.rowsLayout(n, offset)
    assert.equal(rows.reduce((a, b) => a + b, 0), n)
    assert.equal(pts.length, n)
    assert.ok(rows.every(r => r > 0))
    // (A star under a pair, like 2 over 1, is a short row in its place, not one left over.)
    if (rows.length > 1) assert.ok(rows.at(-1) > 1 || rows.at(-2) === 2, `${n}: a lone star at the bottom`)
  }
})

test('the Southern Cross keeps its real proportions: Australia with five stars, New Zealand with four', () => {
  const au = SP.patternPath('cross', 5, 'star7').stars
  assert.deepEqual(au.map(s => s.star), ['star7', 'star7', 'star7', 'star7', 'star5'], 'Epsilon Crucis has five points')
  assert.ok(Math.abs(au[4].r / au[0].r - 210 / 360) < 1e-9, 'Epsilon is 1/12 of the hoist, the others 1/7')
  assert.ok(au[0].y > 0 && au[2].y < 0 && au[1].x < 0 && au[3].x > 0, 'Alpha at the foot, Gamma at the top, Beta left, Delta right')
  assert.ok(Math.abs(au[0].x) < 1e-9 && Math.abs(au[2].x) < 1e-9, 'Alpha and Gamma straight above each other')
  const nz = SP.patternPath('cross', 4, 'star5').stars
  assert.equal(nz.length, 4)
  assert.ok(nz[0].r > nz[1].r && nz[1].r > nz[3].r, 'four sizes, Alpha biggest, Delta smallest')
  assert.deepEqual(SP.patternPath('cross', 5, 'star6').stars.map(s => s.star), Array(5).fill('star6'))
})

test('a pattern uses the same stars as the single symbols', () => {
  for (const k of SP.STAR_KINDS) {
    const nums = pathNumbers(S.SYMBOLS.find(s => s.kind === k).d)
    // The second corner of a symbol star is its inner one.
    assert.ok(Math.abs(Math.hypot(nums[2], nums[3]) - SP.STAR_SHAPES[k].inner) < 1e-3, k)
    assert.equal(nums.length / 2, SP.STAR_SHAPES[k].points * 2, k)
  }
})

const ringOv = (extra = {}) => ({ id: 'p', kind: 'pattern', pattern: { kind: 'ring', n: 12, star: 'star5' }, x: 500, y: 333, size: 520, rot: 0, color: '#fcd116', ...extra })

test('a star pattern is drawn as one path, outlined, flipped and exported like a symbol', () => {
  const m = S.overlayMarkup(ringOv())
  assert.equal((m.match(/<path /g) ?? []).length, 1)
  assert.match(m, /fill="#fcd116"/)
  assert.match(m, /transform="scale\(260\.00\)"/)
  assert.equal((m.match(/M/g) ?? []).length, 12)
  const ol = S.overlayMarkup(ringOv({ outline: 10 }))
  assert.match(ol, /<clipPath id="olc-p">/)
  assert.match(ol, /fill="none" stroke="#fcd116"/)
  assert.doesNotMatch(ol, /<filter/, 'a clean stroke, not a traced outline')
  assert.match(S.overlayMarkup(ringOv({ fx: true })), /scale\(-1 1\)/)
  assert.equal(S.overlayMarkup(ringOv({ hidden: true })), '')
  const svg = S.drawnSvg({ ...S.newDesign('layout:plain', 'EU'), overlays: [ringOv()] })
  assert.ok(svg.includes(SP.patternPath('ring', 12, 'star5').d), 'in the downloaded SVG')
  // Its box hugs its stars.
  const { w, h } = S.overlaySize(ringOv())
  assert.ok(w <= 520 + 1e-6 && h <= 520 + 1e-6 && w > 480 && h > 480)
  const rows = S.overlaySize({ ...ringOv(), pattern: { kind: 'rows', n: 50, star: 'star5' } })
  assert.ok(Math.abs(rows.w - 520) < 1e-6 && rows.h < rows.w * 0.85, 'the US block is wider than tall')
  // A broken one still draws something sensible.
  assert.equal((S.overlayMarkup({ ...ringOv(), pattern: { kind: 'blob', n: 'x', star: 'moon' } }).match(/M/g) ?? []).length, 12)
})

test('a star pattern survives a share link, with its options', () => {
  const d = { ...S.newDesign('layout:canton', 'Stars'), overlays: [
    ringOv({ outline: 8, fy: true }),
    { id: 'r', kind: 'pattern', pattern: { kind: 'rows', n: 48, star: 'star6', grid: true }, x: 200, y: 150, size: 380, rot: 0, color: '#ffffff', hidden: true },
    { id: 'c', kind: 'pattern', pattern: { kind: 'cross', n: 4, star: 'star5' }, x: 750, y: 333, size: 500, rot: 10, color: '#c8102e', fx: true },
    { id: 's', kind: 'star5', x: 100, y: 100, size: 80, rot: 0, color: '#ffffff' },
  ] }
  const back = S.decodeDesign(S.encodeDesign(d))
  assert.deepEqual(back.overlays.map(o => [o.kind, o.pattern, o.x, o.y, o.size, o.rot, o.color, !!o.hidden, o.outline, !!o.fx, !!o.fy]), [
    ['pattern', { kind: 'ring', n: 12, star: 'star5' }, 500, 333, 520, 0, '#fcd116', false, 8, false, true],
    ['pattern', { kind: 'rows', n: 48, star: 'star6', grid: true }, 200, 150, 380, 0, '#ffffff', true, undefined, false, false],
    ['pattern', { kind: 'cross', n: 4, star: 'star5' }, 750, 333, 500, 10, '#c8102e', false, undefined, true, false],
    ['star5', undefined, 100, 100, 80, 0, '#ffffff', false, undefined, false, false],
  ])
  // Compact in the link: ["pattern", x, y, size, rot, colour, "ring.12.5"].
  const json = JSON.parse(Buffer.from(S.encodeDesign(d), 'base64url').toString())
  assert.deepEqual(json.o[0].slice(0, 7), ['pattern', 500, 333, 520, 0, '#fcd116', 'ring.12.5'])
  assert.equal(json.o[1][6], 'rows.48.6.g')
  assert.equal(SP.patternRef({ kind: 'line', n: 3, star: 'star7', grid: true }), 'line.3.7', 'straight only means something for rows')
})

// Made by the app before star patterns existed (a symbol with an outline and
// a flip, a hidden emblem, a coat of arms, a flipped laurel, a ratio and a motto).
const OLD_CODE = 'eyJuIjoiT2xkIGZsYWciLCJiIjoibGF5b3V0Om5vcmRpYyIsInAiOnsiMCI6eyJmIjoiIzAwNTVmZiJ9fSwibyI6W1sic3RhcjUiLDI1MCwyMDAsMTIwLDE1LCIjZmNkMTE2Iix7ImwiOjYsImZ4IjoxfV0sWyJlbWJsZW0iLDcwMCwzMzMsMzAwLDAsIiIsImFsIix7ImgiOjF9XSxbImFybXMiLDUwMCwzMzMsNDAwLDAsIiIsImZyIl0sWyJsYXVyZWwiLDUwMCwzMzMsNDIwLDAsIiNmZmZmZmYiLHsiZnkiOjF9XV0sInIiOjEuNiwibSI6IlN0aWxsIGhlcmUifQ'

test('share links made before star patterns open unchanged, and write back the same', () => {
  const d = S.decodeDesign(OLD_CODE)
  assert.equal(d.name, 'Old flag')
  assert.equal(d.motto, 'Still here')
  assert.equal(d.ratio, 1.6)
  assert.deepEqual(d.overlays.map(o => [o.kind, o.emblem ?? o.arms ?? null, o.x, o.y, o.size, o.rot, o.color, !!o.hidden, o.outline, !!o.fx, !!o.fy, 'pattern' in o]), [
    ['star5', null, 250, 200, 120, 15, '#fcd116', false, 6, true, false, false],
    ['emblem', 'al', 700, 333, 300, 0, '', true, undefined, false, false, false],
    ['arms', 'fr', 500, 333, 400, 0, '', false, undefined, false, false, false],
    ['laurel', null, 500, 333, 420, 0, '#ffffff', false, undefined, false, true, false],
  ])
  assert.equal(S.encodeDesign({ ...d, id: 'x' }), OLD_CODE)
})

test('a piece this version does not know, or a broken star pattern, is left out and the rest of the flag opens', () => {
  // An older app reads ["pattern", …] the way this one reads a newer kind: it skips it.
  const code = (o) => Buffer.from(JSON.stringify({ n: 'Mixed', b: 'layout:plain', p: {}, o })).toString('base64url')
  const star = ['star5', 100, 100, 80, 0, '#ffffff']
  for (const bad of [
    ['sparkle', 500, 333, 200, 0, '#ffffff', 'x.1'],
    ['pattern', 500, 333, 200, 0, '#ffffff'],
    ['pattern', 500, 333, 200, 0, '#ffffff', 'blob.3.5'],
    ['pattern', 500, 333, 200, 0, '#ffffff', 'ring.x.5'],
    ['pattern', 500, 333, 200, 0, '#ffffff', 'ring.12.9'],
    ['pattern', 500, 333, 200, 0, '', 'ring.12.5'],
    ['pattern', 500, 333, 200, 0, '#ffffff', { k: 'ring' }],
  ]) {
    const d = S.decodeDesign(code([bad, star]))
    assert.ok(d, `${JSON.stringify(bad)}: the flag still opens`)
    assert.deepEqual(d.overlays.map(o => o.kind), ['star5'], JSON.stringify(bad))
  }
  // A count out of range is brought back into it.
  const d = S.decodeDesign(code([['pattern', 500, 333, 200, 0, '#ffffff', 'ring.99.5'], ['pattern', 500, 333, 200, 0, '#ffffff', 'line.1.4']]))
  assert.deepEqual(d.overlays.map(o => o.pattern), [{ kind: 'ring', n: 24, star: 'star5' }, { kind: 'line', n: 2, star: 'star4' }])
})

test('Reroll on a star pattern picks another kind at a count that suits it, in the same star', () => {
  let seed = 7
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const seen = new Set()
  for (let i = 0; i < 60; i++) {
    const was = { kind: SP.PATTERNS[i % 5].kind, n: SP.PATTERNS[i % 5].n, star: 'star6' }
    const next = SP.rerollPattern(was, r)
    assert.notEqual(next.kind, was.kind)
    assert.equal(next.star, 'star6')
    assert.deepEqual(next, SP.cleanPattern(next), 'a valid pattern')
    seen.add(next.kind)
  }
  assert.equal(seen.size, 5, 'every kind comes up')
})

test('star patterns have names for Layers', () => {
  assert.equal(SP.patternName({ kind: 'ring', n: 12, star: 'star5' }), 'Ring of 12 stars')
  assert.equal(SP.patternName({ kind: 'rows', n: 50, star: 'star5' }), '50 stars in rows')
  assert.equal(SP.patternName({ kind: 'cross', n: 5, star: 'star7' }), 'Southern Cross')
  assert.equal(SP.patternNote({ kind: 'cross', n: 4, star: 'star5' }), "Four stars, as on New Zealand's flag.")
  assert.equal(SP.patternNote({ kind: 'rows', n: 13, star: 'star5' }), '5 rows: 3 of 3 and 2 of 2.')
})

test('Roll a nation: a star pattern counts as its stars in the colours line', async () => {
  const N = await import(path.join(ROOT, 'src/utils/nationRoll.ts'))
  const d = { base: 'layout:plain', overlays: [{ id: 'p', kind: 'pattern', pattern: { kind: 'ring', n: 12, star: 'star5' }, x: 500, y: 333, size: 400, rot: 0, color: '#ffcc00' }] }
  const signs = N.flagSigns(d, ['#003399', '#ffcc00'])
  assert.deepEqual(signs.symbols, [{ kind: 'star', n: 12, colour: '#ffcc00' }])
  assert.match(N.coloursLine(signs, 3), /twelve|stars/)
})

test('Ideas: a real star pattern survives every riff (moved, mirrored or recoloured, never swapped)', () => {
  const d = S.newDesign('layout:plain', 'Stars')
  d.overlays = [{ id: 'p1', kind: 'pattern', pattern: { kind: 'ring', n: 12, star: 'star5' }, x: 500, y: 333, size: 400, rot: 0, color: '#ffcc00' }]
  const back = S.decodeDesign(S.encodeDesign(d))
  assert.equal(back.overlays[0].kind, 'pattern')
  let seed = 11
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < 20; i++) {
    for (const v of V.variations(back, 8, rand)) {
      for (const o of v.design.overlays) {
        if (o.id === 'p1') { assert.equal(o.kind, 'pattern'); assert.equal(o.pattern.n, 12) }
      }
      const again = S.decodeDesign(S.encodeDesign(v.design))
      assert.equal(again.overlays.filter(o => o.kind === 'pattern').length, v.design.overlays.filter(o => o.kind === 'pattern').length)
    }
  }
})

// ── Save, and My flags ─────────────────────────────────────────────────────
// My flags holds only flags saved with Save; the working draft is kept apart.

const savedDesign = (name = 'Fjordland') => ({ ...S.newDesign('layout:nordic', name), parts: { 0: { f: '#0b3d91' } }, edited: true, updated: 1000 })

test('Save: a flag is "new" until it is saved, "saved" as it is, and "changed" after an edit', () => {
  const d = savedDesign()
  assert.equal(S.saveStateOf(d, []), 'new')
  const saved = S.saveDesign([], d, 2000)
  assert.equal(saved.length, 1)
  assert.equal(saved[0].updated, 2000, 'saved now')
  assert.equal(S.saveStateOf(d, saved), 'saved', 'when it was changed or saved never counts')
  const edited = { ...d, parts: { 0: { f: '#c8102e' } }, updated: 3000 }
  assert.equal(S.saveStateOf(edited, saved), 'changed')
  assert.equal(S.saveStateOf({ ...d, name: 'Other name' }, saved), 'changed', 'a new name is a change')
  assert.equal(S.saveStateOf({ ...d, motto: 'Onward' }, saved), 'changed', 'so is a motto')
  // Undo back to what was saved: saved again.
  assert.equal(S.saveStateOf({ ...edited, parts: { 0: { f: '#0b3d91' } } }, saved), 'saved')
  // Save changes replaces the saved copy and puts it first.
  const other = { ...savedDesign('Other'), id: 'other' }
  const two = S.saveDesign([...saved, other], edited, 4000)
  assert.deepEqual(two.map(x => x.id), [d.id, 'other'])
  assert.equal(two[0].parts[0].f, '#c8102e')
  assert.equal(S.saveStateOf(edited, two), 'saved')
})

test('Save: leaving asks only when there is work that is not in My flags', () => {
  const template = S.newDesign('real:al', 'New Albania') // untouched: never edited
  assert.equal(S.hasUnsavedWork(template, []), false, 'an untouched template')
  assert.equal(S.hasUnsavedWork(S.randomDesign([], () => 0.3), []), false, 'a random flag')
  assert.equal(S.hasUnsavedWork({ ...template, parts: { 0: { f: '#fcd116' } }, edited: true }, []), true, 'changed and never saved')
  const d = savedDesign()
  const saved = S.saveDesign([], d)
  assert.equal(S.hasUnsavedWork(d, saved), false, 'saved as it is')
  assert.equal(S.hasUnsavedWork({ ...d, ratio: 2 }, saved), true, 'changed since it was saved')
})

test('Opening another flag never asks; leaving asks about every flag whose changes Undo still holds', () => {
  // An edited flag, then a template over it, then Random over that: each a step in Undo's history.
  const mine = { ...savedDesign('Mine'), id: 'mine' }                 // edited, never saved
  const edited = { ...mine, parts: { 0: { f: '#c8102e' } } }           // a later step of it
  const tpl = S.newDesign('real:se', 'New Sweden')                     // untouched template
  const rnd = S.randomDesign([], () => 0.4)                            // untouched random flag
  // Only the flag being edited, and it has nothing unsaved: an untouched template asks nothing.
  assert.deepEqual(S.unsavedFlags(tpl, [], []), [])
  // The edited flag is in Undo's history under the template and the random flag: leaving asks about it, as last left.
  const lost = S.unsavedFlags(rnd, [mine, edited, tpl], [])
  assert.deepEqual(lost.map(d => d.id), ['mine'])
  assert.equal(lost[0].parts[0].f, '#c8102e', 'its last state, not an earlier one')
  // The flag being edited comes first, then the most recently left.
  const other = { ...savedDesign('Other'), id: 'other' }
  const now = { ...tpl, edited: true, parts: { 1: { f: '#000000' } } }
  assert.deepEqual(S.unsavedFlags(now, [mine, other, tpl], []).map(d => d.id), [now.id, 'other', 'mine'])
  // A flag saved as it was left asks nothing; saved, then changed again, it does.
  const saved = S.saveDesign([], edited)
  assert.deepEqual(S.unsavedFlags(rnd, [mine, edited, tpl], saved), [])
  assert.deepEqual(S.unsavedFlags(rnd, [edited, { ...edited, ratio: 2 }, tpl], saved).map(d => d.id), ['mine'])
  // Undo back to the saved flag: it reads as saved, and the template it came back from asks nothing.
  assert.equal(S.saveStateOf(edited, saved), 'saved')
  assert.deepEqual(S.unsavedFlags(edited, [tpl], saved), [])
  // Save and leave saves them all, the first one newest; My flags must have room for the new ones.
  const both = S.saveDesigns([], [now, other], 7000)
  assert.deepEqual(both.map(d => d.id), [now.id, 'other'])
  assert.ok(both.every(d => S.saveStateOf(d, both) === 'saved'))
  const full = Array.from({ length: S.MAX_SAVED }, (_, i) => ({ ...savedDesign(`F${i}`), id: `f${i}` }))
  assert.equal(S.saveDesigns(full, [now]), null)
  assert.equal(S.saveDesigns(full, [{ ...full[3], name: 'Renamed' }])?.[0].name, 'Renamed', 'one already saved always fits')
})

test('Save as a new flag: a copy with its own id and name, beside the original, which stays as it was saved', () => {
  const d = savedDesign('New Albania')
  const saved = S.saveDesign([], d)
  const changed = { ...d, parts: { 0: { f: '#c8102e' } } }
  const out = S.saveAsNew(saved, changed, 5000)
  assert.equal(out.saved.length, 2)
  assert.notEqual(out.design.id, d.id)
  assert.equal(out.design.name, 'New Albania 2')
  assert.equal(out.saved[0].id, out.design.id, 'newest first')
  assert.equal(out.saved.find(x => x.id === d.id).parts[0].f, '#0b3d91', 'the original keeps its saved colours')
  assert.equal(S.saveStateOf(out.design, out.saved), 'saved')
  assert.equal(S.freshName('New Albania 2', out.saved), 'New Albania 3')
  assert.equal(S.freshName('Area 51', [{ ...d, name: 'Area 51' }]), 'Area 51 2', 'a number of its own stays')
  assert.equal(S.freshName('Unique', out.saved), 'Unique')
})

test('Save: My flags has room for 60, and a flag already in it can always be saved again', () => {
  const full = Array.from({ length: S.MAX_SAVED }, (_, i) => ({ ...savedDesign(`F${i}`), id: `f${i}` }))
  assert.equal(S.roomToSave(savedDesign(), full), false)
  assert.equal(S.roomToSave(full[10], full), true)
  assert.equal(S.roomToSave(savedDesign(), full.slice(1)), true)
})

test('Save: flags saved before Save existed stay in My flags, and the draft that was open reads as saved', () => {
  const store = new Map()
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
  try {
    // The old studio put every edited flag in `saved`, the open one first.
    const open = { ...savedDesign('Open one'), id: 'open', updated: 3000 }
    const older = { ...savedDesign('Older'), id: 'older', updated: 2000 }
    store.set('globalio_flagstudio_v1', JSON.stringify({ current: open, saved: [open, older] }))
    const s = S.loadStore()
    assert.deepEqual(s.saved.map(d => d.id), ['open', 'older'], 'everything that was saved stays saved')
    assert.equal(S.saveStateOf(s.current, s.saved), 'saved', 'no "unsaved changes" for a flag nobody touched')
    assert.equal(S.hasUnsavedWork(s.current, s.saved), false)
    // The draft is kept on its own; My flags only changes with Save.
    const draft = { ...s.current, parts: { 0: { f: '#007a3d' } } }
    assert.ok(S.saveStore({ current: draft, saved: s.saved }))
    const again = S.loadStore()
    assert.equal(again.current.parts[0].f, '#007a3d')
    assert.equal(again.saved[0].parts[0].f, '#0b3d91', 'the saved copy is the one saved')
    assert.equal(S.saveStateOf(again.current, again.saved), 'changed')
  } finally { delete globalThis.localStorage }
})

test('Save: the account merge keeps every saved flag and this device\'s draft (mergeProgress flagStudio rule)', async () => {
  const M = await import(path.join(ROOT, 'src/utils/mergeProgress.ts'))
  const a = { ...savedDesign('A'), id: 'a', updated: 10 }, b = { ...savedDesign('B'), id: 'b', updated: 20 }
  const draftHere = { ...savedDesign('Draft here'), id: 'draft', edited: true }
  const local = { globalio_flagstudio_v1: JSON.stringify({ current: draftHere, saved: [a] }) }
  const incoming = { globalio_flagstudio_v1: JSON.stringify({ current: { ...savedDesign('Draft there'), id: 'there' }, saved: [b, { ...a, updated: 5 }] }) }
  const out = JSON.parse(M.mergeSnapshots(local, incoming).globalio_flagstudio_v1)
  assert.deepEqual(out.saved.map(d => d.id), ['b', 'a'])
  assert.equal(out.saved[1].updated, 10, 'the newer save of a flag wins')
  assert.equal(out.current.id, 'draft', 'the draft open here stays here, and never joins My flags')
})

// ── Pieces: part of a real flag lifted out (Albania's eagle) ───────────────

// Albania as laid out (src/utils/flagStudio.ts → liftParts): the red field,
// and the eagle's two halves, which touch in the middle.
const ALBANIA = [
  { i: 0, x: 0, y: 0, w: 1000, h: 714, detail: 0, rect: true },
  { i: 1, x: 296, y: 139, w: 207, h: 436, detail: 6000 },
  { i: 2, x: 497, y: 139, w: 207, h: 436, detail: 6000 },
]

test('Pieces: the eagle\'s two halves are one group, the field none', () => {
  const groups = S.liftGroups(ALBANIA, 1000, 714)
  assert.equal(groups.length, 1)
  assert.deepEqual(groups[0].ids, [1, 2])
  assert.equal(groups[0].emblem, true)
  assert.deepEqual(groups[0].box.map(Math.round), [296, 139, 408, 436])
  assert.equal(S.pieceThing({ from: 'real:al', ids: [1, 2], e: 1 }), 'eagle')
  assert.equal(S.pieceThing({ from: 'real:es', ids: [2, 3], e: 1 }), 'coat of arms')
  assert.equal(S.pieceThing({ from: 'real:zz', ids: [2, 3], e: 1 }), 'emblem')
  assert.equal(S.pieceThing({ from: 'real:tr', ids: [1] }), 'shape')
})

test('Pieces: stripes, crosses and big plain rectangles are the field; thin lines count; far-apart shapes are apart', () => {
  const parts = [
    { i: 0, x: 0, y: 0, w: 1000, h: 333, detail: 20, rect: true },         // a stripe
    { i: 1, x: 0, y: 0, w: 450, h: 300, detail: 0, rect: true },           // a quarter (the Dominican Republic's)
    { i: 2, x: 450, y: 0, w: 100, h: 667, detail: 30 },                    // the cross's upright
    { i: 3, x: 470, y: 300, w: 60, h: 60, detail: 900 },                    // the crest
    { i: 4, x: 500, y: 362, w: 0, h: 20, detail: 10 },                      // a line in it, no width
    { i: 5, x: 900, y: 600, w: 30, h: 30, detail: 200 },                    // a star far away
    { i: 6, x: 300, y: 300, w: 0, h: 0, detail: 10 },                       // nothing to see
  ]
  const groups = S.liftGroups(parts, 1000, 667)
  assert.deepEqual(groups.map(g => g.ids), [[3, 4], [5]])
  assert.equal(groups[0].emblem, true)
  assert.equal(groups[1].emblem, false)
  assert.deepEqual(S.liftGroups([], 1000, 667), [])
})

test('Pieces: lifting the eagle out keeps it where it was, as big, in its colours, as one layer under the rest', () => {
  // Sean's flag: the field yellow, one half of the eagle red, a star on top.
  const star = { id: 'st', kind: 'star5', x: 100, y: 100, size: 80, rot: 0, color: '#ffffff' }
  const d = { ...S.newDesign('real:al', 'New Albania'), parts: { 0: { f: '#fcd116' }, 2: { f: '#c8102e' } }, overlays: [star], edited: true }
  const [g] = S.liftGroups(ALBANIA, 1000, 714)
  const out = S.liftPieces(d, g, 714, 3, 'eagle')
  assert.deepEqual(out.parts, { 0: { f: '#fcd116' }, 1: { x: 1 }, 2: { x: 1 } }, 'the field stays; the halves are out of the flag')
  assert.deepEqual(out.overlays.map(o => o.id), ['eagle', 'st'], 'under every symbol, as it was')
  const o = out.overlays[0]
  assert.equal(o.kind, 'piece')
  assert.deepEqual(o.piece, { from: 'real:al', ids: [1, 2], n: 3, fh: 714, c: [500, 357], s: 436, w: 408, h: 436, e: 1, cols: { 2: { f: '#c8102e' } } })
  // Drawn as it was: the overlay sits at its box's centre at its own size, so
  // its move and the piece's own placement cancel out exactly.
  assert.equal(o.x, o.piece.c[0]); assert.equal(o.y, o.piece.c[1]); assert.equal(o.size, o.piece.s); assert.equal(o.rot, 0)
  assert.equal(S.overlayTransform(o, false), 'translate(500.0 357.0) rotate(0)')
  assert.deepEqual(S.overlaySize(o), { w: 408, h: 436 })
  assert.deepEqual(S.overlaySize({ ...o, size: 218 }), { w: 204, h: 218 }, 'resized, it keeps its shape')
  // The original design is untouched; putting it back gives the flag back as it was.
  assert.deepEqual(d.parts, { 0: { f: '#fcd116' }, 2: { f: '#c8102e' } })
  const back = S.putBackPiece({ ...out, overlays: out.overlays.map(x => (x.id === 'eagle' ? { ...x, x: 700 } : x)) }, 'eagle')
  assert.deepEqual(back.parts, d.parts)
  assert.deepEqual(back.overlays, [star])
  assert.equal(S.canPutBack(out, o), true)
  assert.equal(S.canPutBack({ ...out, base: 'real:rs' }, o), false, 'only into the flag it came from')
  // Recolouring one half, then giving it back its own colour.
  const red = S.pieceSetColour(o, 1, 'f', '#FFFFFF')
  assert.deepEqual(red.piece.cols, { 1: { f: '#ffffff' }, 2: { f: '#c8102e' } })
  assert.equal(S.pieceSetColour(red, 1, 'f', null).piece.cols[1], undefined)
  assert.equal(S.pieceSetColour(o, 7, 'f', '#ffffff'), o, 'a shape that isn\'t in it')
  // Layouts have symbols already: nothing to lift.
  const lay = S.newDesign('layout:plain', 'X')
  assert.equal(S.liftPieces(lay, g, 667, 3), lay)
  assert.equal(S.canLift('layout:plain'), false); assert.equal(S.canLift('stripes'), false); assert.equal(S.canLift('flag:mx'), true)
})

test('Pieces ride in share links, Ecuador\'s 1,260 shapes too, in a short code the profile and Explore take', () => {
  const ids = [...Array.from({ length: 1260 }, (_, i) => i + 3)].filter(i => i !== 700)
  const d = { ...S.newDesign('real:ec', 'New Ecuador'), parts: { 0: { f: '#ffffff' } }, edited: true }
  const out = S.liftPieces(d, { ids, box: [361, 167, 278, 333], emblem: true }, 667, 1266, 'arms')
  const moved = { ...out, overlays: out.overlays.map(o => ({ ...o, x: 620, y: 300, size: 200, rot: 15, fx: true, outline: 3 })) }
  const code = S.encodeDesign(moved)
  assert.ok(code.length < 500, `link is ${code.length} characters`)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.p.x, [[3, 699], [701, 1262]], 'the lifted parts as one short list')
  assert.equal(json.p[0].f, '#ffffff')
  assert.ok(!/"[^"]{65,}"/.test(JSON.stringify(json)), 'no long strings (Explore refuses them)')
  const back = S.decodeDesign(code)
  assert.deepEqual(back.parts, moved.parts)
  const o = back.overlays[0]
  assert.equal(o.kind, 'piece')
  assert.deepEqual(o.piece, moved.overlays[0].piece)
  assert.deepEqual([o.x, o.y, o.size, o.rot, o.fx, o.outline, o.color], [620, 300, 200, 15, true, 3, ''])
  assert.equal(S.encodeDesign(back), code, 'and the same link again')
})

test('Pieces: links from before still open unchanged, and a broken piece is left out', () => {
  // A link made before pieces: a recoloured real flag with a star and a hidden part.
  const old = link({ n: 'Old Albania', b: 'real:al', p: { 0: { f: '#fcd116' }, 1: { h: 1 } }, o: [['star5', 200, 150, 120, 0, '#ffffff']] })
  const d = S.decodeDesign(old)
  assert.deepEqual(d.parts, { 0: { f: '#fcd116' }, 1: { h: 1 } })
  assert.deepEqual(d.overlays.map(o => [o.kind, o.x, o.y, o.size, o.color]), [['star5', 200, 150, 120, '#ffffff']])
  assert.equal(S.saveStateOf(d, []), 'new')
  // Pieces that don't check out are dropped; the rest of the flag still opens.
  const k = [[1, 2], 3, 714, 500, 357, 436, 408, 436, 1]
  const good = ['piece', 500, 357, 436, 0, '', 'real:al', { k }]
  for (const bad of [
    ['piece', 500, 357, 436, 0, '', 'layout:plain', { k }],              // a layout has no pieces
    ['piece', 500, 357, 436, 0, '', 'real:al'],                          // no shapes
    ['piece', 500, 357, 436, 0, '', 'real:al', { k: [[1, 5], 3, 714, 500, 357, 436, 408, 436] }], // parts the file hasn't got
    ['piece', 500, 357, 436, 0, '', 'real:al', { k: [[1, 2], 3, 0, 500, 357, 436, 408, 436] }],   // no height
    ['piece', 500, 357, 436, 0, 'red', 'real:al', { k }],                // not a colour
  ]) {
    const out = S.decodeDesign(link({ n: 'X', b: 'real:al', p: { x: [1, 2] }, o: [bad, good] }))
    assert.equal(out.overlays.length, 1, JSON.stringify(bad))
    assert.deepEqual(out.parts, { 1: { x: 1 }, 2: { x: 1 } })
  }
  // A piece's colours keep to its own shapes, as "#rrggbb".
  const c = S.decodeDesign(link({ n: 'X', b: 'real:al', p: {}, o: [['piece', 500, 357, 436, 0, '', 'real:al', { k, q: { 2: { f: '#c8102e' }, 9: { f: '#ffffff' }, 1: { f: 'red' } } }]] }))
  assert.deepEqual(c.overlays[0].piece.cols, { 2: { f: '#c8102e' } })
})

test('Pieces: packed part numbers round-trip, and malformed ones are refused', () => {
  assert.deepEqual(S.packIds([5, 1, 2, 3, 9, 10, 3]), [[1, 3], 5, 9, 10])
  assert.deepEqual(S.unpackIds([[1, 3], 5, 9, 10], 20), [1, 2, 3, 5, 9, 10])
  for (const bad of [null, [], ['1'], [[3, 1]], [[1, 2, 3]], [-1], [1.5], [25]]) assert.equal(S.unpackIds(bad, 20), null, JSON.stringify(bad))
  assert.equal(S.unpackIds([[0, 100000]], 200000, 6000), null, 'too many')
})

test('Pieces: the Ideas wall never swaps a lifted-out emblem for a symbol, and a layout riff keeps it drawing from its own flag', () => {
  const d = { ...S.newDesign('real:al', 'New Albania'), edited: true }
  const out = S.liftPieces(d, { ids: [1, 2], box: [296, 139, 408, 436], emblem: true }, 714, 3, 'eagle')
  let seed = 5
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let i = 0; i < 20; i++) {
    for (const v of V.variations(out, 8, rand)) {
      const p = v.design.overlays.find(o => o.id === 'eagle')
      if (p) { assert.equal(p.kind, 'piece'); assert.equal(p.piece.from, 'real:al') }
    }
  }
})

test('Pieces: a lifted shape the flag still draws copies of keeps its colour there too (China\'s small stars copy its big one)', () => {
  // Part 1 is the big star; the flag's four small stars are <use> copies of it,
  // so liftParts lists it as shared. Part 6 is drawn only from <defs>.
  const d = { ...S.newDesign('real:cn', 'New China'), parts: { 0: { f: '#0b3d91' }, 1: { f: '#ffffff' }, 6: { f: '#c8102e' } }, edited: true }
  const out = S.liftPieces(d, { ids: [1], box: [72, 67, 190, 181] }, 667, 8, 'star', [1, 6])
  assert.deepEqual(out.parts, { 0: { f: '#0b3d91' }, 1: { f: '#ffffff', x: 1 }, 6: { f: '#c8102e' } }, 'the copies on the flag stay white')
  assert.deepEqual(out.overlays[0].piece.cols, { 1: { f: '#ffffff' }, 6: { f: '#c8102e' } }, 'and the piece knows the colours of what it copies')
  const back = S.decodeDesign(S.encodeDesign(out))
  assert.deepEqual(back.parts, out.parts)
  assert.deepEqual(back.overlays[0].piece.cols, out.overlays[0].piece.cols)
  assert.deepEqual(S.putBackPiece(out, 'star').parts, d.parts, 'and goes back as it was')
})

// ── Stretch ────────────────────────────────────────────────────────────────
// Any layer made wider or taller than its artwork, in its own frame.

const sq = (o = {}) => ({ id: 'q', kind: 'square', x: 500, y: 300, size: 200, rot: 0, color: '#ffffff', ...o })

test('stretch: in the layer\'s own frame, after its turn and flip, drawn the same everywhere', () => {
  assert.equal(S.overlayTransform(sq(), false), 'translate(500.0 300.0) rotate(0)', 'as drawn, as before')
  assert.equal(S.overlayTransform(sq({ sw: 2.5, sh: 0.5 }), false), 'translate(500.0 300.0) rotate(0) scale(2.5 0.5)')
  assert.equal(S.overlayTransform(sq({ rot: 30, fx: true, sw: 2 }), false), 'translate(500.0 300.0) rotate(30) scale(-1 1) scale(2 1)', 'turned, then flipped, then stretched')
  // Exports (composeFull → overlayMarkup) and node-drawn flags carry it.
  assert.match(S.overlayMarkup(sq({ sw: 3 })), /transform="translate\(500\.0 300\.0\) rotate\(0\) scale\(3 1\)"/)
  assert.match(S.drawnSvg({ ...S.newDesign('layout:plain', 'X'), overlays: [sq({ sh: 0.4 })] }), /scale\(1 0\.4\)/)
  // Its box as drawn.
  assert.deepEqual(S.overlayExtent(sq({ sw: 2, sh: 0.5 })), { w: 400, h: 100 })
  assert.deepEqual(S.overlayExtent({ id: 'i', kind: 'image', src: '', ratio: 2, x: 0, y: 0, size: 300, rot: 0, color: '', sh: 3 }), { w: 300, h: 450 })
  // 1 leaves no field behind; factors stay within the limits, two decimals.
  assert.deepEqual(S.withStretch(sq({ sw: 2 }), 1, 1), sq())
  assert.deepEqual(S.withStretch(sq(), 9, 0.01), sq({ sw: S.STRETCH_MAX, sh: S.STRETCH_MIN }))
  assert.equal(S.withStretch(sq(), 1.23456, 1).sw, 1.23)
  // Copies keep it: a mirror, a refit to a new shape, a flip.
  assert.equal(S.mirrorOverlay(sq({ sw: 2 })).sw, 2)
  assert.equal(S.refitOverlays([sq({ sh: 3 })], 600, 500)[0].sh, 3)
  assert.equal(S.flipOverlay(sq({ sw: 2 }), 'x').sw, 2)
})

test('stretch: the box and hit test follow the stretch under a turn', () => {
  const b = { x: -100, y: -100, w: 200, h: 200 }
  const o = sq({ sw: 2, sh: 0.5 })
  assert.deepEqual(S.stretchedBox(o, b), { x: -200, y: -50, w: 400, h: 100 })
  // A lopsided box (a triangle's) stretches about the layer's centre, and mirrors with a flip.
  assert.deepEqual(S.stretchedBox(sq({ sh: 2, fy: true }), { x: -86.6, y: -100, w: 173.2, h: 150 }), { x: -86.6, y: -100, w: 173.2, h: 300 })
  assert.ok(S.inOverlayBox(o, b, 680, 300), 'far along its stretched width')
  assert.ok(!S.inOverlayBox(o, b, 500, 370), 'outside its squashed height')
  // Turned a quarter: the long side runs down the flag.
  const up = { ...o, rot: 90 }
  assert.ok(S.inOverlayBox(up, b, 500, 480))
  assert.ok(!S.inOverlayBox(up, b, 580, 300))
  const p = S.toOverlayFrame(up, 500, 400)
  assert.ok(Math.abs(p.x - 100) < 1e-9 && Math.abs(p.y) < 1e-9, 'down the flag is along its width')
  // At 45°, a corner of the stretched box.
  const tilt = { ...o, rot: 45 }, c = 199 / Math.SQRT2
  assert.ok(S.inOverlayBox(tilt, b, 500 + c, 300 + c))
  assert.ok(!S.inOverlayBox(tilt, b, 500 + c, 300 - c))
})

test('stretch: a side handle follows the finger, snaps to its own shape and to the flag\'s width', () => {
  // The right side was 100 from the centre: the finger drags it to 200.
  assert.equal(S.stretchFromDrag(1, 100, 100, 200), 2)
  // Grabbed a little inside the edge (a small layer's handle sits on a bigger box): the side moves as far as the finger.
  assert.equal(S.stretchFromDrag(1, 20, 28, 48), 2)
  // The left side, dragged out to the left.
  assert.equal(S.stretchFromDrag(1, -100, -100, -150), 1.5)
  assert.equal(S.stretchFromDrag(2, 200, 200, 103), 1, 'snaps back to its own shape')
  assert.equal(S.stretchFromDrag(1, 100, 100, -50), S.STRETCH_MIN, 'dragged past the centre')
  assert.equal(S.stretchFromDrag(1, 100, 100, 900), S.STRETCH_MAX)
  assert.equal(S.stretchFromDrag(1, 100, 100, 495, { natural: 200, full: 1000 }), 5, 'snaps to the flag\'s full width')
  assert.equal(S.stretchFromDrag(1, 100, 100, 400, { natural: 200, full: 1000 }), 4)
})

test('stretch: a preset shape fits a box, keeping the size when it can', () => {
  assert.deepEqual(S.fitStretch(200, 1, 1, 1000, 200), { size: 200, sw: 5, sh: 1 }, 'a square into a bar across the flag')
  const thin = S.fitStretch(100, 1, 1, 1000, 100)
  assert.deepEqual(thin, { size: 316, sw: 3.16, sh: 0.32 }, 'too far for the limits at its size: the size changes too')
  const fill = S.fitStretch(400, 1, 0.24, 1000, 667) // a stripe filling the flag
  assert.ok(Math.abs(fill.size * fill.sw * 1 - 1000) < 15 && Math.abs(fill.size * fill.sh * 0.24 - 667) < 15, JSON.stringify(fill))
  assert.ok([fill.sw, fill.sh].every(v => v >= S.STRETCH_MIN && v <= S.STRETCH_MAX))
})

test('stretch: an outline stays as thick across as down', () => {
  const o = sq({ outline: 10 })
  // As drawn: 0.4 in unit space at scale 100 → 40 flag units, as before.
  assert.match(S.overlayMarkup(o), /stroke-width="0.4"[^>]*transform="scale\(100\.00\)"/)
  // Stretched: the path itself takes the stretch and a group undoes the layer's, so the stroke is 40 both ways.
  const m = S.overlayMarkup({ ...o, sw: 2.5, sh: 0.5 })
  assert.match(m, /rotate\(0\) scale\(2\.5 0\.5\)"><g transform="scale\(0\.4 2\)"><clipPath id="olc-q"><path d="M-250 -50H250V50H-250Z"\/><\/clipPath>/)
  assert.match(m, /<path d="M-250 -50H250V50H-250Z" fill="none" stroke="#ffffff" stroke-width="40" [^>]*clip-path="url\(#olc-q\)"\/><\/g>/)
  assert.equal(2 * S.outlineWidth(o), 40)
  // A ring's circles become ellipses, its hole kept.
  const ring = S.overlayMarkup({ ...o, kind: 'ring', sw: 2 })
  assert.match(ring, /M-200 0A200 100 0 1 0 200 0A200 100 0 1 0 -200 0Z/)
  assert.match(ring, /clip-rule="evenodd"/)
  // A star pattern too.
  const pat = { id: 'p', kind: 'pattern', pattern: { kind: 'ring', n: 12, star: 'star5' }, x: 500, y: 300, size: 400, rot: 0, color: '#fcd116', outline: 6 }
  const flat = S.overlayMarkup(pat), wide = S.overlayMarkup({ ...pat, sh: 1.5 })
  const unit = +flat.match(/stroke-width="([\d.]+)"[^>]*transform="scale\(200\.00\)"/)[1]
  const drawn = +wide.match(/stroke-width="([\d.]+)"/)[1]
  assert.ok(Math.abs(unit * 200 - drawn) < 0.01, `${unit * 200} vs ${drawn}`)
  assert.match(wide, /<g transform="scale\(1 0\.6667\)">/)
  // Traced outlines (artwork, the laurel) trace in the unstretched frame: the stretch is undone outside the filter and redone inside.
  const laurel = S.overlayMarkup({ ...o, id: 'l', kind: 'laurel', sw: 2 })
  assert.match(laurel, /scale\(2 1\)"><g transform="scale\(0\.5 1\)"><filter id="ol-l" filterUnits="userSpaceOnUse" x="-[\d.]+" y="-[\d.]+" width="([\d.]+)" height="([\d.]+)"/)
  const [, fw, fh] = laurel.match(/<filter id="ol-l"[^>]* width="([\d.]+)" height="([\d.]+)"/)
  assert.ok(+fw > +fh * 1.8, 'its filter region covers the stretched width')
  assert.match(laurel, /<g filter="url\(#ol-l\)"><g transform="scale\(2 1\)"><path/)
  // Filled, nothing changes inside: the transform does it all.
  assert.equal(S.overlayBody(sq({ sw: 3 })), S.overlayBody(sq()))
})

test('stretch: path data scales command by command, arcs and all', () => {
  assert.equal(S.scalePath('M-1 -1H1V1H-1Z', 100, 50), 'M-100 -50H100V50H-100Z')
  assert.equal(S.scalePath('m0 0l1 2h3v-1c1 1 2 2 3 3s1 1 2 2q1 1 2 2t3 3z', 2, 10), 'm0 0l2 20h6v-10c2 10 4 20 6 30s2 10 4 20q2 10 4 20t6 30z')
  assert.equal(S.scalePath('M0 0 1 1 2 0', 2, 3), 'M0 0 2 3 4 0', 'implicit line-tos')
  assert.equal(S.scalePath('M0 0A1 1 0 0110 0', 2, 2), 'M0 0A2 2 0 0 1 20 0', 'packed arc flags')
  assert.equal(S.scalePath('M1e1 .5', 2, 2), 'M20 1')
  assert.equal(S.scalePath('M0 0 Q', 1, 1), '', 'malformed: nothing')
  // A turned ellipse, stretched: every point of the old one lands on the new one.
  const [rx, ry, phi, sx, sy] = [3, 1, 30, 2, 0.5]
  const out = S.scalePath(`M0 0A${rx} ${ry} ${phi} 0 1 1 1`, sx, sy)
  const [, a, b, t] = out.match(/A([\d.]+) ([\d.]+) (-?[\d.]+)/).map(Number)
  const p = phi * Math.PI / 180, q = t * Math.PI / 180
  for (let k = 0; k < 12; k++) {
    const u = k * Math.PI / 6
    const x = sx * (rx * Math.cos(u) * Math.cos(p) - ry * Math.sin(u) * Math.sin(p))
    const y = sy * (rx * Math.cos(u) * Math.sin(p) + ry * Math.sin(u) * Math.cos(p))
    const lx = x * Math.cos(q) + y * Math.sin(q), ly = -x * Math.sin(q) + y * Math.cos(q)
    assert.ok(Math.abs((lx / a) ** 2 + (ly / b) ** 2 - 1) < 0.01, `${out} at ${k}`)
  }
  // Every symbol's own path scales cleanly.
  for (const s of S.SYMBOLS) assert.ok(S.scalePath(s.d, 2, 0.5).length > 0, s.kind)
})

test('stretch rides in share links only when it is there; old links read back byte for byte', () => {
  const d = { ...S.newDesign('layout:plain', 'Bars'), overlays: [sq({ sw: 5, sh: 0.3 }), sq({ id: 'r', sh: 2.5, fx: true }), sq({ id: 's' })] }
  const code = S.encodeDesign(d)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.o[0], ['square', 500, 300, 200, 0, '#ffffff', { sw: 5, sh: 0.3 }])
  assert.deepEqual(json.o[1], ['square', 500, 300, 200, 0, '#ffffff', { fx: 1, sh: 2.5 }])
  assert.deepEqual(json.o[2], ['square', 500, 300, 200, 0, '#ffffff'], 'an unstretched layer writes nothing')
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays.map(o => [o.sw, o.sh]), [[5, 0.3], [undefined, 2.5], [undefined, undefined]])
  assert.ok(!('sw' in back.overlays[2]) && !('sh' in back.overlays[2]))
  assert.equal(S.encodeDesign({ ...back, name: 'Bars' }), code)
  // Out of range, junk or 1: kept within the limits, or left off.
  const odd = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [['square', 500, 333, 200, 0, '#ffffff', { sw: 99, sh: 'tall' }], ['disc', 1, 2, 30, 0, '#000000', { sw: 1, sh: -2 }]] }))
  assert.equal(odd.overlays[0].sw, S.STRETCH_MAX)
  assert.ok(!('sh' in odd.overlays[0]))
  assert.ok(!('sw' in odd.overlays[1]))
  assert.equal(odd.overlays[1].sh, S.STRETCH_MIN)
  // Links made before stretch read back unchanged, and write back the same.
  for (const old of [OLD_LINK, PRE_LAYERS]) assert.ok(S.decodeDesign(old).overlays.every(x => !('sw' in x) && !('sh' in x)))
  assert.equal(S.encodeDesign(S.decodeDesign(OLD_LINK)), OLD_LINK)
  // Explore takes it: the server checks the code's top-level keys only (see supabase/migrations/…_explore.sql).
  assert.ok(Object.keys(json).every(k => ['n', 'b', 'p', 'o', 'r', 's'].includes(k)))
  assert.doesNotMatch(JSON.stringify(json), /[^!-~]/, 'no spaces or other characters Explore refuses')
})

test('Ideas: a moved symbol never takes the colour of the field it covers; resized in place, it keeps its own', () => {
  // A white square where Sweden's cross meets: gold under its middle, blue under most of it.
  const swe = { ...S.newDesign('layout:nordic', 'Sweden-ish'), parts: { 0: { f: '#0b3d91' }, 1: { f: '#fcd116' } },
    overlays: [{ id: 'q', kind: 'square', x: 292, y: 333, size: 300, rot: 0, color: '#ffffff' }] }
  for (let i = 0; i < 40; i++) {
    const mv = V.variation(swe, 'move', seededRandom(`sq${i}`))
    if (!mv) continue
    const o = mv.design.overlays[0]
    assert.notEqual(o.color, '#0b3d91', `${mv.lines.join(' ')}: never the field's own blue`)
    if (/Bigger|Smaller/.test(mv.lines[0])) assert.equal(o.color, '#ffffff', 'bigger or smaller where it is: its own colour')
  }
  // A stretched symbol is grouped and placed by the box it shows.
  const bar = { ...swe, overlays: [{ ...swe.overlays[0], sw: 3, sh: 0.3 }] }
  const mv = V.variation(bar, 'move', seededRandom('bar'))
  assert.ok(mv && mv.design.overlays[0].sw === 3, 'its stretch stays')
})

test('stretch: an outlined coat of arms on the editor\'s flag comes in parts that make the same drawing', () => {
  S.primeArmsSvg('ad', AD_SVG)
  const o = armsOv(undefined, { outline: 3, sw: 2, sh: 0.8 })
  const whole = S.armsUnitInner(o)
  const p = S.armsTracedParts(o)
  // traced(): the stretch undone, the filter, then the drawing stretched again inside it.
  assert.equal(whole, `<g transform="scale(0.5 1.25)">${p.filter}<g filter="url(#${p.fid})"><g transform="scale(2 0.8)">${p.body()}</g></g></g>`)
  // The drawing is the same at any stretch: only the filter changes.
  const q = S.armsTracedParts({ ...o, sw: 3 })
  assert.equal(q.body(), p.body())
  assert.notEqual(q.filter, p.filter)
  assert.equal(S.armsTracedParts({ ...o, outline: undefined }), null, 'filled: drawn whole')
})

// ── Locking a layer ────────────────────────────────────────────────────────

test('layer locks ride in share links only when on, never the flag\'s own lock; old links read back byte for byte', () => {
  const d = { ...S.newDesign('layout:plain', 'Locked'), baseLocked: true, overlays: [sq({ locked: true }), sq({ id: 'b', locked: true, hidden: true, fx: true }), sq({ id: 'c' })] }
  const code = S.encodeDesign(d)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.o[0], ['square', 500, 300, 200, 0, '#ffffff', { lk: 1 }])
  assert.deepEqual(json.o[1], ['square', 500, 300, 200, 0, '#ffffff', { h: 1, lk: 1, fx: 1 }])
  assert.deepEqual(json.o[2], ['square', 500, 300, 200, 0, '#ffffff'], 'an unlocked layer writes nothing')
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays.map(o => o.locked), [true, true, undefined])
  assert.ok(!('locked' in back.overlays[2]))
  assert.equal(back.overlays[1].hidden, true)
  assert.ok(!('baseLocked' in back), 'the flag\'s own lock stays on this device')
  assert.equal(S.encodeDesign({ ...back, name: 'Locked' }), code, 'writes back the same')
  // Junk is left off.
  const odd = S.decodeDesign(link({ n: 'Odd', b: 'layout:plain', p: {}, o: [['square', 500, 333, 200, 0, '#ffffff', { lk: true }], ['disc', 1, 2, 30, 0, '#000000', { lk: 2 }]] }))
  assert.ok(odd.overlays.every(o => !('locked' in o)))
  // Links made before locks read back unchanged, and write back the same.
  for (const old of [OLD_LINK, PRE_LAYERS, OLD_CODE]) assert.ok(S.decodeDesign(old).overlays.every(x => !('locked' in x)))
  assert.equal(S.encodeDesign(S.decodeDesign(OLD_LINK)), OLD_LINK)
  assert.equal(S.encodeDesign({ ...S.decodeDesign(OLD_CODE), id: 'x' }), OLD_CODE)
  // An unlocked flag's link is the one it always was.
  const plain = { ...d, baseLocked: undefined, overlays: d.overlays.map(o => S.withLock(o, false)) }
  assert.doesNotMatch(Buffer.from(S.encodeDesign(plain), 'base64url').toString(), /lk/)
  // Explore takes it: the server checks the code's top-level keys only (supabase/migrations/…_explore.sql).
  assert.ok(Object.keys(json).every(k => ['n', 'b', 'p', 'o', 'r', 's'].includes(k)))
  assert.doesNotMatch(JSON.stringify(json), /[^!-~]/)
})

test('layer locks are kept in My flags and the draft, and locking counts as a change to save', () => {
  const was = { ...savedDesign('Fortress'), id: 'f', overlays: [sq()] }
  const saved = S.saveDesign([], was, 2000)
  const locked = { ...was, overlays: was.overlays.map(o => S.withLock(o, true)) }
  assert.equal(S.saveStateOf(locked, saved), 'changed', 'a layer locked')
  assert.equal(S.saveStateOf(S.withBaseLock(was, true), saved), 'changed', 'the flag locked')
  assert.equal(S.saveStateOf(S.withBaseLock(S.withBaseLock(was, true), false), saved), 'saved', 'and unlocked again: as saved')
  assert.equal(S.saveStateOf({ ...locked, overlays: locked.overlays.map(o => S.withLock(o, false)) }, saved), 'saved')
  const store = new Map()
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
  try {
    const both = S.withBaseLock(locked, true)
    assert.ok(S.saveStore({ current: both, saved: S.saveDesign(saved, both, 3000) }))
    const again = S.loadStore()
    for (const d of [again.current, again.saved[0]]) {
      assert.equal(d.baseLocked, true)
      assert.equal(d.overlays[0].locked, true)
    }
    assert.equal(S.saveStateOf(again.current, again.saved), 'saved')
  } finally { delete globalThis.localStorage }
  // withLock / withBaseLock leave no key behind when off, and change nothing that's already so.
  const o = sq()
  assert.equal(S.withLock(o, false), o)
  assert.ok(!('locked' in S.withLock(S.withLock(o, true), false)))
  assert.ok(!('baseLocked' in S.withBaseLock(S.withBaseLock(was, true), false)))
  // Copies are new layers: a mirror image of a locked layer can be moved.
  assert.ok(!('locked' in S.mirrorOverlay(S.withLock(o, true))))
})

test('layer locks: a touch on the flag goes through a locked layer to the one underneath, or to nothing', () => {
  const under = sq({ id: 'under' }), top = sq({ id: 'top', locked: true }), off = sq({ id: 'off', hidden: true })
  const box = { x: -100, y: -100, w: 200, h: 200 } // a square's box in its own frame, before its stretch
  // What a point lands on: the last grab box laid down that holds it (as the browser hit-tests them).
  const at = (list, x, y, picked = []) => [...S.grabOrder(list, picked)].reverse().find(o => S.inOverlayBox(o, box, x, y))?.id ?? null
  assert.deepEqual(S.grabOrder([under, top, off]).map(o => o.id), ['under'], 'no box for a locked or hidden layer')
  assert.equal(at([under, top], 500, 300), 'under', 'a locked layer on top: the one underneath')
  assert.equal(at([top], 500, 300), null, 'alone: nothing, so the flag itself (or nothing) takes it')
  assert.equal(at([under, S.withLock(top, false)], 500, 300), 'top', 'unlocked again: the top one')
  // Picked ones go on top of the rest, still never a locked one.
  const a = sq({ id: 'a' }), b = sq({ id: 'b' })
  assert.deepEqual(S.grabOrder([a, b, top], ['a', 'top']).map(o => o.id), ['b', 'a'])
  assert.equal(at([a, b], 500, 300, ['a']), 'a')
  assert.ok(S.canGrab(a) && !S.canGrab(top) && !S.canGrab(off))
})

test('layer locks: locked layers stay out of several picked together, nudges and the Delete key', () => {
  const d = { ...S.newDesign('layout:plain', 'Nudge'), overlays: [sq({ id: 'a' }), sq({ id: 'b', locked: true }), sq({ id: 'c', x: 995 })] }
  assert.deepEqual(S.unlockedIds(d.overlays, ['a', 'b', 'c', 'gone']), ['a', 'c'])
  assert.deepEqual(S.unlockedIds(d.overlays, ['b']), [])
  const moved = S.nudgeOverlays(d, ['a', 'b', 'c'], 10, -5, 600)
  assert.deepEqual(moved.overlays.map(o => [o.id, o.x, o.y]), [['a', 510, 295], ['b', 500, 300], ['c', 1000, 295]], 'the locked one stays; the rest stay on the flag')
  assert.equal(S.nudgeOverlays(d, ['b'], 10, 10, 600), d, 'only locked ones: nothing to do')
})

test('layer locks: Ideas never move, mirror, swap or remove a locked layer, and a locked flag keeps its layout', () => {
  const star = { id: 's', kind: 'star5', x: 250, y: 200, size: 140, rot: 0, color: '#ffffff' }
  const crescent = { id: 'm', kind: 'crescent', x: 700, y: 333, size: 260, rot: 15, color: '#fcd116' }
  const d = { ...S.newDesign('layout:tricolour-v', 'Locked riffs'), overlays: [{ ...star, locked: true }, crescent] }
  const same = (a, b) => ['x', 'y', 'size', 'rot', 'kind', 'fx', 'fy', 'sw', 'sh'].every(k => a[k] === b[k])
  let moves = 0
  for (const kind of ['move', 'flip', 'swap', 'remove', 'colours', 'mix', 'invert', 'layout']) {
    for (let i = 0; i < 12; i++) {
      const riff = V.variation(d, kind, seededRandom(`lock-${kind}-${i}`))
      if (!riff) continue
      const s = riff.design.overlays.find(o => o.id === 's')
      assert.ok(s, `${kind}: the locked star is still there`)
      assert.ok(s.locked && same(s, d.overlays[0]), `${kind}: the locked star stays where and what it is`)
      if (kind === 'move' || kind === 'flip' || kind === 'swap') moves += !same(riff.design.overlays.find(o => o.id === 'm'), crescent)
    }
  }
  assert.ok(moves > 0, 'the unlocked crescent still gets moved, mirrored or swapped')
  // Everything locked: no symbol riff applies, and the colour riffs still recolour it.
  const all = { ...d, overlays: d.overlays.map(o => S.withLock(o, true)) }
  for (const kind of ['move', 'flip', 'swap', 'remove']) assert.equal(V.variation(all, kind, seededRandom(kind)), null, kind)
  const wall = V.variations(all, 8, seededRandom('wall'))
  assert.ok(wall.length > 0 && wall.every(r => r.design.overlays.every((o, i) => o.locked && same(o, all.overlays[i]))))
  assert.ok(wall.some(r => r.design.overlays.some((o, i) => o.color !== all.overlays[i].color)) || wall.some(r => JSON.stringify(r.design.parts) !== '{}'), 'colours still change')
  // The flag locked: no layout riff.
  assert.equal(V.variation(S.withBaseLock(d, true), 'layout', seededRandom('layout')), null)
  assert.ok(V.variation(d, 'layout', seededRandom('layout')), 'unlocked, it has one')
})

// ── Bar thickness ──────────────────────────────────────────────────────────
// The Nordic cross, the centred cross, the saltire and the border: thicker or
// thinner bars (and the Nordic cross's upright nearer the hoist or the
// middle), kept in a share link as g only when they're set.

const L = id => S.LAYOUTS.find(l => l.id === id)
const linkJson = code => JSON.parse(Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
/** The x positions of a cross outline's corners, without the flag's own edges. */
const innerXs = svg => [...new Set(shapesIn(svg)[1].rings[0].map(([x]) => +x.toFixed(2)))].filter(x => x > 0 && x < 900).sort((a, b) => a - b)

test('bar thickness: a cross layout without bars draws exactly as it always did, and its link has no g', () => {
  assert.match(S.layoutSvg(L('nordic').body), /<path d="M250 0H350V250H900V350H350V600H250V350H0V250H250Z"/)
  assert.match(S.layoutSvg(L('cross').body), /<path d="M390 0H510V240H900V360H510V600H390V360H0V240H390Z"/)
  assert.match(S.layoutSvg(L('saltire').body), /<path d="M0 0L75 0L450 250L825 0L900 0L900 50L525 300L900 550L900 600L825 600L450 350L75 600L0 600L0 550L375 300L0 50Z"/)
  assert.match(S.layoutSvg(L('border').body), /<rect x="60" y="60" width="780" height="480" fill="#007A3D"\/>/)
  for (const id of ['nordic', 'cross', 'saltire', 'border']) {
    for (const ratio of [1.5, 2]) assert.equal(S.layoutSvg(L(id).body, ratio, undefined), S.layoutSvg(L(id).body, ratio), id)
    const d = { ...S.newDesign(`layout:${id}`, 'Before bars'), parts: { 0: { f: '#1f6f6b' } }, overlays: [{ id: 's', kind: 'star5', x: 139, y: 139, size: 150, rot: 0, color: '#fffcf4' }] }
    const code = S.encodeDesign(d)
    assert.ok(!('g' in linkJson(code)), id)
    assert.equal(S.encodeDesign(S.decodeDesign(code)), code, `${id}: a link from before bars comes back byte for byte`)
    assert.equal(S.decodeDesign(code).bars, undefined)
  }
})

test('bar thickness: thicker and thinner bars, and the Nordic cross moved, leave no seam at any shape', () => {
  for (const ratio of [1.5, 1, 5 / 3, 2]) for (const id of ['nordic', 'cross', 'saltire', 'border']) {
    const spec = S.BAR_LAYOUTS[id]
    for (const w of [spec.min, 0.1, spec.max]) for (const x of id === 'nordic' ? [S.CROSS_X_MIN, 0.33, 0.5, S.CROSS_X_MAX] : [undefined]) {
      const svg = S.layoutSvg(L(id).body, ratio, { w, ...(x === undefined ? {} : { x }) })
      assert.deepEqual(seams(svg), [], `${id} w ${w} x ${x} at ${ratio}`)
      const shapes = shapesIn(svg)
      assert.equal(shapes.length, 2, `${id}: still a field and one more part`)
      if (id !== 'border') assert.equal(shapes[1].rings.length, 1, `${id}: still one outline`)
    }
  }
})

test('bar thickness: a share of the flag\'s height, square across a saltire\'s bands; the upright as far across as asked', () => {
  // 2:3, 900 × 600: a bar 30% of the height is 180 thick.
  const [a, b] = innerXs(S.layoutSvg(L('nordic').body, 1.5, { w: 0.3 }))
  assert.equal(+(b - a).toFixed(2), 180)
  assert.equal(+((a + b) / 2).toFixed(2), 300, 'the upright stays where it was drawn')
  const [c, e] = innerXs(S.layoutSvg(L('cross').body, 1.5, { w: 0.3 }))
  assert.deepEqual([c, e], [360, 540])
  assert.match(S.layoutSvg(L('border').body, 1.5, { w: 0.2 }), /<rect x="120" y="120" width="660" height="360"/)
  // The Nordic cross's upright in the middle of the flag, its own width.
  const [m, n] = innerXs(S.layoutSvg(L('nordic').body, 1.5, { x: 0.5 }))
  assert.deepEqual([m, n], [400, 500])
  // The saltire at the thickness it's drawn with is the saltire as drawn, at 2:3.
  assert.equal(S.layoutSvg(L('saltire').body, 1.5, { w: S.BAR_LAYOUTS.saltire.drawn(600) }), S.layoutSvg(L('saltire').body, 1.5))
  // Thicker saltire bands: each band's edges stay parallel to its centre line, at any shape.
  for (const ratio of [1.5, 1, 2]) {
    const h = Math.round(900 / ratio)
    const ring = shapesIn(S.layoutSvg(L('saltire').body, ratio, { w: 0.25 }))[1].rings[0]
    // Where a band meets the top edge (in from the corner), and the side (down from it).
    const top = ring[1][0], side = ring[5][1]
    assert.ok(Math.abs(top * h / 900 - side) < 0.02, `parallel at ${ratio}: ${top}, ${side}`)
    assert.ok(Math.abs(2 * top * h / Math.hypot(900, h) - 0.25 * h) < 0.05, `0.25 of the height across at ${ratio}`)
  }
})

test('bar thickness: kept as g in a link, only when set, only on a cross layout, within its limits', () => {
  const d = { ...S.newDesign('layout:nordic', 'Thick'), bars: { w: 0.25, x: 0.4 } }
  const j = linkJson(S.encodeDesign(d))
  assert.deepEqual(j.g, { w: 0.25, x: 0.4 })
  assert.deepEqual(S.decodeDesign(S.encodeDesign(d)).bars, { w: 0.25, x: 0.4 })
  // Only the Nordic cross has a position; nothing set is nothing written.
  assert.deepEqual(linkJson(S.encodeDesign({ ...S.newDesign('layout:cross', 'x'), bars: { w: 0.3, x: 0.4 } })).g, { w: 0.3 })
  assert.ok(!('g' in linkJson(S.encodeDesign({ ...S.newDesign('layout:cross', 'x'), bars: { x: 0.4 } }))))
  assert.ok(!('g' in linkJson(S.encodeDesign({ ...S.newDesign('layout:tricolour-v', 'x'), bars: { w: 0.3 } }))), 'no bars on a tricolour')
  assert.ok(!('g' in linkJson(S.encodeDesign({ ...S.newDesign('real:se', 'x'), bars: { w: 0.3 } }))), 'nor on a real flag')
  // Read back: limits, and junk left out.
  const code = g => Buffer.from(JSON.stringify({ n: 'x', b: 'layout:nordic', p: {}, o: [], g }), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  assert.deepEqual(S.decodeDesign(code({ w: 9, x: -1 })).bars, { w: S.BAR_LAYOUTS.nordic.max, x: S.CROSS_X_MIN })
  assert.equal(S.decodeDesign(code({ w: 'thick' })).bars, undefined)
  assert.equal(S.decodeDesign(code([0.3])).bars, undefined)
  assert.equal(S.decodeDesign(code('x')).bars, undefined)
  assert.deepEqual(S.decodeDesign(code({ w: 0.12345 })).bars, { w: 0.123 })
  // withBars: cleaned, and gone when empty.
  assert.deepEqual(S.withBars(S.newDesign('layout:border', 'x'), { w: 0.5 }).bars, { w: S.BAR_LAYOUTS.border.max })
  assert.ok(!('bars' in S.withBars(d, null)))
  assert.ok(!('bars' in S.withBars(d, {})))
  // A saved flag with bars isn't the same as one without (Save notices the change).
  assert.notEqual(S.designKey(d), S.designKey({ ...d, bars: undefined }))
  // Drawn without the DOM too (Real or Bot, the Ideas wall): the thicker cross.
  assert.match(S.drawnSvg({ ...S.newDesign('layout:nordic', 'x'), bars: { w: 0.3 } }), /H390V/)
  assert.equal(S.drawnFills({ ...S.newDesign('layout:nordic', 'x'), bars: { w: 0.3 } }).length, 2)
})

// ── Flags from the Codex ("Redesign this flag") ─────────────────────────────

const R = await import(path.join(ROOT, 'src/utils/codexRemix.ts'))
const RD = await import(path.join(ROOT, 'src/data/codexRemix.ts'))

test('Codex flags: the ids never change, so old links keep their flag', () => {
  assert.equal(R.shortHash('abrosexual-flag.svg'), 'addf55a19597')
  assert.equal(R.remixBase('/flags/wm/abrosexual-flag.svg'), 'flag:wm-addf55a19597')
  assert.equal(R.remixBase('/city-flags/es/barcelona.png'), 'flag:ct-b4ffde3362dd')
  assert.equal(R.remixBase('/cf/87fa2862f2628e1a.svg'), 'flag:cf-87fa2862f2628e1a')
  assert.equal(R.remixBase('/cf/2fd9783ee1606131.png'), 'flag:cf-2fd9783ee1606131')
  // A country (or region) in the Codex is its quiz artwork, opened as its official artwork when there is some.
  assert.equal(R.remixBase('/flags/al.svg'), 'flag:al')
  assert.equal(S.studioBase('flag:al'), 'real:al')
  assert.equal(S.studioBase('flag:gb-eng'), 'flag:gb-eng')
  assert.equal(S.studioBase('flag:cf-87fa2862f2628e1a'), 'flag:cf-87fa2862f2628e1a')
  assert.equal(R.isCodexBase('flag:cf'), false, 'the Central African Republic is a country, not a Codex id')
  // Still hotlinked from Commons: no id yet.
  assert.equal(R.remixBase('https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Basra_Governorate.svg'), null)
  assert.equal(R.remixName('Bisexual pride flag'), 'Bisexual pride flag remix')
  assert.ok(R.remixName('x'.repeat(80)).length <= 60)
})

test('Codex flags: every one (but the few still hotlinked) opens by a short id that a link and Explore take, back to its own file', async () => {
  const { ALL_FLAGS_AZ } = await import(path.join(ROOT, 'src/data/megaCodex.ts'))
  const seen = new Map()
  let none = 0
  for (const f of ALL_FLAGS_AZ) {
    const b = R.remixBase(f.url)
    if (!b) { none++; assert.ok(/^https:\/\/commons\.wikimedia\.org\//.test(f.url) || R.NO_REMIX.has(f.url), f.title); continue }
    assert.match(b, /^((flag|real|layout):[a-z0-9-]{1,24}|stripes)$/, `${f.title}: the base fits a link and Explore's check`)
    assert.ok(!seen.has(b) || seen.get(b) === f.url, `${b} is both ${seen.get(b)} and ${f.url}`)
    seen.set(b, f.url)
    if (R.isCodexBase(b)) {
      const src = await RD.resolveRemix(b)
      assert.equal(src?.url, f.url, f.title)
      assert.equal(src.picture, !/\.svg$/i.test(f.url))
      if (b.startsWith('flag:ct-') || b.startsWith('flag:cf-')) assert.match(src.commons ?? '', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${f.title} is credited`)
    }
    assert.ok(fs.existsSync(path.join(ROOT, 'public', f.url)), `${f.url} is there to load`)
    const back = S.decodeDesign(S.encodeDesign(S.newDesign(S.studioBase(b), R.remixName(f.title))))
    assert.equal(back?.base, S.studioBase(b), f.title)
  }
  assert.ok(none <= 10, `${none} flags can't be redesigned yet`)
  assert.ok(seen.size > 4000, `${seen.size} files`)
  assert.equal(await RD.resolveRemix('flag:cf-0000000000000000'), null, 'an id that matches nothing')
  assert.equal(await RD.resolveRemix('real:al'), null)
  // Not the swastika flag, not even from a link made by hand.
  assert.equal(R.remixBase('/cf/d25035e3f3ce3a27.svg'), null)
  assert.equal(await RD.resolveRemix('flag:cf-d25035e3f3ce3a27'), null)
})

test('Codex flags: files are cleaned of scripts, handlers, links and embedded HTML; the Codex\'s own come through as they are', async () => {
  const dirty = '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(2)</script><a href="https://x.example"><path d="M0 0h1v1z" onclick="x()"/></a>'
    + '<foreignObject><div>hi</div></foreignObject><use href="javascript:alert(3)"/><animate attributeName="x"/><rect width="1" height="1"/></svg>'
  const clean = S.cleanSvg(dirty)
  assert.ok(!/script|onload|onclick|foreignObject|javascript:|<a\b|x\.example/.test(clean), clean)
  assert.match(clean, /<g><path d="M0 0h1v1z"\/><\/g>/)
  assert.match(clean, /<animate attributeName="x"\/><rect width="1" height="1"\/>/)
  assert.equal(S.cleanSvg(clean), clean)
  // Commons refuses files with scripts or handlers: of the Codex's 4,000 SVGs only a few change, and
  // only by dropping Illustrator's private data (in <foreignObject>) or a link around shapes.
  const { ALL_FLAGS_AZ } = await import(path.join(ROOT, 'src/data/megaCodex.ts'))
  const files = [...new Set(ALL_FLAGS_AZ.map(f => f.url).filter(u => /^\/(cf|flags)\/.*\.svg$/.test(u)))]
  const changed = files.filter(u => { const t = fs.readFileSync(path.join(ROOT, 'public', u), 'utf8'); return t.length <= S.MAX_VECTOR && S.cleanSvg(t) !== t })
  assert.ok(changed.length < 30, `${changed.length} changed`)
  for (const u of changed) {
    const t = fs.readFileSync(path.join(ROOT, 'public', u), 'utf8')
    assert.ok(/<foreignObject|<a\b/.test(t) && !/<script/i.test(t), u)
  }
})

test('Codex flags: a picture (a PNG, or an SVG too big to edit) is one image filling the flag, with no part to recolour', () => {
  const svg = S.pictureSvg('data:image/png;base64,iVBORw0KGgo=', 300, 200)
  assert.ok(S.isPictureBase(svg))
  assert.match(svg, /viewBox="0 0 300 200" width="300" height="200"/)
  assert.ok(!/<(path|rect|circle|ellipse|polygon|polyline|line|use|text)\b/.test(svg), 'nothing Flag Studio counts as a part')
  assert.ok(!S.isPictureBase(S.layoutSvg(L('nordic').body)))
  assert.ok(!S.isPictureBase(null))
  assert.ok(S.MAX_VECTOR >= 500_000)
})

// ── Daily Design Brief (src/utils/designBrief.ts, designBriefCheck.ts) ─────

const DB = await import(path.join(ROOT, 'src/utils/designBrief.ts'))
const DC = await import(path.join(ROOT, 'src/utils/designBriefCheck.ts'))
const DD = await import(path.join(ROOT, 'src/data/designBriefs.ts'))

const nextDay = date => new Date(Date.parse(`${date}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)
/** Three years of days from 30 November 2026. */
const BRIEF_DAYS = (() => { const out = ['2026-11-30']; while (out.length < 1096) out.push(nextDay(out[out.length - 1])); return out })()
const rgbDistance = (a, b) => [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0)
/** What the studio measures, for a drawn flag in Node: the colour strip's colours (each
 *  piece's fill and each symbol's colour, near-identical ones once), the height, the layers. */
function briefFacts(d) {
  const fills = S.drawnFills(d)
  const colours = []
  for (const c of [...fills, ...d.overlays.map(o => o.color.toLowerCase()).filter(Boolean)]) if (!colours.some(r => rgbDistance(r, c) <= 24)) colours.push(c)
  return { colours, height: Math.round(S.FLAG_W / (d.ratio ?? 1.5)), layers: fills.length + d.overlays.length }
}
const sym = (kind, over = {}) => ({ id: `${kind}-${Math.random().toString(36).slice(2, 6)}`, kind, x: 500, y: 333, size: 200, rot: 0, color: '#ffffff', ...over })
const withOv = (d, ...ovs) => ({ ...d, overlays: [...d.overlays, ...ovs] })
const recolour = (d, i, f) => ({ ...d, parts: { ...d.parts, [i]: { f } } })
const met = (rule, d) => DC.ruleMet(rule, d, briefFacts(d))

test('design brief: 40+ tasteful themes, every rule they name is real, and the layouts are described as drawn', () => {
  const themes = DD.BRIEF_THEMES
  assert.ok(themes.length >= 40, `${themes.length} themes`)
  assert.equal(new Set(themes.map(t => t.id)).size, themes.length, 'theme ids are unique')
  assert.equal(new Set(themes.map(t => t.title)).size, themes.length, 'theme titles are unique')
  for (const t of themes) {
    assert.match(t.title, /^A flag for [a-z]/, t.title)
    assert.ok(t.name && t.name.length <= 30, t.id)
    assert.ok(t.symbols.length && t.symbols.every(s => s in DD.SYMBOL_RULES), t.id)
    assert.ok(t.colours.length && t.colours.every(c => c in DD.COLOUR_RULES), t.id)
    assert.ok(t.layouts.length && t.layouts.every(l => l in DD.LAYOUT_INFO), t.id)
  }
  // Symbol rules count Flag Studio's own symbols (and emblems, coats of arms, star patterns).
  const kinds = new Set([...S.SYMBOLS.map(s => s.kind), 'emblem', 'arms', 'pattern'])
  for (const [id, r] of Object.entries(DD.SYMBOL_RULES)) for (const k of r.kinds) assert.ok(kinds.has(k), `${id}: ${k}`)
  // LAYOUT_INFO's pieces and starting colours are the layouts' own.
  for (const [id, info] of Object.entries(DD.LAYOUT_INFO)) {
    const l = L(id)
    assert.ok(l, id)
    const start = DC.briefStartDesign({ start: id, theme: themes[0] })
    const fills = S.drawnFills(start)
    assert.equal(fills.length, info.parts, `${id}: pieces`)
    assert.equal([...new Set(fills.map(S.hueFamily))].join(''), info.families, `${id}: colour families`)
    assert.equal(start.name, themes[0].name)
    assert.ok(!start.edited, 'a fresh start is no unsaved work')
  }
})

test('design brief: the same brief for everyone on a day, whatever the clock or Math.random', () => {
  const random = Math.random
  Math.random = () => { throw new Error('a brief must not use Math.random') }
  try {
    for (const day of ['2026-11-30', '2027-02-28', '2028-02-29', '2029-11-29']) {
      const a = DB.briefFor(day), b = DB.briefFor(day)
      assert.deepEqual(a, b, day)
      assert.equal(a.date, day)
      assert.equal(JSON.stringify(a), JSON.stringify(DB.briefFor(day)))
    }
  } finally { Math.random = random }
  // Each day leaves out the rules of the two before it, so briefs are made in a run; any order gives the same ones.
  const far = DB.briefFor('2029-11-29'), near = DB.briefFor('2026-12-05')
  const inOrder = BRIEF_DAYS.map(d => DB.briefFor(d))
  assert.deepEqual(DB.briefFor('2029-11-29'), far)
  assert.deepEqual(inOrder[5], near)
  assert.deepEqual(DB.briefFor('2026-12-05'), near)
  assert.equal(DB.briefFor('2026-10-01').date, '2026-10-01', 'a day before the run began still has a brief')
  // New York's day: midnight there, in winter (UTC-5) and summer (UTC-4).
  assert.equal(DB.briefDate(new Date('2026-11-30T04:59:59Z')), '2026-11-29')
  assert.equal(DB.briefDate(new Date('2026-11-30T05:00:00Z')), '2026-11-30')
  assert.equal(DB.briefDate(new Date('2026-07-01T03:59:59Z')), '2026-06-30')
  assert.equal(DB.briefDate(new Date('2026-07-01T04:00:00Z')), '2026-07-01')
  assert.equal(DB.briefDate(new Date('2027-03-14T06:59:00Z')), '2027-03-14', 'the morning clocks go forward')
  assert.equal(DB.briefDay('2026-11-30'), 'Nov 30')
  assert.equal(DB.briefDay('2027-01-05'), 'Jan 5')
  assert.equal(DB.prevDate('2028-03-01'), '2028-02-29')
  assert.equal(DB.dayNumber('1970-01-02'), 1)
})

test('design brief: three years of briefs, none contradictory, none done before it starts, no theme twice in a week', () => {
  const seenRules = new Set(), seenThemes = new Set()
  for (const [i, day] of BRIEF_DAYS.entries()) {
    const b = DB.briefFor(day)
    seenThemes.add(b.theme.id)
    assert.ok(b.rules.length === 2 || b.rules.length === 3, `${day}: ${b.rules.length} rules`)
    const cats = b.rules.map(r => (r.kind === 'symbols' || r.kind === 'layers' ? 'simple' : r.kind))
    assert.equal(new Set(cats).size, cats.length, `${day}: one rule of each kind`)
    assert.ok(cats.includes('symbol') || cats.includes('layout'), `${day}: something to draw or a shape to draw on`)
    for (const r of b.rules) { seenRules.add(DB.ruleKey(r)); assert.ok(DB.ruleText(r).text && DB.ruleText(r).where, DB.ruleKey(r)) }
    // No theme again within a week, and no rule two days running, or three.
    for (const later of BRIEF_DAYS.slice(i + 1, i + 8)) assert.notEqual(DB.themeFor(later).id, b.theme.id, `${day} and ${later}`)
    for (const later of BRIEF_DAYS.slice(i + 1, i + 3)) {
      const again = DB.briefFor(later).rules.map(DB.ruleKey).filter(k => b.rules.some(r => DB.ruleKey(r) === k))
      assert.deepEqual(again, [], `${day} and ${later}`)
    }

    // A plan exists, and it's where "Start this brief" starts.
    const plan = DB.briefPlan(b.rules, b.theme)
    assert.ok(plan, `${day}: rules contradict`)
    assert.equal(plan.start, b.start)
    if (b.rules.some(r => r.kind === 'layout')) assert.equal(b.start, b.rules.find(r => r.kind === 'layout').id)

    // The blank start doesn't meet it all already (checked for real, not as the generator guesses).
    const start = DC.briefStartDesign(b)
    assert.ok(DC.checkBrief(b, start, briefFacts(start)).some(ok => !ok), `${day}: done before it began (${b.rules.map(DB.ruleKey)})`)

    // And a flag made from that start meets every rule: no contradictions.
    const d = solve(b, plan)
    const checks = DC.checkBrief(b, d, briefFacts(d))
    assert.ok(checks.every(Boolean), `${day}: ${b.rules.map(DB.ruleKey).filter((_, k) => !checks[k])} unmet by ${JSON.stringify({ base: d.base, parts: d.parts, ov: d.overlays.map(o => [o.kind, o.x, o.y, o.color]), ratio: d.ratio })}`)
  }
  assert.equal(seenThemes.size, DD.BRIEF_THEMES.length, 'every theme comes round')
  for (const id of Object.keys(DD.SYMBOL_RULES)) assert.ok(seenRules.has(`symbol:${id}`), `symbol:${id} never asked for`)
  for (const id of DB.LAYOUT_RULES) assert.ok(seenRules.has(`layout:${id}`), `layout:${id} never asked for`)
  for (const f of Object.keys(DD.COLOUR_RULES)) assert.ok(seenRules.has(`colour:${f}`), `colour:${f} never asked for`)
  for (const k of ['colours:2', 'colours:3', 'symbols:0', 'symbols:1', 'layers:3', 'layers:4', 'place:hoist', 'place:corner', 'shape:1', 'shape:2']) assert.ok(seenRules.has(k), `${k} never asked for`)
})

/** A flag that meets a brief, made the way a player would: its start, the
 *  plan's symbols (the one asked for first), moved where asked, the shape
 *  asked for, then every piece and symbol coloured to give the colours asked for. */
function solve(b, plan) {
  const rule = k => b.rules.find(r => r.kind === k)
  const d = DC.briefStartDesign(b)
  const want = rule('symbol')
  for (let i = 0; i < plan.symbols; i++) {
    const kind = i === 0 && want ? DD.SYMBOL_RULES[want.id].kinds[0] : 'star5'
    d.overlays.push(sym(kind, kind === 'pattern' ? { pattern: { kind: 'ring', n: 12, star: 'star5' } } : kind === 'emblem' ? { emblem: 'mx' } : kind === 'arms' ? { arms: 'fr' } : {}))
  }
  const shape = rule('shape')
  if (shape) d.ratio = shape.ratio
  const h = Math.round(S.FLAG_W / (d.ratio ?? 1.5))
  const place = rule('place')
  if (place) Object.assign(d.overlays[0], { x: S.FLAG_W / 5, y: place.at === 'corner' ? h / 5 : h / 2 })
  const FAMILY = { r: '#c8102e', b: '#0b3d91', g: '#007a3d', y: '#fcd116', w: '#ffffff', k: '#000000', o: '#f77f00', p: '#5b2c83' }
  const fam = rule('colour')?.family
  const pieces = S.drawnFills(d).length + d.overlays.length
  const n = rule('colours')?.n ?? Math.min(2, pieces)
  const cols = [...new Set([...(fam ? [FAMILY[fam]] : []), ...Object.values(FAMILY)])].slice(0, n)
  const colourOf = i => cols[Math.min(i, n - 1)]
  const parts = S.drawnFills(d).length
  for (let i = 0; i < parts; i++) d.parts[i] = { f: colourOf(i) }
  d.overlays.forEach((o, k) => { o.color = colourOf(parts + k) })
  return d
}

test('design brief: each rule, met and not met', () => {
  const tri = S.stripesDesign('v', ['#0b3d91', '#ffffff', '#c8102e'], 'T')
  const triH = S.stripesDesign('h', ['#c8102e', '#ffffff', '#007a3d'], 'T')
  const nordic = S.newDesign('layout:nordic', 'N')
  // Layouts: the layout itself, or the stripes it's made of, or a full-width symbol for a cross.
  assert.ok(met({ kind: 'layout', id: 'tricolour-v' }, tri))
  assert.ok(!met({ kind: 'layout', id: 'tricolour-v' }, triH))
  assert.ok(!met({ kind: 'layout', id: 'tricolour-v' }, S.stripesDesign('v', ['#0b3d91', '#ffffff', '#c8102e', '#000000'], 'T')))
  assert.ok(met({ kind: 'layout', id: 'tricolour-v' }, S.newDesign('layout:tricolour-v', 'T')))
  assert.ok(met({ kind: 'layout', id: 'tricolour-h' }, triH))
  assert.ok(met({ kind: 'layout', id: 'stripes' }, S.stripesDesign('h', ['#000000', '#ffffff', '#000000', '#ffffff', '#000000', '#ffffff'], 'S')))
  assert.ok(!met({ kind: 'layout', id: 'stripes' }, S.stripesDesign('h', ['#000000', '#ffffff', '#000000', '#ffffff'], 'S')))
  assert.ok(met({ kind: 'layout', id: 'nordic' }, nordic))
  assert.ok(met({ kind: 'layout', id: 'nordic' }, withOv(tri, sym('nordic', { size: 1000 }))))
  assert.ok(!met({ kind: 'layout', id: 'nordic' }, withOv(tri, sym('nordic', { size: 1000, hidden: true }))))
  assert.ok(!met({ kind: 'layout', id: 'nordic' }, S.newDesign('layout:cross', 'C')))
  assert.ok(!met({ kind: 'layout', id: 'canton' }, S.newDesign('real:us', 'US')), 'a real flag is not a blank layout')

  // Symbols: any of the kinds that count, shown.
  assert.ok(met({ kind: 'symbol', id: 'star' }, withOv(tri, sym('star5'))))
  assert.ok(met({ kind: 'symbol', id: 'star' }, withOv(tri, sym('crescentstar'))))
  assert.ok(met({ kind: 'symbol', id: 'star' }, withOv(tri, sym('pattern', { pattern: { kind: 'ring', n: 12, star: 'star5' } }))))
  assert.ok(!met({ kind: 'symbol', id: 'star' }, withOv(tri, sym('star5', { hidden: true }))))
  assert.ok(!met({ kind: 'symbol', id: 'star' }, withOv(tri, sym('sun'))))
  assert.ok(met({ kind: 'symbol', id: 'crescent' }, withOv(tri, sym('crescentstar'))))
  assert.ok(!met({ kind: 'symbol', id: 'crescent' }, withOv(tri, sym('star5'))))
  assert.ok(met({ kind: 'symbol', id: 'emblem' }, withOv(tri, sym('emblem', { emblem: 'mx', color: '' }))))
  assert.ok(met({ kind: 'symbol', id: 'emblem' }, withOv(tri, sym('arms', { arms: 'fr', color: '' }))))
  assert.ok(met({ kind: 'symbol', id: 'emblem' }, withOv(tri, sym('piece', { color: '', piece: { from: 'real:al', ids: [1], n: 2, fh: 714, c: [500, 357], s: 400, w: 300, h: 400, e: 1 } }))))
  assert.ok(!met({ kind: 'symbol', id: 'emblem' }, withOv(tri, sym('piece', { color: '', piece: { from: 'real:tr', ids: [1], n: 2, fh: 667, c: [500, 333], s: 400, w: 300, h: 400 } }))))
  assert.ok(met({ kind: 'symbol', id: 'leaf' }, withOv(tri, sym('laurel'))))

  // Where a symbol is: its middle; a full-width stripe or cross is everywhere, so it never counts.
  assert.ok(met({ kind: 'place', at: 'hoist' }, withOv(tri, sym('star5', { x: 250 }))))
  assert.ok(!met({ kind: 'place', at: 'hoist' }, withOv(tri, sym('star5'))), 'a new symbol lands in the middle')
  assert.ok(!met({ kind: 'place', at: 'hoist' }, withOv(tri, sym('stripe', { x: 100, size: 1000 }))))
  assert.ok(met({ kind: 'place', at: 'corner' }, withOv(tri, sym('star5', { x: 220, y: 160 }))))
  assert.ok(!met({ kind: 'place', at: 'corner' }, withOv(tri, sym('star5', { x: 220, y: 500 }))))
  assert.ok(!met({ kind: 'place', at: 'corner' }, withOv(tri, sym('star5', { x: 700, y: 160 }))))

  // Colours, counted like the colour strip: symbols too, near-identical shades once.
  assert.ok(met({ kind: 'colours', n: 3 }, tri))
  assert.ok(!met({ kind: 'colours', n: 2 }, tri))
  assert.ok(met({ kind: 'colours', n: 2 }, recolour(tri, 2, '#0b3d91')))
  assert.ok(met({ kind: 'colours', n: 3 }, withOv(recolour(tri, 2, '#0b3d91'), sym('star5', { color: '#fcd116' }))))
  assert.ok(met({ kind: 'colours', n: 3 }, withOv(tri, sym('star5', { color: '#fefefe' }))), '#fefefe is the white already there')
  assert.ok(met({ kind: 'colour', family: 'g' }, triH))
  assert.ok(!met({ kind: 'colour', family: 'g' }, tri))
  assert.ok(met({ kind: 'colour', family: 'g' }, recolour(tri, 1, '#2e8b57')), 'any green, not only the palette\'s')
  assert.ok(met({ kind: 'colour', family: 'y' }, withOv(tri, sym('sun', { color: '#ffc72c' }))), 'a symbol\'s colour counts')
  assert.ok(!met({ kind: 'colour', family: 'g' }, recolour(tri, 1, '#75aadb')))

  // Keeping it simple: shown symbols, and every layer.
  assert.ok(met({ kind: 'symbols', max: 0 }, tri))
  assert.ok(!met({ kind: 'symbols', max: 0 }, withOv(tri, sym('star5'))))
  assert.ok(met({ kind: 'symbols', max: 0 }, withOv(tri, sym('star5', { hidden: true }))))
  assert.ok(met({ kind: 'symbols', max: 1 }, withOv(tri, sym('star5'))))
  assert.ok(!met({ kind: 'symbols', max: 1 }, withOv(tri, sym('star5'), sym('sun'))))
  assert.ok(met({ kind: 'layers', max: 3 }, tri))
  assert.ok(!met({ kind: 'layers', max: 3 }, withOv(tri, sym('star5'))))
  assert.ok(met({ kind: 'layers', max: 4 }, withOv(tri, sym('star5'))))
  assert.ok(!met({ kind: 'layers', max: 4 }, withOv(tri, sym('star5'), sym('sun', { hidden: true }))), 'a hidden layer is still in Layers')

  // The flag's shape.
  assert.ok(met({ kind: 'shape', ratio: 1 }, { ...tri, ratio: 1 }))
  assert.ok(!met({ kind: 'shape', ratio: 1 }, tri))
  assert.ok(met({ kind: 'shape', ratio: 2 }, { ...tri, ratio: 2 }))
  assert.ok(!met({ kind: 'shape', ratio: 2 }, { ...tri, ratio: 1.9 }))
  assert.ok(!DC.ruleMet({ kind: 'shape', ratio: 1 }, tri, { colours: [], height: 0, layers: 0 }))

  // The plan finds contradictions.
  assert.equal(DB.briefPlan([{ kind: 'symbol', id: 'star' }, { kind: 'symbols', max: 0 }]), null)
  assert.equal(DB.briefPlan([{ kind: 'place', at: 'hoist' }, { kind: 'symbols', max: 0 }]), null)
  assert.equal(DB.briefPlan([{ kind: 'layout', id: 'nordic' }, { kind: 'colours', n: 3 }, { kind: 'symbols', max: 0 }]), null)
  assert.equal(DB.briefPlan([{ kind: 'layout', id: 'stripes' }, { kind: 'layers', max: 4 }]), null)
  assert.equal(DB.briefPlan([{ kind: 'layout', id: 'triangle' }, { kind: 'symbol', id: 'sun' }, { kind: 'layers', max: 3 }]), null)
  assert.deepEqual(DB.briefPlan([{ kind: 'layout', id: 'nordic' }, { kind: 'colours', n: 3 }]), { start: 'nordic', symbols: 1 })
  assert.ok(DB.metAtStart([{ kind: 'layout', id: 'tricolour-v' }, { kind: 'colours', n: 3 }], 'tricolour-v'))
  assert.ok(!DB.metAtStart([{ kind: 'layout', id: 'tricolour-v' }, { kind: 'colours', n: 2 }], 'tricolour-v'))
})

test('design brief: days in a row, and the days done kept on the device', () => {
  assert.equal(DB.briefStreak([], '2026-11-30'), 0)
  assert.equal(DB.briefStreak(['2026-11-30'], '2026-11-30'), 1)
  assert.equal(DB.briefStreak(['2026-11-28', '2026-11-29', '2026-11-30'], '2026-11-30'), 3)
  assert.equal(DB.briefStreak(['2026-11-28', '2026-11-29'], '2026-11-30'), 2, 'yesterday\'s run is alive until today is over')
  assert.equal(DB.briefStreak(['2026-11-27', '2026-11-29', '2026-11-30'], '2026-11-30'), 2)
  assert.equal(DB.briefStreak(['2026-11-28'], '2026-11-30'), 0)
  assert.equal(DB.briefStreak(['2026-12-31', '2027-01-01', '2027-01-01'], '2027-01-01'), 2)
  assert.equal(DB.briefStreak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01'), 3)

  const store = new Map()
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
  try {
    assert.equal(DB.BRIEFS_KEY, 'globalio_flag_briefs')
    assert.deepEqual(DB.readBriefsDone(), [])
    assert.deepEqual(DB.markBriefDone('2026-11-30'), ['2026-11-30'])
    assert.deepEqual(DB.markBriefDone('2026-11-29'), ['2026-11-29', '2026-11-30'])
    assert.deepEqual(DB.markBriefDone('2026-11-30'), ['2026-11-29', '2026-11-30'], 'a day is done once')
    assert.deepEqual(JSON.parse(store.get(DB.BRIEFS_KEY)), ['2026-11-29', '2026-11-30'])
    store.set(DB.BRIEFS_KEY, '["2026-11-30", 7, "soon", null]')
    assert.deepEqual(DB.readBriefsDone(), ['2026-11-30'])
    store.set(DB.BRIEFS_KEY, '{')
    assert.deepEqual(DB.readBriefsDone(), [])
    assert.deepEqual(DB.markBriefDone('2026-12-01'), ['2026-12-01'], 'a broken value is replaced')
  } finally { delete globalThis.localStorage }
})

test('design brief: share text names the day and the theme, with a tick per rule and a link', () => {
  const b = DB.briefFor('2026-11-30')
  const ticks = '✅'.repeat(b.rules.length)
  const head = `\u{1F3A8} Globalio Flag Brief · Nov 30: ${b.theme.title} ${ticks}`
  assert.equal(DB.briefShareText(b), `${head}\n${DB.BRIEF_LINK}`)
  const url = `https://globalio.app/?play=flagstudio&design=${S.encodeDesign(withOv(S.newDesign('layout:nordic', 'N'), sym('star5')))}`
  assert.equal(DB.briefShareText(b, url), `${head}\nMy flag: ${url}\n${DB.BRIEF_LINK}`)
  const long = `https://globalio.app/?play=flagstudio&design=${'x'.repeat(1200)}`
  assert.equal(DB.briefShareText(b, long), `${head}\n${DB.BRIEF_LINK}`, 'a long flag link is left out')
  for (const day of BRIEF_DAYS.slice(0, 120)) assert.ok(DB.briefShareText(DB.briefFor(day), long).length <= DB.BRIEF_SHARE_MAX)
  assert.equal(DB.BRIEF_LINK, 'https://globalio.app/?play=flagstudio&brief=1')
  assert.ok(!/<|data:image/.test(DB.briefShareText(b, url)), 'words only, no picture')
})

// ── A flag in the corner ───────────────────────────────────────────────────

test('flag in the corner: a quarter is the upper hoist quarter; a canton is two fifths wide at the flag\'s own shape', () => {
  assert.deepEqual(S.cantonBox('quarter', 667), { w: 500, h: 334 }, 'whole even numbers: its centre is a whole number a link keeps')
  assert.deepEqual(S.cantonBox('quarter', 500), { w: 500, h: 250 })
  assert.deepEqual(S.cantonBox('canton', 667, 1.5), { w: 400, h: 266 })
  assert.deepEqual(S.cantonBox('canton', 667, 2), { w: 400, h: 200 })
  assert.deepEqual(S.cantonBox('canton', 667, 1), { w: 400, h: 400 }, 'a square flag: as tall as three fifths of the flag allows')
  assert.deepEqual(S.cantonBox('canton', 500, 1), { w: 300, h: 300 })
  const o = S.newCanton('real:gb', 667, 'quarter', 5 / 3, 'uk')
  assert.deepEqual(o, { id: 'uk', kind: 'canton', canton: { from: 'real:gb' }, x: 250, y: 167, rot: 0, size: 500, ratio: 1.497, color: '' })
  assert.deepEqual(S.overlaySize(o), { w: 500, h: 500 / 1.497 })
  assert.ok(Math.abs(S.overlaySize(o).h - 334) < 0.01)
  assert.equal(S.overlayTransform(o, false), 'translate(250.0 167.0) rotate(0)')
  assert.equal(S.newCanton('flag:wm-0b0836f633a3', 667, 'quarter', 1.5, 'c', 'Tirana').canton.name, 'Tirana', 'a Codex flag keeps the name it was picked by, on this device')
  // Back in the corner: square to the flag, unstretched.
  const moved = { ...o, x: 700, y: 400, rot: 30, sw: 1.4, sh: 0.6 }
  assert.deepEqual(S.cantonAt(moved, 400, 266), { id: 'uk', kind: 'canton', canton: { from: 'real:gb' }, x: 200, y: 133, rot: 0, size: 400, ratio: 1.5038, color: '' })
})

test('flag in the corner: rides in a share link as the flag\'s own base, with its box, colours and edge line; Explore takes it', async () => {
  const uk = { ...S.newCanton('real:gb', 667, 'quarter', 5 / 3, 'uk'), color: '#ffffff' }
  const jp = S.pieceSetColour({ ...S.newCanton('flag:cf-290eeda4c7aeee0a', 667, 'canton', 1.5, 'jp', 'Japan'), x: 600, y: 300, rot: 15, sw: 1.2, fx: true, hidden: true, locked: true }, 1, 'f', '#007A3D')
  assert.deepEqual(jp.canton, { from: 'flag:cf-290eeda4c7aeee0a', name: 'Japan', cols: { 1: { f: '#007a3d' } } })
  const d = { ...S.newDesign('layout:plain', 'Blue Ensign'), overlays: [uk, jp] }
  const code = S.encodeDesign(d)
  const json = JSON.parse(Buffer.from(code, 'base64url').toString())
  assert.deepEqual(json.o[0], ['canton', 250, 167, 500, 0, '#ffffff', 'real:gb', { cr: 1.497 }])
  assert.deepEqual(json.o[1], ['canton', 600, 300, 400, 15, '', 'flag:cf-290eeda4c7aeee0a', { h: 1, lk: 1, fx: 1, sw: 1.2, cr: 1.5038, q: { 1: { f: '#007a3d' } } }])
  assert.ok(!JSON.stringify(json).includes('Japan'), 'the name it was picked by stays on this device')
  const back = S.decodeDesign(code)
  assert.deepEqual(back.overlays.map(({ id: _id, ...o }) => o), [
    { kind: 'canton', x: 250, y: 167, size: 500, rot: 0, color: '#ffffff', canton: { from: 'real:gb' }, ratio: 1.497 },
    { kind: 'canton', x: 600, y: 300, size: 400, rot: 15, color: '', canton: { from: 'flag:cf-290eeda4c7aeee0a', cols: { 1: { f: '#007a3d' } } }, ratio: 1.5038, hidden: true, locked: true, fx: true, sw: 1.2 },
  ])
  assert.equal(S.encodeDesign({ ...back, name: 'Blue Ensign' }), code, 'and the same link again')
  // What Explore's server checks (explore_design_problem): plain ASCII, no long strings, its keys.
  const { exploreCode, designProblem } = await import(path.join(ROOT, 'src/account/explore.ts'))
  const ex = exploreCode(d, S.encodeDesign)
  assert.equal(designProblem(ex), null, 'every layer as the check expects')
  const raw = Buffer.from(ex, 'base64url').toString()
  assert.ok(!/[^!-~]/.test(raw) && !raw.includes('\\') && !/"[^"]{65,}"/.test(raw), raw)
  assert.ok(Object.keys(JSON.parse(raw)).every(k => ['n', 'b', 'p', 'o', 'r', 's', 'g'].includes(k)))
  assert.equal(JSON.parse(raw).n, '')
})

test('flag in the corner: links from before it open byte for byte; a broken one is left out and the rest opens', () => {
  const old = link({ n: 'Old', b: 'layout:plain', p: { 0: { f: '#c8102e' } }, o: [['star5', 250, 167, 200, 0, '#ffffff']] })
  assert.equal(S.encodeDesign(S.decodeDesign(old)), old)
  const good = ['canton', 250, 167, 500, 0, '', 'real:gb', { cr: 1.497 }]
  for (const bad of [
    ['canton', 250, 167, 500, 0, '', 'real:gb'],                              // no box shape
    ['canton', 250, 167, 500, 0, '', 'real:gb', { cr: 0 }],                   // a box with no height
    ['canton', 250, 167, 500, 0, '', 'real:gb', { cr: '1.5' }],
    ['canton', 250, 167, 500, 0, '', 'layout:plain', { cr: 1.5 }],             // not a flag to put there
    ['canton', 250, 167, 500, 0, '', 'stripes', { cr: 1.5 }],
    ['canton', 250, 167, 500, 0, '', 'https://example.com/x.svg', { cr: 1.5 }],
    ['canton', 250, 167, 500, 0, 'white', 'real:gb', { cr: 1.5 }],            // not a colour
  ]) {
    const out = S.decodeDesign(link({ n: 'X', b: 'layout:plain', p: {}, o: [bad, good] }))
    assert.equal(out.overlays.length, 1, JSON.stringify(bad))
    assert.equal(out.overlays[0].canton.from, 'real:gb')
  }
  // Its colours keep to "#rrggbb" fills and outlines; an outline option is ignored (its colour is its edge line).
  const c = S.decodeDesign(link({ n: 'X', b: 'layout:plain', p: {}, o: [['canton', 250, 167, 500, 0, '', 'real:jp', { cr: 1.5, l: 6, q: { 1: { f: '#007a3d', h: 1, x: 1 }, 2: { f: 'red' }, a: { f: '#000000' } } }]] }))
  assert.deepEqual(c.overlays[0].canton, { from: 'real:jp', cols: { 1: { f: '#007a3d' } } })
  assert.equal(c.overlays[0].outline, undefined)
})

test('flag in the corner: a new flag shape keeps it in the corner, the same share of the flag', () => {
  const o = S.newCanton('real:gb', 667, 'quarter', 5 / 3, 'uk')
  const [shorter] = S.refitOverlays([o], 667, 500)
  assert.equal(shorter.x, 250); assert.equal(shorter.y, 125)
  assert.deepEqual(S.overlaySize(shorter), { w: 500, h: 250 })
  const [taller] = S.refitOverlays([o], 667, 1000)
  assert.equal(taller.y, 250)
  assert.ok(Math.abs(S.overlaySize(taller).h - 500) < 0.01)
  // One moved away from the top keeps its place, scaled with the flag.
  const [away] = S.refitOverlays([{ ...o, y: 400 }], 667, 500)
  assert.ok(Math.abs(away.y - 400 * 500 / 667) < 1e-6)
})

test('flag in the corner: its shapes recolour one by one, and back; only whole part numbers', () => {
  const o = S.newCanton('real:jp', 667, 'quarter', 1.5, 'jp')
  const green = S.pieceSetColour(o, 1, 'f', '#007A3D')
  assert.deepEqual(green.canton.cols, { 1: { f: '#007a3d' } })
  const both = S.pieceSetColour(green, 0, 's', '#000000')
  assert.deepEqual(both.canton.cols, { 0: { s: '#000000' }, 1: { f: '#007a3d' } })
  assert.deepEqual(S.pieceSetColour(S.pieceSetColour(both, 0, 's', null), 1, 'f', null).canton, { from: 'real:jp' })
  for (const i of [-1, 1.5, 100000]) assert.equal(S.pieceSetColour(o, i, 'f', '#000000'), o)
  assert.equal(S.drawnSvg({ ...S.newDesign('layout:plain', 'X'), overlays: [o] }).includes('canton'), false, 'Node-drawn flags (bots) leave it out: its file needs a browser')
})

test('flag in the corner: the Ideas wall never moves, mirrors, swaps or removes it, nor puts a symbol over it', () => {
  const uk = { ...S.newCanton('real:gb', 667, 'quarter', 5 / 3, 'uk'), color: '#ffffff' }
  const star = { id: 'st', kind: 'star7', x: 750, y: 450, size: 160, rot: 0, color: '#ffffff' }
  for (const d of [{ ...S.newDesign('layout:plain', 'Ensign'), overlays: [uk] }, { ...S.newDesign('layout:plain', 'Ensign'), overlays: [uk, star] }]) {
    for (let seed = 1; seed <= 40; seed++) {
      for (const v of V.variations(d, 8, seededRandom(seed))) {
        const c = v.design.overlays.find(o => o.id === 'uk')
        assert.ok(c, `${v.label}: the flag in the corner is still there`)
        assert.equal(c.kind, 'canton'); assert.equal(c.canton.from, 'real:gb')
        if (v.kind !== 'layout') assert.deepEqual([c.x, c.y, c.size, c.rot, c.ratio, !!c.fx], [250, 167, 500, 0, 1.497, false], v.label)
        else assert.equal(c.x, 250, v.label)
        // A symbol added or moved by the riff stays clear of it (Australia's stars sit in the fly and under the corner).
        for (const o of v.design.overlays.filter(x => x.id !== 'uk' && (x.id !== 'st' || x.x !== star.x || x.y !== star.y))) {
          const e = S.overlayExtent(o)
          assert.ok(o.x - e.w / 2 >= 500 - 0.5 || o.y - e.h / 2 >= 334 - 0.5, `${v.label}: a symbol at ${o.x},${o.y} (${e.w.toFixed(0)}×${e.h.toFixed(0)}) runs into it`)
        }
      }
    }
  }
})

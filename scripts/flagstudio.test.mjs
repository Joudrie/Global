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

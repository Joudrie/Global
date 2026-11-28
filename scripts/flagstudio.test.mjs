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

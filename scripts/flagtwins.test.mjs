// Checks for Flag Studio's twin finder (src/utils/flagFingerprint.ts,
// src/utils/flagTwins.ts) and the Design check's meaning hint (src/utils/designCheck.ts).
// Run: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const F = await import(path.join(ROOT, 'src/utils/flagFingerprint.ts'))
const T = await import(path.join(ROOT, 'src/utils/flagTwins.ts'))
const C = await import(path.join(ROOT, 'src/utils/designCheck.ts'))
const S = await import(path.join(ROOT, 'src/utils/flagStudio.ts'))
const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
const { FLAG_FINGERPRINTS } = await import(path.join(ROOT, 'src/data/flagFingerprints.ts'))
const I = await import(path.join(ROOT, 'src/i18n/index.ts'))
const { fullPack } = await import(path.join(ROOT, 'src/i18n/packs.ts'))

const fp = code => T.countryFingerprint(code)
const top = code => T.findTwins(fp(code), 3, [code])[0]

/** RGBA pixels of a flag in `bands` (vertical unless `dir` is "h"), w × h,
 *  optionally with a five-point star of `star.color`, `star.size` of the flag's
 *  height across, in the middle (how the studio adds one), drawn 4× supersampled. */
function bandsPixels(bands, w = F.RASTER_W, h = F.RASTER_H, dir = 'v', star = null) {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.382 : 1; return [Math.cos(a) * r, Math.sin(a) * r] })
  const inStar = (u, v) => { let c = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c } return c }
  const px = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const acc = [0, 0, 0, 0]
    for (let s = 0; s < 16; s++) {
      const fx = (x + ((s % 4) + 0.5) / 4) / w, fy = (y + (Math.floor(s / 4) + 0.5) / 4) / h
      let c = bands[Math.floor((dir === 'v' ? fx : fy) * bands.length)]
      if (star && inStar((fx - 0.5) * 1.5 / (star.size / 2), (fy - 0.5) / (star.size / 2))) c = star.color
      c.forEach((v, k) => { acc[k] += v })
      if (c.length === 3) acc[3] += 255
    }
    px.set(acc.map(v => v / 16), (y * w + x) * 4)
  }
  return px
}
const fingerprint = (...args) => F.fingerprintFromPixels(bandsPixels(...args), F.RASTER_W, F.RASTER_H)

test('every country flag has a fingerprint, and nothing else does', () => {
  assert.deepEqual(Object.keys(FLAG_FINGERPRINTS).sort(), FLAGS.map(f => f.code).sort())
  for (const [code, s] of Object.entries(FLAG_FINGERPRINTS)) {
    const [pal, cells] = s.split('|')
    assert.ok(/^([0-9a-f]{6}){1,16}$/.test(pal), `${code}: palette`)
    assert.equal(cells.length, F.CELLS, `${code}: one digit a cell`)
    assert.ok([...cells].every(d => parseInt(d, 16) < pal.length / 6), `${code}: cells name palette colours`)
  }
})

test('the fingerprints stay small (they load on demand, but on phones)', () => {
  const kb = fs.statSync(path.join(ROOT, 'src/data/flagFingerprints.ts')).size / 1024
  assert.ok(kb < 150, `${kb.toFixed(0)} KB`)
})

test('a flag is 100% like itself, the right way round', () => {
  for (const f of FLAGS) {
    const s = F.similarity(fp(f.code), fp(f.code))
    assert.equal(s.score, 100, f.code)
    assert.equal(s.mirrored, false, f.code)
  }
  const px = bandsPixels([[0, 38, 100], [254, 203, 0], [198, 12, 48]])
  const a = F.fingerprintFromPixels(px, F.RASTER_W, F.RASTER_H)
  assert.equal(F.similarity(a, F.decodeFingerprint(F.encodeFingerprint(a))).score, 100, 'storing a fingerprint keeps it')
})

test('Chad and Romania are each other\'s twins, and so are Indonesia and Monaco', () => {
  for (const [a, b] of [['TD', 'RO'], ['RO', 'TD'], ['ID', 'MC'], ['MC', 'ID']]) {
    const t = top(a)
    assert.equal(t.code, b, `${a}'s twin is ${t.code}`)
    assert.ok(t.score >= 95, `${a}/${b} ${t.score}%`)
    assert.equal(t.mirrored, false)
  }
})

test('a mirrored flag is a twin too: Ireland and Côte d\'Ivoire', () => {
  for (const [a, b] of [['IE', 'CI'], ['CI', 'IE']]) {
    const t = top(a)
    assert.equal(t.code, b)
    assert.equal(t.mirrored, true)
    assert.ok(t.score >= 90, `${a}/${b} ${t.score}%`)
  }
  // The same tricolour back to front: a twin, a little behind the flag itself.
  const fwd = F.fingerprintFromPixels(bandsPixels([[22, 155, 98], [255, 255, 255], [255, 136, 62]]), F.RASTER_W, F.RASTER_H)
  const back = F.fingerprintFromPixels(bandsPixels([[255, 136, 62], [255, 255, 255], [22, 155, 98]]), F.RASTER_W, F.RASTER_H)
  const s = F.similarity(fwd, back)
  assert.equal(s.mirrored, true)
  assert.ok(s.score >= 95 && s.score < 100, `${s.score}%`)
})

test('flags that only share colours, or nothing, score low', () => {
  for (const [a, b] of [['JP', 'BR'], ['DE', 'BE'], ['FR', 'NL'], ['US', 'JP']]) {
    const s = F.similarity(fp(a), fp(b)).score
    assert.ok(s < 40, `${a}/${b} ${s}%`)
  }
})

test('adding a symbol makes a cousin, not a twin, as the Design check promises', () => {
  const chad = [[0, 38, 100], [254, 203, 0], [198, 12, 48]]
  const copy = T.findTwins(fingerprint(chad), 1)[0]
  assert.equal(copy.code, 'TD')
  assert.equal(F.twinVerdict(copy.score), 'copy')
  // The studio's default star: 40% of the flag's height, in the colour that stands out (white).
  const starred = T.findTwins(fingerprint(chad, F.RASTER_W, F.RASTER_H, 'v', { size: 0.4, color: [255, 255, 255] }), 1)[0]
  assert.equal(starred.code, 'TD')
  assert.equal(F.twinVerdict(starred.score), 'related', `Chad with a star: ${starred.score}%`)
  // Changing a colour does it too, unless it lands on another flag (a green
  // hoist makes Mali's, or Guinea's back): Chad with a purple hoist.
  const purple = T.findTwins(fingerprint([[94, 44, 131], [254, 203, 0], [198, 12, 48]]), 1)[0]
  assert.ok(F.twinVerdict(purple.score) !== 'copy', `${purple.code} ${purple.score}%`)
  const green = T.findTwins(fingerprint([[0, 148, 96], [254, 203, 0], [198, 12, 48]]), 1)[0]
  assert.ok(['ML', 'GN'].includes(green.code) && F.twinVerdict(green.score) === 'copy', `${green.code} ${green.score}%`)
  // Real flags a coat of arms apart are related; unrelated ones are distinctive.
  assert.equal(F.twinVerdict(F.similarity(fp('MD'), fp('RO')).score), 'related')
  assert.equal(F.twinVerdict(F.similarity(fp('JP'), fp('BR')).score), 'distinctive')
})

test('the shape doesn\'t count, and see-through pixels are white', () => {
  const tri = [[0, 85, 164], [255, 255, 255], [239, 65, 53]]
  const wide = F.fingerprintFromPixels(bandsPixels(tri, 320, 160), 320, 160)
  const square = F.fingerprintFromPixels(bandsPixels(tri, 150, 150), 150, 150)
  assert.equal(F.similarity(wide, square).score, 100)
  const clear = F.fingerprintFromPixels(bandsPixels([[0, 0, 0, 0]], 48, 32), 48, 32)
  const white = F.fingerprintFromPixels(bandsPixels([[255, 255, 255]], 48, 32), 48, 32)
  assert.ok(F.fingerprintDistance(clear, white) < 1e-6)
})

test('findTwins ranks best first and leaves out what it is told to', () => {
  const ro = T.findTwins(fp('RO'), 3)
  assert.equal(ro[0].code, 'RO')
  assert.equal(ro[0].score, 100)
  assert.equal(ro[1].code, 'TD')
  assert.ok(ro.every((t, i) => i === 0 || t.score <= ro[i - 1].score))
  assert.equal(T.findTwins(fp('RO'), 3, ['ro'])[0].code, 'TD')
  assert.equal(T.findTwins(fp('RO'), 5).length, 5)
})

test('the fingerprints only load on demand: nothing in the main bundle imports them', () => {
  const src = path.join(ROOT, 'src')
  const files = []
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p) } }
  walk(src)
  const importers = files.filter(f => /from ["'][./]*(data\/)?flagFingerprints["']/.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(importers.map(f => path.relative(ROOT, f)), ['src/utils/flagTwins.ts'])
  // flagTwins itself is only ever import()ed or imported for its types.
  const static_ = files.filter(f => /^import (?!type)[^\n]*from ["'][./]*(utils\/)?flagTwins["']/m.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(static_.map(f => path.relative(ROOT, f)), [])
})

test('meaning: a symbol, a motto or a name of your own; the studio\'s own names don\'t count', async () => {
  const d = (over = {}) => ({ ...S.newDesign('layout:plain', 'My flag'), ...over })
  const star = { id: 's', kind: 'star5', x: 500, y: 333, size: 200, rot: 0, color: '#ffffff' }
  assert.equal(C.designMeaning(d()), null)
  assert.equal(C.designMeaning(d({ overlays: [star] })), 'symbol')
  assert.equal(C.designMeaning(d({ overlays: [{ ...star, hidden: true }] })), null, 'a hidden symbol')
  assert.equal(C.designMeaning(d({ overlays: [{ ...star, kind: 'stripe' }] })), null, 'a plain band')
  assert.equal(C.designMeaning(d({ motto: 'Onward' })), 'motto')
  assert.equal(C.designMeaning(d({ motto: '  ' })), null)
  assert.equal(C.designMeaning(d({ name: 'Kingdom of Aldmere' })), 'name')
  for (const n of ['New Chad', 'Sweden + Poland', 'My flag', '']) assert.equal(C.designMeaning(d({ name: n })), null, n)
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 500; i++) {
    const n = S.randomNationName(rand)
    assert.ok(C.isStudioName(n), `Random's "${n}" should count as the studio's name (update RANDOM_NAME in src/utils/designCheck.ts)`)
  }
  // French elides "de" before a vowel: « République d’Ostania » is still Random's.
  I.usePack('fr', await fullPack('fr'))
  try {
    for (const n of ['République d’Ostania', 'Royaume d’Elania', 'République de Valia', 'Grand-duché d’Arora']) assert.ok(C.isStudioName(n), n)
    assert.equal(C.designMeaning(d({ name: 'République d’Aldmere' })), 'name')
  } finally { I.usePack('en', null) }
})

test('an untouched template is still its country\'s flag', () => {
  assert.equal(C.untouchedCountry(S.newDesign('real:ro', 'New Romania')), 'RO')
  assert.equal(C.untouchedCountry(S.newDesign('flag:af', 'New Afghanistan')), 'AF')
  assert.equal(C.untouchedCountry({ ...S.newDesign('real:ro', 'x'), parts: { 0: { f: '#000000' } } }), null)
  assert.equal(C.untouchedCountry({ ...S.newDesign('real:ro', 'x'), ratio: 2 }), null)
  assert.equal(C.untouchedCountry(S.newDesign('layout:plain', 'x')), null)
  assert.equal(C.flagOf('Chad'), "Chad's flag")
  assert.equal(C.flagOf('United States'), "the United States' flag")
  assert.equal(C.flagOf('Netherlands'), "the Netherlands' flag")
})

test('the meaning hint is a hint, and knows a country\'s flag means that country', () => {
  const star = { id: 's', kind: 'star5', x: 500, y: 333, size: 200, rot: 0, color: '#ffffff' }
  assert.deepEqual(C.meaningCheck({ ...S.newDesign('real:ro', 'New Romania'), overlays: [star] }), { ok: true, text: 'Has a symbol to give it meaning' })
  const ro = C.meaningCheck(S.newDesign('real:ro', 'New Romania'))
  assert.equal(ro.ok, false)
  assert.equal(ro.hint, true)
  assert.match(ro.text, /^Hint: Romania's flag has its own meanings/)
  assert.match(C.meaningCheck(S.newDesign('layout:plain', 'My flag')).text, /^Hint: add a symbol/)
})

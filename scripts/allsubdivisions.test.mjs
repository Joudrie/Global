// Flag Map's "All subdivisions" (test site only: src/features.ts →
// allSubdivisionsOn): the switch, what the map fetches for the view and in
// which order (src/flagmap/subs.ts), the control on the screen and its words in
// every language, and, where the region checkouts are here, that every country
// level the switch can show is there and that a tap finds its subdivisions.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')

const F = await src('features.ts')
const S = await src('flagmap/subs.ts')
const { regionOfLevel } = await src('flagmap/dataUrl.ts')
const { buildLayer } = await src('flagmap/build.ts')
const { makeGrid, hitTest } = await src('flagmap/hit.ts')
const { regionDir } = await import('./flagmap/regions.mjs')

const COUNTRIES = JSON.parse(read('public/flagmap/geo/countries.json'))
const FIRST = COUNTRIES.objects.areas.geometries.map(g => ({ id: g.properties.id, kids: g.properties.k ?? null }))

/** A level from its region checkout, or null when that isn't here (CI). */
function regionLevel(key) {
  const r = regionOfLevel(key)
  const dir = r && regionDir(r)
  const f = dir && path.join(dir, 'flagmap/geo', key + '.json')
  return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null
}
const HAVE_REGIONS = !!regionLevel('a1/de')
const regionTest = (name, fn) => test(name, { skip: !HAVE_REGIONS && 'no region checkouts next to the repo (../globalio-map-<region>)' }, fn)

test('the switch: on in dev and on the test site (/Global/), off on globalio.app; ?allsubs= forces it', () => {
  assert.equal(F.allSubdivisionsOn('', false, '/'), false, 'globalio.app: off')
  assert.equal(F.allSubdivisionsOn('', true, '/'), true, 'dev')
  assert.equal(F.allSubdivisionsOn('', false, '/Global/'), true, 'the test site')
  assert.equal(F.allSubdivisionsOn('?allsubs=1', false, '/'), true)
  assert.equal(F.allSubdivisionsOn('?play=flagmap&allsubs=0', true, '/Global/'), false)
  assert.equal(F.allSubdivisionsOn('?allsubs=yes', false, '/'), false, 'only 1 and 0 force it')
  assert.equal(F.ALL_SUBDIVISIONS_TEST(), false, 'no window (node): off')
})

test('a country level is "a1/<cc>": the first level\'s countries that have one, each once', () => {
  assert.equal(S.subKeyOf({ kids: 'a1/us' }), 'a1/us')
  for (const kids of [null, 'c/25', 'a2/IT-25', 'ca/s/3520', 'a1/US', 'a1/usa']) assert.equal(S.subKeyOf({ kids }), null, String(kids))
  const keys = S.subKeys(FIRST)
  assert.equal(new Set(keys).size, keys.length, 'each key once')
  assert.equal(keys.filter(k => k === 'a1/us').length, 1, "the US's three areas share one level")
  assert.ok(keys.length >= 200, `${keys.length} countries with subdivisions`)
  for (const k of keys) assert.ok(regionOfLevel(k), `${k} is served from a region site (dataUrl.ts)`)
  // Every country with a level below it has it as a1/… (the switch can show them all).
  for (const a of FIRST) if (a.kids) assert.equal(S.subKeyOf(a), a.kids, a.id)
})

test('onScreen: the part of a box in view, in CSS px', () => {
  const view = [0, 0, 100, 50]
  assert.equal(S.onScreen([10, 10, 20, 20], view, 2), 20)
  assert.equal(S.onScreen([90, 40, 110, 60], view, 1), 10, 'only the part in view')
  assert.equal(S.onScreen([200, 0, 210, 10], view, 1), 0, 'out of view')
  assert.equal(S.onScreen([0, 60, 10, 70], view, 1), 0)
})

const area = (id, kids, size, flag = null) => ({ id, kids, box: [0, 0, size, size], flag: flag && { url: flag } })

test('pickLevels: the countries in view big enough to see, biggest first, each once, none loaded or under way', () => {
  const areas = [area('us', 'a1/us', 3), area('fr', 'a1/fr', 30), area('us', 'a1/us', 50), area('mc', 'a1/mc', 2), area('fo', null, 40), area('de', 'a1/de', 30), area('it', 'a1/it', 10)]
  const seen = a => a.box[2] // the box's size is its size on screen here
  assert.deepEqual(S.pickLevels(areas, seen, () => false), ['a1/us', 'a1/de', 'a1/fr', 'a1/it'], 'biggest first (ties A–Z); Monaco too small; the Faroes have none')
  assert.deepEqual(S.pickLevels(areas, seen, k => k === 'a1/de'), ['a1/us', 'a1/fr', 'a1/it'])
  assert.deepEqual(S.pickLevels(areas, () => 0, () => false), [], 'nothing in view')
  assert.ok(S.MIN_COUNTRY_PX >= 2 && S.LEVELS_AT_ONCE >= 1 && S.LEVELS_AT_ONCE <= 4)
})

test('pickFlags: the subdivisions\' flags in view big enough to see, biggest first, each image once', () => {
  const areas = [area('a', null, 40, 'f/a.webp'), area('b', null, 3, 'f/b.webp'), area('c', null, 20, 'f/c.svg'), area('d', null, 60), area('e', null, 10, 'f/a.webp')]
  const seen = a => a.box[2]
  assert.deepEqual(S.pickFlags(areas, seen, () => false), [{ url: 'f/a.webp', size: 40 }, { url: 'f/c.svg', size: 20 }])
  assert.deepEqual(S.pickFlags(areas, seen, u => u === 'f/a.webp').map(f => f.url), ['f/c.svg'], 'loaded ones left out')
  assert.ok(S.FLAGS_AT_ONCE >= 2 && S.FLAGS_AT_ONCE <= 12, 'a few images at a time')
})

test('progress: how many of the countries in view are done', () => {
  assert.deepEqual(S.progress(['a1/us', 'a1/fr', 'a1/de'], k => k !== 'a1/fr'), { done: 2, total: 3 })
  assert.deepEqual(S.progress([], () => false), { done: 0, total: 0 })
})

test('the engine draws and hit-tests the country levels it loads for the switch', () => {
  const e = read('src/flagmap/engine.ts')
  assert.match(e, /setAllSubs\(on: boolean\)/)
  assert.match(e, /this\.subAt\(a, mx, my\)/, 'a tap on a subdivision on the world level opens its card')
  assert.match(e, /this\.subsShown\(hidden\)/, 'drawn over the world level, flat and globe')
  assert.match(e, /globeFills\(l, dim, null, true/, 'on the globe too')
  assert.match(e, /kind === "sub" \? SUB_ALPHA/, 'subdivision borders lighter')
  assert.match(e, /world \? "country" : "level"/, 'country borders stronger over them')
  // A subdivision without a flag (or one not loaded yet) shows its country's flag: never plain land or a blank.
  assert.match(e, /if \(t \|\| !sub\) drawArea\(ar, ai, t\)/)
})

test('the control: one switch beside Map / Globe, only where the feature is on, its words in every language', async () => {
  const s = read('src/components/FlagMapScreen.tsx')
  assert.match(s, /ALL_SUBDIVISIONS_TEST\(\) && \(/)
  assert.match(s, /aria-pressed=\{allSubs\}/)
  assert.match(s, /t\("All subdivisions"\)/)
  assert.match(s, /t\("Loading subdivisions…"\)/)
  assert.doesNotMatch(s, /[\u{1F300}-\u{1FAFF}]/u, 'no emoji')
  for (const lang of ['de', 'es', 'pt', 'fr', 'it', 'pl']) {
    const part = read(`src/i18n/${lang}/games-d.ts`)
    for (const key of ['All subdivisions', 'Loading subdivisions…']) assert.ok(part.includes(`"${key}":`), `${lang}: ${key}`)
  }
})

regionTest('every country level the switch can show is in its region checkout', () => {
  const missing = S.subKeys(FIRST).filter(k => !regionLevel(k))
  assert.deepEqual(missing, [])
})

regionTest('a tap finds each subdivision of a few countries (as the engine hit-tests them), inside its country', () => {
  const world = buildLayer(COUNTRIES)
  for (const cc of ['de', 'us', 'fr', 'pl', 'br']) {
    const layer = { key: `a1/${cc}`, ...buildLayer(regionLevel(`a1/${cc}`)) }
    const grid = makeGrid(layer)
    const country = world.areas.filter(a => a.id === cc)
    const box = country.reduce((b, a) => [Math.min(b[0], a.box[0]), Math.min(b[1], a.box[1]), Math.max(b[2], a.box[2]), Math.max(b[3], a.box[3])], [Infinity, Infinity, -Infinity, -Infinity])
    let found = 0
    for (const a of layer.areas) {
      if (!a.label) continue
      const hit = hitTest(layer, grid, a.label[0], a.label[1])
      if (hit?.id === a.id) found++
      // Fitted to the country as the map draws it: its label inside the country's box (islands far
      // off the coast, Trindade's or Ouessant's, may reach past it; its main land doesn't).
      const m = Math.max(box[2] - box[0], box[3] - box[1]) * 0.02
      const [x, y] = a.label
      assert.ok(x >= box[0] - m && x <= box[2] + m && y >= box[1] - m && y <= box[3] + m, `${cc}: ${a.id} inside its country`)
    }
    assert.ok(found >= layer.areas.filter(a => a.label).length * 0.9, `${cc}: ${found} of ${layer.areas.length} found by a tap on their label`)
  }
})

// Daily Dig (test site only: src/features.ts → DAILY_DIG_TEST): the question
// bank holds together (every answer is a country or a Codex flag that's on
// disk, every question has its text, every note is marked for translation),
// the day's five questions follow the rules, typed answers are read right,
// and the game is wired in only where its switch is on.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const src = f => import(path.join(ROOT, 'src', f))

globalThis.matchMedia ??= () => ({ matches: false })
const G = await src('dailydig/game.ts')
const T = await src('dailydig/text.ts')
const BANK = JSON.parse(read('src/dailydig/bank.json'))

test('every answer is a country or a Codex flag, with its picture on disk', () => {
  const known = id => BANK.countries[id] || BANK.ent[id]
  for (const q of BANK.qs) {
    for (const [id, p] of Object.entries(q.s)) {
      assert.ok(known(id), `${q.k}: ${id}`)
      assert.ok([10, 25, 50, 75, 100].includes(p), `${q.k}: ${id} scores ${p}`)
    }
    for (const id of q.grey ?? []) { assert.ok(known(id), `${q.k} grey ${id}`); assert.ok(!q.s[id], `${q.k}: ${id} both scored and too close to call`) }
  }
  for (const code of Object.keys(BANK.countries)) assert.ok(fs.existsSync(path.join(ROOT, 'public/flags', `${code.toLowerCase()}.svg`)), code)
  for (const [id, [name, aliases, , url]] of Object.entries(BANK.ent)) {
    assert.ok(name && aliases.length, id)
    assert.match(url, /^\/(cf|flags)\//, id)
    assert.ok(fs.existsSync(path.join(ROOT, 'public', url)), `${id}: ${url}`)
  }
})

test('every question has its text, and every note is marked for translation', () => {
  const notes = new Set(T.NOTES), near = new Set(T.NEAR), kinds = new Set(T.KINDS)
  for (const q of BANK.qs) {
    assert.ok(T.QUESTIONS[q.k]?.q && T.QUESTIONS[q.k]?.h, q.k)
    for (const n of Object.values(q.n ?? {})) assert.ok(notes.has(n), `${q.k} note: ${n}`)
    for (const n of Object.values(q.near ?? {})) assert.ok(near.has(n), `${q.k} near: ${n}`)
    assert.ok(q.src.every(s => ['countries', 'regions', 'vanished', 'territories', 'us', 'jp', 'separatist'].includes(s)), q.k)
  }
  for (const [id, [, , kind]] of Object.entries(BANK.ent)) {
    assert.ok(kinds.has(kind) || /^Region of /.test(kind) || /^(medieval|\d)/.test(kind), `${id}: ${kind}`)
  }
})

test('five questions a day: two flag, one open, one geography or trivia, one from the Codex (never first or second)', () => {
  const kinds = { flag: 0, open: 0, geo: 0, codex: 0 }
  for (let d = 1; d <= 60; d++) {
    const day = `2027-01-${String((d % 28) + 1).padStart(2, '0')}`
    const qs = G.pickQuestions(BANK.qs, G.seedOf(day), d, d > 30 ? 3 : 0)
    assert.equal(qs.length, 5)
    assert.equal(new Set(qs.map(q => q.k)).size, 5, day)
    const n = k => qs.filter(q => k.includes(q.kind)).length
    assert.equal(n(['flag']), 2); assert.equal(n(['open']), 1); assert.equal(n(['geo', 'trivia']), 1); assert.equal(n(['codex']), 1)
    assert.ok(qs.findIndex(q => q.kind === 'codex') >= 2, day)
    kinds.codex++
  }
  // The Codex question goes round every section in turn.
  const seen = new Set(Array.from({ length: 5 }, (_, i) => G.pickQuestions(BANK.qs, 1, i).find(q => q.kind === 'codex').k))
  assert.equal(seen.size, BANK.qs.filter(q => q.kind === 'codex').length)
  // The same day always gets the same questions.
  assert.deepEqual(G.pickQuestions(BANK.qs, 99, 7).map(q => q.k), G.pickQuestions(BANK.qs, 99, 7).map(q => q.k))
})

test('typed answers: names, aliases, near spellings and the question\'s own pools', () => {
  const PK = G.buildPools(BANK)
  const dict = pools => { const D = {}; for (const p of new Set(['countries', ...pools])) for (const [k, ids] of Object.entries(PK[p] ?? {})) for (const i of ids) (D[k] ??= []).includes(i) || D[k].push(i); return D }
  const countries = dict([]), vanished = dict(['vanished'])
  assert.deepEqual(G.lookup('Germany', countries), { c: ['DE'] })
  assert.deepEqual(G.lookup('  the Netherlands ', countries), { c: ['NL'] })
  assert.deepEqual(G.lookup('USA', countries), { c: ['US'] })
  assert.deepEqual(G.lookup('germny', countries), { s: ['DE'] })
  assert.equal(G.lookup('zzzz', countries), null)
  const pr = G.lookup('Prussia', countries)
  assert.ok(![...(pr?.c ?? []), ...(pr?.s ?? [])].includes('h:prussia'), 'a country question never takes a vanished state')
  assert.deepEqual(G.lookup('Prussia', vanished), { c: ['h:prussia'] })
  const yu = G.lookup('Yugoslavia', vanished).c
  assert.equal(yu[0], 'h:sfr-yugoslavia', 'plain "Yugoslavia" is the socialist one')
  const isC = c => !!BANK.countries[c]
  const vq = BANK.qs.find(q => q.k === 'vanished')
  assert.equal(G.choose(['h:prussia'], vq, isC), 'h:prussia')
  // A name that is a country and a region scores as whichever the question wants.
  const region = BANK.qs.find(q => q.k === 'region')
  const georgia = dict(region.pools)['georgia']
  if (georgia?.length > 1) assert.ok(region.s[G.choose(georgia, region, isC)], 'Georgia the US state on a region question')
})

test('depth: 500 points is the centre of the Earth', () => {
  assert.equal(G.kmForPoints(0), 0)
  assert.equal(Math.round(G.kmForPoints(500)), 6371)
  assert.ok(G.kmForPoints(100) < G.kmForPoints(250))
  assert.equal(G.digNumber(new Date(2026, 11, 1)), 1)
  assert.equal(G.digNumber(new Date(2026, 11, 14, 23, 59)), 14)
  assert.equal(G.dayOf(new Date(2026, 0, 5)), '2026-01-05')
})

test('test site only: off on globalio.app, in no list there, wired in where it is on', async () => {
  const F = await src('features.ts')
  const R = await src('ui/registry.ts')
  assert.equal(F.dailyDigOn('', false, '/'), false)
  assert.equal(F.dailyDigOn('', false, '/Global/'), true)
  assert.equal(F.dailyDigOn('', true, '/'), true)
  assert.equal(F.dailyDigOn('?dig=1', false, '/'), true)
  assert.equal(F.dailyDigOn('?dig=0', false, '/Global/'), false)
  assert.equal(F.DAILY_DIG_TEST(), false, 'no window (the tests): off')
  assert.ok(!R.REGISTRY.some(e => e.id === 'dailydig'))
  assert.equal(R.currentId('dailydig'), null)
  assert.equal(R.DAILY_DIG_ENTRY.id, 'dailydig')
  assert.match(read('src/ui/registry.ts'), /\{ id: "flaggrid",[^\n]+\n {2}\.\.\.\(DAILY_DIG_TEST\(\) \? \[DAILY_DIG_ENTRY\] : \[\]\),/, 'right after Flag Grid')
  const app = read('src/App.tsx')
  assert.match(app, /const DailyDigScreen = lazy\(\(\) => import\("\.\/components\/DailyDigScreen"\)\)/, 'its own chunk')
  assert.match(app, /\{DAILY_DIG_ON && screen === "dailydig" && <DailyDigScreen /)
  assert.match(read('src/components/icons.tsx'), /dailydig: Pickaxe,/)
  assert.match(read('src/components/GamePoster.tsx'), /case "dailydig":/)
  assert.match(read('src/components/DailyDigScreen.tsx'), /bank\.json\?url/, 'the bank is fetched as its own file, not bundled')
})

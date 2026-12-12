// The Mega Codex's search (src/utils/megaSearch.ts; the wall in components/CodexScreen.tsx).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const { foldName, megaIndex, megaSearch, MIN_QUERY, MAX_RESULTS } = await src('utils/megaSearch.ts')
const titles = (list, q, max) => megaSearch(megaIndex(list), foldName(q), max).hits.map(f => f.title)

test('names are folded: lowercase, no accents, letters Unicode leaves whole, punctuation as spaces', () => {
  assert.equal(foldName('Zürich'), 'zurich')
  assert.equal(foldName('Łódź'), 'lodz')
  assert.equal(foldName('São Tomé and Príncipe'), 'sao tome and principe')
  assert.equal(foldName('Straße'), 'strasse')
  assert.equal(foldName('Øresund'), 'oresund')
  assert.equal(foldName('Đakovo'), 'dakovo')
  assert.equal(foldName('Þingeyri'), 'thingeyri')
  assert.equal(foldName("'Full sun' flag"), 'full sun flag')
  assert.equal(foldName('Saint-Étienne (Loire, France)'), 'saint etienne loire france')
})

test('results: names that start with it, then a word that does, then anywhere, then the place; each A–Z', () => {
  const list = [
    { title: 'Embolo' }, { title: 'Santa Cruz (Bolivia)' }, { title: 'Bolzano' }, { title: 'Xyz', where: 'Bolívar County' },
    { title: 'Ábol' }, { title: 'Lake Bolivar' }, { title: 'Bolivia' }, { title: 'Nothing here' },
  ]
  assert.deepEqual(titles(list, 'bol'), ['Bolivia', 'Bolzano', 'Lake Bolivar', 'Santa Cruz (Bolivia)', 'Ábol', 'Embolo', 'Xyz'])
  // Accents count for nothing, typed or in the name, and A–Z ignores them too.
  assert.deepEqual(titles([{ title: 'Zug' }, { title: 'Zürich' }, { title: 'Zurgena' }], 'ZÜR'), ['Zurgena', 'Zürich'])
  assert.deepEqual(titles([{ title: 'Łódź' }, { title: 'Aleksandrów Łódzki' }], 'lodz'), ['Łódź', 'Aleksandrów Łódzki'])
  // More than one word, as typed.
  assert.deepEqual(titles([{ title: 'San Juan' }, { title: 'San José' }, { title: 'Sant Joan' }, { title: 'Santa Ana' }], 'san j'), ['San José', 'San Juan'])
  // A flag found by its name and its place is listed once, by its name.
  assert.deepEqual(titles([{ title: 'London', where: 'England' }, { title: 'Camden', where: 'Greater London, England' }], 'lond'), ['London', 'Camden'])
})

test('a name in the player\'s language finds the flag', () => {
  const index = megaIndex([{ title: 'Austria' }, { title: 'Australia' }], f => (f.title === 'Austria' ? ['Österreich', 'Oesterreich'] : []))
  assert.deepEqual(megaSearch(index, foldName('österr')).hits.map(f => f.title), ['Austria'])
  assert.deepEqual(megaSearch(index, foldName('oesterr')).hits.map(f => f.title), ['Austria'])
  assert.deepEqual(megaSearch(index, foldName('aust')).hits.map(f => f.title), ['Australia', 'Austria'])
})

test('nothing under two letters; at most 200 shown, all of them counted', () => {
  assert.equal(MIN_QUERY, 2)
  assert.equal(MAX_RESULTS, 200)
  const list = Array.from({ length: 500 }, (_, i) => ({ title: `Name ${String(499 - i).padStart(3, '0')}` }))
  const index = megaIndex(list)
  assert.deepEqual(megaSearch(index, 'n'), { hits: [], total: 0 })
  const { hits, total } = megaSearch(index, 'na')
  assert.equal(total, 500)
  assert.equal(hits.length, 200)
  assert.equal(hits[0].title, 'Name 000')
  assert.equal(hits[199].title, 'Name 199')
  // The cap counts across the groups: the best group fills it first.
  const mixed = megaIndex([...list, { title: 'A name' }])
  assert.equal(megaSearch(mixed, 'na').hits.at(-1).title, 'Name 199')
  assert.equal(megaSearch(mixed, 'na').total, 501)
  assert.equal(megaSearch(mixed, 'na', 1000).hits.at(-1).title, 'A name')
})

test('the Mega Codex searches every flag on its wall', async () => {
  const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
  const index = megaIndex(ALL_FLAGS_AZ)
  assert.equal(index.items.length, ALL_FLAGS_AZ.length)
  const find = q => megaSearch(index, foldName(q)).hits.map(f => f.title)
  assert.ok(find('zur').includes('Zürich') || find('zur').includes('Zurich'), 'Zürich')
  assert.ok(find('lond').includes('London'), 'London')
  assert.ok(find('germany').includes('Germany'), 'Germany')
  // A state's or a city's country is searched too, after the names.
  assert.ok(ALL_FLAGS_AZ.some(f => f.where === 'United States'))
  // The wall: two letters, typing settled, the field the Codex's own.
  const codex = fs.readFileSync(path.join(ROOT, 'src/components/CodexScreen.tsx'), 'utf8')
  assert.match(codex, /const MEGA_DEBOUNCE_MS = 150/)
  assert.match(codex, /const searching = query\.length >= MIN_QUERY/)
  assert.match(codex, /className="field-box flex items-center gap-2 px-3 rounded-xl"/)
  assert.match(codex, /enterKeyHint="search"/)
})

test('a former state is found by its other names too (historicalFlags.ts → aka), on the wall and in the Codex search', async () => {
  const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
  // As the wall builds it in English: a flag's other names are its aka.
  const index = megaIndex(ALL_FLAGS_AZ, f => f.aka ?? [])
  const find = q => megaSearch(index, foldName(q)).hits.map(f => f.title)
  for (const q of ['Almohad', 'almohads', 'Almohad Caliphate', 'Muwahhids']) assert.ok(find(q).includes('Almohad Caliphate'), q)
  assert.ok(find('Sassanid').includes('Sasanian Empire'), 'Sassanid')
  assert.ok(find('Kashgaria').includes('Yettishar'), 'Kashgaria')
  const codex = fs.readFileSync(path.join(ROOT, 'src/components/CodexScreen.tsx'), 'utf8')
  assert.match(codex, /const aka = f\.aka \?\? \[\]\n\s*if \(lang\(\) === 'en'\) return aka/, 'the wall searches aka in English')
  assert.match(codex, /aka\[i\]\?\.some\(n => n\.includes\(q\)\)/, 'the Codex search matches aka')
})

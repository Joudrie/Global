// The Mega Codex's filters, Era and Theme tags, A–Z bar and ranking tiers
// (test site only: src/features.ts → MEGA_FILTERS_TEST; the tags are
// src/data/megaTags.ts, the panel src/components/MegaFilters.tsx, the wall
// src/components/CodexScreen.tsx → MegaCodexWall).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')

const { megaFiltersOn, MEGA_FILTERS_TEST } = await src('features.ts')
const { FLAGS } = await src('data/flags.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
const { withProposals } = await src('data/flagProposals.ts')
const { withGreekLife } = await src('data/greekLife.ts')
const { IDENTITY_FLAGS } = await src('data/identityFlags.ts')
const K = await src('data/megaKinds.ts')
const P = await src('data/megaPlaces.ts')
const T = await src('data/megaTags.ts')
const S = await src('utils/megaSearch.ts')

// The wall as the test site builds it before the towns arrive: every flag, the proposals and Greek Life's.
const ALL = withGreekLife(withProposals(ALL_FLAGS_AZ))
const TAGS = T.buildMegaTags(ALL)
const INDEX = S.megaIndex(ALL, undefined, K.rankOf)
const titlesOf = mask => ALL.filter((_, i) => T.hasBit(mask, i)).map(f => f.title)
const find = title => { const f = ALL.find(x => x.title === title); assert.ok(f, title); return f }

test('the switch: on in dev and on the test site (/Global/), off on globalio.app; ?filters= forces it', () => {
  assert.equal(megaFiltersOn('', false, '/'), false)
  assert.equal(megaFiltersOn('', true, '/'), true)
  assert.equal(megaFiltersOn('', false, '/Global/'), true)
  assert.equal(megaFiltersOn('?filters=0', true, '/Global/'), false)
  assert.equal(megaFiltersOn('?filters=1', false, '/'), true)
  assert.equal(MEGA_FILTERS_TEST(), false, 'no window (the tests): off')
  // Everything new in the wall waits on it, and the search ranks by kind only with it on.
  const codex = read('src/components/CodexScreen.tsx')
  assert.match(codex, /const FILTERS = MEGA_FILTERS_TEST\(\)/)
  assert.match(codex, /megaIndex\(all, megaOtherNames, FILTERS \? rankOf : undefined\)/)
  assert.match(codex, /\{FILTERS \? \(/, 'the bar with the letters and Filters only with the switch on')
})

test('every country (and Antarctica) has a continent and a region; the table names only known places', () => {
  const regions = new Set(T.REGIONS.map(r => r.id))
  for (const f of FLAGS) {
    const { continents, regions: rs } = T.countryPlaces(f.code)
    assert.ok(continents.length > 0 && continents.every(Boolean), `${f.code}: a continent`)
    assert.ok(rs.length > 0, `${f.code}: a region`)
    for (const r of rs) assert.ok(regions.has(r), `${f.code}: ${r}`)
  }
  assert.equal(Object.keys(T.COUNTRY_PLACES).length, FLAGS.length + 1)
  assert.deepEqual(T.countryPlaces('AQ'), { continents: ['antarctica'], regions: [] })
  assert.deepEqual(T.countryPlaces('RU').regions.sort(), ['eastern-europe', 'siberia'])
  assert.deepEqual(T.countryPlaces('KZ').regions, ['central-asia'])
  assert.deepEqual(T.countryPlaces('EG').continents.sort(), ['africa', 'middle-east'])
  assert.deepEqual(T.countryPlaces('TR').continents.sort(), ['asia', 'europe', 'middle-east'])
  // Every region is in some country's line, so no chip is empty.
  const used = new Set(FLAGS.flatMap(f => T.countryPlaces(f.code).regions))
  assert.deepEqual(T.REGIONS.filter(r => !used.has(r.id)).map(r => r.id), [])
})

test('the hand-checked places of flags with no country of their own point at real countries and places', () => {
  const places = new Set([...T.CONTINENTS.map(c => c.id), ...T.REGIONS.map(r => r.id)])
  const codes = new Set([...FLAGS.map(f => f.code), 'AQ'])
  const ids = new Set(IDENTITY_FLAGS.map(f => f.id))
  for (const f of ALL) {
    for (const c of f.cc ?? []) assert.ok(codes.has(c), `${f.title}: ${c}`)
    for (const p of f.at ?? []) assert.ok(places.has(p), `${f.title}: ${p}`)
  }
  for (const id of IDENTITY_FLAGS.map(f => f.id)) assert.ok(ids.has(id))
  assert.deepEqual(P.identityPlace('sakha'), { cc: ['RU'], at: ['siberia'] })
  assert.deepEqual(P.identityPlace('pride-6'), {})
  for (const list of Object.values(P.PLACE_AT)) for (const p of list) assert.ok(places.has(p), p)
  // Every flag has a kind, and a key naming its source.
  assert.deepEqual(ALL.filter(f => !f.kind || !f.key).map(f => f.title), [])
  assert.equal(new Set(ALL.map(f => f.key)).size, ALL.length, 'keys are unique')
})

test('choices: OR within a group, AND across groups, Continent OR Region, Design parts AND', () => {
  const mask = sel => T.selectionMask(TAGS, sel)
  const count = sel => T.countBits(mask(sel))
  const both = (a, b) => ALL.filter((_, i) => T.hasBit(a, i) && T.hasBit(b, i)).length
  const either = (a, b) => ALL.filter((_, i) => T.hasBit(a, i) || T.hasBit(b, i)).length
  assert.equal(T.selectionMask(TAGS, {}), null, 'nothing picked: every flag')
  const ca = mask({ region: ['central-asia'] }), cau = mask({ region: ['caucasus'] }), hist = mask({ type: ['historical'] })
  assert.equal(count({ region: ['central-asia', 'caucasus'] }), either(ca, cau))
  assert.equal(count({ region: ['central-asia'], type: ['historical'] }), both(ca, hist))
  const africa = mask({ continent: ['africa'] })
  assert.equal(count({ continent: ['africa'], region: ['central-asia'] }), either(africa, ca))
  const nordic = mask({ design: ['layout:nordic'] }), red = mask({ design: ['color:red'] }), blue = mask({ design: ['color:blue'] })
  assert.equal(count({ design: ['layout:nordic', 'color:red'] }), both(nordic, red))
  assert.equal(count({ design: ['color:red', 'color:blue'] }), either(red, blue))
  assert.ok(titlesOf(nordic).includes('Denmark') && titlesOf(nordic).includes('Finland'))
  assert.ok(!titlesOf(nordic).includes('Germany'))
})

test('"Central Asia" + "Historical state": Khiva and Bukhara, never Kazakhstan\'s flag today', () => {
  const titles = titlesOf(T.selectionMask(TAGS, { region: ['central-asia'], type: ['historical'] }))
  for (const t of ['Khanate of Khiva', 'Emirate of Bukhara', 'Kazakh SSR']) assert.ok(titles.includes(t), t)
  assert.ok(!titles.includes('Kazakhstan'))
  assert.ok(!titles.includes('France'))
})

test('"Soviet Union" (Theme) + "Central Asia": the five Central Asian SSRs', () => {
  const titles = titlesOf(T.selectionMask(TAGS, { region: ['central-asia'], theme: ['soviet-union'] }))
  for (const t of ['Uzbek SSR', 'Kazakh SSR', 'Kirghiz SSR', 'Tajik SSR', 'Turkmen SSR']) assert.ok(titles.includes(t), t)
  assert.ok(!titles.includes('Ukrainian SSR'), 'not a Central Asian republic')
  const theme = TAGS.groups.find(g => g.spec.id === 'theme')
  assert.ok(theme && !theme.spec.startsOpen && theme.options.length > 20)
  assert.deepEqual(TAGS.groups.map(g => g.spec.id), ['continent', 'region', 'country', 'type', 'era', 'theme', 'design'])
})

test('eras: every era a flag\'s years overlap; flags in use today are "Today"', () => {
  assert.deepEqual(K.parseYears('1511–1920'), [1511, 1920])
  assert.deepEqual(K.parseYears('medieval–1868'), [1000, 1868])
  assert.deepEqual(K.parseYears('1300s–present'), [1300, K.PRESENT])
  assert.deepEqual(K.parseYears('independent 1856–77, 1881–1902'), [1856, 1902])
  assert.deepEqual(K.parseYears('existed 1910–1961, flag shown used 1928–1961'), [1928, 1961])
  assert.deepEqual(K.parseYears('12th century-1857; de jure until 1914'), [1100, 1914])
  assert.equal(K.parseYears('de facto independent'), null)
  // Khiva's khanate, 1511–1920 in the data: from 1500 to between the wars (not Medieval: it began after 1500).
  assert.deepEqual(T.erasOf(find('Khanate of Khiva').years), ['early-modern', '1800s', 'ww1', 'interwar'])
  assert.deepEqual(T.erasOf(find('Soviet Union').years), ['interwar', 'ww2', 'cold-war'])
  assert.deepEqual(T.erasOf(find('Kazakhstan').years), ['today'])
  assert.deepEqual(T.erasOf(find('Bavaria').years), ['today'], 'a state today')
  assert.deepEqual(T.erasOf([1000, K.PRESENT]), ['medieval', 'early-modern', '1800s', 'ww1', 'interwar', 'ww2', 'cold-war', 'post-cold-war', 'today'])
  // A flag retired since 1992 (Libya's green flag, 1977–2011) is "After the Cold War", not in no era.
  assert.deepEqual(T.erasOf([1977, 2011]), ['cold-war', 'post-cold-war'])
  assert.deepEqual(T.erasOf(undefined), [])
  const era = TAGS.groups.find(g => g.spec.id === 'era')
  assert.equal(era.spec.startsOpen, false)
})

test('ranking tiers: "France" shows France, its past flags, its regions, Paris, other cities, then towns', () => {
  assert.ok(K.KIND_TIER.country < K.KIND_TIER.historical && K.KIND_TIER.historical < K.KIND_TIER.subdivision)
  assert.ok(K.KIND_TIER.subdivision < K.KIND_TIER.city && K.KIND_TIER.city < K.KIND_TIER.people && K.KIND_TIER.micronation < K.KIND_TIER.town)
  const town = { title: 'Fontainebleau', url: '/x.webp', fact: '', where: 'Seine-et-Marne, Île-de-France, France', key: 'town:c/1:fb', kind: 'town', cc: ['FR'] }
  const list = [...ALL, town]
  const hits = S.megaSearch(S.megaIndex(list, undefined, K.rankOf), S.foldName('France'), Infinity).hits
  assert.equal(hits[0].title, 'France')
  const at = title => hits.findIndex(f => f.title === title)
  const kinds = hits.map(f => f.kind)
  const last = kind => kinds.lastIndexOf(kind), first = kind => kinds.indexOf(kind)
  assert.ok(last('country') < first('historical') && last('historical') < first('subdivision'))
  assert.ok(last('subdivision') < at('Paris') && at('Paris') === first('city'), 'Paris first of the cities')
  assert.ok(last('city') < at('Fontainebleau'))
  assert.ok(at('Kingdom of France') > 0 && at('Île-de-France') > 0)
  // Without tiers (the switch off), the search is as before: A–Z within each match group.
  const plain = S.megaSearch(S.megaIndex(list), S.foldName('France')).hits.map(f => f.title)
  assert.equal(plain[0], 'France')
  assert.ok(plain.indexOf('Fontainebleau') < plain.indexOf('Paris'), 'no tiers: places A–Z')
})

test('the Apply count is the number of results, all of them, with and without a search', () => {
  const cases = [
    [{ region: ['central-asia'], type: ['historical'] }, ''],
    [{ continent: ['europe'] }, ''],
    [{ continent: ['europe'] }, S.foldName('saint')],
    [{ type: ['city'], design: ['color:red'] }, S.foldName('san')],
    [{ country: ['FR'] }, ''],
    [{ era: ['ww2'] }, ''],
  ]
  for (const [sel, q] of cases) {
    const mask = T.selectionMask(TAGS, sel)
    const shown = T.filterFlags(INDEX, mask, q)
    assert.equal(T.countFlags(TAGS, INDEX, mask, q), shown.total, JSON.stringify(sel) + q)
    assert.equal(shown.hits.length, shown.total, 'no cap')
    if (!q) assert.equal(shown.total, T.countBits(mask))
  }
  assert.ok(T.filterFlags(INDEX, T.selectionMask(TAGS, { continent: ['europe'] }), '').total > S.MAX_RESULTS, 'more than the search shows')
  // Filtered results, nothing typed: by tier, then A–Z.
  const fr = T.filterFlags(INDEX, T.selectionMask(TAGS, { country: ['FR'] }), '').hits
  assert.equal(fr[0].title, 'France')
  const ranks = fr.map(K.rankOf)
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b))
})

test('Design tags come from the Flag Identifier\'s lines and are up to date', async () => {
  const { render, OUT } = await import(path.join(ROOT, 'scripts/megadesign.mjs'))
  assert.equal(fs.readFileSync(OUT, 'utf8'), render(),
    'run: node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/megadesign.mjs')
  assert.ok(T.designOf({ key: 'country:DK' }).includes('layout:nordic'))
  assert.ok(T.designOf({ key: 'country:FR' }).includes('layout:tricolor'))
  assert.ok(!T.designOf({ key: 'country:GR' }).includes('layout:tricolor'))
  assert.ok(TAGS.designed > 3000, 'most of the wall is described')
  assert.deepEqual(TAGS.groups.find(g => g.spec.id === 'design').spec.subs.map(s => s[0]), ['layout', 'symbol', 'color'])
})

test('Counties & Towns\' flags carry their country and kind', async () => {
  const { townTree, withTownFlags } = await src('flagmap/codexIndex.ts')
  const rows = [
    ['a1/fr', -1, 'fr', [['idf', 'Île-de-France', 'idf.webp']]],
    ['c/1', 0, 'idf', [['fb', 'Fontainebleau', 'fb.webp']]],
    ['a1/pr', -1, 'pr', [['sj', 'San Juan', 'sj.webp']]],
  ]
  const tree = townTree(rows, { countries: [{ id: 'fr', n: 'France', k: 'a1/fr' }, { id: 'pr', n: 'Puerto Rico', k: 'a1/pr', t: 1 }], counts: {} })
  const out = withTownFlags([], tree, '/')
  const fb = out.find(f => f.title === 'Fontainebleau'), sj = out.find(f => f.title === 'San Juan')
  assert.equal(fb.kind, 'town')
  assert.deepEqual(fb.cc, ['FR'])
  assert.equal(fb.key, 'town:c/1:fb')
  assert.deepEqual([sj.cc, sj.at], [['US'], ['caribbean']])
  const tags = T.buildMegaTags(out)
  assert.equal(T.countBits(T.selectionMask(tags, { type: ['town'], region: ['caribbean'] })), 1)
})

test('the A–Z bar: "#", then A–Z; accents file under their letter; every letter a labelled button', () => {
  assert.deepEqual(S.MEGA_LETTERS, ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])
  assert.equal(S.letterOf('Évora'), 'E')
  assert.equal(S.letterOf('Łódź'), 'L')
  assert.equal(S.letterOf('Øresund'), 'O')
  assert.equal(S.letterOf("'Full sun' flag"), 'F')
  assert.equal(S.letterOf('1st Division'), '#')
  assert.equal(S.letterOf('Ελλάδα'), '#')
  const codex = read('src/components/CodexScreen.tsx')
  assert.match(codex, /aria-label=\{l === '#' \? t\('Jump to names that start with a digit or another alphabet'\) : t\('Jump to \{letter\}', \{ letter: l \}\)\}/)
  assert.match(codex, /disabled=\{off\}/, 'a letter with no flags is disabled')
  const h = Number(codex.match(/const MEGA_LETTERS_H = (\d+)/)[1])
  assert.ok(h >= 24, 'tap targets at least 24px tall')
  assert.match(codex, /min-width: 24px/)
  assert.match(codex, /scrollbar-width: none/, 'a narrow screen scrolls the bar, not the page')
  assert.match(codex, /new Intl\.Collator\(lang\(\)/, 'A–Z in the language\'s own collation')
})

test('the panel: sections that fold, toggle chips, a sticky Apply with the count, Escape and the focus', () => {
  const panel = read('src/components/MegaFilters.tsx')
  assert.match(panel, /aria-pressed=\{on\}/)
  assert.match(panel, /aria-expanded=\{open\}/)
  assert.match(panel, /role="dialog" aria-modal="true"/)
  assert.match(panel, /keepTabInside\(e, page\.current\)/)
  assert.match(panel, /useBackToClose\(onClose\)/)
  assert.match(panel, /back\?\.focus\?\.\(\)/, 'the focus goes back to the Filters button')
  assert.match(panel, /t\("No flags match"\)/)
  assert.match(panel, /t\(\["Show \{count\} flag", "Show \{count\} flags"\]/)
  assert.match(panel, /prefers-reduced-motion: no-preference/)
  assert.doesNotMatch(panel, /AdBox|AdSlot/, 'no ads in the panel')
  const open = T.TAG_GROUPS.filter(g => g.startsOpen).map(g => g.id)
  assert.deepEqual(open, [], 'every section starts closed (Sean, 2026-12-12)')
})

test('narrowing in one tap: a continent\'s region tapped off, a country dropping its continent\'s chips', () => {
  // North America on: its regions are in; tapping the Caribbean leaves just it out.
  let sel = T.toggleTag(TAGS, {}, 'continent', 'north-america')
  assert.deepEqual(sel, { continent: ['north-america'] })
  for (const r of ['us-canada', 'central-america', 'caribbean']) assert.ok(T.isImplied(sel, 'region', r), r)
  assert.ok(!T.isImplied(sel, 'region', 'andes'))
  sel = T.toggleTag(TAGS, sel, 'region', 'caribbean')
  assert.deepEqual(sel, { region: ['us-canada', 'central-america'] })
  const without = T.countBits(T.selectionMask(TAGS, sel)), all = T.countBits(T.selectionMask(TAGS, { continent: ['north-america'] }))
  assert.ok(without < all && without > 0)
  assert.ok(!T.hasBit(T.selectionMask(TAGS, sel), ALL.findIndex(f => f.key === 'country:JM')), 'Jamaica is out')
  // Then Canada: its continent's chips go; the result is Canada's flags, not none.
  sel = T.toggleTag(TAGS, sel, 'country', 'CA')
  assert.deepEqual(sel, { country: ['CA'] })
  assert.deepEqual(T.toggleTag(TAGS, { continent: ['north-america'], region: ['us-canada'] }, 'country', 'CA'), { country: ['CA'] })
  // A place on another continent stays (the UK's Caribbean flags); a continent drops its own regions.
  assert.deepEqual(T.toggleTag(TAGS, { region: ['caribbean'] }, 'country', 'GB'), { region: ['caribbean'], country: ['GB'] })
  assert.deepEqual(T.toggleTag(TAGS, { region: ['andes', 'caribbean'] }, 'continent', 'south-america'), { region: ['caribbean'], continent: ['south-america'] })
  // An explicit pick toggles as before.
  assert.deepEqual(T.toggleTag(TAGS, { region: ['andes'] }, 'region', 'andes'), {})
  // The Filters page (the Mega Codex's and Poster Maker's) uses it.
  const panel = read('src/components/MegaFilters.tsx')
  assert.match(panel, /const next = toggleTag\(tags, draft, group, id\)/)
  assert.match(panel, /\|\| isImplied\(draft, gid, id\)/)
})

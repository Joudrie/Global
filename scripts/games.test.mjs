// Game logic that decides right and wrong answers.
import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const { FLAGS } = await src('data/flags.ts')
const { CODEX } = await src('data/codex.ts')
const { matchNames, pickOnEnter, didYouMean, editDistance, normName, COUNTRY_ALIASES } = await src('utils/pickOnEnter.ts')
const { timelineFlags, timelineScore } = await src('utils/timeline.ts')
const { PUZZLES, oneOfEachColour } = await src('data/buildFlagPuzzles.ts')
const { CUTS, ROUND_CUTS, TOTAL_PIECES, W, H, pieceMask, innerMask, dominantShare, meanDiff, cutForRound } = await src('utils/flagHalves.ts')

const enter = typed => pickOnEnter(matchNames(FLAGS, typed, 6), typed)?.code

test('typed answers know other names and ignore accents', () => {
  assert.equal(enter('UK'), 'GB')
  assert.equal(enter('usa'), 'US')
  assert.equal(enter('us'), 'US')
  assert.equal(enter('Ivory Coast'), 'CI')
  assert.equal(enter("Cote d'Ivoire"), 'CI')
  assert.equal(enter('Côte d’Ivoire'), 'CI')
  assert.equal(enter('holland'), 'NL')
  assert.equal(enter('Burma'), 'MM')
  assert.equal(enter('Czechia'), 'CZ')
  assert.equal(enter('sao tome and principe'), 'ST')
  assert.equal(enter('Niger'), 'NE')
})

test('Enter never submits a partial match it had to guess', () => {
  assert.equal(enter('ukr'), 'UA')           // the only match
  assert.equal(enter('guinea'), 'GN')        // exact beats Guinea-Bissau, Papua New Guinea
  assert.equal(enter('sudan'), 'SD')
  assert.equal(enter('kor'), undefined)      // North and South Korea
  assert.equal(enter('s'), undefined)
})

test('Enter on a country code submits that country ("name or code" boxes)', () => {
  assert.equal(enter('BH'), 'BH')            // Bhutan also starts with "bh"
  assert.equal(enter('cf'), 'CF')
  assert.equal(enter('in'), 'IN')
  assert.equal(enter('uk'), 'GB')            // an other name still wins over a code
})

test('a code or alias puts its country first in the list', () => {
  assert.equal(matchNames(FLAGS, 'in')[0].code, 'IN')
  assert.equal(matchNames(FLAGS, 'us')[0].code, 'US')
})

test('every timeline answer key runs oldest to newest with distinct pictures', () => {
  for (const [code, e] of Object.entries(CODEX)) {
    const chrono = timelineFlags(e.flagHistory)
    for (let i = 1; i < chrono.length; i++) assert.ok(chrono[i - 1].fromYear <= chrono[i].fromYear, `${code} ${i}`)
    assert.equal(new Set(chrono.map(h => h.flagUrl)).size, chrono.length, code)
  }
})

test('timeline: true order scores full marks, same-year flags either way round', () => {
  const lb = timelineFlags(CODEX.LB.flagHistory)
  assert.equal(timelineScore(lb, lb), lb.length)
  const a = { fromYear: 1870, toYear: 1885, flagUrl: 'a', label: '', note: '' }
  const b = { fromYear: 1870, toYear: 1999, flagUrl: 'b', label: '', note: '' }
  const c = { fromYear: 1999, toYear: null, flagUrl: 'c', label: '', note: '' }
  assert.equal(timelineScore([a, b, c], [b, a, c]), 3)
  assert.equal(timelineScore([a, b, c], [c, a, b]), 1)
})

// ── Did you mean …? ─────────────────────────────────────────────────────────
const dym = typed => didYouMean(FLAGS, typed).map(f => f.code)

test('did you mean: a typo offers the country it was close to', () => {
  assert.deepEqual(dym('Papua New Guinae'), ['PG'])
  assert.deepEqual(dym('papua new guinae'), ['PG'])
  assert.deepEqual(dym('Turky'), ['TR'])
  assert.deepEqual(dym('Phillipines'), ['PH'])
  assert.deepEqual(dym('Columbia'), ['CO'])
  assert.deepEqual(dym('Kazakstan'), ['KZ'])
  assert.deepEqual(dym('Guinea Bisau'), ['GW'])
  assert.deepEqual(dym('Eswatinni'), ['SZ'])
  assert.deepEqual(dym('Saint Vinc'), ['VC'], 'part of a name, when it is the only one')
})

test('did you mean: nothing for gibberish, and nothing when the name is already right', () => {
  for (const t of ['qwxzv', 'asdfgh', 'zzzz', 'qwertyuiop', 'xy', '', '   ']) assert.deepEqual(dym(t), [], t)
  for (const t of ['Niger', 'Nigeria', 'Turkey', 'Türkiye', 'Burma', 'UK', 'fr']) assert.deepEqual(dym(t), [], t)
})

test('Niger and Nigeria stay exact; a typo between them offers both', () => {
  assert.equal(enter('Niger'), 'NE')
  assert.equal(enter('Nigeria'), 'NG')
  assert.deepEqual(dym('Nigera').sort(), ['NE', 'NG'])
  assert.deepEqual(dym('Nigerai'), ['NG'])
})

test('old and other names submit the country they mean', () => {
  const cases = { Turkey: 'TR', 'Türkiye': 'TR', Turkiye: 'TR', 'Czech Republic': 'CZ', Czechia: 'CZ',
    Swaziland: 'SZ', Eswatini: 'SZ', Burma: 'MM', Myanmar: 'MM', Zaire: 'CD', Ceylon: 'LK', Persia: 'IR',
    Siam: 'TH', Rhodesia: 'ZW', Abyssinia: 'ET', Dahomey: 'BJ', 'Upper Volta': 'BF', Kampuchea: 'KH',
    Byelorussia: 'BY', Moldavia: 'MD', 'Western Samoa': 'WS', 'New Hebrides': 'VU' }
  for (const [typed, code] of Object.entries(cases)) assert.equal(enter(typed), code, typed)
  // and a typo in one still finds it
  assert.deepEqual(dym('Swazilnd'), ['SZ'])
  assert.deepEqual(dym('Ceylone'), ['LK'])
})

test('other names: each written as it is matched, for one country, never another country\'s name', () => {
  const codes = new Set(FLAGS.map(f => f.code))
  const names = new Map(FLAGS.map(f => [normName(f.name), f.code]))
  const seen = new Map()
  for (const [code, aliases] of Object.entries(COUNTRY_ALIASES)) {
    assert.ok(codes.has(code), `${code} is a flag`)
    for (const a of aliases) {
      assert.equal(normName(a), a, `${code}: "${a}" is written like normName's output`)
      assert.ok(!seen.has(a), `"${a}" is listed for ${seen.get(a)} and ${code}`)
      seen.set(a, code)
      if (names.has(a)) assert.equal(names.get(a), code, `"${a}" is ${names.get(a)}'s own name`)
    }
  }
  // Former names didn't crowd a word other countries are typed by.
  assert.equal(enter('coast'), 'CI')
  assert.equal(enter('sudan'), 'SD')
  assert.equal(enter('honduras'), 'HN')
})

test('edit distance counts a swapped pair as one edit', () => {
  assert.equal(editDistance('guinae', 'guinea'), 1)
  assert.equal(editDistance('kitten', 'sitting'), 3)
  assert.equal(editDistance('same', 'same'), 0)
  assert.equal(editDistance('', 'abc'), 3)
  assert.equal(editDistance('abcdefgh', 'zyxwvuts', 2), 3, 'gives up past the limit')
})

// ── Build the Flag ──────────────────────────────────────────────────────────
test('Build the Flag: every colour shows once, so the palette never counts a flag\'s bands', () => {
  const colour = (pz, id) => pz.pieces.find(p => p.id === id)?.color.toLowerCase()
  for (const pz of PUZZLES) {
    const colours = pz.pieces.map(p => p.color.toLowerCase())
    assert.equal(new Set(colours).size, colours.length, `${pz.code}: a colour is listed twice`)
    assert.equal(new Set(pz.pieces.map(p => p.label.toLowerCase())).size, pz.pieces.length, `${pz.code}: two swatches share a name`)
    for (const s of pz.slots) assert.ok(colour(pz, pz.solution[s]), `${pz.code} ${s}: the answer is in the palette`)
    // Same size palette whether or not a colour repeats on the flag.
    const used = new Set(pz.slots.map(s => colour(pz, pz.solution[s])))
    assert.ok(pz.pieces.length - used.size >= 2, `${pz.code}: at least two decoys`)
  }
  const at = PUZZLES.find(p => p.code === 'AT')
  assert.equal(at.solution.top, at.solution.bottom, 'Austria: both red bands are the one red swatch')
  assert.equal(at.pieces.filter(p => p.label === 'Red').length, 1)
  const sizes = new Set(PUZZLES.filter(p => p.layout === 'h3' || p.layout === 'v3').map(p => p.pieces.length))
  assert.deepEqual([...sizes], [6], 'every tricolour offers six colours, repeated colour or not')
})

test('Build the Flag: merging same-colour pieces keeps the palette size and the answer', () => {
  const pz = { code: 'XX', name: 'Test', layout: 'h3', slots: ['top', 'middle', 'bottom'],
    solution: { top: 'a', middle: 'b', bottom: 'c' },
    pieces: [{ id: 'a', color: '#CF0921', label: 'Red' }, { id: 'b', color: '#F5F5F5', label: 'White' }, { id: 'c', color: '#cf0921', label: 'Red' },
      { id: 'd', color: '#003189', label: 'Blue' }] }
  const out = oneOfEachColour(pz)
  assert.equal(out.pieces.length, 4)
  assert.equal(out.solution.top, out.solution.bottom)
  assert.equal(out.pieces.filter(p => p.color.toLowerCase() === '#cf0921').length, 1)
})

// ── Frankenflag ─────────────────────────────────────────────────────────────
test('Frankenflag: each cut covers the whole flag once, and the cuts get harder', () => {
  for (const [cut, pieces] of Object.entries(CUTS)) {
    const hits = new Array(W * H).fill(0)
    for (const pc of pieces) for (const i of pieceMask(pc.poly)) hits[i]++
    assert.ok(hits.every(n => n === 1), `${cut}: every pixel in exactly one piece`)
    const sizes = pieces.map(pc => pieceMask(pc.poly).length)
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= W, `${cut}: pieces are about the same size (${sizes})`)
    assert.equal(new Set(pieces.map(p => p.label)).size, pieces.length, `${cut}: every box has its own label`)
  }
  assert.deepEqual(ROUND_CUTS.map(c => CUTS[c[0]].length), [2, 2, 2, 3, 4])
  assert.deepEqual(ROUND_CUTS.map(cs => new Set(cs.map(c => CUTS[c].length)).size), [1, 1, 1, 1, 1], 'a round\'s options have the same number of pieces')
  assert.equal(TOTAL_PIECES, 13)
  assert.equal(cutForRound(2), 'diag')
  assert.equal(cutForRound(4), 'quad')
  assert.ok(['h3', 'v3'].includes(cutForRound(3, () => 0.99)))
})

test('Frankenflag: a plain piece is spotted, a striped one is not', () => {
  const px = (fn) => { const a = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [r, g, b] = fn(x, y); a.set([r, g, b, 255], (y * W + x) * 4) } return a }
  const red = [207, 9, 33], white = [245, 245, 245]
  const austria = px((x, y) => (y < 10 || y >= 20 ? red : white))
  const poland = px((x, y) => (y < 15 ? white : red))
  const top = pieceMask(CUTS.h2[0].poly), topThird = pieceMask(CUTS.h3[0].poly)
  assert.equal(dominantShare(poland, top), 1, "Poland's top half is plain white")
  assert.ok(dominantShare(austria, top) < 0.9, "Austria's top half is red and white")
  assert.equal(dominantShare(austria, topThird), 1, "Austria's top third is plain red")
  // A plain band whose edges blur into its neighbours is still plain once the rim is left out.
  const france = px(x => (x < 13 ? [0, 49, 137] : x === 13 ? [120, 140, 190] : x < 26 ? white : x === 26 ? [230, 120, 130] : red))
  const middle = pieceMask(CUTS.v3[1].poly)
  assert.ok(dominantShare(france, middle) < 0.9)
  assert.equal(dominantShare(france, innerMask(middle)), 1, "France's middle third is plain white")
  assert.equal(innerMask(pieceMask(CUTS.h2[0].poly)).length, W * 14, 'the flag\'s own edge stays; the cut line goes')
  assert.equal(meanDiff(austria, austria, top), 0)
  assert.ok(meanDiff(austria, poland, top) > 30)
})

// Province Roulette and Subdivision Stumper (src/utils/subdivisionQuiz.ts).
const SQ = await src('utils/subdivisionQuiz.ts')
const { SUB_FLAGS } = await src('data/subdivisions.ts')
const { seededRandom } = await src('utils/prng.ts')

test('Name it: four different names, all from the answer\'s country, never its twin', () => {
  const rng = seededRandom('names')
  const byName = new Map()
  for (const s of SUB_FLAGS) byName.set(`${s.countryCode}|${s.name}`, s)
  for (const target of SQ.NAMEABLE_FLAGS) {
    for (let i = 0; i < 3; i++) {
      const choices = SQ.nameChoices(target, rng)
      assert.equal(choices.length, 4, target.code)
      assert.equal(new Set(choices).size, 4, target.code)
      assert.ok(choices.includes(target.name), target.code)
      for (const c of choices) {
        const s = byName.get(`${target.countryCode}|${c}`)
        assert.ok(s, `${target.code}: ${c} is not from ${target.countryName}`)
        if (c !== target.name) assert.notEqual(s.flagUrl, target.flagUrl, `${target.code}: ${c} flies the same flag`)
      }
    }
  }
})

test('Whose is it?: four different countries, the answer among them', () => {
  const rng = seededRandom('countries')
  for (const target of SUB_FLAGS) {
    const choices = SQ.countryChoices(target, rng)
    assert.equal(choices.length, 4, target.code)
    assert.equal(new Set(choices).size, 4, target.code)
    assert.ok(choices.includes(target.countryName), target.code)
  }
})

test('every pickable pool has enough flags and round-trips through its saved key', () => {
  assert.ok(SQ.NAMEABLE_COUNTRIES.length >= 75, `only ${SQ.NAMEABLE_COUNTRIES.length} countries`)
  for (const c of SQ.NAMEABLE_COUNTRIES) {
    const pool = SQ.poolFromKey(c.code)
    assert.equal(pool?.kind, 'country', c.code)
    const flags = SQ.poolFlags(pool)
    assert.equal(flags.length, c.total, c.code)
    assert.ok(flags.length >= SQ.MIN_NAME_ROUNDS, `${c.code}: ${flags.length} rounds`)
    const options = SUB_FLAGS.filter(s => s.countryCode === c.code)
    assert.ok(new Set(options.map(s => s.flagUrl)).size >= SQ.MIN_NAME_FLAGS, c.code)
  }
  for (const c of SQ.PICK_CONTINENTS) {
    const pool = SQ.poolFromKey(c.id)
    if (!c.wholeContinent) { assert.equal(pool, null, c.id); continue }
    assert.equal(SQ.poolKey(pool), c.id)
    assert.equal(SQ.poolFlags(pool).length, c.total, c.id)
  }
  assert.equal(SQ.poolFromKey('world'), SQ.WORLD)
  assert.equal(SQ.poolFromKey('nowhere'), null)
  assert.equal(SQ.poolFromKey(undefined), null)
})

test('Roulette traces a spin down from where it started', () => {
  const rng = seededRandom('spin')
  const us = SQ.poolFromKey('US'), europe = SQ.poolFromKey('europe')
  const tx = SUB_FLAGS.find(s => s.code === 'us-tx')
  assert.deepEqual(SQ.spinSteps(SQ.WORLD, tx, rng).map(s => [s.kind, s.answer]), [['continent', 'North America'], ['country', 'United States'], ['name', 'Texas']])
  assert.deepEqual(SQ.spinSteps(us, tx, rng).map(s => s.kind), ['name'])
  const by = SUB_FLAGS.find(s => s.code === 'de-by')
  assert.deepEqual(SQ.spinSteps(europe, by, rng).map(s => s.kind), ['country', 'name'])
  for (const step of SQ.spinSteps(SQ.WORLD, tx, rng)) assert.ok(step.choices.includes(step.answer), step.kind)
  assert.equal(SQ.spinSteps(us, tx, rng)[0].label, 'Which part of the United States?')
  assert.equal(SQ.spinSteps(europe, by, rng)[1].label, 'Which part of Germany?')
  assert.ok(SQ.poolFlags(europe).every(s => s.continent === 'Europe'))
})

test('Stumper: ten different flags a game, fewer only when the pool is smaller', () => {
  const rng = seededRandom('stumper')
  const whose = SQ.stumperRounds('whose', SQ.WORLD, rng)
  assert.equal(whose.length, 10)
  assert.equal(new Set(whose.map(r => r.target.code)).size, 10)
  for (const r of whose) assert.equal(r.answer, r.target.countryName)
  const asia = SQ.poolFromKey('asia')
  for (const r of SQ.stumperRounds('name', asia, rng)) {
    assert.equal(r.target.continent, 'Asia')
    assert.equal(r.answer, r.target.name)
    assert.ok(r.choices.every(c => SUB_FLAGS.some(s => s.countryCode === r.target.countryCode && s.name === c)), r.target.code)
  }
  const ad = SQ.poolFromKey('AD') // Andorra: 7 parishes, 2 with their name on the flag
  assert.equal(SQ.stumperLength('name', ad), 5)
  assert.equal(SQ.stumperRounds('name', ad, rng).length, 5)
  assert.equal(SQ.stumperBestKey('name', ad), 'name-AD')
  assert.equal(SQ.stumperBestKey('whose', SQ.WORLD), 'whose')
})

test('a flag with its own name on it is never the one to name; one with its country, never the one to place', async () => {
  const { NAME_ON_FLAG, COUNTRY_ON_FLAG } = await src('data/flagText.ts')
  const byCode = new Map(SUB_FLAGS.map(s => [s.code, s]))
  for (const [code, text] of [...Object.entries(NAME_ON_FLAG), ...Object.entries(COUNTRY_ON_FLAG)]) {
    assert.ok(byCode.has(code), `${code} is not a subdivision flag`)
    assert.ok(text.trim().length > 1, code)
  }
  const named = new Set(Object.keys(NAME_ON_FLAG))
  // Name it and every Roulette spin draw from poolFlags.
  const pools = [SQ.WORLD, ...SQ.PICK_CONTINENTS.filter(c => c.wholeContinent).map(c => SQ.poolFromKey(c.id)), ...SQ.NAMEABLE_COUNTRIES.map(c => SQ.poolFromKey(c.code))]
  for (const p of pools) for (const s of SQ.poolFlags(p)) assert.ok(!named.has(s.code), `${s.code} would ask for a name it shows (${SQ.poolKey(p)})`)
  assert.ok(!SQ.NAMEABLE_FLAGS.some(s => named.has(s.code)))
  // Whose is it? keeps them (Kansas doesn't say "United States"), but not a flag that names its country.
  const whose = new Set(SQ.stumperFlags('whose', SQ.WORLD).map(s => s.code))
  assert.ok(whose.has('us-ks'))
  for (const code of Object.keys(COUNTRY_ON_FLAG)) assert.ok(!whose.has(code), code)
  // They can still be a wrong option: Kansas turns up next to Texas.
  const rng = seededRandom('kansas')
  const tx = byCode.get('us-tx')
  const seen = new Set()
  for (let i = 0; i < 400; i++) for (const c of SQ.nameChoices(tx, rng)) seen.add(c)
  assert.ok(seen.has('Kansas') && seen.has('Montana'))
  // A country left with fewer than four flags to ask about can't be picked.
  for (const code of ['SM', 'GG', 'XK', 'DK', 'HN']) assert.equal(SQ.poolFromKey(code), null, code)
  assert.equal(SQ.poolFromKey('US').kind, 'country')
})

// ── US City Flags ────────────────────────────────────────────────────────────
test('US City Flags: four different cities a round, never two of a name or two near-identical flags', async () => {
  const { US_CITY_FLAGS, US_CITY_LOOKALIKES } = await src('data/usCityFlags.ts')
  const { cityChoices, lookAlike } = await src('utils/usCityQuiz.ts')
  const { seededRandom } = await src('utils/prng.ts')
  const ids = new Set(US_CITY_FLAGS.map(c => c.id))
  const grouped = US_CITY_LOOKALIKES.flat()
  for (const id of grouped) assert.ok(ids.has(id), `${id} (a look-alike) is not a city in the quiz`)
  assert.equal(new Set(grouped).size, grouped.length, 'a city is in two look-alike groups')
  // The seal-on-blue twins that prompted the rule.
  assert.ok(lookAlike('boston', 'providence') && lookAlike('raleigh', 'birmingham-al') && lookAlike('san-jose', 'albany-ny'))
  assert.ok(!lookAlike('boston', 'chicago') && !lookAlike('boston', 'boston'))
  const rng = seededRandom('cities')
  for (let i = 0; i < 30; i++) for (const target of US_CITY_FLAGS) {
    const choices = cityChoices(target, US_CITY_FLAGS, rng)
    assert.equal(choices.length, 4, target.id)
    assert.equal(choices.filter(c => c.id === target.id).length, 1, target.id)
    assert.equal(new Set(choices.map(c => c.name)).size, 4, `${target.id}: two cities of one name`)
    for (const a of choices) for (const b of choices) assert.ok(!lookAlike(a.id, b.id), `${target.id}: ${a.id} and ${b.id} look alike`)
  }
})

test('US City Flags: each city shows the flag it flies today', async () => {
  const { US_CITY_FLAGS } = await src('data/usCityFlags.ts')
  const { commonsFlag } = await src('data/flagUrl.ts')
  const city = id => US_CITY_FLAGS.find(c => c.id === id)
  // New flags (and Anaheim's 1967 flag, brought back in 2019 after a year of a redesign).
  const NOW = {
    anaheim: 'Flag_of_Anaheim,_California_(1967–2018,_2019–present).svg',
    'riverside-ca': 'Flag_of_Riverside,_California_(2020).svg',
    'irving-tx': 'Flag_of_Irving,_Texas_(2009-).svg',
    'grand-rapids': 'Flag_of_Grand_Rapids,_Michigan_(updated).svg',
    tempe: 'Tempeflag.svg',
  }
  for (const [id, file] of Object.entries(NOW)) assert.equal(city(id)?.flagUrl, commonsFlag(file), id)
  // Cities whose current flag has no free image yet (or that have no flag) are left out.
  for (const id of ['rochester-ny', 'overland-park', 'sunnyvale', 'oxnard']) assert.ok(!city(id), `${id} shows a flag it doesn't fly`)
  for (const c of US_CITY_FLAGS) {
    assert.match(c.note, /^[A-Z'"][^<>]{30,320}[.!)']$/, `${c.id}: note`)
    assert.doesNotMatch(c.note, /\b(a field with|A field)\b/, `${c.id}: a note that says nothing about the flag`)
  }
  assert.match(city('salt-lake-city').note, /2020/)
  assert.match(city('tulsa').note, /2018/)
  assert.match(city('des-moines').note, /1974/)
  assert.match(city('durham-nc').note, /1989/)
  assert.match(city('milwaukee').note, /1954/)
})

// ── Flag Gacha: albums, odds, spares and trade-ins (src/utils/gacha.ts) ─────

const G = await src('utils/gacha.ts')
const { REGIONAL_ALBUMS } = await src('data/gachaAlbums.ts')
const fs = await import('node:fs')
/** A fixed stream of "random" numbers, then the last one forever. */
const rolls = (...xs) => { let i = 0; return () => xs[Math.min(i++, xs.length - 1)] }
const blank = (over = {}) => G.readGacha({ collected: [], xp: 0, tokens: 1, lastDaily: '2026-11-30', ...over })

test('Flag Gacha albums: Countries first, then complete regional sets of 8 to 50 flags, each with a picture on disk', () => {
  assert.equal(G.ALL_ALBUMS[0].id, G.COUNTRIES)
  assert.equal(G.ALL_ALBUMS[0].codes.length, FLAGS.length)
  assert.ok(REGIONAL_ALBUMS.length >= 6 && REGIONAL_ALBUMS.length <= 8)
  const ids = G.ALL_ALBUMS.map(a => a.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const a of REGIONAL_ALBUMS) {
    assert.match(a.id, /^[a-z]{2}-[a-z]+$/, a.id)
    assert.ok(a.codes.length >= 8 && a.codes.length <= 50, `${a.id}: ${a.codes.length} flags`)
    assert.equal(new Set(a.codes).size, a.codes.length, `${a.id}: no code twice`)
    const ofCountry = SUB_FLAGS.filter(s => s.countryCode === a.country)
    // The whole country (the US album is the 50 states, without DC and the territories).
    const expected = a.country === 'US' ? ofCountry.filter(s => /^us-/.test(s.code) && !['us-dc', 'us-pr', 'us-gu', 'us-vi', 'us-as', 'us-mp'].includes(s.code)) : ofCountry
    assert.deepEqual([...a.codes], expected.map(s => s.code), `${a.id}: the codes drifted from SUB_FLAGS (src/data/gachaAlbums.ts)`)
    assert.ok(a.name && a.tab && /^[A-Z].*\.$/.test(a.about), a.id)
    assert.ok(a.about.includes(String(a.codes.length)) || a.id === 'au-states' || a.id === 'ca-provinces' || a.id === 'es-regions',
      `${a.id}: "${a.about}" names its count`)
    for (const code of a.codes) {
      const s = ofCountry.find(x => x.code === code)
      assert.ok(s.flagUrl && s.flagUrl.trim(), `${code}: no flag picture`)
      assert.match(s.flagUrl, /^\/(flags|cf)\//, `${code}: self-hosted`)
      const file = path.join(ROOT, 'public', decodeURIComponent(s.flagUrl))
      assert.ok(fs.existsSync(file) && fs.statSync(file).size > 100, `${code}: ${s.flagUrl} is missing or empty`)
    }
  }
  assert.equal(REGIONAL_ALBUMS.find(a => a.id === 'us-states').codes.length, 50)
})

test('Flag Gacha odds: a missing flag 70% of the time while any are missing, any flag otherwise', () => {
  const pool = ['a', 'b', 'c', 'd']
  assert.equal(G.MISSING_CHANCE, 0.7)
  // Under 0.7 picks from the missing ones; 0.7 and over from the whole album.
  assert.equal(G.pickPull(pool, ['a', 'b'], rolls(0.69, 0)), 'c')
  assert.equal(G.pickPull(pool, ['a', 'b'], rolls(0.69, 0.99)), 'd')
  assert.equal(G.pickPull(pool, ['a', 'b'], rolls(0.7, 0)), 'a', 'a duplicate is still possible')
  assert.equal(G.pickPull(pool, ['a', 'b'], rolls(0.7, 0.99)), 'd')
  // A full album: any flag, one roll.
  assert.equal(G.pickPull(pool, pool, rolls(0.5, 0.9)), 'c')
  // Nothing yet: every flag is missing either way.
  assert.equal(G.pickPull(pool, [], rolls(0.1, 0.3)), 'b')
  // Over many pulls, a half-done album gives a new flag about 0.7 + 0.3 × 0.5 = 85% of the time.
  const rng = seededRandom('gacha-odds')
  const album = G.ALL_ALBUMS.find(a => a.id === 'us-states').codes
  const have = album.slice(0, 25)
  let fresh = 0
  const N = 20000
  for (let i = 0; i < N; i++) if (!have.includes(G.pickPull(album, have, rng))) fresh++
  assert.ok(Math.abs(fresh / N - 0.85) < 0.015, `new ${(fresh / N).toFixed(3)} of the time`)
  // Every pull is in the album, and every flag can come up.
  const seen = new Set()
  for (let i = 0; i < 4000; i++) seen.add(G.pickPull(album, have, rng))
  assert.deepEqual([...seen].sort(), [...album].sort())
})

test('Flag Gacha: filling an album takes far fewer pulls with the odds than without', () => {
  const rng = seededRandom('gacha-fill')
  const album = G.ALL_ALBUMS.find(a => a.id === 'jp-prefectures').codes
  const fill = pick => { const have = new Set(); let n = 0; while (have.size < album.length) { have.add(pick(have)); n++ } return n }
  const fair = fill(have => G.pickPull(album, have, rng))
  const plainRandom = fill(() => album[Math.floor(rng() * album.length)])
  assert.ok(fair < 80, `47 prefectures in ${fair} pulls`)
  assert.ok(plainRandom > fair * 2, `${plainRandom} pulls without the odds`)
})

test('Flag Gacha pulls: a new flag goes in its own album, a duplicate gives XP and a spare', () => {
  let s = blank()
  let r = G.addPull(s, 'us-states', 'us-ca')
  assert.equal(r.dupe, false)
  assert.deepEqual(r.save.albums['us-states'], ['us-ca'])
  assert.deepEqual(r.save.collected, [], 'the Countries album is untouched')
  assert.equal(r.save.xp, G.XP_NEW)
  r = G.addPull(r.save, 'us-states', 'us-ca')
  assert.equal(r.dupe, true)
  assert.equal(r.save.xp, G.XP_NEW + G.XP_DUPE)
  assert.equal(G.sparesOf(r.save), 1)
  assert.deepEqual(r.save.albums['us-states'], ['us-ca'])
  r = G.addPull(r.save, G.COUNTRIES, 'FR')
  assert.deepEqual(r.save.collected, ['FR'], 'country codes go in `collected`, as they always have')
  assert.equal(r.save.tokens, 1, 'the free pull is spent by the screen, not here')
})

test('Flag Gacha trade-ins: 3 spares for a missing flag of your choice, never one you have', () => {
  assert.equal(G.TRADE_COST, 3)
  const s = blank({ albums: { 'au-states': ['au-nsw'] }, sparesGot: 4, sparesUsed: 0 })
  assert.equal(G.trade(s, 'au-states', 'au-nsw'), null, 'already collected')
  assert.equal(G.trade(s, 'au-states', 'us-ca'), null, 'not in this album')
  const t = G.trade(s, 'au-states', 'au-vic')
  assert.deepEqual(t.albums['au-states'], ['au-nsw', 'au-vic'])
  assert.equal(G.sparesOf(t), 1)
  assert.equal(t.sparesUsed, 3)
  assert.equal(t.xp, G.XP_NEW)
  assert.equal(G.trade(t, 'au-states', 'au-wa'), null, 'one spare left: not enough')
  assert.equal(G.trade(blank({ sparesGot: 2 }), G.COUNTRIES, 'FR'), null)
  assert.deepEqual(G.trade(blank({ sparesGot: 3 }), G.COUNTRIES, 'FR').collected, ['FR'])
  // The screen keeps the cost in this one constant.
  const screen = fs.readFileSync(path.join(ROOT, 'src/components/FlagGachaScreen.tsx'), 'utf8')
  assert.ok(!/Trade 3|3 spares/.test(screen), 'the screen uses TRADE_COST, not a 3 of its own')
})

test('Flag Gacha sets: the last flag of a region finishes it (and the world), a duplicate finishes nothing', () => {
  const oceania = [...G.setById('oceania').codes]
  const before = blank({ collected: oceania.slice(1) })
  assert.equal(G.nearestSet(before).set.id, 'oceania')
  assert.equal(G.nearestSet(before).left, 1)
  const after = G.addPull(before, G.COUNTRIES, oceania[0]).save
  assert.deepEqual(G.newlyCompleted(before, after), ['oceania'])
  assert.deepEqual(G.newlyCompleted(after, G.addPull(after, G.COUNTRIES, oceania[0]).save), [])
  const all = FLAGS.map(f => f.code)
  const last = blank({ collected: all.filter(c => c !== 'FR') })
  assert.deepEqual(G.newlyCompleted(last, G.addPull(last, G.COUNTRIES, 'FR').save).sort(), ['europe', 'world'])
  // A trade can finish a set too.
  const au = blank({ albums: { 'au-states': G.setById('au-states').codes.slice(1) }, sparesGot: 3 })
  assert.deepEqual(G.newlyCompleted(au, G.trade(au, 'au-states', G.setById('au-states').codes[0])), ['au-states'])
  assert.equal(G.nearestSet(blank()), null, 'nothing started: no hint')
})

test('Flag Gacha saves: old saves read as before, junk is cleaned, unknown fields and albums are kept', () => {
  const old = G.readGacha({ collected: ['FR', 'FR', 'DE'], xp: 50, tokens: 0, lastDaily: '2026-11-26', seeded: true })
  assert.deepEqual(old.collected, ['FR', 'DE'])
  assert.equal(old.xp, 50)
  assert.equal(G.chosenAlbum(old), G.COUNTRIES, 'no choice yet: Countries')
  assert.equal(G.sparesOf(old), 0)
  const odd = G.readGacha({ collected: 'x', xp: -4, albums: { 'us-states': ['us-ca', 4], 'from-the-future': ['zz-1'] }, album: 'from-the-future', later: { a: 1 } })
  assert.deepEqual(odd.collected, [])
  assert.equal(odd.xp, 0)
  assert.deepEqual(odd.albums, { 'us-states': ['us-ca'], 'from-the-future': ['zz-1'] })
  assert.equal(odd.album, 'from-the-future', 'kept as chosen…')
  assert.equal(G.chosenAlbum(odd), G.COUNTRIES, '…and pulls come from Countries until this version knows it')
  assert.deepEqual(odd.later, { a: 1 })
  assert.equal(G.chosenAlbum(G.readGacha({ album: 'jp-prefectures' })), G.COUNTRIES, 'a vaulted album: Countries')
  for (const junk of [null, 5, 'x', []]) assert.deepEqual(G.readGacha(junk).collected, [])
})

test('Flag Gacha sign-up bonus: 5 pulls once, for a signed-in player only', () => {
  assert.equal(G.SIGNUP_BONUS_PULLS, 5)
  const s = blank({ collected: ['FR'] })
  assert.equal(G.bonusLeft(s), 0)
  assert.equal(G.hadSignupBonus(s), false)
  assert.equal(G.grantSignupBonus(s, false), null, 'signed out: no bonus')
  const got = G.grantSignupBonus(s, true)
  assert.equal(got.bonusGot, 5)
  assert.equal(G.bonusLeft(got), 5)
  assert.deepEqual(got.collected, ['FR'], 'nothing else changes')
  assert.equal(G.grantSignupBonus(got, true), null, 'once: signing in again gives nothing')
  // Spending: one at a time, never below none, and spent pulls aren't given back.
  let t = got
  for (let i = 0; i < 5; i++) t = G.spendBonus(t)
  assert.equal(G.bonusLeft(t), 0)
  assert.equal(t.bonusUsed, 5)
  assert.equal(G.spendBonus(t), null)
  assert.equal(G.grantSignupBonus(t, true), null, 'all spent: still had it')
  // Signed out later, the save (on the device) still has it: no second bonus.
  assert.equal(G.grantSignupBonus(G.readGacha(JSON.parse(JSON.stringify(t))), true), null)
  // Read from storage: counts cleaned like spares, unknown values never crash.
  assert.equal(G.bonusLeft(G.readGacha({ bonusGot: 5, bonusUsed: 2 })), 3)
  assert.equal(G.bonusLeft(G.readGacha({ bonusGot: 'x', bonusUsed: -1 })), 0)
  assert.equal(G.bonusLeft(G.readGacha({ bonusGot: 5, bonusUsed: 9 })), 0)
  // The screen gives it once the account has synced, and only signed in.
  const screen = fs.readFileSync(path.join(ROOT, 'src/components/FlagGachaScreen.tsx'), 'utf8')
  assert.match(screen, /const synced = signedIn && account\?\.status === "synced"/)
  assert.match(screen, /grantSignupBonus\(load\(\), true\)/)
  assert.match(screen, /t\("\+\{n\} bonus pulls for connecting your email", \{ n: SIGNUP_BONUS_PULLS \}\)/)
  assert.match(screen, /t\("Sign in to get \{n\} bonus pulls", \{ n: SIGNUP_BONUS_PULLS \}\)/)
  assert.match(screen, /const offerBonus = signedOut && accountsConfigured\(\) && accountsVisible\(\) && !hadSignupBonus\(save\)/)
  assert.match(screen, /<AccountCard compact \/>/, 'the same sign-in as the You tab and Settings')
  assert.match(screen, /spend === "bonus" \? spendBonus\(now\)/)
})

test('Flag Gacha pins: pulls are national flags only, the regional albums are vaulted but kept', () => {
  assert.deepEqual(G.ALBUMS.map(a => a.id), [G.COUNTRIES], 'only Countries is in play')
  assert.equal(G.ALL_ALBUMS.length, 1 + REGIONAL_ALBUMS.length)
  assert.ok(G.ALL_ALBUMS.slice(1).every(a => a.vaulted))
  // A save that chose a regional album pulls from Countries now, and keeps its flags.
  const s = G.readGacha({ album: 'jp-prefectures', albums: { 'jp-prefectures': ['jp-13', 'jp-27'] }, collected: ['FR'] })
  assert.equal(G.chosenAlbum(s), G.COUNTRIES)
  assert.deepEqual(G.collectedIn(s, 'jp-prefectures'), ['jp-13', 'jp-27'])
  assert.equal(G.vaultedCount(s), 2)
  assert.equal(G.totalCollected(s), 3, 'vaulted flags still count on the profile')
  // A finished regional set keeps its badge; Today's hint only points at sets in play.
  const us = G.readGacha({ albums: { 'us-states': [...G.setById('us-states').codes] } })
  assert.ok(G.completedSets(us).includes('us-states'))
  const almost = G.readGacha({ albums: { 'us-states': G.setById('us-states').codes.slice(1) } })
  assert.equal(G.nearestSet(almost), null)
  assert.ok(G.PLAY_SETS.every(set => set.album === G.COUNTRIES))
  // Rarity is gone.
  assert.equal(G.rarityOf, undefined)
  const screen = fs.readFileSync(path.join(ROOT, 'src/components/FlagGachaScreen.tsx'), 'utf8')
  assert.ok(!/Legendary|RARITY_/.test(screen), 'no rarity on the screen')
})

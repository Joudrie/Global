// Fact checks for game data that QA once found wrong: flag attributes
// (Flagle, Describe It, Higher or Lower, Flag Grid), Flag Timeline years,
// Symbol Hunt symbols and decoys, Flag Families and Odd One Out rounds, and a
// few text facts.
// Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const { FLAGS } = await src('data/flags.ts')
const { FLAG_ATTRIBS, STRIPES_V } = await src('data/flagAttribs.ts')
const { FACTS, OFFICIAL } = await src('data/countryFacts.ts')
const { SYMBOLS, SAFE_DECOY_IDS } = await src('data/flagSymbols.ts')
const { OTHER_IDENTITY_FLAGS } = await src('data/identityFlags.ts')

const flag = code => FLAGS.find(f => f.code === code)
const attr = code => FLAG_ATTRIBS[code]
const codes = s => s.trim().split(/\s+/)
const symbol = id => SYMBOLS.find(s => s.id === id)

// Game logic that lives inside a React screen: cut the plain part out of the
// .tsx (from one marker up to another), strip the types with the TypeScript
// compiler and run it with the data it reads passed in.
const ts = createRequire(import.meta.url)('typescript')
function screenLogic(file, from, to, deps, names) {
  const text = fs.readFileSync(path.join(ROOT, 'src/components', file), 'utf8')
  const a = text.indexOf(from), b = text.indexOf(to, a)
  assert.ok(a >= 0 && b > a, `${file}: markers "${from}" / "${to}" not found`)
  const js = ts.transpileModule(text.slice(a, b), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  return new Function(...Object.keys(deps), `${js}\nreturn { ${names.join(', ')} }`)(...Object.values(deps))
}

// ── Flag attributes ───────────────────────────────────────────────────────

test('every flag has attributes', () => {
  assert.deepEqual(Object.keys(FLAG_ATTRIBS).sort(), FLAGS.map(f => f.code).sort())
})

test('vertical stripes: only flags with vertical bands', () => {
  // Horizontal bands, a diagonal, or (Georgia) no stripes at all.
  for (const c of codes('MC AO DJ EG GA IN GE CO CR EC VE TJ CD CG MZ BI')) assert.ok(!STRIPES_V.has(c), c)
  assert.equal(attr('GE').stripes, false)
  for (const c of FACTS.verticalTricolour.yes) assert.ok(STRIPES_V.has(c), `${c} is a vertical tricolour`)
  for (const c of codes('MD MN BB VC MT VA PT DZ PK')) assert.ok(STRIPES_V.has(c), c)
  // Peru is vertical red-white-red, not horizontal.
  assert.ok(STRIPES_V.has('PE'))
  assert.equal(attr('PE').stripes, false)
  // Only these really have both: a vertical band beside or across horizontal ones.
  const both = [...STRIPES_V].filter(c => attr(c).stripes).sort()
  assert.deepEqual(both, codes('AE BJ CF GW MG OM').sort())
})

test('horizontal stripes', () => {
  for (const c of codes('LY MZ CZ JO PS PH CL KH KP RW SZ SS ST DJ KM CV VU')) assert.equal(attr(c).stripes, true, c)
  for (const c of codes('PE BN TZ NA GE')) assert.equal(attr(c).stripes, false, c)
})

test('stars: a sun is not a star', () => {
  for (const c of codes('BJ MW NA AR UY MK TW KZ KG RW AG KI')) assert.equal(attr(c).star, false, c)
  for (const c of codes('DM LY DZ TJ SI PY GQ')) assert.equal(attr(c).star, true, c)
  // Agrees with the hand-checked list in countryFacts.ts.
  const { yes, maybe } = FACTS.flagStar
  for (const c of yes) assert.equal(attr(c).star, true, `${c} has a star`)
  for (const f of FLAGS) if (attr(f.code).star) assert.ok(yes.includes(f.code) || maybe.includes(f.code), `${f.code} has no star`)
})

test('crescents', () => {
  for (const c of codes('KZ TJ SA AF')) assert.equal(attr(c).crescent, false, c)
  assert.equal(attr('LY').crescent, true)
  const { yes, maybe } = FACTS.flagCrescent
  for (const c of yes) assert.equal(attr(c).crescent, true, `${c} has a crescent`)
  for (const f of FLAGS) if (attr(f.code).crescent) assert.ok(yes.includes(f.code) || maybe.includes(f.code), `${f.code} has no crescent`)
})

test('crosses, and Tuvalu\'s Union Jack', () => {
  const { yes, maybe } = FACTS.flagCross
  for (const c of yes) assert.equal(attr(c).cross, true, `${c} has a cross`)
  for (const f of FLAGS) if (attr(f.code).cross) assert.ok(yes.includes(f.code) || maybe.includes(f.code), `${f.code} has no cross`)
  for (const c of codes('blue yellow red white')) assert.ok(attr('TV').colors.includes(c), `Tuvalu has ${c}`)
})

test('emblems and colours match the flag as drawn', () => {
  // public/flags draws the civil flags of Peru, Costa Rica and Venezuela: no coat of arms.
  for (const c of codes('PE CR VE')) assert.equal(attr(c).emblem, false, c)
  for (const c of codes('TM UZ BN')) assert.ok(attr(c).colors.includes('red'), `${c} has red`)
  for (const c of codes('LS SZ BB')) assert.ok(attr(c).colors.includes('black'), `${c} has black`)
})

test('flag attributes fixed after checking every flag against its SVG (2026-11)', async () => {
  // South Africa has red and blue bands beside its Y, like Vanuatu and Czechia.
  for (const c of codes('ZA VU CZ')) assert.equal(attr(c).stripes, true, c)
  // Colours only in a coat of arms: Moldova's olive branch, the green ground
  // of Montenegro's shield, San Marino's red crown.
  const { DETAIL_COLORS } = await src('data/flagAttribs.ts')
  assert.ok(DETAIL_COLORS.MD.includes('green'))
  assert.ok(DETAIL_COLORS.ME.includes('green'))
  assert.ok(DETAIL_COLORS.SM.includes('red'))
  // Moldova's shield holds a small star and crescent, Croatia's crown a
  // crescent: arguable, so never the "no star or crescent" answer.
  assert.ok(FACTS.flagStar.maybe.includes('MD'))
  for (const c of codes('MD HR')) assert.ok(FACTS.flagCrescent.maybe.includes(c), c)
  // Flag Grid: official national emblems that FLAG_ATTRIBS doesn't count
  // (Ethiopia's star disc, Taiwan's sun, the Sun of May) are accepted either way.
  const G = await src('utils/flagGrid.ts')
  for (const c of codes('ET TW AR UY')) assert.ok(G.criterion('emblem').maybe.has(c), `emblem: ${c}`)
  assert.ok(G.criterion('hstripes').yes.has('ZA'))
})

test('Describe It and Higher or Lower say only what the attributes mean', async () => {
  // The clue lines go through t() (src/i18n): with no language loaded it is the English.
  const { t } = await src('i18n/index.ts')
  const D = screenLogic('DescribeItScreen.tsx', 'function describe', 'interface Round', { FLAG_ATTRIBS, STRIPES_V, t }, ['describe'])
  for (const f of FLAGS) {
    const lines = D.describe(f)
    // Colours in a coat of arms are left out, so the list is the main colours.
    assert.match(lines[0], /^Main colours: [a-z, ]+\.$/, f.code)
    assert.ok(!lines.some(l => /gold|crescent moon/.test(l)), f.code)
  }
  // Iran's crescents aren't moons; Jamaica's cross is diagonal.
  assert.ok(D.describe(flag('ZA')).includes('It has horizontal stripes.'))
  assert.ok(D.describe(flag('IR')).includes('There is a crescent.'))
  assert.ok(D.describe(flag('JM')).includes('There is a cross (upright or diagonal).'))
  const hl = fs.readFileSync(path.join(ROOT, 'src/components/HigherLowerScreen.tsx'), 'utf8')
  assert.match(hl, /"Flags with a coat of arms or emblem"/)
  assert.doesNotMatch(hl, /"Flags with a coat of arms"/)
})

// ── Flag Timeline years ───────────────────────────────────────────────────
// Checked against Wikipedia's "Flag of X" articles (their historical flags)
// and Flags of the World in November 2026.

const { CODEX } = await src('data/codex.ts')
const { timelineFlags } = await src('utils/timeline.ts')
const hist = (code, label) => {
  const hits = CODEX[code].flagHistory.filter(h => h.label.includes(label))
  assert.equal(hits.length, 1, `${code} ${label}`)
  return hits[0]
}
const years = (code, label, from, to) => {
  const h = hist(code, label)
  assert.deepEqual([h.fromYear, h.toYear], [from, to], `${code} ${label}`)
}

test('Flag Timeline years fixed after checking every round', () => {
  years('US', '38-Star', 1877, 1890)            // 43 stars from 4 July 1890
  years('RU', 'Tuvan', 1943, 1944)              // the Cyrillic ТАР flag pictured
  years('SK', 'Part of Czechoslovakia', 1920, 1992) // the blue triangle dates from 1920
  years('LY', 'Arab Republic of Libya', 1969, 1972) // then the Federation of Arab Republics flag
  years('RW', 'First tricolour', 1961, 1961)    // the "R" was added in September 1961
  years('TH', 'white chakra', 1782, 1817)       // then the elephant inside the chakra
  years('IR', 'Constitutional', 1907, 1933)
  years('IR', 'Pahlavi', 1933, 1980)            // the 1933 redesign, kept until July 1980
  years('IQ', 'First Republic', 1959, 1963)     // adopted 1 January 1959
  years('CU', 'Ten Years', 1868, 1869)          // Céspedes's flag, until the Guáimaro Assembly
  years('EC', 'Republic of Ecuador (early)', 1845, 1860) // tricolour back on 26 September 1860
  years('BO', 'Early Republic', 1825, 1826)
  years('PE', 'San Mart', 1820, 1822)
  years('LC', 'Saint Lucia', 1967, null)        // adopted 1 March 1967, before independence
  years('TV', 'republican variant', 1995, 1997) // 22 December 1995 to 11 April 1997
  years('CL', 'Chilean Flag', 1817, null)       // adopted 18 October 1817
  years('CL', 'Patria Vieja', 1812, 1814)
  years('GQ', 'Macías', 1978, 1979)
  years('KM', 'Flag of the Comoros', 2001, null) // adopted 23 December 2001
  assert.ok(!CODEX.KM.flagHistory.some(h => /Transitional/.test(h.label)), 'the Comoros "transitional flag" was the current one')
  years('TM', 'Turkmen SSR', 1953, 1974)
  // The picture is the flag of that period.
  assert.match(hist('SE', 'Union Mark').flagUrl, /3b2e1e6bea8f6d8c|Swedish_civil_ensign/) // with the union mark
  assert.match(hist('CU', 'US military').flagUrl, /f35f2d85035c03fc|45_stars/)              // 45 stars in 1898–1902
  assert.doesNotMatch(hist('VN', 'Cochinchina').flagUrl, /^\/flags\/fr\.svg$|506a790117cd5910/) // not France's tricolour
})

test('Flag Timeline never shows the same flag twice', () => {
  for (const [code, e] of Object.entries(CODEX)) {
    const top = e.flagHistory
    for (const h of top.filter(x => x.sameFlagAs !== undefined)) {
      const target = top.filter(x => x.fromYear === h.sameFlagAs)
      assert.equal(target.length, 1, `${code} ${h.label}: sameFlagAs ${h.sameFlagAs} names one entry`)
      assert.equal(target[0].sameFlagAs, undefined, `${code} ${h.label}: no chains`)
      assert.ok(!timelineFlags(top).includes(h), `${code} ${h.label} is shown`)
    }
  }
  // Restored flags (Armenia 1918 and 1990), flags kept by a new state (the
  // Ottoman flag, Turkey's) and re-specified ones (Burundi 1982) show once.
  const shown = (code, label) => timelineFlags(CODEX[code].flagHistory).some(h => h.label.includes(label))
  for (const [code, label] of [['AM', 'First Republic'], ['DE', 'Weimar'], ['DE', 'West Germany'], ['DE', 'transitional'],
    ['FR', 'First Republic'], ['TR', 'Ottoman flag (1844)'], ['SY', 'independence era'], ['SY', 'United Arab Republic'],
    ['LY', 'Kingdom of Libya'], ['GH', 'Independence flag'], ['BI', 'Early republic'], ['LB', 'Free Lebanon'], ['VN', 'Democratic Republic']]) {
    assert.ok(!shown(code, label), `${code} ${label}`)
  }
  for (const [code, label] of [['AM', 'Republic of Armenia'], ['DE', 'German Empire'], ['TR', 'Flag of Turkey'], ['LB', 'Lebanese Republic']]) {
    assert.ok(shown(code, label), `${code} ${label}`)
  }
})

// ── Symbol Hunt ───────────────────────────────────────────────────────────

test('Symbol Hunt symbols list every flag that clearly has them', () => {
  for (const c of codes('NA EC BO')) assert.ok(symbol('sun').codes.has(c), `sun: ${c}`)
  for (const c of FACTS.flagSun.yes) assert.ok(symbol('sun').codes.has(c), `sun: ${c}`)
  for (const c of codes('VU GD HT FJ LK GT BO EC SV DO PY TM')) assert.ok(symbol('plant').codes.has(c), `plant: ${c}`)
  for (const c of FACTS.flagPlant.yes) assert.ok(symbol('plant').codes.has(c), `plant: ${c}`)
  for (const c of codes('EC BO')) assert.ok(symbol('bird').codes.has(c), `bird: ${c}`)
  for (const c of FACTS.flagWeapon.yes) assert.ok(symbol('weapon').codes.has(c), `weapon: ${c}`)
  assert.ok(symbol('cross').codes.has('TV'))
  for (const s of SYMBOLS) {
    assert.ok(s.codes.size >= 5, s.id)
    for (const c of s.also) assert.ok(!s.codes.has(c), `${s.id}: ${c} is both a pick and arguable`)
  }
})

test('Symbol Hunt decoys exist and have a flag', () => {
  assert.ok(SAFE_DECOY_IDS.length >= 20)
  for (const id of SAFE_DECOY_IDS) {
    const f = OTHER_IDENTITY_FLAGS.find(x => x.id === id)
    assert.ok(f && !f.noFlag && f.flagUrl, id)
  }
  // Ones that carry a hunt symbol must never be decoys.
  for (const id of codes('scotland england red-cross quebec faroe red-crescent trnc sadr kurdistan tibet sikh nordic-council cascadia hispanidad cusco-inca')) {
    assert.ok(!SAFE_DECOY_IDS.includes(id), id)
  }
})

// ── Flag Families ─────────────────────────────────────────────────────────

// msg() marks the screen's text for translation (src/i18n); here it's the English itself.
const msg = s => s

const FF = screenLogic('FlagFamiliesScreen.tsx', 'const FAMILY_DEFS', 'const TOTAL_ROUNDS',
  { FLAGS, FLAG_ATTRIBS, msg }, ['FAMILY_DEFS', 'heldBack', 'tryPair', 'buildRounds'])
const family = id => FF.FAMILY_DEFS.find(d => d.id === id)

test('Flag Families lists', () => {
  const all = new Set(FLAGS.map(f => f.code))
  for (const d of FF.FAMILY_DEFS) {
    for (const c of [...d.codes, ...(d.maybe ?? [])]) assert.ok(all.has(c), `${d.id}: ${c} is not a flag`)
    for (const c of d.maybe ?? []) assert.ok(!d.codes.includes(c), `${d.id}: ${c} is a code and a maybe`)
  }
  const has = (id, c) => family(id).codes.includes(c) || (family(id).maybe ?? []).includes(c)
  assert.ok(family('red-white').codes.includes('LV'))
  assert.ok(!family('south-cross').codes.includes('SB')) // five stars, not the Southern Cross
  assert.ok(!family('yellow-dom').codes.includes('VE')) // three equal bands
  assert.ok(family('one-star').codes.includes('SS'))
  for (const c of family('pan-arab').codes) assert.ok(family('has-black').codes.includes(c), `${c} has black`)
  // Every flag whose colours fit a palette rule is a member or a maybe.
  const exactly = (cols, a) => a.colors.length === cols.length && cols.every(c => a.colors.includes(c))
  for (const f of FLAGS) {
    const a = attr(f.code)
    if (a.colors.includes('black')) assert.ok(has('has-black', f.code), `has-black: ${f.code}`)
    if (exactly(['red', 'white'], a)) assert.ok(has('red-white', f.code), `red-white: ${f.code}`)
    if (exactly(['blue', 'white'], a)) assert.ok(has('blue-white', f.code), `blue-white: ${f.code}`)
    if (['red', 'white', 'blue'].every(c => a.colors.includes(c))) assert.ok(has('rwb', f.code), `rwb: ${f.code}`)
  }
})

test('Flag Families rounds have one right sort', () => {
  const defs = FF.FAMILY_DEFS
  let pairs = 0
  for (const A of defs) for (const B of defs) {
    if (A === B) continue
    const r = FF.tryPair(A, B)
    if (!r) continue
    pairs++
    const notA = FF.heldBack(A, B), notB = FF.heldBack(B, A)
    for (const { flag: f, family: side } of r.flags) {
      const [mine, other, held] = side === 'A' ? [A, B, notB] : [B, A, notA]
      assert.ok(mine.codes.includes(f.code), `${f.code} is not ${mine.id}`)
      assert.ok(!other.codes.includes(f.code) && !(other.maybe ?? []).includes(f.code), `${f.code} could be ${other.id}`)
      assert.ok(!held.has(f.code), `${f.code} held back by ${other.id}`)
    }
  }
  assert.ok(pairs >= 500, `only ${pairs} family pairs make a round`)
  for (let i = 0; i < 200; i++) assert.equal(FF.buildRounds(5).length, 5)
})

// ── Odd One Out ───────────────────────────────────────────────────────────

const OOO = screenLogic('OddOneOutScreen.tsx', 'const FEATURES', 'const TOTAL_ROUNDS',
  { FLAGS, FLAG_ATTRIBS, FACTS, OFFICIAL, ACCENT: { play: '' }, msg }, ['CATEGORIES', 'buildRounds'])

test('Odd One Out: the odd one never belongs, and answers spread out', () => {
  const count = {}
  let rounds = 0
  for (let g = 0; g < 1000; g++) {
    const game = OOO.buildRounds(5)
    assert.equal(game.length, 5)
    const odds = game.map(r => r.flags[r.oddIndex].code)
    assert.equal(new Set(odds).size, 5, `an answer repeats in one game: ${odds}`)
    for (const r of game) {
      const cat = OOO.CATEGORIES.find(c => c.question === r.question)
      const odd = r.flags[r.oddIndex].code
      assert.ok(!cat.codes.has(odd) && !cat.unsure.has(odd), `${cat.id}: ${odd} is the odd one`)
      for (const f of r.flags) if (f.code !== odd) assert.ok(cat.codes.has(f.code) && !cat.unsure.has(f.code), `${cat.id}: ${f.code}`)
      count[odd] = (count[odd] ?? 0) + 1
      rounds++
    }
  }
  const [top, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0]
  assert.ok(n / rounds < 0.06, `${top} is the answer in ${(100 * n / rounds).toFixed(1)}% of rounds`)
})

test('Odd One Out lists and wording', () => {
  const cat = id => OOO.CATEGORIES.find(c => c.id === id)
  assert.deepEqual([...cat('english').codes].sort(), [...OFFICIAL.en.yes].sort())
  for (const c of codes('CY ET')) assert.ok(!cat('english').codes.has(c), c)
  for (const c of codes('AD TD ET XK LA MK RS SM VA')) assert.ok(cat('landlocked').codes.has(c), c)
  assert.ok(!cat('landlocked').codes.has('MR')) // Atlantic coast
  for (const c of codes('AZ KZ TM')) assert.ok(cat('landlocked').unsure.has(c), c) // Caspian
  for (const c of codes('BH TW')) assert.ok(cat('island').codes.has(c), c)
  for (const c of codes('AD AG BS BZ BT KH GD KN LC VC PG SB TO TV VA')) assert.ok(cat('monarchy').codes.has(c), c)
  for (const c of codes('BB TT')) assert.ok(!cat('monarchy').codes.has(c), c) // republics
  for (const c of codes('SI BA MC PS')) assert.ok(cat('mediterr').codes.has(c), c)
  assert.ok(cat('nato').codes.has('SE'))
  const qs = OOO.CATEGORIES.map(c => c.question).join('\n')
  assert.match(qs, /NOT from the Americas\?/)
  assert.match(qs, /NOT from the Middle East\?/)
  assert.ok(OOO.CATEGORIES.some(c => c.themeLabel === 'European flags'))
  // The Middle East is in Asia: none of its flags can be the "not from Asia" answer.
  for (const c of codes('SA IR IL')) assert.ok(cat('region-Asia').codes.has(c), c)
})

// ── Text facts and other data ─────────────────────────────────────────────

test('flag tips and fun facts', () => {
  assert.match(flag('TR').distinguishingTip, /white disc/)
  assert.match(flag('CY').funFact, /Kosovo/)
  assert.match(flag('LI').funFact, /Uzbekistan/)
  assert.match(flag('MZ').funFact, /assault rifle/)
  assert.match(flag('KZ').distinguishingTip, /in the centre/)
  assert.doesNotMatch(flag('HR').funFact, /more than any other/)
  assert.match(flag('SM').distinguishingTip, /white-over-light blue/)
  assert.match(flag('CL').distinguishingTip, /white-over-red/)
  assert.match(flag('DM').funFact, /Nicaragua/)
  assert.doesNotMatch(flag('LB').funFact, /only flag/)
})

test('Crimea and Sevastopol are listed under Ukraine only', async () => {
  const { CHALLENGE_CONTINENTS } = await src('data/challenges.ts')
  const countries = CHALLENGE_CONTINENTS.flatMap(c => c.countries)
  const names = code => countries.find(c => c.code === code).subRegions.map(s => s.name)
  for (const n of ['Crimea', 'Sevastopol']) {
    assert.ok(names('UA').includes(n), `Ukraine: ${n}`)
    assert.ok(!names('RU').includes(n), `Russia: ${n}`)
  }
  const ru = countries.find(c => c.code === 'RU')
  assert.equal(parseInt(ru.subTitle), ru.subRegions.length)
})

test('capital quiz never offers a real capital as a wrong answer', async () => {
  const { CITIES } = await src('data/cities.ts')
  for (const c of ['Cape Town', 'Bloemfontein', 'Pretoria']) assert.ok(!CITIES.ZA.includes(c), c)
})

test('language samples are all different', async () => {
  const { LANGUAGES } = await src('data/languages.ts')
  const seen = new Map()
  for (const l of LANGUAGES) {
    assert.ok(!seen.has(l.sample), `${l.code} has the same sample as ${seen.get(l.sample)}`)
    seen.set(l.sample, l.code)
  }
})

test('Language Quiz: close languages each have a sentence only they write, and the choices are fair', async () => {
  const { LANGUAGES } = await src('data/languages.ts')
  const { getChoices } = await src('utils/languageQuiz.ts')
  const lang = code => LANGUAGES.find(l => l.code === code) ?? assert.fail(code)
  const words = code => new Set(lang(code).sample.toLowerCase().split(/[^\p{L}']+/u))
  // Each sentence holds a word the other language spells or says differently, so
  // a close neighbour among the choices is a fair trap, not a second right answer.
  // (The old Indonesian sun sentence was word for word Malay; the old Croatian one, Serbian.)
  const MARKERS = {
    id: ['taksi', 'stasiun'], ms: ['teksi', 'stesen', 'bas'], // Indonesian vs Malay spelling
    hr: ['kavu', 'kruh', 'prije'], // Serbian: kafu, hleb, pre
    no: ['sola', 'opp'], da: ['op'], // Danish op, Norwegian opp
  }
  for (const [code, marks] of Object.entries(MARKERS)) for (const m of marks) assert.ok(words(code).has(m), `${code} sample lacks "${m}"`)
  assert.ok(!words('id').has('teksi') && !words('ms').has('taksi'))
  for (const t of LANGUAGES) for (let i = 0; i < 40; i++) {
    const choices = getChoices(t, LANGUAGES, `seed${i}`)
    assert.equal(choices.length, 4, t.code)
    assert.equal(new Set(choices.map(c => c.code)).size, 4, t.code)
    assert.equal(choices.filter(c => c.code === t.code).length, 1, t.code)
    for (const c of choices) if (c.code !== t.code) assert.notEqual(c.sample, t.sample, `${t.code}/${c.code}`)
  }
})

test('ethnic flag names', async () => {
  const { ETHNIC_FLAGS } = await src('data/ethnicFlags.ts')
  const names = ETHNIC_FLAGS.flatMap(r => r.groups.flatMap(g => g.items.map(i => i.name)))
  assert.ok(names.includes('British subjects'))
  assert.ok(!names.some(n => /subjecters/.test(n)))
})

// ── Former U.S. state flags (Codex section below Coats of arms) ──────────────
test('former U.S. state flags: real states, sane years in order, a note and a free licence each', async () => {
  const { FORMER_STATE_FLAGS, CURRENT_STATE_FLAGS, stateFlagTitle, commonsPage, licenceUrl } = await src('data/formerStateFlags.ts')
  const { commonsFlag } = await src('data/flagUrl.ts')
  const { CHALLENGE_CONTINENTS } = await src('data/challenges.ts')
  const us = CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === 'US')
  const STATES = new Set(us.subRegions.filter(s => s.group === 'States').map(s => s.name))
  assert.equal(STATES.size, 50)
  const FREE = /^(Public domain|CC0|CC BY(-SA)? \d\.\d)$/
  const year = new Date().getFullYear()
  assert.ok(FORMER_STATE_FLAGS.length >= 30, `flags: ${FORMER_STATE_FLAGS.length}`)
  assert.equal(new Set(FORMER_STATE_FLAGS.map(x => x.id)).size, FORMER_STATE_FLAGS.length, 'unique ids')
  assert.equal(new Set(FORMER_STATE_FLAGS.map(stateFlagTitle)).size, FORMER_STATE_FLAGS.length, 'unique titles')
  // The ones Sean asked for are there, with their years.
  const has = (state, from, to) => assert.ok(FORMER_STATE_FLAGS.some(x => x.state === state && x.from === from && x.to === to), `${state} ${from}–${to}`)
  has('Mississippi', 1894, 2020); has('Mississippi', 1861, 1865); has('Georgia', 1956, 2001); has('Georgia', 2001, 2003)
  has('Utah', 1922, 2011); has('Utah', 2011, 2024); has('Minnesota', 1957, 1983); has('Minnesota', 1983, 2024); has('Maine', 1901, 1909)
  let prev = null
  for (const x of FORMER_STATE_FLAGS) {
    const where = stateFlagTitle(x)
    assert.ok(STATES.has(x.state), `${where}: not a state`)
    assert.ok(Number.isInteger(x.from) && Number.isInteger(x.to) && x.from >= 1776 && x.from <= x.to && x.to <= year, `${where}: years`)
    if (prev) assert.ok(prev.state < x.state || (prev.state === x.state && prev.from <= x.from), `${where}: states A–Z, oldest first`)
    prev = x
    const now = CURRENT_STATE_FLAGS[x.state]
    assert.ok(now, `${where}: no current flag`)
    assert.ok(x.to <= now.since, `${where}: ends after today's flag began (${now.since})`)
    assert.match(x.note, /^[A-Z][^<>{}[\]]{30,200}\.$/, `${where}: note`)
    assert.match(x.licence, FREE, `${where}: licence`)
    if (/^CC BY/.test(x.licence)) assert.match(licenceUrl(x.licence), /^https:\/\/creativecommons\.org\//, `${where}: licence link`)
    assert.equal(typeof x.author, 'string')
    // flagUrl is fp() of the same file (the build resolves the literal).
    assert.equal(x.flagUrl, commonsFlag(x.file.replace(/ /g, '_')), `${where}: flagUrl and file disagree`)
    assert.match(commonsPage(x.file), /^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/, `${where}: Commons page`)
  }
  // Today's flags are the ones the app shows for the states.
  for (const [state, now] of Object.entries(CURRENT_STATE_FLAGS)) {
    const sub = us.subRegions.find(s => s.name === state)
    assert.equal(now.flagUrl, sub.flagUrl, `${state}: today's flag`)
    assert.ok(FORMER_STATE_FLAGS.some(x => x.state === state), `${state}: today's flag but no former one`)
  }
})

test('former U.S. state flags: in the Codex under Coats of arms, loaded on open, in the Mega Codex', async () => {
  const screen = fs.readFileSync(path.join(ROOT, 'src/components/CodexScreen.tsx'), 'utf8')
  assert.match(screen, /<ArmsCodexSection \/>\}\n(\s*\{\/\*[^\n]*\*\/\}\n)?\s*\{!isSearching && <FormerStateFlagsSection \/>\}/, 'right below Coats of arms')
  assert.match(screen, /import\('\.\.\/data\/formerStateFlags'\)/)
  for (const m of screen.matchAll(/^import\s+(?!type\b)[^\n]*from\s+'([^']+)'/gm)) assert.ok(!/formerStateFlags/.test(m[1]), 'imported eagerly')
  const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
  const { FORMER_STATE_FLAGS, stateFlagTitle } = await src('data/formerStateFlags.ts')
  const titles = new Set(ALL_FLAGS_AZ.map(f => f.title))
  for (const x of FORMER_STATE_FLAGS) assert.ok(titles.has(stateFlagTitle(x)), `${stateFlagTitle(x)}: not in the Mega Codex (or search)`)
})

// ── Historical flags (Dead or Alive, the historical flags quiz) ──────────

const HIST = await src('data/historicalFlags.ts')
const histById = new Map(HIST.HISTORICAL_FLAGS.map(h => [h.id, h]))
const deadOrAliveSkips = () => {
  const text = fs.readFileSync(path.join(ROOT, 'src/components/DeadOrAliveScreen.tsx'), 'utf8')
  const body = text.match(/const MISLEADING = new Set\(\[([\s\S]*?)\]\)/)[1].replace(/\/\/[^\n]*/g, '')
  return new Set([...body.matchAll(/"([^"]+)"/g)].map(m => m[1]))
}

test('Dead or Alive: never calls a flag that is still flown dead', async () => {
  const skip = deadOrAliveSkips()
  for (const id of skip) assert.ok(histById.has(id), `MISLEADING names "${id}", which is not a historical flag`)
  const alive = h => skip.has(h.id) || /present/i.test(h.era)
  // Still flown today: the entity itself lives on with this flag.
  for (const id of ['iroquois', 'buganda', 'ainu', 'inca-wiphala', 'cherokee-nation', 'somaliland'])
    assert.match(histById.get(id).era, /present$/, `${id}: still exists, era must end "present"`)
  // Still flown as a national, regional, city, ethnic or service flag, or identical to one.
  for (const id of ['smom', 'kingdom-england', 'kingdom-scotland', 'hawaii', 'texas-republic', 'tibet', 'ashanti',
    'crimean-pr', 'first-east-turkestan', 'south-maluku', 'belarusian-pr', 'grand-duchy-lithuania', 'entre-rios',
    'treinta-y-tres', 'empire-japan-naval', 'kingdom-bulgaria', 'kingdom-romania', 'first-republic-armenia',
    'azerbaijan-democratic-republic', 'old-swiss-confederacy', 'dutch-republic', 'transjordan', 'arab-federation', 'hatay',
    'first-philippine-republic', 'kingdom-nepal', 'korean-empire', 'kingdom-rwanda', 'libyan-arab-republic',
    'first-slovak-republic', 'principality-catalonia', 'bavaria', 'electorate-hesse', 'free-city-hamburg'])
    assert.ok(alive(histById.get(id)), `${id}: its flag is still flown, so Dead or Alive must not deal it as dead`)
  // A modern country's own flag file under a historical name is alive too.
  const { fp } = await src('data/flagUrl.ts')
  const modern = new Map(FLAGS.map(f => [fp(`Flag_of_${f.name.replace(/ /g, '_')}.svg`), f.name]))
  for (const h of HIST.HISTORICAL_FLAGS)
    if (modern.has(h.flagUrl)) assert.ok(alive(h), `${h.id} shows the flag of ${modern.get(h.flagUrl)}`)
})

test('historical flags quiz: a flag that looks the same is never a wrong answer', () => {
  const seen = new Set()
  for (const group of HIST.SAME_LOOK) for (const id of group) {
    assert.ok(histById.has(id), `SAME_LOOK names "${id}", which is not a historical flag`)
    assert.ok(!seen.has(id), `${id} is in two SAME_LOOK groups`)
    seen.add(id)
  }
  assert.ok(HIST.sameLook('duchy-warsaw', 'kingdom-bohemia') && !HIST.sameLook('duchy-warsaw', 'kingdom-italy'))
  const HF = screenLogic('HistoricalFlagScreen.tsx', 'function pickChoices', 'interface Round',
    { HISTORICAL_FLAGS: HIST.HISTORICAL_FLAGS, sameLook: HIST.sameLook }, ['pickChoices'])
  for (const group of HIST.SAME_LOOK) for (const id of group) for (let i = 0; i < 20; i++) {
    const choices = HF.pickChoices(histById.get(id))
    assert.equal(choices.length, 4)
    assert.equal(new Set(choices.map(c => c.id)).size, 4)
    for (const c of choices) if (c.id !== id) assert.ok(!group.includes(c.id), `${id}: ${c.id} offered as a wrong answer`)
  }
})

test('historical flags: fact-check corrections stay fixed', () => {
  // Entries with no real flag of their own were removed (a map, a modern county
  // flag, modern sports flags, and a duplicate showing Tatarstan's flag).
  for (const id of ['khanate-kazan', 'khanate-astrakhan', 'mombasa', 'tubuai', 'rapa']) assert.ok(!histById.has(id), id)
  assert.match(histById.get('kazan-khanate').flagUrl, /\S/)
  assert.doesNotMatch(histById.get('somaliland').note, /unrecognized by any/, 'Israel recognized Somaliland in December 2025')
  assert.match(histById.get('uar').note, /2024/, 'Syria dropped the two-star flag after December 2024')
  assert.doesNotMatch(histById.get('maine-republic').name, /Republic/, 'there was no Republic of Maine')
  assert.equal(histById.get('kingdom-naples').era, '1282–1816')
  assert.equal(histById.get('rif').region, 'Africa & Middle East')
  assert.match(histById.get('alba').name, /1796/, 'the flag is the 1796 republic\'s')
  assert.match(histById.get('indore').note, /Malhar Rao Holkar/, 'Indore was founded by Malhar Rao Holkar')
  assert.doesNotMatch(histById.get('pr-congo').note, /only avowedly/, 'it was the first, not the only, Marxist state in Africa')
})

// ── Identity flags (the identity flags quiz, Pride Roulette, /identity/) ───
// Fact-checked Nov 2026 against Wikipedia and its sources, the designers' own
// statements, Wikimedia Commons file pages and Flags of the World.

const ID = await src('data/identityFlags.ts')
const idById = new Map(ID.IDENTITY_FLAGS.map(f => [f.id, f]))
const idRaw = fs.readFileSync(path.join(ROOT, 'src/data/identityFlags.ts'), 'utf8')
/** The Commons file an entry's fp("…") call names, read from the source. */
const idFile = id => idRaw.slice(idRaw.indexOf(`id: "${id}"`)).match(/flagUrl: (?:fp\("([^"]+)"\)|"")/)[1] ?? ''

test('identity quiz and Pride Roulette: a flag that looks the same is never a wrong answer', () => {
  const seen = new Set()
  for (const group of ID.SAME_LOOK) for (const id of group) {
    assert.ok(idById.has(id), `SAME_LOOK names "${id}", which is not a shown identity flag`)
    assert.ok(!seen.has(id), `${id} is in two SAME_LOOK groups`)
    seen.add(id)
  }
  assert.ok(ID.sameLook('ancom', 'anarcho-syndicalism') && !ID.sameLook('ancom', 'ancap'))
  // Entries that show the very same image (same file, or byte-identical
  // self-hosted copies) must share a group.
  const imageKey = url => url.startsWith('/') ? fs.readFileSync(path.join(ROOT, 'public', url)).toString('base64') : url
  const byImg = new Map()
  for (const f of ID.IDENTITY_FLAGS.filter(f => f.flagUrl)) {
    const k = imageKey(f.flagUrl)
    byImg.set(k, [...(byImg.get(k) ?? []), f.id])
  }
  for (const ids of byImg.values()) if (ids.length > 1)
    for (const id of ids.slice(1)) assert.ok(ID.sameLook(ids[0], id), `${ids[0]} and ${id} show the same image: add them to SAME_LOOK`)

  const IF = screenLogic('IdentityFlagScreen.tsx', 'function pickChoices', 'interface Round', { sameLook: ID.sameLook }, ['pickChoices'])
  const PR = screenLogic('PrideRouletteScreen.tsx', 'function buildDeck', 'export default function',
    { LGBTQ_FLAGS: ID.LGBTQ_FLAGS, sameLook: ID.sameLook }, ['buildDeck'])
  for (const group of ID.SAME_LOOK) for (const id of group) {
    const target = idById.get(id)
    const pool = ID.IDENTITY_FLAGS.filter(f => f.category === target.category && f.flagUrl && !f.noFlag)
    for (let i = 0; i < 20; i++) {
      const choices = IF.pickChoices(target, pool)
      assert.equal(choices.length, 4)
      assert.equal(new Set(choices.map(c => c.id)).size, 4)
      for (const c of choices) if (c.id !== id) assert.ok(!group.includes(c.id), `quiz: ${c.id} offered as a wrong answer for ${id}`)
    }
  }
  for (let i = 0; i < 20; i++) for (const round of PR.buildDeck(ID.LGBTQ_FLAGS.length)) {
    assert.equal(new Set(round.choices.map(c => c.id)).size, 4)
    for (const c of round.choices) if (c.id !== round.target.id)
      assert.ok(!ID.sameLook(c.id, round.target.id), `Pride Roulette: ${c.id} offered as a wrong answer for ${round.target.id}`)
  }
})

test('identity flags: fact-check corrections stay fixed', () => {
  const note = id => idById.get(id).note
  // Images that showed something else: these entries now name the right file.
  assert.equal(idFile('poly-modern'), 'Tricolor_Polyamory_Pride_Flag.svg', 'the 2022 polyamory flag, not an infinity-heart variant of the 1995 one')
  assert.equal(idFile('pride-queer'), 'Queer_Flag.svg')
  assert.equal(idFile('omnisexual'), 'Omnisexuality_flag.svg', 'light pink on top, not the upside-down file')
  assert.equal(idFile('peace-flag'), 'PACE-flag.svg', 'the rainbow PACE flag, not a proposed dove flag')
  assert.equal(idFile('normandy'), 'Flag_of_Normandie.svg', 'Flag_of_Normandy.svg now redirects to the Nordic-cross flag')
  assert.equal(idFile('friuli'), 'Bandiere_dal_Friûl.svg', 'the blue flag, not a red "war flag"')
  assert.equal(idFile('cabinda'), 'Flag_of_Cabinda_(FLEC_propose).svg')
  assert.equal(idFile('novorossiya'), 'War_flag_of_Novorussia.svg')
  // No real flag on Commons: the old files were an Italian town's flag and a flag of the Americas.
  for (const id of ['taino', 'yup-ik']) assert.ok(!idById.has(id), `${id} should stay hidden until a real flag is found`)
  assert.equal(idById.get('vergina').category, 'Pan-National & Ethnic')
  // Notes.
  assert.match(note('somaliland'), /Israel/, 'Israel recognized Somaliland in December 2025')
  assert.match(note('rojava'), /2026/, 'the region was integrated into the Syrian state in August 2026')
  assert.doesNotMatch(note('pan-slavic'), /inspired the flags of Russia/, 'the pan-Slavic colours came from the Russian flag')
  assert.doesNotMatch(note('earth-flag'), /^John McConnell's 1969 Earth Day flag: NASA's 'Blue Marble'/, 'the Blue Marble was taken in 1972')
  assert.doesNotMatch(note('jolly-roger'), /signal of 'no quarter'/, 'the red flag meant no quarter')
  assert.doesNotMatch(note('poly-original'), /infinite love/, 'the pi is the first letter of polyamory')
  assert.match(note('disability-pride'), /2016/)
  assert.doesNotMatch(note('disability-pride'), /2019/)
  assert.doesNotMatch(note('mercosur'), /on blue/, 'the Mercosur flag is white')
  assert.doesNotMatch(note('wy'), /sculptor/, 'Paul Delprat is a painter')
  assert.match(note('outer-baldonia'), /1949/)
  assert.doesNotMatch(note('tigray'), /sunburst/)
  assert.doesNotMatch(note('vojvodina'), /green/)
  assert.doesNotMatch(note('achillean'), /two green carnations/)
  assert.doesNotMatch(note('transnistria'), /the only territory/)
  for (const f of ID.IDENTITY_FLAGS) assert.doesNotMatch(f.note, /kultrun drag/, f.id)
})

// ── Geography: capitals, land borders, population and area ─────────────────
// Fact-checked Nov 2026 against Wikipedia's lists of national capitals and of
// land borders, the World Bank (population 2025) and the CIA World Factbook.

const { CAPITALS } = await src('data/capitals.ts')
const { OTHER_CAPITALS } = await src('data/countryFacts.ts')
const BORDERS = await src('data/borders.ts')
const { STATS, STAT_CODES } = await src('data/countryStats.ts')
const { CITIES } = await src('data/cities.ts')
const capitalOf = code => CAPITALS.find(c => c.code === code)?.capital
const nameToCode = new Map(FLAGS.map(f => [f.name, f.code]))

test('capitals: Equatorial Guinea moved to Ciudad de la Paz, and the disputed ones', () => {
  // Presidential decree of 2 January 2026 (Africanews, 5 January 2026).
  assert.equal(capitalOf('GQ'), 'Ciudad de la Paz')
  assert.ok(OTHER_CAPITALS.GQ.includes('Malabo'), 'Malabo stays a "maybe" for Connections')
  // So new that Connections only treats it as arguable: never a member or a decoy.
  assert.ok(FACTS.plannedCapital.maybe.includes('GQ') && FACTS.capitalNotLargest.maybe.includes('GQ'))
  const want = {
    BO: 'Sucre', CI: 'Yamoussoukro', LK: 'Sri Jayawardenepura Kotte', SZ: 'Mbabane', MM: 'Naypyidaw',
    KZ: 'Astana', ID: 'Jakarta', NR: 'Yaren', PW: 'Ngerulmud', TZ: 'Dodoma', ZA: 'Pretoria', BJ: 'Porto-Novo',
    BI: 'Gitega', XK: 'Pristina', NL: 'Amsterdam', MY: 'Kuala Lumpur', CH: 'Bern',
  }
  for (const [code, city] of Object.entries(want)) assert.equal(capitalOf(code), city, code)
  assert.deepEqual(CAPITALS.map(c => c.code).sort(), FLAGS.map(f => f.code).sort(), 'one capital per flag')
})

test('capital quiz never offers a real co-capital as a wrong answer', () => {
  const coCapitals = { BO: ['La Paz'], ZA: ['Cape Town', 'Bloemfontein'], LK: ['Colombo'], SZ: ['Lobamba'], BJ: ['Cotonou'], MY: ['Putrajaya'] }
  for (const [code, cities] of Object.entries(coCapitals)) {
    for (const c of cities) {
      assert.ok(!(CITIES[code] ?? []).includes(c), `${code}: ${c} is a distractor`)
      assert.ok(OTHER_CAPITALS[code].includes(c), `${code}: ${c} missing from OTHER_CAPITALS`)
    }
  }
  const Q = screenLogic('CapitalQuizScreen.tsx', 'const ACC = ', 'export default function',
    { CAPITALS, CITIES, OTHER_CAPITALS, ACCENT: { drill: '' } }, ['buildCapitalQuiz'])
  for (let i = 0; i < 40; i++) {
    for (const q of Q.buildCapitalQuiz(CAPITALS.length)) {
      assert.equal(q.choices[q.correctIndex], q.target.capital)
      assert.equal(new Set(q.choices).size, 4, `${q.target.code}: ${q.choices}`)
      if (q.target.code === 'PS') assert.ok(!q.choices.includes('Jerusalem'), 'Palestine claims Jerusalem')
    }
  }
  const M = screenLogic('CapitalMatchScreen.tsx', 'const ROUNDS = 4', 'function CapitalMatchGame',
    { CAPITALS, FLAGS, OTHER_CAPITALS }, ['buildRounds', 'clash'])
  const rec = code => CAPITALS.find(c => c.code === code)
  assert.ok(M.clash(rec('IL'), rec('PS')) && !M.clash(rec('FR'), rec('DE')))
  for (let i = 0; i < 300; i++) {
    const rounds = M.buildRounds()
    assert.equal(new Set(rounds.flatMap(r => r.left.map(c => c.code))).size, 20)
    for (const r of rounds) for (const a of r.left) for (const b of r.left) if (a !== b) assert.ok(!M.clash(a, b), `${a.code} with ${b.code}`)
  }
})

test('land borders: the graph matches Wikipedia, and the overseas or disputed ones are listed apart', () => {
  const { neighborsOf, EXTRA_BORDERS, extraBorder, bordersAtAll, neighbourCountRange } = BORDERS
  const codesInFlags = new Set(FLAGS.map(f => f.code))
  for (const f of FLAGS) for (const n of neighborsOf(f.code)) {
    assert.ok(n !== f.code && codesInFlags.has(n), `${f.code}: ${n}`)
    assert.ok(neighborsOf(n).includes(f.code), `${f.code}–${n} is one-way`)
  }
  // Neighbour counts from Wikipedia's "List of countries and territories by
  // number of land borders" (own territory; extras counted separately).
  const counts = { RU: 14, CN: 14, DE: 9, CD: 9, BR: 9, AT: 8, FR: 8, RS: 8, TZ: 8, ZM: 8, TR: 8, SA: 7, IN: 6, ES: 3, PT: 1, GB: 1, IE: 1, CA: 1, DK: 1, MA: 1, XK: 4, AL: 4, PS: 3, IL: 5, CU: 0, BH: 0, CY: 0 }
  for (const [code, n] of Object.entries(counts)) assert.equal(neighborsOf(code).length, n, `${code}: ${neighborsOf(code)}`)
  // Kosovo is a country here, as everywhere in the app.
  for (const c of codes('RS AL ME MK')) assert.ok(neighborsOf('XK').includes(c), c)
  assert.ok(STATS.XK && capitalOf('XK'), 'Kosovo has stats and a capital')
  // The extras: real, never in the graph, read after "only meet".
  const seen = new Set()
  for (const [a, b, where] of EXTRA_BORDERS) {
    assert.ok(codesInFlags.has(a) && codesInFlags.has(b), `${a}–${b}`)
    assert.ok(!neighborsOf(a).includes(b), `${a}–${b} is in the graph too`)
    assert.ok(!seen.has([a, b].sort().join()), `${a}–${b} twice`); seen.add([a, b].sort().join())
    assert.match(where, /^(at|in|on) [A-Z]|^(at|on|in) the [A-Z]|^in disputed [A-Z]/, `${a}–${b}: "${where}"`)
    assert.ok(bordersAtAll(a, b) && bordersAtAll(b, a) && extraBorder(b, a) === where)
  }
  const pairs = 'ES-MA GB-ES GB-CY FR-BR FR-SR FR-NL CA-DK CU-US SA-BH IN-AF MA-MR'.split(' ').map(p => p.split('-'))
  for (const [a, b] of pairs) assert.ok(extraBorder(a, b), `${a}–${b} missing`)
  assert.ok(!bordersAtAll('CY', 'TR'), 'Cyprus and Turkey share no land border')
  assert.deepEqual(neighbourCountRange('FR'), [8, 11])
  assert.deepEqual(neighbourCountRange('ES'), [3, 5])
  assert.deepEqual(neighbourCountRange('RS'), [7, 8], 'one fewer without Kosovo')
  assert.deepEqual(neighbourCountRange('XK'), [4, 4])
  assert.deepEqual(neighbourCountRange('DE'), [9, 9])
})

test('population and area: 2025 figures, Kosovo apart from Serbia, closest calls right', () => {
  assert.deepEqual(Object.keys(STATS).sort(), FLAGS.map(f => f.code).sort())
  for (const [c, s] of Object.entries(STATS)) assert.ok(s.pop > 0 && s.area > 0, c)
  const pop = c => STATS[c].pop, area = c => STATS[c].area
  assert.ok(pop('IN') > pop('CN'), 'India has passed China')
  assert.ok(pop('NG') > pop('BR') && pop('PK') > pop('NG') && pop('ID') > pop('PK'))
  assert.ok(area('RS') < 80 && Math.abs(area('RS') + area('XK') - 88.5) < 1, 'Serbia without Kosovo')
  assert.ok(area('KM') < 2, 'Comoros without Mayotte')
  assert.ok(area('SS') > area('CF'), 'South Sudan is bigger than the Central African Republic')
  assert.equal(area('FR'), 644, 'France with its overseas regions, as its population counts them')
  assert.equal(area('VA'), 0.00044, 'Vatican City is 44 hectares, as the Codex says')
  assert.ok(pop('TW') >= 23 && pop('TW') < 24)
  // Pairs the old figures got the wrong way round (Cyprus and Trinidad both
  // have about 1.37 M people) are now near ties, so no game asks about them.
  const ratio = (a, b) => Math.max(a, b) / Math.min(a, b)
  assert.ok(ratio(pop('CY'), pop('TT')) < 1.25)
})

test('Stat Clash only asks clear questions, and never a border count anyone could dispute', () => {
  const { neighborsOf, neighbourCountRange } = BORDERS
  const S = screenLogic('StatClashScreen.tsx', 'const rand = ()', 'const fmt',
    { STATS, STAT_CODES, neighborsOf, neighbourCountRange }, ['nextQ', 'val'])
  const metrics = new Set()
  for (let i = 0; i < 20000; i++) {
    const q = S.nextQ()
    metrics.add(q.metric)
    const a = S.val(q.metric, q.a), b = S.val(q.metric, q.b)
    if (q.metric === 'borders') {
      assert.ok(Math.abs(a - b) >= 2 && Math.min(a, b) >= 1)
      for (const c of [q.a, q.b]) assert.equal(neighbourCountRange(c)[1], neighborsOf(c).length, `${c}: count has overseas borders`)
    } else assert.ok(Math.max(a, b) / Math.min(a, b) >= 1.25, `${q.metric} ${q.a} ${q.b}`)
  }
  assert.equal(metrics.size, 4)
})

test('Odd Border Out: the impostor never borders the target, even overseas', () => {
  const { neighborsOf, countriesWithBorders, bordersAtAll } = BORDERS
  const O = screenLogic('OddBorderOutScreen.tsx', 'const ROUNDS = 6', 'function OddBorderGame',
    { FLAGS, neighborsOf, countriesWithBorders, bordersAtAll }, ['buildRounds', 'TARGETS'])
  let spain = 0
  for (let i = 0; i < 3000; i++) {
    for (const r of O.buildRounds()) {
      assert.ok(!bordersAtAll(r.target, r.odd) && r.odd !== r.target, `${r.target}: ${r.odd}`)
      for (const c of r.options) if (c !== r.odd) assert.ok(neighborsOf(r.target).includes(c))
      if (r.target === 'FR' || r.target === 'ES') spain++
    }
  }
  assert.ok(spain > 0)
})

test('Two Truths: the lie is always false and the truths are always true', () => {
  const { neighborsOf, bordersAtAll, neighbourCountRange } = BORDERS
  const TT = screenLogic('TwoTruthsScreen.tsx', 'const ROUNDS = 6', 'function TwoTruthsGame',
    { FLAGS, CAPITALS, neighborsOf, bordersAtAll, neighbourCountRange, STATS, OTHER_CAPITALS }, ['makeRound', 'POOL'])
  const flagOf = code => FLAGS.find(f => f.code === code)
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const claimed = (code, city) => [capitalOf(code), ...(OTHER_CAPITALS[code] ?? [])]
    .some(o => plain(o).includes(plain(city)) || plain(city).includes(plain(o)))
  const TRANS = codes('RU TR CY GE AM AZ KZ EG ID TL')
  // Regions a country can fairly be said to lie in besides its own.
  const ARGUABLE = { ES: ['Africa'], PT: ['Africa'], FR: ['Africa'], YE: ['Africa'], US: ['Oceania'], CL: ['Oceania'],
    MA: ['Middle East'], DZ: ['Middle East'], LY: ['Middle East'], TN: ['Middle East'], SD: ['Middle East'], AF: ['Middle East'], PK: ['Middle East'] }
  // Is this statement about `code` true? (null when it is neither: a lie must be false.)
  const truth = (code, { text, type }) => {
    let m
    if (type === 'capital') {
      m = text.match(/^Its capital is (.+)\.$/) ?? text.match(/^(.+) is one of its three capitals\.$/)
      assert.ok(m, text)
      if (m[1].replace(/\.?$/, '.') === capitalOf(code).replace(/\.?$/, '.')) return true
      return claimed(code, m[1]) ? null : false
    }
    if (type === 'region') {
      m = text.match(/^It lies in (?:the )?(.+)\.$/); assert.ok(m, text)
      if (m[1] === flagOf(code).region) return true
      return TRANS.includes(code) || (ARGUABLE[code] ?? []).includes(m[1]) ? null : false
    }
    if (type === 'borderCount') {
      const n = text === 'It has no land borders.' ? 0 : +(text.match(/^It has (\d+) land neighbours?\.$/) ?? [])[1]
      assert.ok(Number.isInteger(n), text)
      // True as the app counts (Kosovo included) when no overseas border
      // could add to it; a lie must be outside every way of counting.
      const [lo, hi] = neighbourCountRange(code)
      if (n === neighborsOf(code).length && hi === n) return true
      return n >= lo && n <= hi ? null : false
    }
    if (type === 'border') {
      m = text.match(/^It shares a land border with (.+)\.$/); assert.ok(m, text)
      const other = nameToCode.get(m[1]); assert.ok(other, text)
      return neighborsOf(code).includes(other) ? true : bordersAtAll(code, other) ? null : false
    }
    m = text.match(/^It is (larger|smaller) in area than (.+)\.$/) ?? text.match(/^It has (more|fewer) people than (.+)\.$/)
    assert.ok(m, text)
    const other = nameToCode.get(m[2]), metric = type === 'areaCmp' ? 'area' : 'pop'
    const a = STATS[code][metric], b = STATS[other][metric]
    assert.ok(Math.max(a, b) / Math.min(a, b) >= 1.25, `${code} vs ${other}: too close to ask`)
    return (m[1] === 'larger' || m[1] === 'more') === a > b
  }
  const lies = {}
  for (const f of TT.POOL) {
    for (let i = 0; i < 60; i++) {
      const r = TT.makeRound(f)
      assert.equal(r.stmts.length, 3)
      assert.equal(new Set(r.stmts.map(s => s.type)).size, 3, `${f.code}: repeated type`)
      r.stmts.forEach((s, j) => {
        const t = truth(f.code, s)
        if (j === r.falseIdx) {
          assert.equal(t, false, `${f.code}: the lie "${s.text}" is not clearly false`)
          lies[s.type] = (lies[s.type] ?? 0) + 1
        } else assert.equal(t, true, `${f.code}: the truth "${s.text}" is not true`)
      })
      if (f.code === 'IL' || f.code === 'PS') assert.ok(!r.stmts.some(s => s.type === 'capital'))
    }
  }
  for (const type of ['capital', 'region', 'borderCount', 'border', 'areaCmp', 'popCmp']) assert.ok(lies[type] > 50, `${type}: ${lies[type]} lies`)
})

// ── Subdivisions, territories and UK nations (fact-checked 2026-11-30) ───────
test('subdivision lists follow recent reorganisations, and each count matches its list', async () => {
  const { CHALLENGE_CONTINENTS } = await src('data/challenges.ts')
  const countries = CHALLENGE_CONTINENTS.flatMap(c => c.countries)
  const total = code => countries.find(c => c.code === code).subRegions.filter(s => !s.groupHeader).length
  const NOW = { VN: 34, DZ: 69, AO: 21, BF: 17, BI: 5, ML: 20, CF: 20, PH: 18, LA: 18, TL: 14, TH: 77, US: 56,
    ID: 38, KE: 47, NG: 37, LK: 9, PL: 16, SA: 13, GH: 16, SN: 14, ET: 14, NO: 15 }
  for (const [code, n] of Object.entries(NOW)) assert.equal(total(code), n, code)
  // "16 Voivodeships" counts the list exactly (a title with a "+" adds a capital or territory).
  for (const c of countries) {
    const m = c.subTitle.match(/^(\d+) [^\d+·,]+$/)
    if (m) assert.equal(total(c.code), Number(m[1]), `${c.code}: "${c.subTitle}" but ${total(c.code)} listed`)
  }
  const codes = countries.flatMap(c => c.subRegions.map(s => s.code))
  assert.equal(new Set(codes).size, codes.length, 'subdivision codes are unique')
})

test('territories never show a stand-in flag, and UK nation histories run newest first', async () => {
  const { TERRITORIES } = await src('data/territories.ts')
  const { UK_NATIONS } = await src('data/ukNations.ts')
  const all = Object.values(TERRITORIES).flat()
  // Commons' "Flag of the Cocos (Keeling) Islands" now redirects to Australia's flag.
  const cocos = all.find(t => t.name === 'Cocos (Keeling) Islands')
  assert.ok(cocos.noFlag && !cocos.flagUrl)
  for (const t of all) assert.equal(!t.flagUrl, !!t.noFlag, t.name)
  assert.match(all.find(t => t.name === 'British Indian Ocean Territory').note, /not come into force/)
  assert.doesNotMatch(all.find(t => t.name === 'Martinique').note, /with a hummingbird/)
  for (const n of UK_NATIONS) {
    const years = n.flagHistory.map(h => h.fromYear)
    assert.deepEqual(years, [...years].sort((a, b) => b - a), `${n.name}: newest first`)
  }
  const banner = UK_NATIONS[0].flagHistory.find(h => /Three Lions/.test(h.label))
  assert.equal(banner.toYear, 1340, 'quartered with France in 1340')
})

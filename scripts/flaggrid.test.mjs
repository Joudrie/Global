// Flag Grid (utils/flagGrid.ts, components/FlagGridScreen.tsx): the rules and
// the flag data they read, three years of daily grids (every square solvable,
// none too wide, no rule twice or nested in another, nine different answers
// possible, not much like the days before), answer checking and its wording,
// rarity and the score, the share text, saves and their merge rules, and the
// wiring that makes it game 59.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const G = await src('utils/flagGrid.ts')
const { FLAGS } = await src('data/flags.ts')
const { FLAG_ATTRIBS, STRIPES_V, DETAIL_COLORS } = await src('data/flagAttribs.ts')
const { FACTS } = await src('data/countryFacts.ts')
const { STATS } = await src('data/countryStats.ts')
const { shareResultText, SHARE_MAX } = await src('utils/resultShare.ts')
const { mergeSnapshots, ruleFor, summarize } = await src('utils/mergeProgress.ts')
const { REGISTRY, GAME_COUNT, currentId, SWITCHED_OFF } = await src('ui/registry.ts')
const { GAME_PAGES } = await import(path.join(ROOT, 'scripts/game-pages.mjs'))

const CODES = new Set(FLAGS.map(f => f.code))
const rule = id => G.criterion(id) ?? assert.fail(`no rule ${id}`)
const gridOf = (rows, cols, date = '2026-11-30') => ({ date, rows: rows.map(rule), cols: cols.map(rule) })
const next = d => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
// A grid made by hand, solvable: for checking play, saves and scores.
const PLAYED = gridOf(['star', 'hstripes', 'blue'], ['africa', 'asia', 'twocolours'])
const DAYS = (() => { const out = []; for (let d = '2026-11-30'; out.length < 3 * 366; d = next(d)) out.push(d); return out })()

// ── The data the rules read ─────────────────────────────────────────────────

test('every country has flag attributes and a population', () => {
  for (const c of CODES) {
    assert.ok(FLAG_ATTRIBS[c], `${c}: attributes`)
    assert.ok(STATS[c]?.pop > 0, `${c}: population`)
  }
})

test('detail colours: real colour names a flag\'s main colours leave out', () => {
  const names = new Set(['red', 'white', 'blue', 'green', 'yellow', 'black', 'orange'])
  for (const [c, cols] of Object.entries(DETAIL_COLORS)) {
    assert.ok(CODES.has(c), c)
    for (const k of cols) {
      assert.ok(names.has(k), `${c}: ${k}`)
      assert.ok(!FLAG_ATTRIBS[c].colors.includes(k), `${c}: ${k} is a main colour already`)
    }
  }
  // Ones a player would fairly point to.
  assert.ok(DETAIL_COLORS.CY.includes('green'), 'Cyprus\'s olive branches')
  assert.ok(DETAIL_COLORS.HT.includes('white'), 'Haiti\'s panel behind the arms')
  assert.ok(DETAIL_COLORS.AM.includes('yellow'), 'Armenia\'s apricot')
})

test('flag attributes fixed after checking every flag as drawn', () => {
  // public/flags/<code>.svg: Malawi's sun is red, Bhutan's dragon white,
  // Iraq's takbir green, Venezuela's stars white; Iran carries its emblem.
  assert.ok(!FLAG_ATTRIBS.MW.colors.includes('yellow'), 'Malawi has no yellow')
  assert.ok(FLAG_ATTRIBS.BT.colors.includes('white'), 'Bhutan\'s dragon')
  assert.ok(FLAG_ATTRIBS.IQ.colors.includes('green'), 'Iraq\'s takbir')
  assert.ok(FLAG_ATTRIBS.VE.colors.includes('white'), 'Venezuela\'s stars')
  assert.equal(FLAG_ATTRIBS.IR.emblem, true, 'Iran\'s emblem')
  for (const c of ['red', 'white', 'black', 'green']) assert.ok(FLAG_ATTRIBS.IQ.colors.includes(c), `Iraq is pan-Arab: ${c}`)
})

// ── The rules ──────────────────────────────────────────────────────────────

test('rules: unique ids and labels, real countries, sure and maybe apart', () => {
  const ids = G.CRITERIA.map(c => c.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(new Set(G.CRITERIA.map(c => c.label)).size, ids.length)
  for (const c of G.CRITERIA) {
    assert.ok(c.yes.size >= 5, `${c.id}: ${c.yes.size} countries`)
    for (const x of [...c.yes, ...c.maybe]) assert.ok(CODES.has(x), `${c.id}: ${x}`)
    for (const x of c.maybe) assert.ok(!c.yes.has(x), `${c.id}: ${x} is sure and maybe`)
    assert.ok(c.label.length <= 22, `${c.id}: "${c.label}" fits a header`)
    assert.ok(['region', 'colour', 'feature', 'fact'].includes(c.kind))
  }
})

test('rules read the data they name', () => {
  const sameAs = (id, set) => assert.deepEqual([...rule(id).yes].sort(), [...set].filter(c => CODES.has(c)).sort(), id)
  sameAs('star', FACTS.flagStar.yes)
  sameAs('crescent', FACTS.flagCrescent.yes)
  sameAs('cross', FACTS.flagCross.yes)
  sameAs('landlocked', FACTS.landlocked.yes)
  sameAs('island', FACTS.island.yes)
  sameAs('vstripes', STRIPES_V)
  sameAs('hstripes', FLAGS.map(f => f.code).filter(c => FLAG_ATTRIBS[c].stripes))
  sameAs('emblem', FLAGS.map(f => f.code).filter(c => FLAG_ATTRIBS[c].emblem))
  sameAs('africa', FLAGS.filter(f => f.region === 'Africa').map(f => f.code))
  sameAs('asia', FLAGS.filter(f => f.region === 'Asia' || f.region === 'Middle East').map(f => f.code))
  for (const k of ['red', 'blue', 'green', 'yellow', 'white', 'black', 'orange']) {
    sameAs(k, FLAGS.map(f => f.code).filter(c => FLAG_ATTRIBS[c].colors.includes(k)))
    for (const c of rule(k).maybe) assert.ok(DETAIL_COLORS[c]?.includes(k), `${k}: ${c} is maybe only for a detail`)
  }
  // A colour and "No" it never both fit a country for sure.
  for (const k of ['red', 'blue', 'white']) for (const c of rule(`no${k}`).yes) assert.ok(!G.fits(rule(k), c), `${k}: ${c}`)
  // Two colours for sure means two colours in every reading, and countryFacts agrees.
  for (const c of rule('twocolours').yes) assert.ok(FACTS.twoColours.yes.includes(c) || FACTS.twoColours.maybe?.includes(c), `two colours: ${c}`)
  for (const c of FACTS.twoColours.yes) assert.ok(G.fits(rule('twocolours'), c), `two colours: ${c}`)
  // Populations near a line fit either way.
  assert.ok(rule('bigpop').maybe.has('KR'), 'South Korea, 52 million')
  assert.ok(!G.fits(rule('bigpop'), 'CA'))
  // France's Guiana doesn't make France South American; Turkey can be European.
  assert.ok(!G.fits(rule('southamerica'), 'FR'))
  assert.ok(rule('europe').maybe.has('TR') && rule('asia').yes.has('TR'))
})

test('nested rules and one family never share a grid', () => {
  assert.equal(G.canShare(rule('asia'), rule('middleeast')), false)
  assert.equal(G.canShare(rule('americas'), rule('southamerica')), false)
  assert.equal(G.canShare(rule('red'), rule('nored')), false)
  assert.equal(G.canShare(rule('twocolours'), rule('fourcolours')), false)
  assert.equal(G.canShare(rule('bigpop'), rule('smallpop')), false)
  assert.equal(G.canShare(rule('oceania'), rule('island')), false, 'Oceania is all islands')
  assert.equal(G.canShare(rule('star'), rule('africa')), true)
})

// ── Three years of grids ───────────────────────────────────────────────────

test('the same grid for everyone: one date, one grid, from a fresh copy too', async () => {
  const fresh = await import(path.join(ROOT, 'src/utils/flagGrid.ts') + '?fresh')
  for (const d of ['2026-11-30', '2027-02-14', '2028-02-29', '2029-11-29']) {
    const a = G.gridFor(d), b = fresh.gridFor(d)
    assert.deepEqual([...a.rows, ...a.cols].map(c => c.id), [...b.rows, ...b.cols].map(c => c.id), d)
    assert.equal(a.date, d)
  }
  assert.notDeepEqual(G.gridFor('2026-11-30').rows.map(c => c.id), G.gridFor('2026-12-01').rows.map(c => c.id))
})

test('three years: every square solvable and a puzzle, nine answers at once, no rule twice', () => {
  const sure = [], all = []
  for (const d of DAYS) {
    const g = G.gridFor(d)
    const rules = [...g.rows, ...g.cols]
    assert.equal(g.rows.length, 3); assert.equal(g.cols.length, 3)
    assert.equal(new Set(rules.map(c => c.id)).size, 6, `${d}: a rule twice`)
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) assert.ok(G.canShare(rules[i], rules[j]), `${d}: ${rules[i].id} and ${rules[j].id}`)
    const kinds = k => rules.filter(c => c.kind === k).length
    assert.ok(kinds('feature') >= 2 && kinds('colour') <= 2 && kinds('fact') <= 1, `${d}: kinds`)
    assert.notDeepEqual(rules.map(c => c.id), ['europe', 'africa', 'asia', 'star', 'hstripes', 'emblem'], `${d}: fell back`)
    for (let cell = 0; cell < 9; cell++) {
      const { row, col } = G.rulesOf(g, cell)
      const a = G.cellAnswers(g, cell)
      assert.ok(a.sure.length >= G.MIN_ANSWERS, `${d} ${row.id}×${col.id}: ${a.sure.length} answers`)
      assert.ok(a.all.length <= G.MAX_ANSWERS, `${d} ${row.id}×${col.id}: ${a.all.length} answers`)
      // Not one rule asked twice: the square drops some of each rule's countries.
      assert.ok(a.sure.length < row.yes.size && a.sure.length < col.yes.size, `${d} ${row.id}×${col.id}: redundant`)
      for (const c of a.sure) assert.ok(row.yes.has(c) && col.yes.has(c))
      sure.push(a.sure.length); all.push(a.all.length)
    }
    const sol = G.solution(g.rows, g.cols)
    assert.ok(sol && new Set(sol).size === 9, `${d}: no nine different answers`)
    sol.forEach((c, cell) => assert.ok(G.judge(g, cell, c).ok, `${d}: ${c} in square ${cell}`))
  }
  const median = xs => [...xs].sort((a, b) => a - b)[xs.length >> 1]
  assert.ok(median(sure) >= 5 && median(sure) <= 12, `median ${median(sure)} sure answers a square`)
})

test('three years: variety from one day to the next', () => {
  const seen = new Map()
  const count = new Map()
  let before = null
  DAYS.forEach((d, i) => {
    const ids = [...G.gridFor(d).rows, ...G.gridFor(d).cols].map(c => c.id)
    if (before) assert.ok(ids.filter(x => before.includes(x)).length <= 4, `${d}: like the day before`)
    const key = [...ids].sort().join()
    if (seen.has(key)) assert.ok(i - seen.get(key) >= 7, `${d}: the same rules as ${DAYS[seen.get(key)]}`)
    seen.set(key, i)
    for (const x of ids) count.set(x, (count.get(x) ?? 0) + 1)
    before = ids
  })
  assert.ok(seen.size >= DAYS.length * 0.8, `${seen.size} different grids in ${DAYS.length} days`)
  for (const c of G.CRITERIA) assert.ok((count.get(c.id) ?? 0) >= 10, `${c.id} comes up ${count.get(c.id) ?? 0} times`)
  // Places across one side, the classic layout, on some days but not most.
  const classic = DAYS.filter(d => { const g = G.gridFor(d); return [g.rows, g.cols].some(s => s.every(c => c.kind === 'region')) }).length
  assert.ok(classic > DAYS.length * 0.1 && classic < DAYS.length * 0.4, `${classic} days with three places`)
})

test('the day turns at midnight in New York', () => {
  assert.equal(G.gridDate(new Date('2026-12-01T04:59:00Z')), '2026-11-30')
  assert.equal(G.gridDate(new Date('2026-12-01T05:00:00Z')), '2026-12-01')
  assert.equal(G.gridDate(new Date('2027-07-01T03:59:00Z')), '2027-06-30', 'summer time')
  assert.equal(G.gridDate(new Date('2027-07-01T04:00:00Z')), '2027-07-01')
  assert.equal(G.prevDate('2028-03-01'), '2028-02-29')
})

// ── Playing ────────────────────────────────────────────────────────────────

test('answer checking: both rules, either reading, and why not in the data\'s words', () => {
  const g = gridOf(['star', 'europe', 'blue'], ['africa', 'asia', 'twocolours'])
  assert.deepEqual(G.judge(g, 0, 'GH'), { ok: true })
  assert.deepEqual(G.judge(g, 0, 'TD'), { ok: false, why: "Chad's flag has no star." })
  assert.deepEqual(G.judge(g, 0, 'JP'), { ok: false, why: "Japan's flag has no star. Japan isn't in Africa." })
  assert.deepEqual(G.judge(g, 1, 'PH'), { ok: true })
  assert.equal(G.judge(g, 2, 'BS').why, "Bahamas' flag has no star. Bahamas' flag has more than two colours.")
  // Maybe counts: Turkey for Europe, Spain's blue (in its arms), Nepal's star.
  const h = gridOf(['europe', 'blue', 'star'], ['crescent', 'twocolours', 'asia'])
  assert.ok(G.judge(h, 0, 'TR').ok, 'Turkey, Europe and a crescent')
  assert.ok(G.judge(h, 4, 'ES').ok, 'Spain, blue in its arms, two main colours')
  assert.ok(G.judge(h, 8, 'NP').ok, 'Nepal\'s sun and moon read as a star')
  // …but they never make a square solvable or show as answers.
  assert.ok(!G.cellAnswers(h, 0).sure.includes('TR') && G.cellAnswers(h, 0).all.includes('TR'))
})

test('a game: nine guesses, wrong ones count, each country once, over when full or out', () => {
  const g = PLAYED
  const h = [{ cell: 0, code: 'GH', ok: true }, { cell: 1, code: 'JP', ok: false }]
  let p = G.progress(h)
  assert.deepEqual(p.filled.slice(0, 2), ['GH', null])
  assert.equal(p.left, 7); assert.ok(p.used.has('GH')); assert.equal(p.over, false)
  assert.equal(G.progress(h, true).over, true, 'given up')
  const nine = Array.from({ length: 9 }, (_, i) => ({ cell: 8, code: [...CODES][i], ok: false }))
  assert.equal(G.progress(nine).over, true)
  assert.equal(G.progress(nine).left, 0)
  const sol = G.solution(g.rows, g.cols)
  p = G.progress(sol.map((code, cell) => ({ cell, code, ok: true })))
  assert.equal(p.over, true); assert.equal(p.used.size, 9)
})

test('saves: today\'s only, checked again, never charged twice', () => {
  const g = PLAYED
  const raw = JSON.stringify({ date: g.date, ended: false, history: [
    { cell: 0, code: 'GH', ok: false },   // ok is worked out again: Ghana fits
    { cell: 0, code: 'GH', ok: true },    // the square is full
    { cell: 1, code: 'GH', ok: true },    // Ghana is in the grid
    { cell: 4, code: 'XX', ok: true },    // no such country
    { cell: 9, code: 'FR', ok: true },    // no such square
    { cell: 3, code: 'TD', ok: false },
    { cell: 3, code: 'TD', ok: false },   // the same try twice
  ] })
  assert.deepEqual(G.readSaved(raw, g), { history: [{ cell: 0, code: 'GH', ok: true }, { cell: 3, code: 'TD', ok: false }], ended: false })
  assert.deepEqual(G.readSaved(JSON.stringify({ date: '2026-11-29', history: [{ cell: 0, code: 'GH' }] }), g), { history: [], ended: false })
  assert.deepEqual(G.readSaved('{', g), { history: [], ended: false })
  assert.equal(G.readSaved(JSON.stringify({ date: g.date, history: [], ended: true }), g).ended, true)
  assert.deepEqual(G.readDays('{"2026-11-30":412,"x":3,"2026-11-29":"7"}'), { '2026-11-30': 412 })
  assert.equal(G.streak({ '2026-11-28': 1, '2026-11-29': 2, '2026-11-30': 3 }, '2026-11-30'), 3)
  assert.equal(G.streak({ '2026-11-28': 1, '2026-11-29': 2 }, '2026-11-30'), 2, 'today not played yet')
  assert.equal(G.streak({ '2026-11-27': 1 }, '2026-11-30'), 0)
})

// ── Rarity and score ───────────────────────────────────────────────────────

test('rarity: by population among the square\'s countries; the smallest scores 100', () => {
  for (const d of DAYS.slice(0, 60)) {
    const g = G.gridFor(d)
    for (let cell = 0; cell < 9; cell++) {
      const { all } = G.cellAnswers(g, cell)
      const smallest = [...all].sort((a, b) => G.population(a) - G.population(b))[0]
      const biggest = [...all].sort((a, b) => G.population(b) - G.population(a))[0]
      assert.equal(G.rarity(g, cell, smallest), 100)
      const smaller = all.filter(c => G.population(c) < G.population(biggest)).length
      assert.equal(G.rarity(g, cell, biggest), Math.round(100 * (all.length - smaller) / all.length))
      // Rounded populations can tie (Sri Lanka and Zambia are both 22 M), and
      // tied countries share a rarity, so only an untied biggest must score low.
      const tied = all.filter(c => G.population(c) === G.population(biggest)).length > 1
      assert.ok(G.rarity(g, cell, biggest) <= 50 || all.length < 3 || tied)
      for (const a of all) for (const b of all) {
        if (G.population(a) < G.population(b)) assert.ok(G.rarity(g, cell, a) > G.rarity(g, cell, b), `${a} rarer than ${b}`)
      }
    }
  }
  const g = PLAYED
  assert.ok(G.solution(g.rows, g.cols), 'the hand-made grid is solvable')
  assert.equal(G.rarity(g, 0, 'JP'), 0, 'a country that doesn\'t fit scores nothing')
  const sol = G.solution(g.rows, g.cols)
  const h = sol.map((code, cell) => ({ cell, code, ok: true }))
  assert.equal(G.gridScore(g, h), sol.reduce((s, c, cell) => s + G.rarity(g, cell, c), 0))
  assert.ok(G.gridScore(g, h) <= G.MAX_SCORE)
  assert.equal(G.gridScore(g, [{ cell: 0, code: 'TD', ok: false }]), 0)
  assert.match(G.RARITY_NOTE, /^Rarity: .*population.*100\.$/)
})

// ── Sharing ────────────────────────────────────────────────────────────────

test('share text: date, squares, rarity, a 3×3 of filled and empty, the link; no country', () => {
  const g = G.gridFor('2026-11-30')
  const sol = G.solution(g.rows, g.cols)
  const h = [
    ...sol.slice(0, 7).map((code, cell) => ({ cell, code, ok: true })),
    { cell: 7, code: 'AQ', ok: false }, { cell: 8, code: sol[0], ok: false },
  ]
  const input = G.gridShare(g, h, 3)
  const text = shareResultText({ ...input, id: 'flaggrid', title: 'Flag Grid' })
  const lines = text.split('\n')
  assert.equal(lines[0], '\u{1F30D} Globalio · Flag Grid · Nov 30, 2026')
  assert.equal(lines[1], `7/9 · Rarity ${G.gridScore(g, h)} · \u{1F525} 3-day streak`)
  assert.deepEqual(lines.slice(2, 5), ['\u{1F7E9}\u{1F7E9}\u{1F7E9}', '\u{1F7E9}\u{1F7E9}\u{1F7E9}', '\u{1F7E9}⬜⬜'])
  assert.equal(lines[5], 'https://globalio.app/play/flaggrid/')
  assert.ok(text.length <= SHARE_MAX)
  for (const f of FLAGS) assert.ok(!new RegExp(`\\b${f.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(text), `names ${f.name}`)
  assert.ok(!G.gridShare(g, h, 1).details.some(x => typeof x === 'string' && /streak/.test(x)), 'no streak of one')
})

// ── Saves merge across devices ─────────────────────────────────────────────

test('merge: today\'s game further along, every finished day at its best score', () => {
  const key = G.FLAG_GRID_KEY, days = G.FLAG_GRID_DAYS_KEY
  assert.equal(key, 'globalio_flaggrid_v1'); assert.equal(days, 'globalio_flaggrid_days')
  assert.equal(ruleFor(key).rule, 'dated')
  assert.equal(ruleFor(days).rule, 'max')
  const S = v => JSON.stringify(v)
  const a = S({ date: '2026-11-30', history: [{ cell: 0, code: 'GH', ok: true }] })
  const b = S({ date: '2026-11-30', history: [{ cell: 0, code: 'GH', ok: true }, { cell: 1, code: 'JP', ok: false }] })
  const c = S({ date: '2026-12-01', history: [] })
  for (const [x, y, want] of [[a, b, b], [b, c, c], [a, c, c]]) {
    assert.equal(mergeSnapshots({ [key]: x }, { [key]: y })[key], want)
    assert.equal(mergeSnapshots({ [key]: y }, { [key]: x })[key], want)
  }
  const m = mergeSnapshots({ [days]: S({ '2026-11-29': 300, '2026-11-30': 100 }) }, { [days]: S({ '2026-11-30': 450, '2026-12-01': 9 }) })
  assert.deepEqual(JSON.parse(m[days]), { '2026-11-29': 300, '2026-11-30': 450, '2026-12-01': 9 })
  assert.equal(summarize({ [days]: S({ '2026-11-30': 450 }) }).bests, 0, 'finished days are not best scores')
})

// ── Wiring ─────────────────────────────────────────────────────────────────

test('Flag Grid is game 59: on Spot It, routed, drawn, described and paged', () => {
  const e = REGISTRY.find(x => x.id === 'flaggrid')
  assert.ok(e)
  assert.equal(e.title, 'Flag Grid')
  assert.equal(e.group, 'Spot It')
  assert.equal(e.tab, 'play')
  assert.ok(e.subtitle.length <= 22, 'fits a 140px tile')
  assert.ok(!e.sandbox && !e.tool)
  assert.equal(GAME_COUNT + SWITCHED_OFF.length, 59) // 59 built; a game switched off (src/features.ts) isn't counted
  assert.equal(currentId('flaggrid'), 'flaggrid', '?play=flaggrid opens it')
  assert.match(read('src/App.tsx'), /screen === "flaggrid" && <FlagGridScreen /)
  assert.match(read('src/components/icons.tsx'), /flaggrid: \w+/)
  assert.match(read('src/components/GamePoster.tsx'), /case "flaggrid":/)
  assert.match(read('scripts/prerender.mjs'), /flaggrid: '/)
  assert.ok(GAME_PAGES.flaggrid?.how)
  assert.ok(fs.existsSync(path.join(ROOT, 'public/og/games/flaggrid.jpg')), 'share card')
  for (const f of ['index.html', 'public/manifest.webmanifest']) assert.match(read(f), new RegExp(`\\b${GAME_COUNT} (free games|ways to play|flag and geography games)`), f)
  const screen = read('src/components/FlagGridScreen.tsx')
  assert.match(screen, /<ShareResultButton share=\{share\} primary \/>/)
  assert.match(screen, /RARITY_NOTE/, 'rarity explained in one line')
  assert.match(screen, /matchNames\(FLAGS\.filter/, 'the app\'s own suggestion list')
  assert.doesNotMatch(screen, /<FlagImage[^>]*\{c\.code\}/, 'no flags in the suggestions')
  assert.match(screen, /aria-label=\{t\("\{square\}, empty", \{ square: label \}\)\}/, 'squares say their rules')
})

// ── Today's card ───────────────────────────────────────────────────────────

test("Today's card reads the saves as the screen does, without the grid", async () => {
  const D = await src('utils/flagGridDay.ts')
  const S = v => JSON.stringify(v)
  const date = '2026-11-30'
  // The card agrees with the screen (readSaved + progress) on any history whose
  // `ok` marks are right: here every day's real grid, played with sure answers.
  for (const d of DAYS.slice(0, 20)) {
    const g = G.gridFor(d)
    const picks = G.solution(g.rows, g.cols)
    const history = []
    for (let cell = 0; cell < G.CELLS && history.length < G.GUESSES; cell++) {
      if (cell % 3 === 1) history.push({ cell, code: picks[(cell + 1) % G.CELLS], ok: G.judge(g, cell, picks[(cell + 1) % G.CELLS]).ok })
      if (cell % 4 !== 3 && history.length < G.GUESSES) history.push({ cell, code: picks[cell], ok: true })
    }
    const raw = S({ date: d, history })
    const screen = G.progress(G.readSaved(raw, g).history)
    const card = D.gridSummary(raw, null, d)
    assert.deepEqual(card.filled, screen.filled.map(Boolean), d)
    assert.equal(card.left, screen.left, d)
    assert.equal(card.over, screen.over, d)
  }
  // Fresh: no save, another day's, or one that doesn't parse.
  for (const raw of [null, S({ date: '2026-11-29', history: [{ cell: 0, code: 'GH', ok: true }] }), '{', S({ date, history: 'x' })]) {
    const s = D.gridSummary(raw, null, date)
    assert.deepEqual(s, { filled: Array(9).fill(false), filledCount: 0, guesses: 0, left: 9, over: false, score: null })
    assert.deepEqual(D.gridCardText(s), { action: 'Go', line: 'A new 3×3 flag puzzle · 9 guesses', label: "Flag Grid: today's 3×3 flag puzzle, 9 guesses. Go" })
  }
  // In progress: the same filters as readSaved (a full square, a country used,
  // the same try twice, no such square are not guesses).
  const playing = S({ date, history: [
    { cell: 0, code: 'GH', ok: true }, { cell: 0, code: 'JP', ok: true }, { cell: 1, code: 'GH', ok: true },
    { cell: 9, code: 'FR', ok: true }, { cell: 3, code: 'TD', ok: false }, { cell: 3, code: 'TD', ok: false }, { cell: 4, code: 'KE', ok: true },
  ] })
  const p = D.gridSummary(playing, S({ [date]: 300 }), date)
  assert.deepEqual(p.filled, [true, false, false, false, true, false, false, false, false])
  assert.equal(p.guesses, 3); assert.equal(p.left, 6); assert.equal(p.over, false); assert.equal(p.score, null, 'no score before the end')
  assert.deepEqual(D.gridCardText(p), { action: 'Continue', line: '2 of 9 squares · 6 guesses left', label: 'Flag Grid: 2 of 9 squares filled, 6 guesses left. Continue' })
  assert.match(D.gridCardText({ ...p, left: 1 }).line, /1 guess left$/)
  // Done: nine guesses used (8 squares), with the score the screen kept.
  const eight = Array.from({ length: 8 }, (_, cell) => ({ cell, code: `C${cell}`, ok: true }))
  const done = D.gridSummary(S({ date, history: [...eight, { cell: 8, code: 'ZZ', ok: false }] }), S({ [date]: 377, '2026-11-29': 900 }), date)
  assert.equal(done.over, true); assert.equal(done.filledCount, 8); assert.equal(done.score, 377)
  assert.deepEqual(D.gridCardText(done), { action: 'Done', line: '8/9 · Rarity 377', label: 'Flag Grid: done today, 8 of 9 squares, rarity 377. See your result' })
  // Given up, and a finished day with no score kept (yet).
  const gaveUp = D.gridSummary(S({ date, history: [{ cell: 2, code: 'GH', ok: true }], ended: true }), '{', date)
  assert.equal(gaveUp.over, true); assert.equal(gaveUp.score, null)
  assert.deepEqual(D.gridCardText(gaveUp), { action: 'Done', line: '1/9', label: 'Flag Grid: done today, 1 of 9 squares. See your result' })
  // Every square filled is done before the guesses run out.
  const all = D.gridSummary(S({ date, history: Array.from({ length: 9 }, (_, cell) => ({ cell, code: `C${cell}`, ok: true })) }), S({ [date]: 612 }), date)
  assert.equal(all.over, true); assert.equal(D.gridCardText(all).line, '9/9 · Rarity 612')
  // utils/flagGrid.ts hands on the same day, sizes and keys.
  for (const k of ['SIZE', 'CELLS', 'GUESSES', 'FLAG_GRID_KEY', 'FLAG_GRID_DAYS_KEY', 'GRID_TIME_ZONE', 'gridDate', 'prevDate']) assert.equal(G[k], D[k], k)
})

test("Today's card: after the Daily Expedition, before the rituals, light, labelled and still on hover", () => {
  const tabs = read('src/components/MainTabs.tsx')
  const expedition = tabs.indexOf('>{t("Daily Expedition")}</div>')
  const card = tabs.indexOf('<FlagGridCard onOpen={() => launch(flagGrid)} />')
  assert.ok(expedition > 0 && card > expedition && card < tabs.indexOf('title={t("Daily rituals")}'), 'after the Daily Expedition, above Daily rituals')
  assert.match(tabs, /const flagGrid = REGISTRY\.find\(r => r\.id === "flaggrid"\)/, 'opens through launch(), like every Today tile')
  const cardSrc = read('src/components/FlagGridCard.tsx')
  assert.doesNotMatch(cardSrc, /utils\/flagGrid"/, 'reads the saves (flagGridDay.ts), never the rules and their flag tables')
  assert.doesNotMatch(read('src/utils/flagGridDay.ts'), /^import /m, 'flagGridDay.ts imports nothing')
  assert.match(cardSrc, /aria-label=\{label\}/)
  assert.match(cardSrc, /minHeight: 72/, 'a full-size touch target')
  assert.match(cardSrc, /from "lucide-react"/)
  assert.ok(!/translate|rotate|scale\(|carto-card|geo-tap/.test(cardSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'no lifting, tilting or pressing in')
  const css = read('src/index.css')
  assert.match(css, /\.tg-card:hover, \.tg-card:focus-visible \{ border-color: var\(--tg-line-hi\); \}/, 'hover darkens the border only')
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.tg-card \{ transition: none; \} \}/)
})

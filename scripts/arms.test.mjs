// Coats of arms (Codex, beta): src/data/coatsOfArms.ts and public/arms/, built
// by scripts/arms/fetch.mjs. Every country in scope has a freely licensed,
// credited image on disk or a stated reason for its absence; nothing out of
// scope yet; former arms in order with their files; and the Codex loads all
// of it only when the section opens. Then the game made from them, Whose Arms?
// (utils/whoseArms.ts, components/WhoseArmsScreen.tsx).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const { COATS_OF_ARMS, ARMS_SKIPPED, ARMS_SCOPE, ARMS_SCOPE_RE } = await src('data/coatsOfArms.ts')
const { FLAGS } = await src('data/flags.ts')
const { CODEX_COUNTS } = await src('data/codexCounts.ts')

const byCode = new Map(FLAGS.map(f => [f.code, f]))
const onDisk = p => fs.existsSync(path.join(ROOT, 'public', p)) && fs.statSync(path.join(ROOT, 'public', p)).size > 0
// Public domain, Creative Commons, or another free licence that asks only for
// credit: Commons' {{Attribution}} (Nicaragua) and a government's Open
// Government Licence (Oman's OGL-om 1.0).
const FREE = /^(Public domain|CC0|CC BY(-SA)? \d\.\d|Attribution|OGL(-[a-z]{2})? \d\.\d)$/
const PNG = /^\/arms\/(thumb\/)?[a-z]{2}(-\d+)?\.png$/

function checkCredit(c, where) {
  assert.match(c.licence, FREE, `${where}: licence "${c.licence}" isn't free`)
  assert.match(c.commons, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/, `${where}: Commons page`)
  assert.equal(typeof c.author, 'string', `${where}: author`)
  if (c.licenceUrl) assert.match(c.licenceUrl, /^https?:\/\//, `${where}: licence link`)
}

test('the scope is every country', () => {
  assert.equal(ARMS_SCOPE, 'A–Z')
  assert.ok(FLAGS.every(f => ARMS_SCOPE_RE.test(f.name)))
})

test('every country in scope has arms with a free, credited image on disk, or a reason', () => {
  const inScope = FLAGS.filter(f => ARMS_SCOPE_RE.test(f.name))
  assert.equal(inScope.length, FLAGS.length, 'every country')
  const has = new Map(COATS_OF_ARMS.map(a => [a.code, a]))
  const skipped = new Map(ARMS_SKIPPED.map(s => [s.code, s.reason]))
  for (const f of inScope) {
    const a = has.get(f.code)
    if (!a) {
      assert.ok(skipped.get(f.code)?.length > 20, `${f.name}: no arms and no reason`)
      continue
    }
    assert.ok(!skipped.has(f.code), `${f.name}: both covered and skipped`)
    assert.match(a.src, PNG, `${f.name}: src`)
    assert.match(a.thumb, PNG, `${f.name}: thumb`)
    assert.ok(onDisk(a.src) && onDisk(a.thumb), `${f.name}: image files missing`)
    // "Coat of arms of Albania"; a few emblems have names of their own ("Blue Sky with a White Sun").
    assert.match(a.name, /^[A-Z][^()]{5,70}$/, `${f.name}: name "${a.name}"`)
    assert.ok(['arms', 'emblem', 'seal', 'crest'].includes(a.kind), `${f.name}: kind`)
    assert.ok(a.ratio > 0.2 && a.ratio < 5, `${f.name}: ratio`)
    if (a.adopted !== undefined) assert.ok(a.adopted >= 1000 && a.adopted <= new Date().getFullYear(), `${f.name}: adopted ${a.adopted}`)
    if (a.description) assert.ok(a.description.length >= 20 && a.description.length <= 360, `${f.name}: description length`)
    checkCredit(a, f.name)
  }
  assert.equal(new Set(COATS_OF_ARMS.map(a => a.code)).size, COATS_OF_ARMS.length, 'one entry per country')
})

test('every entry is a country in the Codex', () => {
  for (const x of [...COATS_OF_ARMS, ...ARMS_SKIPPED]) assert.ok(byCode.get(x.code), `${x.code}: not in flags.ts`)
})

test('no emblems of fascist or Nazi-era regimes', () => {
  const FASCIST = /Nazi|Arrow Cross|Usta[šs]e|Independent State of Croatia|Italian Social Republic|fasces|Francoist|Nedi[ćc]|Quisling|Vichy|Slovak State|Protectorate of Bohemia/i
  for (const a of COATS_OF_ARMS) for (const x of a.former) {
    assert.doesNotMatch(x.name, FASCIST, `${a.code} ${x.name}`)
    assert.doesNotMatch(x.commons, /Hungary_\(1945\)|Croatia_\(1941/, `${a.code} ${x.commons}`)
  }
})

test('former arms run newest first (undated ones last), each with its file and credit', () => {
  let n = 0, undated = 0
  for (const a of COATS_OF_ARMS) {
    let prev = Infinity
    let seenUndated = false
    for (const x of a.former) {
      const where = `${a.code} ${x.name} (${x.from ?? '?'}–${x.to ?? '?'})`
      if (x.from === undefined) {
        // No source dates it: shown as "Date unknown", after the dated ones.
        assert.equal(x.to, undefined, `${where}: an end year without a start`)
        seenUndated = true
        undated++
      } else {
        assert.ok(!seenUndated, `${where}: a dated one after an undated one`)
        assert.ok(Number.isInteger(x.from) && Number.isInteger(x.to) && x.from <= x.to, `${where}: years`)
        assert.ok(x.from <= prev, `${where}: out of order`)
        assert.ok(x.to <= new Date().getFullYear(), `${where}: ends in the future`)
        if (a.adopted) assert.ok(x.from <= a.adopted, `${where}: starts after the current one was adopted (${a.adopted})`)
        prev = x.from
      }
      assert.match(x.src, PNG, `${where}: src`)
      assert.ok(onDisk(x.src), `${where}: file missing`)
      assert.ok(x.name.length > 3 && x.name.length <= 90, `${where}: name`)
      assert.doesNotMatch(x.name, /\d{4}|[,;:]$|\bthe the\b/i, `${where}: name carries dates or loose punctuation`)
      if (x.light !== undefined) assert.equal(x.light, true)
      checkCredit(x, where)
      n++
    }
    assert.ok(a.former.filter(x => x.from === undefined).length <= 4, `${a.code}: at most four undated`)
    assert.equal(new Set(a.former.map(x => x.src)).size, a.former.length, `${a.code}: one file per version`)
  }
  assert.ok(n >= 250, `former arms: ${n}`)
  assert.ok(undated < n / 5, 'mostly dated')
})

test('pale, colourless emblems are flagged for a backing (Afghanistan)', () => {
  assert.equal(COATS_OF_ARMS.find(a => a.code === 'AF')?.light, true)
  assert.equal(COATS_OF_ARMS.find(a => a.code === 'AL')?.light, undefined)
})

test('credits name a person or body, not Commons boilerplate', () => {
  for (const c of COATS_OF_ARMS.flatMap(a => [a, ...a.former])) {
    assert.ok(c.author.length <= 60, `${c.commons}: author too long`)
    assert.doesNotMatch(c.author, /W3C|Legal disclaimer|see file history|\.svg|Unknown Unknown|^[,;:]/i, `${c.commons}: "${c.author}"`)
  }
})

test('every file in public/arms belongs to an entry', () => {
  const used = new Set(COATS_OF_ARMS.flatMap(a => [a.src, a.thumb, ...a.former.map(x => x.src)]))
  const files = fs.readdirSync(path.join(ROOT, 'public/arms'), { recursive: true })
    .filter(f => fs.statSync(path.join(ROOT, 'public/arms', f)).isFile())
    .map(f => `/arms/${f.split(path.sep).join('/')}`)
  assert.deepEqual(files.filter(f => !used.has(f)), [])
})

test('the closed section\'s count matches the data', () => {
  assert.equal(CODEX_COUNTS.arms, COATS_OF_ARMS.length, 'update CODEX_COUNTS.arms in src/data/codexCounts.ts')
})

test('the Codex loads the arms only when the section opens', () => {
  const screen = read('src/components/CodexScreen.tsx')
  // Static imports of the data or the detail would put them in the Codex's first load.
  for (const m of screen.matchAll(/^import\s+(?!type\b)[^\n]*from\s+'([^']+)'/gm)) {
    assert.ok(!/coatsOfArms|CodexArms/.test(m[1]), `CodexScreen imports ${m[1]} eagerly`)
  }
  assert.match(screen, /import\('\.\.\/data\/coatsOfArms'\)/, 'dynamic import of the data')
  assert.match(screen, /lazy\(\(\) => import\('\.\/CodexArms'\)\)/, 'the detail is lazy')
  // The shared history browser stays free of both countries' and arms' data.
  const shared = read('src/components/CodexHistory.tsx')
  for (const m of shared.matchAll(/^import\s+(?!type\b)[^\n]*from\s+'([^']+)'/gm)) {
    assert.ok(!/\/data\//.test(m[1]), `CodexHistory imports ${m[1]}`)
  }
  // The section is hidden while searching, like the other themed sections.
  assert.match(screen, /\{!isSearching && <ArmsCodexSection \/>\}/)
})

test('the Coats of Arms flashcard deck: every country with arms, by region, one line on the back', async () => {
  const { armsDeck, DECK_COUNTS, DECK_REGIONS } = await src('data/codexDecks.ts')
  const groups = armsDeck(COATS_OF_ARMS, FLAGS)
  const cards = groups.flatMap(g => g.cards)
  assert.equal(cards.length, COATS_OF_ARMS.length)
  assert.equal(DECK_COUNTS.arms, cards.length)
  assert.ok(DECK_REGIONS.includes('arms'))
  assert.deepEqual(groups.map(g => g.label), ['Europe', 'Africa', 'Asia', 'Americas', 'Middle East', 'Oceania'])
  for (const c of cards) {
    const a = COATS_OF_ARMS.find(x => `arms-${x.code}` === c.key)
    assert.equal(c.flagUrl, a.src)
    assert.equal(c.subtitle, a.name)
    assert.equal(c.name, byCode.get(a.code).name)
    if (c.note && !a.note) assert.ok(a.description.startsWith(c.note) && c.note.length >= 20, `${c.key}: the description's first sentence`)
  }
  assert.equal(cards.find(c => c.key === 'arms-AF').pale, true)
})

test('the test site rebases /arms/ under its sub-path', () => {
  const ROOTS = read('scripts/test-site.mjs').match(/const ROOTS = '([^']+)'/)[1].split('|')
  assert.ok(ROOTS.includes('arms'))
})

test('countries without official arms say so: unofficial ones are marked and never dated', () => {
  const by = code => COATS_OF_ARMS.find(a => a.code === code) ?? assert.fail(`no ${code}`)
  for (const code of ['LB', 'TR']) {
    const a = by(code)
    assert.equal(a.unofficial, true, code)
    assert.equal(a.adopted, undefined, `${code}: never adopted`)
    assert.match(a.note, /no official|never officially/i, code)
  }
  assert.equal(by('TR').kind, 'emblem')
  assert.equal(by('TR').name, 'Emblem of Turkey')
  assert.equal(by('LB').kind, 'arms')
  // Libya: no national emblem since 2011; the government's seal stands in, and says so.
  assert.equal(by('LY').kind, 'seal')
  assert.match(by('LY').note, /no official national emblem/)
  assert.equal(by('LY').unofficial, undefined)
  // Free licences that ask only for credit, with the credit.
  assert.equal(by('NI').licence, 'Attribution')
  assert.ok(by('NI').author.length > 2, 'Nicaragua: the author the licence asks to credit')
  assert.match(by('OM').licence, /^OGL-om \d\.\d$/)
  for (const a of COATS_OF_ARMS) if (a.unofficial !== undefined) assert.equal(a.unofficial, true, a.code)
  // The Codex marks them.
  assert.match(read('src/components/CodexArms.tsx'), /arms\.unofficial &&/)
  assert.match(read('src/components/CodexScreen.tsx'), /a\.unofficial && ' · unofficial'/)
})

// ── Whose Arms? ───────────────────────────────────────────────────────────

const W = await src('utils/whoseArms.ts')
const rng = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const regionOf = code => byCode.get(code).region

test('Whose Arms?: the well-known countries and the arms that name themselves are real, checked entries', () => {
  for (const code of W.WELL_KNOWN) assert.ok(byCode.has(code), `${code}: not a country`)
  for (const [code, text] of Object.entries(W.NAME_ON_ARMS)) {
    assert.ok(COATS_OF_ARMS.some(a => a.code === code), `${code}: no arms`)
    assert.ok(text.trim().length > 2, code)
  }
  // Every region has well-known countries to ask about on Easy.
  const easy = W.armsPool('easy', COATS_OF_ARMS)
  for (const r of ['Europe', 'Africa', 'Asia', 'Americas', 'Middle East', 'Oceania']) assert.ok(easy.some(a => regionOf(a.code) === r), r)
  assert.ok(easy.length >= 40, `easy pool: ${easy.length}`)
  assert.ok(easy.every(a => W.WELL_KNOWN.has(a.code)))
  // An answer written on the arms is never asked, on any difficulty.
  for (const t of W.ARMS_TIERS) for (const a of W.armsPool(t, COATS_OF_ARMS)) assert.ok(!W.NAME_ON_ARMS[a.code], `${t}: ${a.code}`)
  assert.equal(W.armsPool('medium', COATS_OF_ARMS).length, COATS_OF_ARMS.length - Object.keys(W.NAME_ON_ARMS).length)
})

test('Whose Arms?: ten different countries a game, the answer always among four different choices', () => {
  for (const tier of W.ARMS_TIERS) {
    for (let seed = 1; seed <= 60; seed++) {
      const rounds = W.dealArmsRounds(tier, COATS_OF_ARMS, rng(seed))
      assert.equal(rounds.length, W.ARMS_ROUNDS, tier)
      assert.equal(new Set(rounds.map(r => r.arms.code)).size, W.ARMS_ROUNDS, `${tier}: a country twice`)
      for (const r of rounds) {
        const where = `${tier} ${r.arms.code}`
        if (tier === 'hard') { assert.deepEqual(r.choices, [], `${where}: typed, no choices`); continue }
        assert.equal(r.choices.length, W.ARMS_CHOICES, where)
        assert.equal(new Set(r.choices).size, W.ARMS_CHOICES, `${where}: a choice twice`)
        assert.ok(r.choices.includes(r.arms.code), `${where}: the answer isn't a choice`)
        assert.ok(r.choices.every(c => byCode.has(c)), where)
        const wrong = r.choices.filter(c => c !== r.arms.code)
        if (tier === 'easy') {
          assert.ok(W.WELL_KNOWN.has(r.arms.code), `${where}: not well known`)
          assert.ok(wrong.every(c => W.WELL_KNOWN.has(c)), `${where}: an obscure wrong choice ${wrong}`)
        } else {
          assert.ok(wrong.every(c => regionOf(c) === regionOf(r.arms.code)), `${where}: a wrong choice from another region ${wrong}`)
        }
      }
    }
  }
  // Every region has at least four countries, so Medium always fills its choices.
  for (const a of COATS_OF_ARMS) assert.ok(W.decoyPool(a.code, 'medium').length >= W.ARMS_CHOICES - 1, a.code)
  // Over many games the answer lands in every slot.
  const slots = new Set()
  for (let seed = 1; seed <= 40; seed++) for (const r of W.dealArmsRounds('medium', COATS_OF_ARMS, rng(seed))) slots.add(r.choices.indexOf(r.arms.code))
  assert.deepEqual([...slots].sort(), [0, 1, 2, 3])
})

test('Whose Arms?: a point a right answer, and the best score per difficulty only goes up', () => {
  assert.equal(W.armsScore([]), 0)
  assert.equal(W.armsScore([{ correct: true }, { correct: false }, { correct: true }]), 2)
  assert.equal(W.armsScore(Array.from({ length: 10 }, () => ({ correct: true }))), 10)
  assert.deepEqual(W.nextArmsBest({}, 'easy', 6), { easy: 6 })
  assert.deepEqual(W.nextArmsBest({ easy: 6 }, 'easy', 4), { easy: 6 })
  assert.deepEqual(W.nextArmsBest({ easy: 6 }, 'easy', 9), { easy: 9 })
  assert.deepEqual(W.nextArmsBest({ easy: 6 }, 'hard', 0), { easy: 6, hard: 0 })
  assert.deepEqual(W.nextArmsBest({ easy: 6, hard: 2 }, 'medium', 5), { easy: 6, hard: 2, medium: 5 })
})

test('Whose Arms?: the alt text names the kind of emblem, never its country', () => {
  assert.equal(W.armsNoun('arms'), 'a coat of arms')
  assert.equal(W.armsNoun('emblem'), 'an emblem')
  assert.equal(W.armsTitle({ name: 'Emblem of Turkey', unofficial: true }), 'Emblem of Turkey (unofficial)')
  assert.equal(W.armsTitle({ name: 'Coat of arms of Albania' }), 'Coat of arms of Albania')
  const screen = read('src/components/WhoseArmsScreen.tsx')
  // Before an answer the image says only what it is.
  assert.match(screen, /alt=\{answered \? armsTitle\(a\) : `\$\{armsNoun\(a\.kind\)/)
  // The answer box is 16px or more (iPhone zooms in on smaller ones) and offers no AutoFill.
  const input = screen.slice(screen.indexOf('<input id="wa-guess"'), screen.indexOf('/>', screen.indexOf('<input id="wa-guess"')))
  assert.ok(Number(input.match(/fontSize: (\d+)/)[1]) >= 16)
  assert.match(input, /autoComplete="off"/)
  // Hard uses the shared Enter and did-you-mean helpers.
  assert.match(screen, /pickOnEnter\(/)
  assert.match(screen, /didYouMean\(FLAGS, typed\)/)
  assert.match(screen, /<DidYouMean /)
  // The arms come from the Codex's own self-hosted files.
  assert.ok(COATS_OF_ARMS.every(a => a.src.startsWith('/arms/') && a.thumb.startsWith('/arms/thumb/')))
})

test('Whose Arms? sits after Spoken Here on Loremaster, with its screen, link, poster, page and saved bests', async () => {
  const { REGISTRY, GAME_COUNT, currentId } = await src('ui/registry.ts')
  const { ruleFor } = await src('utils/mergeProgress.ts')
  const ids = REGISTRY.map(e => e.id)
  assert.equal(ids[ids.indexOf('spoken') + 1], 'whosearms')
  const e = REGISTRY.find(x => x.id === 'whosearms')
  assert.equal(e.title, 'Whose Arms?')
  assert.equal(e.group, 'Loremaster')
  assert.equal(e.accent, 'codex')
  assert.equal(e.tab, 'play')
  assert.ok(e.subtitle.length <= 22, 'fits a 140px tile')
  assert.ok(!e.sandbox && !e.tool)
  assert.equal(GAME_COUNT, 58)
  assert.equal(currentId('whosearms'), 'whosearms', '?play=whosearms opens it')
  assert.match(read('src/App.tsx'), /screen === "whosearms" && <WhoseArmsScreen /)
  assert.match(read('src/components/icons.tsx'), /whosearms: \w+/)
  const poster = read('src/components/GamePoster.tsx')
  assert.match(poster, /case "whosearms":/)
  // The poster's arms are a self-hosted file the test site rebases.
  const art = poster.slice(poster.indexOf('case "whosearms":')).match(/src="(\/arms\/[a-z]{2}\.png)"/)?.[1] ?? assert.fail('no arms on the poster')
  assert.ok(onDisk(art), art)
  assert.match(read('scripts/prerender.mjs'), /whosearms: '/)
  // Best scores and the last difficulty are saved, and backups know how to merge them.
  const screen = read('src/components/WhoseArmsScreen.tsx')
  for (const key of ['globalio_whosearms_best', 'globalio_whosearms_prefs']) {
    assert.match(screen, new RegExp(`"${key}"`))
    assert.ok(ruleFor(key), key)
  }
  assert.equal(ruleFor('globalio_whosearms_best').rule, 'max')
  // The game loads the Codex's data when it opens, not with the app.
  assert.match(screen, /import\("\.\.\/data\/coatsOfArms"\)/)
  assert.doesNotMatch(screen, /^import \{[^}]*\} from "\.\.\/data\/coatsOfArms"/m)
})

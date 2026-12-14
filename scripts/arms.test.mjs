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

test('almost no country says "coming soon": former arms, or a line saying why there are none', () => {
  // FORMER_HAND / FORMER_NOTE in scripts/arms/fetch.mjs cover the countries
  // the automatic pass leaves bare. A few may wait for a later pass, no more.
  const soon = COATS_OF_ARMS.filter(a => !a.former.length && !a.formerNote).map(a => a.code)
  assert.ok(soon.length <= 3, `still "coming soon": ${soon.join(' ')}`)
  for (const a of COATS_OF_ARMS) {
    if (a.formerNote === undefined) continue
    assert.equal(a.former.length, 0, `${a.code}: a "no earlier arms" line beside former arms`)
    assert.match(a.formerNote, /^[A-Z][^<>{}[\]]{10,118}\.$/, `${a.code}: formerNote "${a.formerNote}"`)
  }
  // Countries that had other arms before show them (checked by hand).
  const by = code => COATS_OF_ARMS.find(a => a.code === code)
  for (const code of ['AR', 'CH', 'DK', 'SE', 'TR', 'VA', 'SS', 'ST']) assert.ok(by(code).former.length >= 1, code)
  // And ones that never changed say so.
  assert.match(by('IL').formerNote, /1949/)
  assert.match(by('US').formerNote, /1782/)
  // The Codex shows the line in place of "coming soon".
  assert.match(read('src/components/CodexArms.tsx'), /arms\.formerNote \?/)
})

test('notes on former arms are a sentence or two, without markup', () => {
  let n = 0
  for (const a of COATS_OF_ARMS) for (const x of a.former) {
    if (x.note === undefined) continue
    assert.match(x.note, /^[A-Z"“][^<>{}[\]]{15,240}[.)]$/, `${a.code} ${x.name}: note "${x.note}"`)
    n++
  }
  assert.ok(n >= 20, `notes: ${n}`)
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
  assert.match(read('src/components/CodexScreen.tsx'), /a\.unofficial && t\('unofficial'\)/)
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
  // Before an answer the image says only what it is: one fixed line per kind
  // (translated where it's shown), never a name.
  assert.match(screen, /alt=\{answered \? armsTitleIn\(a\) : t\(ALT\[a\.kind\]\)\}/)
  const alts = screen.match(/const ALT: Record<CountryArms\["kind"\], string> = \{([\s\S]*?)\n\}/)?.[1] ?? assert.fail('no ALT lines')
  for (const kind of ['arms', 'emblem', 'seal', 'crest']) {
    const line = alts.match(new RegExp(`${kind}: msg\\("([^"]+)"\\)`))?.[1] ?? assert.fail(`no ALT line for ${kind}`)
    assert.equal(line, `${W.armsNoun(kind).replace(/^./, c => c.toUpperCase())}. Name its country.`)
  }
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
  const { REGISTRY, GAME_COUNT, currentId, SWITCHED_OFF } = await src('ui/registry.ts')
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
  assert.equal(GAME_COUNT + SWITCHED_OFF.length, 60) // 60 built (Daily Dig the 60th); a game switched off (src/features.ts) isn't counted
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

// ── Editable coats of arms (Flag Studio) ─────────────────────────────────
// public/arms-svg/<code>.svg and src/data/armsParts.ts, built by
// scripts/arms/parts.mjs; edited with src/utils/armsParts.ts.

const { ARMS_PARTS, ARMS_PARTS_SKIPPED } = await src('data/armsParts.ts')
const AP = await src('utils/armsParts.ts')
const { sanitize } = await import(path.join(ROOT, 'scripts/arms/svg.mjs'))
const svgOf = e => read(`public${e.svg}`)
const HEX = /^#[0-9a-f]{6}$/

/** Strict well-formedness: every tag closes in order, attributes are quoted. */
function wellFormed(text) {
  const stack = []
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|<|>/g
  let m, last = 0
  while ((m = re.exec(text))) {
    const between = text.slice(last, m.index)
    if (/[<>]/.test(between)) return `stray bracket near ${m.index}`
    last = re.lastIndex
    if (m[0] === '<' || m[0] === '>') return `stray "${m[0]}" at ${m.index}`
    if (m[1]) { if (stack.pop() !== m[2]) return `</${m[2]}> closes the wrong element at ${m.index}` }
    else if (!m[4]) stack.push(m[2])
  }
  return stack.length ? `unclosed <${stack.at(-1)}>` : null
}

test('editable arms: every country has a file or a reason, and every file has an entry', () => {
  const codes = new Set(ARMS_PARTS.map(e => e.code))
  assert.equal(codes.size, ARMS_PARTS.length, 'one entry per country')
  for (const a of COATS_OF_ARMS) {
    const skip = ARMS_PARTS_SKIPPED.find(s => s.code === a.code)
    assert.ok(codes.has(a.code) !== Boolean(skip), `${a.code}: needs exactly one of a file or a reason`)
    if (skip) assert.ok(skip.reason.length > 20, `${a.code}: reason`)
  }
  assert.ok(ARMS_PARTS.length >= 190, `editable: ${ARMS_PARTS.length}`)
  const files = fs.readdirSync(path.join(ROOT, 'public/arms-svg')).map(f => `/arms-svg/${f}`)
  assert.deepEqual(files.filter(f => !ARMS_PARTS.some(e => e.svg === f)), [], 'files without an entry')
})

test('editable arms: each file exists, parses and matches its entry', () => {
  for (const e of ARMS_PARTS) {
    const where = e.code
    assert.equal(e.svg, `/arms-svg/${e.code.toLowerCase()}.svg`, where)
    const text = svgOf(e)
    assert.equal(wellFormed(text), null, `${where}: not well formed`)
    const lines = text.trimEnd().split('\n')
    assert.match(lines[0], /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="[^"]+" width="\d+" height="\d+"[^>]*>$/, `${where}: header`)
    assert.equal(lines.at(-1), '</svg>', `${where}: last line`)
    assert.deepEqual(lines[0].match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), e.viewBox, `${where}: viewBox`)
    for (const l of lines.slice(1, -1)) assert.ok(l.startsWith('<defs>') || l.startsWith('<g data-part="'), `${where}: a line that is neither defs nor a part`)
    // Every id a file points at is defined in it.
    const ids = new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
    for (const m of text.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) assert.ok(ids.has(m[1] ?? m[2]), `${where}: points at a missing #${m[1] ?? m[2]}`)
    assert.ok(Buffer.byteLength(text) <= 1536 * 1024, `${where}: too big`)
    assert.equal(e.credit.commons, COATS_OF_ARMS.find(a => a.code === e.code).commons, `${where}: credit`)
    checkCredit(e.credit, where)
  }
})

test('editable arms: part ids are unique, named, boxed and all present in the file', () => {
  for (const e of ARMS_PARTS) {
    const text = svgOf(e)
    const ids = e.parts.map(p => p.id)
    assert.equal(new Set(ids).size, ids.length, `${e.code}: duplicate part ids`)
    assert.ok(e.parts.length >= 1 && e.parts.length <= 15, `${e.code}: ${e.parts.length} parts`)
    assert.deepEqual(AP.partIds(text).sort(), [...ids].sort(), `${e.code}: the file's parts and the data's differ`)
    const [vx, vy, vw, vh] = e.viewBox
    for (const p of e.parts) {
      const where = `${e.code} ${p.id}`
      assert.match(p.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, where)
      assert.ok(p.name.length >= 3 && p.name.length <= 40, `${where}: name "${p.name}"`)
      assert.match(p.name, /^[A-Z]/, `${where}: name "${p.name}"`)
      assert.ok(p.fills.length >= 1 && p.fills.every(c => HEX.test(c)), `${where}: fills`)
      const [x, y, w, h] = p.bbox
      assert.ok(w > 0 && h > 0 && x >= vx - 0.5 && y >= vy - 0.5 && x + w <= vx + vw + 0.5 && y + h <= vy + vh + 0.5, `${where}: bbox outside the viewBox`)
      assert.deepEqual(AP.partBox(text, p.id), p.bbox, `${where}: data-bbox`)
      assert.ok(text.includes(`<g data-part="${p.id}" data-main="${p.fills[0]}"`), `${where}: main colour`)
    }
    assert.equal(new Set(e.parts.map(p => p.name)).size, e.parts.length, `${e.code}: two parts with one name`)
  }
  // Most coats of arms come apart into several parts.
  assert.ok(ARMS_PARTS.filter(e => e.parts.length >= 3).length >= ARMS_PARTS.length * 0.8)
})

test('editable arms: no scripts, external links, styles or editor data survive', () => {
  const BAD = /<script|<foreignObject|<style|<metadata|<!--|<!\[CDATA|<iframe|<a[\s>]|\son\w+=|\sstyle=|\sclass=|xlink:|inkscape|sodipodi|javascript:|@import/i
  for (const e of ARMS_PARTS) {
    const text = svgOf(e)
    assert.doesNotMatch(text, BAD, e.code)
    for (const m of text.matchAll(/\shref="([^"]*)"/g)) assert.match(m[1], /^#|^data:image\/(png|jpe?g|gif|webp);base64,/, `${e.code}: href ${m[1].slice(0, 40)}`)
    for (const m of text.matchAll(/url\(([^)]*)\)/g)) assert.match(m[1], /^#[\w-]+$/, `${e.code}: url(${m[1]})`)
    for (const m of text.matchAll(/\s(fill|stroke|stop-color)="([^"]*)"/g)) assert.ok(HEX.test(m[2]) || m[2] === 'none' || /^url\(#/.test(m[2]), `${e.code}: ${m[1]}="${m[2]}"`)
  }
  // And straight from the sanitizer, on a hostile file.
  const evil = `<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x "#f00">]><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 10 10" onload="alert(1)">
    <script>alert(1)</script><style>.a{fill:&x;}</style><metadata><x/></metadata>
    <foreignObject><div xmlns="http://www.w3.org/1999/xhtml">hi</div></foreignObject>
    <a xlink:href="javascript:alert(1)"><path class="a" d="M0 0h5v5z" onclick="alert(1)" inkscape:label="Lion"/></a>
    <image href="https://example.com/x.png" width="5" height="5"/><use xlink:href="other.svg#y"/>
    <path d="M5 5h5v5z" style="fill:url(https://example.com/#g) blue;stroke:url(#nowhere)"/></svg>`
  const { root } = sanitize(evil)
  const seen = []
  const walk = el => { seen.push(el); for (const c of el.children ?? []) if (c.name) walk(c) }
  walk(root)
  assert.deepEqual(seen.map(e => e.name).sort(), ['g', 'path', 'path', 'svg'])
  for (const el of seen) for (const [k, v] of Object.entries(el.attrs)) {
    assert.doesNotMatch(k, /^on|^style$|^class$|:/, `attribute ${k}`)
    assert.doesNotMatch(String(v), /javascript|https?:/, `${k}="${v}"`)
  }
  const [a, b] = seen.filter(e => e.name === 'path')
  assert.equal(a.attrs.fill, '#ff0000', 'the stylesheet (and its entity) resolved to a plain fill')
  assert.equal(a.attrs['data-label'], 'Lion', 'labels kept for naming')
  assert.equal(b.attrs.fill, '#0000ff', 'an external paint falls back to its colour')
  assert.equal(b.attrs.stroke, 'none', 'a missing paint server paints nothing')
})

test('editable arms: applyPartEdits hides and recolours parts, and nothing else', () => {
  const e = ARMS_PARTS.find(x => x.code === 'AD')
  const text = svgOf(e)
  const lines = t => t.split('\n').filter(l => l.startsWith('<g data-part="'))
  const partLines = (t, id) => lines(t).filter(l => l.startsWith(`<g data-part="${id}"`))
  // Hidden: the part's lines go, the rest stay as they were.
  const hidden = AP.applyPartEdits(text, { hidden: ['cows'] })
  assert.equal(partLines(hidden, 'cows').length, 0)
  assert.deepEqual(lines(hidden), lines(text).filter(l => !l.startsWith('<g data-part="cows"')))
  assert.equal(wellFormed(hidden), null)
  // One colour: the part's main colour changes, only in that part.
  const cows = e.parts.find(p => p.id === 'cows')
  const blue = AP.applyPartEdits(text, { recolor: { cows: '#1F4FBF' } })
  const before = partLines(text, 'cows').join('\n'), after = partLines(blue, 'cows').join('\n')
  assert.ok(before.includes(`="${cows.fills[0]}"`))
  assert.ok(!after.includes(`="${cows.fills[0]}"`) && after.includes('="#1f4fbf"'))
  for (const c of cows.fills.slice(1)) assert.equal(after.split(`"${c}"`).length, before.split(`"${c}"`).length, `${c} untouched`)
  assert.deepEqual(lines(blue).filter(l => !l.startsWith('<g data-part="cows"')), lines(text).filter(l => !l.startsWith('<g data-part="cows"')))
  // A map, short colours, and "*" for every part; a part's own map wins.
  const red = cows.fills[0]
  const all = AP.applyPartEdits(text, { recolor: { '*': { [red]: '#00f' }, cows: { [red]: '#0f0' } } })
  assert.ok(!all.includes(`fill="${red}"`) && !all.includes(`stroke="${red}"`), 'all the red is gone')
  assert.ok(partLines(all, 'cows').join('').includes('#00ff00'))
  assert.ok(partLines(all, 'stripes-top-right').join('').includes('#0000ff'))
  // Not a colour: ignored (no way to inject markup).
  assert.equal(AP.applyPartEdits(text, { recolor: { cows: '"/><script>', '*': { [red]: 'red"' } }, hidden: ['no-such-part'] }), text)
  assert.equal(AP.applyPartEdits(text, {}), text)
  assert.equal(AP.normalizeColour('#ABC'), '#aabbcc')
  assert.equal(AP.normalizeColour('blue'), null)
})

test('editable arms: partPreview shows one part, cropped; armsColours lists the colours', () => {
  const e = ARMS_PARTS.find(x => x.code === 'AD')
  const text = svgOf(e)
  const p = AP.partPreview(text, 'cows')
  assert.equal(wellFormed(p), null)
  assert.deepEqual(AP.partIds(p), ['cows'])
  const vb = p.split('\n')[0].match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  const box = e.parts.find(x => x.id === 'cows').bbox
  assert.ok(vb[0] <= box[0] && vb[1] <= box[1] && vb[0] + vb[2] >= box[0] + box[2] && vb[1] + vb[3] >= box[1] + box[3], 'the crop holds the part')
  assert.ok(vb[2] < e.viewBox[2] / 2, 'and is cropped to it')
  assert.equal(AP.partPreview(text, 'no-such-part'), null)
  const colours = AP.armsColours(text)
  assert.ok(colours.length >= 4 && colours.every(c => HEX.test(c)))
  assert.equal(new Set(colours).size, colours.length)
  for (const part of e.parts) for (const c of part.fills) assert.ok(colours.includes(c), c)
  // Edited text lists what is left: hiding the cows takes their blue collars.
  const collars = '#005eb8'
  assert.ok(colours.includes(collars))
  assert.ok(!AP.armsColours(AP.applyPartEdits(text, { hidden: ['cows'] })).includes(collars))
})

test("editable arms: Andorra's cows are their own part, and the famous arms have human names", () => {
  const ad = ARMS_PARTS.find(x => x.code === 'AD')
  const cows = ad.parts.find(p => /^cows?\b/i.test(p.name))
  assert.ok(cows, 'Andorra has a cows part')
  assert.equal(cows.id, 'cows')
  assert.ok(cows.bbox[0] > ad.viewBox[2] * 0.5 && cows.bbox[1] > ad.viewBox[3] * 0.4, 'in the bottom-right quarter')
  const FAMOUS = ['AD', 'ES', 'PT', 'MX', 'US', 'GB', 'CA', 'DE', 'RU', 'AL', 'RS', 'HR', 'KE', 'ZA', 'BR', 'AR', 'EC', 'BO', 'PE', 'MD', 'ME', 'LI', 'MC', 'SM', 'VA', 'LK']
  for (const code of FAMOUS) {
    const e = ARMS_PARTS.find(x => x.code === code) ?? assert.fail(`${code}: not editable`)
    assert.ok(e.parts.length >= 2, code)
    for (const p of e.parts) assert.doesNotMatch(p.name, /^Part \d+$/, `${code}: "${p.name}" has no human name`)
  }
  const names = code => ARMS_PARTS.find(x => x.code === code).parts.map(p => p.name)
  assert.ok(names('ES').includes('Pillars of Hercules') && names('ES').includes('Castle'))
  assert.ok(names('MX').includes('Eagle') && names('MX').includes('Snake'))
})

test('editable arms: the test site rebases /arms-svg/ too', () => {
  const ROOTS = read('scripts/test-site.mjs').match(/const ROOTS = '([^']+)'/)[1].split('|')
  assert.ok(ROOTS.includes('arms-svg'))
  // The data uses root paths, like /arms/.
  assert.ok(ARMS_PARTS.every(e => e.svg.startsWith('/arms-svg/')))
})

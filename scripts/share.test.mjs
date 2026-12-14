// Share result: the text every game shares from its result screen
// (src/utils/resultShare.ts), the share/copy fallback (src/utils/share.ts),
// and which games wire it up.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
/** Source without its comments (which may say "never alert()"). */
const code = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
const { shareResultText, quizShareText, gameLink, roundRows, shareDate, SHARE_MAX, RIGHT, WRONG } = await src('utils/resultShare.ts')
const { shareOrCopy } = await src('utils/share.ts')
const C = await src('utils/connections.ts')
const { FLAGS } = await src('data/flags.ts')
const { GAMES, REGISTRY, RENAMED, SWITCHED_OFF, currentId } = await src('ui/registry.ts')

// A game's own page, or ?play= for the daily, Quick Play and old ids.
const LINK = /https:\/\/globalio\.app\/(?:play\/([a-z]+)\/|\?play=([a-z]+))$/
const linkId = m => m[1] ?? m[2]
const lastLine = t => t.split('\n').at(-1)
// Country names a text must never contain (whole words, so "Oman" doesn't
// match "woman"). Short names like "Chad" are words too, so they're checked.
const named = t => FLAGS.map(f => f.name).filter(n => new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(t))

test('a share text: title, score line, squares, then a link to the same game', () => {
  const t = shareResultText({ id: 'silhouette', title: 'Silhouette', score: 7, total: 10, points: 1240,
    rounds: [true, true, false, true, true, true, false, true, true, true] })
  assert.deepEqual(t.split('\n'), [
    '\u{1F30D} Globalio · Silhouette',
    '7/10 · 1,240 pts',
    `${RIGHT}${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}`,
    'https://globalio.app/play/silhouette/',
  ])
})

test('a daily names its day; empty details are left out', () => {
  const t = shareResultText({ id: 'atlas', title: 'Atlas', date: '2026-11-30', points: 850, details: ['12 years off', null, '', false] })
  assert.equal(t.split('\n')[0], '\u{1F30D} Globalio · Atlas · Nov 30, 2026')
  assert.equal(t.split('\n')[1], '850 pts · 12 years off')
  assert.equal(shareDate('2026-01-05'), 'Jan 5, 2026')
  assert.equal(shareDate('not a date'), 'not a date')
})

test('in German: the title, "pts" and the day in German; the link and the squares as they are', async () => {
  const I = await src('i18n/index.ts')
  I.usePack('de', (await src('i18n/de.ts')).default)
  try {
    const t = shareResultText({ id: 'silhouette', title: 'Silhouette', score: 7, total: 10, points: 1240,
      rounds: [true, true, false, true, true, true, false, true, true, true] })
    assert.deepEqual(t.split('\n'), [
      '\u{1F30D} Globalio · Silhouette',
      '7/10 · 1.240\u00a0Pkt.',
      `${RIGHT}${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}`,
      'https://globalio.app/play/silhouette/',
    ])
    assert.equal(shareResultText({ id: 'atlas', title: 'Atlas', date: '2026-11-30' }).split('\n')[0], '\u{1F30D} Globalio · Atlas · 30. Nov. 2026')
    assert.equal(shareDate('2026-01-05'), '5. Jan. 2026')
    assert.equal(shareDate('not a date'), 'not a date')
    const daily = quizShareText({ id: 'daily', game: 'Daily Game', score: '8/10', date: '2026-11-30', streak: 4, emojiGrid: [RIGHT, WRONG] })
    const lines = daily.split('\n')
    assert.equal(lines[0], '\u{1F30D} Globalio · Tagesspiel · 30. Nov. 2026')
    assert.equal(lines[1], '8/10 · Flaggenkenner \u{1F31F} · \u{1F525} 4 Tage in Folge')
    assert.equal(lastLine(daily), 'https://globalio.app/?play=daily', 'the link never changes')
    assert.equal(lastLine(shareResultText({ id: 'flagstudio', title: 'Flag Studio' })), 'https://globalio.app/play/flagstudio/')
  } finally {
    I.usePack('en', null)
  }
})

test('in every language: its words, its numbers and its day; the link and the squares as they are', async () => {
  const I = await src('i18n/index.ts')
  const { fullPack } = await src('i18n/packs.ts')
  const { LANGUAGES } = await src('i18n/languages.ts')
  for (const l of LANGUAGES.filter(x => x.load)) {
    I.usePack(l.code, await fullPack(l.code))
    try {
      const t = shareResultText({ id: 'flaggrid', title: 'Daily Game', score: 3, total: 6, points: 1240, date: '2026-11-30', rounds: [true, false, true] })
      const lines = t.split('\n')
      assert.equal(lines.at(-1), 'https://globalio.app/play/flaggrid/', `${l.code}: the link never changes`)
      assert.equal(lines[2], `${RIGHT}${WRONG}${RIGHT}`, l.code)
      assert.equal(lines[0], `\u{1F30D} Globalio · ${I.t('Daily Game')} · ${shareDate('2026-11-30')}`, l.code)
      assert.notEqual(I.t('Daily Game'), 'Daily Game', `${l.code}: the title in the language`)
      assert.notEqual(shareDate('2026-11-30'), 'Nov 30, 2026', `${l.code}: the day in the language`)
      assert.equal(lines[1], `3/6 · ${I.t('{n} pts', { n: I.num(1240) })}`, l.code)
    } finally {
      I.usePack('en', null)
    }
  }
})

test('every game links to its page (or ?play=<id>) on globalio.app, and the app opens that id', () => {
  for (const g of [...GAMES, { id: 'daily' }, { id: 'quickplay' }, ...Object.keys(RENAMED).map(id => ({ id }))]) {
    const t = shareResultText({ id: g.id, title: g.title ?? g.id, score: 1, total: 2 })
    const m = LINK.exec(lastLine(t))
    assert.ok(m, `${g.id}: ${lastLine(t)}`)
    assert.ok(['daily', 'quickplay'].includes(linkId(m)) || currentId(linkId(m)), `${g.id}: the app has no game for ${linkId(m)}`)
  }
  assert.equal(gameLink('flaggrid'), 'https://globalio.app/play/flaggrid/')
  // A game switched off (src/features.ts) has no page while it's off: its link is the app's.
  for (const e of SWITCHED_OFF) assert.equal(gameLink(e.id), `https://globalio.app/?play=${e.id}`)
})

test('the test site leaves share links on globalio.app', () => {
  // scripts/test-site.mjs rebases quoted root paths (including "/?play") onto
  // /Global/. Run its pattern over the source and over a text as it would sit
  // in a bundle: the link must come out untouched.
  const ts = read('scripts/test-site.mjs')
  const roots = ts.match(/const ROOTS = '([^']+)'/)[1].replace(/\\\\/g, '\\')
  const rootPath = new RegExp(`(["'\`(])/(${roots})`, 'g')
  const rebase = s => s.replace(rootPath, '$1/Global/$2')
  const source = read('src/utils/resultShare.ts')
  assert.equal(rebase(source), source, 'src/utils/resultShare.ts would be rebased on the test site')
  const t = JSON.stringify(shareResultText({ id: 'flagle', title: 'Flagle', score: 3, total: 6 }))
  assert.equal(rebase(t), t)
  assert.match(source, /const PLAY_URL = "https:\/\/globalio\.app\/\?play="/)
})

test('never longer than SHARE_MAX: long runs drop the squares, long lines are cut', () => {
  assert.equal(SHARE_MAX, 280)
  const many = Array.from({ length: 197 }, (_, i) => i % 3 > 0)
  const world = shareResultText({ id: 'flags', title: 'World', score: 131, total: 197, rounds: many })
  assert.ok(world.length <= SHARE_MAX)
  assert.ok(!world.includes(RIGHT), 'a 197-flag set shares its score, not 197 squares')
  assert.deepEqual(roundRows(many), [])
  assert.equal(roundRows(Array(25).fill(true)).length, 3, 'rows of ten')
  const thirty = shareResultText({ id: 'challenge', title: 'Challenge Mode', score: 20, total: 30, details: ['Brazil'], rounds: Array(30).fill(false) })
  assert.ok(thirty.length <= SHARE_MAX && thirty.includes(WRONG.repeat(10)), thirty)
  const long = shareResultText({ id: 'gauntlet', title: 'Gauntlet', score: 'x'.repeat(400), details: ['y'.repeat(300)], rounds: Array(30).fill(true) })
  assert.ok(long.length <= SHARE_MAX, `${long.length}`)
  assert.match(lastLine(long), LINK, 'the link survives the cut')
  const title = shareResultText({ id: 'gauntlet', title: 'T'.repeat(500) })
  assert.ok(title.length <= SHARE_MAX && LINK.test(lastLine(title)))
})

test('Daily Game: date, streak, squares and ?play=daily, and no flag names', () => {
  const answers = ['correct', 'wrong', 'correct', 'correct', 'correct', 'correct', 'wrong', 'correct', 'correct', 'correct']
  const t = quizShareText({ id: 'daily', game: 'Daily Game', score: '8/10', date: '2026-11-30', streak: 4,
    emojiGrid: answers.map(a => (a === 'correct' ? RIGHT : WRONG)) })
  const lines = t.split('\n')
  assert.equal(lines[0], '\u{1F30D} Globalio · Daily Game · Nov 30, 2026')
  assert.match(lines[1], /^8\/10 · .+ · \u{1F525} 4-day streak$/u)
  assert.equal(lines[2], `${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}${RIGHT}${WRONG}${RIGHT}${RIGHT}${RIGHT}`)
  assert.equal(lines[3], 'https://globalio.app/?play=daily')
  assert.deepEqual(named(t), [])
  assert.ok(t.length <= SHARE_MAX)
  // Quick Play has no day or streak; an old save without an id links Quick Play.
  const q = quizShareText({ game: 'Quick Play', score: '5/10', date: '2026-11-30', streak: 4, emojiGrid: [] })
  assert.doesNotMatch(q, /Nov 30|streak/)
  assert.equal(lastLine(q), 'https://globalio.app/?play=quickplay')
  assert.equal(lastLine(quizShareText({ game: 'Daily Game', score: '5/10', date: '2026-11-30', emojiGrid: [] })), 'https://globalio.app/?play=daily')
})

test('Flagle: clue grid and guesses, never the answer', () => {
  const grid = ['\u{1F7E9}\u{2B1B}\u{1F7E9}\u{1F7E9}\u{2B1B}\u{1F7E9}\u{1F7E9}\u{1F7E8}', '\u{1F7E9}'.repeat(8)]
  const t = shareResultText({ id: 'flagle', title: 'Flagle', date: '2026-11-30', score: 2, total: 6, grid })
  // The link is the game's page while Flagle is switched on, the app's ?play=flagle while off (src/features.ts).
  assert.deepEqual(t.split('\n'), ['\u{1F30D} Globalio · Flagle · Nov 30, 2026', '2/6', ...grid, gameLink('flagle')])
  const six = shareResultText({ id: 'flagle', title: 'Flagle', date: '2026-11-30', score: 'X', total: 6, grid: Array(6).fill('\u{2B1B}'.repeat(8)) })
  assert.ok(six.length <= SHARE_MAX, `${six.length}`)
  assert.equal(six.split('\n')[1], 'X/6')
  assert.deepEqual(named(t + six), [])
})

test('Connections: its own grid, the puzzle number and the link, within the cap, no tile names', async () => {
  const { PUZZLES } = await src('data/connectionsPuzzles.ts')
  const P = PUZZLES[0]
  const g = P.groups.map(x => x.tiles.map(C.tileId))
  // Worse than any real game: six mistakes, then all four groups (ten rows).
  const wrong = [0, 1, 2, 3].map(k => g.map(x => x[k])).concat([[g[0][0], g[0][1], g[1][0], g[1][1]], [g[2][0], g[2][1], g[3][0], g[3][1]]])
  const t = C.shareText(P, [...wrong, ...g], '\u{1F30D} Globalio Connections #61', gameLink('connections'), 3)
  assert.equal(t.split('\n').length, 1 + 1 + 10 + 1)
  assert.ok(t.length <= SHARE_MAX, `${t.length}`)
  assert.equal(lastLine(t), gameLink('connections'))
  assert.match(lastLine(t), /^https:\/\/globalio\.app\/(play\/connections\/|\?play=connections)$/)
  assert.deepEqual(named(t), [])
})

test('shareOrCopy: share sheet, then clipboard, then "failed" (never alert)', async () => {
  const abort = Object.assign(new Error('cancelled'), { name: 'AbortError' })
  const copied = []
  const clip = { writeText: async t => { copied.push(t) } }
  assert.equal(await shareOrCopy('hi', { nav: { share: async () => {}, clipboard: clip } }), 'shared')
  assert.equal(await shareOrCopy('hi', { nav: { share: async () => { throw abort }, clipboard: clip } }), 'cancelled')
  assert.equal(await shareOrCopy('a', { nav: { share: async () => { throw new Error('NotAllowedError') }, clipboard: clip } }), 'copied')
  assert.equal(await shareOrCopy('b', { nav: { clipboard: clip } }), 'copied')
  assert.deepEqual(copied, ['a', 'b'])
  assert.equal(await shareOrCopy('c', { nav: { clipboard: { writeText: async () => { throw new Error('blocked') } } } }), 'failed')
  assert.equal(await shareOrCopy('d', { nav: {} }), 'failed')
  // A picture goes with the text where the sheet takes files; if that fails, the text alone.
  const sent = []
  const file = { name: 'card.png' }
  const nav = { canShare: d => !!d.files, share: async d => { sent.push(d); if (d.files) throw new Error('too big') }, clipboard: clip }
  assert.equal(await shareOrCopy('e', { file, nav }), 'shared')
  assert.deepEqual(sent, [{ files: [file], text: 'e' }, { text: 'e' }])
  assert.doesNotMatch(code(read('src/utils/share.ts')), /alert\(/)
})

// ── Which games share, and what they pass ──────────────────────────────────
// Games with no result screen to share from, and why.
const NO_SHARE = {
  flags: 'its quizzes end on the shared ResultScreen (Share result there)',
  flashcards: 'its quiz ends on the shared ResultScreen',
  reversequiz: 'ends on the shared ResultScreen',
  flagstudio: 'shares the design itself (a link to the flag), not a score',
  funfact: 'a fact to read, no result',
  tierlist: 'a ranking you keep editing, no end screen',
  worldcup: 'an explorer, no result',
  dailydig: 'shares a picture of the dig and a line of text from its own results (Share picture, src/dailydig/game.ts)',
}
// Files where a name in the share text is the point and spoils nothing:
// a bracket's champion (a favourite), a random gacha pull, a chosen country set.
const NAMES_OK = new Set(['FlagBracketScreen.tsx', 'FlagGachaScreen.tsx', 'ChallengeScreen.tsx'])

const app = read('src/App.tsx')
const lazy = Object.fromEntries([...app.matchAll(/const (\w+) = lazy\(\(\) => import\("\.\/components\/(\w+)"\)\)/g)].map(m => [m[1], m[2]]))
const screenFile = id => {
  const m = new RegExp(`screen === "${id}"\\s*&&[^<]*<(\\w+)`).exec(app)
  return m && `${lazy[m[1]] ?? m[1]}.tsx`
}
const component = f => { try { return read(`src/components/${f}`) } catch { return '' } }
const SHARES = /<ResultCard[^>]*\bshare=\{|<ShareResultButton\b|<ShareCard\b/

test('every game with a result screen has Share result', () => {
  const missing = []
  for (const g of GAMES) {
    if (NO_SHARE[g.id]) continue
    const f = screenFile(g.id)
    assert.ok(f, `${g.id}: no screen in App.tsx`)
    let s = component(f)
    for (const dep of s.matchAll(/from "\.\/(\w+Screen)"/g)) s += component(`${dep[1]}.tsx`)
    if (!SHARES.test(s)) missing.push(`${g.id} (${f})`)
  }
  assert.deepEqual(missing, [], 'add share={…} to the result card, or list the game in NO_SHARE with the reason')
  for (const id of Object.keys(NO_SHARE)) assert.ok(REGISTRY.some(r => r.id === id), `NO_SHARE lists ${id}, which isn't a game`)
  assert.match(component('ResultScreen.tsx'), /<ShareCard\b/)
})

test('share props pass numbers and marks, never an answer', () => {
  const bad = []
  for (const f of fs.readdirSync(path.join(ROOT, 'src/components')).filter(f => f.endsWith('.tsx'))) {
    const s = component(f)
    for (const m of s.matchAll(/\bshare=\{([\s\S]*?)\}\}?(?=\s*(?:>|\/>|\w+=))/g)) {
      const body = m[1]
      const answerish = /\btarget\b|\banswer\b|NAME\(|funFact|\breason\b|\bwinner\b|\bq\.|puzzle\.name|guess\??\.name/.test(body)
      const names = /\.name\b/.test(body) && !NAMES_OK.has(f)
      if (answerish || names) bad.push(`${f}: ${body.replace(/\s+/g, ' ').slice(0, 100)}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('Share result is one 44px+ button with a lucide icon and an inline copy box, no alert', () => {
  const ui = read('src/components/gameUi.tsx')
  const btn = ui.slice(ui.indexOf('export function ShareResultButton'), ui.indexOf('/* ── Flag load failure'))
  assert.match(btn, /<SecondaryButton/, 'the 52px action button')
  assert.match(btn, /<Share2\b/)
  assert.match(btn, /Copy this:/)
  assert.match(btn, /role="status"/)
  assert.doesNotMatch(code(btn), /alert\(/)
  assert.match(ui, /height: 52/)
  assert.doesNotMatch(code(read('src/components/ShareCard.tsx')), /alert\(/)
})

test('share counts are listed in the privacy policy', () => {
  assert.match(read('src/utils/gameCounts.ts'), /path: `share\/\$\{id\}`/)
  assert.match(read('public/privacy.html'), /Share result/)
})

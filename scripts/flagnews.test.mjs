// Flag News: the stories (src/data/flagNews.ts) and how the tool is wired into
// the app and the static site.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const { FLAGS } = await src('data/flags.ts')
const N = await src('data/flagNews.ts')
const { FLAG_NEWS, FLAG_NEWS_KINDS } = N
const { FLAG_NEWS_LATEST } = await src('data/flagNewsLatest.ts')
const { REGISTRY, GAMES, TOOLS, GAME_COUNT, SWITCHED_OFF } = await src('ui/registry.ts')

const KINDS = new Set(['changed', 'new', 'proposed', 'vote', 'restored'])
const CODES = new Set(FLAGS.map(f => f.code))
// Commons files the self-host job hasn't copied yet stay live Commons links.
const COMMONS = 'https://commons.wikimedia.org/wiki/Special:FilePath/'
// "Today" for the date check: the stories can't be from the future.
const TODAY = new Date().toISOString().slice(0, 10)

const isRealDate = iso => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso
}

test('there are stories, each with a unique id, a kind and a place', () => {
  assert.ok(FLAG_NEWS.length >= 10, `${FLAG_NEWS.length}`)
  assert.equal(new Set(FLAG_NEWS.map(n => n.id)).size, FLAG_NEWS.length, 'ids are unique')
  for (const n of FLAG_NEWS) {
    assert.match(n.id, /^[a-z0-9-]+$/, n.id)
    assert.ok(KINDS.has(n.kind), `${n.id}: kind ${n.kind}`)
    assert.ok(n.title.trim() && n.place.trim(), `${n.id}: a title and a place`)
    assert.ok(n.title.length <= 60, `${n.id}: a short headline (${n.title.length})`)
  }
  assert.deepEqual(FLAG_NEWS_KINDS.map(k => k.kind).sort(), [...KINDS].sort(), 'every kind has a label')
})

test('every date is a real day, no later than today', () => {
  for (const n of FLAG_NEWS) {
    assert.ok(isRealDate(n.date), `${n.id}: ${n.date}`)
    assert.ok(n.date <= TODAY, `${n.id}: ${n.date} is in the future`)
    assert.ok(n.date >= '2020-01-01', `${n.id}: recent news only`)
  }
})

test('newest first', () => {
  for (let i = 1; i < FLAG_NEWS.length; i++)
    assert.ok(FLAG_NEWS[i - 1].date >= FLAG_NEWS[i].date, `${FLAG_NEWS[i - 1].id} before ${FLAG_NEWS[i].id}`)
})

test('every story has at least one https source, and two different ones', () => {
  for (const n of FLAG_NEWS) {
    assert.ok(n.sources.length >= 2, `${n.id}: two sources`)
    for (const s of n.sources) {
      assert.ok(s.label.trim(), `${n.id}: every source has a label`)
      assert.doesNotThrow(() => new URL(s.url), `${n.id}: ${s.url}`)
      assert.equal(new URL(s.url).protocol, 'https:', `${n.id}: ${s.url}`)
    }
    assert.equal(new Set(n.sources.map(s => s.url)).size, n.sources.length, `${n.id}: no source twice`)
    assert.ok(new Set(n.sources.map(s => new URL(s.url).hostname)).size >= 2, `${n.id}: sources from two sites`)
  }
})

test('one short paragraph each: 2–4 sentences, under 500 characters, plain text', () => {
  for (const n of FLAG_NEWS) {
    assert.ok(n.body.length < 500, `${n.id}: ${n.body.length} characters`)
    assert.ok(!/\n/.test(n.body), `${n.id}: one paragraph`)
    assert.ok(!/[<>*_`]|\[|\]\(/.test(n.body), `${n.id}: no markup`)
    // Sentences end in . ! or ? before a space and a capital, a quote or the end.
    const sentences = n.body.split(/(?<=[.!?]["”]?)\s+(?=["“A-Z0-9])/).filter(Boolean)
    assert.ok(sentences.length >= 2 && sentences.length <= 4, `${n.id}: ${sentences.length} sentences`)
    assert.match(n.body, /[.!?]["”]?$/, `${n.id}: ends a sentence`)
  }
})

test('codes are countries in FLAGS, and only there', () => {
  for (const n of FLAG_NEWS) {
    if (n.code === undefined) continue
    assert.ok(CODES.has(n.code), `${n.id}: ${n.code} is not in FLAGS`)
    const name = FLAGS.find(f => f.code === n.code).name
    assert.equal(n.place, name, `${n.id}: place matches FLAGS`)
  }
  // The country stories carry their code, so the app can link them.
  for (const code of ['KP', 'HN', 'SY', 'KG', 'AF'])
    assert.ok(FLAG_NEWS.some(n => n.code === code), code)
})

test('every picture is a file in public/, or a Wikimedia Commons link', () => {
  for (const n of FLAG_NEWS) {
    for (const url of [n.oldFlag, n.newFlag]) {
      if (url === undefined) continue
      assert.ok(url, `${n.id}: an empty picture`)
      if (url.startsWith('/')) {
        assert.ok(fs.existsSync(path.join(ROOT, 'public', decodeURI(url))), `${n.id}: ${url} is not in public/`)
      } else {
        assert.ok(url.startsWith(COMMONS), `${n.id}: ${url}`)
      }
    }
    if (N.isChange(n)) assert.ok(n.newFlag, `${n.id}: a change shows the new flag`)
    // Every picture has a caption and alt text.
    if (n.oldFlag) assert.ok(N.oldLabelOf(n) && N.oldAltOf(n).length > 8, n.id)
    if (n.newFlag) assert.ok(N.newLabelOf(n) && N.newAltOf(n).length > 8, n.id)
  }
})

test('no Confederate battle flag on the page (it would keep the page off ads)', () => {
  const text = read('src/data/flagNews.ts')
  assert.doesNotMatch(text, /Flag_of_Mississippi_\(1894/, 'the old Mississippi flag is described, not shown')
})

test('the Today card copies the newest story', () => {
  const n = FLAG_NEWS[0]
  assert.deepEqual(FLAG_NEWS_LATEST, { id: n.id, date: n.date, title: n.title, flag: n.newFlag ?? n.oldFlag },
    'update src/data/flagNewsLatest.ts to match FLAG_NEWS[0]')
  assert.ok(fs.existsSync(path.join(ROOT, 'public', FLAG_NEWS_LATEST.flag)), 'the card shows a self-hosted flag')
})

test('the stories Sean asked about say what really happened', () => {
  const nk = FLAG_NEWS.find(n => n.code === 'KP')
  assert.match(nk.body, /1\.65/)
  assert.match(nk.body, /1948/)
  const hn = FLAG_NEWS.filter(n => n.code === 'HN').map(n => n.kind)
  assert.deepEqual(hn, ['restored', 'changed'], 'Honduras went turquoise in 2022 and back to navy in 2026')
  const nc = FLAG_NEWS.find(n => n.id.startsWith('new-caledonia'))
  assert.equal(nc.code, undefined, 'New Caledonia is not a country in FLAGS')
  assert.notEqual(nc.kind, 'new', 'New Caledonia has no new flag')
  assert.match(nc.body, /not a country/)
})

test('Flag Studio shows North Korea at its 2026 proportions', async () => {
  const { STUDIO_FLAGS } = await src('data/studioFlags.ts')
  assert.deepEqual(STUDIO_FLAGS.kp, ['/studio-flags/kp.svg', 1.65])
  assert.match(read('public/studio-flags/kp.svg'), /width="1188" height="720"/)
  assert.match(read('scripts/flags/studioFlags.mjs'), /kp: 'Flag_of_North_Korea_\(Naenara_Oct_2026\)\.svg'/)
})

test('Flag News is a tool on Play (not a game), so the game count stays 60', () => {
  const e = REGISTRY.find(x => x.id === 'flagnews')
  assert.ok(e, 'in the registry')
  assert.equal(e.title, 'Flag News')
  assert.ok(e.tool && e.tab === 'play' && !e.sandbox && !e.featured)
  assert.ok(!GAMES.includes(e) && TOOLS.includes(e))
  assert.equal(GAME_COUNT + SWITCHED_OFF.length, 60) // 60 built (Daily Dig the 60th); a game switched off (src/features.ts) isn't counted
  const app = read('src/App.tsx')
  assert.match(app, /screen === "flagnews"/)
  assert.match(app, /lazy\(\(\) => import\("\.\/components\/FlagNewsScreen"\)\)/, 'its own chunk')
  assert.match(read('src/components/icons.tsx'), /flagnews: Newspaper/)
  assert.match(read('src/components/GamePoster.tsx'), /case "flagnews":/)
})

test('Today shows the latest story after the daily rituals, without loading the list', () => {
  const tabs = read('src/components/MainTabs.tsx')
  const rituals = tabs.indexOf('title={t("Daily rituals")}')
  const card = tabs.indexOf('<FlagNewsCard onOpen={() => onNavigate("flagnews")} />')
  assert.ok(rituals > 0 && card > rituals, 'after Daily rituals')
  const about = tabs.indexOf('<AboutGlobalio onGoCodex=')
  assert.ok(about > card && about > tabs.indexOf('<AdBox slot={AD_SLOTS.todayFooter} />'), 'About Globalio is the last thing on Today')
  const cardSrc = read('src/components/FlagNewsCard.tsx')
  assert.doesNotMatch(cardSrc, /data\/flagNews"/, 'the card reads the copied headline, not the whole list')
  assert.ok(!/translate|rotate|scale\(/.test(cardSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'no lifting or tilting')
  assert.match(cardSrc, /minHeight: 64/, 'a full-size touch target')
  const screen = read('src/components/FlagNewsScreen.tsx')
  assert.match(screen, /title=(?:"Flag News"|\{t\("Flag News"\)\})/)
  assert.match(screen, /When a flag changes, it shows up here\./)
  assert.match(screen, /minHeight: 44/, 'filter chips are 44px tall')
  assert.match(screen, /target="_blank" rel="noopener noreferrer"/, 'sources open in a new tab')
  assert.ok(!/translate|rotate|scale\(/.test(screen.replace(/\/\*[\s\S]*?\*\//g, '')), 'no lifting or tilting')
})

test('the static page /flag-news/ is built, in the nav and on the test site', () => {
  const pre = read('scripts/prerender.mjs')
  assert.match(pre, /emit\('\/flag-news\/', flagNewsPage\(\)\)/)
  assert.match(pre, /\['\/flag-news\/', 'Flag news'\]/, 'in the content pages\' nav')
  assert.match(pre, /flagnews: '\/flag-news\/'/, '/games/ links the page')
  assert.match(pre, /\n  flagnews: '/, 'a description on /games/')
  assert.match(read('scripts/test-site.mjs'), /\|flag-news\|/)
})

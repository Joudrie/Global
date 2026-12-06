// Search and link previews: every game and tool has its own page, /play/<id>/
// (scripts/prerender.mjs, words from scripts/game-pages.mjs), with a share card
// (public/og/games, scripts/og/games.mjs); the content pages carry structured
// data; share links can switch to the game pages (PLAY_PAGES_LIVE in
// src/utils/resultShare.ts); and the test site rebases the new paths.
//
// The pages are built here, into a temporary folder, and read back.
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const { GAMES, TOOLS } = await import(path.join(ROOT, 'src/ui/registry.ts'))
const { GAME_PAGES } = await import(path.join(ROOT, 'scripts/game-pages.mjs'))
const { GAME_GUIDES } = await import(path.join(ROOT, 'scripts/game-guides.mjs'))
const { gameLink, PLAY_PAGES_LIVE, shareResultText } = await import(path.join(ROOT, 'src/utils/resultShare.ts'))
const ALL = [...GAMES, ...TOOLS]
// Switched off but kept (src/features.ts): Flagle and Connections, while
// their switches are off, have no /play/ page, but keep their page words,
// guide, card and thumbnail for when they're switched back on.
const { SWITCHED_OFF: PARKED } = await import(path.join(ROOT, 'src/ui/registry.ts'))
const KEPT = [...ALL, ...PARKED]
const ORIGIN = 'https://globalio.app'
// Games and tools with a fuller landing page of their own.
const LANDING = { flagstudio: '/flag-maker/', flagidentifier: '/flag-identifier/', flagnews: '/flag-news/' }

// Build the content pages once, then the test site from a copy of them.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globalio-seo-'))
const DIST = path.join(TMP, 'site', 'dist')
fs.mkdirSync(DIST, { recursive: true })
const node = (args, opts) => execFileSync(process.execPath, args, { stdio: 'pipe', ...opts })
node(['--experimental-strip-types', '--import', './scripts/ts-resolve.mjs', 'scripts/prerender.mjs'],
  { cwd: ROOT, env: { ...process.env, PRERENDER_DIST: DIST } })
const TEST = path.join(TMP, 'test', 'dist')
fs.cpSync(DIST, TEST, { recursive: true })
node([path.join(ROOT, 'scripts/test-site.mjs')], { cwd: path.dirname(TEST), env: { ...process.env, PAGES_BASE: '/Global/' } })
after(() => fs.rmSync(TMP, { recursive: true, force: true }))

const built = (p, dir = DIST) => fs.readFileSync(path.join(dir, p, 'index.html'), 'utf8')
const meta = (html, attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1]
const canonicalOf = html => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap(m => [JSON.parse(m[1])].flat())
const types = item => [item['@type']].flat()
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8')
const inSitemap = p => sitemap.includes(`<loc>${ORIGIN}${p}</loc>`)
const sentences = s => s.split(/(?<=[.?!])\s+(?=[A-Z])/)

/** A JPEG's width and height, from its start-of-frame marker. */
function jpegSize(buf) {
  assert.equal(buf.readUInt16BE(0), 0xffd8, 'a JPEG')
  for (let i = 2; i < buf.length;) {
    const marker = buf.readUInt16BE(i)
    if (marker >= 0xffc0 && marker <= 0xffc2) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    i += 2 + buf.readUInt16BE(i + 2)
  }
  assert.fail('no start-of-frame marker')
}

test('every game and tool has page words: a tagline, how to play in two to four sentences, and a genre', () => {
  assert.deepEqual(Object.keys(GAME_PAGES).sort(), KEPT.map(e => e.id).sort())
  for (const e of KEPT) {
    const p = GAME_PAGES[e.id]
    assert.ok(p.tagline && p.tagline.length <= 45, `${e.id}: tagline "${p.tagline}"`)
    assert.ok(!/[.]$/.test(p.tagline), `${e.id}: a tagline has no full stop`)
    const n = sentences(p.how).length
    assert.ok(n >= 2 && n <= 4, `${e.id}: ${n} sentences of how to play`)
    assert.ok(Array.isArray(p.genre) && p.genre.length, `${e.id}: genre`)
  }
})

test('every game and tool has a 1200×630 share card under 120 KB', () => {
  for (const e of ALL) {
    const file = path.join(ROOT, 'public/og/games', `${e.id}.jpg`)
    assert.ok(fs.existsSync(file), `public/og/games/${e.id}.jpg (run scripts/og/games.mjs)`)
    const buf = fs.readFileSync(file)
    assert.ok(buf.length < 120 * 1024, `${e.id}.jpg is ${(buf.length / 1024).toFixed(0)} KB`)
    assert.deepEqual(jpegSize(buf), { width: 1200, height: 630 }, e.id)
  }
  const extra = fs.readdirSync(path.join(ROOT, 'public/og/games')).filter(f => !KEPT.some(e => `${e.id}.jpg` === f))
  assert.deepEqual(extra, [], 'no cards for games that are gone')
})

test('every game and tool has a small thumbnail of its card on /games/', () => {
  for (const e of ALL) {
    const file = path.join(ROOT, 'public/og/game-thumbs', `${e.id}.webp`)
    assert.ok(fs.existsSync(file), `public/og/game-thumbs/${e.id}.webp (run scripts/og/game-thumbs.mjs)`)
    assert.ok(fs.statSync(file).size < 8 * 1024, `${e.id}.webp is under 8 KB`)
    assert.ok(built('games').includes(`src="/og/game-thumbs/${e.id}.webp"`), `${e.id}: thumbnail on /games/`)
  }
  const extra = fs.readdirSync(path.join(ROOT, 'public/og/game-thumbs')).filter(f => !KEPT.some(e => `${e.id}.webp` === f))
  assert.deepEqual(extra, [], 'no thumbnails for games that are gone')
})

test('a switched-off game (src/features.ts) has no /play/ page, is not in the sitemap, /games/ or any "more games" list', () => {
  const FEATURES = { flagle: 'FLAGLE_ENABLED', connections: 'CONNECTIONS_ENABLED' }
  for (const e of PARKED) {
    assert.ok(FEATURES[e.id], `${e.id} has a switch`)
    assert.ok(!fs.existsSync(path.join(DIST, 'play', e.id, 'index.html')), `/play/${e.id}/ is not built`)
    assert.ok(!inSitemap(`/play/${e.id}/`), `/play/${e.id}/ is not in the sitemap`)
    assert.ok(!built('games').includes(`/play/${e.id}/`) && !built('games').includes(`?play=${e.id}"`), `/games/ does not list ${e.id}`)
    for (const g of ALL) assert.ok(!built(`play/${g.id}`).includes(`/play/${e.id}/`), `/play/${g.id}/ does not link to ${e.id}`)
    for (const p of ['games', 'about', 'flag-maker', 'guides', 'guides/learn-every-flag', 'guides/symbols-on-flags'])
      assert.doesNotMatch(built(p), new RegExp(`\\b${e.title}\\b`), `/${p}/ doesn't mention ${e.title}`)
  }
})

test('every game has a /play/ page, in the sitemap once it is long enough; the three with a landing page point to it instead', () => {
  const held = html => html.includes('<meta name="robots" content="noindex, follow" />')
  for (const e of ALL) {
    const html = built(`play/${e.id}`)
    const canonical = canonicalOf(html)
    if (LANDING[e.id]) {
      assert.equal(canonical, `${ORIGIN}${LANDING[e.id]}`, e.id)
      assert.ok(!inSitemap(`/play/${e.id}/`), `${e.id}: its landing page is the one in the sitemap`)
      if (!held(built(LANDING[e.id].slice(1, -1)))) assert.ok(inSitemap(LANDING[e.id]), LANDING[e.id])
    } else {
      assert.equal(canonical, `${ORIGIN}/play/${e.id}/`, e.id)
      // A page too short to index (scripts/page-quality.mjs) waits outside the sitemap.
      assert.equal(inSitemap(`/play/${e.id}/`), !held(html), `${e.id}: in the sitemap exactly when indexable`)
    }
  }
})

test('each /play/ page: title, description, share tags, structured data, Play now link, related games', () => {
  for (const e of ALL) {
    const html = built(`play/${e.id}`)
    const title = html.match(/<title>([^<]*)<\/title>/)[1]
    assert.ok(title.startsWith(e.title) && title.endsWith(' | Globalio') && title.length <= 65, `${e.id}: ${title}`)
    const description = meta(html, 'name', 'description')
    assert.ok(description && description.length >= 70 && description.length <= 160, `${e.id}: description of ${description?.length}`)
    const card = `${ORIGIN}/og/games/${e.id}.jpg`
    assert.equal(meta(html, 'property', 'og:image'), card, e.id)
    assert.equal(meta(html, 'name', 'twitter:image'), card, e.id)
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image')
    assert.equal(meta(html, 'property', 'og:title'), title)
    assert.ok(meta(html, 'name', 'twitter:title'), e.id)

    const ld = jsonLd(html)
    const app = ld.find(x => types(x).includes('WebApplication'))
    assert.ok(app, `${e.id}: WebApplication data`)
    if (!e.tool && !LANDING[e.id]) assert.ok(types(app).includes('VideoGame'), `${e.id}: a VideoGame`)
    assert.equal(app.name, e.title)
    assert.equal(app.url, `${ORIGIN}/play/${e.id}/`)
    assert.equal(app.inLanguage, 'en')
    assert.equal(app.isAccessibleForFree, true)
    assert.equal(app.offers.price, '0')
    assert.ok(app.description && app.genre?.length && app.image === card, e.id)
    const crumbs = ld.find(x => x['@type'] === 'BreadcrumbList')
    assert.deepEqual(crumbs.itemListElement.map(c => c.item), [`${ORIGIN}/`, `${ORIGIN}/games/`, `${ORIGIN}/play/${e.id}/`])

    // A real page: a Play now link into the app, never a redirect.
    assert.match(html, new RegExp(`<a class="cta" href="/\\?play=${e.id}">(Play|Open) now</a>`), e.id)
    assert.doesNotMatch(html, /http-equiv="refresh"|location\.(href|replace|assign)|window\.location/i, `${e.id}: no redirect`)
    // How to play: the guide's own section, steps or a paragraph (the short
    // version in game-pages.mjs goes into the description); the three games
    // with a landing page of their own show the short version here instead.
    assert.match(html, LANDING[e.id] ? /<h2>How (to play|it works)<\/h2>\n<p>[^<]{80,}<\/p>/ : /<h2>How [^<]+<\/h2>\n<(p|ol)>/, e.id)
    assert.match(html, /href="\/games\/"/, `${e.id}: links to /games/`)
    const related = [...html.slice(html.indexOf('<h2>More')).matchAll(/<h3><a href="([^"]+)">/g)].map(m => m[1])
    assert.ok(related.length >= 3 && related.length <= 4, `${e.id}: ${related.length} related`)
    assert.ok(!related.includes(`/play/${e.id}/`), `${e.id} doesn't list itself`)
    for (const href of related) assert.ok(/^\/play\/[a-z]+\/$/.test(href) || Object.values(LANDING).includes(href), href)
    assert.ok(fs.existsSync(path.join(DIST, related[0], 'index.html')), `${related[0]} exists`)
  }
})

// The words in a page's <main>, leaving out link text (a page of links reads
// as thin to a reviewer, however long it is).
const proseWords = html => (html.match(/<main>([\s\S]*)<\/main>/)?.[1] ?? '')
  .replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&(amp|lt|gt|quot|#39);/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length

test('every game page in the sitemap carries a full guide: sections, steps or tips, and at least 450 words of prose', () => {
  const guided = ALL.filter(e => !LANDING[e.id])
  assert.deepEqual(Object.keys(GAME_GUIDES).sort(), [...guided, ...PARKED].map(e => e.id).sort(), 'a guide for every /play/ page in the sitemap (and a switched-off game), and none for a game that is gone')
  for (const e of guided) {
    const g = GAME_GUIDES[e.id]
    assert.ok(Array.isArray(g) && g.length >= 3, `${e.id}: at least three sections`)
    for (const [h, ...blocks] of g) {
      assert.ok(typeof h === 'string' && h.length > 3 && !/[.]$/.test(h), `${e.id}: heading "${h}"`)
      assert.ok(!/^More\b/.test(h), `${e.id}: "${h}" would read as the related games heading`)
      assert.ok(blocks.length, `${e.id}: "${h}" has a body`)
      for (const b of blocks) {
        const ok = typeof b === 'string' ? b.length >= 15
          : Array.isArray(b) ? b.length >= 2 && b.every(x => typeof x === 'string' && x.length > 5)
          : b.steps ? b.steps.length >= 2 && b.steps.every(x => typeof x === 'string')
          : b.faq ? b.faq.length >= 1 && b.faq.every(([q, a]) => /\?$/.test(q) && a.length > 20) : false
        assert.ok(ok, `${e.id}: a block under "${h}"`)
      }
    }
    // How to play, then something to get better with.
    assert.ok(g.some(([, ...b]) => b.some(x => x.steps)) || /how|play|works/i.test(g.map(s => s[0]).join(' ')), `${e.id}: says how to play`)
    const words = proseWords(built(`play/${e.id}`))
    assert.ok(words >= 450, `${e.id}: ${words} words of prose on its page`)
  }
})

test('guides name only games that exist', () => {
  const titles = [...GAMES, ...TOOLS].map(e => e.title)
  const text = JSON.stringify(GAME_GUIDES)
  // Every "Flag Something" is a game or tool by that name.
  for (const [m] of text.matchAll(/\bFlag(?: [A-Z][A-Za-z]*)+/g))
    assert.ok(titles.some(t => m === t || m.startsWith(`${t} `)), `"${m}" is not a game`)
  // Games that were renamed or merged (RENAMED in src/ui/registry.ts) go by their new names.
  for (const old of ['Cities Abroad', 'Countries Abroad', 'Capitals Abroad', 'Atlas, When', 'Reverse Quiz'])
    assert.ok(!text.includes(old), `"${old}" is now part of another game`)
  // A game a guide sends players to by name ("try Capital Match") exists.
  for (const [, name] of text.matchAll(/\b(?:[Tt]ry|[Pp]lay|[Pp]air it with) ((?:[A-Z][\w'-]*)(?: (?:the|[A-Z][\w'-]*))*)/g)) {
    if (/^(World|Oceania|Europe|Africa|Asia|Easy|Next|US)\b/.test(name)) continue
    assert.ok(titles.some(t => name.startsWith(t)), `"${name}" is not a game`)
  }
})

test('/games/ links each game to its page, with a Play link beside it, and lists them as structured data', () => {
  const html = built('games')
  for (const e of ALL) {
    const page = LANDING[e.id] ?? `/play/${e.id}/`
    assert.ok(html.includes(`<h3><a href="${page}">`), `${e.id} → ${page}`)
    assert.ok(html.includes(`<a class="play" href="/?play=${e.id}"`), `${e.id}: Play link`)
  }
  const list = jsonLd(html).find(x => x['@type'] === 'ItemList')
  assert.equal(list.itemListElement.length, ALL.length)
  assert.ok(jsonLd(html).some(x => x['@type'] === 'BreadcrumbList'))
})

test('content pages: breadcrumbs on every hub, a share card on each country, Flag News as a list of articles', async () => {
  for (const p of ['flags', 'historical', 'identity', 'games', 'flag-maker', 'flag-identifier', 'flag-news', 'about', 'contact', 'whats-new']) {
    const html = built(p)
    assert.ok(jsonLd(html).some(x => x['@type'] === 'BreadcrumbList'), `/${p}/: BreadcrumbList`)
    assert.equal(canonicalOf(html), `${ORIGIN}/${p}/`)
    assert.ok(meta(html, 'name', 'twitter:image'), `/${p}/: twitter:image`)
  }
  const fr = built('flags/fr')
  assert.equal(meta(fr, 'property', 'og:image'), `${ORIGIN}/og/flags/fr.jpg`)
  assert.ok(jsonLd(fr).some(x => x['@type'] === 'BreadcrumbList'))
  const news = jsonLd(built('flag-news')).find(x => x['@type'] === 'ItemList')
  const { FLAG_NEWS } = await import(path.join(ROOT, 'src/data/flagNews.ts'))
  assert.equal(news.itemListElement.length, FLAG_NEWS.length)
  for (const [i, { item }] of news.itemListElement.entries()) {
    assert.equal(item['@type'], 'NewsArticle')
    assert.equal(item.headline, FLAG_NEWS[i].title)
    assert.equal(item.datePublished, FLAG_NEWS[i].date)
    assert.equal(item.url, `${ORIGIN}/flag-news/#${FLAG_NEWS[i].id}`)
    assert.ok(item.citation.length && item.citation.every(u => u.startsWith('http')), item.headline)
    if (item.image) assert.ok(item.image.startsWith('https://'), item.image)
  }
  assert.equal(meta(built('flag-news'), 'property', 'og:image'), `${ORIGIN}/og/games/flagnews.jpg`)
  assert.equal(meta(built('flag-identifier'), 'property', 'og:image'), `${ORIGIN}/og/games/flagidentifier.jpg`)
})

test('share links: the game page while PLAY_PAGES_LIVE is on, ?play= when it is off', () => {
  assert.equal(PLAY_PAGES_LIVE, true, 'globalio.app serves the /play/ pages')
  assert.match(read('src/utils/resultShare.ts'), /export const PLAY_PAGES_LIVE = true\n/)
  assert.equal(gameLink('flaggrid'), `${ORIGIN}/play/flaggrid/`)
  assert.equal(gameLink('flaggrid', false), `${ORIGIN}/?play=flaggrid`)
  assert.equal(gameLink('flaggrid', true), `${ORIGIN}/play/flaggrid/`)
  for (const e of ALL) {
    const link = gameLink(e.id, true)
    assert.equal(link, `${ORIGIN}/play/${e.id}/`)
    assert.ok(fs.existsSync(path.join(DIST, 'play', e.id, 'index.html')), `${link} is built`)
  }
  // No page for these (a switched-off game included): they keep the link the app opens.
  for (const id of ['daily', 'quickplay', 'citiesabroad', 'atlaswhen', ...PARKED.map(e => e.id)]) assert.equal(gameLink(id, true), `${ORIGIN}/?play=${id}`)
  assert.match(shareResultText({ id: 'silhouette', title: 'Silhouette', score: 3, total: 5 }), /\nhttps:\/\/globalio\.app\/play\/silhouette\/$/)
})

test('the test site rebases /play/ pages, their links and their share cards onto /Global/', () => {
  const html = built('play/flaggrid', TEST)
  assert.match(html, /<a class="cta" href="\/Global\/\?play=flaggrid">Play now<\/a>/)
  assert.match(html, /<a href="\/Global\/games\/">Games<\/a>/)
  assert.match(html, /<img class="shot art" src="\/Global\/og\/games\/flaggrid\.jpg"/)
  assert.match(html, /<h3><a href="\/Global\/play\/[a-z]+\/">/)
  assert.equal(meta(html, 'property', 'og:image'), 'https://joudrie.github.io/Global/og/games/flaggrid.jpg')
  assert.equal(meta(html, 'property', 'og:url'), 'https://joudrie.github.io/Global/play/flaggrid/')
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/)
  assert.match(html, /<title>\[Test\] Flag Grid/)
  assert.doesNotMatch(html, /(href|src)="\/(?!Global\/)/, 'every root path rebased')
  assert.doesNotMatch(html, /adsbygoogle|analytics\.js/)
  // /games/ links each game's page under the base, and the app's ?play= links too.
  const games = built('games', TEST)
  assert.ok(games.includes('<h3><a href="/Global/play/flaggrid/">Flag Grid</a></h3>'))
  assert.ok(games.includes('<a class="play" href="/Global/?play=flaggrid"'))
  assert.match(read('scripts/test-site.mjs'), /\|og\/\|play\/\|/)
})

test('every content page and the 404 end with a language line: each offered language in itself, opening the app with ?lang=', async () => {
  const { LANGUAGES } = await import(path.join(ROOT, 'src/i18n/languages.ts'))
  // A hidden language (still being translated) isn't offered: no link until it is.
  const line = dir => LANGUAGES.filter(l => !l.hidden).map(l => `<a href="${dir}?lang=${l.code}" lang="${l.code}" hreflang="${l.code}">${l.name}</a>`).join('<span aria-hidden="true"> · </span>')
  const want = `<nav class="langs" aria-label="Language">${line('/')}</nav>`
  assert.ok(want.includes('>English</a>') && want.includes('>Deutsch</a>'))
  for (const l of LANGUAGES.filter(x => x.hidden)) assert.ok(!want.includes(`?lang=${l.code}"`), `${l.code} is hidden`)
  const notFound = fs.readFileSync(path.join(DIST, '404.html'), 'utf8')
  for (const [p, html] of [...['flags', 'flags/fr', 'historical', 'games', 'play/flaggrid', 'flag-maker', 'about', 'contact', 'whats-new'].map(p => [p, built(p)]), ['404', notFound]]) {
    const footer = html.slice(html.indexOf('<footer>'), html.indexOf('</footer>'))
    assert.ok(footer.includes(want), `/${p}: the language line in the footer`)
  }
  // The test site opens its own copy of the app.
  assert.ok(built('about', TEST).includes(`<nav class="langs" aria-label="Language">${line('/Global/')}</nav>`))
})

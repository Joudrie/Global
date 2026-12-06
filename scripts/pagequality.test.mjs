// Thin pages and real dates (scripts/page-quality.mjs, used by scripts/prerender.mjs):
// pages with little writing of their own, or mostly pictures, are built and
// linked but held back from search, the sitemap and ads; every page's "Last
// updated" line and <lastmod> is the date its text last changed.
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const Q = await import(path.join(ROOT, 'scripts/page-quality.mjs'))
const { formatDate } = await import(path.join(ROOT, 'src/data/changelog.ts'))
const { SWITCHED_OFF } = await import(path.join(ROOT, 'src/ui/registry.ts'))
const ORIGIN = 'https://globalio.app'

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globalio-quality-'))
const DIST = path.join(TMP, 'dist')
fs.mkdirSync(DIST)
const log = execFileSync(process.execPath, ['--experimental-strip-types', '--import', './scripts/ts-resolve.mjs', 'scripts/prerender.mjs'],
  { cwd: ROOT, env: { ...process.env, PRERENDER_DIST: DIST }, encoding: 'utf8' })
after(() => fs.rmSync(TMP, { recursive: true, force: true }))

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name === 'index.html' ? [path.join(d, e.name)] : [])
const PAGES = new Map(walk(DIST).map(f => [`/${path.relative(DIST, path.dirname(f))}/`, fs.readFileSync(f, 'utf8')]))
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8')
const inSitemap = p => sitemap.includes(`<loc>${ORIGIN}${p}</loc>`)
const held = html => html.includes('<meta name="robots" content="noindex, follow" />')
const adScript = html => html.includes('adsbygoogle.js')

test('prose words: text outside links, breadcrumbs, grey print, card grids and related games', () => {
  const body = `<div class="crumbs"><a href="/">Home</a> › Somewhere far away</div>
<div class="eyebrow">Europe</div><h1>Flag of Testland</h1>
<p>One two three <a href="/x/">not these words</a> four.</p>
<p class="muted small">Population and area are rounded.</p>
<ul class="facts"><li><b>Capital</b>Testville</li></ul>
<div class="grid"><div class="card"><img src="/a.svg" alt="" /> Bavaria</div></div>
<p class="open-app"><a class="cta" href="/">Play now</a><span class="muted small">Free in your browser, with no sign-up.</span></p>
<div class="games related"><div class="game"><p>A tagline for another game.</p></div></div>
<p>Five &amp; six<br>seven</p>`
  // "Flag of Testland" (3), "One two three four" (4), "Five six seven" (3; "&" is no word).
  assert.equal(Q.proseWords(body), 10)
  assert.equal(Q.proseWords(`<html><body><header>Nav words</header><main>${body}</main><footer>Footer words</footer></body></html>`), 10)
  assert.equal(Q.imageCount(body), 1)
})

test('a page is held back under the word floor, or as a gallery of pictures with few words each', () => {
  const words = n => `<p>${Array.from({ length: n }, (_, i) => `w${i}`).join(' ')}</p>`
  const imgs = n => '<img src="/f.svg" alt="" />'.repeat(n)
  assert.deepEqual(Q.assess(words(Q.MIN_WORDS - 1)), { words: Q.MIN_WORDS - 1, images: 0, longest: Q.MIN_WORDS - 1, thin: true, gallery: false, index: false })
  assert.equal(Q.assess(words(Q.MIN_WORDS)).index, true)
  assert.equal(Q.assess(words(900) + imgs(400)).gallery, true, '900 words for 400 flags is a gallery')
  assert.equal(Q.assess(words(900) + imgs(100)).index, true)
  assert.equal(Q.assess(words(500) + imgs(Q.GALLERY_MIN_IMAGES - 1)).index, true, 'a few pictures never make a gallery')
  // Plenty of words, but every one of them in a short caption: a gallery.
  const captions = n => Array.from({ length: n }, () => words(Q.MIN_PARAGRAPH - 1)).join('')
  assert.equal(Q.assess(captions(30) + imgs(30)).gallery, true, 'thirty one-line captions are a gallery')
  assert.equal(Q.assess(captions(30) + words(Q.MIN_PARAGRAPH) + imgs(30)).index, true, 'one real paragraph lifts it')
  assert.equal(Q.prose('<p>one two <b>three</b></p><p>four<p>five six seven eight</p>').longest, 4, 'longest paragraph, unclosed <p> included')
})

test('held-back pages: noindex but follow, no ad script, not in the sitemap; indexed pages are all in it', () => {
  let indexed = 0
  for (const [p, html] of PAGES) {
    const q = Q.assess(html)
    if (held(html)) {
      assert.ok(!adScript(html), `${p}: no ad script`)
      assert.ok(!inSitemap(p), `${p}: not in the sitemap`)
      assert.ok(!q.index, `${p}: held back only when thin (${q.words} words, ${q.images} images)`)
    } else {
      assert.doesNotMatch(html, /name="robots"/, p)
      indexed++
      // The contact page is a trust page: indexed however short, with no ads.
      if (p !== '/contact/') assert.ok(q.index, `${p}: ${q.words} words, ${q.images} images, yet indexed`)
    }
  }
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice(ORIGIN.length))
  for (const loc of locs) {
    if (loc === '/' || loc.endsWith('.html')) continue
    assert.ok(PAGES.has(loc) && !held(PAGES.get(loc)), `${loc} in the sitemap is indexable`)
  }
  assert.ok(indexed > 200, `${indexed} pages indexed`)
  assert.match(log, /held back \(noindex, no ads, not in the sitemap\)/, 'the build says which pages were held back')
})

test('what is held back today: short /play/ pages, galleries, link hubs; never a country page', () => {
  for (const [p, html] of PAGES) if (/^\/flags\/[a-z]{2}\/$/.test(p)) assert.ok(!held(html), `${p} is indexed`)
  for (const p of ['/flag-identifier/', '/codex/city-flags/europe/', '/codex/city-flags/asia/', '/codex/city-flags/africa/',
    '/codex/peoples/', '/codex/peoples/peoples-of-europe/', '/codex/peoples/peoples-of-eurasia/', '/codex/peoples/peoples-of-africa/',
    '/codex/peoples/peoples-of-the-middle-east/', '/codex/peoples/indigenous-peoples-of-the-americas/', '/codex/organisations/',
    '/codex/vanished-states/asia/', '/identity/maritime-and-signal/', '/identity/pan-national-and-ethnic/'])
    assert.ok(held(PAGES.get(p)), `${p}: a gallery or thin`)
  // Flag Studio's landing page is a top search page: it carries a real guide.
  assert.ok(!held(PAGES.get('/flag-maker/')) && Q.proseWords(PAGES.get('/flag-maker/')) >= 450, '/flag-maker/: indexed, 450+ words')
  // Every game guide and country page clears the floor with room to spare.
  const guides = [...PAGES].filter(([p]) => /^\/play\//.test(p) && !['/play/flagstudio/', '/play/flagnews/', '/play/flagidentifier/'].includes(p))
  assert.ok(guides.length + SWITCHED_OFF.length >= 60, `${guides.length} game guides`) // a switched-off game has none (src/features.ts)
  for (const [p, html] of [...guides, ...[...PAGES].filter(([p]) => /^\/flags\/[a-z]{2}\/$/.test(p))])
    assert.ok(Q.assess(html).index && Q.proseWords(html) >= Q.MIN_WORDS + 25, `${p}: ${Q.proseWords(html)} words`)
  for (const [p, html] of PAGES)
    if (p.startsWith('/play/') && Q.proseWords(html) < Q.MIN_WORDS) assert.ok(held(html), `${p} is thin`)
  assert.ok(!held(PAGES.get('/contact/')) && !adScript(PAGES.get('/contact/')), '/contact/: indexed, no ads')
  assert.ok(!held(PAGES.get('/about/')))
})

test('pages that show hate symbols (Rhodesia, apartheid South Africa, the Khmer Rouge, the Rising Sun war flags) carry no ad script', () => {
  for (const p of ['/flags/za/', '/flags/zw/', '/flags/kh/', '/flags/jp/', '/historical/africa-and-middle-east/', '/historical/asia-and-oceania/'])
    assert.ok(!adScript(PAGES.get(p)), `${p}: no ads`)
  assert.ok(adScript(PAGES.get('/flags/fr/')), 'other pages keep theirs')
})

test('every page dates from its last change: footer and sitemap from scripts/page-dates.json, which is up to date', () => {
  const dates = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/page-dates.json'), 'utf8'))
  const stale = []
  for (const [p, html] of PAGES) {
    const known = dates[p]
    if (!known || known.hash !== Q.textHash(html)) { stale.push(p); continue }
    assert.ok(html.includes(`Last updated ${formatDate(known.date)}.`), `${p}: footer date`)
    if (inSitemap(p)) assert.ok(sitemap.includes(`<loc>${ORIGIN}${p}</loc>\n    <lastmod>${known.date}</lastmod>`), `${p}: <lastmod>`)
  }
  assert.deepEqual(stale, [], 'scripts/page-dates.json is out of date for these pages: run `npm run build` and commit it')
  const gone = Object.keys(dates).filter(p => p.endsWith('/') && !PAGES.has(p))
  assert.deepEqual(gone, [], 'pages that no longer exist (npm run build drops them)')
  // Not one build date stamped on every page.
  assert.ok(new Set([...PAGES.keys()].map(p => dates[p].date)).size > 1)
  assert.equal(Q.formatDates(dates), fs.readFileSync(path.join(ROOT, 'scripts/page-dates.json'), 'utf8'), 'one page per line, sorted')
})

test('a changed page takes the new date; an unchanged one keeps its own', () => {
  const dates = { '/a/': { hash: 'aaa', date: '2026-10-01' } }
  assert.equal(Q.pageDate(dates, '/a/', 'aaa', '2026-12-05', true), '2026-10-01')
  assert.equal(Q.pageDate(dates, '/a/', 'bbb', '2026-12-05', false), '2026-12-05')
  assert.equal(dates['/a/'].date, '2026-10-01', 'not recorded in CI')
  assert.equal(Q.pageDate(dates, '/a/', 'bbb', '2026-12-05', true), '2026-12-05')
  assert.deepEqual(dates['/a/'], { hash: 'bbb', date: '2026-12-05' })
  assert.equal(Q.textHash('<main><p>Hello  world</p></main>'), Q.textHash('<main>\n<div>Hello</div> <b>world</b></main>'), 'markup alone is no change')
  assert.equal(Q.bostonToday(new Date('2026-12-06T03:00:00Z')), '2026-12-05', 'Boston time')
})

test('trust pages say what is true: play needs no account, an optional one syncs progress; footer links /whats-new/', () => {
  const about = PAGES.get('/about/'), contact = PAGES.get('/contact/')
  for (const [p, html] of [['/about/', about], ['/contact/', contact]]) {
    assert.doesNotMatch(html, /has no accounts|no account or sign-up, and your progress is saved only/i, p)
    assert.match(html, /optional free account|make a free account/i, p)
    assert.match(html, /href="\/privacy\.html"/, p)
  }
  assert.doesNotMatch(about, /<section lang=/, 'no translation notes in four languages on /about/')
  assert.match(about, /<h2>Languages<\/h2>/)
  for (const [p, html] of PAGES) {
    const footer = html.slice(html.indexOf('<footer>'))
    assert.ok(footer.includes('<a href="/whats-new/">What\'s new</a>') && !footer.includes('?play=patchnotes'), `${p}: footer What's new`)
  }
})

test('no page hotlinks a Wikimedia image; credited images name author and licence', () => {
  for (const [p, html] of PAGES) assert.doesNotMatch(html, /<img[^>]+src="https:\/\/(commons|upload)\.wikimedia\.org/, p)
  assert.match(PAGES.get('/flags/iq/'), /Image credits: Flag of Nineveh Governorate by GaelVector, <a href="https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/"/)
  assert.match(PAGES.get('/identity/civic-and-ideological/'), /Peace flag by Fibonacci, <a href="https:\/\/creativecommons\.org\/licenses\/by-sa\/3\.0\/"/)
})

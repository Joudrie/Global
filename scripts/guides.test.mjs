// The flag guides (/guides/ and /guides/<slug>/, from scripts/flag-guides.mjs):
// each is a real long read that says each thing once, links only to pages and
// files that exist, and carries a byline, dates and Article structured data.
// Built into a temporary folder and read back.
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { sentences, repeats, BROCHURE } from './prose-check.mjs'
import { assess, proseWords } from './page-quality.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { GUIDES, GUIDE_AUTHOR, GUIDE_MIN_WORDS } = await import(path.join(ROOT, 'scripts/flag-guides.mjs'))
const { REGISTRY } = await import(path.join(ROOT, 'src/ui/registry.ts'))
const ORIGIN = 'https://globalio.app'

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globalio-guides-'))
after(() => fs.rmSync(TMP, { recursive: true, force: true }))
execFileSync(process.execPath, ['--experimental-strip-types', '--import', './scripts/ts-resolve.mjs', 'scripts/prerender.mjs'],
  { cwd: ROOT, env: { ...process.env, PRERENDER_DIST: TMP }, stdio: 'pipe' })

const built = p => fs.readFileSync(path.join(TMP, p, 'index.html'), 'utf8')
const sitemap = fs.readFileSync(path.join(TMP, 'sitemap.xml'), 'utf8')
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => [JSON.parse(m[1])].flat())
const mainOf = html => html.slice(html.indexOf('<main>'), html.indexOf('</main>'))
const PAGES = [['/guides/', built('guides')], ...GUIDES.map(g => [`/guides/${g.slug}/`, built(`guides/${g.slug}`)])]

test('six guides, each with its own address, title, description and summary', () => {
  assert.equal(GUIDES.length, 6)
  assert.equal(new Set(GUIDES.map(g => g.slug)).size, GUIDES.length)
  for (const g of GUIDES) {
    assert.match(g.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, g.slug)
    assert.ok(g.title && g.crumb && g.summary, g.slug)
    assert.ok(g.description.length >= 80 && g.description.length <= 158, `${g.slug}: description is ${g.description.length} characters`)
    assert.match(g.published, /^\d{4}-\d{2}-\d{2}$/)
    for (const s of [g.title, g.description, g.summary]) assert.doesNotMatch(s, BROCHURE, g.slug)
  }
})

test(`each guide has at least ${GUIDE_MIN_WORDS} words of its own prose and is indexed, in the sitemap and carries the ad script`, () => {
  for (const g of GUIDES) {
    const html = built(`guides/${g.slug}`)
    const body = html.slice(html.indexOf('<div class="prose">'), html.indexOf('<h2>More flag guides</h2>'))
    const words = proseWords(body)
    assert.ok(words >= GUIDE_MIN_WORDS, `${g.slug}: ${words} prose words`)
    assert.ok(assess(html).index, `${g.slug}: indexed`)
    assert.doesNotMatch(html, /<meta name="robots"/, g.slug)
    assert.ok(sitemap.includes(`<loc>${ORIGIN}/guides/${g.slug}/</loc>`), `${g.slug}: in the sitemap`)
    assert.ok(html.includes('adsbygoogle.js?client=ca-pub-2216954143093824'), `${g.slug}: AdSense script`)
  }
})

test('each guide says each thing once, with no travel-brochure filler', () => {
  for (const [p, html] of PAGES) {
    const list = sentences(html)
    const pairs = repeats(list)
    assert.deepEqual(pairs.map(x => `${x.why}: «${x.a}» ~ «${x.b}»`), [], `${p} restates itself`)
    assert.deepEqual(list.filter(x => BROCHURE.test(x.s)).map(x => x.s), [], `${p}: brochure words`)
  }
})

test('every link and picture on the guides points at a page or file that exists', () => {
  const games = new Set(REGISTRY.map(e => e.id))
  const missing = []
  for (const [p, html] of PAGES) {
    for (const [, href] of mainOf(html).matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(href)) continue
      const [pathPart, hash] = href.split('#')
      const [route, query] = pathPart.split('?')
      // A jump link to a section of the same page.
      if (route === '') { if (!html.includes(`id="${hash}"`)) missing.push(`${p}: ${href} (no #${hash})`); continue }
      if (route === '/') {
        const id = query?.match(/^play=([a-z]+)$/)?.[1]
        if (query && !(id && games.has(id))) missing.push(`${p}: ${href}`)
        continue
      }
      const file = route.endsWith('/') ? path.join(TMP, route, 'index.html') : path.join(ROOT, 'public', route)
      if (!fs.existsSync(file)) { missing.push(`${p}: ${href}`); continue }
      if (hash && !fs.readFileSync(file, 'utf8').includes(`id="${hash}"`)) missing.push(`${p}: ${href} (no #${hash})`)
    }
    for (const [, src] of mainOf(html).matchAll(/<img [^>]*src="([^"]+)"/g))
      if (!fs.existsSync(path.join(ROOT, 'public', src))) missing.push(`${p}: image ${src}`)
    for (const img of mainOf(html).match(/<img [^>]*>/g) ?? [])
      assert.match(img, /alt="[^"]{6,}"/, `${p}: alt text on ${img}`)
  }
  assert.deepEqual(missing, [])
})

test('each guide: byline and dates, canonical, article share tags, breadcrumbs and Article structured data', () => {
  for (const g of GUIDES) {
    const html = built(`guides/${g.slug}`)
    const url = `${ORIGIN}/guides/${g.slug}/`
    assert.ok(html.includes(`<link rel="canonical" href="${url}" />`), g.slug)
    assert.ok(html.includes('<meta property="og:type" content="article" />'), g.slug)
    assert.ok(html.includes(`<meta property="article:published_time" content="${g.published}" />`), g.slug)
    assert.match(html, new RegExp(`<p class="byline np">By <a href="/about/">${GUIDE_AUTHOR}</a> · <time datetime="${g.published}">`), g.slug)
    assert.ok(html.includes(`<a href="/guides/">Flag guides</a> › ${g.crumb}</div>`), `${g.slug}: crumbs`)
    const ld = jsonLd(html)
    const trail = ld.find(x => x['@type'] === 'BreadcrumbList')
    assert.deepEqual(trail.itemListElement.map(x => x.item), [`${ORIGIN}/`, `${ORIGIN}/guides/`, url])
    const article = ld.find(x => x['@type'] === 'Article')
    assert.equal(article.headline, g.title)
    assert.equal(article.author.name, GUIDE_AUTHOR)
    assert.equal(article.datePublished, g.published)
    assert.match(article.dateModified, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(article.dateModified >= g.published)
    assert.equal(article.mainEntityOfPage, url)
    assert.doesNotMatch(html, /DATE_MODIFIED_SLOT|<!--updated-->/)
  }
})

test('the hub lists every guide, and the site links to it: nav, footer and the countries each guide covers', () => {
  const hub = built('guides')
  for (const g of GUIDES) assert.ok(hub.includes(`<h2><a href="/guides/${g.slug}/">`), g.slug)
  assert.ok(jsonLd(hub).some(x => x['@type'] === 'BreadcrumbList'))
  const about = built('about')
  assert.ok(about.includes('<nav aria-label="Site">') && /<nav aria-label="Site">[^]*?<a href="\/guides\/">Flag guides<\/a>/.test(about), 'nav')
  assert.match(about.slice(about.indexOf('<footer>')), /<a href="\/guides\/">Flag guides<\/a>/, 'footer')
  for (const g of GUIDES) for (const code of g.related)
    assert.ok(built(`flags/${code.toLowerCase()}`).includes(`<a href="/guides/${g.slug}/">`), `/flags/${code.toLowerCase()}/ links ${g.slug}`)
  // The app's archive links on Today, and the test site's rebasing.
  assert.match(fs.readFileSync(path.join(ROOT, 'src/components/MainTabs.tsx'), 'utf8'), /\["\/guides\/", msg\("Flag guides"\)\]/)
  assert.match(fs.readFileSync(path.join(ROOT, 'scripts/test-site.mjs'), 'utf8'), /\|guides\|/)
})

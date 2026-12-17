// Static content-page generator — run AFTER `vite build` (see package.json).
//
// Globalio is a client-rendered SPA: every flag history, note and description
// only appears once JavaScript runs and the player taps into the Codex. Search
// engines and the AdSense reviewer mostly read the plain HTML, so without this
// script they see almost none of the site's writing ("low value content").
//
// This emits real, crawlable HTML into dist/ from the same data the app uses:
//   /flags/            every country, by region
//   /flags/<code>/     one page per country: overview, current flag, full flag
//                      history, related historical states, territories and
//                      regional flags
//   /historical/…      vanished states and empires, one page per region
//   /identity/…        pride, ethnic, indigenous, separatist, micronation and
//                      civic flags, one page per category
//   /games/            every game and how it plays
//   /play/<id>/        one page per game and tool: what it is, how to play,
//                      a Play now link into the app, related games and a
//                      share card of its own (public/og/games)
//   /flag-identifier/  the Flag Identifier tool, with flags listed by design
//   /flag-news/        Flag News: every recent flag change, with its sources
//   /guides/…          Flag guides: hand-written articles (scripts/flag-guides.mjs)
//   /about/, /contact/, 404.html, sitemap.xml
//
// Data is imported straight from the TypeScript sources via Node's native type
// stripping (Node >= 22) plus scripts/ts-resolve.mjs, so the pages can never
// drift from the in-app data.

import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { assess, textHash, pageDate, formatDates, bostonToday, MIN_WORDS, MIN_WORDS_PER_IMAGE, MIN_PARAGRAPH, GALLERY_MIN_IMAGES } from './page-quality.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// PRERENDER_DIST writes the pages somewhere else (scripts/seo.test.mjs builds
// them into a temporary folder).
const DIST = process.env.PRERENDER_DIST ? path.resolve(process.env.PRERENDER_DIST) : path.join(ROOT, 'dist')
const ORIGIN = 'https://globalio.app'
const CONTACT_EMAIL = 'sjoudrie@gmail.com'
const data = f => import(path.join(ROOT, 'src/data', f))

const { FLAGS: GAME_FLAGS, REGIONS } = await data('flags.ts')
// The game's short labels spelled out for reading (UAE -> United Arab Emirates).
const LONG_NAME = { AE: 'United Arab Emirates' }
const FLAGS = GAME_FLAGS.map(f => LONG_NAME[f.code] ? { ...f, name: LONG_NAME[f.code] } : f)
const { CAPITALS } = await data('capitals.ts')
const { CODEX, fp } = await data('codex.ts')
const { HISTORICAL_FLAGS } = await data('historicalFlags.ts')
const { IDENTITY_FLAGS, IDENTITY_CATEGORIES } = await data('identityFlags.ts')
const { TERRITORIES } = await data('territories.ts')
const { UK_NATIONS } = await data('ukNations.ts')
const { CHALLENGE_CONTINENTS } = await data('challenges.ts')
const { CHANGELOG, LAST_UPDATED, formatDate } = await data('changelog.ts')
const { GAMES, GAME_COUNT, TOOLS, REGISTRY } = await import(path.join(ROOT, 'src/ui/registry.ts'))
// Every language the app offers, for the footer's language line: each opens
// the app in that language (?lang=, read by initI18n in src/i18n/index.ts).
// A hidden language (still being translated: languages.ts → hidden) is left
// out here and on the About page until it's offered.
const { LANGUAGES } = await import(path.join(ROOT, 'src/i18n/languages.ts'))
const OFFERED = LANGUAGES.filter(l => !l.hidden)
function languageLine() {
  return OFFERED.map(l => `<a href="/?lang=${l.code}" lang="${l.code}" hreflang="${l.code}">${esc(l.name)}</a>`).join('<span aria-hidden="true"> · </span>')
}
// Tools with their own landing page link there from /games/.
const TOOL_PAGE = { flagidentifier: '/flag-identifier/', flagnews: '/flag-news/' }
// Each game's tagline, how to play and genre for its /play/<id>/ page.
const { GAME_PAGES } = await import(path.join(ROOT, 'scripts/game-pages.mjs'))
// Each game's full guide (rules, scoring, tips, what it covers) under How to play.
const { GAME_GUIDES } = await import(path.join(ROOT, 'scripts/game-guides.mjs'))
const { FLAG_MEANINGS } = await data('flagMeanings.ts')
// The flag guides: long-form articles, one module each in scripts/guides/.
const { GUIDES, GUIDE_AUTHOR } = await import(path.join(ROOT, 'scripts/flag-guides.mjs'))
const NEWS = await data('flagNews.ts')
const { FLAG_DETAILS } = await data('flagDetails.ts')
// The longer write-up on each country page: a flag lead, more on the meaning,
// the flag's story, design details and how to recognise it (English only).
const { FLAG_PAGES } = await data('flagPages.ts')
const { neighborsOf, EXTRA_BORDERS } = await data('borders.ts')
const { STATS } = await data('countryStats.ts')
const { FLAG_ATTRIBS } = await data('flagAttribs.ts')
const { FACTS } = await data('countryFacts.ts')
const { EMBLEMS } = await data('emblems.ts')
const { SYMBOLS } = await import(path.join(ROOT, 'src/utils/flagStudio.ts'))
const { IDENTIFY_FLAGS: IDENTIFY_ALL } = await data('flagIdentify.ts')
// The identifier page lists country flags by design (each links to its country page).
const IDENTIFY_FLAGS = IDENTIFY_ALL.filter(e => e.category === 'country')
const ID = await import(path.join(ROOT, 'src/utils/flagIdentify.ts'))
const EMBLEM_COUNT = EMBLEMS.length
const SYMBOL_COUNT = SYMBOLS.length

const CAPITAL = new Map(CAPITALS.map(c => [c.code, c.capital]))
const missingMeaning = FLAGS.filter(f => !FLAG_MEANINGS[f.code]).map(f => f.code)
if (missingMeaning.length) {
  console.error(`[prerender] no flag meaning in src/data/flagMeanings.ts for: ${missingMeaning.join(', ')}`)
  process.exit(1)
}
const missingPage = [...GAMES, ...TOOLS].filter(e => !GAME_PAGES[e.id]).map(e => e.id)
if (missingPage.length) {
  console.error(`[prerender] no entry in scripts/game-pages.mjs for: ${missingPage.join(', ')}`)
  process.exit(1)
}
const BY_CODE = new Map(FLAGS.map(f => [f.code, f]))
const SUBREGIONS = new Map()
for (const cont of CHALLENGE_CONTINENTS)
  for (const c of cont.countries) SUBREGIONS.set(c.code, c.subRegions)

// ── helpers ──────────────────────────────────────────────────────────────────
const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
const slug = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const years = (from, to) => to == null ? `${from}–present` : from === to ? `${from}` : `${from}–${to}`
const img = (src, alt, cls = 'thumb') => src
  ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" />`
  : `<span class="${cls} noflag">No flag</span>`
// Rounded figures from src/data/countryStats.ts (millions of people, thousand km²).
const people = m => m >= 1000 ? `about ${(m / 1000).toFixed(1)} billion` : m >= 10 ? `about ${Math.round(m)} million`
  : m >= 1 ? `about ${String(Math.round(m * 10) / 10)} million`
  : `about ${Number((m * 1e6).toPrecision(2)).toLocaleString('en')}`
const km2 = a => {
  const k = a * 1000
  // Vatican City is 0.44 km²: keep two decimals below 1 km² instead of "about 0".
  const r = k >= 100000 ? Math.round(k / 1000) * 1000 : k >= 1000 ? Math.round(k / 100) * 100 : k >= 10 ? Math.round(k) : Number(k.toPrecision(2))
  return `about ${r.toLocaleString('en')} km²`
}
// Country names in a sentence: "the United States", "the Netherlands' flag".
const THE = new Set(['AE', 'BS', 'CD', 'CF', 'CG', 'CZ', 'DO', 'GB', 'GM', 'KM', 'MH', 'MV', 'NL', 'PH', 'SB', 'SC', 'US'])
const the = f => THE.has(f.code) ? `the ${f.name}` : f.name
const The = f => THE.has(f.code) ? `The ${f.name}` : f.name
const poss = s => s.endsWith('s') ? `${s}'` : `${s}'s`
// A meta description of at most `max` characters, cut at a sentence or word.
const clip = (s, max = 158) => {
  s = s.replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  const stop = cut.lastIndexOf('. ')
  if (stop >= max * 0.6) return cut.slice(0, stop + 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:–-]+$/, '')}…`
}
// BreadcrumbList structured data matching the visible crumbs: [[name, path], …].
// Who makes Globalio, for structured data: Sean, its founder and the author of
// its pages (his story and photo are on /about/), and the site's publisher.
const SEAN = { '@type': 'Person', '@id': `${ORIGIN}/about/#sean`, name: GUIDE_AUTHOR, url: `${ORIGIN}/about/`, image: `${ORIGIN}/about/sean.jpg` }
const PUBLISHER = { '@type': 'Organization', name: 'Globalio', url: `${ORIGIN}/`, logo: { '@type': 'ImageObject', url: `${ORIGIN}/logo.png` }, founder: SEAN }
const crumbs = trail => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}${p}` })),
})
// Each country page shares its own card (public/og/flags, from scripts/og/flagCards.mjs).
const flagCard = code => fs.existsSync(path.join(ROOT, 'public/og/flags', `${code.toLowerCase()}.jpg`))
  ? `${ORIGIN}/og/flags/${code.toLowerCase()}.jpg` : undefined
// Each game and tool shares its own card (public/og/games, from scripts/og/games.mjs).
const gameCard = id => fs.existsSync(path.join(ROOT, 'public/og/games', `${id}.jpg`))
  ? `${ORIGIN}/og/games/${id}.jpg` : undefined
// Games and tools that already have a fuller landing page of their own. Their
// /play/ page still exists (a shared link can open it), but it names that page
// as the canonical one and stays out of the sitemap, so the two don't compete.
const LANDING = { ...TOOL_PAGE, flagstudio: '/flag-maker/' }
// Where the site links a game or tool: its landing page, or its /play/ page.
const pageOf = id => LANDING[id] ?? `/play/${id}/`
const list = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`
const words = html => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
// A long run of links (a hub's index of entries) as a bulleted list: one
// column on phones, two from 640px and three from 960px (.index in page()).
const linkList = links => `<ul class="index">${links.map(a => `<li>${a}</li>`).join('')}</ul>`

const NAV = [
  ['/flags/', 'Country flags'],
  ['/historical/', 'Historical flags'],
  ['/identity/', 'Identity flags'],
  ['/codex/', 'Codex'],
  ['/games/', 'Games'],
  ['/flag-maker/', 'Flag maker'],
  ['/flag-identifier/', 'Flag identifier'],
  ['/flag-news/', 'Flag news'],
  ['/guides/', 'Flag guides'],
  ['/about/', 'About'],
]
// The header's one row of links, short labels, most-used first: on a phone it
// scrolls sideways and More lists every destination (NAV) in full; from 960px
// the whole row fits and More is hidden. The footer links them all too.
const NAV_ROW = [
  ['/flags/', 'Flags'],
  ['/games/', 'Games'],
  ['/guides/', 'Guides'],
  ['/codex/', 'Codex'],
  ['/historical/', 'Historical'],
  ['/identity/', 'Identity'],
  ['/flag-maker/', 'Flag maker'],
  ['/flag-identifier/', 'Identifier'],
  ['/flag-news/', 'News'],
  ['/about/', 'About'],
]
// The header link for the section a page belongs to (marked aria-current).
const sectionOf = canonical => {
  const p = canonical ? new URL(canonical).pathname : ''
  if (p.startsWith('/play/')) return '/games/'
  return NAV_ROW.map(([href]) => href).find(href => p.startsWith(href)) ?? null
}
// A jump list of a long page's sections, as chips: [[id, label], …]. Class
// "toc" keeps it out of the page's text hash (page-quality.mjs → textHash):
// it only repeats the page's own headings.
const jumpList = (items, label = 'On this page') => `<nav class="toc" aria-label="${esc(label)}"><span class="toc-label">${esc(label)}</span>${items.map(([id, text]) => `<a href="#${id}">${esc(text)}</a>`).join('')}</nav>`

// Flags that are hate symbols today, or the flags of regimes built on racial
// rule or genocide. Pages that show them stay educational and indexed, but
// carry no ads: AdSense restricts ads next to hateful imagery.
const NO_AD_FLAGS = [
  'Flag_of_the_German_Reich_(1935–1945).svg',
  'Flag_of_the_Confederate_States_(1863–1865).svg',
  'Flag_of_the_Confederate_States_(1865).svg',
  'Battle_flag_of_the_Confederate_States_of_America_(1-1).svg',
  'Flag_of_Croatia_(1941–1945).svg',            // Ustaše
  'War_flag_of_the_Italian_Social_Republic.svg',
  // Rhodesia's two flags under white-minority rule, both flown by white
  // supremacists today (not Zimbabwe Rhodesia's of 1979, nor the Federation's).
  'Flag_of_Rhodesia_(1964–1968).svg',
  'Flag of Rhodesia (1964–1968).svg',
  'Flag_of_Rhodesia_(1968–1979).svg',
  'Flag of Rhodesia (1968–1979).svg',
  // South Africa's flag under apartheid (1928–1994), likewise.
  'Flag_of_South_Africa_(1928–1994).svg',
  'Flag of South Africa (1928-1994).svg',
  // The Khmer Rouge's Democratic Kampuchea (1975–79).
  'Flag_of_Democratic_Kampuchea.svg',
  // Imperial Japan's Rising Sun war flag and naval ensign (to 1945), seen as
  // symbols of its wartime aggression in Korea and China.
  'War_flag_of_the_Imperial_Japanese_Army.svg',
  'Naval_ensign_of_Japan_(1889–1945).svg',
].map(fp)
const showsHateSymbol = html => NO_AD_FLAGS.some(u => html.includes(u))

// Wikimedia images whose licence asks for a credit: any page that shows one
// ends with an "Image credits" line naming the author and licence.
const CREDITS = [
  ['Flag_of_Nineveh_Governorate.svg', 'Flag of Nineveh Governorate', 'GaelVector', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['PACE-flag.svg', 'Peace flag', 'Fibonacci', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  // Russian Civil War states (historicalFlags.ts)
  ['Iskolata_karogs.svg', 'Flag of the Iskolat', 'Jānis Āboliņš and Explorer09', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  ['ХолоднийЯр_прапор.svg', 'Flag of the Kholodny Yar Republic', 'GlibThomas', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ["Flag_of_Ukrainian_People's_Republic_of_the_Soviets.svg", "Flag of the Ukrainian People's Republic of Soviets", 'Gauravjuvekar', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['Flag_of_Bashkortostan_(1918).svg', 'Flag of Bashkurdistan', 'GTRus', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Flag_of_the_White_Sea_Karelia.svg', 'Flag of the Republic of Uhtua', 'Malarz pl', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['Baku_Commune.svg', 'Flag of the Baku Commune', 'Dungeeva', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  // Caliphates, sultanates and dynasties (historicalFlags.ts)
  ['Banner_of_Timur_Khan.svg', 'Banner of Timur', 'HetmanTheResearcher', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['Catalan_Atlas,_Flag_of_Cathay.svg', 'Flag of Cathay in the Catalan Atlas', 'पाटलिपुत्र', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Flag_of_Yettishar_(1865-1873).svg', 'Flag of Yettishar', 'Dekodrak', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Derafsh_kaviani.svg', 'Derafsh Kaviani', 'Azarmidoxt and ReneeWrites', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
].map(([file, name, author, licence, url]) => ({ src: fp(file), file, name, author, licence, url }))
function creditLine(body) {
  const used = CREDITS.filter(c => body.includes(`src="${c.src}"`))
  if (!used.length) return ''
  return `<p class="small muted credit">Image credits: ${used.map(c => `${esc(c.name)} by ${esc(c.author)}, <a href="${c.url}" rel="license nofollow">${esc(c.licence)}</a>, via <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}" rel="nofollow">Wikimedia Commons</a>`).join('; ')}.</p>`
}

// Shared <head> + chrome so every generated page is self-contained and styled
// in the app's "Modern Cartographer" look (parchment, ink-teal, terracotta).
// `ads: false` for utility pages (contact, 404) where an ad would sit on a page
// with little content of its own; hate-symbol pages never get the script.
// Thin pages and galleries (scripts/page-quality.mjs) are held back: noindex,
// follow, no ad script and no sitemap entry, unless `index: 'always'` (the
// contact page: a trust page people and reviewers look for, with no ads).
// The footer's date is filled in at the end (dated(), under "page dates"),
// once the page's address and text are known.
const DATE_SLOT = '<!--last-updated-->'
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap'
function page({ title, description, canonical, body, noindex = false, ads = true, index = 'auto', ogImage, jsonLd = null, article = null }) {
  // Every share image on the site is 1200×630 (og-globalio.jpg and the cards
  // in public/og and public/flag-maker), so the size tags below hold for all.
  ogImage ??= `${ORIGIN}/og-globalio.jpg`
  body += creditLine(body)
  if (index !== 'always' && !assess(body).index) noindex = true
  const adScript = ads && !noindex && !showsHateSymbol(body)
  const section = sectionOf(canonical)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="author" content="${esc(GUIDE_AUTHOR)}" />
${canonical ? `<link rel="canonical" href="${canonical}" />` : ''}
${noindex ? '<meta name="robots" content="noindex, follow" />' : ''}
<meta name="theme-color" content="#FBF4E4" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/manifest.webmanifest" />
<meta property="og:type" content="${article ? 'article' : 'website'}" />
${article ? `<meta property="article:published_time" content="${article.published}" />\n<meta property="article:author" content="${esc(article.author)}" />` : ''}
<meta property="og:site_name" content="Globalio" />
${canonical ? `<meta property="og:url" content="${canonical}" />` : ''}
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${ogImage}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${ogImage}" />
<script src="/analytics.js"></script>
${adScript ? '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2216954143093824" crossorigin="anonymous"></script>' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="preload" as="style" href="${FONTS}" onload="this.onload=null;this.rel='stylesheet'" />
<noscript><link rel="stylesheet" href="${FONTS}" /></noscript>
<style>
  :root{--ink:#1F3A3C;--muted:#5F726D;--accent:#A85440;--accent-hover:#C2735A;--gold:#8F6320;--line:#DDCEAF;--line-strong:#C8B58C;
        --paper:#FBF4E4;--card:#FFFCF4;--tint:#F6EDD8;--r-sm:6px;--r:10px;--r-pill:999px;
        --lift:0 1px 2px rgba(31,58,60,0.05),0 8px 20px -14px rgba(31,58,60,0.3);
        --serif:'Playfair Display',Georgia,serif;--sans:Inter,system-ui,-apple-system,sans-serif}
  *{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
  body{margin:0;font-family:var(--sans);font-size:15px;line-height:1.6;color:var(--ink);
       background-color:var(--paper);
       background-image:radial-gradient(circle at 1px 1px,rgba(31,58,60,0.05) 1px,transparent 0);
       background-size:24px 24px;min-height:100vh}
  img{max-width:100%}
  a{color:var(--accent);text-underline-offset:2px}
  a:hover{color:var(--accent-hover)}
  .wrap{max-width:880px;margin:0 auto;padding:0 16px 48px}
  /* header: wordmark, one row of section links (scrolls sideways on phones), and More */
  .top{position:relative;display:flex;align-items:center;gap:12px;min-height:56px;border-bottom:1px solid var(--line);margin-bottom:20px}
  .brand{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-family:var(--serif);font-weight:800;font-size:20px;line-height:1;color:var(--ink);text-decoration:none;flex-shrink:0}
  .brand img{width:28px;height:28px;object-fit:contain;display:block}
  .brand:hover{color:var(--ink)}
  @media (min-width:640px){.brand{font-size:22px}}
  .top nav{display:flex;align-items:center;gap:8px;flex:1;min-width:0}
  .navrow{display:flex;gap:16px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;white-space:nowrap;font-size:14px;font-weight:500;
          -webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 56px),transparent calc(100% - 16px));mask-image:linear-gradient(90deg,#000 calc(100% - 56px),transparent calc(100% - 16px));padding-right:56px}
  .navrow::-webkit-scrollbar{display:none}
  .navrow.scrolled{-webkit-mask-image:linear-gradient(90deg,transparent 4px,#000 28px,#000 calc(100% - 56px),transparent calc(100% - 16px));mask-image:linear-gradient(90deg,transparent 4px,#000 28px,#000 calc(100% - 56px),transparent calc(100% - 16px))}
  .navrow a{color:var(--muted);text-decoration:none;padding:12px 0}
  .navrow a:hover{color:var(--accent)}
  .navrow a[aria-current]{color:var(--ink);text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:2px;text-underline-offset:8px}
  .more{flex-shrink:0}
  .more summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--ink);
                padding:4px 16px;min-height:44px;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--card)}
  .more summary::-webkit-details-marker{display:none}
  .more summary::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
  .more[open] summary::after{transform:translateY(2px) rotate(-135deg)}
  .more summary:hover{border-color:var(--line-strong)}
  .menu{position:absolute;right:0;top:calc(100% + 4px);z-index:10;width:240px;max-width:100%;display:grid;padding:8px;
        background:var(--card);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--lift)}
  .menu a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:var(--r-sm);color:var(--ink);text-decoration:none;font-size:15px}
  .menu a:hover{background:var(--tint);color:var(--ink)}
  .menu a[aria-current]{background:var(--tint);font-weight:600;color:var(--accent)}
  .crumbs{font-size:12px;color:var(--muted);margin:-12px 0 -4px;line-height:1.4}
  .crumbs a{display:inline-flex;align-items:center;min-height:44px;color:var(--muted)}
  .eyebrow{font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold);margin:0 0 4px}
  /* type ramp: 15/16 body, 16/18 lead, 20/24 section heads, 28→38 page title */
  h1,h2,h3{font-family:var(--serif);color:var(--ink);line-height:1.2;text-wrap:balance}
  h1{font-size:clamp(28px,1.6vw + 22px,38px);font-weight:800;margin:0 0 12px}
  h2{font-size:20px;font-weight:700;margin:32px 0 12px;padding-top:16px;border-top:1px solid var(--line);scroll-margin-top:16px}
  h3{font-size:16px;font-weight:700;margin:20px 0 4px}
  h3.sub{margin-top:28px}
  p{margin:0 0 12px}
  main p,.prose li{max-width:68ch}
  .lead{font-size:16px;line-height:1.55}
  .muted{color:var(--muted)}
  .small{font-size:13px}
  .count{font-family:var(--sans);font-size:14px;font-weight:400}
  .sep{margin-top:20px}
  .note{font-size:14px;color:var(--muted)}
  .index{list-style:none;margin:0 0 12px;padding:0;font-size:14px;line-height:1.45;column-gap:32px}
  .index li{position:relative;break-inside:avoid;padding:0 0 0 16px}
  .index li > a:first-child{display:inline-block;padding:12px 0}
  .index li::before{content:'';position:absolute;left:2px;top:calc(12px + 0.62em);width:5px;height:5px;border-radius:50%;background:var(--line-strong)}
  /* country page: flag first, then the lead, a facts box and a jump list */
  .intro{display:grid;gap:16px;margin:16px 0 20px}
  .intro p:last-child{margin-bottom:0}
  .hero{width:100%;max-width:240px;height:auto;border-radius:var(--r-sm);border:1px solid var(--line);background:#fff;display:block;margin:0}
  .facts{list-style:none;margin:0 0 8px;padding:12px 16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px;
         background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
  .facts li{font-size:14px;line-height:1.35;min-width:0}
  .facts b{display:block;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);font-weight:600;margin-bottom:2px}
  .toc{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0;font-size:13px}
  .toc-label{width:100%;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold)}
  .toc > a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;line-height:1.3;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--card);color:var(--ink);text-decoration:none}
  .toc > a:hover{border-color:var(--line-strong);color:var(--accent)}
  .toc details{width:100%;background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
  .toc summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;padding:0 16px;
               font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold)}
  .toc summary::-webkit-details-marker{display:none}
  .toc summary::after{content:'+';font-size:18px;line-height:1;color:var(--accent);letter-spacing:0}
  .toc details[open] summary::after{content:'–'}
  .toc ol{margin:0;padding:0 16px 12px 36px;font-size:14px;line-height:1.4}
  .toc ol li{padding:0}
  .toc ol a{display:inline-block;padding:12px 0}
  .toc ol a{color:var(--ink);text-decoration:none}
  .toc ol a:hover{color:var(--accent);text-decoration:underline}
  /* entries: flag histories, historical states, identity and Codex galleries */
  .entry{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}
  :not(.entry) + .entry{border-top:0}
  .entry > div{min-width:0;flex:1}
  .entry .thumb{width:64px;flex-shrink:0}
  .entry h3,.entry h2.entry-title{font-size:16px;margin:0 0 2px;padding:0;border:0}
  .entry p{margin:4px 0 0;font-size:14px;line-height:1.55}
  .entry .when{font-size:12px;color:var(--gold);font-weight:600;line-height:1.4}
  .entry .entry{padding:8px 0 0;border:0}
  .entry .entry .thumb{width:48px}
  .thumb{width:40px;height:auto;border-radius:4px;border:1px solid var(--line);background:#fff;display:block}
  .noflag{display:flex;align-items:center;justify-content:center;aspect-ratio:3/2;font-size:11px;color:#7A6C56;background:#FCF6E7}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 4px}
  .card{display:flex;align-items:center;gap:8px;min-width:0;min-height:44px;background:var(--card);border:1px solid var(--line);border-radius:8px;
        padding:4px 8px;font-size:13px;line-height:1.3;color:var(--ink);text-decoration:none}
  a.card:hover{border-color:var(--line-strong);color:var(--accent)}
  .card .thumb{width:28px;flex-shrink:0}
  /* game cards: the title's link covers the whole card; the Play pill sits on top */
  .games{display:grid;gap:8px}
  .game{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"title play" "desc desc";align-items:center;gap:4px 12px;
        background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px}
  .game.has-thumb{grid-template-columns:88px minmax(0,1fr) auto;grid-template-areas:"thumb title play" "desc desc desc"}
  .game:hover{border-color:var(--line-strong)}
  .gthumb{grid-area:thumb;width:88px;height:auto;aspect-ratio:240/141;border-radius:4px;border:1px solid var(--line);background:var(--tint);display:block}
  .game h3{grid-area:title;margin:0;font-size:16px;align-self:center}
  .game h3 a{color:var(--ink);text-decoration:none}
  .game h3 a::after{content:'';position:absolute;inset:0;border-radius:var(--r)}
  .game:hover h3 a{color:var(--accent)}
  .game p{grid-area:desc;margin:4px 0 0;font-size:14px;line-height:1.5}
  .game .play{grid-area:play;position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:64px;padding:0 16px;
              border:1px solid var(--accent);border-radius:var(--r-pill);background:var(--card);color:var(--accent);font-size:14px;font-weight:600;text-decoration:none}
  .game .play:hover{background:var(--accent);color:var(--card)}
  .shelf-note a{font-weight:600}
  .games + p{margin-top:16px}
  .cta{display:inline-block;margin:24px 0 4px;background:var(--accent);color:var(--card);font-weight:700;font-size:15px;padding:12px 20px;border-radius:var(--r);text-decoration:none}
  .cta:hover{color:var(--card);background:#964A37}
  .open-app{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:4px 0 0}
  .open-app .cta{margin:0}
  .shot{width:100%;height:auto;border-radius:var(--r);border:1px solid var(--line);display:block;margin:16px 0 4px;box-shadow:var(--lift)}
  .shot.art{max-width:560px}
  .shots{display:grid;gap:16px;margin:16px 0 4px}
  .shots figure{margin:0}
  .shots .shot{margin:0 0 8px}
  .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:12px 0 8px}
  .cards img{width:100%;height:auto;border-radius:var(--r);border:1px solid var(--line);display:block}
  .how,.rules,.tiles{display:grid;gap:8px;margin:0 0 12px}
  .how{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
  .how div,.rules div,.tile{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px;display:grid;gap:4px}
  .how b{font-family:var(--serif);font-size:17px;color:var(--accent)}
  .how span,.rules span,.tile span{font-size:14px;color:var(--muted);line-height:1.4}
  .tiles{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
  .tile b{font-family:var(--serif);font-size:26px;font-weight:800;line-height:1.1;color:var(--ink);font-variant-numeric:tabular-nums}
  .rules{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
  .rules b{font-size:15px}
  .chips{display:flex;flex-wrap:wrap;gap:8px}
  .chips span{background:var(--card);border:1px solid var(--line);border-radius:var(--r-pill);padding:4px 12px;font-size:13px}
  .faq details{border-bottom:1px solid var(--line);padding:12px 0}
  .faq summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:12px}
  .faq summary::-webkit-details-marker{display:none}
  .faq summary::after{content:'+';color:var(--accent);font-weight:700;font-size:18px;line-height:1}
  .faq details[open] summary::after{content:'–'}
  .faq details p{margin:8px 0 0;color:var(--muted);font-size:14px}
  .byline{font-size:13px;color:var(--muted);margin:0 0 16px}
  .byline a{color:var(--muted)}
  .flagrow{margin:16px 0}
  .flagset{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 16px}
  .flagset div{display:grid;gap:4px;justify-items:start;max-width:100%}
  .flagset img{height:56px;width:auto;max-width:100%;border-radius:4px;border:1px solid var(--line);background:#fff;display:block}
  .flagset span{font-size:12px;color:var(--muted);line-height:1.3}
  .flagrow figcaption{font-size:13px;color:var(--muted);margin-top:8px;line-height:1.5;max-width:68ch}
  .prose ol,.prose ul{padding-left:20px;margin:0 0 12px}
  .prose li{margin:0 0 8px}
  .guides{display:grid;gap:12px;margin:16px 0 8px}
  .guides article{position:relative;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px}
  .guides article:hover{border-color:var(--line-strong)}
  .guides h2{font-size:18px;margin:0 0 4px;padding:0;border:0}
  .guides h2 a{color:var(--ink);text-decoration:none}
  .guides h2 a::after{content:'';position:absolute;inset:0;border-radius:var(--r)}
  .guides article:hover h2 a{color:var(--accent)}
  .gflags{display:flex;gap:4px;margin:0 0 12px}
  .gflags img{height:26px;width:auto;border:1px solid var(--line);border-radius:2px;background:#fff;display:block}
  /* secondary button, beside or after a .cta */
  .btn2{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--line-strong);border-radius:var(--r);background:var(--card);
        color:var(--ink);font-weight:600;font-size:15px;line-height:1.3;text-decoration:none}
  .btn2:hover{border-color:var(--accent);color:var(--accent)}
  .btnrow{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}
  .btnrow .cta,.open-app .cta{min-height:44px;display:inline-flex;align-items:center}
  .btnrow .cta{margin:0}
  .see{margin:0 0 4px;font-size:14px}
  .see a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none}
  .see a:hover{text-decoration:underline}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  /* flag cards on the hubs: the whole card is one link */
  .fcards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 12px}
  .fcard{display:flex;align-items:center;gap:8px;min-width:0;min-height:56px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:var(--r-sm);
         color:var(--ink);text-decoration:none;font-size:14px;line-height:1.3}
  .fcard:hover{border-color:var(--line-strong);color:var(--accent)}
  .fcard img,.fcard .noflag{width:44px;height:auto;flex-shrink:0;border-radius:2px;border:1px solid var(--line);background:#fff;display:block}
  .fcard .noflag{font-size:9px;line-height:1.1;text-align:center}
  .fcard > span{min-width:0;overflow-wrap:break-word}
  .fcard small{display:block;margin-top:2px;font-size:12px;font-weight:600;color:var(--gold)}
  .fcard[hidden]{display:none}
  /* three picks at the top of a hub, with a bigger flag and their note */
  .featured{display:grid;gap:8px;margin:8px 0 16px}
  .feat{position:relative;display:grid;grid-template-columns:96px minmax(0,1fr);gap:4px 12px;align-items:start;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
  .feat:hover{border-color:var(--line-strong)}
  .feat img{grid-row:span 2;width:96px;height:auto;border:1px solid var(--line);border-radius:4px;background:#fff;display:block}
  .feat h3{margin:0;font-size:16px}
  .feat h3 a{color:var(--ink);text-decoration:none}
  .feat h3 a::after{content:'';position:absolute;inset:0;border-radius:var(--r)}
  .feat:hover h3 a{color:var(--accent)}
  .feat .when{font-size:12px;color:var(--gold);font-weight:600}
  .feat p{grid-column:1/-1;margin:4px 0 0;font-size:14px;line-height:1.5}
  /* the country flag hub: a filter (shown by its script) and flags people mix up */
  .filter{margin:16px 0 8px}
  .filter input{width:100%;max-width:360px;min-height:44px;padding:0 12px;font:inherit;font-size:16px;color:var(--ink);background:var(--card);border:1px solid var(--line-strong);border-radius:var(--r)}
  .filter input:focus{outline:2px solid var(--accent);outline-offset:1px}
  .mixups{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}
  .mixups-label{width:100%;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold)}
  .mixups a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--card);color:var(--ink);text-decoration:none;font-size:14px}
  .mixups a:hover{border-color:var(--line-strong);color:var(--accent)}
  .mixups img{height:16px;width:auto;border:1px solid var(--line);border-radius:2px;background:#fff;display:block}
  /* Codex sections: a strip of four flags from each */
  .ccards{display:grid;gap:8px;margin:8px 0 16px}
  .ccard{position:relative;display:grid;gap:4px;align-content:start;padding:12px 16px;background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
  .ccard:hover{border-color:var(--line-strong)}
  .strip{display:flex;gap:4px;margin:0 0 4px}
  .strip img{height:24px;width:auto;max-width:48px;object-fit:cover;border:1px solid var(--line);border-radius:2px;background:#fff;display:block}
  .chead{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
  .ccard h3{margin:0;font-size:16px}
  .ccard h3 a{color:var(--ink);text-decoration:none}
  .ccard h3 a::after{content:'';position:absolute;inset:0;border-radius:var(--r)}
  .ccard:hover h3 a{color:var(--accent)}
  .ccard p{margin:0;font-size:14px;line-height:1.5}
  /* About: the mascot by the title, the numbers, and the corrections box */
  .about-head{display:flex;align-items:center;gap:16px;margin:0 0 12px}
  .about-head img{width:96px;height:auto;flex-shrink:0;display:block}
  .about-head h1{margin:0 0 4px}
  .about-head p{margin:0;font-size:14px}
  /* Sean's story: his photo above the heading on phones, beside it (and the text wrapping round it) on wider screens.
     The section carries the h2's rule, so the photo and the heading start on the same line. */
  .about-support{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 4px;font-size:13px;color:var(--muted)}
  .about-support .cta{margin:0;min-height:44px;display:inline-flex;align-items:center}
  .about-me{display:flow-root;margin:20px 0 0;padding-top:16px;border-top:1px solid var(--line)}
  .about-me h2{margin-top:0;padding-top:0;border-top:0;min-height:84px;display:flex;align-items:center}
  .about-me picture{float:left;width:84px;margin:0 14px 8px 0}
  .about-me img{display:block;width:100%;aspect-ratio:1;height:auto;object-fit:cover;object-position:50% 24%;border-radius:999px;border:1px solid var(--line);background:var(--tint)}
  .stats{list-style:none;margin:16px 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .stats li{min-width:0;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px;font-size:13px;line-height:1.3;color:var(--muted)}
  .stats b{display:block;font-family:var(--serif);font-size:22px;font-weight:800;line-height:1.2;color:var(--ink);font-variant-numeric:tabular-nums}
  .mistake{margin:32px 0 0;padding:16px;background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
  .mistake p{margin:0}
  .guides p{margin:0 0 4px;font-size:14px}
  .news-flags{display:flex;flex-wrap:wrap;align-items:flex-start;gap:12px;margin:12px 0}
  .news-flags figure{margin:0}
  .news-flags img{display:block;height:56px;width:auto;max-width:100%;border-radius:4px;border:1px solid var(--line);background:#fff}
  .news-flags .arrow{line-height:56px;color:#7A6C56}
  footer{margin-top:48px;padding-top:20px;border-top:1px solid var(--line);font-size:13px;color:var(--muted)}
  footer p{margin:0 0 8px}
  footer a{color:var(--muted)}
  .foot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 16px;margin:0 0 16px}
  .foot ul{list-style:none;margin:0;padding:0}
  .foot a{display:block;padding:12px 0;line-height:1.5;white-space:nowrap;text-decoration:none}
  .foot a:hover{color:var(--accent);text-decoration:underline}
  .langrow{display:flex;flex-wrap:wrap;align-items:center;column-gap:8px;margin:0 0 12px}
  .langrow > span{font-weight:600;color:var(--ink)}
  footer .langs a{display:inline-flex;align-items:center;min-height:44px}
  @media (max-width:374px){
    .foot{grid-template-columns:repeat(2,minmax(0,1fr))}
    /* below 375px the header keeps its room for the links: no mascot, a shorter fade */
    .brand img{display:none}
    .more summary{padding:4px 12px}
    .navrow{padding-right:32px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent calc(100% - 8px));mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent calc(100% - 8px))}
    .navrow.scrolled{-webkit-mask-image:linear-gradient(90deg,transparent 4px,#000 20px,#000 calc(100% - 36px),transparent calc(100% - 8px));mask-image:linear-gradient(90deg,transparent 4px,#000 20px,#000 calc(100% - 36px),transparent calc(100% - 8px))}
  }
  @media (min-width:640px){
    body{font-size:16px;line-height:1.65}
    .wrap{padding:0 24px 64px}
    .crumbs{font-size:13px}
    .lead{font-size:18px}
    h2{font-size:24px;margin-top:48px;padding-top:24px}
    .about-me{margin-top:48px;padding-top:24px}
    .about-me picture{width:112px;margin:0 20px 8px 0}
    .about-me h2{min-height:112px}
    h3{font-size:17px}
    .intro{grid-template-columns:280px minmax(0,1fr);align-items:start;gap:24px}
    .shots{grid-template-columns:repeat(2,minmax(0,1fr))}
    .hero{max-width:none}
    .facts{grid-template-columns:repeat(4,minmax(0,1fr))}
    .grid{grid-template-columns:repeat(3,minmax(0,1fr))}
    .card{font-size:14px}
    .entry{gap:16px}
    .entry .thumb{width:88px}
    .entry p,.game p,.guides p{font-size:15px}
    .game.has-thumb{grid-template-columns:120px minmax(0,1fr) auto;grid-template-areas:"thumb title play" "thumb desc desc";align-items:start}
    .gthumb{width:120px}
    .guides{grid-template-columns:repeat(2,minmax(0,1fr))}
    .fcards{grid-template-columns:repeat(3,minmax(0,1fr))}
    .fcard img,.fcard .noflag{width:56px}
    .featured{grid-template-columns:repeat(3,minmax(0,1fr))}
    .feat{grid-template-columns:minmax(0,1fr)}
    .feat img{grid-row:auto}
    .ccards{grid-template-columns:repeat(2,minmax(0,1fr))}
    .stats{grid-template-columns:repeat(5,minmax(0,1fr))}
    .flagset img,.news-flags img{height:64px}
    .news-flags .arrow{line-height:64px}
  }
  @media (min-width:640px){.index{columns:2}}
  @media (min-width:880px){
    .grid{grid-template-columns:repeat(4,minmax(0,1fr))}
    .fcards.stack{grid-template-columns:repeat(4,minmax(0,1fr))}
    .fcards.stack .fcard{flex-direction:column;align-items:flex-start;padding:12px}
  }
  @media (min-width:960px){.index{columns:3}}
  @media (min-width:960px){
    .more{display:none}
    .navrow,.navrow.scrolled{justify-content:flex-end;overflow:visible;-webkit-mask-image:none;mask-image:none;padding-right:0}
  }
</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <a class="brand" href="/"><img src="/logo.png" alt="" width="28" height="28" />Globalio</a>
  <nav aria-label="Site">
    <div class="navrow">${NAV_ROW.map(([href, label]) => `<a href="${href}"${href === section ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</div>
    <details class="more"><summary>More</summary><div class="menu">${NAV.map(([href, label]) => `<a href="${href}"${href === section ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</div></details>
  </nav>
</header>
<main>
${body}
</main>
<footer>
  <nav class="foot" aria-label="Footer">
    <ul><li><a href="/">Play Globalio</a></li><li><a href="/games/">Games</a></li><li><a href="/flag-maker/">Flag maker</a></li><li><a href="/flag-identifier/">Flag identifier</a></li><li><a href="/flag-news/">Flag news</a></li></ul>
    <ul><li><a href="/flags/">Country flags</a></li><li><a href="/historical/">Historical flags</a></li><li><a href="/identity/">Identity flags</a></li><li><a href="/codex/">Codex</a></li><li><a href="/guides/">Flag guides</a></li></ul>
    <ul><li><a href="/whats-new/">What's new</a></li><li><a href="/about/">About</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy.html">Privacy</a></li><li><a href="/terms.html">Terms</a></li></ul>
  </nav>
  <div class="langrow"><span>Play Globalio in</span><nav class="langs" aria-label="Language">${languageLine()}</nav></div>
  <p class="credit">© Globalio. <a href="/about/#accuracy">How the flags are researched</a>. Spot a mistake? <a href="/contact/">Tell us</a>.</p>
  <p class="muted">Last updated ${DATE_SLOT}. New games every month.</p>
</footer>
</div>
<script>(function(){var r=document.querySelector('.navrow');if(!r||r.scrollWidth<=r.clientWidth)return;var a=r.querySelector('[aria-current]'),f=function(){r.classList.toggle('scrolled',r.scrollLeft>4)};
if(a){var x=a.offsetLeft-r.offsetLeft;if(x+a.offsetWidth>r.clientWidth-40)r.scrollLeft=x-20}f();r.addEventListener('scroll',f,{passive:true})})();document.addEventListener('click',function(e){var d=document.querySelector('.more[open]');if(d&&!d.contains(e.target))d.open=false});document.addEventListener('keydown',function(e){var d=document.querySelector('.more[open]');if(d&&e.key==='Escape')d.open=false})</script>
</body>
</html>
`
}

const out = []  // [urlPath, html, inSitemap] — written at the end
// A page held back as thin (see page()) never goes in the sitemap.
const heldBack = html => html.includes('<meta name="robots" content="noindex')
const emit = (urlPath, html, { sitemap = true } = {}) => out.push([urlPath, html, sitemap && !heldBack(html)])

// ── per-country pages: /flags/<code>/ ────────────────────────────────────────
function historyList(entries) {
  return entries.map(h => `
<div class="entry">
  ${img(h.flagUrl, h.label)}
  <div>
    <div class="when">${esc(years(h.fromYear, h.toYear))}</div>
    <h3>${esc(h.label)}</h3>
    <p>${esc(h.note)}</p>
    ${h.parallel?.length ? `<p class="muted"><b>${esc(h.parallelCaption || 'Flown alongside')}:</b></p>${historyList(h.parallel)}` : ''}
  </div>
</div>`).join('')
}

function countryPage(flag) {
  const capital = CAPITAL.get(flag.code)
  const codex = CODEX[flag.code]
  const confusable = (flag.confusableWith ?? []).map(c => BY_CODE.get(c)).filter(Boolean)
  const history = (codex?.flagHistory ?? []).filter(h => h.toYear != null || h.label)
  const related = HISTORICAL_FLAGS.filter(h => h.relatedCode === flag.code || h.relatedCodes?.includes(flag.code))
  const territories = TERRITORIES[flag.code] ?? []
  const subs = (SUBREGIONS.get(flag.code) ?? []).filter(s => s.flagUrl && !s.noFlag)
  const neighbours = neighborsOf(flag.code).map(c => BY_CODE.get(c)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name))
  // Borders only through an overseas territory, a leased base or disputed land
  // (France and Brazil in French Guiana): "Brazil and Suriname in French Guiana".
  const farBy = new Map()
  for (const [a, b, where] of EXTRA_BORDERS) {
    const other = a === flag.code ? b : b === flag.code ? a : null
    if (other && BY_CODE.get(other)) farBy.set(where, [...(farBy.get(where) ?? []), BY_CODE.get(other)])
  }
  const farParts = [...farBy].map(([where, cs]) => `${list(cs.map(the))} ${where}`)
  const far = farParts.length < 2 ? farParts.join('') : `${farParts.slice(0, -1).join(', ')}, and ${farParts[farParts.length - 1]}`
  const stat = STATS[flag.code]
  const colours = FLAG_ATTRIBS[flag.code]?.colors ?? []
  const colourKey = c => [...(FLAG_ATTRIBS[c]?.colors ?? [])].sort().join('+')
  const sameColours = colours.length ? FLAGS.filter(f => f.code !== flag.code && colourKey(f.code) === colourKey(flag.code))
    .sort((a, b) => a.name.localeCompare(b.name)) : []
  const current = history.find(h => h.toYear == null)
  const geography = FACTS.landlocked.yes.includes(flag.code) ? 'Landlocked'
    : FACTS.island.yes.includes(flag.code) ? 'Island nation' : null
  const name = the(flag)
  const title = [`Flag of ${name}: history, meaning & facts | Globalio`, `Flag of ${name}: meaning & history | Globalio`, `Flag of ${name} | Globalio`]
    .find(t => t.length <= 65) ?? `Flag of ${name} | Globalio`
  const description = clip(`The flag of ${name}: what it means and its history. ${FLAG_MEANINGS[flag.code]}`)
  const more = FLAG_PAGES[flag.code]
  const paras = s => (s ?? '').split(/\n\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('\n')
  // Each section's heading, recorded for the jump list under the facts.
  const toc = []
  const h2 = (id, short, heading) => (toc.push([id, short]), `<h2 id="${id}">${heading}</h2>`)

  let body = `
<div class="crumbs"><a href="/">Home</a> › <a href="/flags/">Country flags</a> › ${esc(flag.name)}</div>
<div class="eyebrow">${esc(flag.region)}</div>
<h1>Flag of ${esc(name)}</h1>
<div class="intro">
<img class="hero" src="${esc(flag.flagUrl)}" width="320" height="240" alt="Flag of ${esc(name)}" fetchpriority="high" />
<div>
${more ? `<p class="lead">${esc(more.lead)}</p>` : ''}
${more?.place ? `<p>${esc(more.place)}</p>` : ''}
</div>
</div>
<ul class="facts">
  ${capital ? `<li><b>Capital</b>${esc(capital)}</li>` : ''}
  <li><b>Region</b>${esc(flag.region)}</li>
  ${current ? `<li><b>Current flag since</b>${esc(current.fromYear)}</li>` : ''}
  ${colours.length ? `<li><b>Main colors</b>${esc(colours.map(c => c[0].toUpperCase() + c.slice(1)).join(', '))}</li>` : ''}
  ${stat ? `<li><b>Population</b>${esc(people(stat.pop))}</li><li><b>Area</b>${esc(km2(stat.area))}</li>` : ''}
  ${geography ? `<li><b>Geography</b>${geography}</li>` : ''}
  ${history.length ? `<li><b>Flags in history</b>${history.length}</li>` : ''}
</ul>
${stat ? '<p class="muted small">Population and area are rounded.</p>' : ''}
<!--toc-->
${h2('meaning', 'Meaning', `What the flag of ${esc(name)} means`)}
${more ? paras(more.meaning) : `<p>${esc(FLAG_MEANINGS[flag.code])}</p>`}
${more ? `${h2('story', 'Story', 'The story of the flag')}
${paras(more.story)}
${h2('design', 'Design', 'Design details')}
${paras(more.design)}` : ''}
${FLAG_DETAILS[flag.code] ? `${h2('more', 'More', 'More about the flag')}
<p>${esc(FLAG_DETAILS[flag.code])}</p>` : ''}
${h2('recognise', 'Recognize it', 'How to recognize it')}
${more ? paras(more.recognise) : `<p>${esc(flag.distinguishingTip)}</p>`}
${h2('fact', 'Did you know?', 'Did you know?')}
<p>${esc(more?.fact ?? flag.funFact)}</p>
${confusable.length ? `${h2('lookalikes', 'Look-alikes', 'Easily confused with')}
<p class="muted">${esc(poss(The(flag)))} flag is often mixed up with these. Learn to tell them apart:</p>
<div class="grid">
${confusable.map(c => `<a class="card" href="/flags/${slug(c.code)}/">${img(c.flagUrl, `Flag of ${c.name}`)} ${esc(c.name)}</a>`).join('\n')}
</div>` : ''}
${history.length ? `${h2('history', 'Flag history', `Flag history of ${esc(name)}`)}
<p class="muted">Every flag that has flown over ${esc(name)}, from today back through time.</p>
${historyList(history)}` : ''}
${flag.code === 'GB' ? UK_NATIONS.map((n, i) => `${i ? `<h2 id="${slug(n.name)}">${esc(n.name)}</h2>` : h2(slug(n.name), 'UK nations', esc(n.name))}${historyList(n.flagHistory ?? [])}`).join('') : ''}
${related.length ? `${h2('historical-states', 'Historical states', 'Related historical states')}
<p class="muted">Empires, kingdoms and republics that once covered part of ${esc(name)}.</p>
${related.map(h => `
<div class="entry">
  ${img(h.flagUrl, `Flag of ${h.name}`)}
  <div><div class="when">${esc(h.era)}</div><h3>${esc(h.name)}</h3><p>${esc(h.note)}</p></div>
</div>`).join('')}` : ''}
${territories.length ? `${h2('territories', 'Territories', 'Territories &amp; dependencies')}
${territories.map(t => `
<div class="entry">
  ${img(t.noFlag ? flag.flagUrl : t.flagUrl, t.noFlag ? `Flag of ${name}, flown in ${t.name}` : `Flag of ${t.name}`)}
  <div><div class="when">${esc(t.status)}</div><h3>${esc(t.name)}</h3><p>${esc(t.note)}</p></div>
</div>`).join('')}` : ''}
${subs.length ? `${h2('regional-flags', 'Regional flags', `Regional flags of ${esc(name)}`)}
<p class="muted">The ${subs.length} states, provinces and regions of ${esc(name)} with their own flags.</p>
<div class="grid">
${subs.map(s => `<div class="card">${img(s.flagUrl, `Flag of ${s.name}`)} ${esc(s.name)}</div>`).join('\n')}
</div>` : ''}
${neighbours.length ? `${h2('neighbours', 'Neighbors', 'Neighboring countries')}
<p class="muted">${esc(The(flag))} shares a land border with ${neighbours.length === 1 ? 'one country' : `${neighbours.length} countries`}: ${esc(list(neighbours.map(the)))}.${far ? ` It also meets ${esc(far)}.` : ''}</p>
<div class="grid">
${neighbours.map(c => `<a class="card" href="/flags/${slug(c.code)}/">${img(c.flagUrl, `Flag of ${c.name}`)} ${esc(c.name)}</a>`).join('\n')}
</div>` : far ? `${h2('neighbours', 'Neighbors', 'Neighboring countries')}
<p class="muted">${esc(The(flag))} meets ${esc(far)}.</p>` : ''}
${sameColours.length ? `${h2('same-colours', 'Same colors', `Other flags in ${esc(list(colours))}`)}
<p class="muted">${sameColours.length === 1 ? 'One other national flag uses' : `${sameColours.length} other national flags use`} the same main colors as ${esc(poss(name))}.</p>
<div class="grid">
${sameColours.map(c => `<a class="card" href="/flags/${slug(c.code)}/">${img(c.flagUrl, `Flag of ${c.name}`)} ${esc(c.name)}</a>`).join('\n')}
</div>` : ''}
${guidesFor(flag.code).length ? `<p class="muted">Read more in the flag guides: ${guidesFor(flag.code).map(g => `<a href="/guides/${g.slug}/">${esc(g.title)}</a>`).join('; ')}.</p>` : ''}
<a class="cta" href="/">Play Globalio and learn ${esc(poss(name))} flag</a>
`
  body = body.replace('<!--toc-->', toc.length >= 5 ? jumpList(toc) : '')
  return page({
    title, description, canonical: `${ORIGIN}/flags/${slug(flag.code)}/`, body, ogImage: flagCard(flag.code),
    jsonLd: crumbs([['Home', '/'], ['Country flags', '/flags/'], [flag.name, `/flags/${slug(flag.code)}/`]]),
  })
}

// A flag card on the hubs (country, historical and identity flags): the whole
// card is one link, with the flag at 44px on phones and 56px from 640px, and
// a second line (years) where there is one. `stack` puts the flag above the
// name from 880px.
// Hate-symbol flags (NO_AD_FLAGS) aren't shown as thumbnails on list pages:
// the entry's own page shows the flag with its historical note.
const fcard = (href, src, name, alt, small = '') => `<a class="fcard" href="${href}">${src && NO_AD_FLAGS.includes(src)
  ? '<span class="noflag">See page</span>'
  : src
  ? `<img src="${esc(src)}" alt="${esc(alt)}" width="44" height="30" loading="lazy" decoding="async" />`
  : '<span class="noflag">No flag</span>'}<span>${esc(name)}${small ? ` <small>${esc(small)}</small>` : ''}</span></a>`
const fcards = (cards, cls = '') => `<div class="fcards${cls ? ` ${cls}` : ''}">${cards.join('')}</div>`
// "See all 191 →": the link from a hub section to its own page.
const seeAll = (href, n, what = '') => `<p class="see"><a href="${href}">See all ${n.toLocaleString('en')}${what} →</a></p>`

// ── hub page: /flags/ ────────────────────────────────────────────────────────
// The filter box is hidden until its script runs, so without JavaScript the
// page is the full list and nothing that doesn't work.
const FLAG_FILTER = `<script>(function(){
var box=document.getElementById('flag-filter'),q=document.getElementById('flag-q');if(!box||!q)return;box.hidden=false;
var norm=function(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()};
var cards=[].slice.call(document.querySelectorAll('.region .fcard'));cards.forEach(function(c){c.dataset.n=norm(c.textContent)});
var none=document.createElement('p');none.className='note';none.hidden=true;none.textContent='No country matches that name.';box.appendChild(none);
q.addEventListener('input',function(){var v=norm(q.value.trim()),any=false;
cards.forEach(function(c){var on=!v||c.dataset.n.indexOf(v)>=0;c.hidden=!on;any=any||on});
[].forEach.call(document.querySelectorAll('.region'),function(s){s.hidden=!s.querySelector('.fcard:not([hidden])')});
none.hidden=any})})()</script>`
function flagsHub() {
  const byRegion = REGIONS.map(region => ({
    region,
    flags: FLAGS.filter(f => f.region === region).sort((a, b) => a.name.localeCompare(b.name)),
  }))
  // Two pairs from the lookalikes guide, each linking to it.
  const pair = (a, b) => {
    const [x, y] = [BY_CODE.get(a), BY_CODE.get(b)]
    return `<a href="/guides/flags-that-look-alike/">${[x, y].map(f => `<img src="${esc(f.flagUrl)}" alt="Flag of ${esc(the(f))}" width="24" height="16" loading="lazy" decoding="async" />`).join('')}${esc(x.name)} / ${esc(y.name)}</a>`
  }
  const body = `
<div class="crumbs"><a href="/">Home</a> › Country flags</div>
<h1>Flags of the World</h1>
<p class="lead">Browse the flags of all ${FLAGS.length} countries, grouped by region. Each page covers the
country's current flag, how to recognize it, and every flag that has flown there
through history, plus its territories and regional flags.</p>
<p class="btnrow np"><a class="btn2" href="/?play=quickplay">Test yourself: 10 random flags →</a></p>
<div class="filter" id="flag-filter" hidden><label class="sr-only" for="flag-q">Find a country</label><input id="flag-q" type="search" placeholder="Type a country…" autocomplete="off" spellcheck="false" /></div>
${jumpList(byRegion.map(({ region, flags }) => [slug(region), `${region} · ${flags.length}`]), 'Jump to a region')}
<div class="mixups np"><span class="mixups-label">Flags people mix up</span>${pair('TD', 'RO')}${pair('ID', 'MC')}</div>
${byRegion.map(({ region, flags }) => `<section class="region">
<h2 id="${slug(region)}">${esc(region)} <span class="muted count">(${flags.length})</span></h2>
${fcards(flags.map(f => fcard(`/flags/${slug(f.code)}/`, f.flagUrl, f.name, `Flag of ${f.name}`)), 'stack')}
</section>`).join('\n')}
<p class="note">Looking for flags that aren't national? See <a href="/historical/">historical flags</a> of vanished
states and empires, or <a href="/identity/">identity flags</a> for pride, indigenous, separatist and
micronation flags. When you're ready, test yourself in <a href="/games/">${GAME_COUNT} flag games</a>.</p>
<p class="note">Saw a flag and can't name it? The <a href="/flag-identifier/">flag identifier</a> finds it from its shape, colors and symbols.</p>
<a class="cta" href="/">Play Globalio</a>
${FLAG_FILTER}
`
  return page({
    title: `Flags of the World: all ${FLAGS.length} country flags | Globalio`,
    description: `Browse the flags of all ${FLAGS.length} countries, grouped by region, with each flag's history, meaning, capital and facts. Free flag games, no sign-up.`,
    canonical: `${ORIGIN}/flags/`,
    jsonLd: crumbs([['Home', '/'], ['Country flags', '/flags/']]),
    body,
  })
}

// ── historical flags: /historical/ and /historical/<region>/ ─────────────────
const HIST_REGIONS = [...new Set(HISTORICAL_FLAGS.map(h => h.region))]
// Region labels as they read in a sentence.
const REGION_TEXT = { 'Americas': 'the Americas', 'Africa & Middle East': 'Africa and the Middle East' }
const inRegion = r => REGION_TEXT[r] ?? r

function historicalRegionPage(region) {
  const items = HISTORICAL_FLAGS.filter(h => h.region === region)
  const body = `
<div class="crumbs"><a href="/">Home</a> › <a href="/historical/">Historical flags</a> › ${esc(region)}</div>
<div class="eyebrow">Historical flags</div>
<h1>Historical flags of ${esc(inRegion(region))}</h1>
<p class="lead">${items.length} kingdoms, empires, republics and short-lived states from ${esc(inRegion(region))} that no
longer exist, with the flags they flew and the story behind each one.</p>
${items.map(h => {
    const links = [h.relatedCode, ...(h.relatedCodes ?? [])].filter(Boolean).map(c => BY_CODE.get(c)).filter(Boolean)
    return `
<div class="entry" id="${esc(h.id)}">
  ${img(h.flagUrl, `Flag of ${h.name}`)}
  <div>
    <div class="when">${esc(h.era)}</div>
    <h2 class="entry-title">${esc(h.name)}</h2>
    <p>${esc(h.note)}</p>
    ${links.length ? `<p class="muted small">Today part of: ${links.map(c => `<a href="/flags/${slug(c.code)}/">${esc(c.name)}</a>`).join(', ')}</p>` : ''}
  </div>
</div>`
  }).join('')}
<a class="cta" href="/?play=historical">Play the historical flags quiz</a>
`
  return page({
    title: [`Historical flags of ${inRegion(region)}: lost states | Globalio`, `Historical flags of ${inRegion(region)} | Globalio`].find(t => t.length <= 65) ?? `Historical flags of ${inRegion(region)} | Globalio`,
    description: `The flags of ${items.length} former states, empires and kingdoms of ${inRegion(region)}, with the history behind each one.`,
    canonical: `${ORIGIN}/historical/${slug(region)}/`,
    jsonLd: crumbs([['Home', '/'], ['Historical flags', '/historical/'], [region, `/historical/${slug(region)}/`]]),
    body,
  })
}

// Three entries that open the hub, picked for their story: states that
// barely lasted a year (Napoleon's Elba, D'Annunzio's Fiume, Yuan Shikai's
// 83-day empire).
const HIST_FEATURED = ['elba', 'regency-carnaro', 'empire-china-1915']
const histHref = h => `/historical/${slug(h.region)}/#${esc(h.id)}`

function historicalHub() {
  const featured = HIST_FEATURED.map(id => HISTORICAL_FLAGS.find(h => h.id === id) ?? (() => { throw new Error(`[prerender] no historical flag ${id}`) })())
  const body = `
<div class="crumbs"><a href="/">Home</a> › Historical flags</div>
<h1>Historical flags</h1>
<p class="lead">Countries come and go, and so do their flags. This archive covers ${HISTORICAL_FLAGS.length}
states that no longer exist, from medieval kingdoms and colonial empires to Cold War republics
that lasted only a few years.</p>
${jumpList(HIST_REGIONS.map(r => [slug(r), `${r} · ${HISTORICAL_FLAGS.filter(h => h.region === r).length}`]), 'Jump to a region')}
<div class="eyebrow">Three that barely lasted</div>
<div class="featured">
${featured.map(h => `<div class="feat">
  <img src="${esc(h.flagUrl)}" alt="Flag of ${esc(h.name)}" width="96" height="64" decoding="async" />
  <h3><a href="${histHref(h)}">${esc(h.name)}</a></h3>
  <div class="when">${esc(h.era)} · ${esc(h.region)}</div>
  <p>${esc(h.note)}</p>
</div>`).join('\n')}
</div>
<p>For the flags each modern country has flown over time, open that country's page in the
<a href="/flags/">country flag index</a>.</p>
<p id="difficult-flags">Each entry gives the years the state existed, the flag it flew and a short note on what happened to it,
with links to the modern countries that cover its territory today. Some of these flags belonged to
regimes responsible for war, slavery or genocide. They are included because they are part of history,
and their notes say so plainly. Pages that show flags now used as hate symbols, such as the Nazi swastika
flag and the Confederate battle flag, carry no advertising.</p>
${HIST_REGIONS.map(r => {
    const items = HISTORICAL_FLAGS.filter(h => h.region === r)
    return `<h2 id="${slug(r)}">${esc(r)} <span class="muted count">(${items.length})</span></h2>
${seeAll(`/historical/${slug(r)}/`, items.length, ' with their stories')}
${fcards(items.map(h => fcard(histHref(h), h.flagUrl, h.name, `Flag of ${h.name}`, h.era)))}`
  }).join('\n')}
<a class="cta" href="/?play=historical">Play the historical flags quiz</a>
`
  return page({
    title: 'Historical flags of vanished states and empires | Globalio',
    description: `An illustrated archive of ${HISTORICAL_FLAGS.length} flags from states, empires and kingdoms that no longer exist, with the history behind each one.`,
    canonical: `${ORIGIN}/historical/`,
    jsonLd: crumbs([['Home', '/'], ['Historical flags', '/historical/']]),
    body,
  })
}

// ── identity flags: /identity/ and /identity/<category>/ ─────────────────────
const ID_INTRO = {
  'Pride & LGBTQ+': 'The rainbow flag and the many pride flags that followed it, and what each stripe and color stands for.',
  'Civic & Ideological': 'Flags of movements, causes, organizations and ideas, from political symbols to international bodies.',
  'Pan-National & Ethnic': 'Flags that unite a people or a family of nations across borders.',
  'Indigenous Peoples': 'Flags of indigenous nations and peoples around the world.',
  'Separatist & Autonomous': 'Flags of independence movements, breakaway states and autonomous regions.',
  'Micronations': 'Flags of self-declared micronations, from sea forts to desert "kingdoms".',
  'Maritime & Signal': 'Nautical signal flags and the maritime code they spell out.',
}
const ID_CATS = [...IDENTITY_CATEGORIES, 'Maritime & Signal'].filter(c => IDENTITY_FLAGS.some(f => f.category === c))
const byTier = (a, b) => (a.tier ?? 2) - (b.tier ?? 2) || a.name.localeCompare(b.name)

function identityPage(cat) {
  const items = IDENTITY_FLAGS.filter(f => f.category === cat).sort(byTier)
  const body = `
<div class="crumbs"><a href="/">Home</a> › <a href="/identity/">Identity flags</a> › ${esc(cat)}</div>
<div class="eyebrow">Identity flags</div>
<h1>${esc(cat)} flags</h1>
<p class="lead">${esc(ID_INTRO[cat] ?? '')} ${items.length} flags, each with its story.</p>
${items.map(f => `
<div class="entry" id="${esc(f.id)}">
  ${img(f.noFlag ? '' : f.flagUrl, f.name)}
  <div><h2 class="entry-title">${esc(f.name)}</h2><p>${esc(f.note)}</p></div>
</div>`).join('')}
<a class="cta" href="/?play=identity">Play the identity flags quiz</a>
`
  return page({
    title: [`${cat} flags: ${items.length} flags and their meaning | Globalio`, `${cat} flags and their meaning | Globalio`].find(t => t.length <= 65) ?? `${cat} flags | Globalio`,
    description: `${ID_INTRO[cat] ?? ''} ${items.length} flags with the story behind each one.`.trim(),
    canonical: `${ORIGIN}/identity/${slug(cat)}/`,
    jsonLd: crumbs([['Home', '/'], ['Identity flags', '/identity/'], [cat, `/identity/${slug(cat)}/`]]),
    body,
  })
}

// The hub's order: the flags most people come for first.
const ID_HUB_ORDER = ['Pride & LGBTQ+', 'Indigenous Peoples', 'Pan-National & Ethnic', 'Micronations', 'Civic & Ideological', 'Maritime & Signal', 'Separatist & Autonomous']
const ID_HUB_CATS = [...ID_HUB_ORDER.filter(c => ID_CATS.includes(c)), ...ID_CATS.filter(c => !ID_HUB_ORDER.includes(c))]

function identityHub() {
  const itemsOf = c => IDENTITY_FLAGS.filter(f => f.category === c).sort(byTier)
  const body = `
<div class="crumbs"><a href="/">Home</a> › Identity flags</div>
<h1>Identity flags</h1>
<p class="lead">Not every flag belongs to a country. These ${IDENTITY_FLAGS.length} flags represent communities,
peoples, movements and would-be nations.</p>
${jumpList(ID_HUB_CATS.map(c => [slug(c), `${c} · ${itemsOf(c).length}`]), 'Jump to a category')}
<p>Each flag comes with a short note on who flies it and what its colors and symbols stand for. Including
a flag here describes it; it does not endorse the cause behind it. Separatist and micronation flags are
listed whether or not any government recognizes them.</p>
${ID_HUB_CATS.map(c => {
    const items = itemsOf(c)
    return `<h2 id="${slug(c)}">${esc(c)} <span class="muted count">(${items.length})</span></h2>
<p>${esc(ID_INTRO[c] ?? '')}</p>
${seeAll(`/identity/${slug(c)}/`, items.length, ' with their stories')}
${fcards(items.map(f => fcard(`/identity/${slug(c)}/#${esc(f.id)}`, f.noFlag ? '' : f.flagUrl, f.name, f.name)))}`
  }).join('\n')}
<a class="cta" href="/?play=identity">Play the identity flags quiz</a>
`
  return page({
    title: 'Identity flags: pride, ethnic and micronation flags | Globalio',
    description: `${IDENTITY_FLAGS.length} flags of communities, peoples, movements and micronations, with the story behind each one.`,
    canonical: `${ORIGIN}/identity/`,
    jsonLd: crumbs([['Home', '/'], ['Identity flags', '/identity/']]),
    body,
  })
}

// ── games: /games/ ───────────────────────────────────────────────────────────
// The shelves of /games/ (and the eyebrow on each game's page), in plain
// words. The app's own shelves (registry `group`, translated) are unchanged:
// these only regroup and rename them for the archive pages, daily puzzles
// first. A game listed in SHELF_OF moves to that shelf.
const SHELF_NAME = {
  'Learn the World': 'Learn & study',
  'Daily Rituals': 'Daily puzzles',
  'One Glance': 'Guess the flag',
  'Spot It': 'Details & lookalikes',
  'Cartographer': 'Maps & borders',
  'Sharp Recall': 'Quick-fire quizzes',
  'Loremaster': 'History, language & trivia',
  'Challenge': 'Long challenges',
}
const SHELF_OF = {
  flaggrid: 'Daily puzzles', dailydig: 'Daily puzzles', gacha: 'Daily puzzles',
  buildflag: 'Draw & build', geopaint: 'Draw & build', sketchflag: 'Draw & build',
  flagstudio: 'Make & rank', tierlist: 'Make & rank', flagbracket: 'Make & rank',
  worldcup: 'More games',
}
const SHELVES = ['Daily puzzles', 'Learn & study', 'Guess the flag', 'Draw & build', 'Details & lookalikes', 'Maps & borders',
  'Quick-fire quizzes', 'History, language & trivia', 'Make & rank', 'Long challenges', 'More games']
// Inside a shelf, games listed in SHELF_OF come in that order, first.
const SHELF_RANK = Object.keys(SHELF_OF)
const byShelfOrder = (a, b) => (SHELF_RANK.includes(a.id) ? SHELF_RANK.indexOf(a.id) : 99) - (SHELF_RANK.includes(b.id) ? SHELF_RANK.indexOf(b.id) : 99)
const shelfOf = e => SHELF_OF[e.id] ?? (e.sandbox ? 'More games' : SHELF_NAME[e.group] ?? e.group)
// Names that read better on the page than the app's short tile title.
const PAGE_TITLE = { worldcup: 'World Cup 2026 nations' }
// Each shelf's line under its heading (HTML).
const SHELF_INTRO = {
  'Daily puzzles': 'A new puzzle every day, the same for every player. The Daily Expedition, ten flags a day on the home screen, keeps your streak: <a href="/?play=daily">play today\'s ten</a>.',
  'Learn & study': 'Study mode. Work through every country, historical and identity flag at your own pace, then drill down into states, provinces and regions.',
  'Guess the flag': 'Quick, visual games: name a flag from its shadow, a crop, its outline or a few of its pieces.',
  'Draw & build': 'Put a flag back together from memory: stack its stripes, mix its colors or draw it freehand.',
  'Details & lookalikes': 'Eagle-eye games about the small details that separate similar flags.',
  'Maps & borders': 'Geography beyond flags: country shapes, borders and continents.',
  'Quick-fire quizzes': 'Fast-paced quizzes that test what you remember.',
  'History, language & trivia': 'History, language and trivia for people who want to go deeper.',
  'Make & rank': 'Design a flag of your own, or rank and vote on the real ones.',
  'Long challenges': 'Long-form tests for when you think you know them all.',
  'More games': 'Quick extra games, from matching capitals to dating old world maps in Atlas, and the flags of the 2026 World Cup.',
}
const GAME_DESC = {
  flags: 'Browse and study flag sets for every country, plus historical states and identity flags, and track which ones you have mastered.',
  flashcards: 'Swipe through flags as flashcards until you know each one by sight: all 197 countries, subdivision flags country by country, and a deck for every section of the Codex, from micronations to former states.',
  historical: 'Learn and quiz yourself on the flags of empires, kingdoms and republics that no longer exist.',
  identity: 'Learn pride, ethnic, indigenous, separatist and micronation flags and the stories behind them.',
  provinceroulette: 'Spin the flag of a state or province and say where it is from: its continent, then its country, then its name. Spin the whole world, one continent or one country, and keep going until your third miss.',
  substumper: 'Two ways to play, ten flags a game. In Whose is it?, see the flag of a state or province and pick the country it belongs to. In Name it, pick a country or a continent and name each flag from four answers that all come from the same country, so Oregon sits next to Florida, Texas and Massachusetts and the spelling gives nothing away.',
  gacha: 'Pull a random flag every day and build up your collection.',
  connections: 'In beta, with a new puzzle every two weeks: sort sixteen tiles into four hidden groups of four. Tiles show a country, its capital, its flag or its own name for itself, with groups from Nordic crosses to capitals that used to be named after a person. Six mistakes allowed, and three free hints.',
  funfact: 'Flip through short facts about flags, from countries, peoples and micronations to former states and US cities.',
  flagbracket: 'Flags go head to head in a tournament bracket and you vote for your favorite until one is champion.',
  tierlist: 'Rank flags from S to F, from every country in the world to pride flags and micronations, and come back to change your mind any time.',
  worldcup: 'Explore the flags and histories of the 48 nations at the 2026 FIFA World Cup.',
  silhouette: 'Guess the country from its flag shown only in shadow.',
  thecrop: 'Start from a tight crop of a flag and zoom out until you can name it.',
  thepeel: 'Scratch away the cover to reveal a flag bit by bit, and guess it as early as you can.',
  composer: 'A flag is hidden under a grid of tiles. Each guess flips a tile, and closer guesses reveal better ones. Solve it and the next level hides the next flag under more, smaller tiles, from 3×3 up to 7×5.',
  flagmap: 'A 3D globe of the whole world where every country, state, province and region wears its own flag, cut to the shape of its land. Spin it, tap a country to glide in, and keep tapping: in 21 countries the map goes down to counties, districts and towns, more than 119,000 places, about 18,600 of them in their own flags.',
  flagidentifier: 'Saw a flag you can\'t name? Describe its shape, its colors and anything on it, like a star or a sun, and see every flag that fits, best match first: countries, US states and provinces, cities, historical flags, pride flags and more.',
  flagnews: 'A short story every time a flag changes: a new design, a new color, a new shape, a vote to keep the old one. Each one has its date, the flag before and after, and its sources.',
  explore: 'See the flags other players made in Flag Studio: this week\'s most liked, the most liked of all time, and the newest. Like your favorites, and remix any of them into a flag of your own. Each player can post one flag a week.',
  flagstudio: 'Make your own flag. Start from any real flag or a blank layout, recolor any part, add stars, suns and crescents, then download it as a PNG or share a link.',
  buildflag: 'Put a flag together from its stripes and bands in the right order. Every color can be used as many times as you need, so the palette never gives the answer away.',
  geopaint: 'Repaint the missing part of a flag by mixing its color yourself, and see how close you got to the real thing.',
  sketchflag: 'Draw a flag from memory with brushes and a paint bucket, then compare your sketch with the real flag.',
  flagoutline: 'Only the outlines of a flag are shown. Each wrong guess bleeds in more color.',
  frankenflag: 'Flags are cut up and stitched together. Name the country behind every piece. The cuts get harder each round: top and bottom halves, left and right halves, corner to corner, thirds, then quarters from four different flags.',
  flagfusion: 'One made-up flag takes its layout from one country, its emblem from a second and its colors from a third, like Brazil\'s diamond with Afghanistan\'s emblem in Bhutan\'s yellow, orange and white. Name all three, with five wrong guesses shared between the boxes. Five flags a game, on easy, medium or hard. When countries share a layout or a set of colors, every one of them counts.',
  oddoneout: 'Several flags share something in common. Find the one that does not belong.',
  lookalikes: 'Pick the real flag out of near-identical lookalikes.',
  flagdna: 'Guess the mystery flag. Each guess shows which attributes match, like colors, stripes, symbols and region, and how close you are.',
  flaggrid: 'A new 3×3 grid every day. Each row and column has a rule, from “Has a star” and “Vertical stripes” to “Africa” and “Island country”, and each square needs a country that fits both. Nine guesses, each country once, and a rarity score for picking the smallest countries that fit.',
  dailydig: 'Name a flag, a country or a Codex entry that few players would think of: the rarer it is, the more it scores and the deeper your drill goes, through the crust and mantle to the inner core. A new set of five every day.',
  symbolhunt: 'Find every flag that carries a particular symbol, such as a sun, a bird or a crescent.',
  flagfamilies: 'Sort flags into the families they belong to, like Nordic crosses and Pan-African colors.',
  spoterror: 'Each flag has one doctored detail: a band in the wrong color, a missing star, a mirrored crescent, a crest in the wrong place. Tap where the mistake is, then see it next to the real flag. The longer your streak, the smaller the mistakes.',
  forgery: 'Swipe to decide whether each flag is correct or has been doctored.',
  geo: 'Identify countries from the shape of their borders.',
  bordermap: "Fill in all of a country's neighbors on the map.",
  borderchain: 'Connect two countries by traveling overland through their neighbors.',
  continentsort: 'Sort as many countries into their continents as you can in one minute.',
  reversequiz: 'You are given a country name. Pick its flag from the options.',
  capitalquiz: 'Name the capital city of each country.',
  abroad: 'Name the country or the city from its name in another language. Countries runs from Allemagne and Niemcy to Saksa, Németország and Китай: 1,900 names for 184 countries. Cities runs from Wien and Benetke to Kaupmannahöfn and Москва: 1,732 names for 310 cities. Both come in 57 languages, from Wikidata. Ten right before three strikes wins, and the stranger the name, the more it scores. Type it for double points or pick from four, on easy, medium or hard.',
  nativenames: 'Name the country from what it calls itself, from Deutschland and Suomi to Magyarország, Sakartvelo and 日本 (Nihon). Ten right before three strikes wins, and the further a name strays from English, the more it scores. Type it for double points or pick from four, on easy, medium or hard. 85 names for 68 countries in 64 languages, with a Latin spelling under every other script.',
  demonyms: 'What do you call someone from Naples? Neapolitan, not Nepalese. Name the people of 195 cities, regions and countries, from Venetian and Mancunian to Haligonian, Porteño and I-Kiribati. Pick from four believable answers, some of them real words for somewhere else, or type it for double points. Ten right before three strikes wins, on easy, medium or hard. Every answer is checked against Wikidata, Wikipedia and Wiktionary.',
  statclash: 'Two countries, one question: which has the bigger population or area?',
  prideroulette: 'Name pride flags from four choices, ten in a round or the whole set. A wrong answer doesn\'t end the round: play to the last flag and see your score.',
  language: 'Read a sentence and pick which of 88 languages it is written in, from easy to extreme.',
  spoken: 'Each round is a pie chart of one country\'s languages, from its latest census or survey, with the year it comes from: German 62%, French 23%, Italian 8%. Name the country, from four choices or typed for double points. Easy and medium name the languages; hard shows only their families, from Romance and Bantu to Turkic and Austronesian. Ten right before three strikes wins. 100 countries, and every pie names its source.',
  whosearms: 'Each round shows a country\'s coat of arms, emblem or seal, the one it uses today, and you name the country: from four well-known countries on easy, from four countries of one region on medium, or typed on hard. Ten rounds, with a best score for each difficulty. After every answer you see the country\'s flag beside the arms, what they\'re called and their history in the Codex.',
  realorbot: 'Swipe to decide whether a flag is real or an AI-generated fake.',
  twotruths: 'Three statements about a country. Two are true. Spot the lie.',
  deadoralive: 'Is this country still around, or has it vanished from the map?',
  lineage: "Trace a flag's family tree through the flags that came before it.",
  timeline: "Put a country's historical flags in the order they were used.",
  gauntlet: 'Name every flag in the world in one run with a single life.',
  challenge: 'Master the flags of states, provinces and regions, country by country.',
  flagle: 'A daily flag puzzle in the style of Wordle, with six guesses.',
  capitalmatch: 'Match each flag to its capital city.',
  higherlower: 'Which is more common among the world\'s flags: red or a star, vertical stripes or flags from Africa? Pick the one that covers more countries and keep the streak going.',
  oddborder: "Spot the country that isn't a neighbor.",
  describeit: 'Guess the flag from a written description.',
  uscityflags: 'Name the American city from its flag.',
  atlas: 'Explore a real world map printed between 1784 and 2015, read its borders and place names, and guess the year it was made.',
  progressmap: 'Watch the world map light up as you master each country.',
  substats: 'See your mastery of regional flags continent by continent.',
}

// A game on /games/ (and under "More games like this" on a game's page): the
// card links to its page (the title's link covers the card), with a Play
// pill straight into the app on top. On /games/ it shows a small copy of the
// game's share card (public/og/game-thumbs, from scripts/og/game-thumbs.mjs).
const gameItem = (e, text, { thumb = false } = {}) => {
  const title = (thumb && PAGE_TITLE[e.id]) || e.title
  return `<div class="game${thumb ? ' has-thumb' : ''}">
  ${thumb ? `<img class="gthumb" src="/og/game-thumbs/${esc(e.id)}.webp" alt="" width="240" height="141" loading="lazy" decoding="async" />` : ''}
  <h3><a href="${pageOf(e.id)}">${esc(title)}</a></h3><a class="play" href="/?play=${esc(e.id)}" aria-label="${verb(e)} ${esc(title)}">${verb(e)}</a>
  <p>${esc(text)}</p>
</div>`
}
const groupOf = e => e.sandbox ? 'More games' : e.group
const verb = e => APP_CATEGORY[e.id] ? 'Open' : 'Play'

function gamesPage() {
  const games = GAMES
  const shelves = [...SHELVES.filter(s => games.some(e => shelfOf(e) === s)), ...new Set(games.map(shelfOf).filter(s => !SHELVES.includes(s)))]
  const desc = e => GAME_DESC[e.id] ?? e.subtitle
  const body = `
<div class="crumbs"><a href="/">Home</a> › Games</div>
<h1>Every Globalio game</h1>
<p class="lead">Globalio has ${games.length} games for learning flags and geography, plus ${TOOLS.length} tools. All of
them are free and none of them need an account. Tap a game to see how it plays, or Play to jump straight in.</p>
${jumpList([...shelves.map(s => [slug(s), `${s} · ${games.filter(e => shelfOf(e) === s).length}`]), ['tools', `Tools · ${TOOLS.length}`]], 'Jump to')}
${shelves.map(s => `
<h2 id="${slug(s)}">${esc(s)}</h2>
<p class="muted shelf-note">${SHELF_INTRO[s] ?? ''}</p>
<div class="games">
${games.filter(e => shelfOf(e) === s).sort(byShelfOrder).map(e => gameItem(e, desc(e), { thumb: true })).join('\n')}
</div>`).join('\n')}
<h2 id="tools">Tools</h2>
<p class="muted">Not games: name a flag you meet in the wild, see the flags other players made, or read about the latest flag changes.</p>
<div class="games">
${TOOLS.map(e => gameItem(e, desc(e), { thumb: true })).join('\n')}
</div>
<a class="cta" href="/">Open Globalio</a>
`
  return page({
    title: `${games.length} free flag and geography games | Globalio`,
    description: `Every Globalio game in one place: flag quizzes, drawing and coloring games, border and map puzzles, history and language games. Free, no sign-up.`,
    canonical: `${ORIGIN}/games/`,
    jsonLd: [
      crumbs([['Home', '/'], ['Games', '/games/']]),
      {
        '@context': 'https://schema.org', '@type': 'ItemList', name: 'Globalio games and tools',
        numberOfItems: games.length + TOOLS.length,
        itemListElement: [...games, ...TOOLS].map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.title, url: `${ORIGIN}${pageOf(e.id)}` })),
      },
    ],
    body,
  })
}

// ── one page per game and tool: /play/<id>/ ──────────────────────────────────
// What a shared result links to once PLAY_PAGES_LIVE is on (src/utils/
// resultShare.ts): the game's own title, description and share card, then
// how to play it and a Play now link into the app (a plain link, no redirect).
const cap = s => s[0].toUpperCase() + s.slice(1)
// "Flagle: guess the flag in six tries"; "Whose Arms? Name the country …".
const headline = e => /[?!]$/.test(e.title) ? `${e.title} ${cap(GAME_PAGES[e.id].tagline)}` : `${e.title}: ${GAME_PAGES[e.id].tagline}`
// The link from a /play/ page to its fuller landing page.
const LANDING_MORE = {
  flagstudio: ['flag maker page', ', with examples and answers to common questions'],
  flagidentifier: ['flag identifier page', ', with every country flag listed by layout, symbol and color'],
  flagnews: ['Flag news page', ', with every story in full'],
}
// Not games, as structured data (and "Open", not "Play"): the maker, the
// identifier and the two tools for reading and browsing.
const APP_CATEGORY = { flagstudio: 'DesignApplication', flagidentifier: 'ReferenceApplication', flagmap: 'ReferenceApplication', flagnews: 'ReferenceApplication', explore: 'EntertainmentApplication' }

// Three or four games to try next: the game's own shelf first, starting after
// it in the registry so neighbours don't all list the same few, then games of
// the same colour, then the hand-picked favourites. Tools list tools too.
function relatedTo(e) {
  const order = x => REGISTRY.indexOf(x)
  const after = xs => [...xs.filter(x => order(x) > order(e)), ...xs.filter(x => order(x) < order(e))]
  const pool = (e.tool ? [...GAMES, ...TOOLS] : GAMES).filter(x => x.id !== e.id)
  const picks = after(pool.filter(x => groupOf(x) === groupOf(e) && x.tool === e.tool)).slice(0, 4)
  for (const more of [x => x.accent === e.accent, x => x.featured])
    for (const x of after(pool.filter(more))) if (picks.length < 4 && !picks.includes(x)) picks.push(x)
  return picks
}

// A game's guide (scripts/game-guides.mjs): each section is a heading, then
// paragraphs (strings), bulleted lists (arrays), numbered steps ({ steps }) and
// questions and answers ({ faq }).
const guideBlock = b => typeof b === 'string' ? `<p>${esc(b)}</p>`
  : Array.isArray(b) ? `<ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
  : b.steps ? `<ol>${b.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
  : b.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')
// The guide's own sections. GAME_PAGES[id].how, the short version, goes into
// the page description; the guide says it in full, so the page doesn't repeat
// it. The three games with a landing page of their own have no guide here and
// show the short version instead.
const guideHtml = g => g.map(([h, ...blocks]) => `<h2>${esc(h)}</h2>\n${blocks.map(guideBlock).join('\n')}`).join('\n')

// Real screenshots of a game or tool, shown on its page in place of the share
// card (which stays its og:image): files in public/play/<id>/, as
// [file, alt, width, height, caption]. Taken from a production build at desktop size.
const GAME_SHOTS = {
  flagmap: [
    ['globe.webp', 'Flag Map\'s globe at the world level, facing Europe, Africa and western Asia: every country covered by its own flag, Russia\'s white, blue and red stripes stretched across it, with the Fill / Label and Map / Globe switches below', 900, 1000,
      'The world level on the globe, the view Flag Map opens on.'],
    ['rhein-sieg-kreis.webp', 'Flag Map zoomed into Germany, North Rhine-Westphalia and the Rhein-Sieg-Kreis: each of the district\'s towns and municipalities shown in its own flag, with Cologne\'s flag among the neighboring districts around it', 900, 1000,
      'Germany › Nordrhein-Westfalen › Rhein-Sieg-Kreis, three taps in: the district\'s towns in their own flags.'],
  ],
}

function gamePage(e) {
  const p = GAME_PAGES[e.id]
  const url = `/play/${e.id}/`
  const landing = LANDING[e.id]
  const open = verb(e)
  const card = gameCard(e.id)
  const desc = GAME_DESC[e.id] ?? e.subtitle
  const shots = GAME_SHOTS[e.id]
  const related = relatedTo(e)
  const app = APP_CATEGORY[e.id]
  const body = `
<div class="crumbs"><a href="/">Home</a> › <a href="/games/">Games</a> › ${esc(e.title)}</div>
<div class="eyebrow">${esc(e.tool ? 'Free tool' : shelfOf(e) === 'More games' ? 'Free game' : `${shelfOf(e)} · free game`)}</div>
<h1>${esc(headline(e))}</h1>
<p class="lead">${esc(desc)}</p>
<p class="open-app"><a class="cta" href="/?play=${esc(e.id)}">${open} now</a><span class="muted small">Free in your browser, with no sign-up.</span></p>
${shots ? `<div class="shots">\n${shots.map(([file, alt, w, h, caption], i) => `<figure><img class="shot" src="${url}${file}" alt="${esc(alt)}" width="${w}" height="${h}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} /><figcaption class="small muted">${esc(caption)}</figcaption></figure>`).join('\n')}\n</div>`
  : card ? `<img class="shot art" src="/og/games/${esc(e.id)}.jpg" alt="${esc(`${e.title}: ${cap(p.tagline)}`)}" width="1200" height="630" fetchpriority="high" />` : ''}
${GAME_GUIDES[e.id] ? guideHtml(GAME_GUIDES[e.id]) : `<h2>${app ? 'How it works' : 'How to play'}</h2>\n<p>${esc(p.how)}</p>`}
${landing ? `<p>More on the <a href="${landing}">${LANDING_MORE[e.id][0]}</a>${LANDING_MORE[e.id][1]}.</p>` : ''}
<h2>${e.tool ? 'More to try' : `More games like ${esc(e.title)}`}</h2>
<div class="games related">
${related.map(x => gameItem(x, `${cap(GAME_PAGES[x.id].tagline)}${/[?!]$/.test(GAME_PAGES[x.id].tagline) ? '' : '.'}`)).join('\n')}
</div>
<p>Or browse <a href="/games/">all ${GAME_COUNT} games</a>.</p>
<a class="cta" href="/?play=${esc(e.id)}">${open} ${esc(e.title)}</a>
`
  const title = [`${headline(e)} | Globalio`, `${e.title} | Globalio`].find(t => t.length <= 65) ?? `${e.title} | Globalio`
  return page({
    title,
    // The description, then how to play, cut at a sentence: some descriptions
    // on /games/ are a single short line.
    description: clip(`${desc} ${p.how}`),
    canonical: `${ORIGIN}${landing ?? url}`,
    ogImage: card,
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': app ? 'WebApplication' : ['VideoGame', 'WebApplication'],
        name: e.title,
        description: desc,
        url: `${ORIGIN}${url}`,
        ...(card ? { image: card } : {}),
        ...(shots ? { screenshot: shots.map(([file]) => `${ORIGIN}${url}${file}`) } : {}),
        genre: p.genre,
        inLanguage: 'en',
        isAccessibleForFree: true,
        applicationCategory: app ?? 'GameApplication',
        operatingSystem: 'Any (web browser)',
        ...(app ? {} : { gamePlatform: 'Web browser' }),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: PUBLISHER,
        potentialAction: { '@type': app ? 'UseAction' : 'PlayAction', target: `${ORIGIN}/?play=${e.id}` },
      },
      crumbs([['Home', '/'], ['Games', '/games/'], [e.title, url]]),
    ],
  })
}


// ── flag maker: /flag-maker/ ─────────────────────────────────────────────────
// The landing page for Flag Studio, so "flag maker" searches find it. The
// studio itself lives in the app at /?play=flagstudio.
const STUDIO_URL = '/?play=flagstudio'
const FLAG_MAKER_FAQ = [
  ['Is it free?', 'Yes. No account needed, and every download size is free.'],
  ['Can I use the flags I make?', 'Yes, they\'re yours: games, stories, school projects, clubs. Real national emblems can have legal limits, so keep those to creative and fictional flags.'],
  ['Does it work on a phone?', 'Yes. The flag stays on top with the tools underneath, and you can pinch to resize and rotate a symbol.'],
  ['Where are my flags saved?', 'On your own device, automatically, under My flags. Nothing is uploaded unless you share a link.'],
  ['How do I share a flag?', 'Tap Share to copy a link that holds the whole design, or download a PNG, an SVG or a nation card.'],
  ['Can I start from a real country\'s flag?', `Yes. All ${FLAGS.length} country flags are templates, at their official proportions.`],
]

function flagMakerPage() {
  const tile = (big, small) => `<div class="tile"><b>${big}</b><span>${small}</span></div>`
  const body = `
<div class="crumbs"><a href="/">Home</a> › Flag maker</div>
<p class="eyebrow">Free flag maker</p>
<h1>Make your own flag</h1>
<p class="lead">Start from any country's flag or a blank layout, change anything, and download it. Free, no sign-up.</p>
<a class="cta" href="${STUDIO_URL}">Open Flag Studio</a>
<img class="shot" src="/flag-maker/studio.jpg" alt="Flag Studio with a blue and gold striped flag, a laurel wreath and a red star" width="1200" height="716" fetchpriority="high" />

<h2>How it works</h2>
<div class="how">
  <div><b>1 · Pick</b><span>A real flag, a blank layout, or Random</span></div>
  <div><b>2 · Tap</b><span>Any part to recolor it</span></div>
  <div><b>3 · Add</b><span>Stars, suns, crests and emblems</span></div>
  <div><b>4 · Save</b><span>PNG, SVG, a link or a nation card</span></div>
</div>

<h2>Start with a layout</h2>
<p>Most of the world's flags are built on a handful of layouts, and Flag Studio starts you on one of them:
a plain field, two halves, a horizontal or vertical tricolor like Germany's or Italy's, a Nordic cross
like Sweden's, a centered cross like Switzerland's, a diagonal saltire like Scotland's, a box in the
upper corner by the pole (the canton), a triangle at the hoist, a diagonal band, four quarters, a disc in
the middle like Japan's, a border, or two to nine stripes. Drag the grips on the flag's edge to make a
stripe wider or narrower, and slide a cross's bars thicker or thinner. You can also set the shape of the
whole flag, from Switzerland's square to the long 10:19 of the United States, or start from any real
country's flag and change it.</p>

<h2>Add symbols and emblems</h2>
<p>The symbol on a flag is called a charge. Add stars, suns, moons, crosses, leaves and laurel wreaths,
whole star patterns such as the Southern Cross or a ring of stars like the European flag, a national
emblem, a coat of arms, or another flag in the upper corner the way Australia carries the Union Jack.
Drag a symbol to move it, pinch or pull its handles to resize and turn it, and use Mirror to put a
flipped copy on the other side. You can also upload a logo or a crest you drew yourself; pictures stay
on your device.</p>

<h2>Pick the colors</h2>
<p>Tap any part of the flag to recolor it, or pick a color that changes every part painted in it at
once. Shuffle tries new combinations of the colors you haven't locked, so you can keep a red you like
and let the rest change. Real flags mostly use a few strong, contrasting colors: reroll a part and it
gets a new color that stands out against what it touches, and the design check tells you when a flag
has too much detail to read from a distance.</p>

<h2>Made in Flag Studio</h2>
<p>Three nations made in the studio, and what each one does well. Aldmere keeps its field to blue and
gold stripes, so a laurel wreath and a single red star carry the eye. Norhaven borrows the Nordic cross, so it reads as a northern country at a glance, and
adds a gold crescent and star. Solenna sets a red triangle against black and gold at the hoist, where
Jordan and the Czech Republic put theirs, and gives it a gold sun.</p>
<div class="cards">
  <img src="/flag-maker/aldmere.jpg" alt="Nation card for the Kingdom of Aldmere: blue and gold stripes with a laurel wreath and a red star" width="1200" height="630" loading="lazy" />
  <img src="/flag-maker/norhaven.jpg" alt="Nation card for the Free State of Norhaven: a green flag with a white Nordic cross and a gold crescent and star" width="1200" height="630" loading="lazy" />
  <img src="/flag-maker/solenna.jpg" alt="Nation card for the Republic of Solenna: black and gold with a red hoist triangle and a gold sun" width="1200" height="630" loading="lazy" />
</div>

<h2>What's inside</h2>
<div class="tiles">
  ${tile(FLAGS.length, 'country flags to start from, at their real shape')}
  ${tile(EMBLEM_COUNT, 'national emblems, like Albania\'s eagle')}
  ${tile(SYMBOL_COUNT, 'symbols: stars, suns, maple leaf, laurel')}
  ${tile('2–9', 'stripes, horizontal or vertical, any width')}
  ${tile('4K', 'PNG downloads, plus SVG')}
  ${tile('0', 'accounts needed. Saved on your device')}
</div>

<h2>Five rules of a good flag</h2>
<div class="rules">
  <div><b>Keep it simple</b><span>A child could draw it from memory.</span></div>
  <div><b>Give it meaning</b><span>Every color and symbol stands for something.</span></div>
  <div><b>Two or three colors</b><span>Contrasting, so it reads from far away.</span></div>
  <div><b>No lettering or seals</b><span>Both blur on a flag in the wind.</span></div>
  <div><b>Be distinctive</b><span>Chad and Romania show how easily flags clash.</span></div>
</div>
<p>These five principles are the ones vexillologists, the people who study flags, keep coming back to.
A flag is seen from far away, moving, often only for a moment, so it has to work as a simple shape. A
good test is to draw it at the size of a postage stamp: if it still makes sense, it will work on a pole.
Meaning matters because people fly a flag that says something about them, but the meaning can sit in
the colors and one symbol rather than in a crowded scene. Lettering and seals are the most common
mistake on American state flags, where a seal on a blue field makes many of them hard to tell apart.
And a new flag should not be mistaken for an old one: check what already exists before you settle on
three stripes.</p>
<p class="small muted">Flag Studio's design check tests your flag against these and finds the real flag it looks most like. See how real countries did it on the <a href="/flags/">country flag pages</a>.</p>

<h2>Save, download and share</h2>
<p>Every flag you save goes to My flags, on your device and in your account if you have one. Download a
PNG from 600 pixels wide up to 4K, or an SVG that stays sharp at any size for printing. A nation card
puts your flag beside its name and motto, ready to post. Share makes a link that holds the whole design,
so whoever opens it sees your flag and can remix it. Wave it to see it fly on a flagpole or in a line-up
of real flags, and post one flag a week to Explore, where other players can see it and like it.</p>

<h2>Ideas</h2>
<p class="chips"><span>A fantasy kingdom</span><span>Your state or city, redesigned</span><span>A sports team or club</span><span>A school project</span><span>Your family</span><span>A tabletop campaign</span></p>

<h2>Questions</h2>
<div class="faq">
${FLAG_MAKER_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div>
<a class="cta" href="${STUDIO_URL}">Make your flag</a>
<p class="small muted">Then test yourself on the real ones in <a href="/games/">${GAME_COUNT} flag games</a>.</p>
`
  return page({
    title: 'Flag Maker: Make Your Own Flag Free | Globalio',
    description: `Free flag maker. Start from any of ${FLAGS.length} country flags or a blank layout, recolor anything, add stars and emblems, and download a PNG or SVG. No sign-up.`,
    canonical: `${ORIGIN}/flag-maker/`,
    ogImage: `${ORIGIN}/flag-maker/aldmere.jpg`,
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Flag Studio', url: `${ORIGIN}${STUDIO_URL}`,
        applicationCategory: 'DesignApplication', operatingSystem: 'Any (web browser)',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: 'A free flag maker: start from any country flag or a blank layout, recolor it, add symbols and emblems, and download or share it.',
      },
      crumbs([['Home', '/'], ['Flag maker', '/flag-maker/']]),
      {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: FLAG_MAKER_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
    body,
  })
}

// ── flag identifier: /flag-identifier/ ───────────────────────────────────────
// The landing page for the Flag Identifier, so "what flag is this" searches
// find it, plus static lists of flags by design (from the tool's own data,
// src/data/flagIdentify.ts) that link to every country page. The tool itself
// lives in the app at /?play=flagidentifier.
const IDENTIFIER_URL = '/?play=flagidentifier'
const IDENTIFIER_FAQ = [
  ['How does it work?', 'Answer up to four questions: what kind of flag you think it is, its layout, its colors and anything on it, like stars, a sun or a coat of arms. Every flag is ranked by how well it fits, and the list is there at every step.'],
  ['What if I remember a color wrong?', 'It still shows up. Flags are ranked, not filtered: one wrong color or detail moves a flag into the "close" list instead of hiding it, and light blue for blue only counts half.'],
  ['Which flags can it find?', `${IDENTIFY_ALL.length.toLocaleString('en-US')} of the 37,000+ flags in the Codex so far: all ${FLAGS.length} country flags, plus ${(IDENTIFY_ALL.length - FLAGS.length).toLocaleString('en-US')} more: US states, Canadian provinces, Japanese prefectures and other states and regions, city flags from around the world, historical flags like the Soviet Union's, pride flags, the flags of hundreds of peoples, separatist movements, micronations and international organizations. More are added category by category.`],
  ['What if I don\'t know what kind of flag it is?', 'Leave it on "Not sure". If you do pick a kind, say a pride flag or a US state, those flags come first, and every other flag that fits is still listed below, in case it was something else.'],
  ['Is it free?', 'Yes. No account needed, and nothing you pick leaves your device.'],
]

function cards(codes) {
  return `<div class="grid">
${codes.map(c => BY_CODE.get(c)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name))
    .map(f => `<a class="card" href="/flags/${slug(f.code)}/">${img(f.flagUrl, `Flag of ${f.name}`)} ${esc(f.name)}</a>`).join('\n')}
</div>`
}

function identifierPage() {
  const withLayout = id => IDENTIFY_FLAGS.filter(e => e.layouts.includes(id)).map(e => e.code)
  const withDetail = id => IDENTIFY_FLAGS.filter(e => e.details.includes(id)).map(e => e.code)
  const layoutLists = [
    ['nordic', 'Flags with a Nordic cross', 'A cross set towards the pole, the mark of the Nordic countries.'],
    ['cross', 'Flags with a cross', 'Any cross that spans the flag or sits in the middle of it.'],
    ['saltire', 'Flags with a diagonal cross', 'An X from corner to corner, called a saltire.'],
    ['hoist', 'Flags with a triangle at the hoist', 'A triangle on the side by the pole, often beside stripes.'],
    ['chevron', 'Flags with a chevron or Y', 'A V, arrowhead or Y shape pointing into the flag.'],
    ['diagonal', 'Flags with a diagonal band', 'A band or split running from one corner to the other.'],
    ['unionjack', 'Flags with the Union Jack', 'The British flag, whole or in the corner.'],
    ['canton', 'Flags with a box in the corner', 'A rectangle in the top corner by the pole, called a canton.'],
    ['disc', 'Flags with a circle in the middle', 'A disc at or near the center.'],
    ['border', 'Flags with a border', 'A frame of another color around the edge.'],
    ['diamond', 'Flags with a diamond', 'A diamond shape on the field.'],
    ['quartered', 'Flags in four quarters', 'Split into four blocks of color.'],
    ['split', 'Flags split in two', 'Two halves of color, across, down or on the diagonal.'],
    ['plain', 'Flags in one color with a symbol', 'A single-color field with something on it.'],
    ['vstripes', 'Flags with vertical stripes', 'Bands that run from top to bottom.'],
  ]
  const detailLists = [
    ['sun', 'Flags with a sun'], ['crescent', 'Flags with a crescent moon'], ['star', 'Flags with stars'],
    ['animal', 'Flags with a bird or animal'], ['plant', 'Flags with a plant, leaf or tree'], ['weapon', 'Flags with a weapon'],
    ['crown', 'Flags with a crown'], ['writing', 'Flags with writing'], ['map', 'Flags with a map'],
    ['emblem', 'Flags with a coat of arms or emblem'], ['manystripes', 'Flags with five or more stripes'],
  ]
  // Colour sets several flags share exactly (main colours, as a person would name them).
  const colourName = id => ID.COLOURS.find(c => c.id === id).label.split(' or ')[0].toLowerCase()
  const ORDER = ['red', 'maroon', 'pink', 'white', 'blue', 'lightblue', 'purple', 'green', 'yellow', 'orange', 'brown', 'grey', 'black'] // as people say them
  const sets = new Map()
  for (const e of IDENTIFY_FLAGS) {
    const key = [...new Set(e.colors.map(c => c.split('|')[0]))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join('+')
    sets.set(key, [...(sets.get(key) ?? []), e.code])
  }
  const colourLists = [...sets].filter(([, codes]) => codes.length >= 5).sort((a, b) => b[1].length - a[1].length)
    .map(([key, codes]) => {
      // "Red, white and blue", but "blue and white": white follows red, else comes last.
      const ids = key.split('+')
      if (!ids.includes('red') && ids.includes('white')) ids.push(...ids.splice(ids.indexOf('white'), 1))
      const words = ids.map(colourName)
      return [`${words.length < 2 ? words[0] : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`} flags`, codes]
    })
    .map(([t, codes]) => [t[0].toUpperCase() + t.slice(1), codes])
  const nepal = withLayout('shape').map(c => BY_CODE.get(c)?.name)

  const body = `
<div class="crumbs"><a href="/">Home</a> › Flag identifier</div>
<p class="eyebrow">Free flag identifier</p>
<h1>Flag identifier</h1>
<p class="lead">Saw a flag and don't know whose it is? Describe it: its layout, its colors and anything
on it, like a star or a sun. Globalio lists every flag that fits, best match first: countries, US states and
provinces, cities, historical flags, pride flags, regional movements and more.</p>
<a class="cta" href="${IDENTIFIER_URL}">Identify a flag</a>

<h2>How it works</h2>
<div class="how">
  <div><b>1 · Kind</b><span>A country, a state, a city, a pride flag… or not sure</span></div>
  <div><b>2 · Shape</b><span>Stripes, a cross, a triangle at the pole…</span></div>
  <div><b>3 · Colors</b><span>Every color you remember</span></div>
  <div><b>4 · Details</b><span>Stars, a sun, a coat of arms, a fleur-de-lis, writing</span></div>
  <div><b>5 · Matches</b><span>Every flag that fits, best first</span></div>
</div>
<p>It ranks rather than filters, so one color remembered wrong doesn't hide the answer: that flag moves to
a list of close matches instead. You can open the list after any question and change any answer.</p>

<h2>Flags by layout</h2>
<p class="muted">Every country flag with each layout. Tap a flag for its meaning and history.</p>
${layoutLists.map(([id, title, note]) => {
  const codes = withLayout(id)
  return `<h3 class="sub">${esc(title)} <span class="muted count">(${codes.length})</span></h3>
<p class="small muted">${esc(note)}</p>
${cards(codes)}`
}).join('\n')}
<p>${esc(list(nepal))} ${nepal.length === 1 ? 'is the only country whose flag is' : 'have flags that are'} not a rectangle.</p>

<h2>Flags by symbol</h2>
<p class="muted">Symbols you can see on the flag itself, not only inside a coat of arms.</p>
${detailLists.map(([id, title]) => {
  const codes = withDetail(id)
  return codes.length ? `<h3 class="sub">${esc(title)} <span class="muted count">(${codes.length})</span></h3>
${cards(codes)}` : ''
}).join('\n')}

<h2>Flags by color</h2>
<p class="muted">Flags whose main colors are exactly these, as you'd name them (a small emblem's colors don't count).</p>
${colourLists.map(([title, codes]) => `<h3 class="sub">${esc(title)} <span class="muted count">(${codes.length})</span></h3>
${cards(codes)}`).join('\n')}

<h2>Questions</h2>
<div class="faq">
${IDENTIFIER_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div>
<a class="cta" href="${IDENTIFIER_URL}">Identify a flag</a>
<p class="small muted">Know them all already? Test yourself in <a href="/games/">${GAME_COUNT} flag games</a>.</p>
`
  return page({
    title: "Flag Identifier: find any flag by its colors and shapes | Globalio",
    description: clip(`Saw a flag you can't name? Describe its layout, colors and symbols and see which of ${IDENTIFY_ALL.length.toLocaleString('en-US')} country, state, city, historical and pride flags fit, best match first.`),
    canonical: `${ORIGIN}/flag-identifier/`,
    ogImage: gameCard('flagidentifier'),
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Flag Identifier', url: `${ORIGIN}${IDENTIFIER_URL}`,
        applicationCategory: 'ReferenceApplication', operatingSystem: 'Any (web browser)',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: 'Describe a flag by its layout, colors and symbols and see which country, state, city, historical, pride and regional flags fit, best match first.',
      },
      crumbs([['Home', '/'], ['Flag identifier', '/flag-identifier/']]),
      {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: IDENTIFIER_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
    body,
  })
}

// ── about, contact, 404 ──────────────────────────────────────────────────────
const totalSubs = [...SUBREGIONS.values()].flat().filter(s => s.flagUrl && !s.noFlag && !s.groupHeader).length
// Every flag in Globalio: the Mega Codex wall (countries, regions, historical,
// identity, cities…) plus Flag Map's counties and towns. Rounded down to the
// thousand, so it never claims more than the data holds (a few cities are in both).
const { CODEX_COUNTS, LOCAL_COUNTS } = await import(path.join(ROOT, 'src/data/codexCounts.ts'))
const allFlags = Math.floor((CODEX_COUNTS.mega + LOCAL_COUNTS.flags - CODEX_COUNTS.cities) / 1000) * 1000

function aboutPage() {
  const body = `
<div class="crumbs"><a href="/">Home</a> › About</div>
<div class="about-head">
<img src="/logo.png" alt="The Globalio globe" width="96" height="96" />
<div><h1>About Globalio</h1><p class="byline np">Started in 2026 · updated every week, see <a href="/whats-new/">What's new</a></p></div>
</div>
<p class="lead">Globalio is a free flag and geography game made by Sean Joudrie.</p>
<p class="about-support np"><a class="cta" href="https://ko-fi.com/globalio" target="_blank" rel="noopener">Support Globalio on Ko-fi</a><span>It's free and stays free. A tip helps keep it running.</span></p>
<section class="about-me" aria-labelledby="sean">
<picture>
<source srcset="/about/sean.webp" type="image/webp" />
<img src="/about/sean.jpg" alt="Sean Joudrie, creator of Globalio" width="180" height="240" decoding="async" />
</picture>
<h2 id="sean">Hi, I'm Sean Joudrie</h2>
<p>I'm from Boston, Massachusetts, and for as long as I can remember I've been drawn to flags and geography. I remember getting a puzzle in kindergarten where every piece was a different U.S. state, and it put into perspective just how big the world is, and how unique every little place in it can be. Later, flipping through the hand-me-down books and almanacs I was given, I'd find pages of banners from every kind of country, and they opened my mind to a world far beyond my own.</p>
<p>I think flags matter more than we realize. A flag is often the very first impression you get of a country, and it's fascinating how much history, meaning and symbolism can live in just three stripes. To me, flags are one of the best forms of design, maybe even of art, because they hold so much in so little space: emotion, symbolism, ideas. They sit at a perfect intersection of graphic design, color theory, history, anthropology, psychology and sociology. In a way, they capture what it's like to be human, because there's nothing more raw than pure color. I don't mean to throw around big words or sound pretentious, but there really are that many angles to look at a flag from, and that much you can learn from just a few colors and shapes.</p>
<p>Most flags follow rules about what makes a good design, but I love that some of the best ones break all of them. Venice and Nepal are two of my favorites. It's a medium where you can succeed by the book or completely against it.</p>
<p>Flags also tell stories. Look at them over time and you can watch values change: morals, identity, taste. They're a reflection of us. Ideas are timeless, and a flag is almost an idea given a face, whether that idea is a country, a city or a movement. On a phone screen we only ever see a small rectangle, but in real life a flag is cinematic. There's a reason flags appear in so many monuments and paintings. Picture one being raised in the morning, at the Olympics or after a battle, carried by the wind in the sunlight. It's hard to put into words how cool that is.</p>
<p>People love their flags. A good flag, whether it belongs to a city, a state or a country, is one people want to fly. And flags aren't only for countries: there's a flag for every kind of people. Whoever you are, there's a flag for you, a bright symbol of the people who love you.</p>
</section>
<h2 id="why">Why I built Globalio</h2>
<p>When I got back from my time in the Army, I started teaching myself software design. All I wanted at first was a Codex of every flag in the world. Then I wanted their states and provinces, then their historical flags, then the countries that no longer exist. There were so many angles I wanted to explore that I decided to build the world's best online archive of flags, all in one place, where anyone could explore it. From there I made games out of the different ways I enjoy flags: memory, recognition, and a flag designer to create your own. To learn, to meet, to connect, and to bring people together: that's what I wanted.</p>
<p>Knowing the story behind someone's flag is a surprisingly useful skill. You'd be amazed how quickly it opens the door to connecting with them. Maybe I'm just really into the psychology of color, but to me, if you take any tricolor and flip it upside down, it has a different feel: similar, but with a different set of emotions. It's incredible what three colors can do.</p>
<p>So I set out to make it. I know there are others out there who love flags as much as I do. The Polandball community, where flags stand in for their countries, is proof of that. If Globalio brings in people who want to learn, create or explore, then I've found my people, and I hope you find each other too. There's so much richness of culture in every detail of our communities, and I hope you discover some of it for yourself.</p>
<h2 id="feedback">Help shape it</h2>
<p>I'd love to hear what you think. I want Globalio to keep growing and changing, and I want you to be part of that. If you have an idea, or spot something I should fix, tell me at <a href="mailto:${CONTACT_EMAIL}?subject=Globalio">${CONTACT_EMAIL}</a>. There's a lot I still plan to improve. It's a one-man operation, but I love working on it, and I can't wait to see where it goes. Thank you for coming by.</p>
<h2 id="today">Globalio today</h2>
<p>Globalio holds more than ${allFlags.toLocaleString('en')} flags: all ${FLAGS.length} countries, ${totalSubs.toLocaleString('en')} state, province and regional
flags, ${LOCAL_COUNTS.flags.toLocaleString('en')} county, city and town flags, ${HISTORICAL_FLAGS.length} historical states and empires, and ${IDENTITY_FLAGS.length} identity flags, including pride
flags, indigenous and ethnic flags, separatist movements and micronations.</p>
<ul class="stats np">
  <li><b>${allFlags.toLocaleString('en')}+</b>flags in all</li>
  <li><b>${FLAGS.length}</b>countries</li>
  <li><b>${totalSubs.toLocaleString('en')}</b>regional flags</li>
  <li><b>${LOCAL_COUNTS.flags.toLocaleString('en')}</b>county, city and town flags</li>
  <li><b>${HISTORICAL_FLAGS.length}</b>historical states</li>
  <li><b>${IDENTITY_FLAGS.length}</b>identity flags</li>
  <li><b>${GAME_COUNT}</b>games</li>
</ul>
<p>Every entry was researched by hand, cross-checking Wikipedia, Wikimedia Commons, official
government websites and the flag community to find the correct, current version of each flag,
and to write a short description of what it means and where it came from.</p>
<h2>What you can do here</h2>
<p><b><a href="/games/">Play ${GAME_COUNT} games.</a></b> Quizzes, drawing and coloring games,
lookalike spotting, map and border puzzles, a language game and daily challenges. Each one teaches
something different.</p>
<p><b>Read the archive.</b> Every <a href="/flags/">country page</a> tells the story of that country's flags
through history. The <a href="/historical/">historical</a> and <a href="/identity/">identity</a> archives cover
flags you won't find on a list of countries.</p>
<p class="btnrow np"><a class="cta" href="/">Play</a><a class="btn2" href="/flags/">Browse flags</a><a class="btn2" href="/whats-new/">What's new</a></p>
<h2 id="accuracy">How the archive is made</h2>
<p>Each country page brings together the current flag, a note on what its colors and symbols mean, the
flags that flew there before it, the historical states that once covered its land, its territories and
its regional flags. The descriptions are written for Globalio, and facts are checked against Wikipedia,
Wikimedia Commons and official government sources. Where a meaning is only traditional or popular rather than official, the page says so.</p>
<p>Flag images come from Wikimedia Commons and are served from Globalio's own server, so pages load
quickly and don't break when a file is renamed upstream. The archive grows every month; the
<a href="/whats-new/">what's new</a> page lists each change.</p>
<h2>Difficult flags</h2>
<p>A few historical flags are hate symbols today. They appear only in their historical context, as the
<a href="/historical/#difficult-flags">historical flags page explains</a>. Identity and separatist flags are described, not endorsed.</p>
<h2>Languages</h2>
<p>The app can also be played in ${esc(list(OFFERED.filter(l => l.code !== 'en').map(l => LANGUAGE_IN_ENGLISH[l.code] ?? l.name)))}.
The translations were made with care, with help from AI, and are still being checked; some facts and games
are in English while they are translated. The archive pages, like this one, are in English. Change the language
in the app under Settings → Language, where each translation has a note in its own language and a link to report
a mistake.</p>
<h2>Free to play</h2>
<p>Every game is free and needs no account: open Globalio and play. Without an account, your progress is saved
only in your own browser. If you like, you can make a free account (with your email or Continue with Google) to
keep your progress the same on every device, claim a username with a public profile, add friends and post flags
you make in Flag Studio to Explore. You can delete the account at any time under Settings → Your progress.</p>
<p>Ads from Google help cover Globalio's running costs. The <a href="/privacy.html">privacy policy</a> explains what an account stores, what the ads and analytics
use, and how to delete your data.</p>
<div class="mistake"><p><b>Spot a mistake?</b> We do our best to get every flag, name and date right, but we're not an
official reference and mistakes can slip through. Email <a href="mailto:${CONTACT_EMAIL}?subject=Globalio%20correction">${CONTACT_EMAIL}</a> and we'll fix it.</p></div>
`
  return page({
    title: 'About Globalio: who makes it and how',
    description: 'Globalio is a free flag and geography game by Sean Joudrie, covering country, regional, historical and identity flags, and how the archive is researched.',
    canonical: `${ORIGIN}/about/`,
    jsonLd: [
      crumbs([['Home', '/'], ['About', '/about/']]),
      {
        '@context': 'https://schema.org', '@type': 'AboutPage',
        url: `${ORIGIN}/about/`, name: 'About Globalio', inLanguage: 'en',
        author: SEAN, mainEntity: PUBLISHER,
      },
    ],
    body,
  })
}

// The offered languages as the About page names them, in English. Each
// translation's own note (in that language, with a prefilled "Report a
// translation" email) lives in the app, under Settings → Language.
const LANGUAGE_IN_ENGLISH = { de: 'German', es: 'Spanish', pt: 'Brazilian Portuguese', fr: 'French' }

function contactPage() {
  const body = `
<div class="crumbs"><a href="/">Home</a> › Contact</div>
<h1>Contact</h1>
<p class="lead">Questions, ideas, bug reports or a flag we got wrong: we'd love to hear from you.</p>
<p>Email <a href="mailto:${CONTACT_EMAIL}?subject=Globalio">${CONTACT_EMAIL}</a>. Globalio is made by Sean Joudrie,
an independent developer in the United States, who reads every message himself.</p>
<h2>Reporting a flag correction</h2>
<p>Please include the flag's name, the page or game where you saw it, what looks wrong, and a link to a
source if you have one, such as a government website or the flag's Wikipedia article. Corrections are
usually fixed within a few days and listed on the <a href="/whats-new/">what's new</a> page.</p>
<h2>Bugs and game ideas</h2>
<p>If a game misbehaves, say which game it was, what you tapped, and which phone or browser you were
using; a screenshot helps. Ideas for new games, flags or archive pages are always welcome.</p>
<h2>Accounts and privacy requests</h2>
<p>You don't need an account to play: without one, your game progress lives only in your own browser and
we have nothing to look up. If you made the optional free account, you can delete it, with your profile,
friends and Explore flags, in the app under Settings → Your progress, or email the address above from the
account's email address and we'll delete it for you. For anything about accounts, cookies, ads or analytics,
see the <a href="/privacy.html">privacy policy</a>.</p>
`
  return page({
    title: 'Contact Globalio',
    description: 'Get in touch with Globalio: questions, game ideas, bug reports, flag corrections and privacy requests. Email sjoudrie@gmail.com.',
    canonical: `${ORIGIN}/contact/`,
    jsonLd: crumbs([['Home', '/'], ['Contact', '/contact/']]),
    body,
    ads: false,
    index: 'always',
  })
}

function whatsNewPage() {
  const body = `
<div class="crumbs"><a href="/">Home</a> › What's new</div>
<h1>What's new</h1>
<p class="lead">Globalio gets new games, flags and fixes every month. Here's what changed recently.</p>
<p class="open-app"><a class="cta" href="/?play=patchnotes">Open the patch notes</a><span class="muted small">The same updates in the app, by day, with a link to each new game.</span></p>
${CHANGELOG.map(e => `
<h2>${esc(e.title)}</h2>
<p class="muted">${formatDate(e.date)}</p>
<ul>${e.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}
<p>Have an idea for a game or found a mistake? <a href="/contact/">Tell us</a>.</p>
`
  return page({
    title: "What's new on Globalio",
    description: 'Recent updates to Globalio: new flag games, new flags and fixes, updated every month.',
    canonical: `${ORIGIN}/whats-new/`,
    jsonLd: crumbs([['Home', '/'], ["What's new", '/whats-new/']]),
    body,
  })
}

// ── flag news: /flag-news/ ───────────────────────────────────────────────────
// Every story in src/data/flagNews.ts, newest first, with its flags and
// sources. The same list opens in the app at /?play=flagnews.
function flagNewsPage() {
  const flagFig = (src, alt, label) => `<figure>
    <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" />
    <figcaption class="small muted">${esc(label)}</figcaption>
  </figure>`
  const flags = n => {
    if (n.oldFlag && n.newFlag) return `<div class="news-flags">
  ${flagFig(n.oldFlag, NEWS.oldAltOf(n), NEWS.oldLabelOf(n))}
  ${NEWS.isChange(n) ? '<span class="arrow" aria-hidden="true">→</span>' : ''}
  ${flagFig(n.newFlag, NEWS.newAltOf(n), NEWS.newLabelOf(n))}
</div>`
    const one = n.newFlag ?? n.oldFlag
    if (!one) return ''
    return `<div class="news-flags">${n.newFlag ? flagFig(one, NEWS.newAltOf(n), NEWS.newLabelOf(n)) : flagFig(one, NEWS.oldAltOf(n), NEWS.oldLabelOf(n))}</div>`
  }
  const body = `
<div class="crumbs"><a href="/">Home</a> › Flag news</div>
<h1>Flag news</h1>
<p class="lead">When a flag changes, it shows up here: a new design, a new color or a new shape, a new flag, or a vote
to keep the old one. Each story has its date and its sources, newest first.</p>
${NEWS.FLAG_NEWS.map(n => `
<article class="entry" id="${esc(n.id)}">
  <div>
    <div class="when"><time datetime="${esc(n.date)}">${formatDate(n.date)}</time> · ${esc(NEWS.kindLabel(n.kind))} · ${esc(n.place)}</div>
    <h2 class="entry-title">${esc(n.title)}</h2>
    ${flags(n)}
    <p>${esc(n.body)}</p>
    <p class="small muted">Sources: ${n.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join(', ')}</p>
  </div>
</article>`).join('')}
<p>Every story is checked against at least two sources. Spot a mistake, or a flag change we missed? <a href="/contact/">Tell us</a>.</p>
<a class="cta" href="/?play=flagnews">Open Flag News in Globalio</a>
`
  const latest = NEWS.FLAG_NEWS[0]
  // The stories as a list of articles, each at its own anchor on this page,
  // dated as on the page, with its picture and its sources.
  const abs = u => u && (u.startsWith('/') ? ORIGIN + u : u)
  const stories = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Flag news',
    numberOfItems: NEWS.FLAG_NEWS.length,
    itemListElement: NEWS.FLAG_NEWS.map((n, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: {
        '@type': 'NewsArticle',
        headline: n.title,
        url: `${ORIGIN}/flag-news/#${n.id}`,
        datePublished: n.date,
        ...(n.newFlag ?? n.oldFlag ? { image: abs(n.newFlag ?? n.oldFlag) } : {}),
        articleBody: n.body,
        contentLocation: { '@type': 'Place', name: n.place },
        citation: n.sources.map(x => x.url),
        author: { '@type': 'Organization', name: 'Globalio', url: `${ORIGIN}/` },
        publisher: PUBLISHER,
      },
    })),
  }
  return page({
    title: 'Flag news: the latest flag changes | Globalio',
    description: clip(`Every recent change to a country's or state's flag, with dates and sources. Latest: ${latest.title} (${formatDate(latest.date)}).`),
    canonical: `${ORIGIN}/flag-news/`,
    ogImage: gameCard('flagnews'),
    body,
    jsonLd: [crumbs([['Home', '/'], ['Flag news', '/flag-news/']]), stories],
  })
}

function notFoundPage() {
  const body = `
<h1>Page not found</h1>
<p class="lead">This page doesn't exist, or it has moved.</p>
<p>Try the <a href="/flags/">country flag index</a>, browse <a href="/games/">all games</a>, or head back to
<a href="/">Globalio</a>.</p>
`
  return page({ title: 'Page not found | Globalio', description: 'This page could not be found.', body, noindex: true })
}

// ── the Codex's collections: /codex/… ────────────────────────────────────────
// The in-app Codex holds over 37,000 flags, but most of them only exist inside
// the app. These pages list its galleries that no other page covers: peoples,
// vanished states, international organisations, city flags and former US
// state flags. One page per collection rather than per flag: most entries carry
// one sentence, which on a page of its own would be thin. Only hand-written
// text is shown; the app's generated one-liners ("A people of …") are not.
// The app is unchanged: these pages are for search and for people arriving
// from it, and each one links into the app.
const { ETHNIC_FLAGS } = await data('ethnicFlags.ts')
const { EXTINCT_STATES } = await data('extinctStates.ts')
const { ORG_FLAGS } = await data('orgFlags.ts')
const { US_CITY_FLAGS } = await data('usCityFlags.ts')
const { WORLD_CITY_FLAGS } = await data('cityFlags.ts')
const { FORMER_STATE_FLAGS, CURRENT_STATE_FLAGS, licenceUrl } = await data('formerStateFlags.ts')
const { cityContinent, CITY_CONTINENTS } = await data('cityContinents.ts')
const { formatPopulation } = await data('cityAtlas.ts')
const { stripFlagOf, splitParen } = await data('codexGalleries.ts')

// Flags on these pages that are hate symbols (see NO_AD_FLAGS): the pages
// that show them say what they stood for and carry no ads.
const ustasa = EXTINCT_STATES.flatMap(r => r.items).find(i => /Independent State of Croatia/.test(i.name))
const csa = EXTINCT_STATES.flatMap(r => r.items).find(i => /Confederate States/.test(i.name))
for (const i of [ustasa, csa]) if (i) NO_AD_FLAGS.push(fp(i.file))
for (const x of FORMER_STATE_FLAGS) if (/Confederate/.test(x.note)) NO_AD_FLAGS.push(x.flagUrl)
// Context for entries with no hand-written note whose flag needs one.
const PAGE_NOTES = {
  'Independent State of Croatia': 'A puppet state of Nazi Germany and Fascist Italy (1941–45), ruled by the Ustaše, who murdered hundreds of thousands of Serbs, Jews and Roma in camps such as Jasenovac. Its flag is banned in Croatia today.',
  'Confederate States of America': 'The secessionist Southern states (1861–65) that went to war to preserve slavery; this is the last of their three national flags. The Confederacy\'s flags are widely seen today as symbols of slavery and white supremacy.',
}
// The app matches a curated fact by a keyword anywhere in the title, which
// can land on the wrong entry (a Champa note on another people). Here a fact
// only counts when its keyword is the whole name, give or take "the", a
// plural "s" or a trailing qualifier in brackets.
const { CURATED_FACTS } = await data('curatedFacts.ts')
const norm = t => t.toLowerCase().replace(/\s*\(.*\)$/, '').replace(/^the /, '').replace(/s$/, '').trim()
const EXACT_FACT = new Map()
for (const [kw, fact] of CURATED_FACTS) if (!EXACT_FACT.has(norm(kw))) EXACT_FACT.set(norm(kw), fact)
const noteFor = title => PAGE_NOTES[title] ?? EXACT_FACT.get(norm(title))

const COUNTRY = new Map(FLAGS.map(f => [f.code, f]))
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`
// A gallery entry: with a note, a full row; without, a small card in a grid.
const noteEntry = (id, url, name, note, when = '', credit = '') => `
<div class="entry"${id ? ` id="${esc(id)}"` : ''}>
  ${img(url, name)}
  <div><h3 class="entry-title">${esc(name)}</h3>${when ? `<div class="when">${esc(when)}</div>` : ''}${note ? `<p>${esc(note)}</p>` : ''}${credit}</div>
</div>`
const cardGrid = items => items.length ? `<div class="grid">${items.map(([url, name]) => `<div class="card">${img(url, name)}<span>${esc(name)}</span></div>`).join('')}</div>` : ''
// Notes first as rows, then every flag without one as a compact grid.
const gallery = items => {
  // A note shared by several entries (one state's successive flags) shows once.
  const seen = new Set()
  items = items.map(i => i.note && seen.has(i.note) ? { ...i, note: '' } : (seen.add(i.note), i))
  const withNote = items.filter(i => i.note), bare = items.filter(i => !i.note)
  return withNote.map(i => noteEntry(i.id, i.url, i.name, i.note, i.when, i.credit)).join('')
    + (bare.length ? `${withNote.length ? '<p class="muted small">Also in this group:</p>' : ''}${cardGrid(bare.map(i => [i.url, i.name]))}` : '')
}
const codexCta = (label = 'Open the Codex in Globalio', href = '/') => `<div class="open-app"><a class="cta" href="${href}">${label}</a><a class="btn2" href="/?play=flashcards">Study them as flashcards</a></div>`
const codexCrumbs = (trail) => `<div class="crumbs"><a href="/">Home</a> › ${trail.map(([n, p], i) => i === trail.length - 1 ? esc(n) : `<a href="${p}">${esc(n)}</a>`).join(' › ')}</div>`
const codexJsonLd = trail => crumbs([['Home', '/'], ...trail])
const fitTitle = (...ts) => ts.find(t => t.length <= 65) ?? ts[ts.length - 1]

// ── peoples ──
const PEOPLE_INTRO = {
  'Peoples of Europe': 'Europe has around fifty states but far more peoples. Many of them, from the Basques and Bretons to the Sorbs and Frisians, fly flags of their own, some centuries old and some designed during the national revivals of the 1800s and 1900s.',
  'Peoples of the Middle East': 'Flags of the region\'s peoples and minorities, many of whom live across several states: Kurds, Assyrians, Turkmen, Druze and others. Several of these flags are flown at home but restricted by the states they live in.',
  'Peoples of Africa': 'Africa\'s borders were mostly drawn by colonial powers and cut across hundreds of peoples. These flags belong to peoples and traditional kingdoms whose identity runs across or beneath today\'s countries.',
  'Peoples of the Indian subcontinent': 'Flags of peoples of South Asia, a region of hundreds of languages, from the hills of the north-east to the Tamil south.',
  'Peoples of Eurasia': 'From the Volga to the Pacific, Russia and its neighbors are home to more than a hundred peoples. Many of their republics and communities adopted flags after the Soviet Union broke up in 1991.',
  'Peoples of Oceania (indigenous)': 'Flags of the first peoples of Australia, New Zealand and the Pacific islands. The Australian Aboriginal flag, designed by Harold Thomas in 1971, has been an official flag of Australia since 1995.',
  'Peoples of Oceania (modern)': 'Flags of communities that settled in Oceania in more recent centuries.',
  'Peoples of the Americas (indigenous)': 'Flags of the first peoples of the Americas, from the Arctic to the Andes. Some belong to nations that govern their own lands under treaties and constitutions.',
  'Peoples of the Americas (modern)': 'Flags of communities formed in the Americas after 1492, through migration, settlement and the slave trade, from the Acadians of Canada and New England onwards.',
  'Creole peoples': 'Creole peoples formed where Europeans, Africans and others met, mostly in colonial ports and plantation islands, and developed languages and cultures of their own.',
  'Peoples of multiethnic/multicultural states and regions': 'Flags that stand for several peoples at once, or for the shared identity of a mixed region.',
  'Historic peoples': 'Flags of, and attributed to, peoples of the past, kept in use by descendants, re-enactors and revival movements.',
}
const PEOPLE_NAME = {
  'Peoples of Oceania (indigenous)': 'Indigenous peoples of Oceania',
  'Peoples of Oceania (modern)': 'Modern peoples of Oceania',
  'Peoples of the Americas (indigenous)': 'Indigenous peoples of the Americas',
  'Peoples of the Americas (modern)': 'Modern peoples of the Americas',
  'Peoples of multiethnic/multicultural states and regions': 'Multiethnic states and regions',
}
const peopleName = r => PEOPLE_NAME[r] ?? r
// Groups the source gallery leaves without a word of text, only flag cards
// under a heading: a line of context so the heading isn't left bare.
const PEOPLE_GROUP_NOTE = {
  'Hamitic peoples · Chadic peoples': 'The Chadic languages, a branch of the Afroasiatic family, are spoken around Lake Chad. Hausa is by far the largest of them, the first language of tens of millions of people in northern Nigeria and Niger and a language of trade across West Africa.',
}
const groupNote = g => g.note ?? PEOPLE_GROUP_NOTE[g.label]
// A group's heading: the last part of its label. Some groups (a region's
// pan-ethnic flag, a page that is one group) have no label and get none.
const groupLabel = g => g.label.split(' · ').pop().trim()
const peopleItems = g => g.items.map(it => ({ id: slug(it.name), url: fp(it.file), name: it.name, note: it.note ?? noteFor(it.name) }))
// A region with few notes gets no page of its own (it would be thin): the hub
// shows its flags instead.
const hasPage = r => r.groups.reduce((a, g) => a + peopleItems(g).filter(i => i.note).length, 0) >= 10
function peoplesPage(r) {
  const count = r.groups.reduce((a, g) => a + g.items.length, 0)
  const name = peopleName(r.region)
  const head = /^Peoples of/.test(name) ? `Flags of the ${name.replace(/^Peoples/, 'peoples')}` : `Flags of ${name.replace(/^([A-Z])/, c => c.toLowerCase()).replace(/^multiethnic/, 'multiethnic')}`
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Peoples', '/codex/peoples/'], [name, '']])}
<div class="eyebrow">The Codex · Peoples</div>
<h1>${esc(head)}</h1>
<p class="lead">${esc(PEOPLE_INTRO[r.region] ?? '')} ${plural(count, 'flag')} in ${plural(r.groups.length, 'group')}.</p>
${r.groups.map(g => `${groupLabel(g) ? `<h2 id="${esc(slug(g.label))}">${esc(groupLabel(g))}</h2>\n` : ''}${groupNote(g) ? `<p>${esc(groupNote(g))}</p>` : ''}${gallery(peopleItems(g))}`).join('\n')}
<p class="muted small sep">A flag listed here is the one a people's own organizations use most; for many peoples there are rival designs. Including a flag describes it; it does not endorse any political claim.</p>
${codexCta()}`
  return page({
    title: fitTitle(`${head}: ${count} flags | Globalio`, `${head} | Globalio`),
    description: clip(`${PEOPLE_INTRO[r.region] ?? ''} ${count} flags in the Globalio Codex.`),
    canonical: `${ORIGIN}/codex/peoples/${slug(peopleName(r.region))}/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Peoples', '/codex/peoples/'], [name, `/codex/peoples/${slug(name)}/`]]),
    body,
  })
}
function peoplesHub() {
  const total = ETHNIC_FLAGS.reduce((a, r) => a + r.groups.reduce((b, g) => b + g.items.length, 0), 0)
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Peoples', '']])}
<div class="eyebrow">The Codex</div>
<h1>Flags of the world's peoples</h1>
<p class="lead">There are about 200 countries but thousands of peoples. ${total.toLocaleString('en')} of their flags are in the Globalio Codex, grouped by region and by language family.</p>
<p>These flags are flown at festivals, on community buildings and at protests. Some are official in the regions where a people lives; others are banned there. Each flag is the one most widely used by the people's own organizations, and including it takes no side in any political dispute.</p>
${ETHNIC_FLAGS.map(r => {
    const n = r.groups.reduce((a, g) => a + g.items.length, 0)
    if (!hasPage(r)) return `<h2 id="${slug(peopleName(r.region))}">${esc(peopleName(r.region))} <span class="muted count">(${n})</span></h2>
<p>${esc(PEOPLE_INTRO[r.region] ?? '')}</p>
${r.groups.map(g => gallery(peopleItems(g))).join('')}`
    return `<h2><a href="/codex/peoples/${slug(peopleName(r.region))}/">${esc(peopleName(r.region))}</a> <span class="muted count">(${n})</span></h2>
<p>${esc(PEOPLE_INTRO[r.region] ?? '')}</p>
${!r.groups.some(groupLabel) ? '' : linkList(r.groups.filter(groupLabel).map(g => `<a href="/codex/peoples/${slug(peopleName(r.region))}/#${esc(slug(g.label))}">${esc(groupLabel(g))}</a> <span class="muted">(${g.items.length})</span>`))}`
  }).join('\n')}
${codexCta()}`
  return page({
    title: `Flags of the world's peoples: ${total.toLocaleString('en')} flags | Globalio`,
    description: `${total.toLocaleString('en')} flags of peoples and ethnic groups, from the Basques and Kurds to the Sorbs and the Māori, grouped by region.`,
    canonical: `${ORIGIN}/codex/peoples/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Peoples', '/codex/peoples/']]),
    body,
  })
}

// ── vanished states ──
const VANISHED_INTRO = {
  Africa: 'Kingdoms, sultanates and breakaway republics of Africa that no longer exist, from the Boer republics of the Orange Free State and the South African Republic to Biafra.',
  Americas: 'Republics, kingdoms and breakaway states of the Americas that were absorbed, merged or defeated, from the Republic of Texas to the Federal Republic of Central America.',
  Asia: 'Sultanates, kingdoms, empires and puppet states of Asia, from the Aceh Sultanate and the Sikh Empire to Manchukuo and South Vietnam.',
  'Australia/Oceania': 'Kingdoms and colonies of the Pacific that existed before today\'s states, from the Kingdom of Hawaiʻi to the kingdoms of Fiji and Bau.',
  Europe: 'Republics, kingdoms and empires of Europe that have vanished from the map, from the Republic of Venice and the Holy Roman Empire to Czechoslovakia and the Soviet Union.',
}
const vanishedTitle = r => r === 'Australia/Oceania' ? 'Oceania' : r
const vanishedIn = r => r === 'Americas' ? 'the Americas' : vanishedTitle(r)
const vanishedItems = r => r.items.map(it => {
  const [main, paren] = splitParen(it.name)
  const name = stripFlagOf(main)
  const when = paren ? paren.charAt(0).toUpperCase() + paren.slice(1).replace(/(\d{3,4})-(\d{2,4})/g, '$1–$2') : ''
  return { id: slug(name), url: fp(it.file), name, note: noteFor(name), when }
})
function vanishedPage(r) {
  const items = vanishedItems(r), place = vanishedTitle(r.region)
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Vanished states', '/codex/vanished-states/'], [place, '']])}
<div class="eyebrow">The Codex · Vanished states</div>
<h1>Vanished states of ${esc(vanishedIn(r.region))}</h1>
<p class="lead">${esc(VANISHED_INTRO[r.region] ?? '')} ${plural(items.length, 'flag')}.</p>
<p>Dates are the years each state was independent or existed in its own right, as the Codex records them. For the flags that countries flew before their current one, see each <a href="/flags/">country's page</a>; for empires and kingdoms by region, see <a href="/historical/">historical flags</a>.</p>
${gallery(items)}
${codexCta()}`
  return page({
    title: fitTitle(`Vanished states of ${vanishedIn(r.region)}: ${items.length} flags | Globalio`, `Vanished states of ${vanishedIn(r.region)} | Globalio`),
    description: clip(VANISHED_INTRO[r.region] ?? ''),
    canonical: `${ORIGIN}/codex/vanished-states/${slug(place)}/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Vanished states', '/codex/vanished-states/'], [place, `/codex/vanished-states/${slug(place)}/`]]),
    body,
  })
}
function vanishedHub() {
  const total = EXTINCT_STATES.reduce((a, r) => a + r.items.length, 0)
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Vanished states', '']])}
<div class="eyebrow">The Codex</div>
<h1>Flags of vanished states</h1>
<p class="lead">${total} states that once existed and no longer do: kingdoms that were annexed, republics that merged into bigger ones, breakaway states that lost their wars and puppet states that fell with their patrons.</p>
<p>Some lasted a thousand years, like the Republic of Venice; others a few weeks. Their flags often live on in the regions that replaced them.</p>
${EXTINCT_STATES.map(r => {
    const place = vanishedTitle(r.region)
    return `<h2><a href="/codex/vanished-states/${slug(place)}/">${esc(place)}</a> <span class="muted count">(${r.items.length})</span></h2>
<p>${esc(VANISHED_INTRO[r.region] ?? '')}</p>
${linkList(vanishedItems(r).map(i => `<a href="/codex/vanished-states/${slug(place)}/#${esc(i.id)}">${esc(i.name)}</a>`))}`
  }).join('\n')}
${codexCta('Play Dead or Alive', '/?play=deadoralive')}`
  return page({
    title: `Flags of vanished states: ${total} former countries | Globalio`,
    description: `${total} flags of states that no longer exist, from the Republic of Venice and the Holy Roman Empire to Biafra, Manchukuo and Czechoslovakia.`,
    canonical: `${ORIGIN}/codex/vanished-states/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Vanished states', '/codex/vanished-states/']]),
    body,
  })
}

// ── organisations ──
function orgsPage() {
  const total = ORG_FLAGS.reduce((a, r) => a + r.groups.reduce((b, g) => b + g.items.length, 0), 0)
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Organizations', '']])}
<div class="eyebrow">The Codex</div>
<h1>Flags of international organizations</h1>
<p class="lead">${total} flags of alliances, unions and sports federations, from the United Nations and the European Union to FIFA and the Olympic movement.</p>
<p>Most international flags avoid any one country's colors. Many use light blue, the color the United Nations chose as neutral, and symbols of the whole world: a globe, a map, a ring of stars or olive branches.</p>
${ORG_FLAGS.map(r => `<h2>${esc(r.region)}</h2>
${r.groups.map(g => `${g.label ? `<h3 class="sub">${esc(g.label)}</h3>` : ''}${gallery(g.items.map(it => { const name = stripFlagOf(it.name); return { id: slug(name), url: fp(it.file), name, note: noteFor(name) } }))}`).join('\n')}`).join('\n')}
${codexCta()}`
  return page({
    title: 'Flags of international organizations | Globalio',
    description: `${total} flags of international organizations, from the UN, EU, NATO and African Union to FIFA and the Olympic movement, with what they stand for.`,
    canonical: `${ORIGIN}/codex/organisations/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Organizations', '/codex/organisations/']]),
    body,
  })
}

// ── city flags ──
const CITY_INTRO = {
  Europe: 'Europe\'s city flags are among the oldest in the world: many go back to medieval guilds, city-states and coats of arms, and several cities fly their arms\' colors as plain stripes.',
  Africa: 'City flags of Africa, most of them adopted after independence and many built around the city\'s coat of arms.',
  Asia: 'City flags of Asia, from Japan, where almost every city flies a stylized emblem on a plain field, to the Philippines, Korea and Indonesia.',
  'North America': 'City flags of Canada, Mexico, Central America and the Caribbean. US cities have a page of their own.',
  'South America': 'City flags of South America, where many cities take their colors from the flags of independence or of their province.',
  Oceania: 'City flags of Australia, New Zealand and the Pacific.',
}
const cityCredit = c => c.author || c.licence
  ? `<div class="muted small">Image: ${esc(c.author || 'Wikimedia Commons')}${c.licence ? `, ${licenceUrl(c.licence) ? `<a href="${licenceUrl(c.licence)}" rel="license nofollow">${esc(c.licence)}</a>` : esc(c.licence)}` : ''}</div>` : ''
function cityPage(cont) {
  const cities = WORLD_CITY_FLAGS.filter(c => COUNTRY.has(c.country) && cityContinent(c.country, COUNTRY.get(c.country).region) === cont)
  const byCountry = [...new Set(cities.map(c => c.country))].map(code => [COUNTRY.get(code), cities.filter(c => c.country === code)])
    .sort((a, b) => a[0].name.localeCompare(b[0].name))
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['City flags', '/codex/city-flags/'], [cont, '']])}
<div class="eyebrow">The Codex · City flags</div>
<h1>City flags of ${esc(cont)}</h1>
<p class="lead">${esc(CITY_INTRO[cont] ?? '')} ${plural(cities.length, 'city', 'cities')} in ${plural(byCountry.length, 'country', 'countries')}, the largest of each.</p>
${byCountry.map(([f, list]) => `<h2 id="${f.code.toLowerCase()}"><a href="/flags/${f.code.toLowerCase()}/">${esc(f.name)}</a> <span class="muted count">(${list.length})</span></h2>
${list.map(c => noteEntry(c.id, c.flagUrl, c.name, c.description ?? '', `${c.capital ? 'Capital · ' : ''}Population ${formatPopulation(c.population)} (${c.year})`, cityCredit(c))).join('')}`).join('\n')}
<p class="muted small sep">Populations are the latest official figures, with their year. Flag images come from Wikimedia Commons; each credit names the author and license.</p>
${codexCta()}`
  return page({
    title: fitTitle(`City flags of ${cont}: ${cities.length} cities | Globalio`, `City flags of ${cont} | Globalio`),
    description: clip(`${CITY_INTRO[cont] ?? ''} ${cities.length} city flags.`),
    canonical: `${ORIGIN}/codex/city-flags/${slug(cont)}/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['City flags', '/codex/city-flags/'], [cont, `/codex/city-flags/${slug(cont)}/`]]),
    body,
  })
}
const US_STATE = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' }
const stateName = s => US_STATE[s] ?? s
function usCityPage() {
  const states = [...new Set(US_CITY_FLAGS.map(c => stateName(c.state)))].sort()
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['City flags', '/codex/city-flags/'], ['United States', '']])}
<div class="eyebrow">The Codex · City flags</div>
<h1>US city flags</h1>
<p class="lead">${US_CITY_FLAGS.length} American city flags, each with a note on what it shows. Some, like Chicago's, are flown everywhere in their city; others rarely leave city hall.</p>
<p>Many US city flags used to be a seal on a plain blue sheet. Since the 2010s dozens of cities have redesigned theirs as simple, bold flags, among them Pocatello, Tulsa and Salt Lake City, and the redesigns are still coming.</p>
${states.map(s => `<h2 id="${slug(s)}">${esc(s)}</h2>
${US_CITY_FLAGS.filter(c => stateName(c.state) === s).map(c => noteEntry(c.id, c.flagUrl, c.name, c.note)).join('')}`).join('\n')}
${codexCta('Play US City Flags', '/?play=uscityflags')}`
  return page({
    title: `US city flags: ${US_CITY_FLAGS.length} American city flags | Globalio`,
    description: `${US_CITY_FLAGS.length} American city flags, from Chicago and Denver to Washington, D.C., with what each one shows and when it was adopted.`,
    canonical: `${ORIGIN}/codex/city-flags/united-states/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['City flags', '/codex/city-flags/'], ['United States', '/codex/city-flags/united-states/']]),
    body,
  })
}
function cityHub() {
  const counts = CITY_CONTINENTS.map(c => [c, WORLD_CITY_FLAGS.filter(x => COUNTRY.has(x.country) && cityContinent(x.country, COUNTRY.get(x.country).region) === c).length]).filter(([, n]) => n)
  const total = counts.reduce((a, [, n]) => a + n, 0) + US_CITY_FLAGS.length
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['City flags', '']])}
<div class="eyebrow">The Codex</div>
<h1>City flags of the world</h1>
<p class="lead">${total.toLocaleString('en')} city flags: the largest cities of every country that has city flags, and ${US_CITY_FLAGS.length} American cities.</p>
<p>City flags are older than most national ones. Medieval cities flew their colors over walls and ships long before there were nation states, and many still do: Amsterdam's three crosses, Berlin's bear, Kyiv's archangel. Each page lists cities country by country, with population and, where we have it, what the flag shows.</p>
${linkList([...counts.map(([c, n]) => `<a href="/codex/city-flags/${slug(c)}/">${esc(c)}</a> <span class="muted">(${n})</span>`), `<a href="/codex/city-flags/united-states/">United States</a> <span class="muted">(${US_CITY_FLAGS.length})</span>`])}
${counts.map(([c]) => `<h2><a href="/codex/city-flags/${slug(c)}/">${esc(c)}</a></h2><p>${esc(CITY_INTRO[c] ?? '')}</p>`).join('\n')}
<h2><a href="/codex/city-flags/united-states/">United States</a></h2>
<p>American city flags from Chicago to Washington, D.C., each with a note on what it shows.</p>
${codexCta('Play US City Flags', '/?play=uscityflags')}`
  return page({
    title: `City flags of the world: ${total.toLocaleString('en')} cities | Globalio`,
    description: `${total.toLocaleString('en')} city flags from Europe, Asia, Africa, the Americas and Oceania, with population and what each flag shows.`,
    canonical: `${ORIGIN}/codex/city-flags/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['City flags', '/codex/city-flags/']]),
    body,
  })
}

// ── former US state flags ──
function formerStatesPage() {
  const states = [...new Set(FORMER_STATE_FLAGS.map(x => x.state))]
  const credit = x => `<div class="muted small">Image: ${esc(x.author || 'Wikimedia Commons')}, ${licenceUrl(x.licence) ? `<a href="${licenceUrl(x.licence)}" rel="license nofollow">${esc(x.licence)}</a>` : esc(x.licence)}</div>`
  const body = `
${codexCrumbs([['Codex', '/codex/'], ['Former US state flags', '']])}
<div class="eyebrow">The Codex</div>
<h1>Former US state flags</h1>
<p class="lead">${FORMER_STATE_FLAGS.length} flags that ${states.length} US states flew before their current one, oldest first, with what each looked like and why it changed.</p>
<p>State flags change more often than national ones. Some were redesigned in contests, some to drop Confederate symbols (Georgia in 2001 and 2003, Mississippi in 2020), and since 2023 Utah and Minnesota have replaced seal-on-blue flags with simpler designs. Flags that only had their seal redrawn or their shades adjusted are left out.</p>
${states.map(s => {
    const cur = CURRENT_STATE_FLAGS[s]
    return `<h2 id="${slug(s)}">${esc(s)}</h2>
${FORMER_STATE_FLAGS.filter(x => x.state === s).map(x => noteEntry(x.id, x.flagUrl, `${s} state flag${x.side ? ', reverse' : ''}`, x.note, `${x.from}–${x.to}`, credit(x))).join('')}
${cur ? noteEntry('', cur.flagUrl, `${s} state flag today`, '', `Since ${cur.since}`) : ''}`
  }).join('\n')}
${codexCta()}`
  return page({
    title: `Former US state flags: ${FORMER_STATE_FLAGS.length} flags | Globalio`,
    description: `${FORMER_STATE_FLAGS.length} flags US states flew before their current one, from Georgia and Mississippi to Utah and Minnesota, and why each changed.`,
    canonical: `${ORIGIN}/codex/former-us-state-flags/`,
    jsonLd: codexJsonLd([['Codex', '/codex/'], ['Former US state flags', '/codex/former-us-state-flags/']]),
    body,
    // The Georgia and Mississippi flags carried the Confederate battle flag.
    ads: false,
  })
}

// ── the hub: /codex/ ──
function codexHub() {
  const peoples = ETHNIC_FLAGS.reduce((a, r) => a + r.groups.reduce((b, g) => b + g.items.length, 0), 0)
  const vanished = EXTINCT_STATES.reduce((a, r) => a + r.items.length, 0)
  const orgs = ORG_FLAGS.reduce((a, r) => a + r.groups.reduce((b, g) => b + g.items.length, 0), 0)
  const cities = WORLD_CITY_FLAGS.length + US_CITY_FLAGS.length
  // Four flags from each section for its card: named picks where the data has
  // them, else the first ones, never a flag that is a hate symbol today.
  const safe = url => url && !NO_AD_FLAGS.includes(url)
  const four = (list, wanted = []) => {
    const named = wanted.map(re => list.find(x => re.test(x.name) && safe(x.url))).filter(Boolean)
    const seen = new Set()
    return [...named, ...list.filter(x => safe(x.url))].filter(x => !seen.has(x.name) && seen.add(x.name)).slice(0, 4)
  }
  const subs = [...SUBREGIONS.values()].flat().filter(s => s.flagUrl && !s.noFlag && !s.groupHeader).map(s => ({ name: s.name, url: s.flagUrl }))
  const strips = {
    flags: four(['JP', 'BR', 'KE', 'NP'].map(c => BY_CODE.get(c)).map(f => ({ name: f.name, url: f.flagUrl }))),
    historical: four(HIST_FEATURED.map(id => HISTORICAL_FLAGS.find(h => h.id === id)).concat(HISTORICAL_FLAGS).map(h => ({ name: h.name, url: h.flagUrl }))),
    identity: four([IDENTITY_FLAGS.find(f => f.name === 'Rainbow Pride Flag'), ...ID_HUB_CATS.slice(1, 4).map(c => IDENTITY_FLAGS.filter(f => f.category === c && !f.noFlag).sort(byTier)[0])]
      .filter(Boolean).map(f => ({ name: f.name, url: f.flagUrl }))),
    regional: four(subs, [/^Texas$/, /^Quebec$|^Québec$/, /^Bavaria$/, /^Tokyo$/]),
    peoples: four(ETHNIC_FLAGS.flatMap(r => r.groups.flatMap(g => g.items)).map(it => ({ name: it.name, url: fp(it.file) })), [/Basque/, /Kurd/, /Sami|Sámi/, /Aboriginal/]),
    vanished: four(EXTINCT_STATES.flatMap(r => r.items).map(it => ({ name: it.name, url: fp(it.file) })), [/Venice/, /Holy Roman/, /Biafra/, /Texas/]),
    cities: four(WORLD_CITY_FLAGS.map(c => ({ name: c.name, url: c.flagUrl })), [/^Amsterdam$/, /^Berlin$/, /^Kyiv$/, /^Paris$/]),
    orgs: four(ORG_FLAGS.flatMap(r => r.groups.flatMap(g => g.items)).map(it => ({ name: it.name, url: fp(it.file) })), [/United Nations$/, /European Union/, /Olympic Committee/, /League of Nations/]),
    states: four(FORMER_STATE_FLAGS.map(x => ({ name: x.state, url: x.flagUrl }))),
  }
  const sections = [
    ['/flags/', 'Country flags', `All ${FLAGS.length} countries, each with its flag's meaning, its full flag history and its regional flags.`, FLAGS.length, 'flags'],
    ['/historical/', 'Historical flags', 'Empires, kingdoms and republics, region by region, each with a note on what became of it.', HISTORICAL_FLAGS.length, 'historical'],
    ['/identity/', 'Identity flags', 'Pride, ethnic, indigenous, separatist and micronation flags, with the story behind each.', IDENTITY_FLAGS.length, 'identity'],
    ['/flags/', 'State & regional flags', 'States, provinces and regions, listed on each country\'s page under Regional flags.', totalSubs, 'regional'],
    ['/codex/peoples/', 'Peoples', 'Flags of the world\'s peoples and ethnic groups, by region and language family.', peoples, 'peoples'],
    ['/codex/vanished-states/', 'Vanished states gallery', 'A wider gallery of former states with the years each one existed. The written histories are under Historical flags.', vanished, 'vanished'],
    ['/codex/city-flags/', 'City flags', 'The largest cities of the world and of the United States.', cities, 'cities'],
    ['/codex/organisations/', 'Organizations', 'Alliances, unions and sports federations.', orgs, 'orgs'],
    ['/codex/former-us-state-flags/', 'Former US state flags', 'What US states flew before their current flag, and why it changed.', FORMER_STATE_FLAGS.length, 'states'],
  ]
  const body = `
${codexCrumbs([['Codex', '']])}
<h1>The Globalio Codex</h1>
<p class="lead">The Codex is Globalio's flag encyclopedia: more than 37,000 flags of countries, regions, cities, towns, peoples, organizations and states that no longer exist, each with its name and, for most, a note on what it shows or where it comes from.</p>
<p>In the app you can search it, browse it section by section and open any flag. These pages list the same collections so you can read them without opening the game.</p>
<h2>Browse the Codex</h2>
<div class="ccards">${sections.map(([href, name, text, n, key]) => `<div class="ccard">
  <div class="strip">${strips[key].map(x => `<img src="${esc(x.url)}" alt="" width="36" height="24" loading="lazy" decoding="async" />`).join('')}</div>
  <div class="chead"><h3><a href="${href}">${esc(name)}</a></h3><span class="muted small">${n.toLocaleString('en')} flags</span></div>
  <p>${esc(text)}</p>
</div>`).join('\n')}</div>
<p>Where a flag has rival versions, the Codex shows the one in widest use. See <a href="/about/#accuracy">how the flags are researched</a>, and <a href="/historical/#difficult-flags">how flags that are hate symbols today are shown</a>.</p>
${codexCta()}`
  return page({
    title: 'The Globalio Codex: 37,000+ flags of the world | Globalio',
    description: 'Globalio\'s flag encyclopedia: more than 37,000 flags of countries, regions, cities, towns, peoples, organizations and vanished states, with notes on each.',
    canonical: `${ORIGIN}/codex/`,
    jsonLd: codexJsonLd([['Codex', '/codex/']]),
    body,
  })
}

// ── flag guides: /guides/ and /guides/<slug>/ ────────────────────────────────
// Hand-written articles (scripts/flag-guides.mjs, one module per guide in
// scripts/guides/). Each is dated and bylined, carries Article structured
// data, and is indexed like any page with enough writing of its own.
const HIST_BY_ID = new Map(HISTORICAL_FLAGS.map(h => [h.id, h]))
const NEWS_BY_ID = new Map(NEWS.FLAG_NEWS.map(n => [n.id, n]))
const GUIDE_BY_SLUG = new Map(GUIDES.map(g => [g.slug, g]))
const ENTRY_BY_ID = new Map(REGISTRY.map(e => [e.id, e]))
// The "Last updated" date of a guide goes into its byline and structured data
// once the page dates are known (dated(), under "page dates").
const MODIFIED_SLOT = 'DATE_MODIFIED_SLOT'
const UPDATED_SLOT = '<!--updated-->'
function guideFail(guide, what) { throw new Error(`[prerender] guide ${guide}: ${what}`) }
function guideHelpers(guide) {
  const country = code => BY_CODE.get(code) ?? guideFail(guide, `no country ${code}`)
  const c = (code, text) => `<a href="/flags/${slug(code)}/">${esc(text ?? country(code).name)}</a>`
  const g = (id, text) => {
    const e = ENTRY_BY_ID.get(id) ?? guideFail(guide, `no game ${id}`)
    return `<a href="${pageOf(id)}">${esc(text ?? e.title)}</a>`
  }
  const gd = (s, text) => {
    if (!GUIDE_BY_SLUG.has(s)) guideFail(guide, `no guide ${s}`)
    return `<a href="/guides/${s}/">${esc(text)}</a>`
  }
  const histEntry = id => HIST_BY_ID.get(id) ?? guideFail(guide, `no historical flag ${id}`)
  const hist = (id, text) => { const h = histEntry(id); return `<a href="/historical/${slug(h.region)}/#${esc(id)}">${esc(text ?? h.name)}</a>` }
  const newsEntry = id => NEWS_BY_ID.get(id) ?? guideFail(guide, `no Flag News story ${id}`)
  const news = (id, text) => { newsEntry(id); return `<a href="/flag-news/#${esc(id)}">${esc(text)}</a>` }
  // One flag in a row: [src, alt, label].
  const item = x => {
    if (typeof x === 'string') { const f = country(x); return [f.flagUrl, `Flag of ${the(f)}`, f.name] }
    let src, alt, label
    if (x.src) [src, alt, label] = [x.src, x.alt, x.label]
    else if (x.hist) { const h = histEntry(x.hist); [src, alt, label] = [h.flagUrl, `Flag of ${h.name}`, `${h.name}, ${h.era}`] }
    else if (x.news) {
      const n = newsEntry(x.news)
      src = x.which === 'old' ? n.oldFlag : n.newFlag
      ;[alt, label] = x.which === 'old' ? [NEWS.oldAltOf(n), NEWS.oldLabelOf(n)] : [NEWS.newAltOf(n), NEWS.newLabelOf(n)]
    } else {
      const f = country(x.code)
      const h = (CODEX[x.code]?.flagHistory ?? []).find(e => e.fromYear === x.year) ?? guideFail(guide, `no ${x.code} flag from ${x.year}`)
      src = h.flagUrl
      alt = `Flag of ${the(f)}, ${years(h.fromYear, h.toYear)}`
      label = `${f.name}, ${years(h.fromYear, h.toYear)}`
    }
    alt = x.alt ?? alt
    label = x.label ?? label
    if (!src) guideFail(guide, `no picture for ${JSON.stringify(x)}`)
    return [src, alt, label]
  }
  const flags = (items, caption) => `<figure class="flagrow">
<div class="flagset np">
${items.map(item).map(([src, alt, label]) => `<div><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" /><span>${esc(label)}</span></div>`).join('\n')}
</div>
${caption ? `<figcaption>${caption}</figcaption>` : ''}
</figure>`
  return { c, g, gd, hist, news, flags }
}
const GUIDE_BODY = new Map(GUIDES.map(g => [g.slug, g.body(guideHelpers(g.slug))]))
const readMinutes = html => Math.max(1, Math.round(assess(html).words / 220))
const byline = g => `<p class="byline np">By <a href="/about/">${esc(GUIDE_AUTHOR)}</a> · <time datetime="${g.published}">${formatDate(g.published)}</time>${UPDATED_SLOT} · ${readMinutes(GUIDE_BODY.get(g.slug))} min read</p>`
/** Guides that link to a country from its page (each guide's `related`). */
const guidesFor = code => GUIDES.filter(g => g.related.includes(code))

// A guide's sections get ids, and a folded "On this page" list links them
// (class "toc" keeps it out of the text hash: it only repeats the headings).
function guideSections(html) {
  const items = []
  const out = html.replace(/<h2>([^<]+)<\/h2>/g, (_, text) => {
    const base = slug(text.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, ''))
    let id = base
    for (let n = 2; items.some(([x]) => x === id); n++) id = `${base}-${n}`
    items.push([id, text])
    return `<h2 id="${id}">${text}</h2>`
  })
  const toc = items.length >= 4 ? `<nav class="toc" aria-label="On this page"><details><summary>On this page</summary><ol>${items.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ol></details></nav>` : ''
  return { html: out, toc }
}

function guidePage(g) {
  const others = GUIDES.filter(x => x !== g)
  // Each guide ends with a button into the game that practises it.
  const practise = ENTRY_BY_ID.get(g.practise) ?? guideFail(g.slug, `no game ${g.practise} to practice`)
  const sections = guideSections(GUIDE_BODY.get(g.slug))
  const body = `
<div class="crumbs"><a href="/">Home</a> › <a href="/guides/">Flag guides</a> › ${esc(g.crumb)}</div>
<div class="eyebrow">Flag guide</div>
<h1>${esc(g.title)}</h1>
${byline(g)}
${sections.toc}
<div class="prose">
${sections.html}
</div>
<p class="btnrow np"><a class="btn2" href="/?play=${esc(practise.id)}">Practice this: ${esc(practise.title)} →</a></p>
<h2>More flag guides</h2>
<ul class="index related">${others.map(x => `<li><a href="/guides/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul>
<a class="cta" href="/">Play Globalio</a>
`
  const url = `${ORIGIN}/guides/${g.slug}/`
  return page({
    title: `${g.title} | Globalio`,
    description: g.description,
    canonical: url,
    body,
    article: { published: g.published, author: GUIDE_AUTHOR },
    jsonLd: [
      crumbs([['Home', '/'], ['Flag guides', '/guides/'], [g.crumb, `/guides/${g.slug}/`]]),
      {
        '@context': 'https://schema.org', '@type': 'Article',
        headline: g.title, description: g.description, url, mainEntityOfPage: url, inLanguage: 'en',
        image: `${ORIGIN}/og-globalio.jpg`,
        datePublished: g.published, dateModified: MODIFIED_SLOT,
        wordCount: assess(body).words,
        author: SEAN,
        publisher: PUBLISHER,
      },
    ],
  })
}

// A guide's card on the hub shows the first row of flags in the guide itself.
const leadFlags = g => {
  const row = GUIDE_BODY.get(g.slug).match(/<figure class="flagrow">[\s\S]*?<\/figure>/)?.[0] ?? ''
  return [...row.matchAll(/<img src="([^"]+)" alt="([^"]+)"/g)].slice(0, 3)
}

function guidesHub() {
  const body = `
<div class="crumbs"><a href="/">Home</a> › Flag guides</div>
<h1>Flag guides</h1>
<p class="lead">Longer reads about the world's flags: how to tell the confusing ones apart, why their colors
cluster into families, what makes a design work, why flags change, what their symbols mean, and how to learn
all of them.</p>
<div class="guides">
${GUIDES.map(x => `<article>
  <div class="gflags">${leadFlags(x).map(([, src, alt]) => `<img src="${src}" alt="${alt}" height="26" loading="lazy" decoding="async" />`).join('')}</div>
  <h2><a href="/guides/${x.slug}/">${esc(x.title)}</a></h2>
  <p>${esc(x.summary)}</p>
  <p class="muted small">${readMinutes(GUIDE_BODY.get(x.slug))} min read</p>
</article>`).join('\n')}
</div>
<h2 id="about-these-guides">About these guides</h2>
<p>The rest of Globalio's archive is organized flag by flag. Every country has its own page, with what its flag
means, how it was adopted and the flags that flew before it, and the historical and identity archives do the
same for vanished states and for flags beyond countries. Those pages answer the question "what is this flag?"
These guides take a step back and look across many flags at once, to answer the questions that only make sense
in comparison. Why do Chad and Romania look the same? Why are so many flags red, white and blue, and why do so
many African flags share red, gold and green? Why did Canada, Mississippi, Utah and Minnesota redesign their
flags, and why did New Zealand vote to keep its own?</p>
<p>Each guide is written by Sean Joudrie, who makes Globalio, and checked against the same sources as the
country pages: national laws and constitutions where they describe a flag, government and parliamentary
sources, and well-documented reference works. Where a meaning is official, the guides say so; where it is only
a popular reading, they say that too, because the two are often confused. The guides link to the country pages
for the full story of every flag they mention, and to the games that practice each skill, so you can read about
lookalikes and then test yourself on them straight away.</p>
<p>Found a mistake, or a question you would like a guide to answer? <a href="/contact/">Get in touch</a>.</p>
<a class="cta" href="/">Play Globalio</a>
`
  return page({
    title: 'Flag guides: longer reads about the world\'s flags | Globalio',
    description: 'In-depth guides to the world\'s flags: lookalikes, color families, flag design, why flags change, what their symbols mean, and how to learn every flag.',
    canonical: `${ORIGIN}/guides/`,
    jsonLd: crumbs([['Home', '/'], ['Flag guides', '/guides/']]),
    body,
  })
}

// ── build ────────────────────────────────────────────────────────────────────
emit('/flags/', flagsHub())
for (const flag of FLAGS) emit(`/flags/${slug(flag.code)}/`, countryPage(flag))
emit('/historical/', historicalHub())
for (const r of HIST_REGIONS) emit(`/historical/${slug(r)}/`, historicalRegionPage(r))
emit('/identity/', identityHub())
for (const c of ID_CATS) emit(`/identity/${slug(c)}/`, identityPage(c))
emit('/games/', gamesPage())
// A game or tool with a landing page of its own keeps that one in the sitemap.
for (const e of [...GAMES, ...TOOLS]) emit(`/play/${e.id}/`, gamePage(e), { sitemap: !LANDING[e.id] })
emit('/flag-maker/', flagMakerPage())
emit('/flag-identifier/', identifierPage())
emit('/codex/', codexHub())
emit('/codex/peoples/', peoplesHub())
for (const r of ETHNIC_FLAGS.filter(hasPage)) emit(`/codex/peoples/${slug(peopleName(r.region))}/`, peoplesPage(r))
emit('/codex/vanished-states/', vanishedHub())
for (const r of EXTINCT_STATES) emit(`/codex/vanished-states/${slug(vanishedTitle(r.region))}/`, vanishedPage(r))
emit('/codex/organisations/', orgsPage())
emit('/codex/city-flags/', cityHub())
for (const c of CITY_CONTINENTS) if (WORLD_CITY_FLAGS.some(x => COUNTRY.has(x.country) && cityContinent(x.country, COUNTRY.get(x.country).region) === c)) emit(`/codex/city-flags/${slug(c)}/`, cityPage(c))
emit('/codex/city-flags/united-states/', usCityPage())
emit('/codex/former-us-state-flags/', formerStatesPage())
emit('/about/', aboutPage())
emit('/contact/', contactPage())
emit('/whats-new/', whatsNewPage())
emit('/flag-news/', flagNewsPage())
emit('/guides/', guidesHub())
for (const g of GUIDES) emit(`/guides/${g.slug}/`, guidePage(g))

// ── page dates ───────────────────────────────────────────────────────────────
// Each page's "Last updated" line and <lastmod> give the date its text last
// changed, not the build date. scripts/page-dates.json keeps a hash of every
// page's main text with the date it was first built that way. A local build
// (`npm run build`) records today's Boston date for any page whose text
// changed, so the file is committed along with the change. CI builds (the test
// site, the globalio.app publish) only read it: their checkouts have one
// commit of history, so for a page the file doesn't know yet they use that
// commit's date, the day the change reached main. scripts/pagequality.test.mjs
// fails while the file is out of date.
const DATES_FILE = path.join(ROOT, 'scripts/page-dates.json')
const DATES = fs.existsSync(DATES_FILE) ? JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')) : {}
const RECORD = !process.env.CI && !process.env.PRERENDER_DIST
function commitDate() {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null
  } catch { return null }
}
const CHANGED = RECORD ? bostonToday() : commitDate() ?? LAST_UPDATED
const dateOf = new Map() // urlPath → YYYY-MM-DD
const dated = (urlPath, html) => {
  const date = pageDate(DATES, urlPath, textHash(html), CHANGED, RECORD)
  dateOf.set(urlPath, date)
  // A guide's byline names the date it was last changed, once it differs
  // from the date it went up; its structured data always carries it.
  const published = html.match(/<meta property="article:published_time" content="([^"]+)"/)?.[1]
  return html.replace(DATE_SLOT, formatDate(date)).replaceAll(MODIFIED_SLOT, date)
    .replace(UPDATED_SLOT, published && date > published ? ` · updated <time datetime="${date}">${formatDate(date)}</time>` : '')
}
for (const entry of out) entry[1] = dated(entry[0], entry[1])
// The 404 page isn't about anything that changes: its line gives the site's
// own last update, the newest changelog entry's date, as Today does.
const notFound = notFoundPage().replace(DATE_SLOT, formatDate(LAST_UPDATED))
for (const f of ['privacy.html', 'terms.html']) dated(`/${f}`, fs.readFileSync(path.join(ROOT, 'public', f), 'utf8'))
if (RECORD) {
  for (const k of Object.keys(DATES)) if (!dateOf.has(k)) delete DATES[k]
  const text = formatDates(DATES)
  if (!fs.existsSync(DATES_FILE) || fs.readFileSync(DATES_FILE, 'utf8') !== text) {
    fs.writeFileSync(DATES_FILE, text)
    console.log('[prerender] updated scripts/page-dates.json (commit it with your change)')
  }
}

function sitemap() {
  const urls = [
    // The app itself: it changes with every entry in the changelog.
    { loc: `${ORIGIN}/`, priority: '1.0', freq: 'daily', date: LAST_UPDATED },
    ...out.filter(([, , inSitemap]) => inSitemap).map(([p]) => ({
      loc: ORIGIN + p,
      priority: p.split('/').filter(Boolean).length === 1 ? '0.8' : '0.6',
      freq: 'monthly',
      date: dateOf.get(p),
    })),
    { loc: `${ORIGIN}/privacy.html`, priority: '0.3', freq: 'yearly', date: dateOf.get('/privacy.html') },
    { loc: `${ORIGIN}/terms.html`, priority: '0.3', freq: 'yearly', date: dateOf.get('/terms.html') },
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.date}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`
}

if (!fs.existsSync(DIST)) {
  console.error('[prerender] dist/ not found — run `vite build` first.')
  process.exit(1)
}

let totalWords = 0
for (const [urlPath, html] of out) {
  const dir = path.join(DIST, urlPath)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), html)
  totalWords += words(html.slice(html.indexOf('<body>')))
}
fs.writeFileSync(path.join(DIST, '404.html'), notFound)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap())

console.log(`[prerender] wrote ${out.length} content pages (~${totalWords.toLocaleString('en')} words) + 404 + sitemap.`)

// Which pages were held back from search and ads, by section, and why.
const held = out.filter(([, html]) => heldBack(html))
const section = p => p.split('/').filter(Boolean).slice(0, p.startsWith('/codex/') ? 2 : 1).join('/') || '/'
const bySection = new Map()
for (const [p, html] of held) {
  const q = assess(html)
  const why = q.thin ? `${q.words} words` : `${q.words} words / ${q.images} images`
  bySection.set(section(p), [...(bySection.get(section(p)) ?? []), `${p} (${why})`])
}
console.log(`[prerender] ${out.length - held.length} pages indexed; ${held.length} held back (noindex, no ads, not in the sitemap): under ${MIN_WORDS} prose words, or ${GALLERY_MIN_IMAGES}+ images with under ${MIN_WORDS_PER_IMAGE} words each or no paragraph of ${MIN_PARAGRAPH}+ words.`)
for (const [sec, pages] of bySection) console.log(`  /${sec.replace(/^\/$/, '')}${sec === '/' ? '' : '/'} ${pages.length}: ${pages.join(', ')}`)
// How far the shortest game guide and country page are from the word floor.
const shortest = re => out.filter(([p, html]) => re.test(p) && !heldBack(html)).map(([p, html]) => [p, assess(html).words]).sort((a, b) => a[1] - b[1])[0]
for (const [what, re] of [['game guide', /^\/play\//], ['country page', /^\/flags\/[a-z]{2}\/$/]]) {
  const s = shortest(re)
  if (s) console.log(`  shortest ${what}: ${s[0]} (${s[1]} words, ${s[1] - MIN_WORDS} over the floor)`)
}

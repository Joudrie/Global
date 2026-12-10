// Which content pages are worth indexing, and when each one last changed.
// Used by scripts/prerender.mjs at build time and by scripts/pagequality.test.mjs.
//
// Thin pages: a page whose own writing is short (a /play/ page with a
// two-sentence how-to, a hub that is mostly a list of links) or that is mostly
// pictures (a gallery of city flags, the identifier's lists of flags by design,
// or a long list of captioned flags where no entry runs to a real paragraph)
// is built and linked as usual but kept out of search and out of ads:
// <meta name="robots" content="noindex, follow">, no AdSense script and no
// sitemap entry. The test is automatic, so a page that gets longer later
// qualifies on its own at the next build.
//
// Page dates: the "Last updated" line and the sitemap's <lastmod> give the
// date the page's text last changed, from scripts/page-dates.json (a hash of
// each page's text and the date it was first built that way). A local
// `npm run build` refreshes it for pages whose text changed; CI builds read it.

import { createHash } from 'node:crypto'

/** Fewer prose words than this and a page is held back from search and ads.
 *  The shortest game guide and country page clear it comfortably (the build
 *  log and scripts/pagequality.test.mjs say by how much). */
export const MIN_WORDS = 400
/** A page with at least GALLERY_MIN_IMAGES pictures is a gallery, held back
 *  however long it is, when it has fewer than MIN_WORDS_PER_IMAGE prose words
 *  per picture, or when none of its paragraphs reaches MIN_PARAGRAPH words
 *  (a list of one-line captions, however many there are). */
export const MIN_WORDS_PER_IMAGE = 6
export const MIN_PARAGRAPH = 40
export const GALLERY_MIN_IMAGES = 20

// Parts of a page that aren't its own writing: breadcrumbs, the eyebrow label,
// fact boxes, link lists, flag card grids, buttons, "Free in your browser,
// with no sign-up", related games, image credits, and the small grey print
// (class "muted": the templated lines every country page shares, such as
// "Population and area are rounded" or "Every flag that has flown over …").
// Class "np" (not prose) marks anything else a template wants left out.
const SKIP_CLASS = /(?:^|\s)(crumbs|eyebrow|when|facts|index|grid|card|cta|open-app|related|credit|muted|np)(?:\s|$)/
const SKIP_TAG = new Set(['a', 'script', 'style', 'nav', 'header', 'footer', 'noscript', 'svg', 'button', 'template'])
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
const countWords = s => decode(s).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length

/** The inside of a page's <main>, or the whole string when it has none (a page body). */
export function mainOf(html) {
  const a = html.indexOf('<main')
  if (a < 0) return html
  const start = html.indexOf('>', a) + 1
  const end = html.indexOf('</main>', start)
  return html.slice(start, end < 0 ? undefined : end)
}

/** A page's prose: { words, longest }. Words are text outside links and
 *  outside the parts listed in SKIP_CLASS / SKIP_TAG; longest is the most of
 *  them in any one paragraph (<p>). */
export function prose(html) {
  const s = mainOf(html).replace(/<!--[\s\S]*?-->/g, '')
  const stack = [] // [tag, skipping]
  let words = 0, para = 0, longest = 0
  let last = 0
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g
  const skipping = () => stack.length > 0 && stack[stack.length - 1][1]
  const inPara = () => stack.some(x => x[0] === 'p')
  const endPara = () => { longest = Math.max(longest, para); para = 0 }
  const add = text => {
    if (skipping()) return
    const n = countWords(text)
    words += n
    if (inPara()) para += n
  }
  for (let m; (m = tagRe.exec(s));) {
    add(s.slice(last, m.index))
    last = tagRe.lastIndex
    const [, close, rawTag, attrs] = m
    const tag = rawTag.toLowerCase()
    if (close) {
      // Pop to the matching open tag (tolerates an unclosed <p> or <li>).
      const i = stack.map(x => x[0]).lastIndexOf(tag)
      if (i >= 0) stack.length = i
      if (!inPara()) endPara()
      continue
    }
    if (VOID.has(tag) || attrs.trimEnd().endsWith('/')) continue
    if (tag === 'p') endPara() // a new paragraph closes an unclosed one
    const cls = attrs.match(/\bclass="([^"]*)"/)?.[1] ?? ''
    stack.push([tag, skipping() || SKIP_TAG.has(tag) || SKIP_CLASS.test(cls)])
  }
  add(s.slice(last))
  endPara()
  return { words, longest }
}

/** The prose words of a page (or of its main content); see prose(). */
export const proseWords = html => prose(html).words

/** Pictures in a page's main content. */
export const imageCount = html => (mainOf(html).match(/<img\b/g) ?? []).length

/** Whether a page earns a place in search:
 *  { words, images, longest, thin, gallery, index }. */
export function assess(html) {
  const { words, longest } = prose(html)
  const images = imageCount(html)
  const thin = words < MIN_WORDS
  const gallery = images >= GALLERY_MIN_IMAGES && (words / images < MIN_WORDS_PER_IMAGE || longest < MIN_PARAGRAPH)
  return { words, images, longest, thin, gallery, index: !thin && !gallery }
}

/** A fingerprint of everything a reader sees in the page's main content (text,
 *  links included, whitespace-insensitive): it changes when the words do, not
 *  when markup, images or ads change. A jump list (<nav class="toc">) is left
 *  out: it only repeats the page's own headings, and so is a guide's
 *  " · updated <date>" byline: the date comes from this hash, and is filled in
 *  after it is taken. */
export function textHash(html) {
  const text = decode(mainOf(html).replace(/<!--[\s\S]*?-->/g, '').replace(/ · updated <time [^>]*>[^<]*<\/time>/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<nav class="toc"[\s\S]*?<\/nav>/g, ' ')
    .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
  return createHash('sha1').update(text).digest('hex').slice(0, 12)
}

/** Today's date in Boston, where Globalio is made (the changelog's dates). */
export const bostonToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)

/**
 * The date a page's text last changed. `dates` is page-dates.json's map
 * { path: { hash, date } }. A page whose text matches keeps its date; a new or
 * changed page gets `changed` (today when building locally, the commit's date
 * in CI) and, when `record` is true, is written back into `dates`.
 */
export function pageDate(dates, urlPath, hash, changed, record) {
  const known = dates[urlPath]
  if (known?.hash === hash) return known.date
  if (record) dates[urlPath] = { hash, date: changed }
  return changed
}

/** page-dates.json's text: one page per line, sorted, so diffs stay small. */
export function formatDates(dates) {
  const keys = Object.keys(dates).sort()
  return `{\n${keys.map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(dates[k])}`).join(',\n')}\n}\n`
}

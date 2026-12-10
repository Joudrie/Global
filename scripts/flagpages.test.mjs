// Country pages (/flags/<code>/, scripts/prerender.mjs) carry a full write-up
// from src/data/flagPages.ts: a lead about the flag, the country behind it, the
// meaning, its story, design details and how to recognise it. Every country has
// one, and every page has real reading on it, not a thin template.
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
const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
const { FLAG_PAGES } = await import(path.join(ROOT, 'src/data/flagPages.ts'))
const { FLAG_MEANINGS } = await import(path.join(ROOT, 'src/data/flagMeanings.ts'))

const FIELDS = ['lead', 'place', 'meaning', 'story', 'design', 'recognise']
// Fewest words per part, so no country gets a token paragraph.
const MIN_WORDS = { lead: 40, place: 25, meaning: 70, story: 100, design: 25, recognise: 30 }
// Fewest words a country page shows outside links, in <main>.
const MIN_PAGE_WORDS = 700
const words = s => s.match(/[\p{L}\p{N}’'-]+/gu)?.length ?? 0

test('every country has a flag page write-up with all its parts', () => {
  const codes = FLAGS.map(f => f.code)
  assert.deepEqual(Object.keys(FLAG_PAGES).filter(c => !codes.includes(c)), [], 'a write-up for a country that is not in src/data/flags.ts')
  for (const f of FLAGS) {
    const p = FLAG_PAGES[f.code]
    assert.ok(p, `${f.code}: no entry in src/data/flagPages.ts`)
    for (const k of FIELDS) {
      assert.equal(typeof p[k], 'string', `${f.code}.${k}`)
      assert.ok(words(p[k]) >= MIN_WORDS[k], `${f.code}.${k}: ${words(p[k])} words, want at least ${MIN_WORDS[k]}`)
      assert.doesNotMatch(p[k], /\s{3,}|\|/, `${f.code}.${k}: stray spacing or a paragraph marker`)
    }
    // flagMeanings.ts is the short version, for the page's description.
    assert.ok(FLAG_MEANINGS[f.code], `${f.code}: no summary in src/data/flagMeanings.ts`)
    if (p.fact !== undefined) assert.ok(typeof p.fact === 'string' && words(p.fact) >= 8, `${f.code}.fact`)
    assert.deepEqual(Object.keys(p).filter(k => !FIELDS.includes(k) && k !== 'fact'), [], `${f.code}: unknown parts`)
  }
})

// Build the content pages once.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globalio-flagpages-'))
after(() => fs.rmSync(TMP, { recursive: true, force: true }))
execFileSync(process.execPath, ['--experimental-strip-types', '--import', './scripts/ts-resolve.mjs', 'scripts/prerender.mjs'],
  { cwd: ROOT, env: { ...process.env, PRERENDER_DIST: TMP }, stdio: 'pipe' })

/** Words in <main> outside links, as a reader (or a reviewer) sees them. */
function readingWords(html) {
  const main = html.match(/<main>([\s\S]*)<\/main>/)?.[1] ?? ''
  const text = main
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&[a-z]+;|&#\d+;/g, ' ')
  return words(text)
}

test(`every country page has at least ${MIN_PAGE_WORDS} words of reading outside links`, () => {
  const thin = []
  for (const f of FLAGS) {
    const html = fs.readFileSync(path.join(TMP, 'flags', f.code.toLowerCase(), 'index.html'), 'utf8')
    for (const h of ['The story of the flag', 'Design details', 'How to recognize it'])
      assert.ok(new RegExp(`<h2( id="[a-z-]+")?>${h}</h2>`).test(html), `${f.code}: no "${h}" section`)
    assert.ok(html.includes(`<p class="lead">`), `${f.code}: no lead`)
    const n = readingWords(html)
    if (n < MIN_PAGE_WORDS) thin.push(`${f.code}: ${n}`)
  }
  assert.deepEqual(thin, [], 'country pages under the minimum')
})

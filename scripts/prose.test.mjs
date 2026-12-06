// The writing on country pages (/flags/<code>/) and game guides (/play/<id>/)
// says each thing once and in plain words. Built into a temporary folder and
// read back with scripts/prose-check.mjs:
//
// - no page has more than one pair of sentences that say the same thing (the
//   notes in a country's flag history are the app's Codex data and are not
//   compared with each other, but they are compared with the page's own text);
// - none of the page's own prose uses travel-brochure filler such as "home to",
//   "renowned" or "unique" (the Codex notes are left out: they are shared with
//   the app and translated, so they change there).
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { sentences, repeats, BROCHURE } from './prose-check.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { FLAG_PAGES } = await import(path.join(ROOT, 'src/data/flagPages.ts'))
const { FLAG_MEANINGS } = await import(path.join(ROOT, 'src/data/flagMeanings.ts'))
const { FLAG_DETAILS } = await import(path.join(ROOT, 'src/data/flagDetails.ts'))
const { GAME_GUIDES } = await import(path.join(ROOT, 'scripts/game-guides.mjs'))
const { GAME_PAGES } = await import(path.join(ROOT, 'scripts/game-pages.mjs'))

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globalio-prose-'))
after(() => fs.rmSync(TMP, { recursive: true, force: true }))
execFileSync(process.execPath, ['--experimental-strip-types', '--import', './scripts/ts-resolve.mjs', 'scripts/prerender.mjs'],
  { cwd: ROOT, env: { ...process.env, PRERENDER_DIST: TMP }, stdio: 'pipe' })

const pages = () => {
  const out = []
  for (const dir of ['flags', 'play']) for (const d of fs.readdirSync(path.join(TMP, dir))) {
    const file = path.join(TMP, dir, d, 'index.html')
    // Country pages, and the /play/ pages that carry a guide.
    if (fs.existsSync(file) && (dir === 'flags' || GAME_GUIDES[d])) out.push([`/${dir}/${d}/`, fs.readFileSync(file, 'utf8')])
  }
  return out
}

test('country pages and game guides say each thing once', () => {
  const list = pages()
  assert.ok(list.length > 250, `${list.length} pages`)
  const over = list.map(([url, html]) => [url, repeats(sentences(html))]).filter(([, p]) => p.length > 1)
  assert.deepEqual(over.map(([url, p]) => `${url} ${p.length}: «${p[0].a}» ~ «${p[0].b}»`), [],
    'pages with more than one repeated pair (node scripts/prose-check.mjs <dist> lists them)')
})

test('no travel-brochure filler in country pages and game guides', () => {
  const hits = []
  for (const [url, html] of pages())
    for (const { s, entry } of sentences(html)) if (!entry && BROCHURE.test(s)) hits.push(`${url}: ${s}`)
  // The sources too, including what only reaches the meta description.
  const check = (where, text) => { if (BROCHURE.test(text)) hits.push(`${where}: ${text.match(BROCHURE)[0]}`) }
  for (const [c, p] of Object.entries(FLAG_PAGES)) for (const [k, v] of Object.entries(p)) check(`flagPages ${c}.${k}`, v)
  for (const [c, v] of Object.entries(FLAG_MEANINGS)) check(`flagMeanings ${c}`, v)
  for (const [c, v] of Object.entries(FLAG_DETAILS)) check(`flagDetails ${c}`, v)
  for (const [id, g] of Object.entries(GAME_GUIDES)) check(`guide ${id}`, JSON.stringify(g))
  for (const [id, p] of Object.entries(GAME_PAGES)) check(`game page ${id}`, `${p.tagline} ${p.how}`)
  assert.deepEqual(hits, [])
})

test('the checker finds a restated sentence and brochure words', () => {
  const page = '<main><p>Black represents the people of Kenya, red the blood shed in the fight for independence. ' +
    'The Maasai shield stands for the defence of freedom.</p><p>Officially, black represents the people of Kenya, ' +
    'red the blood shed during the struggle for independence.</p></main>'
  assert.equal(repeats(sentences(page)).length, 1)
  assert.ok(BROCHURE.test('Kenya is home to the Great Rift Valley'))
  assert.ok(!BROCHURE.test('Kenya has the Great Rift Valley'))
})

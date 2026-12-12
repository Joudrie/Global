// Flag Proposals (test site only): the Codex section after Former U.S. State
// Flags (src/components/CodexScreen.tsx), its data (src/data/flagProposals.ts)
// and its switch (src/features.ts → FLAG_PROPOSALS_TEST), which is off outside
// the test site, so globalio.app shows no change, the Mega Codex included.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const F = await src('features.ts')
const P = await src('data/flagProposals.ts')
const { FLAGS } = await src('data/flags.ts')
const { CODEX_COUNTS, PROPOSAL_COUNTS } = await src('data/codexCounts.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')

test('the switch: off on globalio.app, on on the test site and in dev, ?proposals= forces it', () => {
  assert.equal(F.proposalsOn('', false, '/'), false, 'globalio.app')
  assert.equal(F.proposalsOn('?play=flagfusion', false, '/'), false, 'globalio.app, any link')
  assert.equal(F.proposalsOn('', false, '/Global/'), true, 'the test site')
  assert.equal(F.proposalsOn('', true, '/'), true, 'dev')
  assert.equal(F.proposalsOn('?proposals=1', false, '/'), true)
  assert.equal(F.proposalsOn('?proposals=0', false, '/Global/'), false)
  assert.equal(F.proposalsOn('?proposals=0', true, '/'), false)
  assert.equal(F.FLAG_PROPOSALS_TEST(), false, 'off outside a browser (and so outside the test site)')
})

test('off, nothing of it reaches globalio.app: the section, the menu row, the Mega Codex and its count', async () => {
  const codex = read('src/components/CodexScreen.tsx')
  assert.match(codex, /const PROPOSALS_ON = FLAG_PROPOSALS_TEST\(\)/)
  assert.match(codex, /\{!isSearching && <FormerStateFlagsSection \/>\}\n(\s*\{\/\*[^\n]*\*\/\}\n)?\s*\{!isSearching && PROPOSALS_ON && <FlagProposalsSection \/>\}/, 'right after Former U.S. State Flags, behind the switch')
  assert.match(codex, /const BASE_FLAGS = PROPOSALS_ON\n\s*\? lazyData\(.*withProposals/, 'search and the wall take the proposals only with the switch on')
  assert.match(codex, /import\('\.\.\/data\/flagProposals'\)/)
  for (const f of ['src/components/CodexScreen.tsx', 'src/components/MegaCodexScreen.tsx', 'src/data/megaCodex.ts'])
    for (const m of read(f).matchAll(/^import\s+(?!type\b)[^\n]*from\s+['"]([^'"]+)['"]/gm)) assert.ok(!/flagProposals/.test(m[1]), `${f}: imports the data eagerly`)
  // The Mega Codex's own list (and CODEX_COUNTS.mega) has no proposals.
  const titles = new Set(ALL_FLAGS_AZ.map(f => f.title))
  assert.ok(P.proposalMegaFlags().every(f => !titles.has(f.title)))
  assert.equal(CODEX_COUNTS.mega, ALL_FLAGS_AZ.length)
  assert.ok(!('proposals' in CODEX_COUNTS), 'not a flashcard deck while it is test-only')
  const M = await src('ui/sideMenu.ts')
  assert.ok(!M.codexItems().some(i => i.id === 'codex:proposals'), 'no menu row off')
  const on = M.codexItems(true).map(i => i.go.section)
  assert.equal(on.at(-1), 'proposals', 'last in the menu, after Former U.S. State Flags')
  assert.equal(on.at(-2), 'formerstates')
  assert.ok(codex.includes("useState(useJump('proposals'))") && codex.includes('data-codex-section="proposals"'), 'the menu can open and scroll to it')
  assert.match(read('src/components/SideMenu.tsx'), /proposals: Lightbulb/)
})

test('proposals: real countries, years in order, a line, a Commons file and a free licence each', async () => {
  const { commonsFlag } = await src('data/flagUrl.ts')
  const codes = new Set(FLAGS.map(f => f.code))
  const FREE = /^(Public domain|CC0|CC BY(-SA)? \d\.\d( NZ)?)$/
  const year = new Date().getFullYear()
  const list = P.FLAG_PROPOSALS
  assert.ok(list.length >= 150, `proposals: ${list.length}`)
  assert.equal(new Set(list.map(x => x.id)).size, list.length, 'unique ids')
  assert.equal(new Set(list.map(x => x.file)).size, list.length, 'one file once')
  const titles = P.proposalMegaFlags().map(f => f.title)
  assert.equal(new Set(titles).size, titles.length, 'unique titles')
  assert.deepEqual(PROPOSAL_COUNTS, { proposals: list.length, countries: new Set(list.map(x => x.country)).size }, 'update PROPOSAL_COUNTS in src/data/codexCounts.ts')
  let prev = null
  for (const x of list) {
    const where = x.id
    assert.ok(codes.has(x.country) || x.country === P.ANTARCTICA, `${where}: not a country`)
    assert.ok(Number.isInteger(x.year) && x.year >= 1600 && x.year <= year, `${where}: year`)
    if (prev?.country === x.country) assert.ok(prev.year <= x.year, `${where}: oldest first`)
    prev = x
    assert.match(x.note, /^[A-Z][^<>{}[\]]{20,110}[^.]$/, `${where}: one short line`)
    assert.match(x.licence, FREE, `${where}: licence`)
    if (/^CC/.test(x.licence)) assert.match(P.licenceUrl(x.licence) ?? 'https://creativecommons.org/', /^https:\/\/creativecommons\.org\//, `${where}: licence link`)
    assert.equal(typeof x.author, 'string')
    assert.equal(x.flagUrl, commonsFlag(x.file.replace(/ /g, '_')), `${where}: flagUrl and file disagree`)
    assert.match(P.commonsPage(x.file), /^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/, `${where}: Commons page`)
    assert.match(P.proposalArticle(x.country), /^https:\/\/en\.wikipedia\.org\/wiki\//)
  }
  // The ones asked for are there.
  const has = (country, test, what) => assert.ok(list.some(x => x.country === country && test(x)), what)
  has('NZ', x => x.name === 'Red Peak', 'Red Peak')
  has('NZ', x => x.name === 'Silver Fern (Black, White and Blue)' && /Won New Zealand's first flag referendum/.test(x.note), 'the Lockwood finalist')
  has('CA', x => x.name === 'Pearson Pennant', 'the Pearson Pennant')
  has('IQ', x => x.year === 2004, 'Iraq 2004')
  has('ZA', x => x.year === 1994, 'South Africa 1994')
  has('FJ', x => x.year === 2015, 'Fiji 2015')
  for (const [y, who] of [[1978, 'Whitney Smith'], [1996, 'Graham Bartram'], [2018, 'Evan Townsend'], [2024, 'Graham Bartram']]) has('AQ', x => x.year === y && x.designer === who, `Antarctica ${y}`)
})

test('on, the Mega Codex and search find every proposal ("silver fern" too)', async () => {
  const { megaIndex, megaSearch } = await src('utils/megaSearch.ts')
  const all = P.withProposals(ALL_FLAGS_AZ)
  assert.equal(all.length, ALL_FLAGS_AZ.length + P.FLAG_PROPOSALS.length)
  const titles = new Set(all.map(f => f.title))
  for (const f of P.proposalMegaFlags()) assert.ok(titles.has(f.title), f.title)
  const hits = megaSearch(megaIndex(all, () => []), 'silver fern').hits.map(f => f.title)
  assert.ok(hits.some(t => /^Silver Fern \(Black, White and Blue\)/.test(t)), hits.slice(0, 5).join(' | '))
})

// Greek Life (test site only): the Codex section after Flag Proposals
// (src/components/CodexScreen.tsx), its data (src/data/greekLife.ts) and its
// switch (src/features.ts → GREEK_LIFE_TEST), which is off outside the test
// site, so globalio.app shows no change, the Mega Codex included.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const F = await src('features.ts')
const G = await src('data/greekLife.ts')
const { CODEX_COUNTS, GREEK_COUNTS } = await src('data/codexCounts.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')

test('the switch: on everywhere since 2026-12-12, ?greek=0 turns it off', () => {
  assert.equal(F.greekLifeOn('', false, '/'), true, 'globalio.app')
  assert.equal(F.greekLifeOn('?play=flagfusion'), true, 'globalio.app, any link')
  assert.equal(F.greekLifeOn('', false, '/Global/'), true, 'the test site')
  assert.equal(F.greekLifeOn('?greek=1'), true)
  assert.equal(F.greekLifeOn('?greek=0', false, '/Global/'), false)
  assert.equal(F.greekLifeOn('?greek=0', true, '/'), false)
  assert.equal(F.GREEK_LIFE_TEST(), true, 'on outside a browser too')
})

test('behind its switch: the section, the menu row, search, the Mega Codex and its count', async () => {
  const codex = read('src/components/CodexScreen.tsx')
  assert.match(codex, /const GREEK_ON = GREEK_LIFE_TEST\(\)/)
  assert.match(codex, /\{!isSearching && PROPOSALS_ON && <FlagProposalsSection \/>\}\n(\s*\{\/\*[^\n]*\*\/\}\n)?\s*\{!isSearching && GREEK_ON && <GreekLifeSection \/>\}/, 'right after Flag Proposals, behind the switch')
  assert.match(codex, /const ALL_FLAGS = GREEK_ON\n\s*\? lazyData\(.*withGreekLife/, 'the wall takes its flags only with the switch on')
  assert.match(codex, /const SEARCH_FLAGS = GREEK_ON\n\s*\? lazyData\(.*greekSearchOnly/, 'search takes the ones without an image only with the switch on')
  for (const f of ['src/components/CodexScreen.tsx', 'src/components/MegaCodexScreen.tsx', 'src/data/megaCodex.ts', 'src/ui/sideMenu.ts'])
    for (const m of read(f).matchAll(/^import\s+(?!type\b)[^\n]*from\s+['"]([^'"]+)['"]/gm)) assert.ok(!/greekLife/.test(m[1]), `${f}: imports the data eagerly`)
  assert.match(read('src/components/MegaCodexScreen.tsx'), /if \(!GREEK_LIFE_TEST\(\)\) return\n\s*let live = true\n\s*import\("\.\.\/data\/greekLife"\)/, 'the other wall too, behind the switch')
  // The Mega Codex's own list (and CODEX_COUNTS.mega) has none of it.
  const titles = new Set(ALL_FLAGS_AZ.map(f => f.title))
  assert.ok(G.greekMegaFlags().every(f => !titles.has(f.title)))
  assert.equal(CODEX_COUNTS.mega, ALL_FLAGS_AZ.length)
  assert.ok(!('greek' in CODEX_COUNTS), 'not a flashcard deck while it is test-only')
  const M = await src('ui/sideMenu.ts')
  assert.ok(!M.codexItems(true, false).some(i => i.id === 'codex:greek'), 'no menu row off')
  const on = M.codexItems(true, true).map(i => i.go.section)
  assert.equal(on.at(-1), 'greek', 'last in the menu, after Flag Proposals')
  assert.equal(on.at(-2), 'proposals')
  assert.equal(M.codexItems(false, true).at(-1).go.section, 'greek', 'on its own switch')
  assert.ok(codex.includes("useState(useJump('greek'))") && codex.includes('data-codex-section="greek"'), 'the menu can open and scroll to it')
  assert.match(read('src/components/SideMenu.tsx'), /greek: GraduationCap/)
})

test('the Codex format: CodexRow with FlagThumb or NoFlagThumb, two rows (Fraternities, Sororities), no new layout', () => {
  const codex = read('src/components/CodexScreen.tsx')
  const section = codex.slice(codex.indexOf('function GreekLifeSection'), codex.indexOf('function GreekDetail'))
  assert.ok(section.length > 200)
  assert.equal(section.match(/<CodexRow /g)?.length, 2, 'a group row and an organization row')
  assert.equal(section.match(/<FlagThumb /g)?.length, 2)
  assert.equal(section.match(/<NoFlagThumb \/>/g)?.length, 2)
  assert.match(section, /<Nest color=\{color\}>/)
  assert.match(codex, /const GREEK_KINDS: GreekKind\[\] = \['fraternity', 'sorority'\]/)
  assert.doesNotMatch(section, /grid|gridTemplate/, 'no grid')
  const detail = codex.slice(codex.indexOf('function GreekDetail'), codex.indexOf('// The overwhelmingly-massive'))
  assert.match(detail, /<SourceCredit lines=\{\[\.\.\.commonsLines\(/, 'the credit')
  assert.match(detail, /x\.drawn \? \[\{ label: SOURCE_LABELS\.image, text: t\('Drawn by Globalio from the organization’s flag'\) \}\]/, 'a drawn flag says so')
  assert.match(detail, /x\.flagUrl && <RemixButton /, 'Redesign where there is a flag')
})

test('the organizations: names, Greek letters, years, a line, an article, and a free Commons image or the flag in words', async () => {
  const { commonsFlag } = await src('data/flagUrl.ts')
  const FREE = /^(Public domain|CC0|CC BY(-SA)? \d\.\d)$/
  const year = new Date().getFullYear()
  const list = G.GREEK_ORGS
  assert.equal(new Set(list.map(x => x.id)).size, list.length, 'unique ids')
  assert.equal(new Set(list.map(x => x.name)).size, list.length, 'unique names')
  const files = list.filter(x => x.file).map(x => x.file)
  assert.equal(new Set(files).size, files.length, 'one file once')
  const titles = [...G.greekMegaFlags(), ...G.greekSearchOnly()].map(f => f.title)
  assert.equal(new Set(titles).size, list.length, 'unique titles, one per organization')
  for (const x of list) {
    const where = x.name
    assert.ok(['fraternity', 'sorority'].includes(x.kind), `${where}: kind`)
    assert.match(x.letters, /^([ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩα]{1,4})?$/, `${where}: Greek letters`)
    assert.ok(Number.isInteger(x.year) && x.year >= 1776 && x.year <= year, `${where}: year`)
    assert.match(x.note, /^Founded (at|in) [^<>{}[\]]{10,120}[^.]$/, `${where}: one short line`)
    assert.ok(x.note.includes(String(x.year)), `${where}: the line has its year`)
    assert.match(x.article, /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/, `${where}: article`)
    if (x.drawn) {
      // Drawn by Globalio (public/greek/<id>.svg): no file, author or licence of its own.
      assert.equal(x.flagUrl, `/greek/${x.id}.svg`, `${where}: its drawing`)
      assert.ok(fs.existsSync(path.join(ROOT, 'public', x.flagUrl)), `${where}: the drawing is there`)
      assert.ok(!x.file && !x.author && !x.licence && !x.flagText && !x.colors, `${where}: a drawing, nothing else`)
    } else if (x.flagUrl) {
      assert.match(x.licence, FREE, `${where}: licence`)
      assert.ok(x.author, `${where}: author`)
      if (x.file.startsWith('en:')) {
        // A free file kept on English Wikipedia alone (enImg): linked and credited there.
        assert.equal(x.flagUrl, 'https://en.wikipedia.org/wiki/Special:FilePath/' + x.file.slice(3).replace(/ /g, '_'), `${where}: flagUrl and file disagree`)
        assert.match(G.commonsPage(x.file), /^https:\/\/en\.wikipedia\.org\/wiki\/File:\S+$/, `${where}: its Wikipedia page`)
      } else {
        assert.equal(x.flagUrl, commonsFlag(x.file.replace(/ /g, '_')), `${where}: flagUrl and file disagree`)
        assert.match(G.commonsPage(x.file), /^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/, `${where}: Commons page`)
      }
      assert.ok(!x.flagText && !x.colors, `${where}: an image or words, not both`)
    } else {
      assert.ok(!x.file && !x.author && !x.licence, `${where}: no image, no credit`)
      assert.ok(!!x.flagText !== !!x.colors, `${where}: the flag in words, or else its colors`)
      if (x.flagText) assert.match(x.flagText, /^[A-Z][^<>{}[\]]{10,160}[^.]$/, `${where}: one line`)
      if (x.colors) assert.match(x.colors, /^[a-zé][a-zé ,]+[a-z]$/, `${where}: colors in lower case`)
    }
  }
  // Every image is self-hosted under /cf/ or still a Wikimedia link (Commons, or
  // English Wikipedia for a file kept only there), never anything else.
  for (const x of list.filter(x => x.flagUrl)) assert.match(x.flagUrl, /^(\/greek\/[a-z-]+\.svg|\/cf\/[0-9a-f]{16}\.(svg|png|jpg|gif)|https:\/\/(commons|en)\.wiki[mp]edia\.org\/wiki\/Special:FilePath\/\S+)$/, x.name)
})

test('the lists asked for: all 26 NPC sororities, the Divine Nine, the big NIC fraternities', () => {
  const names = new Set(G.GREEK_ORGS.map(x => x.name))
  const kind = n => G.GREEK_ORGS.find(x => x.name === n)?.kind
  const NPC = ['Alpha Chi Omega', 'Alpha Delta Pi', 'Alpha Epsilon Phi', 'Alpha Gamma Delta', 'Alpha Omicron Pi', 'Alpha Phi',
    'Alpha Sigma Alpha', 'Alpha Sigma Tau', 'Alpha Xi Delta', 'Chi Omega', 'Delta Delta Delta', 'Delta Gamma', 'Delta Phi Epsilon',
    'Delta Zeta', 'Gamma Phi Beta', 'Kappa Alpha Theta', 'Kappa Delta', 'Kappa Kappa Gamma', 'Phi Mu', 'Phi Sigma Sigma',
    'Pi Beta Phi', 'Sigma Delta Tau', 'Sigma Kappa', 'Sigma Sigma Sigma', 'Theta Phi Alpha', 'Zeta Tau Alpha']
  assert.equal(NPC.length, 26)
  for (const n of NPC) assert.equal(kind(n), 'sorority', n)
  const NINE = { 'Alpha Phi Alpha': 'fraternity', 'Kappa Alpha Psi': 'fraternity', 'Omega Psi Phi': 'fraternity', 'Phi Beta Sigma': 'fraternity',
    'Iota Phi Theta': 'fraternity', 'Alpha Kappa Alpha': 'sorority', 'Delta Sigma Theta': 'sorority', 'Zeta Phi Beta': 'sorority', 'Sigma Gamma Rho': 'sorority' }
  for (const [n, k] of Object.entries(NINE)) assert.equal(kind(n), k, n)
  for (const n of ['Sigma Alpha Epsilon', 'Sigma Chi', 'Pi Kappa Alpha', 'Sigma Phi Epsilon', 'Kappa Sigma', 'Alpha Tau Omega', 'Lambda Chi Alpha',
    'Phi Delta Theta', 'Beta Theta Pi', 'Delta Tau Delta', 'Phi Gamma Delta', 'Theta Chi', 'Pi Kappa Phi', 'Kappa Alpha Order', 'Sigma Nu',
    'Delta Sigma Phi', 'Phi Kappa Psi', 'Alpha Sigma Phi', 'Tau Kappa Epsilon', 'Zeta Beta Tau']) assert.equal(kind(n), 'fraternity', n)
  assert.ok(names.has('Sigma Chi') && G.GREEK_ORGS.find(x => x.name === 'Sigma Chi').flagUrl, "Sigma Chi's flag")
  // Left without an image on purpose: a weak license or a drawing that doesn't match the flag.
  for (const n of ['Theta Chi', 'Delta Chi', 'Kappa Alpha Order']) assert.ok(names.has(n) && !G.GREEK_ORGS.find(x => x.name === n).flagUrl, `${n}: no image`)
  const queued = read('scripts/flags/cf/files.txt').split('\n')
  for (const f of ['Theta-chi-flag.png', 'Us dchi.gif', 'Kappa Alpha Order flag.svg']) assert.ok(!queued.includes(f), `${f}: not queued for self-hosting`)
  assert.equal(G.greekMegaFlags().length, 18, 'eighteen flags on the Mega Codex wall')
})

test('the counts: GREEK_COUNTS matches the data', () => {
  const list = G.GREEK_ORGS
  const f = list.filter(x => x.kind === 'fraternity'), s = list.filter(x => x.kind === 'sorority')
  assert.deepEqual(GREEK_COUNTS, {
    orgs: list.length, fraternities: f.length, sororities: s.length,
    flaggedFraternities: f.filter(x => x.flagUrl).length, flaggedSororities: s.filter(x => x.flagUrl).length,
  }, 'update GREEK_COUNTS in src/data/codexCounts.ts')
})

test('the order: with a flag first, A–Z by English name; then without, A–Z', () => {
  for (const k of ['fraternity', 'sorority']) {
    const list = G.greekOrder(G.GREEK_ORGS.filter(x => x.kind === k))
    const firstBare = list.findIndex(x => !x.flagUrl)
    if (firstBare >= 0) assert.ok(list.slice(firstBare).every(x => !x.flagUrl), `${k}: flags first`)
    const az = a => a.every((x, i) => i === 0 || a[i - 1].name.localeCompare(x.name, 'en', { sensitivity: 'base' }) < 0)
    assert.ok(az(list.filter(x => x.flagUrl)) && az(list.filter(x => !x.flagUrl)), `${k}: A–Z`)
  }
})

test('on, search finds an organization (with a flag or without) and the Mega Codex only those with a flag', async () => {
  const { megaIndex, megaSearch } = await src('utils/megaSearch.ts')
  const { normName } = await src('utils/pickOnEnter.ts')
  const all = G.withGreekLife(ALL_FLAGS_AZ)
  const withImage = G.GREEK_ORGS.filter(x => x.flagUrl)
  assert.equal(all.length, ALL_FLAGS_AZ.length + withImage.length)
  assert.ok(all.every(f => f.url), 'no flag without an image on the wall')
  const wall = megaSearch(megaIndex(all, () => []), 'sigma chi').hits.map(f => f.title)
  assert.ok(wall.includes('Sigma Chi (fraternity, ΣΧ)'), wall.slice(0, 5).join(' | '))
  // The Codex's search (CodexScreen → otherFlagMatches): titles, normalized, contain the query.
  const search = [...all, ...G.greekSearchOnly()]
  const find = q => search.filter(f => normName(f.title).includes(normName(q))).map(f => f.title)
  assert.ok(find('alpha phi alpha').includes('Alpha Phi Alpha (fraternity, ΑΦΑ)'), 'one without an image')
  assert.ok(find('Sigma Chi').includes('Sigma Chi (fraternity, ΣΧ)'), 'one with an image')
  assert.equal(find('sorority').length, G.GREEK_ORGS.filter(x => x.kind === 'sorority').length, 'every sorority by the word')
  const bare = G.greekSearchOnly().find(f => f.title.startsWith('Alpha Phi Alpha'))
  assert.equal(bare.url, '', 'drawn with the "No flag" tile')
  assert.match(bare.fact, /old gold and black/)
})

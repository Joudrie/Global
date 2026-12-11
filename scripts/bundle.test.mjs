// The home screen avoids importing big data modules by keeping a few copied
// values (see src/data/posterShapes.ts, SUB_FLAG_COUNT in src/ui/registry.ts and
// CODEX_COUNTS in src/data/codexCounts.ts).
// These tests fail if the copies drift from their sources.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))

test('SUB_FLAG_COUNT matches SUB_FLAGS.length', async () => {
  const { SUB_FLAGS } = await src('data/subdivisions.ts')
  const { SUB_FLAG_COUNT } = await src('ui/registry.ts')
  assert.equal(SUB_FLAG_COUNT, SUB_FLAGS.length)
})

test('poster subdivision flags match SUB_FLAGS', async () => {
  const { SUB_FLAGS } = await src('data/subdivisions.ts')
  const { POSTER_SUB_URLS } = await src('data/posterShapes.ts')
  for (const [code, url] of Object.entries(POSTER_SUB_URLS)) {
    assert.equal(url, SUB_FLAGS.find(s => s.code === code)?.flagUrl, code)
  }
})

test('poster shapes match the simplified world map', async () => {
  const { buildWorldPaths, readWorld, posterFile, POSTER_FILE } = await import(path.join(ROOT, 'scripts/world-paths.mjs'))
  const { POSTER_MAP_VIEWBOX } = await src('data/posterShapes.ts')
  assert.equal(POSTER_MAP_VIEWBOX, readWorld().viewBox)
  assert.ok(fs.readFileSync(POSTER_FILE, 'utf8') === posterFile(buildWorldPaths().detail),
    'src/data/posterShapes.ts is stale: run scripts/world-paths.mjs (see its header)')
})

test('CODEX_COUNTS match the Codex galleries', async () => {
  const { CODEX_COUNTS } = await src('data/codexCounts.ts')
  const g = await src('data/codexGalleries.ts')
  const { ETHNIC_FLAGS } = await src('data/ethnicFlags.ts')
  const { IDENTITY_FLAGS, IDENTITY_CATEGORIES, SIGNAL_FLAGS } = await src('data/identityFlags.ts')
  const { EXTINCT_STATES } = await src('data/extinctStates.ts')
  const { HISTORICAL_FLAGS } = await src('data/historicalFlags.ts')
  const { ORG_FLAGS } = await src('data/orgFlags.ts')
  const { ALL_ATLAS_CITIES } = await src('data/cityAtlas.ts')
  const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
  const { COATS_OF_ARMS } = await src('data/coatsOfArms.ts')
  const { FORMER_STATE_FLAGS } = await src('data/formerStateFlags.ts')
  const inCat = c => IDENTITY_FLAGS.filter(f => f.category === c).length
  assert.deepEqual(CODEX_COUNTS, {
    mega: ALL_FLAGS_AZ.length,
    peoples: g.rowCount(g.peoplesRegions(ETHNIC_FLAGS, IDENTITY_FLAGS)),
    identity: IDENTITY_CATEGORIES.filter(g.isIdentityMain).map(c => [c, inCat(c)]),
    micronations: inCat('Micronations'),
    extinct: g.rowCount(g.extinctRegions(EXTINCT_STATES, HISTORICAL_FLAGS)),
    cities: ALL_ATLAS_CITIES.length,
    orgs: g.rowCount(g.orgRegions(ORG_FLAGS)),
    signal: SIGNAL_FLAGS.length,
    arms: COATS_OF_ARMS.length,
    formerStates: FORMER_STATE_FLAGS.length,
  }, 'update src/data/codexCounts.ts')
})

test('every Codex section is a flashcard deck, and DECK_COUNTS match the decks', async () => {
  const { CODEX_COUNTS } = await src('data/codexCounts.ts')
  const { DECK_COUNTS, DECK_REGIONS, loadCodexDeck } = await src('data/codexDecks.ts')
  // One deck per "Beyond countries" section: each identity category shown as
  // its own section, plus every other entry in CODEX_COUNTS.
  const sections = Object.keys(CODEX_COUNTS).length - 1 + CODEX_COUNTS.identity.length
  assert.equal(Object.keys(DECK_COUNTS).length, sections, 'a Codex section has no flashcard deck (src/data/codexDecks.ts)')
  for (const id of Object.keys(DECK_COUNTS)) {
    const groups = await loadCodexDeck(id)
    const cards = groups.flatMap(g => g.cards)
    assert.equal(cards.length, DECK_COUNTS[id], `${id}: update DECK_COUNTS in src/data/codexDecks.ts`)
    assert.ok(cards.every(c => c.flagUrl && c.name && !/[<>]/.test(c.name)), `${id}: every card has a flag and a plain name`)
    assert.equal(new Set(cards.map(c => c.key)).size, cards.length, `${id}: card keys are unique`)
    assert.equal(groups.length > 1, DECK_REGIONS.includes(id), `${id}: split by region only when DECK_REGIONS says so`)
    assert.ok(groups.every(g => g.cards.length && (groups.length === 1 || g.label)), `${id}: every region has a name and cards`)
  }
})

test('onboarding flags match fp()', async () => {
  const { fp } = await src('data/codex.ts')
  const text = fs.readFileSync(path.join(ROOT, 'src/components/Onboarding.tsx'), 'utf8')
  const val = name => text.match(new RegExp(`const ${name} = "([^"]+)"`))?.[1]
  assert.equal(val('ESTELADA'), fp('Estelada_blava.svg'))
  assert.equal(val('KANAKA'), fp('Kanaka_Maoli_flag.svg'))
})

test('GamePoster historical art matches fp()', async () => {
  const { fp } = await src('data/codex.ts')
  const text = fs.readFileSync(path.join(ROOT, 'src/components/GamePoster.tsx'), 'utf8')
  for (const m of text.matchAll(/= "(\/cf\/[^"]+)"\s*\/\/ (\S+)/g)) assert.equal(m[1], fp(m[2]), m[2])
})

test('game counts in index.html and the manifest match GAME_COUNT', async () => {
  const { GAME_COUNT } = await src('ui/registry.ts')
  for (const f of ['index.html', 'public/manifest.webmanifest']) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8')
    const counts = [...text.matchAll(/(\d+) (?:free games|ways to play|flag and geography games)/g)].map(m => +m[1])
    assert.ok(counts.length, `${f}: no game count found`)
    for (const n of counts) assert.equal(n, GAME_COUNT, f)
  }
})

test('Codex gallery names carry no wiki or HTML markup, and every row has an image', async () => {
  const g = await src('data/codexGalleries.ts')
  const { ETHNIC_FLAGS } = await src('data/ethnicFlags.ts')
  const { IDENTITY_FLAGS } = await src('data/identityFlags.ts')
  const { EXTINCT_STATES } = await src('data/extinctStates.ts')
  const { HISTORICAL_FLAGS } = await src('data/historicalFlags.ts')
  const { ORG_FLAGS } = await src('data/orgFlags.ts')
  const rows = [...g.peoplesRegions(ETHNIC_FLAGS, IDENTITY_FLAGS), ...g.extinctRegions(EXTINCT_STATES, HISTORICAL_FLAGS), ...g.orgRegions(ORG_FLAGS)]
    .flatMap(r => r.groups.flatMap(x => x.items))
  const marked = rows.filter(r => /<[^>]+>|''|\[\[|\{\{|&[a-z]+;/.test(r.title + ' ' + r.detail)).map(r => r.title)
  assert.deepEqual(marked, [], 'strip the markup from these names')
  assert.deepEqual(rows.filter(r => !r.file).map(r => r.title), [], 'a row with no image should be left out')
  const orgs = g.orgRegions(ORG_FLAGS).flatMap(r => r.groups.flatMap(x => x.items)).map(r => r.title)
  assert.ok(orgs.includes('the Commonwealth of Nations') || orgs.some(t => /Commonwealth of Nations/.test(t)), 'the Commonwealth has its flag')
  assert.ok(orgs.some(t => /Baltic Assembly/.test(t)), 'the Baltic Assembly has its flag')
})

test('every former state in the Codex says what it was and when (data/stateLines.ts)', async () => {
  const g = await src('data/codexGalleries.ts')
  const { EXTINCT_STATES } = await src('data/extinctStates.ts')
  const { HISTORICAL_FLAGS } = await src('data/historicalFlags.ts')
  const lines = await src('data/stateLines.ts')
  const rows = g.extinctRegions(EXTINCT_STATES, HISTORICAL_FLAGS, lines).flatMap(r => r.groups.flatMap(x => x.items))
  assert.deepEqual(rows.filter(r => !r.kind).map(r => r.title), [], 'add these rows to src/data/stateLines.ts')
  assert.deepEqual(HISTORICAL_FLAGS.filter(h => !lines.HISTORICAL_LINES[h.id]).map(h => h.id), [], 'add these ids to HISTORICAL_LINES')
  const titles = new Set(rows.map(r => r.title))
  const ids = new Set(HISTORICAL_FLAGS.map(h => h.id))
  assert.deepEqual([...Object.keys(lines.EXTINCT_LINES).filter(k => !titles.has(k)), ...Object.keys(lines.HISTORICAL_LINES).filter(k => !ids.has(k))], [], 'no row has these lines any more')
  // "1918", "1871–1918", "c. 1390–1914", "until 1282", "1113–present", "1300s–present", periods joined by ", "; "" for undated
  const end = '(?:c\\. )?\\d{3,4}s?'
  const period = new RegExp(`^(?:until \\d{3,4}|${end}(?:–(?:${end}|present))?)$`)
  const bad = [...Object.values(lines.EXTINCT_LINES), ...Object.values(lines.HISTORICAL_LINES)]
    .filter(([kind, years]) => !kind || (years && !years.split(', ').every(p => period.test(p))))
  assert.deepEqual(bad, [], 'years these can\'t write')
})

test('every self-hosted SVG declares the SVG namespace, or browsers will not draw it as an image', () => {
  // An <svg> root without xmlns="http://www.w3.org/2000/svg" loads fine but
  // never draws in an <img> (Yonkers' city flag showed a broken icon).
  const NS = 'http://www.w3.org/2000/svg'
  const files = []
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.svg')) files.push(p) } }
  walk(path.join(ROOT, 'public'))
  const bad = files.filter(f => {
    const buf = fs.readFileSync(f).subarray(0, 65536)
    const head = buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('latin1')
    const root = head.match(/<(?:([\w-]+):)?svg\b[^>]*>/)
    if (!root) return true
    const attr = root[1] ? `xmlns:${root[1]}` : 'xmlns'
    const value = root[0].match(new RegExp(`\\s${attr}\\s*=\\s*["']([^"']*)["']`))?.[1]
    // Illustrator files name it through an entity: xmlns="&ns_svg;".
    const entity = value?.match(/^&([\w.-]+);$/)?.[1]
    const resolved = entity ? head.match(new RegExp(`<!ENTITY\\s+${entity}\\s+["']([^"']*)["']`))?.[1] : value
    return resolved !== NS
  }).map(f => path.relative(ROOT, f))
  assert.ok(files.length > 1000, 'found the hosted flags')
  assert.deepEqual(bad, [], 'add xmlns="http://www.w3.org/2000/svg" to the <svg> tag')
})

test('text fields are at least 16px, so iPhone Safari does not zoom the page in on focus', () => {
  const dir = path.join(ROOT, 'src/components')
  const small = []
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.tsx') && !/FlagStudio|FlagDiagnostics/.test(f))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8')
    for (const m of s.matchAll(/<(input|textarea)\b/g)) {
      const el = s.slice(m.index, s.indexOf('/>', m.index) + 2)
      if (/type="(range|checkbox|radio|file|hidden|color)"/.test(el) || /className="[^"]*pf-input/.test(el)) continue
      const px = el.match(/fontSize: ?([0-9.]+)/)
      const tw = /\btext-(xs|sm)\b/.test(el)
      if ((px && +px[1] < 16) || (!px && tw)) small.push(`${f}:${s.slice(0, m.index).split('\n').length}`)
    }
  }
  assert.deepEqual(small, [])
})

// Every module the first load runs: src/main.tsx and its static imports, all
// the way down (import type and import() don't count; Vite splits at import()).
function firstLoad() {
  const seen = new Set()
  const visit = file => {
    if (seen.has(file)) return
    seen.add(file)
    const text = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"'`])\/\/.*$/gm, '$1')
    for (const m of text.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\s+from\s+)?["'](\.{1,2}\/[^"']+)["']/gm)) {
      const base = path.resolve(path.dirname(file), m[1])
      const hit = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')].find(f => fs.existsSync(f) && fs.statSync(f).isFile())
      assert.ok(hit, `${path.relative(ROOT, file)}: can't find ${m[1]}`)
      if (/\.tsx?$/.test(hit)) visit(hit)
    }
  }
  visit(path.join(ROOT, 'src/main.tsx'))
  return [...seen].map(f => path.relative(path.join(ROOT, 'src'), f).split(path.sep).join('/'))
}

test('Today\'s first load leaves out the Play tab, the posters, the merge rules and the game data', () => {
  const first = firstLoad()
  // The guard finds the home screen itself…
  for (const f of ['App.tsx', 'components/MainTabs.tsx', 'utils/snapshot.ts', 'components/FlagStudioArt.tsx'])
    assert.ok(first.includes(f), `${f} is part of the first load`)
  // …and none of what loads later (each is behind an import() or used by one).
  const later = [
    'components/PlayTab.tsx', 'components/FlagTile.tsx', 'components/GamePoster.tsx', 'data/posterShapes.ts', 'components/LayoutIcon.tsx',
    'components/MakerSlides.tsx', 'components/FlagBriefCard.tsx', 'utils/designBrief.ts', 'data/designBriefs.ts',
    'utils/flagGrid.ts', 'data/flagAttribs.ts', 'data/countryFacts.ts', 'data/countryStats.ts', 'components/FlagGridScreen.tsx',
    'utils/mergeProgress.ts', 'utils/backup.ts', 'data/codex.ts', 'data/changelog.ts', 'components/YouTab.tsx', 'components/CodexScreen.tsx',
  ]
  for (const f of later) assert.ok(!first.includes(f), `${f} is in Today's first load: import it lazily (see MainTabs.tsx), or move what Today needs into a small module`)
  assert.ok(!first.some(f => /Screen\.tsx$/.test(f)), 'game screens load with React.lazy (App.tsx)')
})

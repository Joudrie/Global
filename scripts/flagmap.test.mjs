// Flag Map (components/FlagMapScreen.tsx): matching Census areas to their
// Wikidata flags (scripts/flagmap/match.mjs), where each flag is glued, and the
// data the screen loads (public/flagmap/, written by scripts/flagmap/flags.mjs
// and geo.mjs).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { feature } from 'topojson-client'
import {
  gnisKey, fips55Key, commonsFile, usableFile, buildIndex, pickFlag, matchCounty, matchTown,
  ringBox, landmassGroups, coverRect, flagPlacement, parseFilePage, licenceOf,
} from './flagmap/match.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const GEO = path.join(ROOT, 'public/flagmap/geo')
const geo = rel => JSON.parse(fs.readFileSync(path.join(GEO, rel), 'utf8'))
const MANIFEST = JSON.parse(read('scripts/flagmap/flags.json'))
const { TOWN_STATES, STATE_FIPS } = await import('./flagmap/common.mjs')

const FP = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
const row = (kind, item, id, file, rank = 'http://wikiba.se/ontology#NormalRank') => ({ kind, item, id, flag: FP + encodeURIComponent(file), rank })

test('identifiers compare the way Census and Wikidata write them', () => {
  assert.equal(gnisKey('00619396'), '619396')
  assert.equal(gnisKey('619396'), '619396')
  assert.equal(gnisKey(''), '')
  assert.equal(fips55Key('25-11000'), '2511000')
  assert.equal(fips55Key('2507000'), '2507000')
  assert.equal(fips55Key('11000'), '', 'a bare place code is only unique inside its state')
  assert.equal(commonsFile(FP + 'Flag%20of%20Cambridge%2C%20Massachusetts.svg'), 'Flag of Cambridge, Massachusetts.svg')
  assert.equal(usableFile('Flags in Swansea, Massachusetts (cropped).jpg'), false)
  assert.equal(usableFile('Flag of Boston.svg'), true)
})

test('a county matches by FIPS first, then by GNIS; a town by GNIS, then FIPS 55', () => {
  const by = buildIndex([
    row('fips', 'Q1', '25017', 'Flag of Middlesex County.svg'),
    row('gnis', 'Q2', '606927', 'Flag of Barnstable County, Massachusetts.svg'),
    row('gnis', 'Q3', '619396', 'Flag of Cambridge, Massachusetts.svg'),
    row('f55', 'Q4', '25-44140', 'Flag of Needham, Massachusetts.jpg'),
    // A county with two items that disagree: no flag rather than a guess.
    row('fips', 'Q5', '25021', 'Flag A.svg'),
    row('fips', 'Q6', '25021', 'Flag B.svg'),
  ])
  assert.deepEqual(matchCounty({ GEOID: '25017', COUNTYNS: '00606935' }, by), { item: 'Q1', file: 'Flag of Middlesex County.svg', via: 'FIPS' })
  assert.deepEqual(matchCounty({ GEOID: '25001', COUNTYNS: '00606927' }, by), { item: 'Q2', file: 'Flag of Barnstable County, Massachusetts.svg', via: 'GNIS' })
  assert.equal(matchCounty({ GEOID: '25021', COUNTYNS: '00606937' }, by), null)
  assert.equal(matchCounty({ GEOID: '25003', COUNTYNS: '00606928' }, by), null)
  assert.deepEqual(matchTown({ STATEFP: '25', COUSUBFP: '11000', COUSUBNS: '00619396' }, by), { item: 'Q3', file: 'Flag of Cambridge, Massachusetts.svg', via: 'GNIS' })
  assert.deepEqual(matchTown({ STATEFP: '25', COUSUBFP: '44140', COUSUBNS: '00618325' }, by), { item: 'Q4', file: 'Flag of Needham, Massachusetts.jpg', via: 'FIPS 55' })
  // The same FIPS 55 code in another state is another place.
  assert.equal(matchTown({ STATEFP: '09', COUSUBFP: '44140', COUSUBNS: '00000001' }, by), null)
})

test('a Commons file page gives its file, licence and author; only free licences pass', () => {
  const page = (lic, extra = '') => `<link rel="canonical" href="https://commons.wikimedia.org/wiki/File:Flag_of_Boston.svg">
<a href="https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Boston.svg?utm_source=x">Original file</a>
<td id="fileinfotpl&#95;aut" class="fileinfo-paramfield">Author</td>
<td><a href="/wiki/User:Someone">Someone</a></td>
<table class="licensetpl"><tr><td><span class="licensetpl&#95;short">${lic}</span></td></tr></table>${extra}`
  const info = parseFilePage(page('Public domain'))
  assert.deepEqual(info, { title: 'File:Flag of Boston.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Boston.svg', licences: ['Public domain'], nonFree: false, author: 'Someone' })
  assert.deepEqual(licenceOf(info), { ok: true, licence: 'Public domain' })
  assert.deepEqual(licenceOf(parseFilePage(page('CC BY-SA 4.0'))), { ok: true, licence: 'CC BY-SA 4.0' })
  assert.equal(licenceOf(parseFilePage(page('CC BY-SA 4.0', '<span class="licensetpl&#95;nonfree">true</span>'))).ok, false)
  assert.equal(licenceOf(parseFilePage(page('Copyrighted, used with permission'))).ok, false)
  assert.equal(parseFilePage('<html>no file</html>'), null)
})

test('an item with several current flags gives its preferred one', () => {
  const by = buildIndex([
    row('fips', 'Q1', '06059', 'Flag of Orange County, California (old).svg'),
    row('fips', 'Q1', '06059', 'Flag of Orange County, California.svg', 'http://wikiba.se/ontology#PreferredRank'),
  ])
  assert.equal(pickFlag([...by.fips.get('06059')][0]), 'Flag of Orange County, California.svg')
})

test('a flag is glued to each landmass: covering it, at its own proportions', () => {
  const box = [10, 20, 110, 70] // 100 × 50
  for (const aspect of [1.5, 2, 3]) {
    const [x, y, w, h] = coverRect(box, aspect)
    assert.ok(Math.abs(w / h - aspect) < 1e-9, 'proportions kept')
    assert.ok(x <= 10 && y <= 20 && x + w >= 110 - 1e-9 && y + h >= 70 - 1e-9, 'covers the land')
    assert.ok(Math.abs(w - 100) < 1e-9 || Math.abs(h - 50) < 1e-9, 'no bigger than it needs to be')
  }
  // Two islands far apart get a flag each; a chain of near ones shares one.
  assert.deepEqual(landmassGroups([[0, 0, 10, 10], [100, 0, 110, 10]], 0.03), [0, 1])
  assert.deepEqual(landmassGroups([[0, 0, 10, 10], [10.5, 0, 20, 10], [20.5, 0, 30, 10]], 0.03), [0, 0, 0])
  const ring = (x, y) => [[x, y], [x + 10, y], [x + 10, y + 10], [x, y + 10], [x, y]]
  assert.deepEqual(ringBox(ring(5, 5)), [5, 5, 15, 15])
  const { groups, rects } = flagPlacement([ring(0, 0), ring(200, 0)], 1.5, 0.03)
  assert.deepEqual(groups, [0, 1])
  assert.equal(rects.length, 2)
})

test('every hosted flag is downloaded, credited and free to reuse', () => {
  const entries = Object.entries(MANIFEST)
  assert.ok(entries.length > 0, 'scripts/flagmap/flags.json is empty: run scripts/flagmap/flags.mjs')
  const files = new Set()
  for (const [geoid, m] of entries) {
    assert.match(geoid, /^\d{5}$|^\d{10}$/, geoid)
    assert.equal(m.kind, geoid.length === 5 ? 'county' : 'town', geoid)
    assert.match(m.file, /^(flagmap\/f\/[0-9a-f]{16}|cf\/[0-9a-f]{16}|flags\/[a-z0-9/-]+)\.(svg|png|jpg|gif|webp)$/, geoid)
    const file = path.join(ROOT, 'public', m.file)
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 100, `${geoid}: ${m.file} is missing`)
    assert.ok(m.w > 0 && m.h > 0, `${geoid}: size`)
    assert.match(m.commons, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, geoid)
    assert.match(m.licence, /^(Public domain|CC0|CC BY(-SA)? [\d.]+( [A-Za-z-]+)?)$/, `${geoid}: licence ${m.licence}`)
    assert.match(m.wikidata, /^Q\d+$/, geoid)
    assert.ok(['FIPS', 'GNIS', 'FIPS 55'].includes(m.via), geoid)
    files.add(path.basename(m.file))
  }
  // Nothing in public/flagmap/f/ that no area uses.
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'public/flagmap/f')).filter(f => !files.has(f)), [])
})

/** An area's rings from a level's TopoJSON. */
function areasOf(topo) {
  return feature(topo, topo.objects.areas).features.map(f => ({
    p: f.properties,
    polys: !f.geometry ? [] : f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
  }))
}
function checkLevel(rel, { flagOf }) {
  const topo = geo(rel)
  assert.ok(topo.transform, `${rel}: quantized`)
  for (const { p, polys } of areasOf(topo)) {
    assert.ok(p.id && p.n, `${rel}: id and name`)
    assert.ok(Array.isArray(p.lp) && p.lp.length === 2, `${rel} ${p.id}: label point`)
    const want = flagOf(p)
    assert.equal(p.f ?? null, want, `${rel} ${p.id} (${p.n}): flag`)
    if (!p.f) continue
    assert.ok(fs.existsSync(path.join(ROOT, 'public', p.f)), `${rel} ${p.id}: ${p.f}`)
    assert.ok(p.fa > 0.5 && p.fa < 4, `${rel} ${p.id}: proportions`)
    const groups = polys.map((_, i) => p.fg?.[i] ?? 0)
    assert.equal(Math.max(...groups) + 1, p.fr.length, `${rel} ${p.id}: one rectangle per landmass`)
    // The flag covers every inch of its land: each polygon sits inside its landmass's rectangle.
    polys.forEach((poly, i) => {
      const [x, y, w, h] = p.fr[groups[i]]
      const e = 1e-3 * Math.max(w, h)
      for (const [px, py] of poly[0]) assert.ok(px >= x - e && px <= x + w + e && py >= y - e && py <= y + h + e, `${rel} ${p.id}: land outside its flag`)
      assert.ok(Math.abs(w / h - p.fa) < 1e-2 * p.fa, `${rel} ${p.id}: stretched flag`)
    })
  }
  return topo
}

test('the nation: the lower 48, Alaska and Hawaii, each with the US flag', () => {
  const topo = checkLevel('us.json', { flagOf: () => 'cf/85882d260fbabfc3.svg' })
  const areas = areasOf(topo)
  assert.equal(areas.length, 3)
  assert.ok(areas.every(a => a.p.id === 'us' && a.p.k === 1))
  // Hawaii's islands each carry their own flag.
  assert.ok(areas[2].p.fr.length >= 4, `Hawaii: ${areas[2].p.fr.length} flags`)
})

test('the states: all 50 and DC, each with the state flag the app already hosts', () => {
  const topo = checkLevel('states.json', { flagOf: p => p.f })
  const areas = areasOf(topo)
  assert.deepEqual(areas.map(a => a.p.id).sort(), [...STATE_FIPS].sort())
  for (const { p } of areas) {
    assert.match(p.f, /^(flags\/wm|cf)\//, `${p.n}: reuses the app's state flag`)
    assert.equal(p.k, p.id === '11' ? undefined : 1, `${p.n}: has counties`)
  }
  assert.equal(areas.find(a => a.p.id === '48').p.f, 'flags/wm/flag-of-texas.svg')
})

test('counties: one file per state, flags from flags.json and nothing else', () => {
  for (const st of STATE_FIPS) {
    if (st === '11') { assert.ok(!fs.existsSync(path.join(GEO, 'c/11.json')), 'DC is the last level'); continue }
    const topo = checkLevel(`c/${st}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null })
    for (const { p } of areasOf(topo)) {
      assert.ok(p.id.startsWith(st) && p.id.length === 5, p.id)
      assert.equal(p.k, TOWN_STATES.includes(st) ? 1 : undefined, `${p.id}: towns`)
    }
  }
})

test('towns: a file for every county of the town states', () => {
  for (const st of TOWN_STATES) {
    for (const { p: c } of areasOf(geo(`c/${st}.json`))) {
      const topo = checkLevel(`t/${c.id}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null })
      for (const { p } of areasOf(topo)) assert.ok(p.id.startsWith(c.id) && p.id.length === 10, p.id)
    }
  }
})

test('flag lookup: Massachusetts flags land on the right areas', () => {
  const county = id => areasOf(geo('c/25.json')).find(a => a.p.id === id).p
  const town = (c, id) => areasOf(geo(`t/${c}.json`)).find(a => a.p.id === id).p
  assert.equal(county('25017').n, 'Middlesex County')
  assert.equal(town('25017', '2501711000').n, 'Cambridge')
  assert.equal(town('25025', '2502507000').n, 'Boston')
  for (const id of ['25001', '2501711000', '2502507000']) {
    if (!MANIFEST[id]) continue // the fetch may skip a file Commons wouldn't serve
    const p = id.length === 5 ? county(id) : town(id.slice(0, 5), id)
    assert.equal(p.f, MANIFEST[id].file, `${p.n}'s flag`)
    assert.deepEqual(p.fc.slice(0, 2), [MANIFEST[id].commons, MANIFEST[id].licence], `${p.n}'s credit`)
  }
  assert.ok(MANIFEST['2502507000'] || MANIFEST['2501711000'], 'Boston or Cambridge has its flag')
})

test('the map loads small: the first level alone, each deeper one on demand', () => {
  const kb = rel => fs.statSync(path.join(GEO, rel)).size / 1024
  assert.ok(kb('us.json') < 80, `us.json ${kb('us.json')} KB`)
  assert.ok(kb('states.json') < 350, `states.json ${kb('states.json')} KB`)
  for (const f of fs.readdirSync(path.join(GEO, 'c'))) assert.ok(kb(`c/${f}`) < 250, `c/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 't'))) assert.ok(kb(`t/${f}`) < 60, `t/${f}`)
  // The screen is its own chunk: nothing else imports it or the engine.
  assert.match(read('src/App.tsx'), /const FlagMapScreen = lazy\(\(\) => import\("\.\/components\/FlagMapScreen"\)\)/)
  for (const dir of ['src/components', 'src/ui', 'src/utils', 'src/data']) {
    for (const f of fs.readdirSync(path.join(ROOT, dir))) {
      if (f === 'FlagMapScreen.tsx' || !/\.tsx?$/.test(f)) continue
      assert.doesNotMatch(read(`${dir}/${f}`), /from ["'][./]*(components\/)?FlagMapScreen["']|flagmap\/engine/, `${dir}/${f}`)
    }
  }
})

test('Flag Map is a tool on Play, next to Flag Studio', async () => {
  const { REGISTRY, TOOLS, GAMES } = await import(path.join(ROOT, 'src/ui/registry.ts'))
  const ids = REGISTRY.map(e => e.id)
  assert.equal(ids[ids.indexOf('flagmap') + 1], 'flagstudio')
  const e = REGISTRY.find(x => x.id === 'flagmap')
  assert.equal(e.title, 'Flag Map')
  assert.equal(e.tab, 'play')
  assert.ok(TOOLS.includes(e) && !GAMES.includes(e), 'not a game: no score')
  assert.match(read('src/App.tsx'), /screen === "flagmap"/)
  assert.match(read('src/components/icons.tsx'), /flagmap: \w+/)
  assert.match(read('src/components/GamePoster.tsx'), /case "flagmap":/)
})

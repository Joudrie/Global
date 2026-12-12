// The Mega Codex's history Themes (src/data/megaThemes.ts): every rule names
// real data, every id in it reaches a flag on the wall (data/megaCodex.ts →
// ALL_FLAGS_AZ), and the membership lists match their sources as of 2026-12.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = f => import(path.join(ROOT, 'src', f))
const T = await src('data/megaThemes.ts')
const { ALL_FLAGS_AZ } = await src('data/megaCodex.ts')
const { withProposals } = await src('data/flagProposals.ts')
const { withGreekLife } = await src('data/greekLife.ts')

const byTitle = new Map()
ALL_FLAGS_AZ.forEach(f => { const k = f.title.toLowerCase(); if (!byTitle.has(k)) byTitle.set(k, f) })
const RESOLVED = T.resolveThemes(ALL_FLAGS_AZ)
const theme = id => T.MEGA_THEMES.find(t => t.id === id)
const titles = id => RESOLVED.get(id).map(f => f.title)
// Group rules (a whole identity category or ethnic group) may hold rows
// without a flag; every other id must reach the wall.
const GROUPS = new Set(['identityCategories', 'ethnicGroups'])

test('the themes: unique ids, an English label and a kind each', () => {
  const ids = T.MEGA_THEMES.map(t => t.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const t of T.MEGA_THEMES) {
    assert.ok(t.label && t.label.trim() === t.label, t.id)
    assert.ok(['history', 'colors', 'today', 'peoples'].includes(t.kind), t.id)
  }
  const labels = T.MEGA_THEMES.map(t => t.label)
  assert.equal(new Set(labels).size, labels.length, 'two themes with one label')
  // Labels are msg() literals, so scripts/i18n.test.mjs checks their translations.
  const source = fs.readFileSync(path.join(ROOT, 'src/data/megaThemes.ts'), 'utf8')
  for (const l of labels) assert.ok(source.includes(`label: msg(${JSON.stringify(l)})`), l)
})

test('no id in the rules is missing from its data, and no year fits two entries of a history', () => {
  const missing = T.MEGA_THEMES.flatMap(t => T.themeRefs(t).missing)
  assert.deepEqual(missing, [])
})

test('every id reaches a flag on the wall, and every rule at least one', () => {
  const off = []
  for (const t of T.MEGA_THEMES) {
    const { refs } = T.themeRefs(t)
    for (const r of refs) if (!GROUPS.has(r.source) && !T.findOnWall(r, byTitle)) off.push(`${t.id} ${r.source}: ${r.id} (${r.title})`)
    for (const [key, list] of Object.entries(t.members)) {
      if (key === 'themes') continue
      const groups = key === 'history' ? Object.keys(list) : list
      for (const g of groups) {
        const hit = refs.filter(r => r.source === key && (key === 'history' ? r.id.startsWith(`${g}:`) : GROUPS.has(key) ? true : r.id === g))
        if (!hit.some(r => T.findOnWall(r, byTitle))) off.push(`${t.id} ${key}: ${g} reaches nothing`)
      }
    }
    assert.ok(RESOLVED.get(t.id).length > 0, `${t.id} is empty`)
  }
  assert.deepEqual(off, [])
})

test('the resolver hands back the wall\'s own entries, by url and title, in the wall\'s order', () => {
  const index = new Map(ALL_FLAGS_AZ.map((f, i) => [f, i]))
  for (const [id, flags] of RESOLVED) {
    assert.equal(new Set(flags).size, flags.length, `${id}: a flag twice`)
    flags.forEach(f => assert.ok(index.has(f) && f.url && f.title, id))
    assert.deepEqual(flags.map(f => index.get(f)), flags.map(f => index.get(f)).sort((a, b) => a - b), id)
  }
  // With the Flag Proposals and Greek Life on the wall, the themes don't change.
  const more = withGreekLife(withProposals(ALL_FLAGS_AZ))
  const again = T.resolveThemes(more)
  for (const [id, flags] of RESOLVED) assert.deepEqual(again.get(id).map(f => f.title), flags.map(f => f.title), id)
  // And the other way round.
  const byFlag = T.themesByFlag(ALL_FLAGS_AZ)
  const soviet = ALL_FLAGS_AZ.find(f => f.title === 'Soviet Union')
  assert.ok(byFlag.get(soviet).includes('soviet-union') && byFlag.get(soviet).includes('communist'))
})

test('a plain history title never pulls in another country\'s flag, nor a people\'s row a subdivision', () => {
  // Togo's "Autonomous Republic" (1957) is behind Senegal's on the wall: a
  // history entry of that title counts only as the same country's.
  const ref = { source: 'history', id: 'TG:1957', title: 'Autonomous Republic', url: 'x', where: 'Togo' }
  assert.equal(T.findOnWall(ref, byTitle), undefined)
  // The Nenets people's row is behind Nenets Okrug's flag.
  assert.ok(!titles('indigenous').includes('Nenets'))
  assert.ok(titles('indigenous').includes('Tundra Nenets'))
})

test('memberships as of 2026-12: 43 monarchies, 56 Commonwealth members, 27 EU members, 22 Arab League members', () => {
  const codes = id => theme(id).members.countries
  const COUNTS = { monarchies: 43, commonwealth: 56, eu: 27, 'arab-league': 22 }
  for (const [id, n] of Object.entries(COUNTS)) {
    assert.equal(codes(id).length, n, id)
    assert.equal(new Set(codes(id)).size, n, `${id}: a country twice`)
    assert.equal(theme(id).asOf, '2026-12', id)
  }
  // Republics since: Barbados (2021); members since: Gabon and Togo (2022); readmitted: Syria (2023).
  assert.ok(!codes('monarchies').includes('BB'))
  assert.ok(codes('commonwealth').includes('GA') && codes('commonwealth').includes('TG') && !codes('commonwealth').includes('ZW'))
  assert.ok(codes('arab-league').includes('SY'))
  assert.ok(!codes('eu').includes('GB'))
})

test('the colors themes follow Wikipedia\'s lists', () => {
  const codes = id => theme(id).members.countries
  assert.deepEqual([...codes('pan-slavic')].sort(), ['CZ', 'HR', 'RS', 'RU', 'SI', 'SK'])
  assert.deepEqual([...codes('pan-arab')].sort(), ['AE', 'EG', 'IQ', 'JO', 'KW', 'PS', 'SD', 'SY', 'YE'])
  assert.deepEqual([...codes('pan-african')].sort(),
    ['BF', 'BJ', 'CF', 'CG', 'CM', 'ET', 'GH', 'GN', 'GW', 'KE', 'ML', 'MR', 'MW', 'SN', 'SS', 'ST', 'TD', 'TG'])
  assert.ok(!titles('pan-slavic').includes('Poland') && !titles('pan-slavic').includes('Bulgaria'))
})

test('the themes hold what they should, and not what they shouldn\'t', () => {
  const has = (id, ...want) => want.forEach(w => assert.ok(titles(id).includes(w), `${id}: ${w}`))
  const hasNot = (id, ...no) => no.forEach(w => assert.ok(!titles(id).includes(w), `${id} should not have ${w}`))
  has('soviet-union', 'Soviet Union', 'Ukrainian SSR', 'Uzbek SSR', 'Transcaucasian SFSR', 'SSR of Abkhazia')
  hasNot('soviet-union', 'Iskolat', 'Baku Commune', 'Far Eastern Republic')
  has('russian-civil-war', 'United Baltic Duchy', 'Iskolat', 'Kholodny Yar Republic', 'Bashkurdistan', 'Republic of North Ingria',
    'Republic of Aras', 'Baku Commune', 'Basmachi movement', 'Kuban People\'s Republic', 'Don Republic', 'Idel-Ural State',
    'Alash Autonomy', 'Mountainous Republic of the Northern Caucasus')
  has('communist', 'Soviet Union', 'Iskolat', 'East Germany (GDR)', 'People\'s Republic of China', 'Cuba')
  has('russian-empire', 'Russian Empire', 'Grand Duchy of Finland (Russian era)', 'Khanate of Khiva', 'Emirate of Bukhara')
  has('ottoman-empire', 'Ottoman Empire', 'Ottoman Egypt (Eyalet)', 'Beylik of Tunis', 'Principality of Wallachia', 'Cretan State')
  has('british-empire', 'United Kingdom', 'Australia', 'Tuvalu', 'Bermuda', 'Canadian Red Ensign (1868–1921)', 'Star of India (British Raj)')
  hasNot('british-empire', 'Kingdom of Hawaii', 'Hawaii', 'Jersey', 'Canada')
  has('confederacy', 'Confederate States', 'Mississippi state flag (1894–2020)')
  has('yugoslavia', 'Kingdom of Yugoslavia', 'SR Slovenia', 'Republic of Serbian Krajina')
  has('nordic', 'Denmark', 'Iceland', 'Faroe Islands', 'Kalmar Union')
  has('monarchies', 'Vatican City', 'Japan', 'Eswatini')
  has('indigenous', 'Sami people', 'Ainu Flag', 'Australian Aboriginal Flag', 'Māori Flag (Tino Rangatiratanga)')
  // A theme that includes another holds all of it.
  const communist = new Set(RESOLVED.get('communist'))
  RESOLVED.get('soviet-union').forEach(f => assert.ok(communist.has(f), f.title))
})

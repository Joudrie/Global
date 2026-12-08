// Flag Map's region publishing, one country at a time
// (scripts/flagmap/publish-regions.mjs --push-country): which files are a
// country's, the shared-flag rule, the full push's check, and the git side
// against throwaway local repos (no network).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const { ownedBy, levelOfPath, flagsOf, planCountry, danglingKeys, undoneBy, countriesIn, pushCountry, checkFull, chainOf, treeFiles, SQUASH_AFTER } =
  await import('./flagmap/publish-regions.mjs')

const lvl = (...areas) => ({ objects: { areas: { geometries: areas.map(properties => ({ properties })) } } })
const blob = v => createHash('sha1').update(JSON.stringify(v)).digest('hex')

test("a country's files: its a1 file, its own folder, its a2 files (and the US's c/ and t/), nobody else's", () => {
  for (const k of ['a1/de', 'de/k/BY', 'de/g/09184']) assert.ok(ownedBy(['de'], k), k)
  for (const k of ['a1/dk', 'dk/m/1', 'a2/DK-81', 'countries', 'a1/fr']) assert.ok(!ownedBy(['de'], k), k)
  assert.ok(ownedBy(['de'], 'a2/DE-BY') && ownedBy(['it'], 'a2/IT-25') && ownedBy(['ph'], 'a2/PH18'), "a region's divisions are its country's")
  assert.ok(ownedBy(['us'], 'c/25') && ownedBy(['us'], 't/25017') && ownedBy(['us'], 'a1/us'))
  assert.ok(ownedBy(['de', 'at'], 'at/g/101') && !ownedBy(['de', 'at'], 'ch/m/ZH'))
  assert.equal(levelOfPath('flagmap/geo/de/k/BY.json'), 'de/k/BY')
  assert.equal(levelOfPath('flagmap/f/a.webp'), null)
  assert.deepEqual(countriesIn(['flagmap/geo/fr/c/75.json', 'flagmap/f/x.webp', 'flagmap/geo/a2/IT-25.json', 'flagmap/geo/a1/fr.json']), ['fr', 'it'])
  const t = { objects: { areas: { geometries: [{ properties: { id: 'a', f: 'flagmap/f/a.webp' } }, { properties: { id: 'b', f: 'cf/b.svg' } }] }, patches: { geometries: [{ properties: { id: 'c', f: 'flagmap/f/c.webp' } }] } } }
  assert.deepEqual([...flagsOf(t)].sort(), ['flagmap/f/a.webp', 'flagmap/f/c.webp'], "areas' and patches' flags; the app's own (cf/) aren't the region's")
})

test("--push-country's plan: the country's adds, changes and deletes on top of the region; a flag another country shows is kept", () => {
  // The region as published: Germany (two levels) and France, sharing a flag.
  const published = {
    'a1/de': lvl({ id: 'DE-BY', k: 'de/k/BY', f: 'flagmap/f/shared.webp' }, { id: 'DE-BE', f: 'flagmap/f/berlin.webp' }),
    'de/k/BY': lvl({ id: 'de09162', f: 'flagmap/f/old.webp' }, { id: 'de09184', f: 'flagmap/f/same.webp' }),
    'de/k/HH': lvl({ id: 'de02000' }),
    'a1/fr': lvl({ id: 'FR-IDF', f: 'flagmap/f/shared.webp' }),
    'fr/c/75': lvl({ id: 'fr75056', f: 'flagmap/f/paris.webp' }),
  }
  const remote = new Map(Object.entries(published).map(([k, v]) => [`flagmap/geo/${k}.json`, blob(v)]))
  for (const f of ['shared', 'berlin', 'old', 'same', 'paris']) remote.set(`flagmap/f/${f}.webp`, blob(f))
  // Germany as rebuilt: Bavaria's file changed (a new flag, Munich's), Hamburg's
  // level gone, a level added, Bavaria's own flag no longer shown.
  const local = new Map(Object.entries({
    'a1/de': lvl({ id: 'DE-BY', k: 'de/k/BY' }, { id: 'DE-BE', f: 'flagmap/f/berlin.webp' }),
    'de/k/BY': lvl({ id: 'de09162', f: 'flagmap/f/munich.webp', k: 'de/g/09162' }, { id: 'de09184', f: 'flagmap/f/same.webp' }),
    'de/g/09162': lvl({ id: 'de09162000', f: 'flagmap/f/munich.webp' }),
  }))
  const localHash = p => (p.startsWith('flagmap/f/') ? blob(p.slice(10, -5)) : blob(local.get(levelOfPath(p))))
  const asked = []
  const shownElsewhere = flags => {
    asked.push(...flags)
    return new Set(flags.filter(f => Object.entries(published).some(([k, t]) => !ownedBy(['de'], k) && flagsOf(t).has(f))))
  }
  const plan = planCountry(['de'], { local, localHash, remote, remoteLevel: k => published[k], shownElsewhere })
  assert.deepEqual([...plan.put.keys()].sort(), ['flagmap/f/munich.webp', 'flagmap/geo/a1/de.json', 'flagmap/geo/de/g/09162.json', 'flagmap/geo/de/k/BY.json'],
    'what changed or is new; the unchanged level-less files and flags (Berlin\'s, same.webp) aren\'t sent again')
  assert.deepEqual(plan.remove, ['flagmap/f/old.webp', 'flagmap/geo/de/k/HH.json'], "Hamburg's level, and the flag only Germany showed")
  assert.deepEqual(plan.kept, ['flagmap/f/shared.webp'], 'France still shows it')
  assert.deepEqual(asked.sort(), ['flagmap/f/old.webp', 'flagmap/f/shared.webp'], 'only the flags Germany stopped showing are looked for elsewhere')
  for (const p of [...plan.put.keys(), ...plan.remove]) assert.ok(!/\/fr|paris/.test(p), `${p}: France's files are never touched`)
  // Nothing changed: nothing to do.
  const same = new Map(Object.entries(published).filter(([k]) => ownedBy(['fr'], k)))
  const none = planCountry(['fr'], { local: same, localHash: p => remote.get(p), remote, remoteLevel: k => published[k], shownElsewhere: () => new Set() })
  assert.equal(none.put.size + none.remove.length, 0)
  // A level that isn't the country's can't be published as its.
  assert.throws(() => planCountry(['de'], { local: new Map([['a1/fr', lvl()]]), localHash, remote, remoteLevel: k => published[k], shownElsewhere }), /isn't de's level/)
})

test("--push-country refuses a level whose key leads nowhere; the full push's check names what it would undo", () => {
  const local = new Map([['a1/de', lvl({ id: 'DE-BY', k: 'de/k/BY' }, { id: 'DE-NW', k: 'de/k/NW' })], ['de/k/BY', lvl({ id: 'x' })]])
  assert.deepEqual(danglingKeys(local, new Map([['flagmap/geo/de/k/NW.json', 'h']])), [])
  assert.deepEqual(danglingKeys(local, new Map()), ["a1/de: DE-NW's level de/k/NW isn't there"])
  // Since the last full publish, --push-country changed fr/c/75 and added fr/c/13 and a flag; deleted a flag.
  const remote = new Map([['flagmap/geo/fr/c/75.json', 'new75'], ['flagmap/geo/fr/c/13.json', 'h13'], ['flagmap/f/p.webp', 'p']])
  const share = new Map([['flagmap/geo/fr/c/75.json', 'old75'], ['flagmap/f/p.webp', 'p'], ['flagmap/f/gone.webp', 'g']])
  const undone = undoneBy(['flagmap/geo/fr/c/75.json', 'flagmap/geo/fr/c/13.json', 'flagmap/f/p.webp', 'flagmap/f/gone.webp'], p => share.get(p), remote)
  assert.deepEqual([...undone.keys()], ['flagmap/geo/fr/c/75.json', 'flagmap/geo/fr/c/13.json', 'flagmap/f/gone.webp'], 'put back, deleted, brought back; the same flag is fine')
  assert.deepEqual(countriesIn([...undone.keys()]), ['fr'])
})

// ── the git side, against local repos ───────────────────────────────────────
const sh = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
function writeWork(dir, files) {
  for (const [rel, v] of Object.entries(files)) {
    const f = path.join(dir, rel)
    fs.mkdirSync(path.dirname(f), { recursive: true })
    fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v))
  }
}
const show = (dir, rev, p) => sh(dir, 'show', `${rev}:${p}`)

test('--push-country against a repo: two countries published side by side, a retry when the other was first, nothing lost; squashed when the history is long', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flagmap-publish-'))
  const env = { GIT_AUTHOR_NAME: 'test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'test', GIT_COMMITTER_EMAIL: 'test@example.com' }
  const saved = Object.fromEntries(Object.keys(env).map(k => [k, process.env[k]]))
  Object.assign(process.env, env)
  try {
    // The region as a full publish left it: one parentless commit.
    const origin = path.join(tmp, 'origin.git')
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin])
    const seed = path.join(tmp, 'seed')
    execFileSync('git', ['init', '-q', '-b', 'main', seed])
    writeWork(seed, {
      'flagmap/geo/a1/de.json': lvl({ id: 'DE-BY', k: 'de/k/BY', f: 'flagmap/f/shared.webp' }),
      'flagmap/geo/de/k/BY.json': lvl({ id: 'de09162', f: 'flagmap/f/old.webp' }),
      'flagmap/geo/a1/fr.json': lvl({ id: 'FR-IDF', f: 'flagmap/f/shared.webp' }),
      'flagmap/f/shared.webp': 'shared', 'flagmap/f/old.webp': 'old', 'README.md': 'x', '.nojekyll': '',
    })
    sh(seed, 'add', '-A'); sh(seed, 'commit', '-q', '-m', 'full'); sh(seed, 'push', '-q', origin, 'main')
    const url = 'file://' + origin
    const clone = name => { const d = path.join(tmp, name); execFileSync('git', ['clone', '-q', '--depth', '1', url, d]); return d }
    const mine = clone('europe-a'), theirs = clone('europe-b')
    const base = sh(mine, 'rev-parse', 'HEAD')
    // Germany's branch and France's, each with its own working copy.
    const de = path.join(tmp, 'work-de'), fr = path.join(tmp, 'work-fr')
    writeWork(de, {
      'geo/a1/de.json': lvl({ id: 'DE-BY', k: 'de/k/BY' }),
      'geo/de/k/BY.json': lvl({ id: 'de09162', f: 'flagmap/f/munich.webp' }),
      'f/munich.webp': 'munich',
      'geo/a1/fr.json': lvl({ id: 'FR-IDF', note: "this branch's stale France: never published by Germany's push" }),
    })
    writeWork(fr, { 'geo/a1/fr.json': lvl({ id: 'FR-IDF', k: 'fr/c/75', f: 'flagmap/f/shared.webp' }), 'geo/fr/c/75.json': lvl({ id: 'fr75056', f: 'flagmap/f/paris.webp' }), 'f/paris.webp': 'paris', 'f/shared.webp': 'shared' })
    const logs = []
    // Germany builds its commit; France publishes before Germany pushes it.
    const done = pushCountry('europe', ['de'], 'Germany', {
      dir: mine, work: de, log: s => logs.push(s), tries: 3,
      onBuilt: attempt => { if (attempt === 1) pushCountry('europe', ['fr'], 'France', { dir: theirs, work: fr, log: s => logs.push(s) }) },
    })
    assert.ok(logs.some(s => /someone else published first/.test(s)), logs.join('\n'))
    sh(mine, 'fetch', '-q', 'origin', '+refs/heads/main:refs/remotes/origin/main')
    const head = sh(mine, 'rev-parse', 'origin/main')
    assert.equal(head, done.commit)
    const files = treeFiles(mine, head)
    assert.equal(JSON.parse(show(mine, head, 'flagmap/geo/a1/fr.json')).objects.areas.geometries[0].properties.k, 'fr/c/75', "France's own a1, not Germany's stale copy")
    assert.ok(files.has('flagmap/geo/fr/c/75.json') && files.has('flagmap/f/paris.webp'), "France's level and flag")
    assert.equal(JSON.parse(show(mine, head, 'flagmap/geo/de/k/BY.json')).objects.areas.geometries[0].properties.f, 'flagmap/f/munich.webp')
    assert.ok(files.has('flagmap/f/munich.webp'))
    assert.ok(!files.has('flagmap/f/old.webp'), 'the flag only Germany showed is gone')
    assert.ok(files.has('flagmap/f/shared.webp'), 'the flag France still shows stays, though Germany dropped it')
    assert.match(show(mine, head, 'README.md'), /Now: 4 levels, 3 flags/)
    // History: the full publish, France's commit, Germany's: each on the one before, no force.
    assert.deepEqual(sh(mine, 'log', '--format=%s', head).split('\n'), ['Germany', 'France', 'full'])
    assert.deepEqual(chainOf(mine, head), { chain: sh(mine, 'rev-list', head).split('\n'), complete: true })
    assert.notEqual(sh(theirs, 'rev-parse', 'HEAD'), base, "France's clean checkout was brought up to its commit")
    // Publishing the same again: nothing to do.
    assert.equal(pushCountry('europe', ['de'], 'again', { dir: mine, work: de, log: s => logs.push(s) }).commit, head)
    // A full push from a working copy without France's level would undo it: the check names France.
    const share = new Set(['flagmap/geo/a1/de.json', 'flagmap/geo/de/k/BY.json', 'flagmap/f/munich.webp', 'flagmap/geo/a1/fr.json'])
    const check = checkFull('europe', share, { dir: mine, work: de })
    assert.equal(check.head, head)
    assert.ok(!check.unknown)
    assert.deepEqual(countriesIn([...check.undone.keys()]), ['fr'])
    // Germany again, with a short history allowed: the region is squashed into one parentless commit, same files.
    writeWork(de, { 'geo/de/k/BY.json': lvl({ id: 'de09162', f: 'flagmap/f/munich.webp', n: 'München' }) })
    const squashed = pushCountry('europe', ['de'], 'Germany again', { dir: mine, work: de, log: s => logs.push(s), squashAfter: 3 })
    assert.equal(sh(mine, 'rev-list', '--count', squashed.commit), '1', logs.join('\n'))
    sh(mine, 'fetch', '-q', 'origin', '+refs/heads/main:refs/remotes/origin/main')
    assert.equal(sh(mine, 'rev-parse', 'origin/main'), squashed.commit)
    assert.match(show(mine, squashed.commit, 'flagmap/geo/de/k/BY.json'), /München/)
    assert.ok(treeFiles(mine, squashed.commit).has('flagmap/geo/fr/c/75.json'))
    // After a full publish (parentless), the check has nothing to say.
    assert.equal(checkFull('europe', share, { dir: mine, work: de }).undone.size, 0)
    assert.ok(SQUASH_AFTER >= 10)
  } finally {
    for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]; else process.env[k] = v
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

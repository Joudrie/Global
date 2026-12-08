// Flag Map's data → the four region sites (scripts/flagmap/regions.mjs, src/flagmap/dataUrl.ts).
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/publish-regions.mjs
//     [--check | --push [-m "message"] [--force] | --push-country <cc>[,<cc>…] [-m "message"] [--from <dir>] [--dry-run] | --pull [--overwrite]]
//
// Splits the working copy (public/flagmap/geo/ and f/, as flags.mjs and
// geo.mjs write it) by region: each level goes to its country's region
// (dataUrl.ts → regionOfLevel), with the flags under flagmap/f/ it shows (a
// flag shown in several regions goes to each). The first level
// (geo/countries.json) and its flags stay with the app: they're the only
// Flag Map files git tracks in this repo (this script keeps it so: `git add -f`
// for them, `git rm --cached` for any other), and the build leaves the rest out
// of dist/ (regions.mjs → flagmapDataPlugin).
//
//   (no option)  syncs each region checkout's flagmap/ with its share (copies
//                what changed, deletes what's gone), writes its README.md and
//                .nojekyll, and reports each region's size
//   --check      only the report (and the checks)
//   --push-country cc[,cc…]
//                publishes only those countries: in each of their regions, the
//                region's newest commit (fetched) with the countries' files put
//                in, changed or taken out, as one commit on top of it, pushed
//                as a normal (fast-forward) push. Another branch's countries in
//                the same region are never touched, so country branches can
//                publish side by side: when someone else pushed first, it
//                fetches again and redoes its commit on theirs (up to 6 times).
//                A country's files are its levels (dataUrl.ts → countryOfLevel:
//                a1/<cc>.json, its own folder <cc>/…, its a2/<CC>… files; the
//                US's c/ and t/ too) and the flags under flagmap/f/ they show.
//                A flag only they showed before is deleted only when no other
//                level in the region shows it (flags are named by their Commons
//                file, so two countries can share one). Works in the region
//                checkouts' git objects only: their files and branches are left
//                alone, but for a clean checkout at the commit it built on,
//                which is fast-forwarded to it. Once a region's history has
//                SQUASH_AFTER commits since its last full publish, the newest
//                is squashed into one commit again (with --force-with-lease, so
//                a push someone made meanwhile is never lost: then it waits for
//                the next time), so the repos don't grow without bound.
//                --dry-run: fetches and says what it would change, nothing more;
//                --from <dir>: the countries' files from <dir>/geo and <dir>/f
//                (country.mjs --out <dir>) instead of the working copy.
//   --push       syncs, then publishes each region that changed: its whole
//                content as ONE new commit with no parent, pushed over main
//                (with --force-with-lease), so old files never pile up in its
//                history (GitHub Pages then republishes it in a minute or two).
//                Refuses when a region has commits made since its last full
//                publish (--push-country's) whose files this push would undo
//                or delete, naming the countries: --pull first (or publish
//                with --push-country), or --force to overwrite them.
//   --pull       the other way: brings each clean region checkout up to its
//                published commit (fetching it; best effort), then copies the
//                region checkouts' files into public/flagmap/ where they're
//                missing (a fresh checkout's working copy; flags.mjs and geo.mjs
//                do it themselves when it's missing); with --overwrite it
//                replaces files that differ too
//
// Refuses when a region would pass 950 MB (GitHub Pages' cap is 1 GB a site),
// warns above 800 MB; refuses too when a level has no region, a flag file is
// missing or an area's deeper level isn't there.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { ROOT, REGIONS, WORK, repoOf, regionDir, haveWorkData, mainFiles, filesUnder, sameFile, pullRegions } from './regions.mjs'
import { regionOfLevel, regionSite, regionOfCountry, countryOfLevel } from '../../src/flagmap/dataUrl.ts'

export const WARN_MB = 800
export const FAIL_MB = 950
const MB = 1e6

const LABEL = {
  americas: 'North, Central and South America and the Caribbean',
  europe: 'Europe',
  asia: 'Asia and the Middle East',
  'africa-oceania': 'Africa, Oceania and the Antarctic',
}

/** Each site's share of the data: the app's ("main") and each region's files,
 *  as paths from the site's root ("flagmap/geo/a1/us.json", "flagmap/f/….webp").
 *  `levels`: every level's key; `read(key)`: its TopoJSON. */
export function planRegions(levels, read) {
  const share = { main: new Set(), ...Object.fromEntries(REGIONS.map(r => [r, new Set()])) }
  const problems = []
  const known = new Set(levels)
  for (const key of levels) {
    const site = key === 'countries' ? 'main' : regionOfLevel(key)
    if (!site) { problems.push(`${key}: no region for this level (src/flagmap/dataUrl.ts)`); continue }
    share[site].add(`flagmap/geo/${key}.json`)
    const topo = read(key)
    for (const o of Object.values(topo.objects)) for (const g of o.geometries ?? []) {
      const p = g.properties ?? {}
      if (p.f?.startsWith('flagmap/f/')) share[site].add(p.f)
      if (p.k && !known.has(p.k)) problems.push(`${key}: ${p.id}'s level ${p.k} isn't there`)
    }
  }
  return { share, problems }
}

// ── one country at a time (--push-country) ──────────────────────────────────
const LEVEL_FILE = /^flagmap\/geo\/(.+)\.json$/
/** A level's key from its path in a region ("flagmap/geo/de/k/BY.json" → "de/k/BY"), or null. */
export const levelOfPath = p => p.match(LEVEL_FILE)?.[1] ?? null

/** The flags under flagmap/f/ a level shows: its areas' and its patches'. */
export function flagsOf(topo) {
  const out = new Set()
  for (const o of Object.values(topo.objects)) for (const g of o.geometries ?? []) {
    const f = g.properties?.f
    if (f?.startsWith('flagmap/f/')) out.add(f)
  }
  return out
}

/** Whether a level (its key) is one of the countries' (dataUrl.ts →
 *  countryOfLevel: a1/<cc>, <cc>/…, a2/<CC>…; the US's c/ and t/ too). */
export const ownedBy = (codes, key) => codes.includes(countryOfLevel(key))

/** What --push-country changes in one region: the countries' files as the
 *  working copy has them, put on top of the region as published.
 *  `codes`: the countries ("de"); `local`: Map(level key → TopoJSON), every
 *  level of theirs in the working copy; `localHash(path)`: a file's blob id
 *  ("flagmap/geo/…", "flagmap/f/…"); `remote`: Map(path → blob id), the
 *  region's published files; `remoteLevel(key)`: a published level's
 *  TopoJSON; `shownElsewhere(flags)`: which of those flags a published level
 *  that isn't the countries' shows.
 *  Returns { put: Map(path → blob id), the files to add or change; remove:
 *  [path], the countries' levels that are gone and the flags only they showed;
 *  kept: [path], flags they no longer show that another country's level does }. */
export function planCountry(codes, { local, localHash, remote, remoteLevel, shownElsewhere }) {
  const put = new Map(), remove = []
  const shown = new Set()
  for (const [key, topo] of local) {
    if (!ownedBy(codes, key)) throw new Error(`${key} isn't ${codes.join(' or ')}'s level`)
    for (const f of flagsOf(topo)) shown.add(f)
    const p = `flagmap/geo/${key}.json`, h = localHash(p)
    if (remote.get(p) !== h) put.set(p, h)
  }
  for (const f of shown) { const h = localHash(f); if (remote.get(f) !== h) put.set(f, h) }
  const before = new Set()
  for (const p of remote.keys()) {
    const key = levelOfPath(p)
    if (!key || !ownedBy(codes, key)) continue
    if (!local.has(key)) remove.push(p)
    for (const f of flagsOf(remoteLevel(key))) before.add(f)
  }
  const dropped = [...before].filter(f => !shown.has(f) && remote.has(f))
  const elsewhere = dropped.length ? shownElsewhere(dropped) : new Set()
  remove.push(...dropped.filter(f => !elsewhere.has(f)))
  return { put, remove: remove.sort(), kept: dropped.filter(f => elsewhere.has(f)).sort() }
}

/** Countries' levels in the working copy that point at a level that's neither
 *  theirs (in `local`) nor already published in the region (`remote`). */
export function danglingKeys(local, remote) {
  const out = []
  for (const [key, topo] of local) for (const o of Object.values(topo.objects)) for (const g of o.geometries ?? []) {
    const k = g.properties?.k
    if (k && !local.has(k) && !remote.has(`flagmap/geo/${k}.json`)) out.push(`${key}: ${g.properties.id}'s level ${k} isn't there`)
  }
  return out
}

/** The files a full publish (`share`: its paths) would put back as they were,
 *  or take out, among `changed` (paths --push-country commits changed since the
 *  region's last full publish): Map(path → [the share's blob id or null, the
 *  published one or null]) for each that differs. */
export function undoneBy(changed, shareHash, remote) {
  const out = new Map()
  for (const p of changed) {
    const mine = shareHash(p) ?? null, theirs = remote.get(p) ?? null
    if (mine !== theirs) out.set(p, [mine, theirs])
  }
  return out
}

/** The countries a list of region paths belongs to: their levels' (flags are anyone's). */
export const countriesIn = paths => [...new Set(paths.map(levelOfPath).filter(Boolean).map(k => countryOfLevel(k) ?? k))].sort()

const levelsIn = geo => filesUnder(geo).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
const bytesOf = files => [...files].reduce((n, rel) => n + fs.statSync(path.join(WORK, rel.replace(/^flagmap\//, ''))).size, 0)
const mb = n => `${(n / MB).toFixed(1)} MB`
const git = (dir, args, input) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'inherit'] }).trim()

function readme(r, levels, flags, bytes) {
  return `# ${repoOf(r)}

Flag Map data for [Globalio](https://globalio.app): the levels of the map below
the countries for ${LABEL[r]} (boundaries as TopoJSON, \`flagmap/geo/\`) and the
flags they show (\`flagmap/f/\`). GitHub Pages serves it at
${regionSite(r)}flagmap/… for the app (src/flagmap/dataUrl.ts in Joudrie/Global).

Generated by Joudrie/Global's \`scripts/flagmap/publish-regions.mjs\`: don't edit
it here. A full publish replaces this repo's content and history with one commit,
so old files don't pile up; a country published on its own (\`--push-country\`)
is one commit on top, and every so often they're squashed into one again.

Now: ${levels} levels, ${flags} flags, ${mb(bytes)}.

Sources: the boundaries are the US Census Bureau's, Statistics Canada's, Natural
Earth's, IBGE's, CBS's, swisstopo's, OCHA's (from each country's statistics or
mapping office) and Japan's MLIT's; the flags are from Wikimedia Commons, each
credited (Commons page, licence, author) in its area's \`fc\`.
`
}

function report(share) {
  const rows = []
  let fail = false
  for (const site of ['main', ...REGIONS]) {
    const files = share[site]
    const levels = [...files].filter(f => f.startsWith('flagmap/geo/')).length
    const bytes = bytesOf(files)
    const v = site === 'main' ? 'with the app' : bytes > FAIL_MB * MB ? `TOO BIG (over ${FAIL_MB} MB)` : bytes > WARN_MB * MB ? `warning: over ${WARN_MB} MB` : 'ok'
    if (site !== 'main' && bytes > FAIL_MB * MB) fail = true
    rows.push({ site, levels, flags: files.size - levels, bytes, v })
    console.log(`${(site === 'main' ? 'the app' : repoOf(site)).padEnd(28)} ${String(levels).padStart(5)} levels ${String(files.size - levels).padStart(6)} flags ${mb(bytes).padStart(10)}  ${v}`)
  }
  return { rows, fail }
}

/** Keeps git tracking only the first level's files under public/flagmap/geo/ and f/. */
function trackMain(main) {
  const want = new Set([...main].map(rel => `public/${rel}`))
  const tracked = git(ROOT, ['ls-files', '-z', '--', 'public/flagmap/geo', 'public/flagmap/f']).split('\0').filter(Boolean)
  const drop = tracked.filter(f => !want.has(f))
  const add = [...want].filter(f => fs.existsSync(path.join(ROOT, f)))
  if (drop.length) git(ROOT, ['rm', '-q', '--cached', '--pathspec-from-file=-', '--pathspec-file-nul'], drop.join('\0'))
  if (add.length) git(ROOT, ['add', '-f', '--pathspec-from-file=-', '--pathspec-file-nul'], add.join('\0'))
  if (drop.length) console.log(`Global: ${drop.length} Flag Map files no longer tracked here (they're on the region sites; still in public/flagmap/ as the working copy)`)
}

function sync(r, files) {
  const dir = regionDir(r)
  const to = path.join(dir, 'flagmap')
  const want = new Set([...files].map(f => f.replace(/^flagmap\//, '')))
  let gone = 0, copied = 0
  for (const rel of filesUnder(to)) if (!want.has(rel)) { fs.rmSync(path.join(to, rel)); gone++ }
  for (const rel of want) {
    const src = path.join(WORK, rel), dst = path.join(to, rel)
    if (sameFile(src, dst)) continue
    fs.mkdirSync(path.dirname(dst), { recursive: true })
    fs.copyFileSync(src, dst)
    copied++
  }
  // Folders left empty.
  const prune = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(path.join(d, e.name)); if (!fs.readdirSync(path.join(d, e.name)).length) fs.rmdirSync(path.join(d, e.name)) } }
  if (fs.existsSync(to)) prune(to)
  return { copied, gone }
}

/** Publishes a region checkout's whole content (as sync() left it) as one
 *  commit with no parent, over `expected` (the commit the guard checked, '' for
 *  none): --force-with-lease, so a push made since is never overwritten. */
function push(r, message, expected) {
  const dir = regionDir(r)
  git(dir, ['add', '-A'])
  const tree = git(dir, ['write-tree'])
  const published = expected ? git(dir, ['rev-parse', `${expected}^{tree}`]) : ''
  if (tree === published) { console.log(`${repoOf(r)}: nothing to publish`); return }
  const commit = git(dir, ['commit-tree', tree, '-m', message], '')
  git(dir, ['update-ref', 'refs/heads/main', commit])
  git(dir, ['symbolic-ref', 'HEAD', 'refs/heads/main'])
  execFileSync('git', ['-C', dir, '-c', 'push.negotiate=true', 'push', `--force-with-lease=refs/heads/main:${expected ?? ''}`, '-u', 'origin', 'main'], { stdio: 'inherit' })
  console.log(`${repoOf(r)}: published ${commit.slice(0, 7)} → ${regionSite(r)}`)
}

// ── git plumbing for --push-country and the full push's check ────────────────
/** A region's history since its last full publish is squashed again after this many country commits. */
export const SQUASH_AFTER = 30
/** How much history is fetched: enough to reach back to the last full publish. */
const DEPTH = 64
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
/** git, its output and status kept (for pushes that may be refused). */
const run = (dir, args, { input, env } = {}) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', input, env: env ? { ...process.env, ...env } : process.env, maxBuffer: 1 << 30 })
function must(dir, args, opts) {
  const r = run(dir, args, opts)
  if (r.status !== 0) throw new Error(`git ${args.slice(0, 3).join(' ')}: ${(r.stderr || r.stdout).trim().slice(0, 400)}`)
  return r.stdout
}

/** Fetches a region's published main into refs/remotes/origin/main; its commit, or null for an empty repo. */
export function fetchRegion(dir) {
  const r = run(dir, ['fetch', '-q', `--depth=${DEPTH}`, 'origin', '+refs/heads/main:refs/remotes/origin/main'])
  if (r.status !== 0) {
    if (/couldn't find remote ref/i.test(r.stderr)) return null
    throw new Error(`fetching ${dir}: ${r.stderr.trim().slice(0, 400)}`)
  }
  return must(dir, ['rev-parse', 'refs/remotes/origin/main']).trim()
}

/** A commit's (or tree's) files: Map(path → blob id). */
export function treeFiles(dir, rev) {
  const out = new Map()
  if (!rev) return out
  for (const line of must(dir, ['ls-tree', '-r', '-z', rev]).split('\0')) {
    if (!line) continue
    const tab = line.indexOf('\t')
    out.set(line.slice(tab + 1), line.slice(0, tab).split(' ')[2])
  }
  return out
}

/** A tree's levels, flags and bytes under flagmap/ (for the README). */
function treeStats(dir, tree) {
  let levels = 0, flags = 0, bytes = 0
  for (const line of must(dir, ['ls-tree', '-r', '-l', '-z', tree, '--', 'flagmap']).split('\0')) {
    if (!line) continue
    const [meta, p] = line.split('\t')
    bytes += Number(meta.trim().split(/\s+/)[3]) || 0
    if (p.startsWith('flagmap/geo/')) levels++
    else if (p.startsWith('flagmap/f/')) flags++
  }
  return { levels, flags, bytes }
}

/** The first-parent history from `head` back to the region's last full
 *  publish (a commit with no parent): [head, …, base]. `complete` is false when
 *  the fetched history ran out first. */
export function chainOf(dir, head) {
  const lines = must(dir, ['rev-list', '--first-parent', '--parents', `--max-count=${DEPTH}`, head]).trim().split('\n')
  const chain = lines.map(l => l.split(' ')[0])
  const shallow = new Set((() => { try { return fs.readFileSync(must(dir, ['rev-parse', '--git-path', 'shallow']).trim().replace(/^(?!\/)/, dir + '/'), 'utf8').split('\n') } catch { return [] } })())
  const last = lines[lines.length - 1].split(' ')
  return { chain, complete: last.length === 1 && !shallow.has(last[0]) }
}

/** Writes files into a region checkout's object store: their blob ids, in order. */
function hashFiles(dir, files) {
  if (!files.length) return []
  return must(dir, ['hash-object', '-w', '--stdin-paths', '--no-filters'], { input: files.join('\n') + '\n' }).trim().split('\n')
}

/** A new tree: `base`'s with `put` (path → blob id) and `remove` applied, through a throwaway index. */
function writeTree(dir, base, put, remove) {
  const index = path.join(os.tmpdir(), `flagmap-index-${process.pid}-${Date.now()}`)
  const env = { GIT_INDEX_FILE: index }
  try {
    must(dir, ['read-tree', base ?? EMPTY_TREE], { env })
    const lines = [...remove.map(p => `0 0000000000000000000000000000000000000000\t${p}`), ...[...put].map(([p, h]) => `100644 ${h}\t${p}`)]
    if (lines.length) must(dir, ['update-index', '--index-info'], { env, input: lines.join('\n') + '\n' })
    return must(dir, ['write-tree'], { env }).trim()
  } finally { fs.rmSync(index, { force: true }) }
}

/** The countries' levels in the working copy: Map(key → TopoJSON). */
function localLevels(codes, work = WORK) {
  const geo = path.join(work, 'geo')
  return new Map(levelsIn(geo).filter(k => ownedBy(codes, k)).map(k => [k, JSON.parse(fs.readFileSync(path.join(geo, k + '.json'), 'utf8'))]))
}

/** Which of `flags` a published level in `tree`, other than the countries', shows. */
function shownByOthers(dir, tree, codes, flags) {
  const pat = path.join(os.tmpdir(), `flagmap-flags-${process.pid}-${Date.now()}`)
  fs.writeFileSync(pat, flags.join('\n') + '\n')
  try {
    const r = run(dir, ['grep', '-F', '-o', '-f', pat, tree, '--', 'flagmap/geo/'])
    if (r.status > 1) throw new Error(`git grep: ${r.stderr.trim()}`)
    const out = new Set()
    for (const line of r.stdout.split('\n')) {
      // "<tree>:flagmap/geo/<key>.json:flagmap/f/….webp"
      const m = line.match(/^[0-9a-f]+:(flagmap\/geo\/.+?\.json):(flagmap\/f\/.+)$/)
      if (m && !ownedBy(codes, levelOfPath(m[1]))) out.add(m[2])
    }
    return out
  } finally { fs.rmSync(pat, { force: true }) }
}

const sleepSync = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** --push-country: publishes `codes` (one region's countries) on top of the
 *  region as published, retrying on a fresh fetch when someone pushed first. */
export function pushCountry(r, codes, message, { tries = 6, log = console.log, dir = regionDir(r), work = WORK, squashAfter = SQUASH_AFTER, onBuilt, dryRun = false } = {}) {
  const local = localLevels(codes, work)
  const absent = codes.filter(c => !local.has(`a1/${c}`))
  if (absent.length) throw new Error(`no a1/${absent[0]}.json in ${path.join(work, 'geo')}: nothing of ${absent.join(', ')}'s to publish (build it, or --pull)`)
  // (A flag not in the working copy that the region already has is taken as it is there: flags are named by their Commons file.)
  const flags = [...new Set([...local.values()].flatMap(t => [...flagsOf(t)]))].sort()
  const missing = flags.filter(f => !fs.existsSync(path.join(work, f.slice('flagmap/'.length))))
  // The countries' files into the checkout's object store, once: their ids don't change between tries.
  const files = [...[...local.keys()].map(k => `flagmap/geo/${k}.json`), ...flags.filter(f => !missing.includes(f))]
  const hashed = hashFiles(dir, files.map(f => path.join(work, f.slice('flagmap/'.length))))
  const ids = new Map(files.map((p, i) => [p, hashed[i]]))
  for (let attempt = 1; ; attempt++) {
    const head = fetchRegion(dir)
    const remote = treeFiles(dir, head)
    const gone = missing.filter(f => !remote.has(f))
    if (gone.length) throw new Error(`${gone.length} flags the levels show are neither in ${path.join(work, 'f')} nor published: ${gone.slice(0, 5).join(', ')}`)
    for (const f of missing) ids.set(f, remote.get(f))
    const dangling = danglingKeys(local, remote)
    if (dangling.length) throw new Error(`not published:\n  ${dangling.slice(0, 20).join('\n  ')}`)
    const plan = planCountry(codes, {
      local, localHash: p => ids.get(p), remote,
      remoteLevel: key => JSON.parse(must(dir, ['cat-file', 'blob', remote.get(`flagmap/geo/${key}.json`)])),
      shownElsewhere: list => shownByOthers(dir, head, codes, list),
    })
    if (!plan.put.size && !plan.remove.length) { log(`${repoOf(r)}: ${codes.join(', ')} already published as they are`); return { head, commit: head } }
    if (dryRun) {
      const n = (list, pre) => list.filter(p => p.startsWith(pre)).length
      log(`${repoOf(r)} (dry run, on ${head?.slice(0, 7) ?? 'an empty repo'}): would add or change ${n([...plan.put.keys()], 'flagmap/geo/')} levels and ${n([...plan.put.keys()], 'flagmap/f/')} flags, ` +
        `remove ${n(plan.remove, 'flagmap/geo/')} levels and ${n(plan.remove, 'flagmap/f/')} flags${plan.kept.length ? `, keep ${plan.kept.length} flags other countries show` : ''}`)
      for (const p of [...plan.put.keys()].filter(p => p.startsWith('flagmap/geo/'))) log(`  ${remote.has(p) ? 'change' : 'add'} ${p}`)
      for (const p of plan.remove) log(`  remove ${p}`)
      return { head, commit: null, plan }
    }
    let tree = writeTree(dir, head, plan.put, plan.remove)
    const stats = treeStats(dir, tree)
    if (stats.bytes > FAIL_MB * MB) throw new Error(`${repoOf(r)} would be ${mb(stats.bytes)}, over ${FAIL_MB} MB: split it before publishing`)
    if (stats.bytes > WARN_MB * MB) log(`warning: ${repoOf(r)} is ${mb(stats.bytes)}, over ${WARN_MB} MB`)
    const [readmeId] = must(dir, ['hash-object', '-w', '--stdin'], { input: readme(r, stats.levels, stats.flags, stats.bytes) }).trim().split('\n')
    tree = writeTree(dir, tree, new Map([['README.md', readmeId], ['.nojekyll', 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391']]), [])
    const commit = must(dir, ['commit-tree', tree, ...(head ? ['-p', head] : []), '-m', message]).trim()
    onBuilt?.(attempt) // (the tests publish another country here, to be first)
    const pushed = run(dir, ['-c', 'push.negotiate=true', 'push', '-q', 'origin', `${commit}:refs/heads/main`])
    if (pushed.status === 0) {
      const changed = [...plan.put.keys()]
      log(`${repoOf(r)}: published ${codes.join(', ')} as ${commit.slice(0, 7)} on ${head?.slice(0, 7) ?? 'an empty repo'}: ` +
        `${changed.filter(p => p.startsWith('flagmap/geo/')).length} levels and ${changed.filter(p => p.startsWith('flagmap/f/')).length} flags added or changed, ` +
        `${plan.remove.length} files removed${plan.kept.length ? `, ${plan.kept.length} flags kept for other countries` : ''} → ${regionSite(r)}`)
      const final = squash(dir, r, commit, tree, log, squashAfter) ?? commit
      advanceCheckout(dir, head, final, log)
      return { head, commit: final, plan }
    }
    const refused = /\[rejected\]|non-fast-forward|fetch first|cannot lock ref|stale info/i.test(pushed.stderr)
    if (!refused || attempt >= tries) throw new Error(`${repoOf(r)}: push failed: ${pushed.stderr.trim().slice(0, 400)}`)
    const wait = 2000 * attempt + Math.floor(Math.random() * 3000)
    log(`${repoOf(r)}: someone else published first; fetching again in ${Math.round(wait / 1000)}s (try ${attempt + 1} of ${tries})`)
    sleepSync(wait)
  }
}

/** Once a region has SQUASH_AFTER commits since its last full publish, its
 *  content as one parentless commit, pushed only if main is still `commit`
 *  (--force-with-lease). Returns the new commit, or null. */
function squash(dir, r, commit, tree, log, after) {
  const { chain } = chainOf(dir, commit)
  if (chain.length <= after) return null
  const one = must(dir, ['commit-tree', tree, '-m', `Flag Map data for ${LABEL[r]} (${chain.length} commits squashed into one)`]).trim()
  const pushed = run(dir, ['push', '-q', `--force-with-lease=refs/heads/main:${commit}`, 'origin', `${one}:refs/heads/main`])
  if (pushed.status !== 0) { log(`${repoOf(r)}: not squashed this time (someone published meanwhile)`); return null }
  log(`${repoOf(r)}: ${chain.length} commits squashed into ${one.slice(0, 7)}`)
  return one
}

/** A clean checkout still at `base` (the commit just built on) is brought to
 *  `to`; any other is left as it is. */
function advanceCheckout(dir, base, to, log) {
  const head = run(dir, ['rev-parse', '-q', '--verify', 'HEAD']).stdout.trim()
  const dirty = run(dir, ['status', '--porcelain', '--untracked-files=no']).stdout.trim()
  if (head !== base || dirty) { log(`  (${path.basename(dir)}'s checkout left as it is: --pull brings it up to date)`); return }
  must(dir, ['reset', '-q', '--keep', to])
}

/** --pull: a clean region checkout is brought up to its published commit (best effort: offline, it stays). */
function updateCheckout(r) {
  const dir = regionDir(r)
  let head
  try { head = fetchRegion(dir) } catch (e) { console.warn(`${repoOf(r)}: not fetched (${e.message.split('\n')[0]}); using the checkout as it is`); return }
  if (!head || run(dir, ['rev-parse', '-q', '--verify', 'HEAD']).stdout.trim() === head) return
  if (run(dir, ['status', '--porcelain', '--untracked-files=no']).stdout.trim()) { console.warn(`${repoOf(r)}: has local changes; not brought up to ${head.slice(0, 7)}`); return }
  must(dir, ['reset', '-q', '--keep', head])
  console.log(`${repoOf(r)}: brought up to ${head.slice(0, 7)}`)
}

/** The full push's check: what in the region, published since its last full
 *  publish (by --push-country), the share would undo. Returns { head, undone:
 *  Map(path → [mine, theirs]), unknown } (unknown: the history didn't reach a full publish). */
export function checkFull(r, share, { dir = regionDir(r), work = WORK } = {}) {
  const head = fetchRegion(dir)
  if (!head) return { head: null, undone: new Map(), unknown: false }
  const { chain, complete } = chainOf(dir, head)
  if (chain.length === 1 && complete) return { head, undone: new Map(), unknown: false }
  if (!complete) return { head, undone: new Map(), unknown: true }
  const base = chain[chain.length - 1]
  const changed = must(dir, ['diff', '--name-only', '-z', '--no-renames', base, head, '--', 'flagmap']).split('\0').filter(Boolean)
  const remote = treeFiles(dir, head)
  const mine = changed.filter(p => share.has(p))
  const hashed = hashFiles(dir, mine.map(f => path.join(work, f.slice('flagmap/'.length))))
  const ids = new Map(mine.map((p, i) => [p, hashed[i]]))
  return { head, undone: undoneBy(changed, p => ids.get(p), remote), unknown: false }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const at = args.indexOf('-m')
  const message = at >= 0 ? args[at + 1] : null
  const mode = args.includes('--pull') ? 'pull' : args.includes('--check') ? 'check' : args.includes('--push-country') ? 'country' : args.includes('--push') ? 'push' : 'sync'
  const missing = REGIONS.filter(r => !regionDir(r))
  if (mode !== 'check' && missing.length) {
    console.error(`No checkout of ${missing.map(repoOf).join(', ')}. Clone them next to this repo, e.g.\n` +
      missing.map(r => `  git clone --depth 1 https://github.com/Joudrie/${repoOf(r)} ../${repoOf(r)}`).join('\n') +
      `\n(or set FLAGMAP_REGIONS_DIR to the folder that holds them)`)
    process.exit(1)
  }
  if (mode === 'pull') {
    for (const r of REGIONS) updateCheckout(r)
    console.log(`copied ${pullRegions({ overwrite: args.includes('--overwrite') })} files into public/flagmap/`)
    process.exit(0)
  }
  const sha = git(ROOT, ['rev-parse', '--short', 'HEAD'])
  if (mode === 'country') {
    const codes = (args[args.indexOf('--push-country') + 1] ?? '').toLowerCase().split(',').map(c => c.trim()).filter(Boolean)
    const unknown = codes.filter(c => !regionOfCountry(c))
    if (!codes.length || unknown.length) { console.error(`--push-country <cc>[,<cc>…]: ${codes.length ? `no region for ${unknown.join(', ')} (src/flagmap/dataUrl.ts)` : 'which countries?'}`); process.exit(1) }
    const byRegion = new Map()
    for (const c of codes) byRegion.set(regionOfCountry(c), [...(byRegion.get(regionOfCountry(c)) ?? []), c])
    const dryRun = args.includes('--dry-run'), from = args.includes('--from') ? path.resolve(args[args.indexOf('--from') + 1]) : WORK
    if (!dryRun) trackMain(mainFiles(fs.readFileSync(path.join(WORK, 'geo/countries.json'), 'utf8')))
    try {
      for (const [r, list] of byRegion) pushCountry(r, list, message ?? `Flag Map data for ${LABEL[r]}: ${list.join(', ')}, from Joudrie/Global@${sha}`, { dryRun, work: from })
    } catch (e) { console.error(e.message); process.exit(1) }
    process.exit(0)
  }
  if (!haveWorkData()) {
    console.error('public/flagmap/ has only the first level: nothing to publish (run with --pull to fetch the rest from the region checkouts; publish one country with --push-country)')
    process.exit(1)
  }
  const geo = path.join(WORK, 'geo')
  const { share, problems } = planRegions(levelsIn(geo), key => JSON.parse(fs.readFileSync(path.join(geo, key + '.json'), 'utf8')))
  // The app's first level is exactly what the build keeps (regions.mjs → mainFiles).
  const main = mainFiles(fs.readFileSync(path.join(geo, 'countries.json'), 'utf8'))
  if ([...main].some(f => !share.main.has(f)) || main.size !== share.main.size) problems.push('the first level\'s files differ from what the build keeps')
  for (const site of Object.keys(share)) for (const rel of share[site]) if (!fs.existsSync(path.join(WORK, rel.replace(/^flagmap\//, '')))) problems.push(`${rel} (${site}): missing`)
  const unused = filesUnder(path.join(WORK, 'f')).filter(f => !Object.values(share).some(s => s.has(`flagmap/f/${f}`)))
  if (unused.length) console.warn(`${unused.length} flags under public/flagmap/f/ no level shows (not published): ${unused.slice(0, 5).join(', ')}${unused.length > 5 ? ', …' : ''}`)
  const { fail } = report(share)
  if (problems.length) { console.error(`Not published:\n  ${problems.slice(0, 30).join('\n  ')}${problems.length > 30 ? `\n  … and ${problems.length - 30} more` : ''}`); process.exit(1) }
  if (fail) { console.error(`A region would pass ${FAIL_MB} MB (GitHub Pages caps a site at 1 GB): split it further before publishing.`); process.exit(1) }
  if (mode === 'check') process.exit(0)
  // Before a full push: nothing a country published on its own since the
  // region's last full publish may be undone (its files put back as they were,
  // or deleted), unless --force.
  const expected = {}
  if (mode === 'push') {
    const refused = []
    for (const r of REGIONS) {
      const { head, undone, unknown } = checkFull(r, share[r])
      expected[r] = head
      if (unknown) refused.push(`${repoOf(r)}: its history since the last full publish is longer than this checks (${DEPTH} commits)`)
      else if (undone.size) refused.push(`${repoOf(r)}: has ${countriesIn([...undone.keys()]).join(', ') || 'flags'} as published since its last full publish ` +
        `(--push-country), which this push would undo: ${[...undone.keys()].slice(0, 4).join(', ')}${undone.size > 4 ? `, … (${undone.size} files)` : ''}`)
    }
    if (refused.length && !args.includes('--force')) {
      console.error(`Not published:\n  ${refused.join('\n  ')}\nBring the working copy up to date first (publish-regions.mjs --pull --overwrite, then rebuild your own countries),` +
        ` or publish only your countries with --push-country <cc>; --force overwrites them.`)
      process.exit(1)
    }
  }
  trackMain(share.main)
  for (const r of REGIONS) {
    const { copied, gone } = sync(r, share[r])
    const files = share[r], levels = [...files].filter(f => f.startsWith('flagmap/geo/')).length
    fs.writeFileSync(path.join(regionDir(r), 'README.md'), readme(r, levels, files.size - levels, bytesOf(files)))
    fs.writeFileSync(path.join(regionDir(r), '.nojekyll'), '')
    console.log(`${repoOf(r)}: ${copied} files copied, ${gone} removed`)
    if (mode === 'push') push(r, message ?? `Flag Map data for ${LABEL[r]}, from Joudrie/Global@${sha}`, expected[r])
  }
  if (mode === 'sync') console.log('Synced. Publish with --push (or one country with --push-country <cc>); commit public/flagmap/ here as usual.')
}

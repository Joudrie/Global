// Keeps the built site under GitHub Pages' 1 GB cap on a published site. Both
// the test site (test-site.yml) and globalio.app (Joudrie/Globalio's
// publish.yml) publish `npm run build`'s dist/ to Pages, so the build ends
// here: it totals dist/ and fails above 950 MB (warns above 800 MB), listing
// the biggest folders, so the site can never quietly outgrow Pages.
//
//   node scripts/check-dist-size.mjs [dir]   (default: dist)
// MB here is 1,000,000 bytes, so 950 MB stays under the cap however Pages counts a GB.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { mainFiles } from './flagmap/regions.mjs'

export const WARN_MB = 800
export const FAIL_MB = 950
const MB = 1e6

/** Total bytes of the files under `dir` (links not followed). */
export function sizeOf(dir) {
  let total = 0
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name)
    if (d.isDirectory()) total += sizeOf(p)
    else if (d.isFile()) total += fs.statSync(p).size
  }
  return total
}

/** dist's total and its top-level entries, biggest first. */
export function measure(dir) {
  const parts = fs.readdirSync(dir, { withFileTypes: true }).map(d => {
    const p = path.join(dir, d.name)
    return { name: d.isDirectory() ? d.name + '/' : d.name, bytes: d.isDirectory() ? sizeOf(p) : d.isFile() ? fs.statSync(p).size : 0 }
  }).sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name))
  return { total: parts.reduce((a, b) => a + b.bytes, 0), parts }
}

/** Flag Map files git tracks here beyond the first level's (they belong on the
 *  region sites: scripts/flagmap/regions.mjs), or [] (also without git). */
export function strayMapFiles(root = '.') {
  let tracked
  try { tracked = execFileSync('git', ['-C', root, 'ls-files', '--', 'public/flagmap/geo', 'public/flagmap/f'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean) } catch { return [] }
  const keep = mainFiles(fs.readFileSync(path.join(root, 'public/flagmap/geo/countries.json'), 'utf8'))
  return tracked.filter(f => !keep.has(f.replace(/^public\//, '')))
}

/** 'ok', 'warn' or 'fail' for a total in bytes. */
export const verdict = bytes => (bytes > FAIL_MB * MB ? 'fail' : bytes > WARN_MB * MB ? 'warn' : 'ok')

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = path.resolve(process.argv[2] ?? 'dist')
  const { total, parts } = measure(dir)
  const mb = n => `${(n / MB).toFixed(1)} MB`
  const v = verdict(total)
  const lines = [
    `${v === 'fail' ? 'Too big: ' : v === 'warn' ? `Warning, over ${WARN_MB} MB: ` : ''}${path.basename(dir)}/ is ${mb(total)} (GitHub Pages caps a site at 1 GB; the build fails above ${FAIL_MB} MB). The biggest:`,
    ...parts.slice(0, 6).map(p => `  ${mb(p.bytes).padStart(9)}  ${p.name}`),
  ].join('\n')
  console[v === 'fail' ? 'error' : v === 'warn' ? 'warn' : 'log'](lines)
  // Flag Map's data below the first level is never committed here: it would
  // grow this repo for good (the build leaves it out of dist/ anyway).
  const stray = strayMapFiles()
  if (stray.length) console.error(`Flag Map data committed to this repo: ${stray.length} files under public/flagmap/ (${stray.slice(0, 3).join(', ')}…). ` +
    'It belongs on the region sites: run node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/publish-regions.mjs --push, then commit (see CLAUDE.md, "Flag Map data").')
  if (v === 'fail' || stray.length) process.exit(1)
}

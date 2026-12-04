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
  if (v === 'fail') process.exit(1)
}

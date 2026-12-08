// Flag Map's data, where it lives (src/flagmap/dataUrl.ts says where the app reads it):
//
// - public/flagmap/ is the pipeline's working copy (flags.mjs, geo.mjs write
//   it): geo/ and f/ hold every level and flag. Only the first level
//   (geo/countries.json) and the flags it shows are committed and ship with the
//   app; the rest is gitignored and left out of dist/ (flagmapDataPlugin).
// - Every other level and its flags are in four repos, one per region, each its
//   own GitHub Pages site: Joudrie/globalio-map-americas, -europe, -asia and
//   -africa-oceania, checked out next to this repo (../globalio-map-<region>,
//   found in any folder above it; or FLAGMAP_REGIONS_DIR=<folder that holds them>).
//   publish-regions.mjs splits the working copy into them and pushes.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const REGIONS = ['americas', 'europe', 'asia', 'africa-oceania']
export const repoOf = r => `globalio-map-${r}`
/** The working copy: every level (geo/) and flag (f/). */
export const WORK = path.join(ROOT, 'public/flagmap')

/** Whether the working copy has more than what's committed (a level below the first). */
export const haveWorkData = () => fs.existsSync(path.join(WORK, 'geo/a1'))

/** The folder that holds the region checkouts: FLAGMAP_REGIONS_DIR, else the
 *  nearest folder above the repo with globalio-map-americas in it, else null. */
export function regionsHome() {
  if (process.env.FLAGMAP_REGIONS_DIR) return path.resolve(process.env.FLAGMAP_REGIONS_DIR)
  for (let d = path.dirname(ROOT); ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, repoOf(REGIONS[0]), '.git'))) return d
    if (d === path.dirname(d)) return null
  }
}
/** A region's checkout, or null when it isn't there. */
export function regionDir(r) {
  const home = regionsHome()
  const dir = home && path.join(home, repoOf(r))
  return dir && fs.existsSync(path.join(dir, '.git')) ? dir : null
}

const TYPES = { '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif' }

/** Which of the first level's files ship with the app: countries.json and the flags under flagmap/f/ it shows. */
export function mainFiles(countriesJson) {
  const topo = JSON.parse(countriesJson)
  const flags = Object.values(topo.objects).flatMap(o => o.geometries ?? []).map(g => g.properties?.f).filter(f => f?.startsWith('flagmap/f/'))
  return new Set(['flagmap/geo/countries.json', ...flags])
}

/** Vite: in dev, serves /flagmap/geo/… and /flagmap/f/…
 *  from the working copy or the region checkouts, and tells the app to read
 *  them there (import.meta.env.VITE_FLAGMAP_DATA = "local") whenever they're
 *  here; FLAGMAP_DATA=local does the same for a build (to try one before the
 *  region sites are published), and FLAGMAP_SITE=http://…/{region}/ points a
 *  build at another server for them. Builds otherwise read the region sites, and
 *  leave everything but the first level's files out of dist/. */
export function flagmapDataPlugin() {
  let base = '/'
  let outDir = 'dist'
  let local = false
  const roots = () => [WORK, ...REGIONS.map(regionDir).filter(Boolean).map(d => path.join(d, 'flagmap'))]
  const serve = server => {
    server.middlewares.use((req, res, next) => {
      const url = decodeURIComponent((req.url ?? '').split('?')[0])
      if (!url.startsWith(base + 'flagmap/')) return next()
      const rel = url.slice(base.length + 'flagmap/'.length)
      if (!/^(geo|f)\/[\w./-]+$/.test(rel) || rel.includes('..')) return next()
      for (const root of roots()) {
        const file = path.join(root, rel)
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue
        res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream')
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.end(fs.readFileSync(file))
        return
      }
      next()
    })
  }
  return {
    name: 'flagmap-data',
    config(_, { command, isPreview }) {
      local = process.env.FLAGMAP_DATA === 'local' || (command === 'serve' && !isPreview && process.env.FLAGMAP_DATA !== 'remote' && (haveWorkData() || REGIONS.some(regionDir)))
      return { define: { 'import.meta.env.VITE_FLAGMAP_DATA': JSON.stringify(local ? 'local' : 'remote'), 'import.meta.env.VITE_FLAGMAP_SITE': JSON.stringify(process.env.FLAGMAP_SITE ?? '') } }
    },
    configResolved(c) { base = c.base; outDir = path.resolve(c.root, c.build.outDir) },
    configureServer(server) { if (local) serve(server) },
    // (A preview serves only what the build reads: none of this unless it was built with FLAGMAP_DATA=local.)
    configurePreviewServer(server) { if (local) serve(server) },
    // The build copies public/ whole; all but the first level's files go again.
    closeBundle() {
      const dir = path.join(outDir, 'flagmap')
      const countries = path.join(dir, 'geo/countries.json')
      if (!fs.existsSync(countries)) return
      const keep = mainFiles(fs.readFileSync(countries, 'utf8'))
      let dropped = 0
      for (const sub of ['geo', 'f']) {
        const walk = d => {
          for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name)
            if (e.isDirectory()) { walk(p); if (!fs.readdirSync(p).length) fs.rmdirSync(p) }
            else if (!keep.has(path.relative(outDir, p).split(path.sep).join('/'))) { fs.rmSync(p); dropped++ }
          }
        }
        if (fs.existsSync(path.join(dir, sub))) walk(path.join(dir, sub))
      }
      if (dropped) console.log(`[flagmap-data] left ${dropped} Flag Map files out of ${path.basename(outDir)}/ (they're on the region sites)`)
    },
  }
}

/** Whether two files have the same bytes. */
export const sameFile = (a, b) => {
  if (!fs.existsSync(b)) return false
  const sa = fs.statSync(a), sb = fs.statSync(b)
  return sa.size === sb.size && fs.readFileSync(a).equals(fs.readFileSync(b))
}

/** Every file under a folder, as paths relative to it with "/". */
export function filesUnder(dir) {
  if (!fs.existsSync(dir)) return []
  const out = []
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (e.isFile()) out.push(path.relative(dir, p).split(path.sep).join('/'))
    }
  }
  walk(dir)
  return out.sort()
}

/** A fresh checkout's working copy: the region checkouts' files copied into
 *  public/flagmap/ (what publish-regions.mjs --pull does). A file already here
 *  is kept (it may be newer work), unless `overwrite`. Returns how many were copied. */
export function pullRegions({ log = console.log, overwrite = false } = {}) {
  let copied = 0
  const missing = REGIONS.filter(r => !regionDir(r))
  if (missing.length) throw new Error(`no checkout of ${missing.map(repoOf).join(', ')}: clone them next to this repo (see CLAUDE.md, "Flag Map data")`)
  for (const r of REGIONS) {
    const from = path.join(regionDir(r), 'flagmap')
    for (const rel of filesUnder(from)) {
      const src = path.join(from, rel), dst = path.join(WORK, rel)
      if (overwrite ? sameFile(src, dst) : fs.existsSync(dst)) continue
      fs.mkdirSync(path.dirname(dst), { recursive: true })
      fs.copyFileSync(src, dst)
      copied++
    }
    log(`${repoOf(r)}: pulled into public/flagmap/`)
  }
  return copied
}

/** For the pipeline (flags.mjs, geo.mjs): the working copy, pulled from the region checkouts when this checkout has none yet. */
export function ensureWorkData() {
  if (haveWorkData()) return
  process.stderr.write('public/flagmap/ has only the first level: pulling the rest from the region checkouts\n')
  pullRegions({ log: s => process.stderr.write(s + '\n') })
}

// Flag Map → the Codex's "Counties & Towns" section (test site only:
// src/features.ts → LOCAL_FLAGS_TEST, src/components/CodexTowns.tsx).
//
//   node scripts/flagmap/codex.mjs
//
// Run it whenever public/flagmap/geo/ changes (geo.mjs, flags.mjs): the test
// (scripts/flagmap.test.mjs) rebuilds both files from the geo data and fails
// when they're stale. Reads only the areas' properties, never their shapes,
// and walks the levels exactly as Flag Map goes down them: from
// countries.json, each area's `k` is the file of the level below it.
//
// Writes public/flagmap/codex/:
//   index.json   what the section needs before a level loads: the countries
//                whose data goes deeper than their first level and that have
//                at least one flag somewhere below them (id, English name,
//                first level's key; a country with none, Côte d'Ivoire's 45
//                places, is left out), and per level key the places in it and below
//                it, and how many of those have a flag: { "a1/us": [4797, 396] }
//   search.json  every place below a country's first level, for the Codex's
//                search, in levels: [key, parent level (its index here, or -1
//                for a country's first level), parent's id, [[id, name, flag,
//                en?], …]] (the listed countries' places only). A flag under flagmap/f/ is written without that
//                folder; no flag is "". `en` only where the area has one (the
//                key of its name's translations, as Flag Map names it). The
//                first levels are there too (search skips them), so a place's
//                parents can be named.
// The levels' own files are what the section fetches as a row opens.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const GEO = path.join(ROOT, 'public/flagmap/geo')
export const OUT = path.join(ROOT, 'public/flagmap/codex')

// (A US county's unincorporated rest, `r`, is no place: never a row, never counted.)
const props = key => JSON.parse(fs.readFileSync(path.join(GEO, key + '.json'), 'utf8')).objects.areas.geometries.map(g => g.properties).filter(p => !p.r)
const shortFlag = f => (!f ? '' : f.startsWith('flagmap/f/') ? f.slice('flagmap/f/'.length) : f)

/** Both files' contents. */
export function buildCodexIndex() {
  const countries = []
  const counts = {}
  const levels = []
  const seen = new Set()
  /** A level and everything under it: its counts, and its rows for search. */
  const walk = (key, parent, parentId) => {
    const areas = props(key)
    const at = levels.length
    levels.push([key, parent, parentId, areas.map(a => (a.en ? [a.id, a.n, shortFlag(a.f), a.en] : [a.id, a.n, shortFlag(a.f)]))])
    let n = areas.length, f = areas.filter(a => a.f).length
    for (const a of areas) {
      if (!a.k) continue
      const [cn, cf] = walk(a.k, at, a.id)
      n += cn; f += cf
    }
    counts[key] = [n, f]
    return [n, f]
  }
  for (const c of props('countries')) {
    // A country split in parts (the United States: three areas) is one row.
    if (!c.k || seen.has(c.id)) continue
    seen.add(c.id)
    if (!props(c.k).some(a => a.k)) continue // only its first level: nothing deeper to list
    // Not a single flag below it: the country isn't listed, nor are its places searched.
    const at = levels.length, had = new Set(Object.keys(counts))
    if (!walk(c.k, -1, c.id)[1]) {
      levels.length = at
      for (const key of Object.keys(counts)) if (!had.has(key)) delete counts[key]
      continue
    }
    countries.push({ id: c.id, n: c.n, k: c.k })
  }
  return { index: { countries, counts }, search: { levels } }
}

/** The section's total: flagged places below the countries' first levels (src/data/codexCounts.ts → LOCAL_COUNTS). */
export function deeperCounts({ index }) {
  let places = 0, flags = 0
  for (const c of index.countries) {
    const [n, f] = index.counts[c.k]
    const top = props(c.k)
    places += n - top.length
    flags += f - top.filter(a => a.f).length
  }
  return { places, flags }
}

export const files = built => ({
  'index.json': JSON.stringify(built.index),
  'search.json': JSON.stringify(built.search),
})

if (import.meta.url === `file://${process.argv[1]}`) {
  const built = buildCodexIndex()
  fs.mkdirSync(OUT, { recursive: true })
  for (const [name, text] of Object.entries(files(built))) {
    fs.writeFileSync(path.join(OUT, name), text)
    console.log(name, (text.length / 1024).toFixed(0), 'KB')
  }
  console.log(built.index.countries.map(c => `${c.id} ${built.index.counts[c.k].join('/')}`).join(', '))
  console.log('below the first levels:', deeperCounts(built))
}

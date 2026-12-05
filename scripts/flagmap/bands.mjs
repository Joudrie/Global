// Flag Map: finds the flags made only of stripes (bands.py) and writes
// src/flagmap/bands.ts, which the app reads to let those, and only those,
// stretch to fill their land (src/flagmap/fit.ts). Run at the end of
// flags.mjs, or on its own after changing a flag:
//
//   node scripts/flagmap/bands.mjs
//
// Every flag in scripts/flagmap/flags.json is looked at: the countries', the
// divisions', the municipalities' and so the patches' alike.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT, CACHE, MANIFEST, python } from './common.mjs'

export const BANDS = path.join(ROOT, 'src/flagmap/bands.ts')

export function writeBands() {
  const files = [...new Set(Object.values(JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))).map(m => m.file))].sort()
  fs.mkdirSync(CACHE, { recursive: true })
  const listing = path.join(CACHE, 'bands-files.txt'), found = path.join(CACHE, 'bands.json')
  fs.writeFileSync(listing, files.join('\n') + '\n')
  python('bands.py', path.join(ROOT, 'public'), listing, found)
  const { h, v } = JSON.parse(fs.readFileSync(found, 'utf8'))
  const list = l => l.map(f => `  "${f}",\n`).join('')
  fs.writeFileSync(BANDS,
    `// Flag Map: the flags made only of stripes, which may stretch to fill their land\n` +
    `// (src/flagmap/fit.ts); every other flag keeps its own proportions. Written by\n` +
    `// scripts/flagmap/bands.mjs from the flag images themselves (bands.py): don't edit.\n` +
    `import type { Band } from "./fit"\n\n` +
    `/** Only horizontal stripes (Russia, Germany, Colombia), or one colour. */\n` +
    `const H = [\n${list(h)}]\n` +
    `/** Only vertical stripes (France, Italy, Nigeria). */\n` +
    `const V = [\n${list(v)}]\n\n` +
    `const BANDS = new Map<string, Band>([...H.map(f => [f, "h"] as const), ...V.map(f => [f, "v"] as const)])\n` +
    `/** A flag's stripes, by its file (relative to the site's base: "cf/….svg"), or null: not only stripes. */\n` +
    `export const bandOf = (file: string): Band | null => BANDS.get(file) ?? null\n`)
  console.log(`src/flagmap/bands.ts: ${h.length} flags of horizontal stripes, ${v.length} of vertical`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeBands()

// Finds sentences that say the same thing twice on one page: near-duplicate
// sentence pairs inside each built country page (/flags/<code>/), game guide
// (/play/<id>/) and flag guide (/guides/<slug>/, held to none by guides.test.mjs). A reader, or a reviewer, sees a page that restates itself as
// padding, so each page should say each thing once.
//
// Two sentences count as a pair when they share most of their content words
// (Jaccard ≥ 0.5 over words that are not stopwords, at least 4 shared), when
// the shorter one is mostly inside the longer (75% of its content words, at
// least 5), or when they share a distinctive 5-word run (4 of the 5 are content
// words) and a third of their words. The small grey lines every page shares
// (section intros) and the fact box are left out.
//
//   node scripts/prose-check.mjs [dist] [--json] [--all] [--page flags/ke]
//
// Used by scripts/prose.test.mjs, which builds the pages and checks the counts.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const STOP = new Set(`a an the and or but nor of in on at to for from by with without as is are was were be been being
it its it's this that these those which who whom whose what when where while than then there their they them
he she his her we our you your i not no so also only more most very much many some any each every all both
one two has have had do does did can could will would may might shall should must into onto over under
about after before between through during up down out off again once same other such own s just like
if because since until upon per via among across against toward towards around behind beside below above
flag flags national
red white black green blue yellow gold golden orange purple maroon brown grey gray silver sky light dark
band bands stripe stripes horizontal vertical diagonal field star stars cross triangle centre center hoist fly
three four five six seven eight nine ten
stand stands represent represents symbol symbols symbolise symbolises symbolize symbolizes mean means`.split(/\s+/))
// Colours, shapes and counts are left out of the comparison above: every
// description of a flag uses them, so sharing them says little.

/** Travel-brochure phrasing that reads as filler on a flag page or a guide. */
export const BROCHURE = /\b(renowned|spectacular|vibrant|home to|one of the world's|unique|uniquely|rich history|stunning|nestled|boasts?|boasting|tapestry)\b/i

const tokens = s => (s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) ?? [])
const stem = w => w.length > 4 ? w.replace(/(ies|es|s|ed|ing|ly)$/, '') : w

/** Readable sentences in <main>, outside links, fact boxes, cards and the shared
 *  section intros: [{ s, entry }], where `entry` marks the notes in the flag
 *  history lists (the app's Codex data, shared with it and translated). */
export function sentences(html) {
  const main = html.match(/<main>([\s\S]*)<\/main>/)?.[1] ?? ''
  const text = main
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<ul class="facts">[\s\S]*?<\/ul>/g, ' ')
    .replace(/<p class="muted[^"]*">[\s\S]*?<\/p>/g, ' ')
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ' ')
    .replace(/<div class="entry">/g, '\n\u0001')
    .replace(/<(h1|h2|h3|div class="when"|div class="crumbs"|div class="eyebrow")[^>]*>[\s\S]*?<\/(h1|h2|h3|div)>/g, '\n')
    .replace(/<\/?(p|li|ul|ol|section|table|tr|td|th|dd|dt)\b[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/&[a-z]+;|&#\d+;/g, ' ')
  const out = []
  let entry = false
  for (const line of text.split(/\n+/)) {
    if (line.startsWith('\u0001')) entry = true
    if (/<h2|^\s*$/.test(line)) continue
    const b = line.replace(/\u0001/g, '').replace(/\s+/g, ' ').trim()
    if (!b) continue
    for (const s of b.split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘(])/)) if (tokens(s).length >= 4) out.push({ s: s.trim(), entry })
  }
  return out
}

const content = s => tokens(s).filter(w => !STOP.has(w) && !/^\d+$/.test(w)).map(stem)

/** Near-duplicate sentence pairs on one page: [{ a, b, why }]. Two notes from
 *  the shared history lists are not compared with each other. `loose` also
 *  reports pairs that share four content words and over half the shorter one
 *  (more of them are fine: a lead and a story can both name the same treaty). */
export function repeats(list, { loose = false } = {}) {
  const info = list.map(({ s, entry }) => {
    const all = tokens(s).map(stem)
    const c = new Set(content(s))
    const grams = new Set()
    for (let i = 0; i + 5 <= all.length; i++) {
      const g = all.slice(i, i + 5)
      if (g.filter(w => !STOP.has(w) && !/^\d+$/.test(w)).length >= 4) grams.add(g.join(' '))
    }
    return { s, entry, c, grams }
  })
  const pairs = []
  for (let i = 0; i < info.length; i++) for (let j = i + 1; j < info.length; j++) {
    const A = info[i], B = info[j]
    if (A.entry && B.entry) continue
    if (A.s === B.s) { pairs.push({ a: A.s, b: B.s, why: 'same sentence' }); continue }
    let shared = 0
    for (const w of A.c) if (B.c.has(w)) shared++
    const jac = shared / (A.c.size + B.c.size - shared || 1)
    const within = shared / (Math.min(A.c.size, B.c.size) || 1)
    const gram = [...A.grams].find(g => B.grams.has(g))
    const why = jac >= 0.5 && shared >= 4 ? `${Math.round(jac * 100)}% words`
      : within >= 0.75 && shared >= 5 ? `${Math.round(within * 100)}% of the shorter`
      : gram && jac >= 0.3 ? `"${gram}"`
      : loose && shared >= 4 && within >= 0.55 && jac >= 0.25 ? `loose ${Math.round(within * 100)}%` : null
    if (why) pairs.push({ a: A.s, b: B.s, why })
  }
  return pairs
}

/** Every country page, game guide and flag guide in a built dist/: { page: pairs }. */
export function scan(dist) {
  const out = {}
  for (const dir of ['flags', 'play', 'guides']) {
    const root = path.join(dist, dir)
    if (!fs.existsSync(root)) continue
    for (const d of fs.readdirSync(root)) {
      const f = path.join(root, d, 'index.html')
      if (fs.existsSync(f)) out[`${dir}/${d}`] = repeats(sentences(fs.readFileSync(f, 'utf8')))
    }
  }
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const dist = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--page') ?? 'dist'
  const only = args.includes('--page') ? args[args.indexOf('--page') + 1] : null
  const res = scan(dist)
  if (args.includes('--json')) { console.log(JSON.stringify(res, null, 1)); process.exit(0) }
  const n = Object.entries(res).filter(([p]) => !only || p === only)
  for (const kind of ['flags', 'play', 'guides']) {
    const counts = n.filter(([p]) => p.startsWith(kind)).map(([, v]) => v.length).sort((a, b) => a - b)
    if (!counts.length) continue
    console.log(`${kind}: ${counts.length} pages, pairs total ${counts.reduce((a, b) => a + b, 0)}, median ${counts[counts.length >> 1]}, max ${counts.at(-1)}, pages with >1: ${counts.filter(c => c > 1).length}`)
  }
  for (const [p, pairs] of n.sort((a, b) => b[1].length - a[1].length)) {
    if (!pairs.length || (!args.includes('--all') && !only && pairs.length <= 1)) continue
    console.log(`\n${p} (${pairs.length})`)
    for (const x of pairs) console.log(`  [${x.why}]\n    - ${x.a}\n    - ${x.b}`)
  }
}

// The Mega Codex's search (components/CodexScreen.tsx → MegaCodexWall): every
// flag on the wall, about 41,000 with Counties & Towns', matched as the player
// types. Each flag's names are folded once, into one long string (megaIndex),
// so a search is a sweep of indexOf over it and no sorting: the index is
// already A–Z, and the hits fall into four groups in that order. Under 2
// letters the wall shows. Measured on the 37,581 flags in Chrome: about 0.3–1.7 ms
// a search (2–10 ms with the CPU slowed 4–6x, as on a phone); 100 ms to build
// the index (350 ms slowed 4x), once, when the field is first touched.
import { normName, titleSortKey } from "./pickOnEnter"

/** Letters that Unicode doesn't split into a base letter and an accent
 *  (normName would drop them): Łódź is "lodz", Øresund "oresund". */
const LETTERS: Record<string, string> = {
  "ł": "l", "Ł": "l", "đ": "d", "Đ": "d", "ð": "d", "Ð": "d", "ø": "o", "Ø": "o", "ı": "i",
  "þ": "th", "Þ": "th", "ħ": "h", "Ħ": "h", "ŀ": "l", "Ŀ": "l", "ŧ": "t", "Ŧ": "t", "ĸ": "k",
}
const SPECIAL = new RegExp(`[${Object.keys(LETTERS).join("")}]`, "g")
const ASCII = /^[\x00-\x7f]*$/

/** A name as search compares it: lowercase, no accents (é → e, ł → l, ß → ss),
 *  punctuation as spaces, spaces collapsed. What's typed is folded the same way. */
export const foldName = (s: string) => ASCII.test(s)
  // The same as normName for plain ASCII, without its Unicode steps: most of
  // the 40,000 names are, and folding them is a good part of building the index.
  ? s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
  : normName(s.replace(SPECIAL, c => LETTERS[c]))

/** How many letters before the results replace the wall. */
export const MIN_QUERY = 2
/** The most results shown at once; the rest are counted. */
export const MAX_RESULTS = 200

export interface Searchable {
  title: string
  /** The place it belongs to (a subdivision's country, a town's county and state), where known. */
  where?: string
}

export interface MegaIndex<F> {
  /** The flags A–Z by title, as folded (accents and leading punctuation don't count). */
  items: F[]
  /** Every flag's names in one string, in `items` order: "|" before each name
   *  (its title, then its other names), folded. One indexOf over it finds every
   *  match far faster than a test per flag. */
  names: string
  /** Where each flag's part of `names` starts (and, last, the string's length). */
  nameAt: Int32Array
  /** The places the flags belong to, each once ("|" before each), folded; a
   *  county's towns share one. */
  places: string
  /** Where each place starts in `places` (and, last, its length). */
  placeAt: Int32Array
  /** Per flag: its place's number, or -1. */
  placeOf: Int32Array
  /** Per flag: where it is in the list given to megaIndex. */
  from: Int32Array
  /** Per flag: its kind's rank, 0 first (data/megaKinds.ts → rankOf),
   *  when the index ranks by kind (the Mega Codex's filters switch, src/features.ts). */
  tier?: Int8Array
}

/** Folds every flag's names once. `others` gives a flag's other names: its
 *  name in the player's language, where the app has one. `tier`, given, ranks
 *  results by it first (0, 1, 2, …; under 16), then as below. */
export function megaIndex<F extends Searchable>(list: readonly F[], others?: (f: F) => string[], tier?: (f: F) => number): MegaIndex<F> {
  // A county's towns share their place: fold it once.
  const folded = new Map<string, string>()
  const place = (where: string) => {
    let p = folded.get(where)
    if (p === undefined) folded.set(where, (p = foldName(where)))
    return p
  }
  const keyed = list.map((f, at) => {
    const title = foldName(f.title)
    const extra = others ? others(f).map(foldName).filter(n => n && n !== title) : []
    // Folding drops leading quotes and dashes, as the wall's A–Z does
    // (titleSortKey): the title folded is its A–Z key.
    return { f, at, key: title, names: extra.length ? "|" + [title, ...new Set(extra)].join("|") : "|" + title, place: f.where ? place(f.where) : "" }
  })
  keyed.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  const joined = (parts: string[]) => {
    const at = new Int32Array(parts.length + 1)
    let len = 0
    parts.forEach((part, i) => { at[i] = len; len += part.length })
    at[parts.length] = len
    return { text: parts.join(""), at }
  }
  const placeNumber = new Map<string, number>()
  const placeOf = Int32Array.from(keyed, k => {
    if (!k.place) return -1
    let i = placeNumber.get(k.place)
    if (i === undefined) placeNumber.set(k.place, (i = placeNumber.size))
    return i
  })
  const names = joined(keyed.map(k => k.names)), places = joined([...placeNumber.keys()].map(p => "|" + p))
  return {
    items: keyed.map(k => k.f), names: names.text, nameAt: names.at, places: places.text, placeAt: places.at, placeOf,
    from: Int32Array.from(keyed, k => k.at), ...(tier ? { tier: Int8Array.from(keyed, k => tier(k.f)) } : {}),
  }
}

/** Each flag's best group in the last search (-1: no match), and which places
 *  matched; reused, not reallocated per key press. */
let best = new Int8Array(0)
let placeHit = new Uint8Array(0)

/**
 * The flags matching `q` (already folded with foldName), best first: names
 * that start with it, then names with a word that starts with it, then names
 * that have it anywhere, then flags whose place has it; each group A–Z. An
 * index with tiers ranks by tier first, then so. At most `max`; `total`
 * counts them all. `accept`, given, keeps only the flags it accepts (by their
 * place in the list given to megaIndex): the Mega Codex's filters.
 */
export function megaSearch<F>(index: MegaIndex<F>, q: string, max = MAX_RESULTS, accept?: (at: number) => boolean): { hits: F[]; total: number } {
  if (q.length < MIN_QUERY) return { hits: [], total: 0 }
  const { items, names, nameAt, places, placeAt, placeOf } = index
  const n = items.length, m = placeAt.length - 1
  if (best.length < n) best = new Int8Array(n)
  if (placeHit.length < m) placeHit = new Uint8Array(m)
  best.fill(-1, 0, n)
  placeHit.fill(0, 0, m)
  // The matches come in string order, which is the flags' order: walk `k` along with them.
  // A name never holds "|", so a match never runs from one flag into the next.
  for (let pos = names.indexOf(q), k = 0; pos >= 0; pos = names.indexOf(q, pos + 1)) {
    while (nameAt[k + 1] <= pos) k++
    const before = names.charCodeAt(pos - 1)
    const g = before === 124 /* | */ ? 0 : before === 32 ? 1 : 2
    if (best[k] < 0 || g < best[k]) best[k] = g
  }
  for (let pos = places.indexOf(q), k = 0; pos >= 0; pos = places.indexOf(q, pos + 1)) {
    while (placeAt[k + 1] <= pos) k++
    placeHit[k] = 1
  }
  const { tier, from } = index
  const groups: F[][] = Array.from({ length: tier ? 4 * 16 : 4 }, () => [])
  let total = 0
  for (let i = 0; i < n; i++) {
    let g = best[i]
    if (g < 0) {
      if (placeOf[i] < 0 || !placeHit[placeOf[i]]) continue
      g = 3
    }
    if (accept && !accept(from[i])) continue
    if (tier) g += 4 * tier[i]
    total++
    if (groups[g].length < max) groups[g].push(items[i])
  }
  return { hits: groups.flat().slice(0, max), total }
}

/** The Mega Codex's A–Z bar (test site only, src/features.ts): "#" for a
 *  digit or another alphabet, then A–Z, in every language. */
export const MEGA_LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]
/** The letter a name files under in the bar: its first letter without its
 *  accent (É → E, Ł → L, Ø → O), leading quotes and dashes skipped; else "#". */
export function letterOf(title: string): string {
  const c = foldName(titleSortKey(title).slice(0, 2)).charAt(0).toUpperCase()
  return c >= "A" && c <= "Z" ? c : "#"
}

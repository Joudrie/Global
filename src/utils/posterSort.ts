// Poster Maker's sorts (components/PosterMakerScreen.tsx): the order the
// flags take on the poster and in the editor's list, and the groups the
// layout (utils/posterLayout.ts) can head: by type (the default), A–Z, by
// date, by color, by continent, by how many colors. Pure and stable (ties
// fall back to the name, then the key), so the preview, the export and the
// tests agree. Also here: the kinds the picker can leave out (kindGroupOf),
// the dates "Hide dates" takes off a name (stripDates) and "Remove
// duplicates" (dedupeFlags).
//
// "By type" is the order Sean asked for, so a pick rarely needs moving by
// hand: the national flag(s), then former national flags by date, then
// states and provinces, cities, counties and towns, then everything else
// (peoples, Pride, proposals…), A–Z inside each.
//
// "By color" follows Nicholas Rougeux's "Colors of World Flags": each flag
// under its main color, in spectrum order (red, orange, yellow, green, blue,
// purple, pink), then black, gray and white; inside a color, by its second
// color, then the rest. A flag's colors come from the data first: the
// countries' measured palettes (data/flagPalettes.ts, with each color's
// share), else the Flag Identifier's hand-checked main colors
// (data/megaDesign.ts via megaTags → designOf). A flag in neither is
// measured from its picture once it has loaded (utils/posterRender.ts →
// measureColors), and goes last until then.
import { msg, t, num } from "../i18n"
import type { MegaFlag } from "../data/megaCodex"
import { CONTINENTS, ERAS, continentOf, designOf } from "../data/megaTags"
import { FLAG_PALETTES } from "../data/flagPalettes"

export type SortId = "type" | "picked" | "az" | "date" | "color" | "continent" | "colors"
export const SORTS: { id: SortId; label: string }[] = [
  { id: "type", label: msg("By type") },
  { id: "az", label: msg("A–Z") },
  { id: "date", label: msg("By date") },
  { id: "color", label: msg("By color") },
  { id: "continent", label: msg("By continent") },
  { id: "colors", label: msg("By number of colors") },
  { id: "picked", label: msg("Your order") },
]

// ── Kinds: the "By type" groups, and the picker's switches ─────────────────

/** The kinds a poster's flags are grouped into, in "By type" order. */
export const KIND_GROUPS = ["national", "historical", "subdivision", "city", "town", "other"] as const
export type KindGroup = typeof KIND_GROUPS[number]
export const KIND_GROUP_LABELS: Record<KindGroup, string> = {
  national: msg("National"), historical: msg("Historical"), subdivision: msg("Subdivisions"),
  city: msg("Cities"), town: msg("Towns & counties"), other: msg("Other"),
}
/** A flag's kind group (data/megaKinds.ts → MegaKind). */
export function kindGroupOf(f: Pick<MegaFlag, "kind">): KindGroup {
  switch (f.kind) {
    case "country": return "national"
    case "historical": return "historical"
    case "subdivision": return "subdivision"
    case "city": return "city"
    case "town": return "town"
    default: return "other"
  }
}
const KIND_RANK = new Map<string, number>(KIND_GROUPS.map((k, i) => [k, i]))
/** "By type"'s key: the kind; among national flags the country's own row
 *  first; former national flags oldest first (undated last). Ties: A–Z. */
export function typeKey(f: Pick<MegaFlag, "kind" | "key" | "years">): number[] {
  const k = kindGroupOf(f)
  return [KIND_RANK.get(k)!, k === "national" ? ((f.key ?? "").startsWith("country:") ? 0 : 1) : k === "historical" ? (f.years?.[0] ?? 99999) : 0]
}
/** Compares two flags by type, then by `order` (A–Z by the name shown). */
export const byType = (order: (a: MegaFlag, b: MegaFlag) => number) => (a: MegaFlag, b: MegaFlag) => {
  const x = typeKey(a), y = typeKey(b)
  return x[0] - y[0] || x[1] - y[1] || order(a, b)
}

// ── Names: dates off ───────────────────────────────────────────────────────

/** A name without its dates in brackets: "Canadian Red Ensign (1868–1921)" →
 *  "Canadian Red Ensign", "Republic of Canada (1837)", "(c. 1500s–1707)",
 *  "(1965–present)", "(since 1990)", and a year closing other words in
 *  brackets ("(proposed flag of Canada, 1964)"). Other brackets stay ("Quebec (Fleurdelisé)"). */
export const DATES_IN_NAME = /\s*[([]\s*(?:(?:c\.|ca\.|circa|since|from|until)\s*)?\d{1,4}s?(?:\s*(?:BC|AD|CE|BCE))?(?:\s*(?:[–—-]|to)\s*(?:(?:c\.|ca\.)\s*)?(?:\d{1,4}s?(?:\s*(?:BC|AD|CE|BCE))?|present|today|now))?(?:\s*[,;/]\s*\d{1,4}s?(?:\s*[–—-]\s*\d{1,4}s?)?)*\s*[)\]]/gi
/** A year closing other words in brackets: "(proposed flag of Canada, 1964)". */
const DATE_AT_END = /,\s*(?:c\.\s*)?\d{3,4}s?(?:\s*[–—-]\s*(?:\d{2,4}s?|present|today))?\s*\)/gi
export function stripDates(name: string): string {
  const out = name.replace(DATES_IN_NAME, "").replace(DATE_AT_END, ")").replace(/\s{2,}/g, " ").trim()
  return out || name
}

// ── Duplicates ─────────────────────────────────────────────────────────────

/** A picture's identity: a Commons file by its name (any of its addresses),
 *  else the address without the site and its base (/Global/). */
export function imageId(url: string): string {
  const file = /\/Special:FilePath\/([^?#]+)/.exec(url)?.[1]
    ?? /upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(url)?.[1]
  if (file) {
    let f = file
    if (f.includes("%")) { try { f = decodeURIComponent(f) } catch { /* a bare % */ } }
    return `commons:${f.replace(/ /g, "_").normalize("NFC").toLowerCase()}`
  }
  const path = url.replace(/^[a-z]+:\/\/[^/]+/i, "").replace(/[?#].*$/, "")
  const at = path.search(/\/(?:cf|flags)\//)
  return at > 0 ? path.slice(at) : path
}
/** The flags with a picture an earlier one already has left out (the first
 *  kept): Quebec the province and Quebec the separatist flag, Canada and
 *  "The Maple Leaf Flag". `urls(x)`: every address a flag is drawn from (its
 *  own, and the print copy). */
export function dedupeFlags<T>(items: readonly T[], urls: (x: T) => string[]): { kept: T[]; removed: T[] } {
  const seen = new Set<string>()
  const kept: T[] = [], removed: T[] = []
  for (const x of items) {
    const ids = urls(x).filter(Boolean).map(imageId)
    if (ids.some(id => seen.has(id))) { removed.push(x); continue }
    ids.forEach(id => seen.add(id))
    kept.push(x)
  }
  return { kept, removed }
}

/** The color families, in spectrum order: the colors, then black, gray, white. */
export const FAMILIES = ["red", "maroon", "brown", "orange", "yellow", "green", "lightblue", "blue", "purple", "pink", "black", "grey", "white"] as const
export type Family = typeof FAMILIES[number]
const RANK = new Map<string, number>(FAMILIES.map((f, i) => [f, i]))
const NEUTRAL = new Set<Family>(["black", "grey", "white"])
export const FAMILY_LABELS: Record<Family, string> = {
  red: msg("Red"), maroon: msg("Maroon"), brown: msg("Brown"), orange: msg("Orange"), yellow: msg("Yellow"), green: msg("Green"),
  lightblue: msg("Light blue"), blue: msg("Blue"), purple: msg("Purple"), pink: msg("Pink"), black: msg("Black"), grey: msg("Gray"), white: msg("White"),
}

/** A color's family, from its red, green and blue (0–255). */
export function familyOf(r: number, g: number, b: number): Family {
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  if (l < 0.16 || (l < 0.24 && s < 0.35)) return "black"
  if (s < 0.16 || d < 0.08) return l > 0.82 ? "white" : l < 0.3 ? "black" : "grey"
  let h = 0
  const R = r / 255, G = g / 255, B = b / 255
  if (max === R) h = ((G - B) / d + 6) % 6
  else if (max === G) h = (B - R) / d + 2
  else h = (R - G) / d + 4
  h *= 60
  if (h < 12 || h >= 340) return l < 0.33 ? "maroon" : l > 0.72 ? "pink" : "red"
  if (h < 42) return l < 0.38 || (s < 0.45 && l < 0.6) ? "brown" : l > 0.8 ? "pink" : "orange"
  if (h < 68) return l < 0.3 ? "brown" : "yellow"
  if (h < 165) return "green"
  if (h < 200) return l > 0.4 ? "lightblue" : "blue"
  if (h < 250) return l > 0.58 ? "lightblue" : "blue"
  if (h < 290) return "purple"
  return l > 0.55 ? "pink" : "purple"
}
export const familyOfHex = (hex: string): Family => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16)
  return familyOf((n >> 16) & 255, (n >> 8) & 255, n & 255)
}

/** A flag's colors: its families, the largest first where their shares are
 *  known (else in the data's order), and how many main colors it has. */
export interface FlagColors { families: Family[]; weights?: number[]; count: number }

/** Families from shares ([family, share]): merged, the largest first. */
export function fromShares(shares: [Family, number][], minShare = 0): FlagColors | null {
  const sum = new Map<Family, number>()
  for (const [f, w] of shares) sum.set(f, (sum.get(f) ?? 0) + w)
  const total = [...sum.values()].reduce((a, b) => a + b, 0) || 1
  const list = [...sum].filter(([, w]) => w / total >= minShare).sort((a, b) => b[1] - a[1] || RANK.get(a[0])! - RANK.get(b[0])!)
  if (!list.length) return null
  return { families: list.map(([f]) => f), weights: list.map(([, w]) => w / total), count: list.filter(([, w]) => w / total >= 0.04).length }
}

/** A flag's colors from the data: a country's palette (with shares), the
 *  Flag Identifier's main colors otherwise; null when neither has it. */
export function dataColors(f: MegaFlag): FlagColors | null {
  const design = designOf(f).filter(x => x.startsWith("color:")).map(x => x.slice(6) as Family).filter(x => RANK.has(x))
  const key = f.key ?? ""
  const pal = key.startsWith("country:") && !key.includes("#") ? FLAG_PALETTES[key.slice(8)] : undefined
  if (pal?.length) {
    const c = fromShares(pal.map(([hex, pct]) => [familyOfHex(hex), pct]), 0.02)
    if (c) return design.length ? { ...c, count: design.length } : c
  }
  if (!design.length) return null
  return { families: design, count: design.length }
}

/** The family a flag is filed under: its largest color, but a color over
 *  white, gray or black when they're about as large or it takes an eighth of
 *  the flag (France: a color, not white; Japan: red);
 *  without shares, its first color that isn't white, gray or black. */
export function mainFamily(c: FlagColors): Family {
  if (!c.weights) return c.families.find(f => !NEUTRAL.has(f)) ?? c.families[0]
  const top = c.families[0]
  if (!NEUTRAL.has(top)) return top
  const i = c.families.findIndex(f => !NEUTRAL.has(f))
  // A color a spectrum shows (Japan's red disc) beats the white around it; a small badge doesn't.
  return i > 0 && (c.weights[i] >= c.weights[0] - 0.06 || c.weights[i] >= 0.12) ? c.families[i] : top
}

/** The color sort's key: the main family, then the others (largest first), each by spectrum rank. */
function colorKey(c: FlagColors | null): number[] {
  if (!c) return [FAMILIES.length]
  const main = mainFamily(c)
  return [RANK.get(main)!, ...c.families.filter(f => f !== main).map(f => RANK.get(f)!)]
}
const compareKeys = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? -1, y = b[i] ?? -1
    if (x !== y) return x - y
  }
  return 0
}

export interface SortGroup { id: string; count: number }
export interface Sorted<T> { items: T[]; groups: SortGroup[] | null }

/** The first letter a name is filed under (accents folded: Ö → O). */
const initial = (name: string) => {
  const ch = name.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().charAt(0).toUpperCase()
  return /\p{L}/u.test(ch) ? ch : "#"
}

/**
 * The flags in a sort's order, and its groups (consecutive runs, each with
 * the number of flags), or null for "As picked". `name(x)` is the name shown;
 * `compare` orders two names (the language's collation); `colors(x)` a
 * flag's colors (dataColors, or measured from its picture).
 */
export function sortFlags<T>(items: readonly T[], sort: SortId, o: {
  flag: (x: T) => MegaFlag; name: (x: T) => string; compare: (a: string, b: string) => number; colors: (x: T) => FlagColors | null
}): Sorted<T> {
  if (sort === "picked") return { items: [...items], groups: null }
  const rows = items.map((x, i) => {
    const f = o.flag(x)
    const c = sort === "color" || sort === "colors" ? o.colors(x) : null
    let group = "", key: number[] = []
    if (sort === "type") {
      group = kindGroupOf(f)
      key = typeKey(f)
    } else if (sort === "date") {
      const y = f.years
      key = y ? [0, y[0], y[1]] : [1]
      group = y ? eraOf(y[0]) : "undated"
    } else if (sort === "az") group = initial(o.name(x))
    else if (sort === "continent") {
      const ct = continentOf(f)
      const at = ct ? CONTINENTS.findIndex(k => k.id === ct) : -1
      group = ct ?? "other"; key = [at < 0 ? CONTINENTS.length : at]
    } else if (sort === "color") {
      key = colorKey(c)
      group = c ? mainFamily(c) : "other"
    } else {
      const n = c ? c.count : 99
      key = [n, ...colorKey(c)]
      group = c ? `n${n}` : "other"
    }
    return { x, i, name: o.name(x), fkey: f.key ?? "", group, key }
  })
  rows.sort((a, b) => compareKeys(a.key, b.key) || o.compare(a.name, b.name) || (a.fkey < b.fkey ? -1 : a.fkey > b.fkey ? 1 : a.i - b.i))
  const groups: SortGroup[] = []
  for (const r of rows) {
    const last = groups[groups.length - 1]
    if (last && last.id === r.group) last.count++
    else groups.push({ id: r.group, count: 1 })
  }
  return { items: rows.map(r => r.x), groups }
}

/** The era a year falls in (data/megaTags.ts → ERAS). */
const eraOf = (year: number) => ERAS.find(e => year >= e.from && year <= e.to)?.id ?? "undated"

/** The smart order ("By type") of any list of flags, A–Z by `name` inside each kind. */
export function smartOrder<T>(items: readonly T[], flag: (x: T) => MegaFlag, name: (x: T) => string, compare: (a: string, b: string) => number): T[] {
  return sortFlags(items, "type", { flag, name, compare, colors: () => null }).items
}

/** A group's heading, in the language in use. */
export function groupLabel(id: string): string {
  if (id === "other") return t("Other")
  if (id === "undated") return t("Undated")
  if (id in KIND_GROUP_LABELS) return t(KIND_GROUP_LABELS[id as KindGroup])
  const era = ERAS.find(e => e.id === id)
  if (era) return t(era.label)
  const ct = CONTINENTS.find(c => c.id === id)
  if (ct) return t(ct.label)
  if (RANK.has(id)) return t(FAMILY_LABELS[id as Family])
  if (/^n\d+$/.test(id)) { const n = Number(id.slice(1)); return t(["{count} color", "{count} colors"], { n, count: num(n) }) }
  return id
}

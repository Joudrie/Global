// Poster Maker's sorts (components/PosterMakerScreen.tsx): the order the
// flags take on the poster and in the editor's list, and the groups the
// layout (utils/posterLayout.ts) can head: by continent, by color, by how
// many colors, A–Z. Pure and stable (ties fall back to the name, then the
// key), so the preview, the export and the tests agree.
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
import { CONTINENTS, continentOf, designOf } from "../data/megaTags"
import { FLAG_PALETTES } from "../data/flagPalettes"

export type SortId = "picked" | "az" | "color" | "continent" | "colors"
export const SORTS: { id: SortId; label: string }[] = [
  { id: "picked", label: msg("As picked") },
  { id: "az", label: msg("A–Z") },
  { id: "color", label: msg("By color") },
  { id: "continent", label: msg("By continent") },
  { id: "colors", label: msg("By number of colors") },
]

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
 *  white, gray or black when they're about as large (France: blue, not white);
 *  without shares, its first color that isn't white, gray or black. */
export function mainFamily(c: FlagColors): Family {
  if (!c.weights) return c.families.find(f => !NEUTRAL.has(f)) ?? c.families[0]
  const top = c.families[0]
  if (!NEUTRAL.has(top)) return top
  const i = c.families.findIndex(f => !NEUTRAL.has(f))
  return i > 0 && c.weights[i] >= c.weights[0] - 0.06 ? c.families[i] : top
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
    if (sort === "az") group = initial(o.name(x))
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

/** A group's heading, in the language in use. */
export function groupLabel(id: string): string {
  if (id === "other") return t("Other")
  const ct = CONTINENTS.find(c => c.id === id)
  if (ct) return t(ct.label)
  if (RANK.has(id)) return t(FAMILY_LABELS[id as Family])
  if (/^n\d+$/.test(id)) { const n = Number(id.slice(1)); return t(["{count} color", "{count} colors"], { n, count: num(n) }) }
  return id
}

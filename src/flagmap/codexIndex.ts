// Flag Map's places, as the Codex's "Counties & Towns" section lists them
// (test site only: src/features.ts → LOCAL_FLAGS_TEST; components/CodexTowns.tsx).
// The tree is Flag Map's own: a level is one of its files under
// public/flagmap/geo/, and an area's `k` is the file of the level below it,
// exactly as the map goes down. Only the areas' properties are read, never
// their shapes. Nothing here is bundled: each level is fetched when its row
// opens, from where Flag Map reads it (dataUrl.ts: a region's own site);
// public/flagmap/codex/ (scripts/flagmap/codex.mjs), on the app's own site, has
// the counts and, for the Codex's search, every place's name.
import type { AreaProps } from "./types"
import { areaName } from "./names"
import { lang, t } from "../i18n"
import type { MegaFlag } from "../data/megaCodex"
import { normName } from "../utils/pickOnEnter"
import { levelUrl, flagUrl } from "./dataUrl"
import { PRESENT } from "../data/megaKinds"
import { TOWN_ROOTS } from "../data/megaPlaces"

const COMMONS_PAGE = "https://commons.wikimedia.org/wiki/"
const url = (file: string) => `${import.meta.env.BASE_URL}flagmap/${file}`

export interface Place {
  id: string
  /** The name shown, in the player's language (as Flag Map shows it). */
  name: string
  /** The name in the data (official), also matched by search. */
  official: string
  /** The level below (its key: "c/25"), or null at the last level. */
  kids: string | null
  /** The flag, relative to the site's base, or null: none on record. */
  flag: string | null
  /** The flag's address: on its level's site (dataUrl.ts → flagUrl), or null. */
  src: string | null
  aspect: number
  /** Commons page, licence, author. */
  credit: string[] | null
}

const placeOf = (p: AreaProps, key: string): Place => ({
  id: p.id, name: areaName(p.id, p.n, p.en), official: p.n, kids: p.k ?? null, flag: p.f ?? null, src: p.f ? flagUrl(p.f, key) : null, aspect: p.fa ?? 1.5,
  credit: p.fc ? [COMMONS_PAGE + p.fc[0], ...p.fc.slice(1)] : null,
})

/** A once-fetched JSON file; a failure (a connection blip) is forgotten, so asking again retries. */
function once<V>(cache: Map<string, Promise<V>>, key: string, load: () => Promise<V>): Promise<V> {
  let p = cache.get(key)
  if (!p) {
    p = load()
    p.catch(() => cache.delete(key))
    cache.set(key, p)
  }
  return p
}
const getJson = <V>(address: string): Promise<V> =>
  fetch(address).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<V> })

interface Topo { objects: { areas: { geometries: { properties: AreaProps }[] } } }
const levels = new Map<string, Promise<Place[]>>()
/** One level of Flag Map's data, in its file's order (a US county's unincorporated rest, `r`, is no place: left out). */
export function loadLevel(key: string): Promise<Place[]> {
  return once(levels, key, () => getJson<Topo>(levelUrl(key)).then(t => t.objects.areas.geometries.filter(g => !g.properties.r).map(g => placeOf(g.properties, key))))
}

/** Every list in the Codex: places with a flag first, A–Z by the name shown; then those without, A–Z. */
export function byFlagThenName<P>(list: P[], of: (p: P) => { name: string; flag: string | null }): P[] {
  const coll = new Intl.Collator(lang(), { sensitivity: "base", numeric: true })
  return [...list].sort((x, y) => {
    const a = of(x), b = of(y)
    return (a.flag ? 0 : 1) - (b.flag ? 0 : 1) || coll.compare(a.name, b.name)
  })
}

export interface TownIndex {
  /** Countries whose data goes deeper than the first level: id ("us"), English name, first level's key ("a1/us");
   *  `t`: the first level is its towns (Puerto Rico's municipios: a country the map drew as one area,
   *  given its first level by scripts/flagmap/country.mjs), searched and counted as the others' deeper levels;
   *  `r` and `f`: a territory's Codex continent and its flag on the map, where data/flags.ts hasn't it. */
  countries: { id: string; n: string; k: string; t?: 1; r?: string; f?: string }[]
  /** Per level key: the places in it and below it, and how many have a flag. */
  counts: Record<string, [number, number]>
}
const indexes = new Map<string, Promise<TownIndex>>()
export const loadIndex = () => once(indexes, "index", () => getJson<TownIndex>(url("codex/index.json")))

// ── Search ──

/** A search hit: a place below a country's first level. */
export interface Hit {
  /** Its level's key, and the place as a row there shows it (`credit` and `aspect` come when the level loads). */
  key: string
  place: Place
  /** Area ids from the country down to its parent (Flag Map's path, for ?at=). */
  path: string[]
  /** Its parents' names, nearest first. */
  trail: string[]
}
type Row = [id: string, name: string, flag: string, en?: string]
type LevelRow = [key: string, parent: number, parentId: string, rows: Row[]]

/** search.json read: each level's places, where each level sits, and which levels are below the first. */
export interface TownTree {
  rows: LevelRow[]
  places: Place[][]
  /** The levels below the countries' first levels (indexes into rows). */
  deep: number[]
  /** A level's path (ids from the country down to the place it's in) and its parents' names, nearest first. */
  above: (li: number) => { path: string[]; trail: string[] }
}

/** The tree from search.json and index.json, as the Codex's search and the Mega Codex read it. */
export function townTree(rows: LevelRow[], index: TownIndex): TownTree {
  const country = new Map(index.countries.map(c => [c.id, areaName(c.id, c.n)]))
  // Each level's places, and which level is under which place.
  const kidsOf = new Map<string, string>()
  for (const [key, parent, parentId] of rows) if (parent >= 0) kidsOf.set(`${parent}:${parentId}`, key)
  const places = rows.map(([key, , , list], li) => list.map(([id, n, f, en]): Place => {
    const flag = f ? (f.includes("/") ? f : `flagmap/f/${f}`) : null
    return { id, name: areaName(id, n, en), official: n, kids: kidsOf.get(`${li}:${id}`) ?? null, flag, src: flag && flagUrl(flag, key), aspect: 1.5, credit: null }
  }))
  const byId = places.map(list => new Map(list.map(p => [p.id, p])))
  const up = new Map<number, { path: string[]; trail: string[] }>()
  const above = (li: number): { path: string[]; trail: string[] } => {
    let u = up.get(li)
    if (!u) {
      const [, parent, parentId] = rows[li]
      if (parent < 0) u = { path: [parentId], trail: [country.get(parentId) ?? parentId] }
      else {
        const p = above(parent)
        u = { path: [...p.path, parentId], trail: [byId[parent].get(parentId)?.name ?? parentId, ...p.trail] }
      }
      up.set(li, u)
    }
    return u
  }
  // Only the levels below the first: the first levels are the countries' own entries
  // (states, provinces), but for a country whose first level is its towns (`t`).
  const towns = new Set(index.countries.filter(c => c.t).map(c => c.id))
  const deep = rows.map((_, li) => li).filter(li => rows[li][1] >= 0 || towns.has(rows[li][2]))
  return { rows, places, deep, above }
}
const trees = new Map<string, Promise<TownTree>>()
const loadTree = () => once(trees, "tree", async () => {
  const [{ levels: rows }, index] = await Promise.all([getJson<{ levels: LevelRow[] }>(url("codex/search.json")), loadIndex()])
  return townTree(rows, index)
})

/** Matches a typed query (already normName()d) against every place below the
 *  first levels: the name shown or the official one. Places with a flag
 *  first, then A–Z; at most `max`. */
export type TownSearch = (q: string, max?: number) => { hits: Hit[]; total: number }

const searches = new Map<string, Promise<TownSearch>>()
export function loadSearch(): Promise<TownSearch> {
  return once(searches, "search", async () => {
    const { rows, places, deep, above } = await loadTree()
    const norm = new Map<number, [string, string][]>(deep.map(li => [li, places[li].map(p => [normName(p.name), normName(p.official)])]))
    return (q, max = 60) => {
      if (!q) return { hits: [], total: 0 }
      const found: Hit[] = []
      for (const li of deep) {
        const names = norm.get(li)!
        for (let i = 0; i < names.length; i++) {
          if (!names[i][0].includes(q) && !names[i][1].includes(q)) continue
          const { path, trail } = above(li)
          found.push({ key: rows[li][0], place: places[li][i], path, trail })
        }
      }
      return { hits: byFlagThenName(found, h => h.place).slice(0, max), total: found.length }
    }
  })
}

// ── The Mega Codex (test site only) ──

/** The Mega Codex's flags with this section's added: every place below the
 *  countries' first levels that has a flag (the first levels' flags, the
 *  states and provinces, are in it already). A flag already in it by its file
 *  isn't added twice; a title already taken gets its parent's name
 *  ("Cambridge (Middlesex County)"), then its whole trail. */
export function withTownFlags(all: MegaFlag[], tree: TownTree, base: string): MegaFlag[] {
  // The app's own files are root paths ("/flags/…"), on the test site under its base ("/Global/flags/…").
  const urls = new Set(all.map(f => (f.url.startsWith(base) ? f.url.slice(base.length) : f.url.replace(/^\//, ""))))
  const titles = new Set(all.map(f => f.title.toLowerCase()))
  const out = [...all]
  for (const li of tree.deep) {
    const { trail, path } = tree.above(li)
    // The country it's in, for the Mega Codex's filters (data/megaTags.ts).
    const root = TOWN_ROOTS[path[0]]
    const place = { cc: [root?.cc ?? path[0].toUpperCase()], ...(root?.at ? { at: root.at } : {}) }
    for (const p of tree.places[li]) {
      if (!p.flag || urls.has(p.flag)) continue
      const title = [p.name, `${p.name} (${trail[0]})`, `${p.name} (${trail.join(", ")})`].find(x => !titles.has(x.toLowerCase()))
      if (!title) continue
      urls.add(p.flag)
      titles.add(title.toLowerCase())
      out.push({ title, url: flagUrl(p.flag, tree.rows[li][0], base), fact: t("A local flag from {place}.", { place: trail.join(", ") }), where: trail.join(", "),
        key: `town:${tree.rows[li][0]}:${p.id}`, kind: "town", ...place, years: [PRESENT, PRESENT] })
    }
  }
  return out
}
/** The Mega Codex's flags with this section's (withTownFlags), once the names file has loaded. */
export const loadMegaWithTowns = (all: MegaFlag[]) => loadTree().then(tree => withTownFlags(all, tree, import.meta.env.BASE_URL))

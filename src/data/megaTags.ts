// The Mega Codex's filters (test site only: src/features.ts →
// MEGA_FILTERS_TEST; the panel is components/MegaFilters.tsx). Every flag on
// the wall gets tags in groups (Continent, Region, Country, Type, Era, Theme,
// Design), worked out from what data/megaCodex.ts records of its source
// (MegaFlag's kind, cc, at, years, key). Loaded when Filters is first
// tapped, with the Design tags (data/megaDesign.ts), never with the wall.
//
// Each tag is a bitset over the wall's flags, so a choice is a few ORs and
// ANDs over about 1,200 words for 37,000 flags: within a group, choices are
// OR; across groups, AND. Continent and Region are one choice (a flag in any
// chosen continent or any chosen region). Design's Layout, Symbols and
// Colors are each OR within, AND between them (a Nordic cross that is red).
//
// Adding a group: write a TagGroupSpec, a list of options and the option ids
// a flag has (or, worked out over the whole list, forList: the Theme group,
// from data/megaThemes.ts), and add it to TAG_GROUPS, or pass it to
// addTagGroup() before the panel opens. A flag is best named by its source key (MegaFlag.key, and
// .alias for flags of the same title folded into it): see data/megaCodex.ts.
import type { MegaFlag } from "./megaCodex"
import { PRESENT, rankOf, RANKS } from "./megaKinds"
import type { MegaKind } from "./megaKinds"
import { MEGA_DESIGN, MEGA_DESIGN_WORDS } from "./megaDesign"
import { FLAGS } from "./flags"
import { LAYOUTS, COLOURS, DETAILS } from "../utils/flagIdentify"
import { megaSearch } from "../utils/megaSearch"
import type { MegaIndex } from "../utils/megaSearch"
import { msg } from "../i18n"
import { MEGA_THEMES, themesByFlag } from "./megaThemes"

// ── Places ─────────────────────────────────────────────────────────────────

export const CONTINENTS = [
  { id: "europe", label: msg("Europe") },
  { id: "asia", label: msg("Asia") },
  { id: "middle-east", label: msg("Middle East") },
  { id: "africa", label: msg("Africa") },
  { id: "north-america", label: msg("North America") },
  { id: "south-america", label: msg("South America") },
  { id: "oceania", label: msg("Oceania") },
  { id: "antarctica", label: msg("Antarctica") },
] as const
export type ContinentId = typeof CONTINENTS[number]["id"]

/** The regions, each under the continent its chips are listed under. */
export const REGIONS: { id: string; label: string; continent: ContinentId }[] = [
  { id: "western-europe", label: msg("Western Europe"), continent: "europe" },
  { id: "northern-europe", label: msg("Northern Europe"), continent: "europe" },
  { id: "british-isles", label: msg("British Isles"), continent: "europe" },
  { id: "baltics", label: msg("Baltics"), continent: "europe" },
  { id: "central-europe", label: msg("Central Europe"), continent: "europe" },
  { id: "eastern-europe", label: msg("Eastern Europe"), continent: "europe" },
  { id: "balkans", label: msg("Balkans"), continent: "europe" },
  { id: "southern-europe", label: msg("Southern Europe"), continent: "europe" },
  { id: "caucasus", label: msg("Caucasus"), continent: "asia" },
  { id: "central-asia", label: msg("Central Asia"), continent: "asia" },
  { id: "south-asia", label: msg("South Asia"), continent: "asia" },
  { id: "southeast-asia", label: msg("Southeast Asia"), continent: "asia" },
  { id: "east-asia", label: msg("East Asia"), continent: "asia" },
  { id: "siberia", label: msg("Siberia & Russian Far East"), continent: "asia" },
  { id: "levant", label: msg("Levant"), continent: "middle-east" },
  { id: "arabian-peninsula", label: msg("Arabian Peninsula"), continent: "middle-east" },
  { id: "anatolia-iran", label: msg("Anatolia & Iran"), continent: "middle-east" },
  { id: "north-africa", label: msg("North Africa"), continent: "africa" },
  { id: "sahel", label: msg("Sahel"), continent: "africa" },
  { id: "west-africa", label: msg("West Africa"), continent: "africa" },
  { id: "central-africa", label: msg("Central Africa"), continent: "africa" },
  { id: "east-africa", label: msg("East Africa"), continent: "africa" },
  { id: "horn-of-africa", label: msg("Horn of Africa"), continent: "africa" },
  { id: "southern-africa", label: msg("Southern Africa"), continent: "africa" },
  { id: "us-canada", label: msg("United States & Canada"), continent: "north-america" },
  { id: "central-america", label: msg("Central America"), continent: "north-america" },
  { id: "caribbean", label: msg("Caribbean"), continent: "north-america" },
  { id: "andes", label: msg("Andes"), continent: "south-america" },
  { id: "southern-cone", label: msg("Southern Cone"), continent: "south-america" },
  { id: "amazonia", label: msg("Amazonia & the Guianas"), continent: "south-america" },
  { id: "australia-nz", label: msg("Australia & New Zealand"), continent: "oceania" },
  { id: "melanesia", label: msg("Melanesia"), continent: "oceania" },
  { id: "micronesia", label: msg("Micronesia"), continent: "oceania" },
  { id: "polynesia", label: msg("Polynesia"), continent: "oceania" },
]

const C = { e: "europe", as: "asia", me: "middle-east", af: "africa", na: "north-america", sa: "south-america", oc: "oceania", an: "antarctica" } as const
/**
 * Every country of data/flags.ts and Antarctica → its continents, then its
 * regions. Hand-checked; the judgment calls: the Middle East's countries are
 * in Asia too, Egypt in Africa and the Middle East, Turkey in Europe, Asia
 * and the Middle East, Russia in Europe and Asia (Eastern Europe and
 * Siberia), the Caucasus in Europe and Asia; Mexico is in Central America (as
 * the UN has it), Afghanistan in Central and South Asia, Iraq in the Levant;
 * Turkey and Iran, in no region on the list, have one of their own
 * ("Anatolia & Iran"), and so have the United States and Canada; Cyprus is in
 * Europe only. Antarctica has no region.
 */
export const COUNTRY_PLACES: Record<string, string> = {
  // Europe
  AL: "e/balkans", AD: "e/southern-europe", AT: "e/central-europe", BY: "e/eastern-europe", BE: "e/western-europe",
  BA: "e/balkans", BG: "e/balkans eastern-europe", HR: "e/balkans central-europe", CY: "e/southern-europe",
  CZ: "e/central-europe", DK: "e/northern-europe", EE: "e/baltics", FI: "e/northern-europe", FR: "e/western-europe",
  DE: "e/central-europe western-europe", GR: "e/balkans southern-europe", HU: "e/central-europe", IS: "e/northern-europe",
  IE: "e/british-isles western-europe", IT: "e/southern-europe", XK: "e/balkans", LV: "e/baltics", LI: "e/central-europe",
  LT: "e/baltics", LU: "e/western-europe", MT: "e/southern-europe", MD: "e/eastern-europe", MC: "e/western-europe",
  ME: "e/balkans", NL: "e/western-europe", MK: "e/balkans", NO: "e/northern-europe", PL: "e/central-europe",
  PT: "e/southern-europe", RO: "e/eastern-europe balkans", RU: "e as/eastern-europe siberia", SM: "e/southern-europe",
  RS: "e/balkans", SK: "e/central-europe", SI: "e/central-europe balkans", ES: "e/southern-europe", SE: "e/northern-europe",
  CH: "e/central-europe", UA: "e/eastern-europe", GB: "e/british-isles western-europe", VA: "e/southern-europe",
  // Africa
  DZ: "af/north-africa", AO: "af/central-africa southern-africa", BJ: "af/west-africa", BW: "af/southern-africa",
  BF: "af/west-africa sahel", BI: "af/east-africa", CM: "af/central-africa", CV: "af/west-africa", CF: "af/central-africa",
  TD: "af/central-africa sahel", KM: "af/east-africa", CG: "af/central-africa", CD: "af/central-africa", CI: "af/west-africa",
  DJ: "af/horn-of-africa east-africa", EG: "af me/north-africa", GQ: "af/central-africa", ER: "af/horn-of-africa east-africa",
  SZ: "af/southern-africa", ET: "af/horn-of-africa east-africa", GA: "af/central-africa", GM: "af/west-africa",
  GH: "af/west-africa", GN: "af/west-africa", GW: "af/west-africa", KE: "af/east-africa", LS: "af/southern-africa",
  LR: "af/west-africa", LY: "af/north-africa", MG: "af/east-africa", MW: "af/east-africa southern-africa",
  ML: "af/west-africa sahel", MR: "af/west-africa sahel north-africa", MU: "af/east-africa", MA: "af/north-africa",
  MZ: "af/east-africa southern-africa", NA: "af/southern-africa", NE: "af/west-africa sahel", NG: "af/west-africa",
  RW: "af/east-africa", ST: "af/central-africa", SN: "af/west-africa sahel", SC: "af/east-africa", SL: "af/west-africa",
  SO: "af/horn-of-africa east-africa", ZA: "af/southern-africa", SS: "af/east-africa", SD: "af/north-africa sahel",
  TZ: "af/east-africa", TG: "af/west-africa", TN: "af/north-africa", UG: "af/east-africa", ZM: "af/southern-africa",
  ZW: "af/southern-africa",
  // Asia
  AF: "as/central-asia south-asia", AM: "as e/caucasus", AZ: "as e/caucasus", BD: "as/south-asia", BT: "as/south-asia",
  BN: "as/southeast-asia", KH: "as/southeast-asia", CN: "as/east-asia", GE: "as e/caucasus", IN: "as/south-asia",
  ID: "as/southeast-asia", JP: "as/east-asia", KZ: "as/central-asia", KG: "as/central-asia", LA: "as/southeast-asia",
  MY: "as/southeast-asia", MV: "as/south-asia", MN: "as/east-asia", MM: "as/southeast-asia", NP: "as/south-asia",
  KP: "as/east-asia", PK: "as/south-asia", PH: "as/southeast-asia", SG: "as/southeast-asia", LK: "as/south-asia",
  KR: "as/east-asia", TW: "as/east-asia", TJ: "as/central-asia", TH: "as/southeast-asia", TL: "as/southeast-asia",
  TM: "as/central-asia", UZ: "as/central-asia", VN: "as/southeast-asia",
  // Middle East
  BH: "me as/arabian-peninsula", IR: "me as/anatolia-iran", IQ: "me as/levant", IL: "me as/levant", JO: "me as/levant",
  KW: "me as/arabian-peninsula", LB: "me as/levant", OM: "me as/arabian-peninsula", PS: "me as/levant",
  QA: "me as/arabian-peninsula", SA: "me as/arabian-peninsula", SY: "me as/levant", TR: "me as e/anatolia-iran",
  AE: "me as/arabian-peninsula", YE: "me as/arabian-peninsula",
  // North America
  AG: "na/caribbean", BS: "na/caribbean", BB: "na/caribbean", BZ: "na/central-america", CA: "na/us-canada",
  CR: "na/central-america", CU: "na/caribbean", DM: "na/caribbean", DO: "na/caribbean", SV: "na/central-america",
  GD: "na/caribbean", GT: "na/central-america", HT: "na/caribbean", HN: "na/central-america", JM: "na/caribbean",
  MX: "na/central-america", NI: "na/central-america", PA: "na/central-america", KN: "na/caribbean", LC: "na/caribbean",
  VC: "na/caribbean", TT: "na/caribbean", US: "na/us-canada",
  // South America
  AR: "sa/southern-cone", BO: "sa/andes", BR: "sa/amazonia", CL: "sa/andes southern-cone", CO: "sa/andes",
  EC: "sa/andes", GY: "sa/amazonia", PY: "sa/southern-cone", PE: "sa/andes", SR: "sa/amazonia",
  UY: "sa/southern-cone", VE: "sa/andes",
  // Oceania
  AU: "oc/australia-nz", FJ: "oc/melanesia", KI: "oc/micronesia", MH: "oc/micronesia", FM: "oc/micronesia",
  NR: "oc/micronesia", NZ: "oc/australia-nz", PW: "oc/micronesia", PG: "oc/melanesia", WS: "oc/polynesia",
  SB: "oc/melanesia", TO: "oc/polynesia", TV: "oc/polynesia", VU: "oc/melanesia",
  // Antarctica
  AQ: "an/",
}

const REGION_CONTINENT = new Map(REGIONS.map(r => [r.id, r.continent]))
const CONTINENT_IDS = new Set<string>(CONTINENTS.map(c => c.id))
/** A country's continents and regions (from COUNTRY_PLACES). */
export function countryPlaces(code: string): { continents: string[]; regions: string[] } {
  const line = COUNTRY_PLACES[code]
  if (!line) return { continents: [], regions: [] }
  const [cs, rs] = line.split("/")
  return { continents: cs.split(" ").map(c => C[c as keyof typeof C]), regions: rs ? rs.split(" ").filter(Boolean) : [] }
}
const byCountry = new Map<string, { continents: string[]; regions: string[] }>()
const NOWHERE = { continents: [], regions: [] }
/** Where a flag is: its own place (MegaFlag.at; a region brings its
 *  continent), else its countries'. Most flags have one country: theirs is
 *  worked out once per country. */
function placesOf(f: MegaFlag): { continents: string[]; regions: string[] } {
  if (!f.at && f.cc?.length === 1) {
    let p = byCountry.get(f.cc[0])
    if (!p) byCountry.set(f.cc[0], (p = countryPlaces(f.cc[0])))
    return p
  }
  if (!f.at && !f.cc?.length) return NOWHERE
  const continents = new Set<string>(), regions = new Set<string>()
  if (f.at) {
    for (const p of f.at) {
      if (CONTINENT_IDS.has(p)) continents.add(p)
      else { regions.add(p); const c = REGION_CONTINENT.get(p); if (c) continents.add(c) }
    }
  } else {
    for (const code of f.cc ?? []) {
      const p = countryPlaces(code)
      p.continents.forEach(c => continents.add(c))
      p.regions.forEach(r => regions.add(r))
    }
  }
  return { continents: [...continents], regions: [...regions] }
}
/** A flag's main continent (its first: Russia → Europe, Egypt → Africa), or
 *  null for nowhere in particular. Poster Maker groups by it (utils/posterSort.ts). */
export const continentOf = (f: MegaFlag): ContinentId | null => (placesOf(f).continents[0] as ContinentId | undefined) ?? null

// ── Types ──────────────────────────────────────────────────────────────────

/** The Type group's options, in the order of the search's tiers (data/megaKinds.ts). */
export const TYPES: { id: MegaKind; label: string }[] = [
  { id: "country", label: msg("Country") },
  { id: "historical", label: msg("Historical state") },
  { id: "subdivision", label: msg("State, province or territory") },
  { id: "city", label: msg("City") },
  { id: "people", label: msg("Peoples & cultures") },
  { id: "pride", label: msg("Pride & LGBTQ+") },
  { id: "separatist", label: msg("Separatist & autonomous") },
  { id: "civic", label: msg("Civic & ideological") },
  { id: "org", label: msg("International organization") },
  { id: "micronation", label: msg("Micronation") },
  { id: "proposal", label: msg("Flag proposal") },
  { id: "signal", label: msg("Signal & maritime") },
  { id: "arms", label: msg("Coat of arms") },
  { id: "town", label: msg("County or town") },
  { id: "greek", label: msg("Greek life") },
]

// ── Eras ───────────────────────────────────────────────────────────────────

/** The eras, each the years it spans (inclusive). A flag gets every era its
 *  years overlap (MegaFlag.years: the flag's own years where the data has
 *  them, else its state's); "Today" is a flag still in use; a flag retired since
 *  1992 is "After the Cold War". */
export const ERAS: { id: string; label: string; from: number; to: number }[] = [
  { id: "ancient", label: msg("Ancient (before 500)"), from: -99999, to: 499 },
  { id: "medieval", label: msg("Medieval (500–1500)"), from: 500, to: 1499 },
  { id: "early-modern", label: msg("1500–1800"), from: 1500, to: 1799 },
  { id: "1800s", label: msg("1800s"), from: 1800, to: 1899 },
  { id: "ww1", label: msg("World War I era (1900–1918)"), from: 1900, to: 1918 },
  { id: "interwar", label: msg("Between the wars (1919–1938)"), from: 1919, to: 1938 },
  { id: "ww2", label: msg("World War II (1939–1945)"), from: 1939, to: 1945 },
  { id: "cold-war", label: msg("Cold War (1946–1991)"), from: 1946, to: 1991 },
  { id: "post-cold-war", label: msg("After the Cold War (1992 on)"), from: 1992, to: PRESENT - 1 },
  { id: "today", label: msg("Today (in use now)"), from: PRESENT, to: PRESENT },
]
/** The eras a flag's years overlap. */
export function erasOf(years: [number, number] | undefined): string[] {
  if (!years) return []
  const [from, to] = years
  return ERAS.filter(e => from <= e.to && to >= e.from).map(e => e.id)
}

// ── Design ─────────────────────────────────────────────────────────────────

/** A flag's design tags ("layout:nordic", "color:red", "symbol:star"), from
 *  the Flag Identifier's lines (data/megaDesign.ts), by its key or an alias. */
export function designOf(f: Pick<MegaFlag, "key" | "alias">): string[] {
  const line = (f.key && MEGA_DESIGN[f.key]) || f.alias?.map(k => MEGA_DESIGN[k]).find(Boolean)
  if (!line) return []
  const parts = ["layout", "color", "symbol"]
  return line.split("/").flatMap((letters, part) =>
    [...letters].map(ch => `${parts[part]}:${MEGA_DESIGN_WORDS[part][LETTER.indexOf(ch)]}`))
}
const LETTER = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

// ── Groups ─────────────────────────────────────────────────────────────────

export interface TagOption {
  id: string
  label: string
  /** The sub-heading it's listed under: a region's continent, Design's part. */
  sub?: string
  /** A color's own color (Design → Colors). */
  swatch?: string
}
export interface TagGroupSpec {
  id: string
  /** Its title (msg()). */
  label: string
  /** Open when the panel opens. */
  startsOpen: boolean
  options: TagOption[]
  /** Sub-headings, in order: [id, label (msg())]. */
  subs?: [string, string][]
  /** The ids of its options a flag has. */
  tagsOf: (f: MegaFlag) => string[]
  /** Or, for tags worked out over the whole list at once (Theme): a tagsOf for that list. */
  forList?: (list: MegaFlag[]) => (f: MegaFlag) => string[]
  /** Another group whose choices OR with this one's (Region with Continent). */
  orWith?: string
  /** Its sub-groups' choices AND (Design: a Nordic cross that is red). */
  andSubs?: boolean
}


/** The groups, in the panel's order. */
export const TAG_GROUPS: TagGroupSpec[] = [
  {
    id: "continent", label: msg("Continent"), startsOpen: false,
    options: CONTINENTS.map(c => ({ id: c.id, label: c.label })),
    tagsOf: f => placesOf(f).continents,
  },
  {
    id: "region", label: msg("Region"), startsOpen: false, orWith: "continent",
    options: REGIONS.map(r => ({ id: r.id, label: r.label, sub: r.continent })),
    subs: CONTINENTS.filter(c => REGIONS.some(r => r.continent === c.id)).map(c => [c.id, c.label]),
    tagsOf: f => placesOf(f).regions,
  },
  {
    id: "country", label: msg("Country"), startsOpen: false,
    options: [...FLAGS.map(f => ({ id: f.code, label: f.name })), { id: "AQ", label: msg("Antarctica") }],
    tagsOf: f => f.cc ?? [],
  },
  {
    id: "type", label: msg("Type"), startsOpen: false,
    options: TYPES,
    tagsOf: f => (f.kind ? [f.kind] : []),
  },
  {
    id: "era", label: msg("Era"), startsOpen: false,
    options: ERAS.map(e => ({ id: e.id, label: e.label })),
    tagsOf: f => erasOf(f.years),
  },
  // The history themes (data/megaThemes.ts): the Soviet Union, the British Empire, the Pan-African colors…
  {
    id: "theme", label: msg("Theme"), startsOpen: false,
    subs: [["history", msg("History")], ["colors", msg("Shared colors")], ["today", msg("Groups today")], ["peoples", msg("Peoples")]],
    options: MEGA_THEMES.map(th => ({ id: th.id, label: th.label, sub: th.kind })),
    tagsOf: () => [],
    forList: list => { const themes = themesByFlag(list); return f => themes.get(f) ?? [] },
  },
  {
    id: "design", label: msg("Design"), startsOpen: false, andSubs: true,
    subs: [["layout", msg("Layout")], ["symbol", msg("Symbols")], ["color", msg("Colors")]],
    options: [
      ...LAYOUTS.map(l => ({ id: `layout:${l.id}`, label: l.label, sub: "layout" })),
      { id: "layout:tricolor", label: msg("Tricolor"), sub: "layout" },
      ...DETAILS.map(d => ({ id: `symbol:${d.id}`, label: d.label, sub: "symbol" })),
      ...COLOURS.map(c => ({ id: `color:${c.id}`, label: c.label, sub: "color", swatch: c.swatch })),
    ],
    tagsOf: designOf,
  },
]

/** Adds a group of tags to the panel, after the group `after` (else last).
 *  Call it before the panel's first opening: the tags are built once. */
export function addTagGroup(spec: TagGroupSpec, after?: string) {
  const at = after ? TAG_GROUPS.findIndex(g => g.id === after) : -1
  TAG_GROUPS.splice(at < 0 ? TAG_GROUPS.length : at + 1, 0, spec)
}

// ── The index ──────────────────────────────────────────────────────────────

export interface BuiltGroup { spec: TagGroupSpec; options: (TagOption & { count: number })[] }
export interface MegaTags {
  list: MegaFlag[]
  /** Bitset words per tag. */
  words: number
  /** The groups, with only the options some flag has, and how many have each. */
  groups: BuiltGroup[]
  /** "group:option" → its flags, one bit each, in `list` order. */
  bits: Map<string, Uint32Array>
  /** How many flags have design tags. */
  designed: number
}

/** Every flag's tags, as one bitset per tag. About 20–60 ms for 37,000 flags. */
export function buildMegaTags(list: MegaFlag[]): MegaTags {
  const words = (list.length + 31) >>> 5
  const bits = new Map<string, Uint32Array>()
  let designed = 0
  for (const spec of TAG_GROUPS) {
    // One bitset per option, found by the option's id (no string built per flag).
    const own = new Map(spec.options.map(o => [o.id, new Uint32Array(words)]))
    const tagsOf = spec.forList ? spec.forList(list) : spec.tagsOf
    for (let i = 0; i < list.length; i++) {
      const tags = tagsOf(list[i])
      if (spec.id === "design" && tags.length) designed++
      for (const id of tags) {
        const b = own.get(id)
        if (b) b[i >>> 5] |= 1 << (i & 31)
      }
    }
    own.forEach((b, id) => bits.set(`${spec.id}:${id}`, b))
  }
  const groups = TAG_GROUPS.map(spec => ({
    spec,
    options: spec.options.map(o => ({ ...o, count: countBits(bits.get(`${spec.id}:${o.id}`)) })).filter(o => o.count > 0),
  }))
  return { list, words, groups, bits, designed }
}

/** How many bits are set. */
export function countBits(b: Uint32Array | null | undefined): number {
  if (!b) return 0
  let n = 0
  for (let i = 0; i < b.length; i++) {
    let v = b[i] - ((b[i] >>> 1) & 0x55555555)
    v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
    n += (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
  }
  return n
}
export const hasBit = (b: Uint32Array, i: number) => (b[i >>> 5] & (1 << (i & 31))) !== 0

/** What's picked: group id → option ids. */
export type Selection = Record<string, string[]>
export const picked = (sel: Selection) => Object.values(sel).reduce((n, ids) => n + ids.length, 0)

/** A region picked only through its continent (North America on: the
 *  Caribbean is in, though its own chip isn't picked). */
export function isImplied(sel: Selection, group: string, id: string): boolean {
  if (group !== "region" || (sel.region ?? []).includes(id)) return false
  const c = REGION_CONTINENT.get(id)
  return !!c && (sel.continent ?? []).includes(c)
}

/**
 * Picks or unpicks an option the way the Filters page does, so a choice
 * narrows in the fewest taps (Sean, 2026-12):
 * - a region that's in only through its continent, tapped, leaves: the
 *   continent goes off and its other regions come on ("North America
 *   without the Caribbean" is one tap);
 * - a continent picked drops its regions picked on their own (it has them);
 * - a country picked drops its continents and every region on them (the
 *   country says it all; "the United States & Canada, Central America", then
 *   Canada, is Canada's flags, not none).
 * Places on other continents stay: "the Caribbean and the United Kingdom" is
 * the UK's Caribbean flags. `tags` names the regions that have flags.
 */
export function toggleTag(tags: Pick<MegaTags, "groups">, sel: Selection, group: string, id: string): Selection {
  const out: Selection = { ...sel }
  const put = (g: string, ids: string[]) => { if (ids.length) out[g] = [...new Set(ids)]; else delete out[g] }
  const list = sel[group] ?? []
  if (isImplied(sel, group, id)) {
    const c = REGION_CONTINENT.get(id)!
    const have = new Set(tags.groups.find(g => g.spec.id === "region")?.options.map(o => o.id) ?? REGIONS.map(r => r.id))
    put("continent", (sel.continent ?? []).filter(x => x !== c))
    put("region", [...(sel.region ?? []), ...REGIONS.filter(r => r.continent === c && r.id !== id && have.has(r.id)).map(r => r.id)])
    return out
  }
  if (list.includes(id)) { put(group, list.filter(x => x !== id)); return out }
  put(group, [...list, id])
  if (group === "continent") put("region", (out.region ?? []).filter(r => REGION_CONTINENT.get(r) !== id))
  if (group === "country") {
    const { continents, regions } = countryPlaces(id)
    put("continent", (out.continent ?? []).filter(c => !continents.includes(c)))
    put("region", (out.region ?? []).filter(r => !regions.includes(r) && !continents.includes(REGION_CONTINENT.get(r) ?? "")))
  }
  return out
}

/** The flags the picks allow, or null when nothing is picked (every flag). */
export function selectionMask(tags: MegaTags, sel: Selection): Uint32Array | null {
  // One union per choice: a group's (with the groups that OR into it), or, in
  // a group whose sub-groups AND, each sub-group's.
  const unions = new Map<string, string[]>()
  for (const { spec } of tags.groups) {
    for (const id of sel[spec.id] ?? []) {
      const sub = spec.andSubs ? spec.options.find(o => o.id === id)?.sub ?? "" : ""
      const choice = `${spec.orWith ?? spec.id}/${sub}`
      const list = unions.get(choice) ?? []
      list.push(`${spec.id}:${id}`)
      unions.set(choice, list)
    }
  }
  if (!unions.size) return null
  let mask: Uint32Array | null = null
  for (const keys of unions.values()) {
    const u = new Uint32Array(tags.words)
    for (const k of keys) {
      const b = tags.bits.get(k)
      if (b) for (let i = 0; i < u.length; i++) u[i] |= b[i]
    }
    if (!mask) mask = u
    else for (let i = 0; i < mask.length; i++) mask[i] &= u[i]
  }
  return mask
}

/**
 * The flags shown with filters on: those the mask allows (every flag when
 * it's null) and, with a search typed (`q`, folded, 2 letters or more), that
 * match it, best first, as the search ranks them (by tier when the index has
 * tiers); without one, by tier, then A–Z. All of them: no cap. The index must
 * be built over the list the tags were.
 */
export function filterFlags(index: MegaIndex<MegaFlag>, mask: Uint32Array | null, q: string): { hits: MegaFlag[]; total: number } {
  if (q) return megaSearch(index, q, Infinity, mask ? i => hasBit(mask, i) : undefined)
  const tiers: MegaFlag[][] = Array.from({ length: RANKS }, () => [])
  const { items, from } = index
  for (let k = 0; k < items.length; k++) if (!mask || hasBit(mask, from[k])) tiers[rankOf(items[k])].push(items[k])
  const hits = tiers.flat()
  return { hits, total: hits.length }
}

/** How many flags filterFlags would show (the Apply button's count). */
export function countFlags(tags: MegaTags, index: MegaIndex<MegaFlag>, mask: Uint32Array | null, q: string): number {
  if (q) return megaSearch(index, q, 0, mask ? i => hasBit(mask, i) : undefined).total
  return mask ? countBits(mask) : tags.list.length
}

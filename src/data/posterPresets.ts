// Poster Maker's presets (components/PosterMakerScreen.tsx): one tap fills a
// poster. Each is a query over the Mega Codex's flags (data/megaCodex.ts):
// the filters' tags (data/megaTags.ts → Selection: continent, region,
// country, type, era, theme, design) and/or the start of the flags' keys
// ("country:" for the 197 countries, "sub:us-" for the US states). A new
// preset is one line: an id, its title (msg(), also the poster's title) and
// its query. Blocked flags (data/posterBlocklist.ts) are left out and
// counted; a query with more than MAX_POSTER_FLAGS flags keeps the first, by
// kind (countries first, data/megaKinds.ts → rankOf), then A–Z.
import { msg } from "../i18n"
import type { MegaFlag } from "./megaCodex"
import type { MegaTags, Selection } from "./megaTags"
import { hasBit, selectionMask } from "./megaTags"
import { rankOf } from "./megaKinds"
import { isBlocked } from "./posterBlocklist"

/** The most flags one poster holds. */
export const MAX_POSTER_FLAGS = 200

export type PresetGroup = "world" | "states" | "identity" | "history" | "design"
export interface PosterPreset {
  id: string
  /** The card's name and the poster's title (msg()). */
  title: string
  group: PresetGroup
  /** The filters' tags it asks for (as the Mega Codex's Filters page picks them). */
  tags?: Selection
  /** Only flags whose key starts with this. */
  keys?: string
}

export const PRESET_GROUPS: { id: PresetGroup; label: string }[] = [
  { id: "world", label: msg("Countries") },
  { id: "states", label: msg("States and provinces") },
  { id: "identity", label: msg("Pride and peoples") },
  { id: "history", label: msg("History") },
  { id: "design", label: msg("Designs and colors") },
]

const COUNTRIES = "country:"
export const POSTER_PRESETS: PosterPreset[] = [
  { id: "world", title: msg("Flags of the World"), group: "world", keys: COUNTRIES },
  { id: "europe", title: msg("Flags of Europe"), group: "world", keys: COUNTRIES, tags: { continent: ["europe"] } },
  { id: "asia", title: msg("Flags of Asia"), group: "world", keys: COUNTRIES, tags: { continent: ["asia"] } },
  { id: "africa", title: msg("Flags of Africa"), group: "world", keys: COUNTRIES, tags: { continent: ["africa"] } },
  { id: "americas", title: msg("Flags of the Americas"), group: "world", keys: COUNTRIES, tags: { continent: ["north-america", "south-america"] } },
  { id: "oceania", title: msg("Flags of Oceania"), group: "world", keys: COUNTRIES, tags: { continent: ["oceania"] } },
  { id: "middle-east", title: msg("Flags of the Middle East"), group: "world", keys: COUNTRIES, tags: { continent: ["middle-east"] } },
  { id: "us-states", title: msg("US State Flags"), group: "states", keys: "sub:us-" },
  { id: "ca-provinces", title: msg("Canadian Provinces and Territories"), group: "states", keys: "sub:ca-" },
  { id: "de-states", title: msg("German State Flags"), group: "states", keys: "sub:de-" },
  { id: "mx-states", title: msg("Mexican State Flags"), group: "states", keys: "sub:mx-" },
  { id: "br-states", title: msg("Brazilian State Flags"), group: "states", keys: "sub:br-" },
  { id: "jp-prefectures", title: msg("Japanese Prefecture Flags"), group: "states", keys: "sub:jp-" },
  { id: "ch-cantons", title: msg("Swiss Canton Flags"), group: "states", keys: "sub:ch-" },
  { id: "es-regions", title: msg("Spanish Regional Flags"), group: "states", keys: "sub:es-" },
  { id: "it-regions", title: msg("Italian Regional Flags"), group: "states", keys: "sub:it-" },
  { id: "ru-subjects", title: msg("Flags of Russia's Regions"), group: "states", keys: "sub:ru-" },
  { id: "pride", title: msg("Pride Flags"), group: "identity", tags: { type: ["pride"] } },
  { id: "indigenous", title: msg("Indigenous Peoples' Flags"), group: "identity", tags: { theme: ["indigenous"] } },
  { id: "soviet", title: msg("Flags of the Soviet Union"), group: "history", tags: { theme: ["soviet-union"] } },
  { id: "british-empire", title: msg("Flags of the British Empire"), group: "history", tags: { theme: ["british-empire"] } },
  { id: "ottoman", title: msg("Flags of the Ottoman Empire"), group: "history", tags: { theme: ["ottoman-empire"] } },
  { id: "yugoslavia", title: msg("Flags of Yugoslavia"), group: "history", tags: { theme: ["yugoslavia"] } },
  { id: "axis", title: msg("Axis and Occupation Flags"), group: "history", tags: { theme: ["axis-ww2"] } },
  { id: "eu", title: msg("Flags of the EU"), group: "design", keys: COUNTRIES, tags: { theme: ["eu"] } },
  { id: "pan-african", title: msg("Pan-African Colors"), group: "design", tags: { theme: ["pan-african"] } },
  { id: "nordic", title: msg("Nordic Cross Flags"), group: "design", tags: { design: ["layout:nordic"] } },
  { id: "union-jack", title: msg("Flags with the Union Jack"), group: "design", tags: { design: ["layout:unionjack"] } },
  { id: "stars", title: msg("Countries with Stars"), group: "design", keys: COUNTRIES, tags: { design: ["symbol:star"] } },
  { id: "pink", title: msg("Flags with Pink"), group: "design", tags: { design: ["color:pink"] } },
]

export interface PresetResult {
  /** The flags it puts on the poster, in order. */
  flags: MegaFlag[]
  /** Blocked flags it would have had. */
  blocked: number
  /** Flags past MAX_POSTER_FLAGS it left out. */
  over: number
}

/** A preset's flags: the tags' and keys' matches, blocked ones left out, at
 *  most MAX_POSTER_FLAGS by kind, then in `order` (A–Z by the name shown). */
export function resolvePreset(p: PosterPreset, tags: MegaTags, order: (a: MegaFlag, b: MegaFlag) => number): PresetResult {
  const mask = p.tags ? selectionMask(tags, p.tags) : null
  const all = tags.list.filter((f, i) => (!mask || hasBit(mask, i)) && (!p.keys || (f.key ?? "").startsWith(p.keys)))
  const ok = all.filter(f => !isBlocked(f))
  const kept = ok.length > MAX_POSTER_FLAGS
    ? [...ok].sort((a, b) => rankOf(a) - rankOf(b) || order(a, b)).slice(0, MAX_POSTER_FLAGS)
    : ok
  return { flags: [...kept].sort(order), blocked: all.length - ok.length, over: ok.length - kept.length }
}

/** A poster's flags from its list of keys (MegaFlag.key): unknown keys are
 *  skipped and blocked flags never get on, whoever made the list. */
export function posterFlags(keys: readonly string[], byKey: ReadonlyMap<string, MegaFlag>): MegaFlag[] {
  return keys.flatMap(k => {
    const f = byKey.get(k)
    return f && !isBlocked(f) ? [f] : []
  })
}

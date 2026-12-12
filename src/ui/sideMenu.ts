// What the side menu lists (components/SideMenu.tsx; see
// SIDE_MENU_TEST in src/features.ts), top to bottom: the player's favourites,
// Flag Map, every game on Play, the Codex's sections and the other pages.
// Pure, so the tests can read it without a browser.
//
// Stars are kept with Play's (utils/favorites.ts, globalio_favorites), so a
// game starred in the menu is starred on Play too and the other way round, and
// they sync with the account as Play's do. A game or tool is marked by its
// registry id; the rest by "codex:<section>" or "page:<name>", which Play
// leaves out (it only lists ids it finds among the games and tools).
import { REGISTRY } from "./registry"
import type { Entry, TabKey } from "./registry"
import { CODEX_COUNTS } from "../data/codexCounts"
import { LOCAL_FLAGS_TEST, FLAG_PROPOSALS_TEST, GREEK_LIFE_TEST } from "../features"
import { msg } from "../i18n"
import type { Favorites } from "../utils/favorites"

/** Where a row goes: a registry entry opens as Play opens it (MainTabs →
 *  launch), a Codex section opens the Codex tab at that section, open. */
export type MenuGo =
  | { kind: "entry"; entry: Entry }
  | { kind: "codex"; section: string }
  | { kind: "daily" }
  | { kind: "tab"; tab: TabKey }
  | { kind: "screen"; screen: string }

export interface MenuItem {
  /** The favourite's id: a registry id, "codex:<section>" or "page:<name>". */
  id: string
  /** English; shown with t(). */
  title: string
  /** A LineIcon name (components/icons.tsx), or a Codex section's id. */
  icon: string
  go: MenuGo
}

/** The Codex's Identity categories that stand as their own sections
 *  (CODEX_COUNTS.identity), by the section id the menu and CodexScreen use. */
export const IDENTITY_SECTIONS: Record<string, string> = {
  "Pride & LGBTQ+": "pride",
  "Separatist & Autonomous": "separatist",
  "Civic & Ideological": "civic",
}

/** Flag Map, Flag Identifier and Poster Maker (tools, not games) lead the
 *  menu; Flag Studio and Explore are with the other pages. */
const NOT_IN_GAMES = new Set(["flagmap", "flagidentifier", "flagstudio", "postermaker", "explore"])

const entry = (id: string): Entry | undefined => REGISTRY.find(e => e.id === id)
const entryItem = (e: Entry): MenuItem => ({ id: e.id, title: e.title, icon: e.id, go: { kind: "entry", entry: e } })
const codexItem = (section: string, title: string): MenuItem => ({ id: `codex:${section}`, title, icon: section, go: { kind: "codex", section } })

/** Flag Map, the menu's first row (Sean's "World Map"). */
export function flagMapItem(): MenuItem | null {
  const e = entry("flagmap")
  return e ? entryItem(e) : null
}

/** Flag Identifier, right under Flag Map: a tool, so it stands on its own
 *  rather than under Games (Sean, 2026-12). */
export function identifierItem(): MenuItem | null {
  const e = entry("flagidentifier")
  return e ? entryItem(e) : null
}

/** Poster Maker, right under Flag Identifier: a tool too (Sean, 2026-12);
 *  only where it's on (src/features.ts). */
export function posterItem(): MenuItem | null {
  const e = entry("postermaker")
  return e ? entryItem(e) : null
}

/** Every game the Play tab offers, in its order (the shelves, then the Beta
 *  Sandbox); switched-off games aren't in REGISTRY, so they aren't here. */
export function gameItems(): MenuItem[] {
  return REGISTRY.filter(e => e.tab === "play" && !NOT_IN_GAMES.has(e.id)).map(entryItem)
}

/** The Codex's sections, in the Codex's order (CodexScreen.tsx). Flag
 *  Proposals and Greek Life only where their switches are on (the test site:
 *  src/features.ts). */
export function codexItems(proposals = FLAG_PROPOSALS_TEST(), greek = GREEK_LIFE_TEST()): MenuItem[] {
  const identity = CODEX_COUNTS.identity.filter(([cat, n]) => n > 0 && IDENTITY_SECTIONS[cat])
  const title: Record<string, string> = {
    "Pride & LGBTQ+": msg("Pride & LGBTQ+"),
    "Separatist & Autonomous": msg("Separatist & Autonomous"),
    "Civic & Ideological": msg("Civic & Ideological"),
  }
  return [
    codexItem("countries", msg("Countries")),
    codexItem("mega", msg("Mega Codex")),
    codexItem("peoples", msg("Peoples & Cultures")),
    ...identity.map(([cat]) => codexItem(IDENTITY_SECTIONS[cat], title[cat] ?? cat)),
    ...(CODEX_COUNTS.micronations ? [codexItem("micronations", msg("Micronations"))] : []),
    codexItem("extinct", msg("Extinct & Former States")),
    ...(LOCAL_FLAGS_TEST() ? [codexItem("towns", msg("Counties & Towns"))] : []),
    codexItem("cities", msg("City Flags")),
    codexItem("orgs", msg("International Organizations")),
    codexItem("signal", msg("Signal & Maritime Flags")),
    codexItem("arms", msg("Coats of Arms")),
    codexItem("formerstates", msg("Former U.S. State Flags")),
    ...(proposals ? [codexItem("proposals", msg("Flag Proposals"))] : []),
    ...(greek ? [codexItem("greek", msg("Greek Life"))] : []),
  ]
}

/** The other places to go: the daily, Flag Studio, Explore, Flag Gacha, You and its Collection pages, and Settings. */
export function pageItems(): MenuItem[] {
  const entries = ["flagstudio", "explore", "gacha"].map(entry).filter((e): e is Entry => !!e).map(entryItem)
  const collection = ["progressmap", "substats"].map(entry).filter((e): e is Entry => !!e).map(entryItem)
  return [
    { id: "page:daily", title: msg("Daily Game"), icon: "flame", go: { kind: "daily" } },
    ...entries,
    { id: "page:you", title: msg("You"), icon: "profile", go: { kind: "tab", tab: "you" } },
    ...collection,
    { id: "page:settings", title: msg("Settings"), icon: "settings", go: { kind: "screen", screen: "settings" } },
  ]
}

/** Every row the menu has, once each. */
export function allMenuItems(): MenuItem[] {
  const tools = [flagMapItem(), identifierItem(), posterItem()].filter((i): i is MenuItem => !!i)
  return [...tools, ...gameItems(), ...codexItems(), ...pageItems()]
}

/** The starred rows, in the order they were starred (the first star on top).
 *  A star whose game or section is gone is skipped. */
export function favoriteItems(favs: Favorites, items: MenuItem[] = allMenuItems()): MenuItem[] {
  const byId = new Map(items.map(i => [i.id, i]))
  return Object.entries(favs)
    .filter(([id, m]) => m.on && byId.has(id))
    .sort(([a, x], [b, y]) => x.at - y.at || (a < b ? -1 : 1))
    .map(([id]) => byId.get(id)!)
}

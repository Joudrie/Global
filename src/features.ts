// Switches for features that are built but not shown to players ("in the
// vault"). Each feature's code, data, strings and tests all stay in the repo
// and keep being checked; a switch only decides whether players can see or
// reach it. Saved progress for a switched-off feature is never deleted: it is
// kept on the device and in the account, just not shown.

/** Flagle: the daily flag Wordle (components/FlagleScreen.tsx). Switched off
 *  for now. True brings back, all at once: its registry entry (ui/registry.ts),
 *  so it's in Play's Beta Sandbox, search, View all, favourites, patch-note
 *  Play links and ?play=flagle links; its achievements in the quest log
 *  (data/achievements.ts); and on the content site its /play/flagle/ page (in
 *  the sitemap, on /games/ and in "more like this" lists). */
export const FLAGLE_ENABLED = false

/** Connections: four groups of four countries (components/ConnectionsScreen.tsx,
 *  utils/connections*.ts, data/connectionsPuzzles.ts; `npm run check:connections`
 *  still proves every puzzle). Switched off for now. True brings back the same
 *  places as Flagle's switch: the registry entry, ?play=connections, its
 *  achievements and its /play/connections/ page. */
export const CONNECTIONS_ENABLED = false

/** Flag Studio's daily design brief: "A flag for an underwater city", a theme
 *  with two or three rules and a checklist (components/FlagStudioBrief.tsx,
 *  FlagBriefCard.tsx, utils/designBrief.ts, designBriefCheck.ts,
 *  data/designBriefs.ts). Switched off for now. True brings back: Today's
 *  "Today's flag brief" card (components/MainTabs.tsx), the brief at the top
 *  of Flag Studio's Edit tab (FlagStudioScreen.tsx) and ?play=flagstudio&brief=1
 *  links (App.tsx; off, they open Flag Studio as usual). Days done stay in
 *  globalio_flag_briefs either way (synced: utils/mergeProgress.ts). */
export const DESIGN_BRIEF_ENABLED = false

/** Registry ids of the games switched off above. */
export const SWITCHED_OFF_GAMES: readonly string[] = [
  ...(FLAGLE_ENABLED ? [] : ["flagle"]),
  ...(CONNECTIONS_ENABLED ? [] : ["connections"]),
]

/** Local flags: the Codex's "Counties & Towns"
 *  section (between Extinct & Former States and City Flags): every country
 *  where Flag Map goes deeper than the first level, then its states or
 *  provinces, then its counties or municipalities, then towns, as the Codex's
 *  rows, each with "Show on Flag Map", read from Flag Map's own data
 *  (components/CodexTowns.tsx, flagmap/codexIndex.ts); the Codex's search
 *  finds those places too; the Mega Codex shows their flags as well
 *  (flagmap/codexIndex.ts → withTownFlags); and Flag Map takes ?play=flagmap&at=… links
 *  (flagmap/deepLink.ts). On everywhere (globalio.app since 2026-12-08);
 *  ?localflags=0 turns it off, ?localflags=1 on. Read once, as the page opens. */
const LOCAL_FLAGS = (() => {
  try {
    const q = new URLSearchParams(window.location.search).get("localflags")
    if (q === "1" || q === "0") return q === "1"
    return true
  } catch { return true } // no window (the tests)
})()
export function LOCAL_FLAGS_TEST(): boolean { return LOCAL_FLAGS }

/** The side menu: a ☰ button at the top left of the
 *  home header (components/MainTabs.tsx) opens a drawer (components/SideMenu.tsx,
 *  ui/sideMenu.ts) with Flag Map, every game on Play, the Codex's sections and
 *  the other pages, each with a star; starred ones are listed first, as
 *  Favourites (kept with Play's stars in utils/favorites.ts, so they sync with
 *  the account). On everywhere (globalio.app since 2026-12-11); ?sidemenu=0
 *  turns it off, ?sidemenu=1 on. Read once, as the page opens. */
export function sideMenuOn(search: string, _dev?: boolean, _base?: string): boolean {
  const q = new URLSearchParams(search).get("sidemenu")
  if (q === "1" || q === "0") return q === "1"
  return true
}
const SIDE_MENU = (() => {
  try {
    return sideMenuOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return true } // no window or no Vite (the tests)
})()
export function SIDE_MENU_TEST(): boolean { return SIDE_MENU }

/** Flag Proposals, a section of the Codex (after Former U.S. State
 *  Flags): national flags that were proposed and never adopted, one row per
 *  country, each opening to its proposals (data/flagProposals.ts). With it
 *  on, the Codex's search and the Mega Codex find them too (data/megaCodex.ts
 *  → withProposals), and the ☰ menu lists the section (ui/sideMenu.ts). On
 *  everywhere since 2026-12-12 (Sean's OK); ?proposals=0 / ?proposals=1 still
 *  force it either way. Read once, as the page opens. */
export function proposalsOn(search: string, _dev?: boolean, _base?: string): boolean {
  const q = new URLSearchParams(search).get("proposals")
  if (q === "1" || q === "0") return q === "1"
  return true // live everywhere since 2026-12-12 (Sean's OK)
}
const FLAG_PROPOSALS = (() => {
  try {
    return proposalsOn(window.location.search)
  } catch { return true } // no window or no Vite (the tests)
})()
export function FLAG_PROPOSALS_TEST(): boolean { return FLAG_PROPOSALS }

/** Greek Life, a section of the Codex (after Flag Proposals): the
 *  flags of American college fraternities and sororities, under two rows,
 *  Fraternities and Sororities, each opening to its organizations
 *  (data/greekLife.ts). With it on, the Codex's search finds every
 *  organization, the Mega Codex shows those with a free flag image
 *  (data/greekLife.ts → withGreekLife), and the ☰ menu lists the section
 *  (ui/sideMenu.ts). On everywhere since 2026-12-12 (Sean's OK); ?greek=0 /
 *  ?greek=1 still force it either way. Read once, as the page opens. */
export function greekLifeOn(search: string, _dev?: boolean, _base?: string): boolean {
  const q = new URLSearchParams(search).get("greek")
  if (q === "1" || q === "0") return q === "1"
  return true // live everywhere since 2026-12-12 (Sean's OK)
}
const GREEK_LIFE = (() => {
  try {
    return greekLifeOn(window.location.search)
  } catch { return true } // no window or no Vite (the tests)
})()
export function GREEK_LIFE_TEST(): boolean { return GREEK_LIFE }

/** The Mega Codex's filters (components/MegaFilters.tsx, data/megaTags.ts):
 *  a Filters button beside its search opens a page of tag sections
 *  (Continent, Region, Country, Type, Era, Design), applied as chips under
 *  the search; the search and the filtered results rank by kind first
 *  (data/megaKinds.ts → KIND_TIER); and an A–Z letter bar above the search
 *  jumps through the wall. Test site only: on where the build is the test
 *  site's (BASE_URL /Global/) and in dev; ?filters=1 / ?filters=0 force it
 *  either way. On globalio.app nothing changes. Read once, as the page opens. */
export function megaFiltersOn(search: string, dev?: boolean, base?: string): boolean {
  const q = new URLSearchParams(search).get("filters")
  if (q === "1" || q === "0") return q === "1"
  return !!dev || base === "/Global/"
}
const MEGA_FILTERS = (() => {
  try {
    return megaFiltersOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return false } // no window or no Vite (the tests)
})()
export function MEGA_FILTERS_TEST(): boolean { return MEGA_FILTERS }

/** Poster Maker (components/PosterMakerScreen.tsx): pick flags (a preset, or
 *  any of the Mega Codex's), lay them out and download the poster at print
 *  size (PNG and PDF). A tool, on Play beside Flag Studio and in the ☰ menu's
 *  More next to it (ui/registry.ts → POSTER_MAKER_ENTRY, ui/sideMenu.ts).
 *  Test site only: on where the build is the test site's (BASE_URL /Global/)
 *  and in dev; ?posters=1 / ?posters=0 force it either way. On globalio.app
 *  nothing changes. Read once, as the page opens. */
export function posterMakerOn(search: string, _dev?: boolean, _base?: string): boolean {
  const q = new URLSearchParams(search).get("posters")
  if (q === "1" || q === "0") return q === "1"
  return true // live everywhere since 2026-12-14 (Sean)
}
const POSTER_MAKER = (() => {
  try {
    return posterMakerOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return true } // no window or no Vite (the tests)
})()
export function POSTER_MAKER_TEST(): boolean { return POSTER_MAKER }

/** Flag Map's "All subdivisions" switch (components/FlagMapScreen.tsx,
 *  flagmap/subs.ts): on the world level, every country with a first level
 *  below it (a1/<cc>) is drawn as its states, provinces or regions, each
 *  filled with its own flag, all at once ("imagine if every subdivision were
 *  independent"); a tap on one opens its card. Countries without that level
 *  keep their national flag. Test site only: on where the build is the test
 *  site's (BASE_URL /Global/) and in dev; ?allsubs=1 / ?allsubs=0 force it
 *  either way. On globalio.app nothing changes. Read once, as the page opens. */
export function allSubdivisionsOn(search: string, dev?: boolean, base?: string): boolean {
  const q = new URLSearchParams(search).get("allsubs")
  if (q === "1" || q === "0") return q === "1"
  return !!dev || base === "/Global/"
}
const ALL_SUBDIVISIONS = (() => {
  try {
    return allSubdivisionsOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return false } // no window or no Vite (the tests)
})()
export function ALL_SUBDIVISIONS_TEST(): boolean { return ALL_SUBDIVISIONS }

/** Daily Dig (components/DailyDigScreen.tsx, src/dailydig/): five questions a
 *  day, where the rarer a right answer, the deeper a drill digs towards the
 *  Earth's core. A daily game on Play next to Flag Grid
 *  (ui/registry.ts → DAILY_DIG_ENTRY), and Today's Daily rituals card in the
 *  Vault's place. Its averages and leaderboard are samples until players'
 *  results are kept. On everywhere since 2026-12-14 (globalio.app too);
 *  ?dig=0 turns it off for a visit. Read once, as the page opens. */
export function dailyDigOn(search: string): boolean {
  return new URLSearchParams(search).get("dig") !== "0"
}
const DAILY_DIG = (() => {
  try {
    return dailyDigOn(window.location.search)
  } catch { return true } // no window (the tests, the prerender): on
})()
export function DAILY_DIG_ENABLED(): boolean { return DAILY_DIG }

/** Today's tighter first screen (components/MainTabs.tsx: a shorter carousel,
 *  the Flag Map banner, Daily Expedition lower, a small About row), the tab
 *  icons' pop (ui.tsx), and Play's moving posters and corner tag (PlayTab.tsx).
 *  On everywhere since 2026-12-15 (globalio.app too); ?todayhero=0 turns it off
 *  for a visit. Read once, as the page opens. */
export function todayHeroOn(search: string, _dev?: boolean, _base?: string): boolean {
  return new URLSearchParams(search).get("todayhero") !== "0"
}
const TODAY_HERO = (() => {
  try {
    return todayHeroOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return true } // no window or no Vite (the tests)
})()
export function TODAY_HERO_TEST(): boolean { return TODAY_HERO }

/** The UI overhaul, built in steps on the test site (Play first: no title
 *  block, Surprise me on the search row; components/PlayTab.tsx). Test site
 *  only: on where the build is the test site's (BASE_URL /Global/) and in dev;
 *  ?ui=1 / ?ui=0 force it either way. On globalio.app nothing changes. Read
 *  once, as the page opens. */
export function uiOverhaulOn(search: string, dev?: boolean, base?: string): boolean {
  const q = new URLSearchParams(search).get("ui")
  if (q === "1" || q === "0") return q === "1"
  return !!dev || base === "/Global/"
}
const UI_OVERHAUL = (() => {
  try {
    return uiOverhaulOn(window.location.search, !!import.meta.env.DEV, import.meta.env.BASE_URL)
  } catch { return false } // no window or no Vite (the tests)
})()
export function UI_OVERHAUL_TEST(): boolean { return UI_OVERHAUL }

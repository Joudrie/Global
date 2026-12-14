import type { AppState } from "../utils/storage"
import { FLAGS } from "../data/flags"
import { shuffleWithSeed } from "../utils/prng"
import type { AccentKey } from "./tokens"
import { CONNECTIONS_ENABLED, DAILY_DIG_ENABLED, FLAGLE_ENABLED, POSTER_MAKER_TEST } from "../features"

export type TabKey = "today" | "play" | "codex" | "you"
export type Size = "module" | "tile"
export type LaunchAction = "quickplay" | "daily" | "reverse"

export interface Entry {
  id: string                 // Screen id for plain navigation
  action?: LaunchAction      // special launches that build a quiz first
  title: string
  subtitle: string
  icon: string
  tab: TabKey
  group: string
  size: Size
  accent: AccentKey
  /** Niche/experimental games — buried in the collapsible Beta Sandbox at the
   *  bottom of Play. Progressive disclosure: nothing is ever deleted. */
  sandbox?: boolean
  /** Hand-picked A-tier games surfaced in the "Most Loved" shelf on Play.
   *  A game can be featured *and* still appear in its category shelf. */
  featured?: boolean
  /** A tool, not a game (Flag Identifier, Explore, Flag News): it opens from Play like a
   *  game and can be searched for, but the game count leaves it out. */
  tool?: boolean
  progress?: (s: AppState) => { done: number; total: number }
}

const flagProgress = (s: AppState) => ({ done: s.learnedFlags.length, total: FLAGS.length })
// Number of guessable subdivision flags (SUB_FLAGS.length in data/subdivisions.ts).
// A constant so the home screen does not load every subdivision table just to
// show a progress total; scripts/bundle.test.mjs fails if it drifts.
export const SUB_FLAG_COUNT = 1580
const subProgress = (s: AppState) => ({ done: s.learnedSubs.length, total: SUB_FLAG_COUNT })

// Connections and Flagle aren't finished: switched off for now (src/features.ts).
// While a switch is off its game isn't in REGISTRY, so it's on no shelf (Beta
// Sandbox included), in no search, View all, favourites or recommendations,
// ?play= opens Today, and the content site builds no /play/ page for it.
export const CONNECTIONS_ENTRY: Entry = { id: "connections", title: "Connections", subtitle: "Beta · four groups of four countries", icon: "🧩", tab: "play", group: "Beta Sandbox", size: "tile", accent: "today", sandbox: true }
// Poster Maker: pick flags and lay them out as a poster to print
// (components/PosterMakerScreen.tsx). A tool, beside Flag Studio. Test site
// only (src/features.ts → POSTER_MAKER_TEST): off, it's in no list and
// ?play=postermaker opens Today.
export const POSTER_MAKER_ENTRY: Entry = { id: "postermaker", title: "Poster Maker", subtitle: "Flags, laid out to print", icon: "postermaker", tab: "play", group: "One Glance", size: "tile", accent: "play", tool: true }
// Daily Dig: five questions a day, the rarer a right answer the deeper the
// drill goes (components/DailyDigScreen.tsx). Next to Flag Grid. On
// everywhere (src/features.ts → DAILY_DIG_ENABLED); off (?dig=0), it's in no
// list and ?play=dailydig opens Today.
export const DAILY_DIG_ENTRY: Entry = { id: "dailydig", title: "Daily Dig", subtitle: "Rare answers dig deeper", icon: "dailydig", tab: "play", group: "Spot It", size: "tile", accent: "today" }
export const FLAGLE_ENTRY: Entry = { id: "flagle", title: "Flagle", subtitle: "Daily flag Wordle · 6 guesses", icon: "🟩", tab: "play", group: "Beta Sandbox", size: "tile", accent: "play", sandbox: true }
/** Games switched off in src/features.ts: kept (page words, guide, card,
 *  achievements, saved progress), but not shown. */
export const SWITCHED_OFF: Entry[] = [
  ...(CONNECTIONS_ENABLED ? [] : [CONNECTIONS_ENTRY]),
  ...(FLAGLE_ENABLED ? [] : [FLAGLE_ENTRY]),
]

// Single source of truth. Adding a destination (or a whole new regional set)
// is one entry here — tabs, sections, accents and progress all derive from it.
export const REGISTRY: Entry[] = [
  // ── PLAY — the game browser. Games are filed by *appetite* (what a player is
  // in the mood for) rather than by mechanic, then surfaced flag-forward. The
  // learning Curriculum is the spine; the Beta Sandbox holds rough/redundant
  // games until they earn their way back up. Zero deletions — only resorted.
  // `featured` marks Trending-eligible A-tier games that lead the deck.

  // Learn the World — the learning spine, integrated as poster tiles like
  // every other shelf (leads the page with a live mastery line)
  { id: "flags", title: "Flag Sets", subtitle: "Country, historical & identity sets", icon: "🚩", tab: "play", group: "Learn the World", size: "module", accent: "learn", progress: flagProgress },
  { id: "flashcards", title: "Flashcards", subtitle: "Swipe & learn all 197", icon: "🃏", tab: "play", group: "Learn the World", size: "module", accent: "learn", progress: flagProgress },
  { id: "historical", title: "Historical Flags", subtitle: "Vanished empires & states", icon: "📜", tab: "play", group: "Learn the World", size: "module", accent: "learn" },
  { id: "identity", title: "Identity Flags", subtitle: "Pride · ethnic · signal flags", icon: "🏳️‍🌈", tab: "play", group: "Learn the World", size: "module", accent: "learn" },
  { id: "provinceroulette", title: "Province Roulette", subtitle: "Spin: continent, country, name", icon: "🎰", tab: "play", group: "Learn the World", size: "module", accent: "learn", progress: subProgress },
  { id: "substumper", title: "Subdivision Stumper", subtitle: "Guess the country, or name it", icon: "📍", tab: "play", group: "Learn the World", size: "module", accent: "learn", progress: subProgress },
  { id: "funfact", title: "Fun Fact", subtitle: "Daily flag fact", icon: "💡", tab: "play", group: "Learn the World", size: "tile", accent: "today" },
  { id: "worldcup", title: "World Cup 2026", subtitle: "48 nations · flags & history", icon: "🏆", tab: "play", group: "Learn the World", size: "tile", accent: "today", featured: true },
  // Flag News: a short note each time a flag changes (components/FlagNewsScreen.tsx,
  // data/flagNews.ts). Something to read, not a game, so a tool.
  { id: "flagnews", title: "Flag News", subtitle: "When a flag changes", icon: "📰", tab: "play", group: "Learn the World", size: "tile", accent: "learn", tool: true },

  // Flag Gacha lives on the TODAY tab only — it's a daily ritual, not an
  // arcade game, and the dev wants it off Play entirely. (Play's Daily Rituals
  // shelf was split up: its games sit in Learn the World, Spot It and One Glance.)
  { id: "gacha", title: "Flag Gacha", subtitle: "Daily pull · collect them all", icon: "🎁", tab: "today", group: "Daily Rituals", size: "tile", accent: "today" },


  // One Glance — reveal & make (visual, satisfying, fast)
  // Flag Fusion leads the shelf (and every hand-picked list: FRONT_GAME below).
  { id: "flagfusion", title: "Flag Fusion", subtitle: "Structure · emblem · colors", icon: "🔀", tab: "play", group: "One Glance", size: "tile", accent: "challenge", featured: true },
  { id: "silhouette", title: "Silhouette", subtitle: "Guess from the dark", icon: "🌑", tab: "play", group: "One Glance", size: "tile", accent: "challenge", featured: true },
  { id: "thecrop", title: "The Crop", subtitle: "Zoom out to guess", icon: "🔍", tab: "play", group: "One Glance", size: "tile", accent: "challenge", featured: true },
  { id: "thepeel", title: "The Peel", subtitle: "Scratch to reveal", icon: "🖌️", tab: "play", group: "One Glance", size: "tile", accent: "challenge" },
  { id: "composer", title: "Tile Flipper", subtitle: "Reassemble the flag", icon: "🎴", tab: "play", group: "One Glance", size: "tile", accent: "challenge" },
  // Flag Map: the whole world with every country's, state's, province's and region's flag
  // (and many counties', towns' and municipalities') glued onto its land; tap to go down a level
  // (components/FlagMapScreen.tsx). Not a game, so a tool.
  { id: "flagmap", title: "Flag Map", subtitle: "Flags glued to the map", icon: "🗺️", tab: "play", group: "One Glance", size: "tile", accent: "play", tool: true },
  { id: "flagstudio", title: "Flag Studio", subtitle: "Make your own flag", icon: "🎨", tab: "play", group: "One Glance", size: "tile", accent: "play", featured: true },
  ...(POSTER_MAKER_TEST() ? [POSTER_MAKER_ENTRY] : []),
  { id: "flagidentifier", title: "Flag Identifier", subtitle: "Describe a flag, find it", icon: "🔎", tab: "play", group: "One Glance", size: "tile", accent: "play", tool: true },
  // Explore: flags players made in Flag Studio and posted, one a week each,
  // with likes (components/ExploreScreen.tsx). Not a game, so a tool.
  { id: "explore", title: "Explore flags", subtitle: "Flags made by players", icon: "🧭", tab: "play", group: "One Glance", size: "tile", accent: "play", tool: true },
  { id: "buildflag", title: "Build the Flag", subtitle: "Assemble the bands", icon: "🧩", tab: "play", group: "One Glance", size: "tile", accent: "challenge" },
  { id: "geopaint", title: "GeoPaint", subtitle: "Color-match the flag", icon: "🎨", tab: "play", group: "One Glance", size: "tile", accent: "challenge", featured: true },
  { id: "sketchflag", title: "Sketch the Flag", subtitle: "Draw it from memory", icon: "✏️", tab: "play", group: "One Glance", size: "tile", accent: "play", featured: true },
  { id: "flagoutline", title: "Flag Outline", subtitle: "Guess from the outlines", icon: "🔲", tab: "play", group: "One Glance", size: "tile", accent: "codex" },
  { id: "frankenflag", title: "Frankenflag", subtitle: "Name every piece", icon: "🧟", tab: "play", group: "One Glance", size: "tile", accent: "challenge", featured: true },
  { id: "flagbracket", title: "Flag Bracket", subtitle: "Vote your champion", icon: "🏆", tab: "play", group: "One Glance", size: "tile", accent: "today" },
  { id: "tierlist", title: "Tier List Maker", subtitle: "Rank flags S–F", icon: "🏆", tab: "play", group: "One Glance", size: "tile", accent: "today" },

  // Spot It — eagle-eye difference & pattern hunting
  { id: "oddoneout", title: "Odd One Out", subtitle: "Find the impostor", icon: "🕵️", tab: "play", group: "Spot It", size: "tile", accent: "play" },
  { id: "lookalikes", title: "Lookalikes", subtitle: "Spot the real one", icon: "👯", tab: "play", group: "Spot It", size: "tile", accent: "play" },
  { id: "flagdna", title: "Flag DNA", subtitle: "Guess by attributes", icon: "🧬", tab: "play", group: "Spot It", size: "tile", accent: "play" },
  // Flag Grid: a daily 3×3; each square takes a country that fits its row's
  // and its column's rule (components/FlagGridScreen.tsx, utils/flagGrid.ts).
  { id: "flaggrid", title: "Flag Grid", subtitle: "Daily 3×3 flag puzzle", icon: "🔳", tab: "play", group: "Spot It", size: "tile", accent: "today" },
  ...(DAILY_DIG_ENABLED() ? [DAILY_DIG_ENTRY] : []),
  { id: "symbolhunt", title: "Symbol Hunt", subtitle: "Find every flag with a symbol", icon: "🔎", tab: "play", group: "Spot It", size: "tile", accent: "play" },
  { id: "flagfamilies", title: "Flag Families", subtitle: "Sort into families", icon: "👪", tab: "play", group: "Spot It", size: "tile", accent: "play" },
  { id: "spoterror", title: "Spot the Error", subtitle: "Tap where the flag is wrong", icon: "🔺", tab: "play", group: "Spot It", size: "tile", accent: "play", featured: true },
  { id: "forgery", title: "Flag Forgery", subtitle: "Swipe: correct or doctored?", icon: "🔍", tab: "play", group: "Spot It", size: "tile", accent: "play", featured: true },

  // Cartographer — maps, borders & shapes
  { id: "geo", title: "Geography", subtitle: "Identify countries by shape", icon: "🗺️", tab: "play", group: "Cartographer", size: "tile", accent: "learn" },
  { id: "bordermap", title: "Border Map", subtitle: "Fill in a country's neighbors", icon: "🗺️", tab: "play", group: "Cartographer", size: "tile", accent: "learn" },
  { id: "borderchain", title: "Border Path", subtitle: "Connect two countries by land", icon: "🔗", tab: "play", group: "Cartographer", size: "tile", accent: "learn" },
  { id: "continentsort", title: "Continent Sort", subtitle: "1-minute region sprint", icon: "🌍", tab: "play", group: "Cartographer", size: "tile", accent: "learn", featured: true },

  // Sharp Recall — fast reps, reflex quizzes
  { id: "reversequiz", action: "reverse", title: "Flag ID Challenge", subtitle: "See the name, pick the flag", icon: "🎯", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  { id: "capitalquiz", title: "Capital Cities", subtitle: "Name that capital", icon: "🏛️", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  // Abroad: Countries Abroad and Cities Abroad in one game, with a switch on
  // its start screen (components/AbroadGameScreen.tsx). Their old ids still
  // open it: see RENAMED below. The subtitle fits a 140px tile; the poster's
  // small "+ Cities" stamp says cities are in it too.
  { id: "abroad", title: "Abroad", subtitle: "Allemagne → Germany", icon: "✈️", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  { id: "nativenames", title: "Native Names", subtitle: "Suomi → Finland", icon: "🏠", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  { id: "demonyms", title: "Demonyms", subtitle: "Neapolitan or Nepalese?", icon: "🪪", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  { id: "statclash", title: "Stat Clash", subtitle: "Bigger population or area?", icon: "⚖️", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill", featured: true },
  { id: "prideroulette", title: "Pride Roulette", subtitle: "Name the pride flag", icon: "🏳️‍🌈", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },
  { id: "uscityflags", title: "US City Flags", subtitle: "Name the American city", icon: "🏙️", tab: "play", group: "Sharp Recall", size: "tile", accent: "drill" },

  // Loremaster — deep knowledge & trivia
  { id: "language", title: "Guess the Language", subtitle: "88 languages · easy → extreme", icon: "🗣️", tab: "play", group: "Loremaster", size: "tile", accent: "codex", featured: true },
  // Spoken Here: a country's languages as a pie (census or survey, with its
  // year); name the country (components/SpokenHereScreen.tsx).
  { id: "spoken", title: "Spoken Here", subtitle: "Languages → country", icon: "🥧", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },
  // Whose Arms?: a country's coat of arms (or emblem, or seal), from the
  // Codex's; name the country (components/WhoseArmsScreen.tsx).
  { id: "whosearms", title: "Whose Arms?", subtitle: "Coat of arms → country", icon: "🛡️", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },
  { id: "realorbot", title: "Real or Bot", subtitle: "Swipe: real flag or AI fake?", icon: "🤖", tab: "play", group: "Loremaster", size: "tile", accent: "codex", featured: true },
  { id: "twotruths", title: "Two Truths", subtitle: "Spot the lie about a country", icon: "🕵️", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },
  { id: "deadoralive", title: "Dead or Alive", subtitle: "Live or vanished?", icon: "💀", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },
  { id: "lineage", title: "Lineage", subtitle: "Trace a flag's family tree", icon: "🌳", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },
  { id: "timeline", title: "Flag Timeline", subtitle: "Order a country's flags in time", icon: "⏳", tab: "play", group: "Loremaster", size: "tile", accent: "codex" },

  // Challenge — the hardcore endgame
  { id: "gauntlet", title: "Gauntlet", subtitle: "One life · every flag", icon: "⚔️", tab: "play", group: "Challenge", size: "module", accent: "challenge" },
  { id: "challenge", title: "Challenge Mode", subtitle: "States, provinces & regions", icon: "🎖️", tab: "play", group: "Challenge", size: "module", accent: "challenge" },

  // Beta Sandbox — rough/redundant games wait here until they're ready.
  // Reachable any time via the drawer + search; nothing is deleted.
  { id: "capitalmatch", title: "Capital Match", subtitle: "Match flags to capitals", icon: "🏛️", tab: "play", group: "Beta Sandbox", size: "tile", accent: "drill", sandbox: true },
  { id: "higherlower", title: "Higher / Lower", subtitle: "More red or blue?", icon: "📊", tab: "play", group: "Beta Sandbox", size: "tile", accent: "drill", sandbox: true },
  { id: "oddborder", title: "Odd Border Out", subtitle: "Spot the non-neighbor", icon: "🧭", tab: "play", group: "Beta Sandbox", size: "tile", accent: "learn", sandbox: true },
  { id: "describeit", title: "Describe-It", subtitle: "Guess from the clues", icon: "📝", tab: "play", group: "Beta Sandbox", size: "tile", accent: "codex", sandbox: true },
  { id: "atlas", title: "Atlas", subtitle: "Guess the year a world map was made", icon: "🗺️", tab: "play", group: "Beta Sandbox", size: "tile", accent: "codex", sandbox: true },
  // Connections and Flagle aren't finished: last here (not on any shelf, deck
  // or Today), and only while switched on (src/features.ts; see their entries above).
  ...(CONNECTIONS_ENABLED ? [CONNECTIONS_ENTRY] : []),
  ...(FLAGLE_ENABLED ? [FLAGLE_ENTRY] : []),

  // ── CODEX → the bottom tab now opens the Codex itself (no launcher page).
  // Its companion reference tools live on the YOU tab as the Collection.
  { id: "progressmap", title: "Progress Map", subtitle: "Light up the world", icon: "🗺️", tab: "you", group: "Collection", size: "module", accent: "codex", progress: flagProgress },
  { id: "substats", title: "Subdivision Stats", subtitle: "Mastery by continent", icon: "📊", tab: "you", group: "Collection", size: "module", accent: "codex", progress: subProgress },
]

// Every game a player can open: everything on Play (Beta Sandbox included) and
// Today. The You tab's Collection pages are progress views, not games, and
// tools (Flag Identifier) aren't games either. This is the one list/count used
// everywhere (app copy and the /games/ page), so the numbers always match.
export const GAMES: Entry[] = REGISTRY.filter(e => e.tab !== "you" && !e.tool)
export const GAME_COUNT = GAMES.length
/** Tools that open from Play beside the games. */
export const TOOLS: Entry[] = REGISTRY.filter(e => e.tool)

// Creator's Picks: the creator's own favourites, in the creator's order
// (Play tab shelf).
export const CREATOR_PICKS: string[] = ["abroad", "flagfusion", "flagstudio", "flagidentifier", "language", "realorbot", "lineage"]
export const creatorPicks = (): Entry[] =>
  CREATOR_PICKS.map(id => REGISTRY.find(e => e.id === id)).filter((e): e is Entry => !!e)

/** Every game and tool once, A–Z by title: the Play tab's View all page. */
export const allGamesAZ = (): Entry[] => {
  const seen = new Set<string>()
  return [...GAMES, ...TOOLS].filter(e => !seen.has(e.id) && !!seen.add(e.id))
    .sort((a, b) => a.title.localeCompare(b.title))
}

/** Old game ids → the game that took them over. Links (?play=…) and saved
 *  recents with an old id open the new game. Cities Abroad and Countries
 *  Abroad became the two switches of Abroad; ABROAD_LINK_KINDS says which
 *  switch an old link opens on. */
export const RENAMED: Record<string, string> = {
  atlaswhen: "atlas",          // Atlas's first name; links to it were shared
  capitalsabroad: "abroad",    // Cities Abroad's first name, on the test site
  citiesabroad: "abroad",
  countriesabroad: "abroad",
}
/** Abroad's two switches (components/AbroadGameScreen.tsx). */
export type AbroadKind = "countries" | "cities"
export const ABROAD_LINK_KINDS: Record<string, AbroadKind> = {
  capitalsabroad: "cities", citiesabroad: "cities", countriesabroad: "countries",
}
/** A registry id for an id that may be an old one, or null if it's no game. */
export function currentId(id: string): string | null {
  const now = RENAMED[id] ?? id
  return REGISTRY.some(r => r.id === now) ? now : null
}

export function groupsFor(tab: TabKey): { group: string; entries: Entry[] }[] {
  const out: { group: string; entries: Entry[] }[] = []
  for (const e of REGISTRY.filter(r => r.tab === tab)) {
    let g = out.find(x => x.group === e.group)
    if (!g) { g = { group: e.group, entries: [] }; out.push(g) }
    g.entries.push(e)
  }
  return out
}

// ── Local personalization engine ──────────────────────────────────────────
// There is no server: every "recommendation" is derived on-device from the
// registry plus the recently-played ids. Pure functions, deterministic where it
// matters (so a day's picks stay stable), and they only ever *reorder* — never
// hide — so the whole catalogue stays reachable.

// Every launchable Play game that isn't buried in the Beta Sandbox.
const playable = (): Entry[] => REGISTRY.filter(r => r.tab === "play" && !r.sandbox)

/** The game that leads every hand-picked list on Play (Popular, Top games and
 *  its own shelf), by request: "Flag Fusion is a super fun game". */
export const FRONT_GAME = "flagfusion"
const frontFirst = (list: Entry[]): Entry[] => {
  const at = list.findIndex(e => e.id === FRONT_GAME)
  return at > 0 ? [list[at], ...list.slice(0, at), ...list.slice(at + 1)] : list
}

/** Hand-picked A-tier games for the Popular chip: Flag Fusion, then registry order. */
export function featuredGames(): Entry[] {
  return frontFirst(playable().filter(r => r.featured))
}

/** "Because you played X" — games that share a shelf or category with the most
 *  recently played game, ranked by affinity, excluding the recent rotation so
 *  the rail always points somewhere new. Returns null until there's a signal. */
export function recommendFor(recentIds: string[]): { seed: Entry; entries: Entry[] } | null {
  const games = playable()
  const seed = games.find(r => r.id === recentIds[0])
  if (!seed) return null
  const recent = new Set(recentIds)
  const score = (r: Entry) => (r.group === seed.group ? 2 : 0) + (r.accent === seed.accent ? 1 : 0)
  const ranked = games
    .filter(r => r.id !== seed.id && !recent.has(r.id))
    .sort((a, b) => score(b) - score(a))
  return ranked.length ? { seed, entries: ranked.slice(0, 10) } : null
}

/** Daily-rotating discovery: games outside the recent rotation, shuffled by a
 *  per-day seed so "something new" stays fresh but stable within the day. */
export function discoverGames(recentIds: string[], daySeed: number): Entry[] {
  const recent = new Set(recentIds)
  return shuffleWithSeed(playable().filter(r => !recent.has(r.id)), `discover:${daySeed}`).slice(0, 12)
}

/** "Trending this week" deck — featured (A-tier) games lead, then a stable
 *  weekly shuffle of the rest, so the swipe stack always opens on something
 *  great yet rotates fresh every week. Catalogue reach, weekly cadence. */
export function trendingGames(weekSeed: number, count = 9): Entry[] {
  const games = playable()
  return [
    ...shuffleWithSeed(games.filter(r => r.featured), `trending:${weekSeed}`),
    ...shuffleWithSeed(games.filter(r => !r.featured), `trending-rest:${weekSeed}`),
  ].slice(0, count)
}

// The hand-picked hit list for the "Top games" shelf. Fixed membership (these
// may also appear in their own category shelves — that's fine). Flag Fusion
// (FRONT_GAME) always comes first; the rest reshuffle daily so the shelf stays
// fresh without ever hiding anything.
const TOP_GAME_IDS = [
  "realorbot", "forgery", "language", "spoterror", "historical", "thepeel",
  "bordermap", "composer", "deadoralive", "lineage", "gauntlet",
]
export function topGames(daySeed: number): Entry[] {
  const games = TOP_GAME_IDS
    .map(id => REGISTRY.find(r => r.id === id))
    .filter((e): e is Entry => !!e)
  const front = REGISTRY.find(r => r.id === FRONT_GAME)
  return [...(front ? [front] : []), ...shuffleWithSeed(games, `top:${daySeed}`)]
}

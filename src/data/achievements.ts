// Achievements: small goals across the games, shown on the profile. Each one
// unlocks once, for good, and the time it unlocked is kept on this device
// (globalio_achievements, synced with the account like the rest of the save;
// see src/profile/achievements.ts).
//
// Two kinds:
// - `check`: worked out from what the save already holds (flags learned,
//   streaks, best scores…). Checked when the app starts and whenever the
//   player comes back from a game, so progress made before achievements
//   existed counts too.
// - no `check`: the game itself reports the moment (a Flagle solved in three
//   guesses) by calling unlockAchievement(id) when the game ends.
//
// Adding one: give it a new id (ids are stored, so never reuse or rename
// one), an icon from LineIcon's map (src/components/icons.tsx), and either a
// check or an unlockAchievement call in its game.
//
// The quest log (src/components/AchievementsScreen.tsx) shows how close each
// one is. Give a goal with a number to reach a `progress` meter (23 of 50
// flags, a best run of 6 of 10); one-step goals (a Flagle in three guesses,
// the first design saved) have none and show as "Not yet" with their `how`.

/** What a check can look at. Built from the save by src/profile/achievements.ts. */
export interface AchievementFacts {
  learned: number
  totalFlags: number
  /** Set crowns (World and the six regions). */
  crowns: number
  longestStreak: number
  dailies: number
  /** A Daily Game scored full marks. */
  perfectDaily: boolean
  /** Games launched or finished, whichever count is higher. */
  games: number
  /** Flags pulled in Flag Gacha, across every album. */
  collected: number
  /** Flag Gacha sets finished ("europe", "world", "us-states"…; src/utils/gacha.ts GACHA_SETS). */
  gachaSets: string[]
  /** Designs saved in Flag Studio. */
  designs: number
  /** Best score for a game id (the highest of its tiers/modes), or 0. */
  best: (game: string, tier?: string) => number
  /** Gauntlet regions passed at least once ("world", "europe", …; utils/gauntlet.ts). */
  gauntlets: string[]
  /** The Daily Game streak still running today (0 once a day is missed). */
  streak: number
  /** The best Daily Game (the highest share right), or null before the first. */
  bestDaily: { score: number; total: number } | null
  /** Flags learned in each Flag Set (World and the six regions, SET_CROWNS order). */
  flagSets: Part[]
  /** Each Gauntlet's best run in flags (World and the six regions). */
  gauntletRuns: Part[]
  /** Flags collected toward a Flag Gacha set. */
  gachaSet: (set: string) => Progress
}

/** One of several places a goal can be met: a Flag Set, a Gauntlet region. */
export interface Part { id: string; name: string; have: number; need: number }

/** How far along a measurable achievement is: `have` of `need`. */
export interface Progress {
  have: number
  need: number
  /** What is counted, when `how` doesn't say: "Best" for a best score, or
   *  the region nearest to done ("Oceania"). */
  label?: string
}

export interface Achievement {
  id: string
  title: string
  /** How to get it, shown under a locked one. */
  how: string
  /** A LineIcon name. */
  icon: string
  /** The game it belongs to (a registry id), or null for the whole site. */
  game: string | null
  /** The heading it's listed under. */
  group: string
  check?: (f: AchievementFacts) => boolean
  /** The quest log's meter, for a goal with a number to reach (see the top).
   *  null while there is nothing to measure yet. */
  progress?: (f: AchievementFacts) => Progress | null
}

export const SET_CROWNS = ["world", "europe", "africa", "asia", "americas", "oceania", "middle-east"]

const count = (have: number, need: number): Progress => ({ have, need })
/** A best score toward a goal ("Best 6/10"; just "0/10" before the first game). */
const best = (have: number, need: number): Progress => (have > 0 ? { have, need, label: "Best" } : { have, need })

/** The World Gauntlet's best run. */
const worldRun = (f: AchievementFacts): Progress | null => {
  const w = f.gauntletRuns.find(r => r.id === "world")
  return w ? best(w.have, w.need) : null
}

/** The part nearest to done, named: among those started, the fewest left
 *  (then the smaller); before any is started, the smallest. */
export function nearest(parts: Part[]): Progress | null {
  let top: Part | null = null
  for (const p of parts) {
    if (p.need <= 0) continue
    if (!top) { top = p; continue }
    const started = p.have > 0, topStarted = top.have > 0
    if (started !== topStarted) { if (started) top = p; continue }
    const left = p.need - p.have, topLeft = top.need - top.have
    if (started ? left < topLeft || (left === topLeft && p.need < top.need) : p.need < top.need) top = p
  }
  return top && { have: top.have, need: top.need, label: top.name }
}

/** A Flag Gacha set badge: unlocked once every flag in the set is collected. */
function gachaSet(set: string, title: string, how: string, icon: string): Achievement {
  return { id: `gacha-set-${set}`, title, how, icon, game: "gacha", group: "Flag Gacha", check: f => f.gachaSets.includes(set), progress: f => f.gachaSet(set) }
}

export const ACHIEVEMENTS: Achievement[] = [
  // The Daily Game and streaks
  { id: "daily-first", title: "First expedition", how: "Finish a Daily Game.", icon: "compass", game: null, group: "Daily Game", check: f => f.dailies >= 1 },
  { id: "daily-perfect", title: "Flawless day", how: "Get every flag right in a Daily Game.", icon: "target", game: null, group: "Daily Game", check: f => f.perfectDaily, progress: f => f.bestDaily && best(f.bestDaily.score, f.bestDaily.total) },
  { id: "daily-10", title: "Regular", how: "Finish 10 Daily Games.", icon: "map", game: null, group: "Daily Game", check: f => f.dailies >= 10, progress: f => count(f.dailies, 10) },
  { id: "streak-7", title: "Week of flags", how: "Play the Daily Game 7 days in a row.", icon: "flame", game: null, group: "Daily Game", check: f => f.longestStreak >= 7, progress: f => count(f.streak, 7) },
  { id: "streak-30", title: "Month of flags", how: "Play the Daily Game 30 days in a row.", icon: "flame", game: null, group: "Daily Game", check: f => f.longestStreak >= 30, progress: f => count(f.streak, 30) },

  // Learning every flag
  { id: "learn-50", title: "Fifty flags", how: "Learn 50 country flags.", icon: "flag", game: null, group: "Flags", check: f => f.learned >= 50, progress: f => count(f.learned, 50) },
  { id: "learn-100", title: "Centurion", how: "Learn 100 country flags.", icon: "flag", game: null, group: "Flags", check: f => f.learned >= 100, progress: f => count(f.learned, 100) },
  { id: "learn-all", title: "Atlas complete", how: "Learn every country flag.", icon: "globe", game: null, group: "Flags", check: f => f.totalFlags > 0 && f.learned >= f.totalFlags, progress: f => count(f.learned, f.totalFlags) },
  { id: "crown-first", title: "First crown", how: "Learn every flag in a Flag Set (World or a region).", icon: "crown", game: null, group: "Flags", check: f => f.crowns >= 1, progress: f => nearest(f.flagSets) },
  { id: "crown-all", title: "Crowned everywhere", how: "Earn all seven Flag Set crowns.", icon: "crown", game: null, group: "Flags", check: f => f.crowns >= SET_CROWNS.length, progress: f => count(f.crowns, SET_CROWNS.length) },

  // Flagle (reported by the game)
  { id: "flagle-win", title: "Flagle solved", how: "Solve a Flagle.", icon: "flagle", game: "flagle", group: "Flagle" },
  { id: "flagle-3", title: "Sharp eye", how: "Solve a Flagle in 3 guesses or fewer.", icon: "flagle", game: "flagle", group: "Flagle" },
  { id: "flagle-2", title: "Flagle Master", how: "Solve a Flagle in 2 guesses or fewer.", icon: "trophy", game: "flagle", group: "Flagle" },

  // Real or Bot: the best is a run of right calls
  { id: "realorbot-10", title: "Bot spotter", how: "Call 10 flags right in a row in Real or Bot.", icon: "realorbot", game: "realorbot", group: "Real or Bot", check: f => f.best("realorbot") >= 10, progress: f => best(f.best("realorbot"), 10) },
  { id: "realorbot-25", title: "Real or Bot Master", how: "Call 25 flags right in a row in Real or Bot.", icon: "trophy", game: "realorbot", group: "Real or Bot", check: f => f.best("realorbot") >= 25, progress: f => best(f.best("realorbot"), 25) },

  // Abroad's Cities switch, once its own game Cities Abroad (wins reported by
  // the game; the ids keep the old name so unlocks stay unlocked)
  { id: "citiesabroad-win", title: "Well travelled", how: "Win a game of Abroad on Cities (10 right).", icon: "citiesabroad", game: "abroad", group: "Abroad" },
  { id: "citiesabroad-hard", title: "Cities Abroad Master", how: "Win a game of Abroad on Cities, on Hard.", icon: "trophy", game: "abroad", group: "Abroad" },

  // Flag Fusion: 2,000 points is a perfect game
  { id: "flagfusion-first", title: "First fusion", how: "Finish a game of Flag Fusion.", icon: "flagfusion", game: "flagfusion", group: "Flag Fusion", check: f => f.best("flagfusion") > 0 },
  { id: "flagfusion-hard", title: "Fusion Master", how: "Score 1,200 points on Hard in Flag Fusion.", icon: "trophy", game: "flagfusion", group: "Flag Fusion", check: f => f.best("flagfusion", "hard") >= 1200, progress: f => best(f.best("flagfusion", "hard"), 1200) },

  // Connections (reported by the game)
  { id: "connections-win", title: "Connected", how: "Solve a Connections puzzle.", icon: "connections", game: "connections", group: "Connections" },
  { id: "connections-perfect", title: "Perfect Connections", how: "Solve Connections with no mistakes and no hints.", icon: "trophy", game: "connections", group: "Connections" },

  // Gauntlet: passed means every flag in a region with no mistake
  { id: "gauntlet-pass", title: "Survivor", how: "Pass any Gauntlet.", icon: "gauntlet", game: "gauntlet", group: "Gauntlet", check: f => f.gauntlets.length >= 1, progress: f => nearest(f.gauntletRuns) },
  { id: "gauntlet-world", title: "Iron will", how: "Pass the World Gauntlet.", icon: "trophy", game: "gauntlet", group: "Gauntlet", check: f => f.gauntlets.includes("world"), progress: f => worldRun(f) },

  // Other games
  { id: "forgery-20", title: "Forgery Expert", how: "Score 20 in Flag Forgery.", icon: "forgery", game: "forgery", group: "More games", check: f => f.best("forgery") >= 20, progress: f => best(f.best("forgery"), 20) },
  { id: "composer-5", title: "Tile master", how: "Reach level 5 in Tile Flipper.", icon: "composer", game: "composer", group: "More games", check: f => f.best("composer", "level") >= 5, progress: f => best(f.best("composer", "level"), 5) },
  { id: "studio-first", title: "Flag designer", how: "Save a design in Flag Studio.", icon: "flagstudio", game: "flagstudio", group: "More games", check: f => f.designs >= 1 },
  { id: "games-50", title: "Seasoned player", how: "Play 50 games.", icon: "quickplay", game: null, group: "More games", check: f => f.games >= 50, progress: f => count(f.games, 50) },

  // Flag Gacha: a badge for every finished set (the world, its six regions and
  // each regional album; src/utils/gacha.ts GACHA_SETS). The count in each
  // `how` is checked against the set in scripts/profiles.test.mjs.
  { id: "gacha-25", title: "Collector", how: "Collect 25 flags in Flag Gacha.", icon: "gacha", game: "gacha", group: "Flag Gacha", check: f => f.collected >= 25, progress: f => count(f.collected, 25) },
  gachaSet("world", "Around the world", "Collect all 197 country flags in Flag Gacha.", "globe"),
  gachaSet("africa", "All of Africa", "Collect all 54 African flags in Flag Gacha.", "map"),
  gachaSet("americas", "Pan-American", "Collect all 35 flags of the Americas in Flag Gacha.", "map"),
  gachaSet("asia", "Across Asia", "Collect all 33 Asian flags in Flag Gacha.", "map"),
  gachaSet("europe", "Grand tour of Europe", "Collect all 46 European flags in Flag Gacha.", "map"),
  gachaSet("middle-east", "Crossroads", "Collect all 15 Middle Eastern flags in Flag Gacha.", "map"),
  gachaSet("oceania", "Island hopper", "Collect all 14 flags of Oceania in Flag Gacha.", "map"),
  gachaSet("us-states", "All 50 states", "Collect all 50 US state flags in Flag Gacha.", "flag"),
  gachaSet("ca-provinces", "Coast to coast to coast", "Collect all 13 flags of Canada's provinces and territories in Flag Gacha.", "flag"),
  gachaSet("mx-states", "From Baja to Yucatán", "Collect all 32 Mexican state flags in Flag Gacha.", "flag"),
  gachaSet("br-states", "Twenty-seven stars", "Collect all 27 Brazilian state flags in Flag Gacha.", "flag"),
  gachaSet("de-states", "All 16 Länder", "Collect all 16 German state flags in Flag Gacha.", "flag"),
  gachaSet("es-regions", "Every corner of Spain", "Collect all 19 Spanish regional flags in Flag Gacha.", "flag"),
  gachaSet("jp-prefectures", "All 47 prefectures", "Collect all 47 Japanese prefecture flags in Flag Gacha.", "flag"),
  gachaSet("au-states", "Down Under", "Collect all 8 flags of Australia's states and territories in Flag Gacha.", "flag"),
]

export const achievementById = (id: string) => ACHIEVEMENTS.find(a => a.id === id)

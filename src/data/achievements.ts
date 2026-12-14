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
  /** Out of play for now (Flag Gacha's vaulted regional sets): listed once
   *  earned, never as a goal. */
  shelved?: true
}

import { msg } from "../i18n"
import { SWITCHED_OFF_GAMES } from "../features"

export const SET_CROWNS = ["world", "europe", "africa", "asia", "americas", "oceania", "middle-east"]

const count = (have: number, need: number): Progress => ({ have, need })
/** A best score toward a goal ("Best 6/10"; just "0/10" before the first game). */
const best = (have: number, need: number): Progress => (have > 0 ? { have, need, label: msg("Best") } : { have, need })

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
  // A regional album's set is in the vault while its pins are made (src/utils/gacha.ts).
  const shelved = /^[a-z]{2}-(states|provinces|regions|prefectures)$/.test(set) ? { shelved: true as const } : {}
  return { id: `gacha-set-${set}`, title, how, icon, game: "gacha", group: msg("Flag Gacha"), check: f => f.gachaSets.includes(set), progress: f => f.gachaSet(set), ...shelved }
}

/** Every achievement, including those of games switched off for now
 *  (src/features.ts: Flagle, Connections). Their unlocks stay in the save
 *  (isAchievementId) but aren't shown: use ACHIEVEMENTS for anything a player sees. */
export const ALL_ACHIEVEMENTS: Achievement[] = [
  // The Daily Game and streaks
  { id: "daily-first", title: msg("First expedition"), how: msg("Finish a Daily Game."), icon: "compass", game: null, group: msg("Daily Game"), check: f => f.dailies >= 1 },
  { id: "daily-perfect", title: msg("Flawless day"), how: msg("Get every flag right in a Daily Game."), icon: "target", game: null, group: msg("Daily Game"), check: f => f.perfectDaily, progress: f => f.bestDaily && best(f.bestDaily.score, f.bestDaily.total) },
  { id: "daily-10", title: msg("Regular"), how: msg("Finish 10 Daily Games."), icon: "map", game: null, group: msg("Daily Game"), check: f => f.dailies >= 10, progress: f => count(f.dailies, 10) },
  { id: "streak-7", title: msg("Week of flags"), how: msg("Play the Daily Game 7 days in a row."), icon: "flame", game: null, group: msg("Daily Game"), check: f => f.longestStreak >= 7, progress: f => count(f.streak, 7) },
  { id: "streak-30", title: msg("Month of flags"), how: msg("Play the Daily Game 30 days in a row."), icon: "flame", game: null, group: msg("Daily Game"), check: f => f.longestStreak >= 30, progress: f => count(f.streak, 30) },

  // Learning every flag
  { id: "learn-50", title: msg("Fifty flags"), how: msg("Learn 50 country flags."), icon: "flag", game: null, group: msg("Flags"), check: f => f.learned >= 50, progress: f => count(f.learned, 50) },
  { id: "learn-100", title: msg("Centurion"), how: msg("Learn 100 country flags."), icon: "flag", game: null, group: msg("Flags"), check: f => f.learned >= 100, progress: f => count(f.learned, 100) },
  { id: "learn-all", title: msg("Atlas complete"), how: msg("Learn every country flag."), icon: "globe", game: null, group: msg("Flags"), check: f => f.totalFlags > 0 && f.learned >= f.totalFlags, progress: f => count(f.learned, f.totalFlags) },
  { id: "crown-first", title: msg("First crown"), how: msg("Learn every flag in a Flag Set (World or a region)."), icon: "crown", game: null, group: msg("Flags"), check: f => f.crowns >= 1, progress: f => nearest(f.flagSets) },
  { id: "crown-all", title: msg("Crowned everywhere"), how: msg("Earn all seven Flag Set crowns."), icon: "crown", game: null, group: msg("Flags"), check: f => f.crowns >= SET_CROWNS.length, progress: f => count(f.crowns, SET_CROWNS.length) },

  // Flagle (reported by the game)
  { id: "flagle-win", title: msg("Flagle solved"), how: msg("Solve a Flagle."), icon: "flagle", game: "flagle", group: msg("Flagle") },
  { id: "flagle-3", title: msg("Sharp eye"), how: msg("Solve a Flagle in 3 guesses or fewer."), icon: "flagle", game: "flagle", group: msg("Flagle") },
  { id: "flagle-2", title: msg("Flagle Master"), how: msg("Solve a Flagle in 2 guesses or fewer."), icon: "trophy", game: "flagle", group: msg("Flagle") },

  // Real or Bot: the best is a run of right calls
  { id: "realorbot-10", title: msg("Bot spotter"), how: msg("Call 10 flags right in a row in Real or Bot."), icon: "realorbot", game: "realorbot", group: msg("Real or Bot"), check: f => f.best("realorbot") >= 10, progress: f => best(f.best("realorbot"), 10) },
  { id: "realorbot-25", title: msg("Real or Bot Master"), how: msg("Call 25 flags right in a row in Real or Bot."), icon: "trophy", game: "realorbot", group: msg("Real or Bot"), check: f => f.best("realorbot") >= 25, progress: f => best(f.best("realorbot"), 25) },

  // Abroad's Cities switch, once its own game Cities Abroad (wins reported by
  // the game; the ids keep the old name so unlocks stay unlocked)
  { id: "citiesabroad-win", title: msg("Well traveled"), how: msg("Win a game of Abroad on Cities (10 right)."), icon: "citiesabroad", game: "abroad", group: msg("Abroad") },
  { id: "citiesabroad-hard", title: msg("Cities Abroad Master"), how: msg("Win a game of Abroad on Cities, on Hard."), icon: "trophy", game: "abroad", group: msg("Abroad") },

  // Flag Fusion: 2,000 points is a perfect game
  { id: "flagfusion-first", title: msg("First fusion"), how: msg("Finish a game of Flag Fusion."), icon: "flagfusion", game: "flagfusion", group: msg("Flag Fusion"), check: f => f.best("flagfusion") > 0 },
  { id: "flagfusion-hard", title: msg("Fusion Master"), how: msg("Score 1,200 points on Hard in Flag Fusion."), icon: "trophy", game: "flagfusion", group: msg("Flag Fusion"), check: f => f.best("flagfusion", "hard") >= 1200, progress: f => best(f.best("flagfusion", "hard"), 1200) },

  // Connections (reported by the game)
  { id: "connections-win", title: msg("Connected"), how: msg("Solve a Connections puzzle."), icon: "connections", game: "connections", group: msg("Connections") },
  { id: "connections-perfect", title: msg("Perfect Connections"), how: msg("Solve Connections with no mistakes and no hints."), icon: "trophy", game: "connections", group: msg("Connections") },

  // Gauntlet: passed means every flag in a region with no mistake
  { id: "gauntlet-pass", title: msg("Survivor"), how: msg("Pass any Gauntlet."), icon: "gauntlet", game: "gauntlet", group: msg("Gauntlet"), check: f => f.gauntlets.length >= 1, progress: f => nearest(f.gauntletRuns) },
  { id: "gauntlet-world", title: msg("Iron will"), how: msg("Pass the World Gauntlet."), icon: "trophy", game: "gauntlet", group: msg("Gauntlet"), check: f => f.gauntlets.includes("world"), progress: f => worldRun(f) },

  // Other games
  { id: "forgery-20", title: msg("Forgery Expert"), how: msg("Score 20 in Flag Forgery."), icon: "forgery", game: "forgery", group: msg("More games"), check: f => f.best("forgery") >= 20, progress: f => best(f.best("forgery"), 20) },
  { id: "composer-5", title: msg("Tile master"), how: msg("Reach level 5 in Tile Flipper."), icon: "composer", game: "composer", group: msg("More games"), check: f => f.best("composer", "level") >= 5, progress: f => best(f.best("composer", "level"), 5) },
  { id: "studio-first", title: msg("Flag designer"), how: msg("Save a design in Flag Studio."), icon: "flagstudio", game: "flagstudio", group: msg("More games"), check: f => f.designs >= 1 },
  { id: "games-50", title: msg("Seasoned player"), how: msg("Play 50 games."), icon: "quickplay", game: null, group: msg("More games"), check: f => f.games >= 50, progress: f => count(f.games, 50) },

  // Flag Gacha: a badge for every finished set (the world, its six regions and
  // each regional album; src/utils/gacha.ts GACHA_SETS). The count in each
  // `how` is checked against the set in scripts/profiles.test.mjs.
  { id: "gacha-25", title: msg("Collector"), how: msg("Collect 25 flags in Flag Gacha."), icon: "gacha", game: "gacha", group: msg("Flag Gacha"), check: f => f.collected >= 25, progress: f => count(f.collected, 25) },
  gachaSet("world", msg("Around the world"), msg("Collect all 197 country flags in Flag Gacha."), "globe"),
  gachaSet("africa", msg("All of Africa"), msg("Collect all 54 African flags in Flag Gacha."), "map"),
  gachaSet("americas", msg("Pan-American"), msg("Collect all 35 flags of the Americas in Flag Gacha."), "map"),
  gachaSet("asia", msg("Across Asia"), msg("Collect all 33 Asian flags in Flag Gacha."), "map"),
  gachaSet("europe", msg("Grand tour of Europe"), msg("Collect all 46 European flags in Flag Gacha."), "map"),
  gachaSet("middle-east", msg("Crossroads"), msg("Collect all 15 Middle Eastern flags in Flag Gacha."), "map"),
  gachaSet("oceania", msg("Island hopper"), msg("Collect all 14 flags of Oceania in Flag Gacha."), "map"),
  gachaSet("us-states", msg("All 50 states"), msg("Collect all 50 US state flags in Flag Gacha."), "flag"),
  gachaSet("ca-provinces", msg("Coast to coast to coast"), msg("Collect all 13 flags of Canada's provinces and territories in Flag Gacha."), "flag"),
  gachaSet("mx-states", msg("From Baja to Yucatán"), msg("Collect all 32 flags of Mexico's states and its capital in Flag Gacha."), "flag"),
  gachaSet("br-states", msg("Twenty-seven stars"), msg("Collect all 27 flags of Brazil's states and its Federal District in Flag Gacha."), "flag"),
  gachaSet("de-states", msg("All 16 Länder"), msg("Collect all 16 German state flags in Flag Gacha."), "flag"),
  gachaSet("es-regions", msg("Every corner of Spain"), msg("Collect all 19 Spanish regional flags in Flag Gacha."), "flag"),
  gachaSet("jp-prefectures", msg("All 47 prefectures"), msg("Collect all 47 Japanese prefecture flags in Flag Gacha."), "flag"),
  gachaSet("au-states", msg("Down Under"), msg("Collect all 8 flags of Australia's states and territories in Flag Gacha."), "flag"),
]

/** The achievements players see: all but those of a switched-off game. */
export const ACHIEVEMENTS: Achievement[] = ALL_ACHIEVEMENTS.filter(a => !a.game || !SWITCHED_OFF_GAMES.includes(a.game))

/** A shown achievement by id (undefined for an unknown or switched-off one). */
export const achievementById = (id: string) => ACHIEVEMENTS.find(a => a.id === id)

/** Any real achievement id, shown or switched off: what a save keeps. A
 *  switched-off game's unlocks (and pins) are never dropped from the save. */
export const isAchievementId = (id: string) => ALL_ACHIEVEMENTS.some(a => a.id === id)

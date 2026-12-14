// Unlocking achievements (the list is src/data/achievements.ts).
//
// globalio_achievements holds { id: unlock time in ms }. It syncs with the
// account like the rest of the save; when two devices both have one, the
// earlier time wins (the "min" rule in src/utils/mergeProgress.ts).
//
// The app calls checkAchievements() at start and whenever the player comes
// back from a game; games call unlockAchievement(id) for the moments only
// they see. Either way, new unlocks are announced with a
// "globalio:achievements" event (the toast listens for it).
//
// The quest log (questLog below) reads the same facts for each one's meter.
import { ACHIEVEMENTS, SET_CROWNS, achievementById, isAchievementId } from "../data/achievements"
import type { Achievement, AchievementFacts, Part, Progress } from "../data/achievements"
import { FLAGS, REGIONS } from "../data/flags"
import type { Snapshot } from "../utils/mergeProgress"
import { GAUNTLET_KEY, gauntletRegionKey, passedRegions, readGauntlet } from "../utils/gauntlet"
import { bestEntries, bestOf, gachaCount, gachaSave, gamesCount, mainOf, studioDesigns } from "./save"
import { completedSets, setById, setProgress } from "../utils/gacha"
import { todayString } from "../utils/prng"
import { previewAll } from "./preview"
import { msg } from "../i18n"

export const ACHIEVEMENTS_KEY = "globalio_achievements"
export const ACHIEVEMENTS_EVENT = "globalio:achievements"
export type Unlocks = Record<string, number>

/** The unlock times in a save: known ids with a sensible time only. A
 *  switched-off game's unlocks (src/features.ts) are kept, so writing the save
 *  back never loses them; what's shown goes through ACHIEVEMENTS. */
export function unlocksOf(snap: Snapshot): Unlocks {
  const out: Unlocks = {}
  try {
    const raw = JSON.parse(snap?.[ACHIEVEMENTS_KEY] ?? "null")
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [id, t] of Object.entries(raw)) {
        if (isAchievementId(id) && typeof t === "number" && Number.isFinite(t) && t > 0) out[id] = t
      }
    }
  } catch { /* nothing unlocked */ }
  return out
}

/** World and the six regions: the Flag Sets and the Gauntlets. Ids as both
 *  store them ("world", "middle-east"). */
const PLACES = [
  { id: "world", name: msg("World"), codes: FLAGS.map(f => f.code) },
  ...REGIONS.map(r => ({ id: gauntletRegionKey(r), name: r as string, codes: FLAGS.filter(f => f.region === r).map(f => f.code) })),
]

const prevDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10)
}

/** What the save holds, for the checks and the quest log's meters. `today`
 *  (a local "2026-12-01") decides whether the streak is still running. */
export function factsOf(snap: Snapshot, today: string = todayString()): AchievementFacts {
  const m = mainOf(snap)
  const bests = bestEntries(snap)
  const days = Object.values(m.dailyHistory)
  const learned = new Set(m.learnedFlags)
  const runs = readGauntlet(snap?.[GAUNTLET_KEY])
  const gacha = gachaSave(snap)
  let bestDaily: AchievementFacts["bestDaily"] = null
  for (const d of days) {
    if (d.total < 1) continue
    if (!bestDaily || d.score / d.total > bestDaily.score / bestDaily.total) bestDaily = { score: Math.min(d.score, d.total), total: d.total }
  }
  const part = (p: typeof PLACES[number], have: number): Part => ({ id: p.id, name: p.name, have, need: p.codes.length })
  return {
    learned: m.learnedFlags.filter(c => FLAGS.some(f => f.code === c)).length,
    totalFlags: FLAGS.length,
    crowns: SET_CROWNS.filter(c => m.crowns.includes(c)).length,
    longestStreak: Math.max(m.longestStreak, m.currentStreak),
    dailies: days.length,
    perfectDaily: days.some(d => d.total >= 1 && d.score >= d.total),
    games: gamesCount(snap),
    collected: gachaCount(snap),
    gachaSets: completedSets(gachaSave(snap)),
    designs: studioDesigns(snap).length,
    best: (game, tier) => bestOf(bests, game, tier),
    gauntlets: passedRegions(runs),
    streak: m.lastDailyDate === today || m.lastDailyDate === prevDay(today) ? m.currentStreak : 0,
    bestDaily,
    flagSets: PLACES.map(p => part(p, p.codes.filter(c => learned.has(c)).length)),
    gauntletRuns: PLACES.map(p => part(p, runs[p.id]?.completed ? p.codes.length : runs[p.id]?.best ?? 0)),
    gachaSet: id => {
      const set = setById(id)
      if (!set) return { have: 0, need: 0 }
      const p = setProgress(gacha, set)
      return { have: p.have, need: p.total }
    },
  }
}

/** Achievements the save has earned that aren't unlocked yet. Pure. */
export function earned(snap: Snapshot, unlocks: Unlocks = unlocksOf(snap)): string[] {
  const f = factsOf(snap)
  return ACHIEVEMENTS.filter(a => a.check && !unlocks[a.id] && a.check(f)).map(a => a.id)
}

// ── Creator preview (see ./preview.ts) ──────────────────────────────────────
/** The unlocks to show: every achievement while the preview is on
 *  (real unlock times kept), else exactly the save's. */
export function shownUnlocks(unlocks: Unlocks, on: boolean = previewAll()): Unlocks {
  if (!on) return unlocks
  const now = Date.now()
  return Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, unlocks[a.id] ?? now]))
}

// ── This device ─────────────────────────────────────────────────────────────

function readKey(): Unlocks {
  try { return unlocksOf({ [ACHIEVEMENTS_KEY]: localStorage.getItem(ACHIEVEMENTS_KEY) ?? "null" }) } catch { return {} }
}

function record(ids: string[], at = Date.now()): string[] {
  const have = readKey()
  const fresh = ids.filter(id => achievementById(id) && !have[id])
  if (!fresh.length) return []
  for (const id of fresh) have[id] = at
  try { localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(have)) } catch { return [] }
  try { window.dispatchEvent(new CustomEvent(ACHIEVEMENTS_EVENT, { detail: { ids: fresh } })) } catch { /* not a browser */ }
  return fresh
}

/** Unlock what this device's save has earned. The ids just unlocked. */
export function checkAchievements(snap: Snapshot): string[] {
  return record(earned(snap, { ...unlocksOf(snap), ...readKey() }))
}

/** For games: unlock one achievement now (does nothing if it already is). */
export function unlockAchievement(...ids: string[]): void {
  record(ids)
}

/** The owner has every achievement (src/components/OwnerGrants.tsx): unlock
 *  whatever isn't yet, for real, so it syncs to the account and shows on the
 *  public profile. The ids just unlocked (one toast: "… and 42 more"). */
export function unlockAll(): string[] {
  return record(ACHIEVEMENTS.map(a => a.id))
}

/** Every unlock, newest first: the profile's activity list. */
export function activityOf(unlocks: Unlocks): { id: string; at: number }[] {
  return Object.entries(unlocks).map(([id, at]) => ({ id, at })).sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1))
}

// ── The quest log ───────────────────────────────────────────────────────────
// Every achievement and how close it is: under way (nearest to done first),
// not started, and done (newest first). Pure.

export type QuestState = "active" | "todo" | "done"

export interface Quest {
  a: Achievement
  state: QuestState
  /** The meter, whole numbers with 0 ≤ have ≤ need (full once done), or null
   *  for a one-step goal or one with nothing to measure yet. */
  progress: Progress | null
  /** When it unlocked (ms), or null. */
  at: number | null
}

export interface QuestLog { active: Quest[]; todo: Quest[]; done: Quest[] }

/** An achievement's meter, kept in range: never past its goal, never below 0. */
export function progressOf(a: Achievement, f: AchievementFacts): Progress | null {
  let p: Progress | null = null
  try { p = a.progress?.(f) ?? null } catch { return null }
  if (!p) return null
  const need = Math.floor(Number(p.need))
  if (!Number.isFinite(need) || need < 1) return null
  const have = Math.floor(Number(p.have))
  return { ...p, have: Number.isFinite(have) ? Math.min(need, Math.max(0, have)) : 0, need }
}

const ORDER = new Map(ACHIEVEMENTS.map((a, i) => [a.id, i]))
const share = (q: Quest) => (q.progress ? q.progress.have / q.progress.need : 0)

/** Nearest to done first: the larger share, then fewer left, then list order. */
export function byNearest(x: Quest, y: Quest): number {
  const left = (q: Quest) => (q.progress ? q.progress.need - q.progress.have : Infinity)
  return share(y) - share(x) || left(x) - left(y) || (ORDER.get(x.a.id) ?? 0) - (ORDER.get(y.a.id) ?? 0)
}

/** The quest log from the facts and the unlocks. Done means unlocked (or
 *  earned and about to be: a check that passes). */
export function questLog(f: AchievementFacts, unlocks: Unlocks): QuestLog {
  const log: QuestLog = { active: [], todo: [], done: [] }
  for (const a of ACHIEVEMENTS) {
    const p = progressOf(a, f)
    const at = unlocks[a.id] ?? null
    let passed = false
    try { passed = !!a.check?.(f) } catch { /* counts as not yet */ }
    if (at || passed) log.done.push({ a, state: "done", progress: p && { ...p, have: p.need }, at })
    else if (a.shelved) continue // out of play: not a goal
    else if (p && p.have > 0) log.active.push({ a, state: "active", progress: p, at: null })
    else log.todo.push({ a, state: "todo", progress: p, at: null })
  }
  log.active.sort(byNearest)
  log.done.sort((x, y) => (y.at ?? Infinity) - (x.at ?? Infinity) || (ORDER.get(x.a.id) ?? 0) - (ORDER.get(y.a.id) ?? 0))
  return log
}

/** The quest log for a save. */
export function questsOf(snap: Snapshot, unlocks: Unlocks = unlocksOf(snap), today?: string): QuestLog {
  return questLog(factsOf(snap, today), unlocks)
}

/** The next few to look at: those under way, nearest first, then the first not started. */
export function nextQuests(log: QuestLog, n = 3): Quest[] {
  return [...log.active, ...log.todo].slice(0, n)
}

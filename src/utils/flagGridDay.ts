// Flag Grid's day and save, without the grid. Today's card
// (components/FlagGridCard.tsx) reads how far the player got from here, so
// the home screen never loads the rules, the flag tables they read, or the
// daily draw (utils/flagGrid.ts, which re-exports all of this).
//
// No imports: this module is part of the home screen's first load. (The
// card's words come through gridCardText's `tr`, the app's t().)

/** A grid is 3×3. */
export const SIZE = 3
export const CELLS = SIZE * SIZE
/** Guesses a day, a wrong one included: one per square. */
export const GUESSES = CELLS

// The screen keeps the day's game in FLAG_GRID_KEY ({ date, history, ended }:
// ended once the player gives up), and each finished day's score in
// FLAG_GRID_DAYS_KEY ({ "2026-11-30": 412 }); utils/mergeProgress.ts merges both.
export const FLAG_GRID_KEY = "globalio_flaggrid_v1"
export const FLAG_GRID_DAYS_KEY = "globalio_flaggrid_days"

export const GRID_TIME_ZONE = "America/New_York"
const DAY = 86_400_000

/** Today's date in New York ("2026-11-30"): a new grid at midnight there, for everyone. */
export function gridDate(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: GRID_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now)
    const get = (t: string) => parts.find(p => p.type === t)?.value
    const y = get("year"), m = get("month"), d = get("day")
    if (y && m && d) return `${y}-${m}-${d}`
  } catch { /* a browser without time zones */ }
  // New York is five hours behind UTC for most of the year.
  return new Date(now.getTime() - 5 * 3_600_000).toISOString().slice(0, 10)
}

/** The day before a "YYYY-MM-DD" date. */
export function prevDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d) - DAY).toISOString().slice(0, 10)
}

/** Where today's grid stands, for Today's card. */
export interface GridSummary {
  /** Which squares hold a country, in reading order. */
  filled: boolean[]
  filledCount: number
  /** Guesses made, a wrong one included. */
  guesses: number
  left: number
  /** Finished: every square filled, every guess used, or given up. */
  over: boolean
  /** The finished day's rarity score (0–900), when the screen has kept it. */
  score: number | null
}

/** A day's summary from the two saves (raw localStorage strings). Reads a
 *  game the way the screen's readSaved() does, trusting each guess's saved
 *  `ok` instead of judging it again against the grid. Another day's save,
 *  or one that doesn't parse, reads as a fresh grid. */
export function gridSummary(rawSaved: string | null, rawDays: string | null, date: string): GridSummary {
  const filled: (string | null)[] = Array(CELLS).fill(null)
  let guesses = 0
  let ended = false
  try {
    const v = JSON.parse(rawSaved ?? "null") as { date?: unknown; history?: unknown; ended?: unknown } | null
    if (v && v.date === date && Array.isArray(v.history)) {
      const tried = new Set<string>()
      for (const x of v.history as { cell?: unknown; code?: unknown; ok?: unknown }[]) {
        if (guesses >= GUESSES || filled.every(Boolean)) break
        if (!x || !Number.isInteger(x.cell) || (x.cell as number) < 0 || (x.cell as number) >= CELLS || typeof x.code !== "string" || !x.code) continue
        const cell = x.cell as number, code = x.code
        // As the screen: a filled square, a country already in the grid, or the
        // same country tried in the same square again isn't a guess.
        if (filled[cell] || filled.includes(code) || tried.has(`${cell}:${code}`)) continue
        tried.add(`${cell}:${code}`)
        guesses++
        if (x.ok === true) filled[cell] = code
      }
      ended = v.ended === true
    }
  } catch { /* a fresh grid */ }
  const filledCount = filled.filter(Boolean).length
  const left = Math.max(0, GUESSES - guesses)
  const over = ended || left === 0 || filledCount === CELLS
  let score: number | null = null
  if (over) {
    try {
      const days = JSON.parse(rawDays ?? "null") as Record<string, unknown> | null
      const n = days && typeof days === "object" && !Array.isArray(days) ? days[date] : undefined
      if (typeof n === "number" && Number.isFinite(n)) score = n
    } catch { /* no score kept */ }
  }
  return { filled: filled.map(Boolean), filledCount, guesses, left, over, score }
}

/** What Today's card says for a summary: its button word, the line under
 *  the title, and the whole of it for a screen reader. */
/** A translator, t() from src/i18n; the default writes the English. */
export type Tr = (key: string | readonly [string, string], vars?: Record<string, string | number>) => string
const english: Tr = (key, vars = {}) => {
  const text = typeof key === "string" ? key : vars.n === 1 ? key[0] : key[1]
  return text.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all))
}

export function gridCardText(s: GridSummary, t: Tr = english): { action: "Go" | "Continue" | "Done"; line: string; label: string } {
  const squares = t("{n} of {total} squares", { n: s.filledCount, total: CELLS })
  const guesses = t(["{n} guess left", "{n} guesses left"], { n: s.left })
  if (s.over) {
    const rarity = s.score === null ? "" : ` · ${t("Rarity {score}", { score: s.score })}`
    return {
      action: "Done",
      line: `${s.filledCount}/${CELLS}${rarity}`,
      label: s.score === null ? t("Flag Grid: done today, {squares}. See your result", { squares })
        : t("Flag Grid: done today, {squares}, rarity {score}. See your result", { squares, score: s.score }),
    }
  }
  if (s.guesses === 0) {
    return { action: "Go", line: t("A new 3×3 flag puzzle · {n} guesses", { n: GUESSES }), label: t("Flag Grid: today's 3×3 flag puzzle, {n} guesses. Go", { n: GUESSES }) }
  }
  return { action: "Continue", line: `${squares} · ${guesses}`, label: t("Flag Grid: {squares} filled, {guesses}. Continue", { squares, guesses }) }
}

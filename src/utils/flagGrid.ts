// Flag Grid: a daily 3×3 puzzle. Each row and each column has a rule ("Has a
// star", "Africa", "Landlocked"); a square takes a country that fits both its
// row and its column. Nine guesses, a wrong one included, and each country
// once. Everyone gets the same grid on the same day (in New York, where
// Globalio is made).
//
// Every rule knows the countries that certainly fit it (`yes`) and the ones
// that fit by some readings (`maybe`: a colour found only in a coat of arms,
// Turkey for Europe, a sun some people read as an emblem). A guess is right
// when the country fits both rules either way, so a player with a fair
// argument is never marked wrong. Only `yes` countries make a square
// solvable (three at least) and show under Show answers, and a wrong guess is
// explained only by a rule the country fits in no reading at all.
//
// Rarity needs no server: a pick scores by how small its country is next to
// every country that fits its square, by population (data/countryStats.ts).
//
// Pure: no DOM and no storage (components/FlagGridScreen.tsx keeps the game).
// scripts/flaggrid.test.mjs runs three years of grids through it.

import { FLAGS } from "../data/flags"
import { FLAG_ATTRIBS, STRIPES_V, DETAIL_COLORS } from "../data/flagAttribs"
import { FACTS } from "../data/countryFacts"
import { STATS } from "../data/countryStats"
import { seededRandom } from "./prng"
import type { ShareResultInput } from "./resultShare"

// ── Rules ──────────────────────────────────────────────────────────────────

export type CriterionKind = "region" | "colour" | "feature" | "fact"

export interface Criterion {
  id: string
  kind: CriterionKind
  /** The header: "Has a star". */
  label: string
  /** Countries that certainly fit. */
  yes: ReadonlySet<string>
  /** Countries that fit by some readings: accepted, never counted or shown. */
  maybe: ReadonlySet<string>
  /** Why a country that fits in no reading doesn't: "Chad's flag has no star". */
  miss: (name: string) => string
  /** Rules of one family never share a grid: a colour and "No" it, the two population sizes. */
  family: string
  /** How often the daily draw picks it, against 1 for most rules. */
  weight: number
}

const BY_CODE = new Map(FLAGS.map(f => [f.code, f]))
const CODES = FLAGS.map(f => f.code)

/** A country's name as the app writes it ("Côte d'Ivoire"). */
export const countryName = (code: string): string => BY_CODE.get(code)?.name ?? code
/** "Chad's", "Belarus'". */
const of = (name: string) => (name.endsWith("s") ? `${name}'` : `${name}'s`)
/** Population in millions (approximate, data/countryStats.ts). */
export const population = (code: string): number => STATS[code]?.pop ?? 0

const where = (test: (code: string) => boolean) => CODES.filter(test)
const attr = (code: string) => FLAG_ATTRIBS[code]
const details = (code: string) => DETAIL_COLORS[code] ?? []

function rule(id: string, kind: CriterionKind, label: string, yes: Iterable<string>, maybe: Iterable<string>,
  miss: (name: string) => string, opts: { family?: string; weight?: number } = {}): Criterion {
  const y = new Set([...yes].filter(c => BY_CODE.has(c)))
  const m = new Set([...maybe].filter(c => BY_CODE.has(c) && !y.has(c)))
  return { id, kind, label, yes: y, maybe: m, miss, family: opts.family ?? id, weight: opts.weight ?? 1 }
}

const inRegion = (...regions: string[]) => where(c => regions.includes(BY_CODE.get(c)!.region))
const region = (id: string, label: string, yes: string[], maybe: string[], place: string) =>
  rule(id, "region", label, yes, maybe, n => `${n} isn't ${place}`, { weight: 0.9 })

const flagHas = (id: string, label: string, fact: { yes: string[]; maybe?: string[] }, thing: string, weight = 1) =>
  rule(id, "feature", label, fact.yes, fact.maybe ?? [], n => `${of(n)} flag has no ${thing}`, { weight })

const COLOURS = ["red", "white", "blue", "green", "yellow", "black", "orange"] as const
/** The colours a grid can ask the flag NOT to have. */
const NOT_COLOURS = ["red", "blue", "white"] as const

// Coats of arms and other pictures in the middle of a flag that FLAG_ATTRIBS
// doesn't count as an emblem: Zambia's eagle, Zimbabwe's bird, Canada's leaf,
// Brazil's globe, India's wheel, Mozambique's rifle and hoe.
const EMBLEM_MAYBE = ["ZM", "ZW", "KZ", "KG", "DM", "PG", "KI", "LB", "CA", "SA", "BR", "MZ", "AO", "GD", "VU", "BB", "IN", "ER", "TJ", "KR", "TM"]
// Horizontal bands only in part of the flag (South Africa's Y, Antigua's sun
// field, Dominica's cross of stripes).
const HSTRIPES_MAYBE = ["ZA", "AG", "DM"]
// Vertical bands with a serrated or patterned edge, a trapezoid, or a cross of stripes.
const VSTRIPES_MAYBE = ["BH", "QA", "BY", "TM", "KZ", "KW", "DM"]

/** The colours a flag clearly has (FLAG_ATTRIBS) and the ones only in a detail. */
const colourCount = (code: string) => attr(code).colors.length

export const CRITERIA: Criterion[] = [
  // Where: Asia includes the Middle East, which is also a rule of its own;
  // the two never share a grid (one holds the other), nor do the Americas and South America.
  region("europe", "Europe", inRegion("Europe"), ["TR", "GE", "AM", "AZ", "KZ"], "in Europe"),
  region("africa", "Africa", inRegion("Africa"), [], "in Africa"),
  region("asia", "Asia", inRegion("Asia", "Middle East"), ["RU", "EG", "CY"], "in Asia"),
  region("middleeast", "Middle East", inRegion("Middle East"), ["EG", "CY"], "in the Middle East"),
  region("americas", "The Americas", inRegion("Americas"), [], "in the Americas"),
  // (Not France for French Guiana: an overseas region doesn't make the country South American.)
  region("southamerica", "South America", FACTS.southAmerica.yes, FACTS.southAmerica.maybe?.filter(c => c !== "FR") ?? [], "in South America"),
  region("oceania", "Oceania", inRegion("Oceania"), [], "in Oceania"),

  // Colours: FLAG_ATTRIBS's colours for sure; DETAIL_COLORS's (a coat of arms,
  // an outline, a shade between two names) accepted either way.
  ...COLOURS.map(c => rule(c, "colour", `Has ${c}`,
    where(code => attr(code).colors.includes(c)), where(code => details(code).includes(c)),
    n => `${of(n)} flag has no ${c}`, { weight: c === "orange" ? 0.5 : 0.8 })),
  ...NOT_COLOURS.map(c => rule(`no${c}`, "colour", `No ${c}`,
    where(code => !attr(code).colors.includes(c) && !details(code).includes(c)),
    where(code => !attr(code).colors.includes(c) && details(code).includes(c)),
    n => `${of(n)} flag has ${c}`, { family: c, weight: 0.5 })),

  // What's on the flag. Star, crescent and cross come from the hand-checked
  // lists in data/countryFacts.ts, which scripts/data.test.mjs keeps in step
  // with FLAG_ATTRIBS.
  rule("hstripes", "feature", "Horizontal stripes", where(c => attr(c).stripes), HSTRIPES_MAYBE,
    n => `${of(n)} flag has no horizontal stripes`),
  rule("vstripes", "feature", "Vertical stripes", STRIPES_V, VSTRIPES_MAYBE,
    n => `${of(n)} flag has no vertical stripes`, { weight: 0.8 }),
  flagHas("star", "Has a star", FACTS.flagStar, "star"),
  flagHas("crescent", "Has a crescent", FACTS.flagCrescent, "crescent"),
  flagHas("cross", "Has a cross", FACTS.flagCross, "cross"),
  rule("emblem", "feature", "Coat of arms or emblem", where(c => attr(c).emblem), EMBLEM_MAYBE,
    n => `${of(n)} flag has no coat of arms or emblem`, { weight: 1.2 }),
  flagHas("animal", "Has an animal", FACTS.flagAnimal, "animal", 0.8),
  flagHas("sun", "Has a sun", FACTS.flagSun, "sun"),
  flagHas("plant", "Plant or tree", FACTS.flagPlant, "plant or tree", 0.7),
  flagHas("hoist", "Triangle by the pole", FACTS.flagHoistTriangle, "triangle by the pole"),
  flagHas("diagonal", "Diagonal band", FACTS.flagDiagonal, "diagonal band", 0.8),
  // How many colours: FLAG_ATTRIBS's count for sure. A flag whose count goes
  // up with its detail colours fits either way; so does any flag
  // countryFacts.ts lists as two colours.
  rule("twocolours", "feature", "Only two colours",
    where(c => colourCount(c) === 2 && !details(c).length),
    [...where(c => colourCount(c) === 2), ...FACTS.twoColours.yes, ...(FACTS.twoColours.maybe ?? [])],
    n => `${of(n)} flag has more than two colours`, { family: "colours", weight: 0.8 }),
  rule("fourcolours", "feature", "Four or more colours",
    where(c => colourCount(c) >= 4), where(c => colourCount(c) + details(c).length >= 4),
    n => `${of(n)} flag has fewer than four colours`, { family: "colours" }),

  // About the country. Hand-checked lists, and populations (rounded, so a
  // country within a tenth of the line fits either way).
  rule("landlocked", "fact", "Landlocked", FACTS.landlocked.yes, FACTS.landlocked.maybe ?? [],
    n => `${n} has a coastline`, { weight: 0.3 }),
  rule("island", "fact", "Island country", FACTS.island.yes, FACTS.island.maybe ?? [],
    n => `${n} isn't an island country`, { weight: 0.3 }),
  rule("bigpop", "fact", "Over 50 million people", where(c => population(c) >= 55), where(c => population(c) >= 45),
    n => `${n} has fewer than 50 million people`, { family: "population", weight: 0.2 }),
  rule("smallpop", "fact", "Under 1 million people", where(c => population(c) < 0.9), where(c => population(c) < 1.1),
    n => `${n} has more than 1 million people`, { family: "population", weight: 0.2 }),
]

export const criterion = (id: string): Criterion | undefined => CRITERIA.find(c => c.id === id)
/** True when a country fits a rule in any reading. */
export const fits = (c: Criterion, code: string) => c.yes.has(code) || c.maybe.has(code)

// ── The grid ───────────────────────────────────────────────────────────────

export const SIZE = 3
export const CELLS = SIZE * SIZE
/** Guesses a day, a wrong one included: one per square. */
export const GUESSES = CELLS
/** A square needs at least this many sure answers… */
export const MIN_ANSWERS = 3
/** …and takes at most this many countries in all, so it's a puzzle. */
export const MAX_ANSWERS = 25
/** A square with more than this share of the smaller rule's countries is
 *  close to asking one rule twice ("Has a crescent" and "Has red"). */
const NEAR_SAME = 0.85

export interface FlagGrid {
  /** The day it's for, in New York: "2026-11-30". */
  date: string
  rows: Criterion[]
  cols: Criterion[]
}

export const rowOf = (cell: number) => Math.floor(cell / SIZE)
export const colOf = (cell: number) => cell % SIZE
export const rulesOf = (g: FlagGrid, cell: number) => ({ row: g.rows[rowOf(cell)], col: g.cols[colOf(cell)] })

const both = (a: Criterion, b: Criterion, pick: (c: Criterion, code: string) => boolean) =>
  CODES.filter(code => pick(a, code) && pick(b, code))
const sureIn = (c: Criterion, code: string) => c.yes.has(code)
const byPopulation = (a: string, b: string) => population(b) - population(a) || countryName(a).localeCompare(countryName(b))

/** A square's countries, most populous first: `sure` fit both rules for
 *  certain; `all` is every country the square accepts. */
export function cellAnswers(g: FlagGrid, cell: number): { sure: string[]; all: string[] } {
  const { row, col } = rulesOf(g, cell)
  return { sure: both(row, col, sureIn).sort(byPopulation), all: both(row, col, fits).sort(byPopulation) }
}

const pairs = new Map<string, boolean>()
/** Two rules make a good square: solvable, not too wide, not one rule twice. */
function goodSquare(a: Criterion, b: Criterion): boolean {
  const key = `${a.id}|${b.id}`
  let ok = pairs.get(key)
  if (ok === undefined) {
    const sure = both(a, b, sureIn).length
    ok = sure >= MIN_ANSWERS && both(a, b, fits).length <= MAX_ANSWERS && sure <= NEAR_SAME * Math.min(a.yes.size, b.yes.size)
    pairs.set(key, ok)
    pairs.set(`${b.id}|${a.id}`, ok)
  }
  return ok
}

const within = (a: ReadonlySet<string>, b: Criterion) => [...a].every(code => fits(b, code))
/** Two rules may share a grid: different families, and neither holds the
 *  other (Middle East and Asia, Union Jack and Has a cross). */
export const canShare = (a: Criterion, b: Criterion) =>
  a.id !== b.id && a.family !== b.family && !within(a.yes, b) && !within(b.yes, a)

// How many rules of each kind a grid may have: at least two about the flag
// itself, at most two colours (one a "No"), one fact about the country.
const KIND_MAX: Record<CriterionKind, number> = { region: 3, colour: 2, feature: 6, fact: 1 }
const MIN_FEATURES = 2
function kindsOk(list: Criterion[], complete: boolean): boolean {
  const n = (k: CriterionKind) => list.filter(c => c.kind === k).length
  if ((Object.keys(KIND_MAX) as CriterionKind[]).some(k => n(k) > KIND_MAX[k])) return false
  if (list.filter(c => c.id.startsWith("no")).length > 1) return false
  return !complete || n("feature") >= MIN_FEATURES
}

/** Nine different countries, one per square, from each square's sure answers. */
export function solution(rows: Criterion[], cols: Criterion[]): string[] | null {
  const options = rows.flatMap(r => cols.map(c => both(r, c, sureIn)))
  const owner = new Map<string, number>()
  const place = (cell: number, seen: Set<string>): boolean => {
    for (const code of options[cell]) {
      if (seen.has(code)) continue
      seen.add(code)
      const was = owner.get(code)
      if (was === undefined || place(was, seen)) { owner.set(code, cell); return true }
    }
    return false
  }
  for (let cell = 0; cell < options.length; cell++) if (!place(cell, new Set())) return null
  const out: string[] = []
  for (const [code, cell] of owner) out[cell] = code
  return out
}

/** Rules in a random order that favours the heavier ones (weighted shuffle). */
function draw(rng: () => number): Criterion[] {
  return CRITERIA.map(c => ({ c, key: Math.pow(rng(), 1 / c.weight) }))
    .sort((a, b) => b.key - a.key)
    .map(x => x.c)
}

/** Days whose rows are three places, the classic layout, against any rules at all. */
const ALL_PLACES = 0.2
const SMALL_PLACE = 20

/** One try at a grid: three rows that can share a grid (on some days three
 *  places), then the first three rules that make a good square with each. */
function attempt(rng: () => number): { rows: Criterion[]; cols: Criterion[] } | null {
  const order = draw(rng)
  const places = rng() < ALL_PLACES
  const rows: Criterion[] = []
  for (const c of order) {
    // Three big places: with Oceania, South America or the Middle East among
    // them, so few rules fit all three that the same grids would come back.
    if (places && (c.kind !== "region" || c.yes.size < SMALL_PLACE)) continue
    if (rows.length === SIZE) break
    if (rows.every(r => canShare(r, c)) && kindsOk([...rows, c], false)) rows.push(c)
  }
  const cols: Criterion[] = []
  for (const c of order) {
    if (cols.length === SIZE) break
    const all = [...rows, ...cols]
    if (all.includes(c) || !all.every(x => canShare(x, c)) || !rows.every(r => goodSquare(r, c))) continue
    if (kindsOk([...all, c], false)) cols.push(c)
  }
  if (cols.length < SIZE || !kindsOk([...rows, ...cols], true) || !solution(rows, cols)) return null
  // Sometimes the regions (or whatever came first) run across the top.
  return rng() < 0.5 ? { rows, cols } : { rows: cols, cols: rows }
}

const MAX_TRIES = 4000
/** A known-good grid, should a day ever find none (the tests check it never does). */
const FALLBACK = { rows: ["europe", "africa", "asia"], cols: ["star", "hstripes", "emblem"] }

const ids = (g: { rows: Criterion[]; cols: Criterion[] }) => [...g.rows, ...g.cols].map(c => c.id)

const shared = (a: string[], b: string[]) => a.filter(id => b.includes(id)).length
/** How far back a day looks so as not to repeat itself. */
const LOOK_BACK = 7

/** A day's grid. `before` holds the rules of the days before it, the day
 *  before first: at most three of yesterday's, and never five or more of
 *  any one day's in the week before. */
function build(date: string, before: string[][]): { rows: Criterion[]; cols: Criterion[] } {
  for (let i = 0; i < MAX_TRIES; i++) {
    const g = attempt(seededRandom(`flaggrid:${date}:${i}`))
    if (!g) continue
    const mine = ids(g)
    if (before.length && shared(mine, before[0]) > 3) continue
    if (before.some(b => shared(mine, b) >= 5)) continue
    return g
  }
  return { rows: FALLBACK.rows.map(id => criterion(id)!), cols: FALLBACK.cols.map(id => criterion(id)!) }
}

const grids = new Map<string, FlagGrid>()
/** The day's grid: the same for everyone, from the date alone. The days
 *  before it are drawn plainly (without looking back themselves), so a day
 *  never depends on more than a week of dates. */
export function gridFor(date: string): FlagGrid {
  const hit = grids.get(date)
  if (hit) return hit
  const before: string[][] = []
  for (let k = 0, d = date; k < LOOK_BACK; k++) { d = prevDate(d); before.push(ids(build(d, []))) }
  const g = { date, ...build(date, before) }
  if (grids.size > 40) grids.clear()
  grids.set(date, g)
  return g
}

// ── The day ────────────────────────────────────────────────────────────────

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

// ── Playing ────────────────────────────────────────────────────────────────

/** One guess: the square, the country, and whether it fit. */
export interface Guess { cell: number; code: string; ok: boolean }

export interface Progress {
  /** The country in each square, or null. */
  filled: (string | null)[]
  /** Countries already in the grid (each goes in once). */
  used: Set<string>
  left: number
  over: boolean
}

/** Where a game stands. `ended`: the player gave up. */
export function progress(history: Guess[], ended = false): Progress {
  const filled: (string | null)[] = Array(CELLS).fill(null)
  for (const g of history) if (g.ok && !filled[g.cell]) filled[g.cell] = g.code
  const left = Math.max(0, GUESSES - history.length)
  const used = new Set(filled.filter((c): c is string => !!c))
  return { filled, used, left, over: ended || left === 0 || used.size === CELLS }
}

/** Is `code` right for a square? If not, why, in the data's words. */
export function judge(g: FlagGrid, cell: number, code: string): { ok: true } | { ok: false; why: string } {
  const { row, col } = rulesOf(g, cell)
  if (fits(row, code) && fits(col, code)) return { ok: true }
  const name = countryName(code)
  return { ok: false, why: [row, col].filter(c => !fits(c, code)).map(c => `${c.miss(name)}.`).join(" ") }
}

/** How rare a pick is, 1 to 100: where its population ranks among every
 *  country that fits its square, the smallest (and any tied with it)
 *  scoring 100 and the biggest 100 ÷ the number of countries. 0 if it
 *  doesn't fit. */
export function rarity(g: FlagGrid, cell: number, code: string): number {
  const { all } = cellAnswers(g, cell)
  if (!all.includes(code)) return 0
  const smaller = all.filter(c => population(c) < population(code)).length
  return Math.round((100 * (all.length - smaller)) / all.length)
}
/** One line for the result screen saying how rarity works. */
export const RARITY_NOTE = "Rarity: how small your pick is by population, next to every country that fits its square. The smallest scores 100."

/** The day's score: each filled square's rarity, added up (900 at most). */
export function gridScore(g: FlagGrid, history: Guess[]): number {
  return progress(history).filled.reduce((sum, code, cell) => sum + (code ? rarity(g, cell, code) : 0), 0)
}
export const MAX_SCORE = CELLS * 100

/** The Share result: squares filled, score, streak, and a 3×3 of 🟩 (filled)
 *  and ⬜ (empty). Never a country. */
export function gridShare(g: FlagGrid, history: Guess[], streak: number): ShareResultInput {
  const { filled } = progress(history)
  const rows = Array.from({ length: SIZE }, (_, r) =>
    filled.slice(r * SIZE, r * SIZE + SIZE).map(c => (c ? "\u{1F7E9}" : "⬜")).join(""))
  return {
    date: g.date,
    score: filled.filter(Boolean).length,
    total: CELLS,
    details: [`Rarity ${gridScore(g, history)}`, streak > 1 ? `\u{1F525} ${streak}-day streak` : null],
    grid: rows,
  }
}

// ── Saving ─────────────────────────────────────────────────────────────────
// The screen keeps the day's game in FLAG_GRID_KEY ({ date, history, ended }:
// ended once the player gives up), and
// each finished day's score in FLAG_GRID_DAYS_KEY ({ "2026-11-30": 412 });
// utils/mergeProgress.ts merges both.

export const FLAG_GRID_KEY = "globalio_flaggrid_v1"
export const FLAG_GRID_DAYS_KEY = "globalio_flaggrid_days"

export interface Saved { date: string; history: Guess[]; ended?: boolean }

/** The saved game for the grid's day, every guess checked again against the
 *  grid; a fresh game if the save is for another day or doesn't parse. */
export function readSaved(raw: string | null, g: FlagGrid): { history: Guess[]; ended: boolean } {
  const fresh = { history: [], ended: false }
  try {
    const v = JSON.parse(raw ?? "null") as { date?: unknown; history?: unknown; ended?: unknown } | null
    if (!v || v.date !== g.date || !Array.isArray(v.history)) return fresh
    const out: Guess[] = []
    for (const x of v.history as { cell?: unknown; code?: unknown }[]) {
      if (out.length >= GUESSES) break
      if (!x || !Number.isInteger(x.cell) || (x.cell as number) < 0 || (x.cell as number) >= CELLS) continue
      if (typeof x.code !== "string" || !BY_CODE.has(x.code)) continue
      const p = progress(out)
      if (p.over || p.filled[x.cell as number] || p.used.has(x.code)) continue
      // A country tried in a square once is never charged twice there.
      if (out.some(o => o.cell === x.cell && o.code === x.code)) continue
      out.push({ cell: x.cell as number, code: x.code, ok: judge(g, x.cell as number, x.code).ok })
    }
    return { history: out, ended: v.ended === true }
  } catch { return fresh }
}

/** Finished days ({ date: score }) from storage; {} if it doesn't parse. */
export function readDays(raw: string | null): Record<string, number> {
  try {
    const v = JSON.parse(raw ?? "null") as unknown
    if (!v || typeof v !== "object" || Array.isArray(v)) return {}
    return Object.fromEntries(Object.entries(v).filter(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && typeof n === "number" && Number.isFinite(n)))
  } catch { return {} }
}

/** Days finished in a row, up to today (or up to yesterday while today's is unfinished). */
export function streak(days: Record<string, number>, today: string): number {
  let day = today in days ? today : prevDate(today)
  let n = 0
  while (day in days) { n++; day = prevDate(day) }
  return n
}

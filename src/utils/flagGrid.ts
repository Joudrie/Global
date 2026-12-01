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
import { CELLS, GUESSES, SIZE, prevDate } from "./flagGridDay"
import { msg, t } from "../i18n"
import { countryName as localName } from "../i18n/places"

// The day, the sizes and the save keys live in utils/flagGridDay.ts, which
// Today's card reads without loading the rules below.
export { CELLS, FLAG_GRID_DAYS_KEY, FLAG_GRID_KEY, GRID_TIME_ZONE, GUESSES, SIZE, gridDate, prevDate } from "./flagGridDay"

// ── Rules ──────────────────────────────────────────────────────────────────

export type CriterionKind = "region" | "colour" | "feature" | "fact"

export interface Criterion {
  id: string
  kind: CriterionKind
  /** The header: "Has a star" (English, marked with msg(); t() it where it's shown). */
  label: string
  /** Countries that certainly fit. */
  yes: ReadonlySet<string>
  /** Countries that fit by some readings: accepted, never counted or shown. */
  maybe: ReadonlySet<string>
  /** Why a country that fits in no reading doesn't, in the language in use: "Chad's flag has no star". */
  miss: (name: string) => string
  /** Rules of one family never share a grid: a colour and "No" it, the two population sizes. */
  family: string
  /** How often the daily draw picks it, against 1 for most rules. */
  weight: number
}

const BY_CODE = new Map(FLAGS.map(f => [f.code, f]))
const CODES = FLAGS.map(f => f.code)

const englishName = (code: string): string => BY_CODE.get(code)?.name ?? code
/** A country's name in the language in use ("Côte d'Ivoire", "Elfenbeinküste"). */
export const countryName = (code: string): string => localName(code, englishName(code))
/** English writes "Chad's" but "Belarus'": the sentences say "{country}'s", and
 *  this drops the s after a name ending in s. (German puts the name first,
 *  "Belarus: Die Flagge hat keinen Stern", with no 's to drop.) */
const possessive = (text: string) => text.replace(/s's\b/g, "s'")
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
const region = (id: string, label: string, yes: string[], maybe: string[], miss: (name: string) => string) =>
  rule(id, "region", label, yes, maybe, miss, { weight: 0.9 })

const flagHas = (id: string, label: string, fact: { yes: string[]; maybe?: string[] }, miss: (name: string) => string, weight = 1) =>
  rule(id, "feature", label, fact.yes, fact.maybe ?? [], miss, { weight })

const COLOURS = ["red", "white", "blue", "green", "yellow", "black", "orange"] as const
/** The colours a grid can ask the flag NOT to have. */
const NOT_COLOURS = ["red", "blue", "white"] as const
type Colour = typeof COLOURS[number]
type NotColour = typeof NOT_COLOURS[number]
// Each colour rule's header and reason, whole, so every language words them its own way.
const HAS_LABEL: Record<Colour, string> = {
  red: msg("Has red"), white: msg("Has white"), blue: msg("Has blue"), green: msg("Has green"),
  yellow: msg("Has yellow"), black: msg("Has black"), orange: msg("Has orange"),
}
const HAS_NO: Record<Colour, (country: string) => string> = {
  red: country => possessive(t("{country}'s flag has no red", { country })),
  white: country => possessive(t("{country}'s flag has no white", { country })),
  blue: country => possessive(t("{country}'s flag has no blue", { country })),
  green: country => possessive(t("{country}'s flag has no green", { country })),
  yellow: country => possessive(t("{country}'s flag has no yellow", { country })),
  black: country => possessive(t("{country}'s flag has no black", { country })),
  orange: country => possessive(t("{country}'s flag has no orange", { country })),
}
const NO_LABEL: Record<NotColour, string> = { red: msg("No red"), blue: msg("No blue"), white: msg("No white") }
const HAS: Record<NotColour, (country: string) => string> = {
  red: country => possessive(t("{country}'s flag has red", { country })),
  blue: country => possessive(t("{country}'s flag has blue", { country })),
  white: country => possessive(t("{country}'s flag has white", { country })),
}

// Coats of arms and other pictures in the middle of a flag that FLAG_ATTRIBS
// doesn't count as an emblem: Zambia's eagle, Zimbabwe's bird, Canada's leaf,
// Brazil's globe, India's wheel, Mozambique's rifle and hoe, and the ones
// officially called a national emblem: Ethiopia's star disc, Taiwan's white
// sun and the Sun of May (Argentina, Uruguay).
const EMBLEM_MAYBE = ["ZM", "ZW", "KZ", "KG", "DM", "PG", "KI", "LB", "CA", "SA", "BR", "MZ", "AO", "GD", "VU", "BB", "IN", "ER", "TJ", "KR", "TM", "ET", "TW", "AR", "UY"]
// Horizontal bands only in part of the flag (Antigua's sun field, Dominica's
// cross of stripes). South Africa's red and blue bands are a yes (FLAG_ATTRIBS).
const HSTRIPES_MAYBE = ["AG", "DM"]
// Vertical bands with a serrated or patterned edge, a trapezoid, or a cross of stripes.
const VSTRIPES_MAYBE = ["BH", "QA", "BY", "TM", "KZ", "KW", "DM"]

/** The colours a flag clearly has (FLAG_ATTRIBS) and the ones only in a detail. */
const colourCount = (code: string) => attr(code).colors.length

export const CRITERIA: Criterion[] = [
  // Where: Asia includes the Middle East, which is also a rule of its own;
  // the two never share a grid (one holds the other), nor do the Americas and South America.
  region("europe", msg("Europe"), inRegion("Europe"), ["TR", "GE", "AM", "AZ", "KZ"], country => t("{country} isn't in Europe", { country })),
  region("africa", msg("Africa"), inRegion("Africa"), [], country => t("{country} isn't in Africa", { country })),
  region("asia", msg("Asia"), inRegion("Asia", "Middle East"), ["RU", "EG", "CY"], country => t("{country} isn't in Asia", { country })),
  region("middleeast", msg("Middle East"), inRegion("Middle East"), ["EG", "CY"], country => t("{country} isn't in the Middle East", { country })),
  region("americas", msg("The Americas"), inRegion("Americas"), [], country => t("{country} isn't in the Americas", { country })),
  // (Not France for French Guiana: an overseas region doesn't make the country South American.)
  region("southamerica", msg("South America"), FACTS.southAmerica.yes, FACTS.southAmerica.maybe?.filter(c => c !== "FR") ?? [],
    country => t("{country} isn't in South America", { country })),
  region("oceania", msg("Oceania"), inRegion("Oceania"), [], country => t("{country} isn't in Oceania", { country })),

  // Colours: FLAG_ATTRIBS's colours for sure; DETAIL_COLORS's (a coat of arms,
  // an outline, a shade between two names) accepted either way.
  ...COLOURS.map(c => rule(c, "colour", HAS_LABEL[c],
    where(code => attr(code).colors.includes(c)), where(code => details(code).includes(c)),
    HAS_NO[c], { weight: c === "orange" ? 0.5 : 0.8 })),
  ...NOT_COLOURS.map(c => rule(`no${c}`, "colour", NO_LABEL[c],
    where(code => !attr(code).colors.includes(c) && !details(code).includes(c)),
    where(code => !attr(code).colors.includes(c) && details(code).includes(c)),
    HAS[c], { family: c, weight: 0.5 })),

  // What's on the flag. Star, crescent and cross come from the hand-checked
  // lists in data/countryFacts.ts, which scripts/data.test.mjs keeps in step
  // with FLAG_ATTRIBS.
  rule("hstripes", "feature", msg("Horizontal stripes"), where(c => attr(c).stripes), HSTRIPES_MAYBE,
    country => possessive(t("{country}'s flag has no horizontal stripes", { country }))),
  rule("vstripes", "feature", msg("Vertical stripes"), STRIPES_V, VSTRIPES_MAYBE,
    country => possessive(t("{country}'s flag has no vertical stripes", { country })), { weight: 0.8 }),
  flagHas("star", msg("Has a star"), FACTS.flagStar, country => possessive(t("{country}'s flag has no star", { country }))),
  flagHas("crescent", msg("Has a crescent"), FACTS.flagCrescent, country => possessive(t("{country}'s flag has no crescent", { country }))),
  flagHas("cross", msg("Has a cross"), FACTS.flagCross, country => possessive(t("{country}'s flag has no cross", { country }))),
  rule("emblem", "feature", msg("Coat of arms or emblem"), where(c => attr(c).emblem), EMBLEM_MAYBE,
    country => possessive(t("{country}'s flag has no coat of arms or emblem", { country })), { weight: 1.2 }),
  flagHas("animal", msg("Has an animal"), FACTS.flagAnimal, country => possessive(t("{country}'s flag has no animal", { country })), 0.8),
  flagHas("sun", msg("Has a sun"), FACTS.flagSun, country => possessive(t("{country}'s flag has no sun", { country }))),
  flagHas("plant", msg("Plant or tree"), FACTS.flagPlant, country => possessive(t("{country}'s flag has no plant or tree", { country })), 0.7),
  flagHas("hoist", msg("Triangle by the pole"), FACTS.flagHoistTriangle, country => possessive(t("{country}'s flag has no triangle by the pole", { country }))),
  flagHas("diagonal", msg("Diagonal band"), FACTS.flagDiagonal, country => possessive(t("{country}'s flag has no diagonal band", { country })), 0.8),
  // How many colours: FLAG_ATTRIBS's count for sure. A flag whose count goes
  // up with its detail colours fits either way; so does any flag
  // countryFacts.ts lists as two colours.
  rule("twocolours", "feature", msg("Only two colours"),
    where(c => colourCount(c) === 2 && !details(c).length),
    [...where(c => colourCount(c) === 2), ...FACTS.twoColours.yes, ...(FACTS.twoColours.maybe ?? [])],
    country => possessive(t("{country}'s flag has more than two colours", { country })), { family: "colours", weight: 0.8 }),
  rule("fourcolours", "feature", msg("Four or more colours"),
    where(c => colourCount(c) >= 4), where(c => colourCount(c) + details(c).length >= 4),
    country => possessive(t("{country}'s flag has fewer than four colours", { country })), { family: "colours" }),

  // About the country. Hand-checked lists, and populations (rounded, so a
  // country within a tenth of the line fits either way).
  rule("landlocked", "fact", msg("Landlocked"), FACTS.landlocked.yes, FACTS.landlocked.maybe ?? [],
    country => t("{country} has a coastline", { country }), { weight: 0.3 }),
  rule("island", "fact", msg("Island country"), FACTS.island.yes, FACTS.island.maybe ?? [],
    country => t("{country} isn't an island country", { country }), { weight: 0.3 }),
  rule("bigpop", "fact", msg("Over 50 million people"), where(c => population(c) >= 55), where(c => population(c) >= 45),
    country => t("{country} has fewer than 50 million people", { country }), { family: "population", weight: 0.2 }),
  rule("smallpop", "fact", msg("Under 1 million people"), where(c => population(c) < 0.9), where(c => population(c) < 1.1),
    country => t("{country} has more than 1 million people", { country }), { family: "population", weight: 0.2 }),
]

export const criterion = (id: string): Criterion | undefined => CRITERIA.find(c => c.id === id)
/** True when a country fits a rule in any reading. */
export const fits = (c: Criterion, code: string) => c.yes.has(code) || c.maybe.has(code)

// ── The grid ───────────────────────────────────────────────────────────────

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
const byPopulation = (a: string, b: string) => population(b) - population(a) || englishName(a).localeCompare(englishName(b))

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
// gridDate() (today in New York) and prevDate(): utils/flagGridDay.ts.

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

/** Is `code` right for a square? If not, why, in the data's words (in the language in use). */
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
export const RARITY_NOTE = msg("Rarity: how small your pick is by population, next to every country that fits its square. The smallest scores 100.")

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
// The screen keeps the day's game in FLAG_GRID_KEY and each finished day's
// score in FLAG_GRID_DAYS_KEY (both in utils/flagGridDay.ts, with their shapes);
// utils/mergeProgress.ts merges both.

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

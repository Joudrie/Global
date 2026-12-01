// Connections: the rules, with no DOM. Ported from the ConnecSeans game.js.
//
// A puzzle is { groups: [{ name, why, tiles: [4] } x4] }, groups ordered
// easiest to hardest; the order sets each group's colour. A tile is one
// country shown one way (its name, capital, flag or local name; see
// connectionsTiles.ts), and every tile in a group is the same kind.
//
// The engine works on tile ids ("capital:AT"): guesses, history and hints
// are lists of ids, so saved progress is plain strings.
import { t } from "../i18n"

export type TileKind = "country" | "capital" | "flag" | "native"
export interface Tile { kind: TileKind; code: string; label?: string }
export interface Group { name: string; why: string; tiles: Tile[] }
export interface Puzzle { groups: Group[] }

export const SIZE = 4
export const MISTAKES = 6
export const HINTS = 3
const MAX_TEXT = 120
const KIND_SET = new Set<string>(["country", "capital", "flag", "native"])

export type CheckResult =
  | { result: "correct"; group: number }
  | { result: "one-away" | "wrong" | "repeat" }

export interface GameState {
  solved: number[]
  mistakes: number
  left: number
  won: boolean
  lost: boolean
  over: boolean
}

const clean = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim()

export const tileId = (t: Tile) => `${t.kind}:${t.code}`
export const ids = (p: Puzzle) => p.groups.flatMap(g => g.tiles.map(tileId))
export function tileById(p: Puzzle, id: string): Tile | undefined {
  for (const g of p.groups) for (const t of g.tiles) if (tileId(t) === id) return t
  return undefined
}

// Every structural problem with a puzzle, as sentences. Empty = playable.
// (What the tiles say is checked by connectionsTiles.tileProblems.)
export function problems(p: Puzzle): string[] {
  const out: string[] = []
  if (!p || !Array.isArray(p.groups) || p.groups.length !== SIZE) return ["A puzzle needs exactly four groups."]
  const seen = new Map<string, number>()
  p.groups.forEach((g, i) => {
    const n = i + 1
    if (!clean(g.name)) out.push(`Group ${n} needs a connection.`)
    if (clean(g.name).length > MAX_TEXT) out.push(`Group ${n}'s connection is over ${MAX_TEXT} characters.`)
    if (!clean(g.why)) out.push(`Group ${n} needs a why.`)
    if (clean(g.why).length > MAX_TEXT * 2) out.push(`Group ${n}'s why is over ${MAX_TEXT * 2} characters.`)
    const tiles = Array.isArray(g.tiles) ? g.tiles : []
    if (tiles.length !== SIZE) out.push(`Group ${n} needs four tiles.`)
    if (tiles.some(t => !t || !KIND_SET.has(t.kind) || !clean(t.code))) { out.push(`Group ${n} has a tile with no kind or country.`); return }
    if (new Set(tiles.map(t => t.kind)).size > 1) out.push(`Group ${n} mixes kinds of tile; a group is all one kind.`)
    tiles.forEach(t => {
      const k = tileId(t)
      if (seen.has(k) && seen.get(k) !== n) out.push(`${k} is in two groups; every tile has to be different.`)
      else if (seen.has(k)) out.push(`${k} is in group ${n} twice.`)
      seen.set(k, n)
    })
  })
  return [...new Set(out)]
}

export function shuffle<T>(list: T[], rand: () => number = Math.random): T[] {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const groupOf = (p: Puzzle, id: string) => p.groups.findIndex(g => g.tiles.some(t => tileId(t) === id))
export const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.slice().sort().join("\n") === b.slice().sort().join("\n")

// Guess four tiles (ids), given the guesses so far ([[id x4], ...]).
export function check(p: Puzzle, pick: string[], history: string[][] = []): CheckResult {
  if (pick.length !== SIZE) throw new Error("Pick four tiles.")
  if (history.some(h => sameSet(h, pick))) return { result: "repeat" }
  const counts = new Map<number, number>()
  pick.forEach(w => { const g = groupOf(p, w); counts.set(g, (counts.get(g) || 0) + 1) })
  const [[group, most]] = [...counts].sort((a, b) => b[1] - a[1])
  if (most === SIZE) return { result: "correct", group }
  return { result: most === SIZE - 1 ? "one-away" : "wrong" }
}

// Replay a guess history: which groups are solved (in the order found),
// mistakes made, and whether the game is over.
export function state(p: Puzzle, history: string[][]): GameState {
  const solved: number[] = []
  let mistakes = 0
  const past: string[][] = []
  for (const pick of history) {
    if (solved.length === SIZE || mistakes >= MISTAKES) break
    const r = check(p, pick, past)
    past.push(pick)
    if (r.result === "correct") solved.push(r.group)
    else if (r.result !== "repeat") mistakes++
  }
  const won = solved.length === SIZE
  const lost = !won && mistakes >= MISTAKES
  return { solved, mistakes, left: MISTAKES - mistakes, won, lost, over: won || lost }
}

// The guesses that counted (repeats left out), as group indexes per tile.
export function rows(p: Puzzle, history: string[][]): number[][] {
  const past: string[][] = []
  const out: number[][] = []
  for (const pick of history) {
    if (check(p, pick, past).result === "repeat") continue
    past.push(pick)
    out.push(pick.map(w => groupOf(p, w)))
  }
  return out
}

// ── Hints ────────────────────────────────────────────────────────────────
// Up to HINTS per puzzle, free (they never cost a mistake). The first hint
// names the easiest unsolved group; the next two each mark one of its
// tiles. If that group gets solved in between, the next hint starts over
// on the easiest group still unsolved.
export interface Hint { group: number; word?: string }

export function nextHint(p: Puzzle, history: string[][], hints: Hint[]): Hint | null {
  const s = state(p, history)
  if (s.over || hints.length >= HINTS) return null
  const open = [0, 1, 2, 3].filter(g => !s.solved.includes(g))
  const last = hints[hints.length - 1]
  const group = last && open.includes(last.group) ? last.group : open[0]
  if (!hints.some(h => h.group === group && !h.word)) return { group }
  const marked = new Set(hints.filter(h => h.group === group && h.word).map(h => h.word!))
  const word = p.groups[group].tiles.map(tileId).find(w => !marked.has(w))
  return word ? { group, word } : null
}

// Keep only well-formed hints for this puzzle (they come back from storage).
export function validHints(p: Puzzle, raw: unknown): Hint[] {
  if (!Array.isArray(raw)) return []
  const out: Hint[] = []
  for (const h of raw.slice(0, HINTS)) {
    const g = (h as Hint)?.group, w = (h as Hint)?.word
    if (!Number.isInteger(g) || g < 0 || g >= SIZE) break
    if (w !== undefined && groupOf(p, String(w)) !== g) break
    out.push(w === undefined ? { group: g } : { group: g, word: String(w) })
  }
  return out
}

// Saved guesses, kept only if every pick is four different tiles of this
// puzzle (anything else came from another puzzle or an older format).
export function validHistory(p: Puzzle, raw: unknown): string[][] {
  if (!Array.isArray(raw)) return []
  const all = new Set(ids(p))
  const out: string[][] = []
  for (const pick of raw) {
    if (!Array.isArray(pick) || pick.length !== SIZE || new Set(pick).size !== SIZE) return []
    if (!pick.every(w => typeof w === "string" && all.has(w))) return []
    out.push(pick.slice())
  }
  return out
}

// One row of colour squares per guess, as in the original's share text.
const SQUARES = ["\u{1F7E8}", "\u{1F7E9}", "\u{1F7E6}", "\u{1F7EA}"]
export function shareText(p: Puzzle, history: string[][], title: string, url?: string, hints = 0): string {
  const s = state(p, history)
  const summary = s.won
    ? (!hints ? t(["Solved with {n} mistake, no hints", "Solved with {n} mistakes, no hints"], { n: s.mistakes })
      : hints === 1 ? t(["Solved with {n} mistake, 1 hint", "Solved with {n} mistakes, 1 hint"], { n: s.mistakes })
      : t(["Solved with {n} mistake, {hints} hints", "Solved with {n} mistakes, {hints} hints"], { n: s.mistakes, hints }))
    : (!hints ? t("Found {n} of {size} groups, no hints", { n: s.solved.length, size: SIZE })
      : hints === 1 ? t("Found {n} of {size} groups, 1 hint", { n: s.solved.length, size: SIZE })
      : t("Found {n} of {size} groups, {hints} hints", { n: s.solved.length, size: SIZE, hints }))
  const grid = rows(p, history).map(r => r.map(g => SQUARES[g]).join(""))
  return [title, summary, ...grid, url].filter(Boolean).join("\n")
}

// ── Daily pick ─────────────────────────────────────────────────────────────
// Puzzle #1 is on the epoch; one new puzzle per local calendar day, wrapping
// after the last. Dates are "YYYY-MM-DD" (prng.todayString), read as UTC so
// daylight-saving changes can't shift the count.
export const EPOCH = "2026-09-29"
const DAY = 86_400_000
const utc = (d: string) => { const [y, m, dd] = d.split("-").map(Number); return Date.UTC(y, m - 1, dd) }

export function daysSinceEpoch(date: string): number {
  return Math.round((utc(date) - utc(EPOCH)) / DAY)
}

// From SLOW_FROM on, Connections is in beta: one puzzle runs for PERIOD_DAYS
// (two weeks) instead of one day while the categories are tuned. The running
// number carries on, so the puzzle that was on that day simply stays on.
export const SLOW_FROM = "2026-11-27"
export const PERIOD_DAYS = 14
const fromDays = (days: number) => new Date(utc(EPOCH) + days * DAY).toISOString().slice(0, 10)

/** The running puzzle number (0-based, before wrapping) for `date`. */
export function puzzleNumber(date: string): number {
  const d = daysSinceEpoch(date), s = daysSinceEpoch(SLOW_FROM)
  return d < s ? d : s + Math.floor((d - s) / PERIOD_DAYS)
}

/** The first day of the puzzle that is on at `date`. Saved progress and the
 *  tile order are keyed by it, so they last the whole two weeks. */
export function puzzleStart(date: string): string {
  const d = daysSinceEpoch(date), s = daysSinceEpoch(SLOW_FROM)
  return fromDays(d < s ? d : s + Math.floor((d - s) / PERIOD_DAYS) * PERIOD_DAYS)
}

/** The day the next puzzle arrives. */
export function nextPuzzleDate(date: string): string {
  const d = daysSinceEpoch(date), s = daysSinceEpoch(SLOW_FROM)
  return fromDays(d < s ? d + 1 : s + (Math.floor((d - s) / PERIOD_DAYS) + 1) * PERIOD_DAYS)
}

/** Index (0-based) of the puzzle for `date` among `count` puzzles. */
export function puzzleIndex(date: string, count: number): number {
  const n = puzzleNumber(date)
  return ((n % count) + count) % count
}

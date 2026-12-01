// Flag Studio's Daily Design Brief: one small design challenge a day, the
// same for everyone. Each day (in New York, where Globalio is made) picks a
// theme ("A flag for a seaside town") and two or three rules the design can
// be checked against ("Add waves", "Use exactly 3 colours"). Solo: no votes,
// no server; a finished brief is kept on the device (and synced with the
// player's account) as the day it was done.
//
// Pure apart from the storage at the end, with no DOM and no Flag Studio
// code, so Today's card can show the brief without loading the studio. The
// checks themselves are in designBriefCheck.ts (studio only); the card opens
// the studio through briefEvent.ts. scripts/flagstudio.test.mjs runs three
// years of briefs through both; scripts/studio/brief.mjs plays one through.

import { BRIEF_THEMES, SYMBOL_RULES, COLOUR_RULES, LAYOUT_INFO } from "../data/designBriefs"
import type { BriefTheme, ColourFamily, LayoutId, SymbolRuleId } from "../data/designBriefs"
import { seededRandom, shuffleWithRng } from "./prng"
import { t, lang, locale } from "../i18n"

export type { BriefTheme }

/** One rule of a brief. `symbols` and `layers` are both "keep it simple",
 *  so a brief has at most one of them. */
export type BriefRule =
  | { kind: "layout"; id: LayoutId }
  | { kind: "symbol"; id: SymbolRuleId }
  | { kind: "place"; at: "hoist" | "corner" }
  | { kind: "colours"; n: 2 | 3 }
  | { kind: "colour"; family: ColourFamily }
  | { kind: "symbols"; max: 0 | 1 }
  | { kind: "layers"; max: 3 | 4 }
  | { kind: "shape"; ratio: 1 | 2 }

export interface Brief {
  /** The day it's for, in New York: "2026-11-30". */
  date: string
  theme: BriefTheme
  /** Two or three, in reading order (layout, symbol, where it goes, colours, the rest). */
  rules: BriefRule[]
  /** The blank layout "Start this brief" lays down: one the brief can be met from. */
  start: LayoutId
}

// ── The day ────────────────────────────────────────────────────────────────

export const BRIEF_TIME_ZONE = "America/New_York"
const DAY = 86_400_000

/** Today's date in New York ("2026-11-30"): a new brief at midnight there, for everyone. */
export function briefDate(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: BRIEF_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now)
    const get = (t: string) => parts.find(p => p.type === t)?.value
    const y = get("year"), m = get("month"), d = get("day")
    if (y && m && d) return `${y}-${m}-${d}`
  } catch { /* a browser without time zones */ }
  // New York is five hours behind UTC for most of the year.
  return new Date(now.getTime() - 5 * 3_600_000).toISOString().slice(0, 10)
}

const ymd = (date: string): [number, number, number] => {
  const [y, m, d] = date.split("-").map(Number)
  return [y, m, d]
}
/** Days since 1 January 1970 for a "YYYY-MM-DD" date. */
export const dayNumber = (date: string) => { const [y, m, d] = ymd(date); return Math.floor(Date.UTC(y, m - 1, d) / DAY) }
/** The day before a "YYYY-MM-DD" date. */
export const prevDate = (date: string) => { const [y, m, d] = ymd(date); return new Date(Date.UTC(y, m - 1, d) - DAY).toISOString().slice(0, 10) }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** "2026-11-30" → "Nov 30" (German "30. Nov."). */
export const briefDay = (date: string) => {
  const [y, m, d] = ymd(date)
  if (lang() !== "en") {
    // One piece ("1. Dez."): a no-break space, so a narrow line never splits the date.
    try { return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale(), { day: "numeric", month: "short", timeZone: "UTC" }).replace(/ /g, "\u00a0") } catch { /* below */ }
  }
  return `${MONTHS[m - 1] ?? ""} ${d}`
}

// ── The theme ──────────────────────────────────────────────────────────────
// Every theme once per cycle (as many days as there are themes), in an order
// shuffled for that cycle; a theme from the end of one cycle never comes back
// in the first week of the next. So the same theme is never seen twice in a week.

const SPACING = 7
const rawOrder = (cycle: number) => shuffleWithRng(BRIEF_THEMES, seededRandom(`flag-brief-themes:${cycle}`))
const orders = new Map<number, BriefTheme[]>()
function cycleOrder(cycle: number): BriefTheme[] {
  const hit = orders.get(cycle)
  if (hit) return hit
  const order = rawOrder(cycle)
  // The fix below only moves themes within the first SPACING days and the
  // middle, never the last SPACING, so the cycle before's tail is its raw one.
  const recent = new Set(rawOrder(cycle - 1).slice(-SPACING))
  for (let i = 0; i < SPACING; i++) {
    if (!recent.has(order[i])) continue
    const j = order.findIndex((t, k) => k >= SPACING && k < order.length - SPACING && !recent.has(t))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (orders.size > 8) orders.clear()
  orders.set(cycle, order)
  return order
}

/** The day's theme: the same for everyone on that day. */
export function themeFor(date: string): BriefTheme {
  const day = dayNumber(date), n = BRIEF_THEMES.length
  const cycle = Math.floor(day / n)
  return cycleOrder(cycle)[day - cycle * n]
}

// ── The rules ──────────────────────────────────────────────────────────────

type Category = "layout" | "symbol" | "place" | "colours" | "colour" | "simple" | "shape"
const categoryOf = (r: BriefRule): Category => (r.kind === "symbols" || r.kind === "layers" ? "simple" : r.kind)

/** The layouts a brief can ask for (the two left are only ever started from). */
export const LAYOUT_RULES = (Object.keys(LAYOUT_INFO) as LayoutId[]).filter(id => LAYOUT_INFO[id].text)
const SYMBOL_IDS = Object.keys(SYMBOL_RULES) as SymbolRuleId[]
const FAMILIES = Object.keys(COLOUR_RULES) as ColourFamily[]
// Where "Start this brief" looks when neither the brief nor its theme says.
const START_ORDER: LayoutId[] = ["tricolour-h", "bicolour", "nordic", "triangle", "canton", "tricolour-v", "diagonal", "quartered", "plain", "border", "disc", "cross", "saltire", "stripes"]

type Weighted<T> = { item: T; w: number }
function pick<T>(list: Weighted<T>[], r: () => number): Weighted<T> {
  const total = list.reduce((a, x) => a + x.w, 0)
  let at = r() * total
  for (const x of list) { at -= x.w; if (at < 0) return x }
  return list[list.length - 1]
}

function candidates(cat: Category, theme: BriefTheme): Weighted<BriefRule>[] {
  switch (cat) {
    case "symbol": return SYMBOL_IDS.map(id => ({ item: { kind: "symbol", id }, w: theme.symbols.includes(id) ? 12 : id === "emblem" ? 0.5 : 1 }))
    case "layout": return LAYOUT_RULES.map(id => ({ item: { kind: "layout", id }, w: theme.layouts.includes(id) ? 8 : 1 }))
    case "colours": return [{ item: { kind: "colours", n: 2 }, w: 1 }, { item: { kind: "colours", n: 3 }, w: 1 }]
    case "colour": return FAMILIES.map(family => ({ item: { kind: "colour", family }, w: theme.colours.includes(family) ? 10 : 1 }))
    case "simple": return [
      { item: { kind: "symbols", max: 0 }, w: 1 }, { item: { kind: "symbols", max: 1 }, w: 1 },
      { item: { kind: "layers", max: 3 }, w: 0.7 }, { item: { kind: "layers", max: 4 }, w: 1 },
    ]
    case "place": return [{ item: { kind: "place", at: "hoist" }, w: 1 }, { item: { kind: "place", at: "corner" }, w: 1 }]
    case "shape": return [{ item: { kind: "shape", ratio: 1 }, w: 1 }, { item: { kind: "shape", ratio: 2 }, w: 1 }]
  }
}
// How often each kind of rule joins the first one.
const CATEGORIES: Weighted<Category>[] = [
  { item: "colours", w: 3 }, { item: "colour", w: 3 }, { item: "symbol", w: 3 }, { item: "layout", w: 2.5 },
  { item: "simple", w: 1.5 }, { item: "place", w: 1.5 }, { item: "shape", w: 1 },
]
const READING_ORDER: Category[] = ["layout", "symbol", "place", "colours", "colour", "simple", "shape"]

/** A way to meet every rule at once: a layout to start from (the brief's own,
 *  else its theme's, else any) and how many symbols to add. Null when the
 *  rules contradict each other ("No symbols" with "Add a star", three colours
 *  on a two-piece layout with no symbols, five stripes in four layers). */
export function briefPlan(rules: BriefRule[], theme?: Pick<BriefTheme, "layouts">): { start: LayoutId; symbols: number } | null {
  const layout = rules.find(r => r.kind === "layout")
  const order = layout ? [layout.id] : [...new Set([...(theme?.layouts ?? []), ...START_ORDER])]
  const need = rules.some(r => r.kind === "symbol" || r.kind === "place") ? 1 : 0
  const most = rules.reduce((m, r) => (r.kind === "symbols" ? Math.min(m, r.max) : m), 2)
  const layers = rules.reduce((m, r) => (r.kind === "layers" ? Math.min(m, r.max) : m), Infinity)
  const colours = rules.find(r => r.kind === "colours")?.n
  for (const start of order) {
    const parts = LAYOUT_INFO[start].parts
    for (let s = need; s <= most; s++) {
      // Each piece and symbol is at most one colour of its own.
      if (parts + s > layers || (colours !== undefined && colours > parts + s)) continue
      return { start, symbols: s }
    }
  }
  return null
}

/** Whether the blank layout "Start this brief" lays down meets every rule
 *  already: such a brief would be done before it began. */
export function metAtStart(rules: BriefRule[], start: LayoutId): boolean {
  const info = LAYOUT_INFO[start]
  return rules.every(r => {
    switch (r.kind) {
      case "layout": case "symbols": return true
      case "colours": return new Set(info.families).size === r.n
      case "colour": return info.families.includes(r.family)
      case "layers": return info.parts <= r.max
      default: return false // a symbol, where it goes, the flag's shape: never there at the start
    }
  })
}

/** One day's brief, leaving out the rules the days before it asked for. */
function makeBrief(date: string, recent: Set<string>): Brief {
  const theme = themeFor(date)
  const r = seededRandom(`flag-brief:${date}`)
  const want = r() < 0.5 ? 2 : 3
  const rules: BriefRule[] = []
  const add = (cat: Category) => {
    let pool = candidates(cat, theme).filter(c => !recent.has(ruleKey(c.item)))
    while (pool.length) {
      const c = pick(pool, r)
      pool = pool.filter(x => x !== c)
      const next = [...rules, c.item]
      const plan = briefPlan(next, theme)
      if (!plan || (next.length === want && metAtStart(next, plan.start))) continue
      rules.push(c.item)
      return
    }
  }
  // The main idea first: something to draw (a symbol) or a shape to draw on.
  const first: Category = r() < 0.65 ? "symbol" : "layout"
  add(first)
  let cats = CATEGORIES.filter(c => c.item !== first)
  while (rules.length < want && cats.length) {
    const c = pick(cats, r)
    cats = cats.filter(x => x !== c)
    add(c.item)
  }
  rules.sort((a, b) => READING_ORDER.indexOf(categoryOf(a)) - READING_ORDER.indexOf(categoryOf(b)))
  return { date, theme, rules, start: briefPlan(rules, theme)!.start }
}

// No rule two days running, or three: each day leaves out the rules of the
// two days before it. So the briefs are made in runs of RUN days, one after
// another, and a run's first two days stand alone; the last two days of the
// run before leave out their rules instead (they're quick to make: they look
// at nothing before them). Any day costs at most a run's worth of briefs to
// make, and they're kept, so a run of days in order costs one each.
const RUN = 64
const made = new Map<number, Brief>()
const dateOf = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)
const keysOf = (b: Brief) => b.rules.map(ruleKey)

/** The brief for a day: the same for everyone, whenever and in whatever order it's asked for.
 *  Its theme's title and name are in the language in use (Today's card shows
 *  them as they come); everything that picks or checks the brief goes by ids. */
export function briefFor(date: string): Brief {
  const b = briefOf(date)
  return lang() === "en" ? b : { ...b, theme: { ...b.theme, title: t(b.theme.title), name: t(b.theme.name) } }
}

function briefOf(date: string): Brief {
  const day = dayNumber(date)
  const hit = made.get(day)
  if (hit) return hit
  const start = Math.floor(day / RUN) * RUN
  // The next run's first two days, which the end of this one keeps clear of.
  const next0 = () => makeBrief(dateOf(start + RUN), new Set())
  const next = (k: number) => (k === 0 ? [next0()] : [next0(), makeBrief(dateOf(start + RUN + 1), new Set(keysOf(next0())))]).flatMap(keysOf)
  if (made.size > 2 * RUN) made.clear()
  const run: Brief[] = []
  for (let d = start; d <= day; d++) {
    let b = made.get(d)
    if (!b) {
      const p = d - start
      const recent = new Set([...run.slice(-2).flatMap(keysOf), ...(p === RUN - 2 ? next(0) : p === RUN - 1 ? next(1) : [])])
      made.set(d, (b = makeBrief(dateOf(d), recent)))
    }
    run.push(b)
  }
  return run[run.length - 1]
}

/** A rule in words, and where in the studio to meet it. */
export function ruleText(rule: BriefRule): { text: string; where: string } {
  switch (rule.kind) {
    case "layout": return { text: LAYOUT_INFO[rule.id].text ? t(LAYOUT_INFO[rule.id].text!) : rule.id, where: t("Templates tab → Start from a layout") }
    case "symbol": return { text: t(SYMBOL_RULES[rule.id].text), where: t(SYMBOL_RULES[rule.id].where) }
    // New symbols land in the middle, so neither of these is met by adding one.
    case "place": return rule.at === "hoist"
      ? { text: t("Put a symbol near the hoist, the left side"), where: t("Drag it on the flag") }
      : { text: t("Put a symbol in the top-left corner"), where: t("Drag it on the flag") }
    case "colours": return { text: t("Use exactly {n} colours", { n: rule.n }), where: t("The colour strip counts them") }
    case "colour": return { text: t(COLOUR_RULES[rule.family]), where: t("Tap a piece, then pick a colour") }
    case "symbols": return rule.max === 0
      ? { text: t("No symbols at all"), where: t("Only shapes and colours") }
      : { text: t("One symbol at most"), where: t("Layers lists them") }
    case "layers": return { text: t("No more than {n} layers in all", { n: rule.max }), where: t("The Layers tab counts them") }
    case "shape": return rule.ratio === 1
      ? { text: t("Make it square, 1:1"), where: t("Edit → Flag shape") }
      : { text: t("Make it long, 1:2"), where: t("Edit → Flag shape") }
  }
}

/** A short, stable name for a rule ("symbol:waves"), for keys and tests. */
export const ruleKey = (rule: BriefRule): string => {
  switch (rule.kind) {
    case "layout": case "symbol": return `${rule.kind}:${rule.id}`
    case "place": return `place:${rule.at}`
    case "colours": return `colours:${rule.n}`
    case "colour": return `colour:${rule.family}`
    case "symbols": case "layers": return `${rule.kind}:${rule.max}`
    case "shape": return `shape:${rule.ratio}`
  }
}

// ── Sharing ────────────────────────────────────────────────────────────────

/** The studio with the brief open. One literal with its origin, like
 *  resultShare.ts's links, so the test site's build leaves it pointing here. */
export const BRIEF_LINK = "https://globalio.app/?play=flagstudio&brief=1"
/** Longest share text that still carries the flag's own link. */
export const BRIEF_SHARE_MAX = 1000

/** "🎨 Globalio Flag Brief · Nov 30: A flag for a seaside town ✅✅✅" and the
 *  link to the brief; with the flag's own link too when the whole text stays
 *  under BRIEF_SHARE_MAX. Words only: no picture. */
export function briefShareText(brief: Brief, designUrl?: string | null): string {
  const head = `\u{1F3A8} ${t("Globalio Flag Brief · {day}: {title}", { day: briefDay(brief.date), title: brief.theme.title })} ${"✅".repeat(brief.rules.length)}`
  const full = designUrl ? [head, t("My flag: {url}", { url: designUrl }), BRIEF_LINK].join("\n") : ""
  return full && full.length <= BRIEF_SHARE_MAX ? full : [head, BRIEF_LINK].join("\n")
}

// ── Done, and in a row ─────────────────────────────────────────────────────
// The days a brief was done, as a list of dates. It merges by union
// (src/utils/mergeProgress.ts), so a day done on any device stays done.

export const BRIEFS_KEY = "globalio_flag_briefs"
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)

export function readBriefsDone(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(BRIEFS_KEY) ?? "[]")
    return Array.isArray(v) ? v.filter(isDay) : []
  } catch { return [] }
}

/** Mark a day's brief done; returns every day done, oldest first. */
export function markBriefDone(date: string): string[] {
  const list = [...new Set([...readBriefsDone(), date])].sort()
  try { localStorage.setItem(BRIEFS_KEY, JSON.stringify(list)) } catch { /* private mode or full: it still shows as done here */ }
  return list
}

/** Briefs done on consecutive days up to `today`. A run that reached
 *  yesterday still counts while today's is waiting to be done. */
export function briefStreak(done: Iterable<string>, today: string): number {
  const days = new Set(done)
  let day = days.has(today) ? today : prevDate(today)
  let n = 0
  while (days.has(day) && n <= days.size) { n++; day = prevDate(day) }
  return n
}

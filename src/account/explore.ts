// Explore: the public gallery and leaderboard of flags players made in Flag
// Studio. A player posts one flag a week, on purpose (Flag Studio → Export →
// Post to Explore); anyone can browse This week, All time and Newest, signed
// in or not; signed-in players like and report flags.
//
// The database side is supabase/migrations/20261129100000_explore.sql: eight
// functions (post_flag, explore, my_explore, like_flag, report_flag,
// remove_flag, and moderate_flag and explore_reported for the owner). Until
// the owner runs supabase/explore-setup.sql those calls fail with "function
// not found" (PGRST202, a 404). Explore then shows example flags, clearly
// labelled. One failed request says so: calls made meanwhile wait for its
// answer, and none are made for the rest of the page load. The tab also notes
// it for a few minutes (RECHECK_MS), so reloading or coming back from a
// content page shows the examples without asking again; after that the next
// page load asks once more, so Explore switches itself on soon after the SQL
// is run (at once in a new tab).
//
// Weeks run Monday to Sunday in New York time (the owner's), on the server
// and here. A posted flag is a share code with no name, motto or nation facts
// (src/utils/flagStudio.ts → encodeDesign), holding only what Flag Studio
// writes: the database checks every part of it, and designProblem below
// checks the same here first. Codes read back are stripped again here,
// whatever the server sent.
//
// No page code here: the account service (src/account/service.ts) passes in
// the Supabase client, and tests pass a fake one. Nothing about flags or
// players is kept in storage, only that note (sessionStorage, this tab only).
import type { SupabaseClient } from "@supabase/supabase-js"
import { readPicture, DESIGN_CODE_MAX, hasUpload } from "../profile/public"
import type { PublicPicture } from "../profile/public"
import { t, msg, lang, locale } from "../i18n"

export type ExploreSort = "week" | "all" | "new"
export const SORTS: { id: ExploreSort; label: string }[] = [
  { id: "week", label: msg("This week") },
  { id: "all", label: msg("All time") },
  { id: "new", label: msg("Newest") },
]
export const PAGE_SIZE = 24
/** Weeks start on Monday at midnight here (the owner's time zone). */
export const TIME_ZONE = "America/New_York"
/** The owner's username: only that profile can moderate (the database checks). */
export const ADMIN_USERNAME = "sean"
export const REPORTS_TO_HIDE = 3
export const LIKES_A_DAY = 200
export const REPORTS_A_DAY = 20

export interface ExplorePost {
  id: number
  /** A share code with no name, motto or nation facts. */
  design: string
  username: string
  /** The author's picture and badge: only when their profile is public. */
  picture: PublicPicture | null
  badge: string | null
  likes: number
  createdAt: string
  /** You liked it (always false signed out). */
  liked: boolean
  /** You posted it. */
  mine: boolean
  /** The author's profile is public, so it can be opened. */
  publicProfile: boolean
}

export interface MyPost {
  id: number
  design: string
  /** The Monday its week started ("2026-11-23"). */
  week: string
  createdAt: string
  likes: number
  /** Hidden by reports or by Globalio. */
  hidden: boolean
  /** Taken down by you. */
  removed: boolean
}

export interface MyExplore {
  /** This week's Monday, by the server's clock. */
  week: string
  canPost: boolean
  /** When the next week starts (an ISO time). */
  nextPostAt: string | null
  posts: MyPost[]
}

export interface ReportedPost {
  id: number
  design: string
  username: string | null
  likes: number
  reports: number
  /** Reports since the owner last hid or showed it. */
  newReports: number
  hidden: boolean
  reviewed: boolean
  createdAt: string
}

// ── Errors ──────────────────────────────────────────────────────────────────

export type ExploreErrorKind =
  | "unavailable" | "offline" | "signed_out" | "needs_username" | "already_posted"
  | "untouched" | "upload" | "too_big" | "bad_design" | "duplicate" | "profile_hidden"
  | "not_found" | "own_post" | "rate_limited" | "not_admin" | "error"

/** In English; an error's message is in the language in use (t() as it's made). */
export const EXPLORE_MESSAGE: Record<ExploreErrorKind, string> = {
  unavailable: msg("Explore isn’t open yet."),
  offline: msg("Couldn’t reach the server. Check your connection and try again."),
  signed_out: msg("Sign in again to do that."),
  needs_username: msg("Pick a username first, so players know whose flag it is."),
  already_posted: msg("You’ve posted this week’s flag."),
  untouched: msg("Make it your own first: change a colour or add a symbol."),
  upload: msg("Flags with your own pictures can’t go on Explore."),
  too_big: msg("This flag has too much in it to post. Remove a few symbols, then try again."),
  bad_design: msg("This flag can’t be posted. Change something, then try again."),
  duplicate: msg("That exact flag is already on Explore. Change something to make it yours."),
  profile_hidden: msg("Your profile is hidden, so you can’t post, like or report flags."),
  not_found: msg("That flag isn’t on Explore any more."),
  own_post: msg("That’s your own flag."),
  rate_limited: msg("That’s a lot for one day. Try again tomorrow."),
  not_admin: msg("Only Globalio can do that."),
  error: msg("Something went wrong. Try again."),
}

export class ExploreError extends Error {
  kind: ExploreErrorKind
  /** For already_posted: when the next week starts (an ISO time). */
  nextPostAt: string | null
  constructor(kind: ExploreErrorKind, nextPostAt: string | null = null) {
    super(t(EXPLORE_MESSAGE[kind]))
    this.kind = kind
    this.nextPostAt = nextPostAt
  }
}

interface PgError { code?: string; message?: string; details?: string | null; hint?: string | null }

/** The explore functions aren't in the database yet: PostgREST can't find the
 *  function (PGRST202) or table, Postgres doesn't know it, or a bare 404. */
export function isMissing(err: PgError | null | undefined, status: number): boolean {
  const code = err?.code ?? ""
  return ["PGRST202", "PGRST205", "42883", "42P01", "3F000"].includes(code) || (status === 404 && !code)
}

/** What a refused code means for the player (bad_design: <reason>, as private.explore_design_problem names it). */
const PROBLEM_KIND: Record<DesignProblem, ExploreErrorKind> = {
  format: "bad_design", words: "bad_design", base: "bad_design", too_big: "too_big", picture: "upload", untouched: "untouched",
}

/** Turn a failed call into an ExploreError a player can read. */
export function exploreError(err: PgError | null | undefined, status: number): ExploreError {
  const code = err?.code ?? ""
  const text = `${err?.message ?? ""} ${err?.details ?? ""} ${err?.hint ?? ""}`
  if (status === 0 || /failed to fetch|networkerror|network request|load failed/i.test(text)) return new ExploreError("offline")
  if (isMissing(err, status)) return new ExploreError("unavailable")
  if (/already_posted_this_week/.test(text)) {
    const at = typeof err?.details === "string" && !Number.isNaN(Date.parse(err.details)) ? err.details : null
    return new ExploreError("already_posted", at)
  }
  const bad = /bad_design: (\w+)/.exec(text)
  if (bad) return new ExploreError(Object.prototype.hasOwnProperty.call(PROBLEM_KIND, bad[1]) ? PROBLEM_KIND[bad[1] as DesignProblem] : "bad_design")
  if (/needs_username/.test(text)) return new ExploreError("needs_username")
  if (/duplicate_design/.test(text)) return new ExploreError("duplicate")
  if (/profile_hidden/.test(text)) return new ExploreError("profile_hidden")
  if (/post_not_found/.test(text)) return new ExploreError("not_found")
  if (/own_post/.test(text)) return new ExploreError("own_post")
  if (/rate_limited/.test(text)) return new ExploreError("rate_limited")
  if (/not_admin/.test(text)) return new ExploreError("not_admin")
  if (code === "42501" || status === 401 || status === 403) return new ExploreError("signed_out")
  if (status >= 500) return new ExploreError("offline")
  return new ExploreError("error")
}

/** A failure of any kind, in words for the player. */
export const messageOf = (e: unknown) => (e instanceof ExploreError ? e.message : t(EXPLORE_MESSAGE.offline))

// ── Before the SQL is run ───────────────────────────────────────────────────
// What this page load knows about the explore functions: null until a call
// comes back. While that first call is out, the others wait for its answer,
// so a missing SQL costs one failed request, not one per call.
let known: "missing" | "there" | null = null
let first: Promise<unknown> | null = null

// "Missing" is also noted in this tab (sessionStorage: never synced, gone when
// the tab closes), so the next few page loads don't ask again.
const MISSING_KEY = "globalio_explore_missing"
export const RECHECK_MS = 10 * 60_000

function notedMissing(now = Date.now()): boolean {
  try {
    const at = Number(sessionStorage.getItem(MISSING_KEY))
    return at > 0 && at <= now && now - at < RECHECK_MS
  } catch { return false }
}
function noteMissing(on: boolean): void {
  try {
    if (on) sessionStorage.setItem(MISSING_KEY, String(Date.now()))
    else sessionStorage.removeItem(MISSING_KEY)
  } catch { /* storage blocked: this page load still knows */ }
}

/** The explore functions are known to be missing: a call said so on this
 *  page load, or the tab noted it a few minutes ago (then none is made). */
export function exploreMissing(): boolean {
  if (known === null && !first && notedMissing()) known = "missing"
  return known === "missing"
}
/** For tests (a page load always starts afresh). */
export function forgetExploreMissing() { known = null; first = null }

// ── Share codes: base64url JSON ─────────────────────────────────────────────

const CODE = /^[A-Za-z0-9_-]+$/
// What a flag is made of (g: a cross layout's bar thickness); everything else
// (n name, m motto, f nation facts, or keys a newer version adds) stays off Explore.
const FLAG_KEYS = ["b", "p", "o", "r", "s", "g"]

function fromCode(code: string): Record<string, unknown> | null {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"))
    const json = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))))
    return json && typeof json === "object" && !Array.isArray(json) ? json as Record<string, unknown> : null
  } catch { return null }
}

/** A share code for a flag given as its JSON payload (the format encodeDesign writes). */
export function toCode(payload: Record<string, unknown>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  let bin = ""
  bytes.forEach(b => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/** The code with its name, motto and nation facts taken out (and anything
 *  that isn't part of the flag), or null if it isn't a share code. */
export function stripCode(code: string): string | null {
  if (typeof code !== "string" || !code || code.length > DESIGN_CODE_MAX || !CODE.test(code)) return null
  const json = fromCode(code)
  if (!json || typeof json.b !== "string") return null
  const clean = json.n === "" && Object.keys(json).every(k => k === "n" || FLAG_KEYS.includes(k))
  if (clean) return code
  const out: Record<string, unknown> = { n: "" }
  for (const k of FLAG_KEYS) if (k in json) out[k] = json[k]
  const again = toCode(out)
  return again.length <= DESIGN_CODE_MAX ? again : null
}

/** A saved design as the code Explore takes: no name, motto or nation facts.
 *  `encode` is Flag Studio's encodeDesign (passed in so tests and this file
 *  needn't load the studio). Null when it can't be made or is too big. */
export function exploreCode(d: Record<string, unknown>, encode: (d: Record<string, unknown>) => string): string | null {
  try {
    const c = encode({ ...d, name: "", motto: undefined, nation: undefined })
    return typeof c === "string" && CODE.test(c) && c.length <= DESIGN_CODE_MAX ? stripCode(c) : null
  } catch { return null }
}

// ── What a posted flag may hold ─────────────────────────────────────────────
// The database checks every posted code, all the way down
// (private.explore_design_problem and its helpers in the explore migration).
// These are the same rules in the same order, so the Post sheet can say a
// flag can't be posted before asking. scripts/explore.test.mjs checks that
// they agree with the database on a list of codes, that the lists below are
// Flag Studio's own, and that every code the encoder makes passes: a new kind
// of layer, symbol or layout goes here, in the SQL, and the SQL is run again.

/** Why the database refuses a code (bad_design: <reason>), as it names it. */
export type DesignProblem = "format" | "too_big" | "words" | "base" | "picture" | "untouched"

/** Flag Studio's symbols (SYMBOLS in src/utils/flagStudio.ts). */
export const SYMBOL_KINDS = ["star5", "star6", "star7", "sun", "disc", "ring", "crescent", "cross", "triangle", "diamond", "square", "stripe",
  "heart", "star4", "maple", "shamrock", "laurel", "crescentstar", "wheel", "chevron", "nordic", "saltire", "mountains",
  "waves", "shield", "shieldround", "shieldfrench", "shieldcurved", "cartouche", "shieldborder", "crown", "muralcrown",
  "scroll", "fleur", "tower", "anchor", "sword", "pattee"]
/** Its layouts (LAYOUTS), as bases: "layout:<id>". */
export const LAYOUT_IDS = ["plain", "bicolour", "tricolour-h", "tricolour-v", "nordic", "cross", "saltire", "canton", "triangle", "diagonal",
  "quartered", "disc", "border", "stripes"]
/** Star patterns (PATTERNS in src/utils/starPatterns.ts): how many stars each can have. */
export const PATTERN_COUNTS: Record<string, [number, number]> = { ring: [3, 24], rows: [2, 60], arc: [3, 15], line: [2, 9], cross: [4, 5] }
/** The layouts with bars (BAR_LAYOUTS): how thin and thick they can be. */
export const BAR_LIMITS: Record<string, [number, number]> = {
  "layout:nordic": [0.04, 0.4], "layout:cross": [0.04, 0.4], "layout:saltire": [0.04, 0.4], "layout:border": [0.02, 0.3],
}
/** Layers a code holds (decodeDesign reads no more). */
export const MAX_LAYERS = 60

type Json = unknown
const isMap = (v: Json): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v)
const own = (o: Record<string, Json>, k: string) => Object.prototype.hasOwnProperty.call(o, k)
const COLOUR = /^#[0-9a-fA-F]{6}$/
const SHORT_COLOUR = /^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const PART_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const FLAG_BASE = /^(flag|real):[a-z]{2,3}(-[a-z0-9]{1,8})?$/
const CODEX_FLAG = /^flag:(cf-[0-9a-f]{16}|(wm|ct)-[0-9a-f]{12})$/
const NUMBER = /^-?(0|[1-9][0-9]{0,5})(\.[0-9]{1,4})?$/

const isColour = (v: Json, blankOk: boolean) => typeof v === "string" && (COLOUR.test(v) || (blankOk && v === ""))
const isNumber = (v: Json, lo: number, hi: number, whole: boolean): v is number =>
  typeof v === "number" && v >= lo && v <= hi && (!whole || Number.isInteger(v))
const isOne = (v: Json) => v === 1
const isPartId = (v: Json) => typeof v === "string" && v.length <= 48 && PART_ID.test(v)

/** A flag a design, a piece or a flag in the corner can come from: a country's or one from the Codex. */
export const isFlagBase = (b: Json) => typeof b === "string" && (FLAG_BASE.test(b) || CODEX_FLAG.test(b))
/** What a design can start from: a flag, a layout or stripes. */
export const isBase = (b: Json) =>
  typeof b === "string" && (b === "stripes" || (b.startsWith("layout:") && LAYOUT_IDS.includes(b.slice(7))) || isFlagBase(b))

/** Part numbers as packIds writes them: each under n, alone or a run [first, last]. */
function isIds(v: Json, n: number, most: number): boolean {
  if (!Array.isArray(v) || v.length === 0 || v.length > most) return false
  return v.every(e => (Array.isArray(e)
    ? e.length === 2 && isNumber(e[0], 0, n - 1, true) && isNumber(e[1], 0, n - 1, true) && e[0] <= e[1] && e[1] - e[0] <= most
    : isNumber(e, 0, n - 1, true)))
}

/** Part colours by part number ({f, s}); the flag's own parts can also be hidden (h) or lifted out (x), and p.x lists those lifted out. */
function isPartColours(v: Json, flagParts: boolean): boolean {
  if (!isMap(v)) return false
  return Object.entries(v).every(([k, e]) => {
    if (flagParts && k === "x") return isIds(e, 100000, 20000)
    if (!/^[0-9]{1,5}$/.test(k) || !isMap(e)) return false
    return Object.entries(e).every(([c, x]) => ((c === "f" || c === "s") && isColour(x, false)) || (flagParts && (c === "h" || c === "x") && isOne(x)))
  })
}

/** "ring.12.5", "rows.48.5.g": a star pattern's kind, count (in its range) and points. */
function isPattern(ref: string): boolean {
  const m = /^(ring|rows|arc|line|cross)\.([1-9][0-9]?)\.[4-7](\.g)?$/.exec(ref)
  if (!m || (m[3] && m[1] !== "rows")) return false
  const [lo, hi] = PATTERN_COUNTS[m[1]]
  return Number(m[2]) >= lo && Number(m[2]) <= hi
}

/** A layer's options (the last thing in it), for a layer of this kind. */
function isOptions(kind: string, opt: Json): boolean {
  if (!isMap(opt)) return false
  const ok = Object.entries(opt).every(([k, e]) => {
    if (k === "h" || k === "lk" || k === "fx" || k === "fy") return isOne(e)
    if (k === "l") return isNumber(e, 0, 25, false)
    if (k === "sw" || k === "sh") return isNumber(e, 0.2, 5, false)
    if (kind === "arms" && k === "x") return Array.isArray(e) && e.length <= 40 && e.every(isPartId)
    if (kind === "arms" && k === "c") return isMap(e) && Object.keys(e).length <= 80 && Object.entries(e).every(([p, c]) => isPartId(p) && typeof c === "string" && SHORT_COLOUR.test(c))
    if (kind === "arms" && k === "a") return isMap(e) && Object.keys(e).length <= 200 && Object.entries(e).every(([f, t]) => SHORT_COLOUR.test(f) && typeof t === "string" && SHORT_COLOUR.test(t))
    if (kind === "piece" && k === "k") {
      if (!Array.isArray(e) || (e.length !== 8 && e.length !== 9)) return false
      return isNumber(e[1], 1, 100000, true) && isNumber(e[2], 20, 5000, true) && isNumber(e[3], -5000, 5000, true) && isNumber(e[4], -5000, 5000, true)
        && isNumber(e[5], 1, 5000, true) && isNumber(e[6], 0.1, 5000, false) && isNumber(e[7], 0.1, 5000, false)
        && (e.length === 8 || isOne(e[8])) && isIds(e[0], e[1], 6000)
    }
    if ((kind === "piece" || kind === "canton") && k === "q") return isPartColours(e, false)
    if (kind === "canton" && k === "cr") return isNumber(e, 0.05, 20, false)
    return false
  })
  return ok && !(kind === "piece" && !own(opt, "k")) && !(kind === "canton" && !own(opt, "cr"))
}

/** One layer: [kind, x, y, size, rot, colour], then a reference for the kinds that have one, then its options. */
function isLayer(e: Json): boolean {
  if (!Array.isArray(e) || typeof e[0] !== "string") return false
  const kind = e[0], n = e.length
  if (!(isNumber(e[1], -10000, 10000, true) && isNumber(e[2], -10000, 10000, true) && isNumber(e[3], 0, 10000, true) && isNumber(e[4], -360, 360, true))) return false
  if (SYMBOL_KINDS.includes(kind)) return (n === 6 || n === 7) && isColour(e[5], false) && (n === 6 || isOptions(kind, e[6]))
  if (!["emblem", "arms", "pattern", "piece", "canton"].includes(kind)) return false
  if ((n !== 7 && n !== 8) || !isColour(e[5], kind !== "pattern") || typeof e[6] !== "string") return false
  const ref = e[6]
  const refOk = kind === "emblem" ? /^[a-z]{2,3}(-[a-z]{1,6})?$/.test(ref) : kind === "arms" ? /^[a-z]{2}$/.test(ref)
    : kind === "pattern" ? isPattern(ref) : isFlagBase(ref)
  if (!refOk || ((kind === "piece" || kind === "canton") && n !== 8)) return false
  return n === 7 || isOptions(kind, e[7])
}

/** Stripes: {d: "h" or "v", w: 2 to 9 band widths, each above 0 and under 100}. */
const isStripes = (v: Json) => isMap(v) && Object.keys(v).every(k => k === "d" || k === "w") && (v.d === "h" || v.d === "v")
  && Array.isArray(v.w) && v.w.length >= 2 && v.w.length <= 9 && v.w.every(w => isNumber(w, 0, 100, false) && w > 0 && w < 100)

/** A cross layout's bars: w within its limits, and for the Nordic cross x, where its upright is. */
function isBars(base: string, v: Json): boolean {
  const lim = Object.prototype.hasOwnProperty.call(BAR_LIMITS, base) ? BAR_LIMITS[base] : null
  if (!lim || !isMap(v) || !Object.keys(v).length) return false
  return Object.entries(v).every(([k, x]) => (k === "w" && isNumber(x, lim[0], lim[1], false)) || (k === "x" && base === "layout:nordic" && isNumber(x, 0.12, 0.88, false)))
}

/** No object has a key twice (JSON.parse keeps only the last; the code keeps both). The
 *  text has no spaces or escapes by now, so a string is everything between two quotes. */
function keysOnce(raw: string): boolean {
  const open: (Set<string> | null)[] = []
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (c === '"') {
      const end = raw.indexOf('"', i + 1)
      const s = raw.slice(i + 1, end)
      i = end
      const keys = open[open.length - 1]
      if (keys && raw[i + 1] === ":") {
        if (keys.has(s)) return false
        keys.add(s)
      }
    } else if (c === "{") open.push(new Set())
    else if (c === "[") open.push(null)
    else if (c === "}" || c === "]") open.pop()
  }
  return true
}

/** Why the database would refuse this code, or null when it can be posted:
 *  the same answer as private.explore_design_problem, found the same way. */
export function designProblem(code: unknown): DesignProblem | null {
  if (typeof code !== "string" || !CODE.test(code)) return "format"
  if (code.length > DESIGN_CODE_MAX) return "too_big"
  let raw: string
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))
    if (bytes.includes(0)) return "format" // the database's text can't hold one
    raw = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes) // a byte order mark stays, as it does there
  } catch { return "format" }
  if (/[^!-~]/.test(raw) || raw.includes("\\") || (raw.match(/"[^"]*"/g) ?? []).some(s => s.length - 2 > 64)) return "words"
  if ((raw.replace(/"[^"]*"/g, '""').match(/-?[0-9][-+.0-9eE]*/g) ?? []).some(t => !NUMBER.test(t))) return "format"
  let j: Json
  try { j = JSON.parse(raw) } catch { return "format" }
  if (!isMap(j)) return "format"
  if (own(j, "m") || own(j, "f") || (own(j, "n") && j.n !== "")) return "words"
  if (Object.keys(j).some(k => !["n", "b", "p", "o", "r", "s", "g"].includes(k))) return "format"
  if (!isBase(j.b)) return "base"
  const b = j.b as string
  if ((own(j, "p") && !isMap(j.p)) || (own(j, "o") && !Array.isArray(j.o)) || (own(j, "r") && typeof j.r !== "number")
    || (own(j, "s") && !isMap(j.s)) || (own(j, "g") && !isMap(j.g))) return "format"
  const layers = (own(j, "o") ? j.o : []) as Json[]
  if (layers.length > MAX_LAYERS) return "too_big"
  if (layers.some(e => Array.isArray(e) && e[0] === "image")) return "picture"
  if (!layers.every(isLayer)) return "format"
  if ((own(j, "p") && !isPartColours(j.p, true)) || (own(j, "r") && !isNumber(j.r, 0.5, 3, false))
    || (own(j, "s") && !isStripes(j.s)) || (own(j, "g") && !isBars(b, j.g))) return "format"
  if (!keysOnce(raw)) return "format" // last, as there: once its shape is a flag's
  const parts = own(j, "p") ? Object.values(j.p as Record<string, Json>) : []
  if (b !== "stripes" && !own(j, "g") && layers.length === 0 && !parts.some(v => isMap(v) && ["f", "s", "h"].some(k => own(v, k)))) return "untouched"
  return null
}

// ── Can this flag be posted? ────────────────────────────────────────────────

/** A real flag or a layout exactly as it comes: nothing recoloured, hidden or
 *  added, and no bars made thicker or thinner (the same rule as the
 *  database's). Stripes are always the player's. */
export function isUntouched(d: Record<string, unknown>): boolean {
  const base = typeof d.base === "string" ? d.base : ""
  if (base === "stripes" || !/^(real|flag|layout):/.test(base)) return false
  if (d.bars && typeof d.bars === "object" && Object.keys(d.bars).length && /^layout:(nordic|cross|saltire|border)$/.test(base)) return false
  const parts = d.parts && typeof d.parts === "object" ? Object.values(d.parts as Record<string, unknown>) : []
  const changed = parts.some(p => !!p && typeof p === "object" && ["f", "s", "h"].some(k => k in (p as object)))
  const overlays = Array.isArray(d.overlays) ? d.overlays.filter(o => (o as { kind?: unknown } | null)?.kind !== "image") : []
  return !changed && overlays.length === 0
}

export type PostState =
  | "upload" | "untouched" | "too_big" | "bad_design"
  | "signed_out" | "needs_username" | "profile_hidden"
  | "already_posted" | "ready"

/** What the Post to Explore sheet says, in this order: the flag itself first
 *  (fixable without signing in; bad_design: something the database wouldn't
 *  take), then the account, then this week's slot. `canPost` is null while
 *  it isn't known yet. */
export function postState(o: {
  design: Record<string, unknown>
  code: string | null
  signedIn: boolean
  username: string | null
  hidden: boolean
  canPost: boolean | null
}): PostState {
  if (hasUpload(o.design)) return "upload"
  if (isUntouched(o.design)) return "untouched"
  if (!o.code) return "too_big"
  const problem = designProblem(o.code)
  if (problem) return PROBLEM_KIND[problem] as PostState
  if (!o.signedIn) return "signed_out"
  if (!o.username) return "needs_username"
  if (o.hidden) return "profile_hidden"
  if (o.canPost === false) return "already_posted"
  return "ready"
}

export const isAdminName = (username: string | null | undefined) => (username ?? "").toLowerCase() === ADMIN_USERNAME

// ── Weeks, in New York time ─────────────────────────────────────────────────

interface Zoned { y: number; m: number; d: number; h: number; min: number; s: number; weekday: number }
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const formats = new Map<string, Intl.DateTimeFormat>()

/** The wall-clock time in `tz` at instant `t` (ms); weekday 1 is Monday. */
function zoned(t: number, tz: string): Zoned {
  let f = formats.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
    formats.set(tz, f)
  }
  const p: Record<string, string> = {}
  for (const x of f.formatToParts(new Date(t))) p[x.type] = x.value
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute, s: +p.second, weekday: WEEKDAYS.indexOf(p.weekday) + 1 }
}

const ymd = (utc: number) => new Date(utc).toISOString().slice(0, 10)
const ms = (at: Date | number | string) => (at instanceof Date ? at.getTime() : typeof at === "string" ? Date.parse(at) : at)

/** The Monday that starts the week `at` falls in, in New York ("2026-11-23"). */
export function weekStart(at: Date | number | string = Date.now(), tz = TIME_ZONE): string {
  const z = zoned(ms(at), tz)
  return ymd(Date.UTC(z.y, z.m - 1, z.d - (z.weekday - 1)))
}

/** The instant a wall-clock time in `tz` happens (the earlier one if twice). */
function fromZoned(y: number, m: number, d: number, h: number, tz: string): number {
  const wall = Date.UTC(y, m - 1, d, h)
  let t = wall
  for (let i = 0; i < 3; i++) {
    const z = zoned(t, tz)
    const next = wall - (Date.UTC(z.y, z.m - 1, z.d, z.h, z.min, z.s) - t)
    if (next === t) break
    t = next
  }
  return t
}

/** When the next week starts after `at`: Monday at midnight in New York. */
export function nextWeekStart(at: Date | number | string = Date.now(), tz = TIME_ZONE): Date {
  const [y, m, d] = weekStart(at, tz).split("-").map(Number)
  const next = new Date(Date.UTC(y, m - 1, d + 7))
  return new Date(fromZoned(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), 0, tz))
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

/** A day in the language in use, read in `tz` (German "Montag, 1. Dez."), or null in English. */
function localDay(at: number, tz: string, o: Intl.DateTimeFormatOptions): string | null {
  if (lang() === "en") return null
  try { return new Intl.DateTimeFormat(locale(), { ...o, timeZone: tz }).format(new Date(at)) } catch { return null }
}

/** "Monday, 1 Dec": the day `at` falls on in New York (for "Next one on …"). */
export function dayText(at: Date | number | string, tz = TIME_ZONE): string {
  const local = localDay(ms(at), tz, { weekday: "long", day: "numeric", month: "short" })
  if (local) return local
  const z = zoned(ms(at), tz)
  return `${DAYS[z.weekday - 1]}, ${z.d} ${MONTHS[z.m - 1]}`
}

/** "Next one on Monday, 1 Dec." from the server's next_post_at (or, if it
 *  didn't say, the next Monday after `now`). */
export function nextPostText(nextPostAt: string | null | undefined, now: Date | number = Date.now()): string {
  const at = nextPostAt && !Number.isNaN(Date.parse(nextPostAt)) ? nextPostAt : nextWeekStart(now)
  return t("Next one on {day}.", { day: dayText(at) })
}

/** "Monday, 23 Nov": this week's Monday, for "Flags posted since …". */
export function weekText(now: Date | number = Date.now()): string {
  const [y, m, d] = weekStart(now).split("-").map(Number)
  return dayText(fromZoned(y, m, d, 12, TIME_ZONE))
}

/** How long ago a flag was posted: "Just now", "5 min ago", "3 h ago",
 *  "2 days ago", then the day it was posted ("12 Nov"). */
export function agoText(iso: string, now: Date | number = Date.now(), tz?: string): string {
  const at = Date.parse(iso)
  if (Number.isNaN(at)) return ""
  const mins = Math.floor((ms(now) - at) / 60000)
  if (mins < 1) return t("Just now")
  if (mins < 60) return t("{n} min ago", { n: mins })
  if (mins < 24 * 60) return t("{n} h ago", { n: Math.floor(mins / 60) })
  const days = Math.floor(mins / (24 * 60))
  if (days < 7) return days === 1 ? t("Yesterday") : t("{n} days ago", { n: days })
  const zone = tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"
  const local = localDay(at, zone, { day: "numeric", month: "short" })
  if (local) return local
  const z = zoned(at, zone)
  return `${z.d} ${MONTHS[z.m - 1]}`
}

/** "29 Nov 2026", in the viewer's own time zone. */
export function postedText(iso: string, tz?: string): string {
  const at = Date.parse(iso)
  if (Number.isNaN(at)) return ""
  const zone = tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"
  const local = localDay(at, zone, { day: "numeric", month: "short", year: "numeric" })
  if (local) return local
  const z = zoned(at, zone)
  return `${z.d} ${MONTHS[z.m - 1]} ${z.y}`
}

// ── Reading the server's rows ───────────────────────────────────────────────

const USERNAME_SHAPE = /^[A-Za-z0-9_]{3,20}$/
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)
const id = (v: unknown): number | null => {
  const n = typeof v === "string" && /^\d{1,15}$/.test(v) ? Number(v) : v
  return typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : null
}
const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)
const time = (v: unknown) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null)

/** One flag from explore(): anything malformed is dropped (null), the code
 *  is stripped again, and a private author's picture and badge never show. */
export function asPost(row: unknown): ExplorePost | null {
  if (!isObj(row)) return null
  const key = id(row.id)
  const design = typeof row.design === "string" ? stripCode(row.design) : null
  const createdAt = time(row.created_at)
  if (!key || !design || !createdAt || typeof row.username !== "string" || !USERNAME_SHAPE.test(row.username)) return null
  const publicProfile = row.public_profile === true
  const badge = publicProfile && typeof row.badge === "string" && row.badge.trim() ? row.badge.trim().slice(0, 40) : null
  return {
    id: key, design, username: row.username,
    picture: publicProfile ? readPicture(row.picture) : null, badge,
    likes: count(row.likes), createdAt,
    liked: row.liked === true, mine: row.mine === true, publicProfile,
  }
}

export function asMyPost(row: unknown): MyPost | null {
  if (!isObj(row)) return null
  const key = id(row.id)
  const design = typeof row.design === "string" ? stripCode(row.design) : null
  const createdAt = time(row.created_at)
  if (!key || !design || !createdAt || typeof row.week !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.week)) return null
  return { id: key, design, week: row.week, createdAt, likes: count(row.likes), hidden: row.hidden === true, removed: row.removed === true }
}

/** my_explore(): your flags, newest first, and whether you can post now. */
export function asMine(v: unknown, now: Date | number = Date.now()): MyExplore {
  const o = isObj(v) ? v : {}
  const posts = (Array.isArray(o.posts) ? o.posts : []).map(asMyPost).filter((p): p is MyPost => !!p)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const week = typeof o.week === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.week) ? o.week : weekStart(now)
  const canPost = typeof o.can_post === "boolean" ? o.can_post : !posts.some(p => p.week === week)
  return { week, canPost, nextPostAt: time(o.next_post_at), posts }
}

export function asReported(row: unknown): ReportedPost | null {
  if (!isObj(row)) return null
  const key = id(row.id)
  const design = typeof row.design === "string" ? stripCode(row.design) : null
  const createdAt = time(row.created_at)
  if (!key || !design || !createdAt) return null
  return {
    id: key, design, username: typeof row.username === "string" && USERNAME_SHAPE.test(row.username) ? row.username : null,
    likes: count(row.likes), reports: count(row.reports), newReports: count(row.new_reports),
    hidden: row.hidden === true, reviewed: row.reviewed === true, createdAt,
  }
}

/** This week's flag among yours, if you posted one. */
export const thisWeeksPost = (m: MyExplore): MyPost | null => m.posts.find(p => p.week === m.week) ?? null

// ── The calls ───────────────────────────────────────────────────────────────

/** The explore calls. Methods throw an ExploreError. */
export interface ExploreBackend {
  list(sort: ExploreSort, page: number): Promise<ExplorePost[]>
  post(design: string): Promise<number>
  like(postId: number, liked: boolean): Promise<number>
  report(postId: number): Promise<void>
  remove(postId: number): Promise<void>
  mine(): Promise<MyExplore>
  moderate(postId: number, hide: boolean): Promise<boolean>
  reported(): Promise<ReportedPost[]>
}

type Res<T> = { data: T; error: PgError | null; status: number }
// Only the part of the Supabase client used here, so tests can fake it.
type Client = Pick<SupabaseClient, "rpc">

const rows = (v: unknown): unknown[] => (Array.isArray(v) ? v : v ? [v] : [])

export function supabaseExplore(c: Client): ExploreBackend {
  const found = () => { if (known !== "there") { known = "there"; noteMissing(false) } }
  const send = async (fn: string, args: Record<string, unknown>): Promise<unknown> => {
    let res: Res<unknown>
    try { res = await c.rpc(fn, args) as Res<unknown> } catch { throw new ExploreError("offline") }
    if (res.error) {
      const err = exploreError(res.error, res.status)
      if (err.kind === "unavailable") { known = "missing"; noteMissing(true) }
      else if (err.kind !== "offline") found() // the function answered: the SQL is there
      throw err
    }
    found()
    return res.data
  }
  const call = async (fn: string, args: Record<string, unknown> = {}): Promise<unknown> => {
    while (known === null && first) await first.catch(() => undefined)
    if (exploreMissing()) throw new ExploreError("unavailable")
    const req = send(fn, args)
    if (known === null) first = req
    try { return await req } finally { if (first === req) first = null }
  }
  const postId = (n: number) => {
    if (!Number.isSafeInteger(n) || n <= 0) throw new ExploreError("not_found")
    return n
  }
  return {
    async list(sort, page) {
      if (!SORTS.some(s => s.id === sort)) throw new ExploreError("error")
      const p = Math.max(0, Math.min(400, Math.floor(page) || 0))
      return rows(await call("explore", { sort, page: p })).map(asPost).filter((x): x is ExplorePost => !!x).slice(0, PAGE_SIZE)
    },
    async post(design) {
      const code = stripCode(design)
      if (!code) throw new ExploreError("bad_design")
      // What the database would refuse isn't sent.
      const problem = designProblem(code)
      if (problem) throw new ExploreError(PROBLEM_KIND[problem])
      const made = id(await call("post_flag", { design: code }))
      if (!made) throw new ExploreError("error")
      return made
    },
    async like(n, liked) {
      return count(await call("like_flag", { post_id: postId(n), liked }))
    },
    async report(n) {
      await call("report_flag", { post_id: postId(n) })
    },
    async remove(n) {
      await call("remove_flag", { post_id: postId(n) })
    },
    async mine() {
      return asMine(await call("my_explore"))
    },
    async moderate(n, hide) {
      return (await call("moderate_flag", { post_id: postId(n), hide })) === true
    },
    async reported() {
      return rows(await call("explore_reported")).map(asReported).filter((x): x is ReportedPost => !!x)
    },
  }
}

// ── Example flags, for before Explore opens ─────────────────────────────────

/** Riffs on real flag families, shown (labelled as examples) until the
 *  database is set up. Layouts and stripes only: they draw without a download. */
export const EXAMPLE_FLAGS: { label: string; code: string }[] = [
  { label: msg("A Nordic cross in teal and gold"), payload: { b: "layout:nordic", p: { 0: { f: "#1f6f6b" }, 1: { f: "#e3b23c" } }, o: [["star5", 139, 139, 150, 0, "#fffcf4"]] } },
  { label: msg("A sunset tricolour"), payload: { b: "layout:tricolour-v", p: { 0: { f: "#2b2d77" }, 1: { f: "#f4e9d8" }, 2: { f: "#c2735a" } }, o: [["sun", 500, 333, 260, 0, "#946620"]] } },
  { label: msg("A crescent in a gold disc"), payload: { b: "layout:disc", p: { 0: { f: "#1f3a3c" }, 1: { f: "#e3b23c" } }, o: [["crescent", 470, 333, 250, 0, "#1f3a3c"]] } },
  { label: msg("A saltire with a red sun"), payload: { b: "layout:saltire", p: { 0: { f: "#5c8a6b" }, 1: { f: "#fffcf4" } }, o: [["disc", 500, 333, 170, 0, "#b4452f"]] } },
  { label: msg("A ring of stars in the canton"), payload: { b: "layout:canton", p: { 0: { f: "#a85440" }, 1: { f: "#1f3a3c" } }, o: [["pattern", 222, 167, 250, 0, "#e3b23c", "ring.12.5"]] } },
  { label: msg("A diagonal with a white star"), payload: { b: "layout:diagonal", p: { 0: { f: "#0b3d91" }, 1: { f: "#fcd116" } }, o: [["star5", 250, 210, 190, 0, "#ffffff"]] } },
  { label: msg("A hoist triangle and a gold star"), payload: { b: "layout:triangle", p: { 0: { f: "#1f3a3c" }, 1: { f: "#5c8a6b" }, 2: { f: "#b4452f" } }, o: [["star5", 165, 333, 160, 0, "#e3b23c"]] } },
  { label: msg("A maple leaf on sky blue bands"), payload: { b: "stripes", s: { d: "h", w: [1, 2, 1] }, p: { 0: { f: "#5c8ca8" }, 1: { f: "#fffcf4" }, 2: { f: "#5c8ca8" } }, o: [["maple", 500, 333, 300, 0, "#c2735a"]] } },
].map(x => ({ label: x.label, code: toCode({ n: "", ...x.payload }) }))

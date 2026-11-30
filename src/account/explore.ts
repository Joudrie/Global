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
// (src/utils/flagStudio.ts → encodeDesign); codes read back are stripped
// again here, whatever the server sent.
//
// No page code here: the account service (src/account/service.ts) passes in
// the Supabase client, and tests pass a fake one. Nothing about flags or
// players is kept in storage, only that note (sessionStorage, this tab only).
import type { SupabaseClient } from "@supabase/supabase-js"
import { readPicture, DESIGN_CODE_MAX, hasUpload } from "../profile/public"
import type { PublicPicture } from "../profile/public"

export type ExploreSort = "week" | "all" | "new"
export const SORTS: { id: ExploreSort; label: string }[] = [
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
  { id: "new", label: "Newest" },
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

export const EXPLORE_MESSAGE: Record<ExploreErrorKind, string> = {
  unavailable: "Explore isn’t open yet.",
  offline: "Couldn’t reach the server. Check your connection and try again.",
  signed_out: "Sign in again to do that.",
  needs_username: "Pick a username first, so players know whose flag it is.",
  already_posted: "You’ve posted this week’s flag.",
  untouched: "Make it your own first: change a colour or add a symbol.",
  upload: "Flags with your own pictures can’t go on Explore.",
  too_big: "This flag has too much in it to post. Remove a few symbols, then try again.",
  bad_design: "This flag can’t be posted. Change something, then try again.",
  duplicate: "That exact flag is already on Explore. Change something to make it yours.",
  profile_hidden: "Your profile is hidden, so you can’t post, like or report flags.",
  not_found: "That flag isn’t on Explore any more.",
  own_post: "That’s your own flag.",
  rate_limited: "That’s a lot for one day. Try again tomorrow.",
  not_admin: "Only Globalio can do that.",
  error: "Something went wrong. Try again.",
}

export class ExploreError extends Error {
  kind: ExploreErrorKind
  /** For already_posted: when the next week starts (an ISO time). */
  nextPostAt: string | null
  constructor(kind: ExploreErrorKind, nextPostAt: string | null = null) {
    super(EXPLORE_MESSAGE[kind])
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

const DESIGN_REASON: Record<string, ExploreErrorKind> = { untouched: "untouched", picture: "upload", too_big: "too_big" }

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
  if (bad) return new ExploreError(DESIGN_REASON[bad[1]] ?? "bad_design")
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
export const messageOf = (e: unknown) => (e instanceof ExploreError ? e.message : EXPLORE_MESSAGE.offline)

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
  | "upload" | "untouched" | "too_big"
  | "signed_out" | "needs_username" | "profile_hidden"
  | "already_posted" | "ready"

/** What the Post to Explore sheet says, in this order: the flag itself first
 *  (fixable without signing in), then the account, then this week's slot.
 *  `canPost` is null while it isn't known yet. */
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

/** "Monday, 1 Dec": the day `at` falls on in New York (for "Next one on …"). */
export function dayText(at: Date | number | string, tz = TIME_ZONE): string {
  const z = zoned(ms(at), tz)
  return `${DAYS[z.weekday - 1]}, ${z.d} ${MONTHS[z.m - 1]}`
}

/** "Next one on Monday, 1 Dec." from the server's next_post_at (or, if it
 *  didn't say, the next Monday after `now`). */
export function nextPostText(nextPostAt: string | null | undefined, now: Date | number = Date.now()): string {
  const at = nextPostAt && !Number.isNaN(Date.parse(nextPostAt)) ? nextPostAt : nextWeekStart(now)
  return `Next one on ${dayText(at)}.`
}

/** "Monday, 23 Nov": this week's Monday, for "Flags posted since …". */
export function weekText(now: Date | number = Date.now()): string {
  const [y, m, d] = weekStart(now).split("-").map(Number)
  return dayText(fromZoned(y, m, d, 12, TIME_ZONE))
}

/** How long ago a flag was posted: "Just now", "5 min ago", "3 h ago",
 *  "2 days ago", then the day it was posted ("12 Nov"). */
export function agoText(iso: string, now: Date | number = Date.now(), tz?: string): string {
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ""
  const mins = Math.floor((ms(now) - t) / 60000)
  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins} min ago`
  if (mins < 24 * 60) return `${Math.floor(mins / 60)} h ago`
  const days = Math.floor(mins / (24 * 60))
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`
  const z = zoned(t, tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC")
  return `${z.d} ${MONTHS[z.m - 1]}`
}

/** "29 Nov 2026", in the viewer's own time zone. */
export function postedText(iso: string, tz?: string): string {
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ""
  const z = zoned(t, tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC")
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
  { label: "A Nordic cross in teal and gold", payload: { b: "layout:nordic", p: { 0: { f: "#1f6f6b" }, 1: { f: "#e3b23c" } }, o: [["star5", 139, 139, 150, 0, "#fffcf4"]] } },
  { label: "A sunset tricolour", payload: { b: "layout:tricolour-v", p: { 0: { f: "#2b2d77" }, 1: { f: "#f4e9d8" }, 2: { f: "#c2735a" } }, o: [["sun", 500, 333, 260, 0, "#946620"]] } },
  { label: "A crescent in a gold disc", payload: { b: "layout:disc", p: { 0: { f: "#1f3a3c" }, 1: { f: "#e3b23c" } }, o: [["crescent", 470, 333, 250, 0, "#1f3a3c"]] } },
  { label: "A saltire with a red sun", payload: { b: "layout:saltire", p: { 0: { f: "#5c8a6b" }, 1: { f: "#fffcf4" } }, o: [["disc", 500, 333, 170, 0, "#b4452f"]] } },
  { label: "A ring of stars in the canton", payload: { b: "layout:canton", p: { 0: { f: "#a85440" }, 1: { f: "#1f3a3c" } }, o: [["pattern", 222, 167, 250, 0, "#e3b23c", "ring.12.5"]] } },
  { label: "A diagonal with a white star", payload: { b: "layout:diagonal", p: { 0: { f: "#0b3d91" }, 1: { f: "#fcd116" } }, o: [["star5", 250, 210, 190, 0, "#ffffff"]] } },
  { label: "A hoist triangle and a gold star", payload: { b: "layout:triangle", p: { 0: { f: "#1f3a3c" }, 1: { f: "#5c8a6b" }, 2: { f: "#b4452f" } }, o: [["star5", 165, 333, 160, 0, "#e3b23c"]] } },
  { label: "A maple leaf on sky blue bands", payload: { b: "stripes", s: { d: "h", w: [1, 2, 1] }, p: { 0: { f: "#5c8ca8" }, 1: { f: "#fffcf4" }, 2: { f: "#5c8ca8" } }, o: [["maple", 500, 333, 300, 0, "#c2735a"]] } },
].map(x => ({ label: x.label, code: toCode({ n: "", ...x.payload }) }))

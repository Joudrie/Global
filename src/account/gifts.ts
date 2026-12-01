// Gift pulls: extra Flag Gacha pulls the owner gives a player, kept on the
// server, on top of the free pull a day (which stays on the device, in
// src/components/FlagGachaScreen.tsx) and the sign-up bonus (kept in the save,
// src/utils/gacha.ts). The free pull goes first, then bonus pulls; gift pulls
// wait on the account until they're used, on any device. The owner's own
// pulls never run out (hasUnlimitedPulls).
//
// The database side is supabase/migrations/20261130100000_gift_pulls.sql: a
// gacha_pulls column on public.entitlements (players read their own row, as
// they already do for Supporter and the badge), use_gacha_pull() to spend one
// and give_gacha_pulls(player, pulls) for the owner. Until the owner runs
// supabase/gift-pulls-setup.sql those fail with "column / function not found".
// Flag Gacha then shows only the daily pull, and remembers that for this page
// load, so gift pulls switch themselves on at the next load once the SQL is there.
//
// No page code here: the account service (src/account/service.ts) passes in
// the Supabase client, and tests pass a fake one. Nothing is kept in storage.
import { t } from "../i18n"
import type { SupabaseClient } from "@supabase/supabase-js"

/** The owner's username: only that profile can give pulls (the database checks). */
export const OWNER_USERNAME = "sean"
export const GIVE_MIN = 1
export const GIVE_MAX = 100
export const GIVE_DEFAULT = 5
/** The most gift pulls a player can hold. */
export const PULLS_MAX = 1000

export const isOwnerName = (username: string | null | undefined) => (username ?? "").trim().toLowerCase() === OWNER_USERNAME

// ── Errors ──────────────────────────────────────────────────────────────────

export type GiftErrorKind =
  | "unavailable" | "offline" | "signed_out" | "no_pulls"
  | "not_found" | "not_owner" | "bad_pulls" | "error"

/** Each read in the language in use (getters: t() runs as an error is made). */
export const GIFT_MESSAGE: Record<GiftErrorKind, string> = {
  get unavailable() { return t("Gift pulls aren’t set up yet: run supabase/gift-pulls-setup.sql") },
  get offline() { return t("Couldn’t reach the server. Check your connection and try again.") },
  get signed_out() { return t("Sign in again to do that.") },
  get no_pulls() { return t("Your gift pulls are used up.") },
  get not_found() { return t("No player has that username.") },
  get not_owner() { return t("Only the owner can do this") },
  get bad_pulls() { return t("Give between {min} and {max} pulls.", { min: GIVE_MIN, max: GIVE_MAX }) },
  get error() { return t("Something went wrong. Try again.") },
}

export class GiftError extends Error {
  kind: GiftErrorKind
  constructor(kind: GiftErrorKind, message = GIFT_MESSAGE[kind]) {
    super(message)
    this.kind = kind
  }
}

interface PgError { code?: string; message?: string; details?: string | null; hint?: string | null }

/** Gift pulls aren't in the database yet: PostgREST can't find the function
 *  (PGRST202) or table, Postgres doesn't know the function, table, schema or
 *  the gacha_pulls column (42703), or a bare 404. */
export function isMissing(err: PgError | null | undefined, status: number): boolean {
  const code = err?.code ?? ""
  return ["PGRST202", "PGRST205", "42883", "42P01", "3F000", "42703"].includes(code) || (status === 404 && !code)
}

/** Turn a failed call into a GiftError a person can read. */
export function giftError(err: PgError | null | undefined, status: number): GiftError {
  const code = err?.code ?? ""
  const text = `${err?.message ?? ""} ${err?.details ?? ""} ${err?.hint ?? ""}`
  if (status === 0 || /failed to fetch|networkerror|network request|load failed/i.test(text)) return new GiftError("offline")
  if (isMissing(err, status)) return new GiftError("unavailable")
  if (/no_gift_pulls/.test(text)) return new GiftError("no_pulls")
  if (/player_not_found/.test(text)) return new GiftError("not_found")
  if (/not_owner/.test(text)) return new GiftError("not_owner")
  if (/bad_pulls/.test(text)) return new GiftError("bad_pulls")
  if (code === "42501" || status === 401 || status === 403) return new GiftError("signed_out")
  if (status >= 500) return new GiftError("offline")
  return new GiftError("error")
}

/** A failure of any kind, in words. */
export const messageOf = (e: unknown) => (e instanceof GiftError ? e.message : GIFT_MESSAGE.offline)

// The one thing remembered: gift pulls were missing on this page load.
let missing = false
export const giftsMissing = () => missing
/** For tests (a page load always starts afresh). */
export function forgetGiftsMissing() { missing = false }

// ── Reading and checking ────────────────────────────────────────────────────

/** A count from the server: a whole number from 0 to 1000, anything else 0. */
export function readPulls(v: unknown): number {
  const n = typeof v === "string" && /^\d{1,4}$/.test(v) ? Number(v) : v
  return typeof n === "number" && Number.isInteger(n) && n > 0 ? Math.min(n, PULLS_MAX) : 0
}

const USERNAME_SHAPE = /^[A-Za-z0-9_]{3,20}$/
/** A username as typed ("@Aburex ", say) as the database looks it up, or null
 *  when no player could have it. */
export function playerName(typed: string): string | null {
  const name = (typed ?? "").trim().replace(/^@/, "")
  return USERNAME_SHAPE.test(name) ? name : null
}

/** How many to give, from the number box: 1 to 100, or null. */
export function giveCount(v: unknown): number | null {
  const n = typeof v === "string" && /^\s*\d{1,3}\s*$/.test(v) ? Number(v) : v
  return typeof n === "number" && Number.isInteger(n) && n >= GIVE_MIN && n <= GIVE_MAX ? n : null
}

// ── Which pull the button spends ────────────────────────────────────────────

type OwnerView = { ready?: boolean; signedIn?: boolean; profile?: { mine?: { username?: string | null } | null } } | null | undefined

/** This device is signed in as the owner: the profile "sean", read from the
 *  server (the name is reserved, so nobody else can claim it). Signed out,
 *  still loading, or any other username: false. */
export function isOwnerView(view: OwnerView): boolean {
  return !!view?.ready && view.signedIn === true && isOwnerName(view.profile?.mine?.username)
}

/** The owner never runs out of Flag Gacha pulls. Their pulls spend nothing:
 *  not the daily pull, not a bonus or a gift pull. */
export function hasUnlimitedPulls(view: OwnerView): boolean {
  return isOwnerView(view)
}

export type PullSource = "unlimited" | "daily" | "bonus" | "gift"

/** The owner's pull first (it spends nothing), then the free pull of the day
 *  (it can't be saved for later), then a sign-up bonus pull (kept in the
 *  save, src/utils/gacha.ts), then a gift pull; null when there are none.
 *  `gifts` is null when unknown or signed out. */
export function nextPull(daily: number, gifts: number | null, bonus = 0, unlimited = false): PullSource | null {
  if (unlimited) return "unlimited"
  if (daily > 0) return "daily"
  if (bonus > 0) return "bonus"
  if ((gifts ?? 0) > 0) return "gift"
  return null
}

/** Every pull there is now, for "Pull again (6)"; Infinity for the owner. */
export const pullsLeft = (daily: number, gifts: number | null, bonus = 0, unlimited = false) =>
  unlimited ? Infinity : Math.max(0, daily) + Math.max(0, bonus) + Math.max(0, gifts ?? 0)

// Whole phrases, so each language can say them its own way (German: "3 Bonus-Ziehungen").
const PULLS = {
  "": (n: number) => t(["{n} pull", "{n} pulls"], { n }),
  "daily ": (n: number) => t(["{n} daily pull", "{n} daily pulls"], { n }),
  "bonus ": (n: number) => t(["{n} bonus pull", "{n} bonus pulls"], { n }),
  "gift ": (n: number) => t(["{n} gift pull", "{n} gift pulls"], { n }),
}
const pulls = (n: number, what: keyof typeof PULLS = "") => PULLS[what](n)

/** The line under the pull button: "1 daily pull + 5 gift pulls", "Unlimited
 *  pulls" for the owner, or as before ("1 pull available") with only the
 *  daily pull. */
export function pullsText(daily: number, gifts: number | null, bonus = 0, unlimited = false): string {
  if (unlimited) return t("Unlimited pulls")
  const d = Math.max(0, daily), b = Math.max(0, bonus), g = Math.max(0, gifts ?? 0)
  const kinds: [number, keyof typeof PULLS][] = [[d, "daily "], [b, "bonus "], [g, "gift "]]
  const parts = kinds.filter(([n]) => n > 0)
  if (!b && !g) return t(["{n} pull available", "{n} pulls available"], { n: d })
  if (parts.length === 3) return t(["{d} daily, {b} bonus and {n} gift pull", "{d} daily, {b} bonus and {n} gift pulls"], { d, b, n: g })
  return parts.map(([n, what]) => pulls(n, what)).join(" + ")
}

/** "Gave aburex 5 pulls. They now have 5." */
export const gaveText = (player: string, n: number, total: number) => t(["Gave {player} {n} pull. They now have {total}.", "Gave {player} {n} pulls. They now have {total}."], { player, n, total })
/** "No player called aburex." */
export const notFoundText = (player: string) => t("No player called {player}.", { player })

// ── The calls ───────────────────────────────────────────────────────────────

/** The gift pull calls. Methods throw a GiftError. */
export interface GiftsBackend {
  /** How many gift pulls I have (0 with no entitlements row). */
  mine(): Promise<number>
  /** Spend one; how many are left. */
  use(): Promise<number>
  /** The owner only: give a player pulls; their new total. */
  give(player: string, pulls: number): Promise<number>
}

type Res<T> = { data: T; error: PgError | null; status: number }
// Only the parts of the Supabase client used here, so tests can fake them.
type Client = Pick<SupabaseClient, "rpc" | "from">

export function supabaseGifts(c: Client, uid: string | null): GiftsBackend {
  const send = async (run: () => PromiseLike<unknown>, remember: boolean): Promise<unknown> => {
    let res: Res<unknown>
    try { res = await run() as Res<unknown> } catch { throw new GiftError("offline") }
    if (res.error) {
      const err = giftError(res.error, res.status)
      if (err.kind === "unavailable" && remember) missing = true
      throw err
    }
    missing = false // a call went through: the SQL is there now
    return res.data
  }
  return {
    async mine() {
      if (missing) throw new GiftError("unavailable")
      if (!uid) throw new GiftError("signed_out")
      const row = await send(() => c.from("entitlements").select("gacha_pulls").eq("user_id", uid).maybeSingle(), true)
      return row && typeof row === "object" ? readPulls((row as Record<string, unknown>).gacha_pulls) : 0
    },
    async use() {
      if (missing) throw new GiftError("unavailable")
      if (!uid) throw new GiftError("signed_out")
      return readPulls(await send(() => c.rpc("use_gacha_pull"), true))
    },
    // Always asks (never "remembered missing"): the owner may have just run the SQL.
    async give(player, n) {
      const name = playerName(player)
      if (!name) throw new GiftError("not_found")
      const count = giveCount(n)
      if (count == null) throw new GiftError("bad_pulls")
      if (!uid) throw new GiftError("signed_out")
      return readPulls(await send(() => c.rpc("give_gacha_pulls", { player: name, pulls: count }), false))
    },
  }
}

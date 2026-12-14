// Flag Gacha's rules, apart from its screen (src/components/FlagGachaScreen.tsx):
// the albums a pull comes from, the odds, spares and trade-ins, and the
// sets whose badges (gacha-set-<set id> in src/data/achievements.ts) a full set
// earns. Pure: no storage and no clock, and randomness comes in as an argument,
// so tests can fix it. Small enough for the first load (the profile's
// achievement check and Today's card read the save through it).
//
// The save, localStorage globalio_gacha (merged by mergeGacha in
// src/utils/mergeProgress.ts):
//   collected    country codes, the Countries album (the original field)
//   xp, tokens, lastDaily, seeded   as before: tokens is today's free pull
//   albums       { regional album id: codes collected }
//   sparesGot    spares ever earned (one per duplicate pull)
//   sparesUsed   spares ever traded in
//   bonusGot     sign-up bonus pulls ever given (SIGNUP_BONUS_PULLS, once)
//   bonusUsed    bonus pulls ever spent
//   album        the album pulls come from (missing: Countries)
//
// Since the 3D pins (src/pins/), pulls are national flags only, each one a
// pin. The regional albums are in the vault: what a player collected in them
// stays in `albums` (and their badges stay earned), but no pull gives one and
// the screen doesn't show them, until their own pins are made and they come
// back (take `vaulted` off the album).
// Spares and bonus pulls are kept as two counts that only go up, so a sync
// can take the higher of each without handing back a trade or a pull, or
// giving the bonus twice (see mergeGacha).

import { FLAGS } from "../data/flags"
import { REGIONAL_ALBUMS } from "../data/gachaAlbums"
import { msg } from "../i18n"

export const COUNTRIES = "countries"
/** While an album has flags missing, the chance a pull is one of them. */
export const MISSING_CHANCE = 0.7
/** Spares a trade-in costs. */
export const TRADE_COST = 3
export const XP_NEW = 25
export const XP_DUPE = 15
/** Bonus pulls every account gets once, for signing in (connecting an email). */
export const SIGNUP_BONUS_PULLS = 5

export interface GachaSave {
  collected: string[]
  xp: number
  tokens: number
  lastDaily: string
  seeded?: boolean
  albums?: Record<string, string[]>
  sparesGot?: number
  sparesUsed?: number
  bonusGot?: number
  bonusUsed?: number
  album?: string
  [field: string]: unknown
}

export interface Album {
  id: string
  tab: string
  name: string
  /** The country whose flag is the cover (regional albums). */
  country: string | null
  about: string | null
  codes: readonly string[]
  /** Out of play until its pins are made: kept, never pulled or shown. */
  vaulted: boolean
}

/** Every album, the vaulted ones too: what a save can hold. */
export const ALL_ALBUMS: readonly Album[] = [
  { id: COUNTRIES, tab: msg("Countries"), name: msg("Countries"), country: null, about: null, codes: FLAGS.map(f => f.code), vaulted: false },
  ...REGIONAL_ALBUMS.map(a => ({ id: a.id, tab: a.tab, name: a.name, country: a.country, about: a.about, codes: a.codes, vaulted: true })),
]
/** The albums in play: pulls come from these, and the screen shows them. */
export const ALBUMS: readonly Album[] = ALL_ALBUMS.filter(a => !a.vaulted)
const ALBUM_BY_ID = new Map(ALL_ALBUMS.map(a => [a.id, a]))
export const albumById = (id: unknown): Album | undefined => (typeof id === "string" ? ALBUM_BY_ID.get(id) : undefined)

// ── Sets and their badges ───────────────────────────────────────────────────

export interface GachaSet {
  /** Stored in badge ids (gacha-set-<id>): never rename one. */
  id: string
  album: string
  /** "Europe", "World", "US states": "Europe complete", "3 to go for Europe". */
  name: string
  codes: readonly string[]
}

/** The six regions of the Countries album, in the collection's order. */
export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Middle East", "Oceania"] as const
const regionId = (r: string) => r.toLowerCase().replace(/ /g, "-")

// Countries: the world and its six regions. Every regional album is one set.
export const GACHA_SETS: readonly GachaSet[] = [
  { id: "world", album: COUNTRIES, name: "World", codes: ALBUMS[0].codes },
  ...REGIONS.map(r => ({ id: regionId(r), album: COUNTRIES, name: r, codes: FLAGS.filter(f => f.region === r).map(f => f.code) })),
  ...REGIONAL_ALBUMS.map(a => ({ id: a.id, album: a.id, name: a.name, codes: a.codes })),
]
const SET_BY_ID = new Map(GACHA_SETS.map(s => [s.id, s]))
/** Whether a set's album is in the vault. */
export const isVaultedSet = (s: GachaSet) => !!albumById(s.album)?.vaulted
/** The sets in play: the collection's and Today's. (Vaulted sets' badges still count.) */
export const PLAY_SETS: readonly GachaSet[] = GACHA_SETS.filter(s => !isVaultedSet(s))
export const setById = (id: string) => SET_BY_ID.get(id)
export const setsOfAlbum = (album: string) => GACHA_SETS.filter(s => s.album === album)
/** The achievement a finished set unlocks. */
export const setBadgeId = (setId: string) => `gacha-set-${setId}`

// ── Reading a save ──────────────────────────────────────────────────────────

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)
const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)
const strings = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))] : [])

/** A save from storage, made safe to use. Fields this version doesn't know
 *  (and albums it doesn't know) are kept as they are, so writing the save
 *  back never drops what a newer version added. */
export function readGacha(raw: unknown): GachaSave {
  const o = isObj(raw) ? raw : {}
  const albums: Record<string, string[]> = {}
  if (isObj(o.albums)) for (const [id, list] of Object.entries(o.albums)) albums[id] = strings(list)
  const out: GachaSave = {
    ...o,
    collected: strings(o.collected),
    xp: count(o.xp),
    tokens: count(o.tokens),
    lastDaily: typeof o.lastDaily === "string" ? o.lastDaily : "",
    albums,
    sparesGot: count(o.sparesGot),
    sparesUsed: count(o.sparesUsed),
    bonusGot: count(o.bonusGot),
    bonusUsed: count(o.bonusUsed),
  }
  if (typeof o.album !== "string") delete out.album
  return out
}

/** The album pulls come from: the save's choice while it's in play, or Countries. */
export const chosenAlbum = (save: GachaSave): string => {
  const a = albumById(save.album)
  return a && !a.vaulted ? a.id : COUNTRIES
}

/** Codes collected in an album (only codes that belong to it). */
export function collectedIn(save: GachaSave, album: string): string[] {
  const a = albumById(album)
  if (!a) return []
  const list = album === COUNTRIES ? save.collected : save.albums?.[album] ?? []
  const own = new Set(a.codes)
  return list.filter(c => own.has(c))
}

export function missingIn(save: GachaSave, album: string): string[] {
  const have = new Set(collectedIn(save, album))
  return (albumById(album)?.codes ?? []).filter(c => !have.has(c))
}

/** Spares to trade in now. */
export const sparesOf = (save: GachaSave): number => Math.max(0, count(save.sparesGot) - count(save.sparesUsed))

// ── The sign-up bonus ───────────────────────────────────────────────────────
// SIGNUP_BONUS_PULLS extra pulls, once per save, for a signed-in player (the
// screen asks once the account's first sync has gone through, so a save that
// had the bonus on another device has it here first). bonusGot is set to
// the bonus, never added to: two devices that each give it before they sync
// still come to one bonus, and signing out and in again (the save stays on
// the device) finds it given. The screen spends the free pull of the day
// first, then bonus pulls, then gift pulls (src/account/gifts.ts nextPull).

/** Bonus pulls left to spend. */
export const bonusLeft = (save: GachaSave): number => Math.max(0, count(save.bonusGot) - count(save.bonusUsed))

/** Whether this save has had the sign-up bonus. */
export const hadSignupBonus = (save: GachaSave): boolean => count(save.bonusGot) >= SIGNUP_BONUS_PULLS

/** The save with the sign-up bonus, or null when there's nothing to give:
 *  signed out, or given already (on this device or, after a sync, another). */
export function grantSignupBonus(save: GachaSave, signedIn: boolean): GachaSave | null {
  if (!signedIn || hadSignupBonus(save)) return null
  return { ...save, bonusGot: SIGNUP_BONUS_PULLS }
}

/** The save with one bonus pull spent, or null when none are left. */
export function spendBonus(save: GachaSave): GachaSave | null {
  if (bonusLeft(save) <= 0) return null
  return { ...save, bonusUsed: count(save.bonusUsed) + 1 }
}

/** Every flag collected, across every album (the vaulted ones too). */
export function totalCollected(save: GachaSave): number {
  return ALL_ALBUMS.reduce((n, a) => n + collectedIn(save, a.id).length, 0)
}

/** Flags kept in the vault: collected in albums out of play. */
export function vaultedCount(save: GachaSave): number {
  return ALL_ALBUMS.reduce((n, a) => n + (a.vaulted ? collectedIn(save, a.id).length : 0), 0)
}

export interface SetProgress { set: GachaSet; have: number; total: number; left: number }

export function setProgress(save: GachaSave, set: GachaSet): SetProgress {
  const have = new Set(collectedIn(save, set.album))
  const got = set.codes.filter(c => have.has(c)).length
  return { set, have: got, total: set.codes.length, left: set.codes.length - got }
}

/** Ids of the sets the save has finished. */
export function completedSets(save: GachaSave): string[] {
  return GACHA_SETS.filter(s => setProgress(save, s).left === 0).map(s => s.id)
}

/** Sets `after` finished that `before` hadn't: what a pull or trade just completed. */
export function newlyCompleted(before: GachaSave, after: GachaSave): string[] {
  const had = new Set(completedSets(before))
  return completedSets(after).filter(id => !had.has(id))
}

/** The unfinished set closest to done, among those started: Today's
 *  "3 to go for Oceania". Ties go to the smaller set, then the list order. */
export function nearestSet(save: GachaSave): SetProgress | null {
  let best: SetProgress | null = null
  for (const s of PLAY_SETS) {
    const p = setProgress(save, s)
    if (p.left === 0 || p.have === 0) continue
    if (!best || p.left < best.left || (p.left === best.left && p.total < best.total)) best = p
  }
  return best
}

// ── Pulls and trades ────────────────────────────────────────────────────────

/** The flag a pull gives from `pool`. While some are missing, a pull is one of
 *  the missing ones MISSING_CHANCE of the time; otherwise (and once the set
 *  is full) any flag in the pool, so duplicates still happen. `rand` returns
 *  [0, 1) like Math.random; it is called twice, or once for a full pool. */
export function pickPull(pool: readonly string[], have: Iterable<string>, rand: () => number = Math.random): string {
  const owned = new Set(have)
  const missing = pool.filter(c => !owned.has(c))
  const from = missing.length > 0 && rand() < MISSING_CHANCE ? missing : pool
  return from[Math.min(from.length - 1, Math.floor(rand() * from.length))]
}

function withFlag(save: GachaSave, album: string, code: string): GachaSave {
  if (album === COUNTRIES) return { ...save, collected: [...save.collected, code] }
  const albums = { ...(save.albums ?? {}) }
  albums[album] = [...(albums[album] ?? []), code]
  return { ...save, albums }
}

/** A pulled flag goes in its album: a new one for XP_NEW, a duplicate for
 *  XP_DUPE and a spare. (The free pull itself is spent by the screen.) */
export function addPull(save: GachaSave, album: string, code: string): { save: GachaSave; dupe: boolean } {
  const dupe = collectedIn(save, album).includes(code)
  if (dupe) return { dupe, save: { ...save, xp: count(save.xp) + XP_DUPE, sparesGot: count(save.sparesGot) + 1 } }
  return { dupe, save: { ...withFlag(save, album, code), xp: count(save.xp) + XP_NEW } }
}

/** Trading TRADE_COST spares for a missing flag of the player's choice, or
 *  null when it can't be done (too few spares, or not a missing flag). */
export function trade(save: GachaSave, album: string, code: string): GachaSave | null {
  if (sparesOf(save) < TRADE_COST || !missingIn(save, album).includes(code)) return null
  return { ...withFlag(save, album, code), xp: count(save.xp) + XP_NEW, sparesUsed: count(save.sparesUsed) + TRADE_COST }
}

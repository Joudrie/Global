// The flags a player shows by their name ("Your flags"): up to three from
// anywhere in the Mega Codex (a country, a US state, a city, a Greek Life
// organization…), in the order they chose. Picked in Edit profile
// (components/ProfileFlagsPicker.tsx, Poster Maker's picker), drawn next to the
// name (components/ProfileView.tsx).
//
// Kept in the profile (globalio_profile → flags, src/profile/local.ts), so
// they travel with the rest of the profile: a backup, and account sync (the
// "dated" rule in src/utils/mergeProgress.ts: the later change wins). Each
// keeps its Mega Codex key and, so the profile draws without loading the
// Codex, the flag's English title, picture and kind. The picture is stored
// without the site's base (the test site's "/Global/"), so a profile synced
// between the test site and globalio.app draws on both.
//
// Never on another player's screen: public profiles (public.profiles) have
// no field for them, and the database isn't changed for this.
//
// A Nazi flag with a swastika (data/posterBlocklist.ts) can't be picked, and
// one that reached a save anyway (an old backup, an edited one) is dropped.
import { isBlocked } from "../data/posterBlocklist"

export const MAX_PROFILE_FLAGS = 3

export interface ProfileFlag {
  /** The Mega Codex key (data/megaCodex.ts → MegaFlag.key): "country:US", "sub:us-ma", "greek:phi-delta-theta". */
  key: string
  /** The English title, as the Codex has it (shown in the language in use by utils/megaName.ts). */
  title: string
  /** The picture: a path on this site ("/flags/us.svg"), without its base, or an https address. */
  url: string
  /** The Codex's kind ("country", "subdivision", "city", "greek"…), for the name. */
  kind?: string
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

/** A picture address a profile may keep: this site's own path, or https. */
const okUrl = (u: string) => u.length <= 500 && (/^\/(?!\/)[^\s"'<>\\]+$/.test(u) || /^https:\/\/[^\s"'<>\\]+$/.test(u))

/** The flags in a saved profile: well formed, not blocked, no repeats, the first three, in order. */
export function profileFlagsOf(v: unknown): ProfileFlag[] {
  if (!Array.isArray(v)) return []
  const out: ProfileFlag[] = []
  const seen = new Set<string>()
  for (const x of v) {
    if (out.length >= MAX_PROFILE_FLAGS) break
    if (!isObj(x)) continue
    const { key, title, url, kind } = x
    if (typeof key !== "string" || !key || key.length > 200 || seen.has(key)) continue
    if (typeof title !== "string" || !title.trim() || title.length > 160) continue
    if (typeof url !== "string" || !okUrl(url)) continue
    if (isBlocked({ url, key })) continue
    seen.add(key)
    out.push({ key, title, url, ...(typeof kind === "string" && /^[a-z-]{1,24}$/.test(kind) ? { kind } : {}) })
  }
  return out
}

const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"

/** A Codex picture address as the profile keeps it: without the site's base. */
export function storedUrl(url: string, base: string = BASE): string {
  return base !== "/" && url.startsWith(base) ? `/${url.slice(base.length)}` : url
}

/** A kept address as this site loads it: with its base again. */
export function shownUrl(url: string, base: string = BASE): string {
  return base !== "/" && url.startsWith("/") && !url.startsWith(base) ? `${base}${url.slice(1)}` : url
}

/** The profile's flags from the picker's keys, in the picker's order (a key
 *  the Codex doesn't have, or a blocked flag, is left out). */
export function flagsFromKeys(keys: string[], byKey: Map<string, { key?: string; title: string; url: string; kind?: string; alias?: string[] }>, base: string = BASE): ProfileFlag[] {
  const picked = keys.flatMap(k => {
    const f = byKey.get(k)
    if (!f || isBlocked(f)) return []
    return [{ key: k, title: f.title, url: storedUrl(f.url, base), ...(f.kind ? { kind: f.kind } : {}) }]
  })
  return profileFlagsOf(picked)
}

/** Move the flag at `from` to `to` (the order shown by the name). */
export function moveFlag(list: ProfileFlag[], from: number, to: number): ProfileFlag[] {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  const [f] = next.splice(from, 1)
  next.splice(to, 0, f)
  return next
}

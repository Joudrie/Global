// "Redesign this flag": any flag in the Codex opens in Flag Studio as a
// template, every shape of it recolourable like a real flag's. This file is
// the light half, safe for any screen to import: which Flag Studio base a
// Codex image is, and the message that opens the studio on it (App listens).
// The heavy half, turning a base back into its file and credit, is
// src/data/codexRemix.ts, loaded only when the studio needs it.
//
// A base must fit a share link, (flag|real|layout):[a-z0-9-]{1,24}, and the
// Explore server's stricter check (private.explore_flag in
// supabase/migrations/20261129100000_explore.sql, and isFlagBase in
// src/account/explore.ts: these shapes exactly), so a Codex flag is named by a
// short, stable id of its own file:
//   /flags/<code>.svg              flag:<code>   a country or region: the quiz artwork
//                                                (studioBase makes it real:<code> when there's official artwork)
//   /cf/<16 hex>.<ext>             flag:cf-<16 hex>   a Wikimedia Commons file we host
//   /flags/wm/<file>               flag:wm-<12 hex>   one we keep by name: a hash of <file>
//   /city-flags/<cc>/<file>        flag:ct-<12 hex>   a city's flag: a hash of <cc>/<file>
// Anything else (the few flags still hotlinked from Commons) has no id yet,
// so it can't be redesigned until it's hosted (scripts/flags/cf). Nor can the
// flags of fascist regimes the Codex shows as history (NO_REMIX).
import { t } from "../i18n"

/** A Flag Studio base naming a Codex file (cf, wm or ct), not a country. */
export const CODEX_BASE = /^flag:(?:cf-[0-9a-f]{16}|(?:wm|ct)-[0-9a-f]{12})$/
export const isCodexBase = (base: string) => CODEX_BASE.test(base)

/** 48 bits of cyrb53 (a fast, well-spread string hash) as 12 hex digits: the
 *  same in every browser and in Node. */
export function shortHash(s: string): string {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0)
  return n.toString(16).padStart(14, "0").slice(-12)
}

/** Flags the Codex shows as history that aren't offered as templates: the
 *  swastika flag (Flag_of_the_German_Reich_(1935–1945).svg, also left off the
 *  Mega Codex wall) and the Ustaše's (Flag_of_Croatia_Ustasa.svg). */
export const NO_REMIX = new Set(["/cf/d25035e3f3ce3a27.svg", "/cf/6d0478433d5dcc08.svg"])

/** The Flag Studio base for a Codex image URL, or null when it has no short id. */
export function remixBase(url: string): string | null {
  const path = url.replace(/^https:\/\/globalio\.app(?=\/)/, "").split(/[?#]/)[0]
  if (NO_REMIX.has(path)) return null
  let m = path.match(/^\/flags\/([a-z]{2,3}(?:-[a-z0-9]{1,8})?)\.svg$/)
  if (m && m[1].length <= 24) return `flag:${m[1]}`
  m = path.match(/^\/cf\/([0-9a-f]{16})\.(?:svg|png|jpe?g|gif|webp)$/i)
  if (m) return `flag:cf-${m[1].toLowerCase()}`
  m = path.match(/^\/flags\/wm\/([^/]+\.[a-z]+)$/i)
  if (m) return `flag:wm-${shortHash(m[1])}`
  m = path.match(/^\/city-flags\/([a-z]{2}\/[^/]+\.[a-z]+)$/i)
  if (m) return `flag:ct-${shortHash(m[1])}`
  return null
}

/** What a remix is called at first: "Bisexual pride flag remix" (a share link keeps 60 characters). */
export function remixName(title: string): string {
  const room = 60 - t("{title} remix").replace("{title}", "").length
  return t("{title} remix", { title: (title.trim() || t("Flag")).slice(0, room).trim() })
}
/** The title a remix's name was made from: "Bisexual pride flag" for "Bisexual pride flag remix", in English or the language in use. */
export function remixTitle(name: string): string {
  if (/ remix$/.test(name)) return name.replace(/ remix$/, "")
  const post = t("{title} remix").split("{title}")[1] ?? ""
  return post && name.endsWith(post) && name.length > post.length ? name.slice(0, -post.length) : name
}

/** The message that opens Flag Studio on a Codex flag (src/App.tsx listens). */
export const REMIX_EVENT = "globalio:remix"
export interface RemixStart { base: string; name: string }

/** Open Flag Studio on this flag, named "<title> remix". */
export function openRemix(base: string, title: string) {
  try { window.dispatchEvent(new CustomEvent<RemixStart>(REMIX_EVENT, { detail: { base, name: remixName(title) } })) } catch { /* not a browser */ }
}

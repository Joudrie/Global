// Which language to show: a ?lang= link or the player's own choice if they
// made one, else the first of the browser's languages that Globalio speaks,
// else English. It reads only navigator.languages (what the browser already
// tells every site), never the player's country or time zone, so it needs no
// lookup and sends nothing anywhere. (The time zone only ever adds a nudge
// towards the language button: ./hint.ts.) The flag beside a language follows
// the region in the same list (de-AT → Austria).
//
// Pure functions, so scripts/i18n.test.mjs can check them without a browser.

/** Where an explicit choice is kept (localStorage, like the other
 *  globalio_* settings). Device only: see isGameKey in utils/snapshot.ts. */
export const LANGUAGE_KEY = "globalio_language"
/** Set once the "Auf Deutsch · Switch to English" note has been shown. */
export const LANGUAGE_NOTE_KEY = "globalio_language_note"

/** "de-AT" → "de", "EN_us" → "en". */
export const baseCode = (tag: string) => String(tag ?? "").trim().toLowerCase().split(/[-_]/)[0]

export interface Detected {
  lang: string
  /** True when no choice was saved and the browser's languages picked it. */
  auto: boolean
}

/**
 * The language to show.
 * - `saved`: the stored choice (or null); it always wins when it's one we speak.
 * - `browser`: navigator.languages, most preferred first.
 * - `supported`: the codes the browser may pick (LANGUAGES without the hidden
 *   ones); the first is the fallback (English).
 * - `hidden`: languages still being translated (languages.ts → hidden): a
 *   saved choice (from a ?lang= link) may name one, the browser never picks one.
 * A French browser that also lists German gets German; one that lists only
 * French gets English, the language the site is written in.
 */
export function detectLanguage(saved: string | null | undefined, browser: readonly string[] | null | undefined, supported: readonly string[], hidden: readonly string[] = []): Detected {
  const fallback = supported[0] ?? "en"
  const choice = saved ? baseCode(saved) : ""
  if (choice && (supported.includes(choice) || hidden.includes(choice))) return { lang: choice, auto: false }
  for (const tag of browser ?? []) {
    const code = baseCode(tag)
    if (supported.includes(code)) return { lang: code, auto: true }
  }
  return { lang: fallback, auto: true }
}

/** The languages the one-time "Globalio gibt es auch auf Deutsch" note on
 *  Today has offered ("de", or "de,es"): each is offered once (hint.ts). */
export const LANGUAGE_OFFER_KEY = "globalio_language_offer"
/** Set once the player has opened the language sheet: the top bar's language
 *  button stops showing its dot (hint.ts). */
export const LANGUAGE_SHEET_KEY = "globalio_language_sheet"

// ISO 3166's user-assigned codes (AA, QM–QZ, XA–XZ, ZZ) name no country:
// test locales ("en-XA") and placeholders have no flag to show.
const NOT_A_COUNTRY = /^(aa|q[m-z]|x[a-z]|zz)$/

/**
 * The region a browser names for a language, lower case: "de-AT" → "at",
 * "zh-Hant-TW" → "tw", from the first of its languages in that language that
 * names one. Null when none does, or the region isn't a country ("es-419",
 * Latin America; "en-001", the world).
 */
export function regionFor(code: string, browser: readonly string[] | null | undefined): string | null {
  for (const tag of browser ?? []) {
    const parts = String(tag ?? "").trim().split(/[-_]/)
    if (parts[0].toLowerCase() !== code) continue
    for (const part of parts.slice(1)) {
      if (part.length === 1) break // an extension or private use ("-u-…", "-x-…")
      const region = part.toLowerCase()
      if (/^[a-z]{2}$/.test(region) && !NOT_A_COUNTRY.test(region)) return region
    }
  }
  return null
}

/** The flag beside a language: the player's own region's when the browser
 *  names one for it (de-AT → Austria, en-GB → the UK, en-CA → Canada), else
 *  `fallback`, the language's own flag (languages.ts). */
export const flagFor = (code: string, fallback: string, browser: readonly string[] | null | undefined) =>
  regionFor(code, browser) ?? fallback

/**
 * The locale to write numbers and dates in while `code` is in use: the
 * player's own regional variant when the browser's languages name one for
 * that language (es-MX writes "5,000", es-ES "5000" and "50.000", de-CH
 * "5’000"), else the language itself ("es", "de"). A UN M.49 area counts here,
 * though it has no flag: es-419 (Latin America) writes "5,000" too. Another
 * language's region never counts (en-US says nothing about German).
 */
export function regionalLocale(code: string, browser: readonly string[] | null | undefined): string {
  for (const tag of browser ?? []) {
    const parts = String(tag ?? "").trim().split(/[-_]/)
    if (parts[0].toLowerCase() !== code) continue
    for (const part of parts.slice(1)) {
      if (part.length === 1) break // an extension or private use
      const region = part.toUpperCase()
      if (!/^([A-Z]{2}|\d{3})$/.test(region) || NOT_A_COUNTRY.test(region.toLowerCase())) continue
      const tagged = `${code}-${region}`
      try { if (Intl.NumberFormat.supportedLocalesOf([tagged]).length) return tagged } catch { /* malformed */ }
      break
    }
  }
  return code
}

/** "%20" and "+" both read as a space in a query, as URLSearchParams has it. */
function decodeParam(s: string): string {
  try { return decodeURIComponent(s.replace(/\+/g, " ")) } catch { return s }
}

/**
 * A link that names a language ("globalio.app/?lang=de", as the content
 * pages' footer links): the language, when Globalio speaks it ("DE" and
 * "de-AT" count as "de"), and the query without it. Every lang parameter is
 * dropped, known or not; the others stay exactly as they were written
 * (?play=, ?design=…). `search` is location.search; when it has no lang
 * parameter it comes back unchanged.
 */
export function langFromQuery(search: string, supported: readonly string[]): { code: string | null; search: string } {
  const query = String(search ?? "")
  const parts = query.replace(/^\?/, "").split("&")
  let code: string | null = null
  let found = false
  const keep = parts.filter(part => {
    const eq = part.indexOf("=")
    if (decodeParam(eq < 0 ? part : part.slice(0, eq)) !== "lang") return true
    found = true
    const value = baseCode(decodeParam(eq < 0 ? "" : part.slice(eq + 1)))
    if (!code && supported.includes(value)) code = value
    return false
  })
  if (!found) return { code: null, search: query }
  const rest = keep.filter(Boolean)
  return { code, search: rest.length ? `?${rest.join("&")}` : "" }
}

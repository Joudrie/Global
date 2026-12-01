// Which language to show: the player's own choice if they made one, else the
// first of the browser's languages that Globalio speaks, else English. It reads
// only navigator.languages (what the browser already tells every site), never
// the player's country, so it needs no lookup and sends nothing anywhere.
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
 * - `supported`: the codes in LANGUAGES; the first is the fallback (English).
 * A French browser that also lists German gets German; one that lists only
 * French gets English, the language the site is written in.
 */
export function detectLanguage(saved: string | null | undefined, browser: readonly string[] | null | undefined, supported: readonly string[]): Detected {
  const fallback = supported[0] ?? "en"
  const choice = saved ? baseCode(saved) : ""
  if (choice && supported.includes(choice)) return { lang: choice, auto: false }
  for (const tag of browser ?? []) {
    const code = baseCode(tag)
    if (supported.includes(code)) return { lang: code, auto: true }
  }
  return { lang: fallback, auto: true }
}

// The nudge towards the language button: a dot on the top bar's "A文"
// button, and the one-time "Globalio gibt es auch auf Deutsch" note on Today,
// for a player whose device suggests a language Globalio speaks but isn't
// showing. The evidence, in order:
//
// 1. A choice (in the app, or a ?lang= link) wins: no nudge, ever.
// 2. The browser's languages pick the language, as before (./detect.ts). Any
//    other one they list that Globalio speaks is the nudge (English first,
//    German second → German).
// 3. Else the time zone (./zones.ts): Europe/Berlin → German. It never
//    switches the language by itself; it only adds the nudge.
//
// English is never the nudge: the "Switch to English" note on Today already
// offers it to a player the browser put in another language. A hidden
// language (languages.ts → hidden, still being translated) is never the nudge
// either: its time zones (./zones.ts) wait until it's offered.
//
// Everything here is read on the device (navigator.languages and
// Intl.DateTimeFormat().resolvedOptions().timeZone); nothing is looked up or
// sent. The decision is pure, so scripts/i18n.test.mjs checks it.
import { SOURCE, offeredLanguages } from "./languages"
import type { Language } from "./languages"
import { baseCode, detectLanguage } from "./detect"
import type { Detected } from "./detect"
import { ZONES, SHARED_ZONES, zoneCountry, zoneMatches } from "./zones"
import { browserLanguages, lang, languageChosen, languageFlag } from "./index"

/** The language a time zone suggests, whether or not Globalio speaks it yet.
 *  A shared zone (Europe/Zurich) suggests its language only when the
 *  browser's languages name no other one besides English. */
export function zoneLanguage(zone: string | null | undefined, browser: readonly string[] | null | undefined): string | null {
  if (!zone) return null
  for (const [code, zones] of Object.entries(ZONES)) {
    if (!zones.some(z => zoneMatches(z, zone))) continue
    if (SHARED_ZONES.includes(zone) && (browser ?? []).some(tag => ![SOURCE, code].includes(baseCode(tag)))) return null
    return code
  }
  return null
}

/** The language to nudge towards while `current` is in use (picked by the
 *  browser): one the browser also lists, else the time zone's, if Globalio
 *  speaks it; never English or the one in use. */
export function nudgeFor(current: string, browser: readonly string[] | null | undefined, zone: string | null | undefined, supported: readonly string[]): string | null {
  const source = supported[0] ?? SOURCE
  const fits = (code: string | null): code is string => !!code && code !== current && code !== source && supported.includes(code)
  for (const tag of browser ?? []) {
    const code = baseCode(tag)
    if (fits(code)) return code
  }
  const local = zoneLanguage(zone, browser)
  return fits(local) ? local : null
}

/** The flag beside the language a player is nudged towards when the time
 *  zone suggested it (the browser lists no tag in that language): the zone's
 *  country, so an English browser in America/Mexico_City sees Spanish with
 *  Mexico's flag, and one in Africa/Luanda Portuguese with Angola's. Null
 *  otherwise, and languageFlag() decides: the browser's region for the
 *  language (es-AR → Argentina), else the language's own flag. */
export function zoneFlag(code: string, browser: readonly string[] | null | undefined, zone: string | null | undefined): string | null {
  if ((browser ?? []).some(tag => baseCode(tag) === code)) return null
  return zoneLanguage(zone, browser) === code ? zoneCountry(zone) : null
}

export interface Decision extends Detected {
  /** The language to nudge towards (the dot, the note), or null. */
  nudge: string | null
}

/** The whole decision: a saved choice → the browser's languages → the time
 *  zone. The time zone can add a nudge, never change `lang`. `supported` are
 *  the offered languages; `hidden` ones count only as a saved choice. */
export function decideLanguage(saved: string | null | undefined, browser: readonly string[] | null | undefined, zone: string | null | undefined, supported: readonly string[], hidden: readonly string[] = []): Decision {
  const found = detectLanguage(saved, browser, supported, hidden)
  return { ...found, nudge: found.auto ? nudgeFor(found.lang, browser, zone, supported) : null }
}

/** The device's time zone ("Europe/Berlin"), or null. */
function deviceZone(): string | null {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null } catch { return null }
}

let nudge: Language | null | undefined
/** The language this player is nudged towards, decided once per page load;
 *  null once they've chosen one. Only offered languages: never a hidden one. */
export function languageNudge(): Language | null {
  if (languageChosen()) return null
  if (nudge === undefined) {
    const offered = offeredLanguages()
    const code = nudgeFor(lang(), browserLanguages(), deviceZone(), offered.map(l => l.code))
    nudge = offered.find(l => l.code === code) ?? null
  }
  return nudge
}

/** The flag shown beside a language this visit (the sheet's rows, the note on
 *  Today): for the language the time zone nudges towards, the zone's country
 *  (zoneFlag); else languageFlag(). */
export function shownFlag(code: string): string {
  return (languageNudge()?.code === code && zoneFlag(code, browserLanguages(), deviceZone())) || languageFlag(code)
}

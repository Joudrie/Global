// Country, place and capital names in the language in use.
//
// Country names come from the browser's own data, Intl.DisplayNames (no
// download), corrected by the language file's countryNames where the browser
// is wrong for a game, long-winded, or has no name (see src/i18n/de/places.ts
// and its notes). States, provinces and cities with a name of their own in the
// language are in its games parts (regionName, cityName); historical flags stay English.
//
// Typed answers: localNames() gives the names a player of this language may
// type for a country (the shown name and its aliases); utils/pickOnEnter.ts
// adds them to the English names, so either language's name is right. The
// matcher already ignores case, accents and punctuation (España = Espana,
// Österreich = Osterreich); typedSpellings() adds what a language's players
// write without their keyboard's letters (German: Oesterreich).
import { currentPack, lang, t } from "./index"

const display = new Map<string, Intl.DisplayNames | null>()
function regionNames(code: string): Intl.DisplayNames | null {
  if (!display.has(code)) {
    let names: Intl.DisplayNames | null = null
    try { names = new Intl.DisplayNames([code], { type: "region", fallback: "none" }) } catch { /* an old browser */ }
    display.set(code, names)
  }
  return display.get(code) ?? null
}

/** The browser's name for an ISO 3166 code in `code`'s language, or null. */
export function intlCountryName(iso: string, code: string = lang()): string | null {
  if (!/^[A-Z]{2}$/i.test(iso)) return null
  try {
    const name = regionNames(code)?.of(iso.toUpperCase())
    return name && name.toUpperCase() !== iso.toUpperCase() ? name : null
  } catch {
    return null
  }
}

/** A country's name: `english` (from src/data/flags.ts) in English, else the
 *  language file's name, the browser's, or the English as a last resort. */
export function countryName(iso: string, english: string): string {
  const pack = currentPack()
  if (!pack) return english
  return pack.countryNames[iso.toUpperCase()] ?? intlCountryName(iso) ?? english
}

/** Shorthand for anything with a code and an English name (a FlagRecord). */
export const nameOf = (f: { code: string; name: string }) => countryName(f.code, f.name)

/** A place keyed by its English name (England, Greenland, Hong Kong…). */
export function placeName(english: string): string {
  return currentPack()?.placeNames[english] ?? english
}

/** A capital, keyed by its English name in src/data/capitals.ts. */
export function capitalName(english: string): string {
  return currentPack()?.capitals[english] ?? english
}

/** A state, province or region (data/challenges.ts), or its group, in the
 *  language in use, keyed by its English name: the dictionary's name, else
 *  the capital of that name (Baku → Bakú), else the English. A region whose
 *  English name is also a city's ("Valencia", the Valencian Community) is
 *  keyed "<name> (region)" so the two can differ; the plain name is the fallback. */
export function regionName(english: string): string {
  const key = `${english} (region)`
  const own = t(key)
  if (own !== key) return own
  const plain = t(english)
  return plain !== english ? plain : capitalName(english)
}

/** A city keyed by its English name (data/cities.ts, data/citiesAbroad.ts):
 *  the dictionary's name (Munich → Múnich), else the capital's, else the
 *  English. A city whose English name is also a word on screen ("Hue", Flag
 *  Studio's colour) is keyed "<name> (city)"; the plain name is the fallback. */
export function cityName(english: string): string {
  const key = `${english} (city)`
  const own = t(key)
  if (own !== key) return own
  const plain = t(english)
  return plain !== english ? plain : capitalName(english)
}

/** A language's name in the language in use, keyed by its English name
 *  (data/languages.ts, data/languageShares.ts). A language that shares its
 *  English name with a place ("Silesian" is also a Polish region) is keyed
 *  "<name> (language)" so the two can differ; the plain name is the fallback. */
export function languageName(l: { name: string }): string {
  const key = `${l.name} (language)`
  const own = t(key)
  return own !== key ? own : t(l.name)
}

/** A German umlaut spelt out, as people type it without the key: Österreich → Oesterreich. */
export const spellUmlauts = (s: string) => s.replace(/[äÄ]/g, "ae").replace(/[öÖ]/g, "oe").replace(/[üÜ]/g, "ue")

/** Other ways a language's players spell a name when their keyboard lacks a
 *  letter, by language. Accents, ñ and case need nothing here: the matchers
 *  fold them away (España = Espana). */
/** Polish ł typed as l, as people type it without the key: Łotwa → Lotwa.
 *  The other letters (ą, ę, ś, ż…) the matchers fold away already. */
export const spellPolish = (s: string) => s.replace(/ł/g, "l").replace(/Ł/g, "L")

const SPELLINGS: Record<string, (s: string) => string> = {
  de: spellUmlauts,
  pl: spellPolish,
}

/** A name and the other ways a player of the language in use may type it
 *  ("Österreich", "Oesterreich" in German; "Łotwa", "Lotwa" in Polish; just
 *  the name in Spanish). */
export function typedSpellings(name: string, code: string = lang()): string[] {
  const other = SPELLINGS[code]?.(name)
  return other && other !== name ? [name, other] : [name]
}

const typed = new Map<string, string[]>()
/** What a player of this language may type for a country: its shown name,
 *  the browser's name if that differs, and the aliases. Empty in English (the
 *  English names and aliases live in utils/pickOnEnter.ts). */
export function localNames(iso: string): string[] {
  const pack = currentPack()
  if (!pack || !iso) return []
  const key = iso.toUpperCase()
  let out = typed.get(`${lang()}:${key}`)
  if (!out) {
    const names = [pack.countryNames[key], intlCountryName(key), ...(pack.countryAliases[key] ?? [])]
    out = [...new Set(names.filter((n): n is string => !!n))]
    typed.set(`${lang()}:${key}`, out)
  }
  return out
}

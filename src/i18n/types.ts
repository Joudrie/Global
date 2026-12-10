// The shapes a language file fills in (src/i18n/de.ts and the files in
// src/i18n/de/). Types, plus two small helpers: plural() for the languages
// with one/few/many forms and mergeParts().

/** One translation with plural forms, picked by Intl.PluralRules for {n}.
 *  German needs `one` and `other`; other languages may use more. */
export interface PluralForms {
  zero?: string
  one?: string
  two?: string
  few?: string
  many?: string
  other: string
}

/** Plural forms for a language with one, few and many (Polish: 1 flaga, 2–4
 *  flagi, 5 flag; 22–24 flagi, 12–14 flag). Intl.PluralRules gives "other"
 *  only to fractions (1,5 flagi), which a count never is; it reads like
 *  `few` there. scripts/i18n.test.mjs checks every Polish plural has all four. */
export const plural = (one: string, few: string, many: string): PluralForms => ({ one, few, many, other: few })

/** A translation: a plain string, or plural forms when the text has {n}. */
export type Message = string | PluralForms

/** English text (the key) → its translation. */
export type Dictionary = Record<string, Message>

/** One file's share of a language: the strings it translates, plus (for the
 *  places file) country, place and capital names. */
export interface PackPart {
  /** English text → translation. The key is exactly the text passed to t(). */
  messages?: Dictionary
  /** Registry ids of games and tools whose own screen is translated (see
   *  englishOnly() in ./index.ts). Add an id once its screen is done. */
  screens?: string[]
  /** Country names by ISO code where the browser's Intl.DisplayNames is
   *  wrong for a game, long-winded, or missing (Kosovo). */
  countryNames?: Record<string, string>
  /** Other names people type for a country, by ISO code ("USA", "Holland"). */
  countryAliases?: Record<string, string[]>
  /** Names keyed by their English name, for places with no ISO code of their
   *  own in our data: England, Scotland, territories ("Greenland"). */
  placeNames?: Record<string, string>
  /** Capitals keyed by the English name in src/data/capitals.ts. */
  capitals?: Record<string, string>
  /** A name's other grammatical forms, keyed by the name as shown, for a
   *  language whose nouns decline (Polish: "Węgry" → { gen: "Węgier", loc:
   *  "Węgrzech", … }). A translation picks one with a placeholder's form:
   *  "z {country:gen}" (fill() in ./index.ts). */
  cases?: Record<string, Readonly<Record<string, string>>>
}

/** A whole language, every part merged. */
export interface LanguagePack {
  messages: Dictionary
  screens: string[]
  countryNames: Record<string, string>
  countryAliases: Record<string, string[]>
  placeNames: Record<string, string>
  capitals: Record<string, string>
  cases: Record<string, Readonly<Record<string, string>>>
}

/** Merge a language's parts into one pack. A key in two parts must have the
 *  same text in both (scripts/i18n.test.mjs checks), so the order is moot. */
export function mergeParts(parts: PackPart[]): LanguagePack {
  const pack: LanguagePack = { messages: {}, screens: [], countryNames: {}, countryAliases: {}, placeNames: {}, capitals: {}, cases: {} }
  for (const p of parts) {
    Object.assign(pack.messages, p.messages)
    pack.screens.push(...(p.screens ?? []))
    Object.assign(pack.countryNames, p.countryNames)
    Object.assign(pack.countryAliases, p.countryAliases)
    Object.assign(pack.placeNames, p.placeNames)
    Object.assign(pack.capitals, p.capitals)
    Object.assign(pack.cases, p.cases)
  }
  return pack
}

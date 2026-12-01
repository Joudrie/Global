// Small grammar rules a language applies once t() has filled the
// placeholders: things no single translation can get right, because they
// depend on what the placeholder turns out to hold. Keyed by language; a
// language without an entry needs none. Pure, so scripts/i18n.test.mjs checks
// each rule directly.
//
// Spanish: "de" or "a" before the article "el" contract ("del", "al"), which
// RAE makes compulsory. A country name with its article (nameIn() in
// ./countryCase.ts: "el Reino Unido") can land after either, so "la bandera de
// {country}" comes out "la bandera del Reino Unido" and "de Francia" stays.
// Only the lower-case article contracts: "de El Salvador" keeps its capital,
// as the RAE writes it, and "de él" (the pronoun) has its accent.

const LETTER = "\\p{L}\\p{N}"
const CONTRACT = new RegExp(`(?<![${LETTER}])(de|De|a|A) el(?![${LETTER}])`, "gu")

/** "de el" → "del", "a el" → "al" (and "De el" → "Del" at a sentence's start). */
export const contractSpanish = (s: string) => s.replace(CONTRACT, (_, p: string) => `${p}l`)

export const AFTER_FILL: Record<string, (s: string) => string> = {
  es: contractSpanish,
}

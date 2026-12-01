// Small grammar rules a language applies once t() has filled the
// placeholders: things no single translation can get right, because they
// depend on what the placeholder turns out to hold. Keyed by language; a
// language without an entry needs none. Pure, so scripts/i18n.test.mjs checks
// each rule directly. Also the one plural rule t() reads differently from
// Intl (PLURAL_OF_ZERO, below).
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

// Portuguese: "de", "em", "a" and "por" merge with the article after them
// ("de o" → "do", "em a" → "na", "a a" → "à", "por os" → "pelos"), which the
// norm makes compulsory. nameIn() in ./countryCase.ts gives most country
// names with their article ("o Brasil", "a França", "os Estados Unidos") and
// a translation writes "a bandeira de {country}" or "em {country}", so the
// two meet here: "a bandeira do Brasil", "na França", "dos Estados Unidos",
// while "de Portugal" and "em Cuba" (no article) stay as they are. Only an
// article before a name (a capital, then a small letter) contracts, so a
// translator's own "antes de o jogo começar" (the subject of an infinitive,
// which the norm keeps apart) and "de A a Z" are left alone; "Do" and "Na"
// keep a capital at a sentence's start.

const PT_JOIN: Record<string, Record<string, string>> = {
  de: { o: "do", a: "da", os: "dos", as: "das" },
  em: { o: "no", a: "na", os: "nos", as: "nas" },
  a: { o: "ao", a: "à", os: "aos", as: "às" },
  por: { o: "pelo", a: "pela", os: "pelos", as: "pelas" },
}
const PT_CONTRACT = new RegExp(`(?<![${LETTER}])([Dd]e|[Ee]m|[Aa]|[Pp]or) (os|as|o|a)(?= \\p{Lu}\\p{Ll})`, "gu")

/** "de o Brasil" → "do Brasil", "em a França" → "na França", "a a Itália" →
 *  "à Itália", "por os Estados Unidos" → "pelos Estados Unidos". */
export const contractPortuguese = (s: string) => s.replace(PT_CONTRACT, (_, p: string, article: string) => {
  const joined = PT_JOIN[p.toLowerCase()][article]
  return p[0] === p[0].toLowerCase() ? joined : joined.charAt(0).toUpperCase() + joined.slice(1)
})

export const AFTER_FILL: Record<string, (s: string) => string> = {
  es: contractSpanish,
  pt: contractPortuguese,
}

/** Counts a language puts in another plural form than Intl.PluralRules does,
 *  by language (t() in ./index.ts asks here first). Brazilian Portuguese:
 *  CLDR puts 0 with "one", as it does the fractions below 2 ("1,5 milhão");
 *  a count of zero is plural ("0 jogos", "0 bandeiras"), as Brazilians write
 *  it, so 0 picks the plural. */
export const PLURAL_OF_ZERO: Record<string, Intl.LDMLPluralRule> = {
  pt: "other",
}

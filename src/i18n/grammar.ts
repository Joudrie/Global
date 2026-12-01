// Small grammar rules a language applies once t() has filled the
// placeholders: things no single translation can get right, because they
// depend on what the placeholder turns out to hold. Keyed by language; a
// language without an entry needs none. Pure, so scripts/i18n.test.mjs checks
// each rule directly. Also the one plural rule t() reads differently from
// Intl (PLURAL_OF_ZERO, below), the space French puts before punctuation the
// code adds (SPACE_BEFORE, read by punct() in ./index.ts) and French's "1er"
// in dates (DATE_AFTER).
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

// French: a country name keeps its article in a sentence ("la France", "le
// Japon", "les États-Unis", "l’Iran"; "Cuba", "Israël", "Monaco" take none:
// nameIn() in ./countryCase.ts gives it, from the table there), and the
// article meets the word before it. Once the placeholders are in:
//
// - "de" and "à" contract with "le" and "les": "de le Japon" → "du Japon",
//   "de les États-Unis" → "des États-Unis", "à le Japon" → "au Japon", "à les
//   Pays-Bas" → "aux Pays-Bas". The article of a city's own name contracts too,
//   capital and all: "de Le Caire" → "du Caire", "à Le Cap" → "au Cap". "de
//   la", "de l’", "à la" and "à l’" stay as they are.
// - "en {country}" is the place: in or to a country. "en" takes the name
//   without its article ("en la France" → "en France", "en l’Iran" → "en
//   Iran"), becomes "au" before "le" ("au Japon") and "aux" before "les"
//   ("aux Pays-Bas"); an island state without an article is "à" ("à Cuba",
//   "à Malte", "à Singapour"; FR_AT_BARE), and the three Caribbean states
//   that keep their article take "à la" (FR_AT_LA: "à la Barbade"). "en
//   Israël" and "en Haïti" stay. The test checks every country against the
//   in/to form in countryCase.ts → FR.
// - "de" and "que" elide before a vowel or Haïti's mute h: "de Israël" →
//   "d’Israël", "que Oman" → "qu’Oman", "de Alice" → "d’Alice". Not before a
//   letter on its own ("de A à Z"), a Y or "Ou" said as a w ("de Yaoundé",
//   "de Ouagadougou").
//
// Only an article or a name starting with a capital (a name) is touched, so a
// translator's own "de le voir" or "en les comptant" stay. Capitals keep
// their case at a sentence's start: "De le Japon" → "Du Japon", "En le
// Japon" → "Au Japon", "En Cuba" → "À Cuba".

/** Island states with no article: "à" where the others take "en" ("à Cuba", not "en Cuba"). */
export const FR_AT_BARE: readonly string[] = [
  "Antigua-et-Barbuda", "Bahreïn", "Chypre", "Cuba", "Djibouti", "Madagascar", "Malte", "Maurice", "Monaco", "Nauru",
  "Saint-Christophe-et-Niévès", "Saint-Marin", "Saint-Vincent-et-les-Grenadines", "Sainte-Lucie",
  "Sao Tomé-et-Principe", "Singapour", "Oman", "Taïwan", "Trinité-et-Tobago",
]
/** Island states that keep "la" and take "à la" ("à la Barbade"). */
export const FR_AT_LA: readonly string[] = ["Barbade", "Dominique", "Grenade"]

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const alternation = (names: readonly string[]) => [...names].sort((a, b) => b.length - a.length).map(escapeRe).join("|")
const NAME_START = "(?=\\p{Lu})"
const FR_EN = new RegExp(`(?<![${LETTER}])([Ee]n) (?:(le|les) |(la) |(l’)|)${NAME_START}`, "gu")
const FR_BARE_AT = new RegExp(`^(?:${alternation(FR_AT_BARE)})(?![${LETTER}])`, "u")
const FR_LA_AT = new RegExp(`^(?:${alternation(FR_AT_LA)})(?![${LETTER}])`, "u")
const FR_CONTRACT = new RegExp(`(?<![${LETTER}])([Dd]e|[àÀ]) ([Ll]es?) ${NAME_START}`, "gu")
const VOWEL = "AEIOUÀÂÉÈÊËÎÏÔÛÙÜ"
const FR_ELIDE = new RegExp(`(?<![${LETTER}])([Dd]e|[Qq]ue) (?=(?!Ou[aeiouéèê])(?:[${VOWEL}](?:\\p{Ll}|’)|Haïti))`, "gu")
const cap = (s: string, like: string) => (like[0] === like[0].toUpperCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** "en la France" → "en France", "en le Japon" → "au Japon", "en les
 *  Pays-Bas" → "aux Pays-Bas", "en Cuba" → "à Cuba", "en la Barbade" → "à la
 *  Barbade"; "de le Japon" → "du Japon", "à les États-Unis" → "aux
 *  États-Unis"; "de Israël" → "d’Israël", "que Oman" → "qu’Oman". */
export function contractFrench(s: string): string {
  const placed = s.replace(FR_EN, (all, en: string, leLes: string | undefined, la: string | undefined, elided: string | undefined, at: number, whole: string) => {
    const rest = whole.slice(at + all.length)
    if (leLes) return `${cap(leLes === "le" ? "au" : "aux", en)} `
    if (la) return FR_LA_AT.test(rest) ? `${cap("à", en)} la ` : `${en} `
    if (elided) return `${en} `
    return FR_BARE_AT.test(rest) ? `${cap("à", en)} ` : all
  })
  const contracted = placed.replace(FR_CONTRACT, (_, p: string, article: string) => {
    const joined = p.toLowerCase() === "de" ? (article.toLowerCase() === "le" ? "du" : "des") : (article.toLowerCase() === "le" ? "au" : "aux")
    return `${cap(joined, p)} `
  })
  return contracted.replace(FR_ELIDE, (_, p: string) => `${p.slice(0, -1)}’`)
}

export const AFTER_FILL: Record<string, (s: string) => string> = {
  es: contractSpanish,
  pt: contractPortuguese,
  fr: contractFrench,
}

/** The space a language puts before a punctuation mark that code adds after
 *  translated text (`punct()` in ./index.ts: "Langue : Français"), by
 *  language. French: a no-break space (U+00A0) before ":" and "%", a narrow
 *  no-break space (U+202F) before ";", "!" and "?", as glossary-fr.md asks of
 *  every French string. */
export const SPACE_BEFORE: Record<string, Partial<Record<string, string>>> = {
  fr: { ":": "\u00A0", "%": "\u00A0", ";": "\u202F", "!": "\u202F", "?": "\u202F" },
}

/** A long date written by Intl (localDate() in ./index.ts), made right for
 *  the language: French writes the first of the month as "1er" ("le 1er
 *  décembre 2026"), which Intl doesn't. Short dates ("1 déc.") stay as Intl
 *  writes them, as French apps show them. */
export const DATE_AFTER: Record<string, (text: string, day: number) => string> = {
  fr: (text, day) => (day === 1 ? text.replace(/^1(?=[\s\u00A0\u202F])/, "1er") : text),
}

/** Counts a language puts in another plural form than Intl.PluralRules does,
 *  by language (t() in ./index.ts asks here first). Brazilian Portuguese:
 *  CLDR puts 0 with "one", as it does the fractions below 2 ("1,5 milhão");
 *  a count of zero is plural ("0 jogos", "0 bandeiras"), as Brazilians write
 *  it, so 0 picks the plural. */
export const PLURAL_OF_ZERO: Record<string, Intl.LDMLPluralRule> = {
  pt: "other",
}

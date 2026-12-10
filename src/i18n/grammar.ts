// Small grammar rules a language applies once t() has filled the
// placeholders: things no single translation can get right, because they
// depend on what the placeholder turns out to hold. Keyed by language; a
// language without an entry needs none. Pure, so scripts/i18n.test.mjs checks
// each rule directly. Also the one plural rule t() reads differently from
// Intl (PLURAL_OF_ZERO, below), the space French puts before punctuation the
// code adds (SPACE_BEFORE, read by punct() in ./index.ts), French's "1er"
// in dates (DATE_AFTER) and Italian's "5.000" (GROUP_ALWAYS). Polish needs
// none of those: Intl already writes "5000", "50 000" and "8 grudnia 2026" as
// Polish does, and zero takes the "many" form ("0 flag") as Intl has it.
//
// Spanish: "de" or "a" before the article "el" contract ("del", "al"), which
// RAE makes compulsory. A country name with its article (nameIn() in
// ./countryCase.ts: "el Reino Unido") can land after either, so "la bandera de
// {country}" comes out "la bandera del Reino Unido" and "de Francia" stays.
// Only the lower-case article contracts: "de El Salvador" keeps its capital,
// as the RAE writes it, and "de él" (the pronoun) has its accent.

const LETTER = "\\p{L}\\p{N}"

/** The marks around a name tr() (./react.tsx) will wrap in an element (a bold
 *  country): "\uE000" before it, one of "\uE100"–"\uE1FF" after it (which
 *  element). fill() in ./index.ts gives the name its form inside them, and
 *  the rules below read a name after PLACED as any other, so "w
 *  {country:loc}" with a bold name reads "na <b>Węgrzech</b>" too. Neither is
 *  a letter, so a rule's "(?![letter])" after a name still holds. */
export const PLACED = "\uE000"
export const PLACED_END = 0xe100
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

// Italian: a country name keeps its article in a sentence ("la Francia", "il
// Brasile", "lo Yemen", "l’Italia", "gli Stati Uniti", "i Paesi Bassi", "le
// Filippine"; "Cuba", "Malta", "Israele" take none: nameIn() in
// ./countryCase.ts gives it, from the table there), and the article joins
// the preposition before it, as the norm makes compulsory. Once the
// placeholders are in:
//
// - "di", "a", "da", "su" and "in" merge with il, lo, la, l’, i, gli, le:
//   "di il Brasile" → "del Brasile", "di l’Italia" → "dell’Italia", "di gli
//   Stati Uniti" → "degli Stati Uniti", "a la Francia" → "alla Francia", "da
//   i Paesi Bassi" → "dai Paesi Bassi", "su lo Yemen" → "sullo Yemen". A
//   capital's own article merges too: "di Il Cairo" → "del Cairo", "a
//   L’Avana" → "all’Avana" ("La Valletta" and "La Paz" keep theirs, as
//   Italian writes them).
// - "in {country}" is the place: in or to a country. A singular name drops
//   its article ("in la Francia" → "in Francia", "in il Brasile" → "in
//   Brasile", "in l’Iran" → "in Iran"), but the Regno Unito and the names
//   that are a Repubblica or a Città keep it (IT_IN_ARTICLE: "nel Regno
//   Unito", "nella Repubblica Ceca"); a plural one merges ("negli Stati
//   Uniti", "nei Paesi Bassi", "nelle Filippine"), and the holiday island
//   groups take "alle" (IT_AT_ALLE: "alle Maldive"); an island or city
//   state without an article takes "a" (IT_AT_A: "a Cuba", "a Malta", "a
//   Singapore"), while "in Israele" and "in Andorra" stay. The test checks
//   every country against the in/to form in countryCase.ts → IT.
// - "a" before a name starting with A becomes "ad", as Italian writes it
//   ("ad Amsterdam", "ad Antigua e Barbuda"), and so before Haiti's silent h
//   ("ad Haiti").
//
// Only an article before a name (a capital) is touched, so a translator's own
// "di lo stesso" or "a la carte" stay. A capital at a sentence's start stays
// one: "Di il Brasile" → "Del Brasile", "In Cuba" → "A Cuba".

/** The merged forms, by preposition and article ("l" stands for l’ or l'). */
const IT_JOIN: Record<string, Record<string, string>> = {
  di: { il: "del", lo: "dello", la: "della", l: "dell", i: "dei", gli: "degli", le: "delle" },
  a: { il: "al", lo: "allo", la: "alla", l: "all", i: "ai", gli: "agli", le: "alle" },
  da: { il: "dal", lo: "dallo", la: "dalla", l: "dall", i: "dai", gli: "dagli", le: "dalle" },
  in: { il: "nel", lo: "nello", la: "nella", l: "nell", i: "nei", gli: "negli", le: "nelle" },
  su: { il: "sul", lo: "sullo", la: "sulla", l: "sull", i: "sui", gli: "sugli", le: "sulle" },
}
/** Singular names that keep their article after "in" ("nel Regno Unito", "nella Repubblica Ceca"). */
export const IT_IN_ARTICLE: readonly string[] = [
  "Regno Unito", "Repubblica Ceca", "Repubblica Dominicana", "Repubblica Centrafricana", "Repubblica del Congo",
  "Città del Vaticano",
]
/** Plural island groups that take "alle", not "nelle" ("alle Maldive"). */
export const IT_AT_ALLE: readonly string[] = ["Bahamas", "Comore", "Figi", "Maldive", "Seychelles"]
/** Island and city states with no article: "a" where the others take "in" ("a Cuba"). */
export const IT_AT_A: readonly string[] = [
  "Antigua e Barbuda", "Barbados", "Capo Verde", "Cipro", "Cuba", "Dominica", "Gibuti", "Grenada", "Haiti", "Kiribati",
  "Malta", "Mauritius", "Monaco", "Nauru", "Palau", "Saint Kitts e Nevis", "Saint Lucia", "Saint Vincent e Grenadine",
  "Samoa", "San Marino", "São Tomé e Príncipe", "Singapore", "Taiwan", "Timor Est", "Tonga", "Trinidad e Tobago",
  "Tuvalu", "Vanuatu",
]
const IT_ARTICLE = "il|lo|la|i|gli|le"
const IT_IN = new RegExp(`(?<![${LETTER}])([Ii]n) (?:(${IT_ARTICLE}) |(l)(['’])|)${NAME_START}`, "gu")
const IT_CONTRACT = new RegExp(`(?<![${LETTER}])([Dd]i|[Aa]|[Dd]a|[Ii]n|[Ss]u) (?:(${IT_ARTICLE}|Il) |([lL])(['’]))${NAME_START}`, "gu")
const IT_AD = new RegExp(`(?<![${LETTER}'’])([Aa]) (?=A\\p{Ll}|Haiti(?![${LETTER}]))`, "gu")
const IT_KEEP = new RegExp(`^(?:${alternation(IT_IN_ARTICLE)})(?![${LETTER}])`, "u")
const IT_ALLE = new RegExp(`^(?:${alternation(IT_AT_ALLE)})(?![${LETTER}])`, "u")
const IT_BARE_A = new RegExp(`^(?:${alternation(IT_AT_A)})(?![${LETTER}])`, "u")
const PLURAL = new Set(["i", "gli", "le"])

/** "in la Francia" → "in Francia", "in gli Stati Uniti" → "negli Stati
 *  Uniti", "in il Regno Unito" → "nel Regno Unito", "in le Maldive" → "alle
 *  Maldive", "in Cuba" → "a Cuba"; "di il Brasile" → "del Brasile", "a
 *  l’Italia" → "all’Italia", "di Il Cairo" → "del Cairo"; "a Amsterdam" →
 *  "ad Amsterdam". */
export function contractItalian(s: string): string {
  const placed = s.replace(IT_IN, (all, inn: string, article: string | undefined, l: string | undefined, apostrophe: string | undefined, at: number, whole: string) => {
    const rest = whole.slice(at + all.length)
    if (article && PLURAL.has(article)) return `${cap(IT_ALLE.test(rest) ? "alle" : IT_JOIN.in[article], inn)} `
    if (article) return IT_KEEP.test(rest) ? `${cap(IT_JOIN.in[article], inn)} ` : `${inn} `
    if (l) return IT_KEEP.test(rest) ? `${cap(IT_JOIN.in.l, inn)}${apostrophe}` : `${inn} `
    return IT_BARE_A.test(rest) ? `${cap(/^(A|Haiti)/.test(rest) ? "ad" : "a", inn)} ` : all
  })
  const joined = placed.replace(IT_CONTRACT, (_, p: string, article: string | undefined, _l: string | undefined, apostrophe: string | undefined) => {
    const forms = IT_JOIN[p.toLowerCase()]
    return article ? `${cap(forms[article.toLowerCase()], p)} ` : `${cap(forms.l, p)}${apostrophe}`
  })
  return joined.replace(IT_AD, (_, a: string) => `${a}d `)
}

// Polish: no articles, but a country's name declines, and the translation
// picks its case with the placeholder ("w {country:loc}", "z {country:gen}":
// fill() in ./index.ts, from the forms in ./countryCase.ts → PL). What no
// translation can know is the preposition the name takes, so once the
// placeholders are in:
//
// - "w" before an island or one of the neighbours that keep "na" becomes
//   "na" (PL_ON: "w Węgrzech" → "na Węgrzech", "w Kubie" → "na Kubie", "w
//   Filipinach" → "na Filipinach"), and "do" before one becomes "na" with the
//   accusative ("do Węgier" → "na Węgry", "do Kuby" → "na Kubę"): in, to.
// - "w" becomes "we" before a name starting with W or F and a consonant ("we
//   Francji", "we Włoszech"; "w Wietnamie" stays), and "z" becomes "ze"
//   before S, Z, Ś, Ź or Ż and a consonant ("ze Szwecji", "ze Stanów
//   Zjednoczonych", "ze Sri Lanki"; "z Serbii" stays), as Polish says them.
//
// Only a preposition before a name (a capital letter) is touched, so a
// translator's own "w ogóle" or "z flagą" stay. A capital at a sentence's
// start stays one: "W {country:loc}" → "Na Węgrzech", "We Francji". The test
// checks every country's in, to and from against ./countryCase.ts → PL.

/** The countries that take "na" (in, to), as [locative, genitive,
 *  accusative]: "na Węgrzech", "na Węgry"; "z Węgier" keeps "z". */
export const PL_ON: readonly (readonly [loc: string, gen: string, acc: string])[] = [
  ["Białorusi", "Białorusi", "Białoruś"], ["Cyprze", "Cypru", "Cypr"], ["Węgrzech", "Węgier", "Węgry"], ["Islandii", "Islandii", "Islandię"],
  ["Łotwie", "Łotwy", "Łotwę"], ["Litwie", "Litwy", "Litwę"], ["Malcie", "Malty", "Maltę"], ["Słowacji", "Słowacji", "Słowację"],
  ["Ukrainie", "Ukrainy", "Ukrainę"], ["Komorach", "Komorów", "Komory"],
  ["Wybrzeżu Kości Słoniowej", "Wybrzeża Kości Słoniowej", "Wybrzeże Kości Słoniowej"], ["Madagaskarze", "Madagaskaru", "Madagaskar"],
  ["Mauritiusie", "Mauritiusa", "Mauritius"], ["Wyspach Świętego Tomasza i Książęca", "Wysp Świętego Tomasza i Książęca", "Wyspy Świętego Tomasza i Książęca"],
  ["Seszelach", "Seszeli", "Seszele"], ["Malediwach", "Malediwów", "Malediwy"], ["Filipinach", "Filipin", "Filipiny"], ["Sri Lance", "Sri Lanki", "Sri Lankę"],
  ["Tajwanie", "Tajwanu", "Tajwan"], ["Antigui i Barbudzie", "Antigui i Barbudy", "Antiguę i Barbudę"], ["Bahamach", "Bahamów", "Bahamy"],
  ["Barbadosie", "Barbadosu", "Barbados"], ["Kubie", "Kuby", "Kubę"], ["Dominice", "Dominiki", "Dominikę"], ["Dominikanie", "Dominikany", "Dominikanę"],
  ["Grenadzie", "Grenady", "Grenadę"], ["Haiti", "Haiti", "Haiti"], ["Jamajce", "Jamajki", "Jamajkę"],
  ["Saint Kitts i Nevis", "Saint Kitts i Nevis", "Saint Kitts i Nevis"], ["Saint Lucia", "Saint Lucia", "Saint Lucia"],
  ["Saint Vincent i Grenadynach", "Saint Vincent i Grenadyn", "Saint Vincent i Grenadyny"], ["Trynidadzie i Tobago", "Trynidadu i Tobago", "Trynidad i Tobago"],
  ["Fidżi", "Fidżi", "Fidżi"], ["Kiribati", "Kiribati", "Kiribati"], ["Wyspach Marshalla", "Wysp Marshalla", "Wyspy Marshalla"], ["Nauru", "Nauru", "Nauru"],
  ["Palau", "Palau", "Palau"], ["Samoa", "Samoa", "Samoa"], ["Wyspach Salomona", "Wysp Salomona", "Wyspy Salomona"], ["Tonga", "Tonga", "Tonga"],
  ["Tuvalu", "Tuvalu", "Tuvalu"], ["Vanuatu", "Vanuatu", "Vanuatu"],
]
const PL_VOWEL = "aąeęioóuyAĄEĘIOÓUY"
// A name tr() will wrap in an element has PLACED before it (above).
const PL_NAME = `${PLACED}?`
const PL_ON_LOC = new RegExp(`(?<![${LETTER}])([Ww]) (?=${PL_NAME}(?:${alternation(PL_ON.map(r => r[0]))})(?![${LETTER}]))`, "gu")
const PL_TO_ACC = new Map(PL_ON.map(([, gen, acc]) => [gen, acc]))
const PL_ON_TO = new RegExp(`(?<![${LETTER}])([Dd]o) (${PL_NAME})(${alternation([...PL_TO_ACC.keys()])})(?![${LETTER}])`, "gu")
const PL_WE = new RegExp(`(?<![${LETTER}])([Ww]) (?=${PL_NAME}[WF][^${PL_VOWEL}\\s])`, "gu")
const PL_ZE = new RegExp(`(?<![${LETTER}])([Zz]) (?=${PL_NAME}(?:Sz|[SZŚŹŻ](?!z))[^${PL_VOWEL}\\s])`, "gu")

/** "w Węgrzech" → "na Węgrzech", "do Węgier" → "na Węgry", "w Francji" →
 *  "we Francji", "z Szwecji" → "ze Szwecji". */
export function prepositionsPolish(s: string): string {
  return s
    .replace(PL_ON_LOC, (_, w: string) => `${cap("na", w)} `)
    .replace(PL_ON_TO, (_, d: string, mark: string, gen: string) => `${cap("na", d)} ${mark}${PL_TO_ACC.get(gen)}`)
    .replace(PL_WE, (_, w: string) => `${w}e `)
    .replace(PL_ZE, (_, z: string) => `${z}e `)
}

export const AFTER_FILL: Record<string, (s: string) => string> = {
  es: contractSpanish,
  pt: contractPortuguese,
  fr: contractFrench,
  it: contractItalian,
  pl: prepositionsPolish,
}

/** Languages that group a four-digit number's thousands, which Intl leaves
 *  alone for them (CLDR's minimum grouping digits): Italian writes "5.000",
 *  as Italian news, shops and apps do, where Intl writes "5000". num() in
 *  ./index.ts asks Intl to group always for them ("50.000" doesn't change;
 *  it-CH writes "5’000"). */
export const GROUP_ALWAYS: ReadonlySet<string> = new Set(["it"])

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

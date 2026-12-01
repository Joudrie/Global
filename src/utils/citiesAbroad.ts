// Cities Abroad: answer matching, round building and scoring.
//
// A round shows a city's name in another language ("Benetke", Slovenian) and
// the player names the city in English ("Venice"). Ten right before three
// strikes wins. The names come from Wikidata (scripts/cities-abroad/fetch.mjs
// → src/data/citiesAbroad.ts); this file is the city side of the engine the
// three Abroad games share (src/utils/abroad.ts), used by the screen, the
// fetch script and the tests.
import { acceptedSet, foldName, judgeTyped, looksLikeAny, pickChoices, pickEntries, MAX_ROUNDS } from "./abroad"
import type { AbroadEntry, GuessField, Tier, Verdict } from "./abroad"
import { t, msg, lang } from "../i18n"
import { capitalName, cityName, countryName, typedSpellings } from "../i18n/places"
import { FLAGS } from "../data/flags"
import { CAPITALS } from "../data/capitals"

// The engine's shared pieces, under the names this game has always used.
export {
  TIERS, TARGET, STRIKES, MAX_ROUNDS, MAX_OTHER_SCRIPT, foldName, squash, soundFold, editDistance, nearlySame,
  nameWords, contentWords, coreOf, slugOf, typoAllowance, roundPoints, gameState, listLanguages,
} from "./abroad"
export type { Tier, AnswerMode, Value, Verdict, GameState } from "./abroad"

/** The example on each difficulty button: a real name from that tier (tested). */
export const TIER_SAMPLES: Record<Tier, { name: string; lang: string }> = {
  easy: { name: "Wien", lang: "de" },
  medium: { name: "Mailand", lang: "de" },
  hard: { name: "Pietari", lang: "fi" },
}
/** The examples in another language, where the English ones are its own
 *  names (Wien, Mailand): real names from each tier it still plays. */
export const TIER_SAMPLES_IN: Record<string, Record<Tier, { name: string; lang: string }>> = {
  de: { easy: { name: "Londres", lang: "fr" }, medium: { name: "Mediolan", lang: "pl" }, hard: { name: "Pietari", lang: "fi" } },
}

/** One city: the English answer and its country. */
export interface AbroadCity {
  id: string          // a slug of the English name ("saint-petersburg")
  city: string        // the English name ("Saint Petersburg")
  country: string     // as in FLAGS ("Russia"); a few disputed cities say so ("Israel / Palestine")
  code: string        // ISO code of the country in FLAGS ("RU")
  region: string      // the country's region in FLAGS
  capital: boolean    // the country's capital (never for split or disputed capitals)
}

/** One foreign name for a city, in one or more languages that write it the same way. */
export interface AbroadName extends AbroadEntry {
  city: string        // AbroadCity id
}

// ── Answers ────────────────────────────────────────────────────────────────

// Other English names people type for a city, by city id. Accents, hyphens,
// "City", "The" and "St" for "Saint" are handled by foldName, so they need
// no entry here. Old English names that are still in use count; a city's
// name in another language never does.
export const CITY_ALIASES: Record<string, string[]> = {
  "washington-dc": ["Washington", "Washington DC", "DC"],
  "new-york": ["New York City", "NYC", "NY"],
  "los-angeles": ["LA", "L.A."],
  "san-francisco": ["SF"],
  "mexico-city": ["Mexico"],
  "rio-de-janeiro": ["Rio"],
  "kuala-lumpur": ["KL"],
  "hong-kong": ["HK"],
  "ho-chi-minh-city": ["Ho Chi Minh", "HCMC", "Saigon"],
  "kyiv": ["Kiev"],
  "istanbul": ["Constantinople"],
  "beijing": ["Peking"],
  "mumbai": ["Bombay"],
  "kolkata": ["Calcutta"],
  "chennai": ["Madras"],
  "bengaluru": ["Bangalore"],
  "yangon": ["Rangoon"],
  "guangzhou": ["Canton"],
  "chongqing": ["Chungking"],
  "nanjing": ["Nanking"],
  "xian": ["Sian"],
  "thessaloniki": ["Saloniki", "Salonica", "Salonika", "Thessalonica"],
  "saint-petersburg": ["Petersburg"],
  "the-hague": ["Hague"],
  "almaty": ["Alma-Ata"],
  "south-tarawa": ["Tarawa"],
  "kharkiv": ["Kharkov"],
  "odesa": ["Odessa"],
  "varanasi": ["Benares"],
  "tianjin": ["Tientsin"],
  "izmir": ["Smyrna"],
  "antalya": ["Adalia"],
  "szczecin": ["Stettin"],
  "poznan": ["Posen"],
  "veliky-novgorod": ["Novgorod"],
  "astana": ["Nur-Sultan"],
  "ulaanbaatar": ["Ulan Bator"],
  "naypyidaw": ["Naypyitaw", "Nay Pyi Taw"],
  "ashgabat": ["Ashkhabad"],
  "pristina": ["Prishtina"],
  "kathmandu": ["Katmandu"],
  "sanaa": ["Sana"],
  "chisinau": ["Kishinev"],
  "tbilisi": ["Tiflis"],
  "lviv": ["Lvov", "Lemberg"],
  "gdansk": ["Danzig"],
  "wroclaw": ["Breslau"],
  "krakow": ["Cracow"],
  "zaragoza": ["Saragossa"],
  "frankfurt": ["Frankfurt am Main"],
  "freiburg": ["Freiburg im Breisgau"],
  "hanover": ["Hannover"],
  "basel": ["Basle"],
  "bern": ["Berne"],
  "tehran": ["Teheran"],
  "marrakesh": ["Marrakech"],
  "fez": ["Fes"],
  "tangier": ["Tangiers"],
  "jeddah": ["Jidda", "Jiddah"],
  "mecca": ["Makkah"],
  "medina": ["Madinah"],
  "quebec-city": ["Quebec"],
}

/** Every folded answer that counts as right for this city. `local` gives a
 *  city's name in the language in use (localCities), which counts too. */
export function acceptedAnswers(c: Pick<AbroadCity, "id" | "city">, local?: LocalCities): Set<string> {
  const own = local?.get(c.id)
  return acceptedSet([c.city, ...(CITY_ALIASES[c.id] ?? []), ...(own ? typedSpellings(own) : [])])
}

// ── In another language ────────────────────────────────────────────────────
// A German player answers "Mailand" or "Milan": a city's name in the language
// in use is, for a capital, its name in i18n/places.ts (Wien); else the city's
// name in the language's dictionary (cityName: "Florence" → „Florencia“), which
// Wikidata's labels often leave out because they look like the English; else
// that language's own name in the data (Mailand, Köln, Den Haag); else the
// English. It shows as the answer and counts when typed. Rounds that show it,
// or a name spelled nearly like it, are left out (playableCityNames).

/** City id → its name in the language in use, where that differs from the English. */
export type LocalCities = Map<string, string>
const localByLang = new Map<string, WeakMap<AbroadName[], LocalCities>>()
/** The cities' names in the language in use (empty in English). */
export function localCities(names: AbroadName[], cities: Record<string, AbroadCity>): LocalCities {
  const here = lang()
  if (here === "en") return new Map()
  let byList = localByLang.get(here)
  if (!byList) { byList = new WeakMap(); localByLang.set(here, byList) }
  let out = byList.get(names)
  if (out) return out
  out = new Map()
  for (const c of Object.values(cities)) {
    // A capital by its country (our list spells it without accents: Reykjavik, Sao Tome).
    const capital = c.capital ? CAPITAL_OF.get(c.code) : undefined
    const own = capital ? capitalName(capital) : cityName(c.city)
    if (own !== c.city && own !== capital) out.set(c.id, own)
  }
  const theirs = NOT_OURS[here]
  for (const n of names) if (n.langs.includes(here) && !out.has(n.city) && cities[n.city] && !theirs?.has(n.name)) out.set(n.city, n.name)
  byList.set(names, out)
  return out
}
const CAPITAL_OF = new Map(CAPITALS.map(c => [c.code, c.capital]))
/** Names the data gives a language that its players don't use: Wikidata's
 *  Portuguese labels are Portugal's, and Brazil keeps these cities' own names
 *  (Stuttgart, not Estugarda). They never become the answer, so the English
 *  stands; a round still never shows them (they're the language's own). The
 *  other Portugal-only forms (Nova Iorque, Colónia) lose to the dictionary's
 *  Brazilian name (cityName: Nova York, Colônia). French writes South Sudan's
 *  capital Juba, as its capital list does, not Wikidata's Djouba. */
const NOT_OURS: Record<string, ReadonlySet<string>> = {
  pt: new Set(["Avinhão", "Carcóvia", "Estugarda", "Ruão", "Utreque"]),
  fr: new Set(["Djouba"]),
}

/** A city's name as the game shows it in the language in use ("Mailand"; "Milan" in English). */
export const shownCity = (c: AbroadCity, local?: LocalCities) => local?.get(c.id) ?? c.city

const NAME_CODE = new Map(FLAGS.map(f => [f.name, f.code]))
/** The city's country in the language in use ("Italien"; "Israel / Palästina"). */
export function shownCountryOf(c: AbroadCity): string {
  if (c.code) return countryName(c.code, c.country)
  return c.country.split(" / ").map(n => countryName(NAME_CODE.get(n) ?? "", n)).join(" / ")
}

/** True when a name gives a round away in the language in use, though not in
 *  English: it is that language's own name for the city, or is spelled
 *  (nearly) like it. Never in English. */
export function cityFreeInLanguage(n: AbroadName, local: LocalCities): boolean {
  const here = lang()
  if (here === "en") return false
  if (n.langs.includes(here)) return true
  const own = local.get(n.city)
  return !!own && looksLikeAny([own], n.roman ?? n.name)
}

const playableByLang = new Map<string, WeakMap<AbroadName[], AbroadName[]>>()
/** The names a game can show in the language in use: all of them in English. */
export function playableCityNames(names: AbroadName[], cities: Record<string, AbroadCity>): AbroadName[] {
  const here = lang()
  if (here === "en") return names
  let byList = playableByLang.get(here)
  if (!byList) { byList = new WeakMap(); playableByLang.set(here, byList) }
  let out = byList.get(names)
  if (!out) {
    const local = localCities(names, cities)
    out = names.filter(n => !cityFreeInLanguage(n, local))
    byList.set(names, out)
  }
  return out
}

/** True when a shown name is spelled the same as, or nearly the same as, the
 *  city's English name or an accepted alternative: those rounds are a copying
 *  exercise ("Havanna", "Berlino", "Prag"), so the game never shows them.
 *  `shown` is the name, or its Latin spelling for a non-Latin script. */
export function looksLikeAnswer(c: Pick<AbroadCity, "id" | "city">, shown: string): boolean {
  return looksLikeAny([c.city, ...(CITY_ALIASES[c.id] ?? [])], shown)
}

/** Judge a typed answer. Exact (after folding) or an accepted alternative is
 *  right. A few slips (typoAllowance) are right too, unless the guess is just
 *  as close to another city's English name, or no further from the name on
 *  the card than from the answer (copying "Lontoo" isn't "London"). */
export function judgeAnswer(c: Pick<AbroadCity, "id" | "city">, typed: string, shown: string, others: Pick<AbroadCity, "id" | "city">[], local?: LocalCities): Verdict {
  return judgeTyped(acceptedAnswers(c, local), typed, shown, others.filter(o => o.id !== c.id).map(o => acceptedAnswers(o, local)))
}

/** True when `picked` (a 4-choices button: the English name, or the name in the language in use) is this city. */
export const isCity = (c: Pick<AbroadCity, "id" | "city">, picked: string, local?: LocalCities) => acceptedAnswers(c, local).has(foldName(picked))

// ── The answer box ─────────────────────────────────────────────────────────

/** The answer box's attributes: none mentions a name, or iOS offers contacts. */
export const GUESS_FIELD = {
  id: "ca-guess",
  placeholder: msg("City in English"),
  label: msg("The city in English"),
  autoComplete: "off",
  autoCorrect: "off",
  autoCapitalize: "words",
  spellCheck: false,
  enterKeyHint: "go",
} as const satisfies GuessField

// ── Rounds ─────────────────────────────────────────────────────────────────

export interface Round {
  entry: AbroadName
  city: AbroadCity
  choices: string[]   // four English city names for "4 choices" mode, one of them right
}

/** The rounds of one game in a tier: up to MAX_ROUNDS different cities, at
 *  most two from one language where the pool allows (then three, then any),
 *  played gentlest first, the way the paper game built up. Every city has the
 *  same chance however many names it has; odder names come up more often. */
export function pickRounds(names: AbroadName[], cities: Record<string, AbroadCity>, tier: Tier, rng: () => number, count = MAX_ROUNDS): Round[] {
  const picked = pickEntries(names, n => n.city, id => !!cities[id], tier, rng, count)
  const all = Object.values(cities)
  return picked.map(entry => ({ entry, city: cities[entry.city], choices: choicesFor(entry, cities[entry.city], all, rng) }))
}

const asChoice = (c: AbroadCity) => ({ id: c.id, answer: c.city, code: c.code, region: c.region })

/** The right city and three wrong ones: cities in the same country or region
 *  and ones whose spelling looks like the foreign name, never a second right answer. */
export function choicesFor(entry: AbroadName, answer: AbroadCity, all: AbroadCity[], rng: () => number): string[] {
  return pickChoices(entry.roman ?? entry.name, asChoice(answer), acceptedAnswers(answer), all.map(asChoice), rng)
}

// The hints as whole sentences, for languages whose "in" changes with the
// region ("im Nahen Osten") or that can't put an article-taking country after
// "in" ("in der Schweiz").
const CAPITAL_IN: Record<string, string> = {
  Europe: msg("A capital in Europe, starting with {letter}"),
  Africa: msg("A capital in Africa, starting with {letter}"),
  Asia: msg("A capital in Asia, starting with {letter}"),
  Americas: msg("A capital in Americas, starting with {letter}"),
  "Middle East": msg("A capital in Middle East, starting with {letter}"),
  Oceania: msg("A capital in Oceania, starting with {letter}"),
}
const CITY_IN: Record<string, string> = {
  Europe: msg("A city in Europe, starting with {letter}"),
  Africa: msg("A city in Africa, starting with {letter}"),
  Asia: msg("A city in Asia, starting with {letter}"),
  Americas: msg("A city in Americas, starting with {letter}"),
  "Middle East": msg("A city in Middle East, starting with {letter}"),
  Oceania: msg("A city in Oceania, starting with {letter}"),
}

/** The hint: the country, unless the country's name gives the city away
 *  (Singapore, Kuwait City, Tunis), then the region and first letter, of the
 *  city's name in the language in use (`local`). */
export function hintFor(c: AbroadCity, local?: LocalCities): string {
  const city = foldName(c.city), country = foldName(c.country)
  const letter = shownCity(c, local)[0]
  if (city.includes(country) || country.includes(city) || c.country.includes("/")) {
    const key = (c.capital ? CAPITAL_IN : CITY_IN)[c.region]
    return key ? t(key, { letter }) : `${c.capital ? "A capital" : "A city"} in ${c.region}, starting with ${letter}`
  }
  return c.capital ? t("The capital of {country}", { country: shownCountryOf(c) }) : t("A city in {country}", { country: shownCountryOf(c) })
}

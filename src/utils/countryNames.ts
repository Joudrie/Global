// Countries Abroad and Native Names: the country side of the Abroad engine
// (src/utils/abroad.ts).
//
// Countries Abroad shows a country's name as another language writes it
// ("Allemagne", French) and the player names the country in English
// ("Germany"). Native Names shows what a country calls itself in its own
// official language ("Suomi", Finnish). Both run on the same rules as Cities
// Abroad: ten right before three strikes. The names come from Wikidata
// (scripts/country-names/fetch.mjs → src/data/countriesAbroad.ts and
// src/data/nativeNames.ts); this file is the logic the screen, the fetch
// script and the tests share.
import { FLAGS } from "../data/flags"
import {
  acceptedSet, editDistance, foldName, judgeTyped, looksLikeAny, nameWords, nearlySame, pickChoices, pickEntries,
  soundFold, typoAllowance, MAX_OTHER_SCRIPT, MAX_ROUNDS,
} from "./abroad"
import type { AbroadEntry, AbroadRound, GuessField, Tier, Verdict } from "./abroad"
import { t, msg, lang } from "../i18n"
import { countryName, localNames, typedSpellings } from "../i18n/places"

/** One country: the English answer and its region. */
export interface AbroadCountry {
  id: string          // ISO code, as in FLAGS ("DE")
  country: string     // the English name ("Germany")
  region: string      // the region in FLAGS ("Europe")
}

/** One name for a country, in one or more languages that write it the same way. */
export interface CountryName extends AbroadEntry {
  country: string     // AbroadCountry id
}

// English names to show instead of the site's short form ("UAE" reads badly
// in "It's UAE"); the short form is still a right answer.
const DISPLAY: Record<string, string> = { AE: "United Arab Emirates" }

/** Every country in FLAGS: the 193 UN members, Kosovo, Taiwan, Palestine and Vatican City. */
export const COUNTRIES: Record<string, AbroadCountry> = Object.fromEntries(
  FLAGS.map(f => [f.code, { id: f.code, country: DISPLAY[f.code] ?? f.name, region: f.region }]))
const COUNTRY_LIST = Object.values(COUNTRIES)

// ── Answers ────────────────────────────────────────────────────────────────

// Other English names people type for a country, by code. Accents, hyphens,
// "the" and "St" for "Saint" are handled by foldName, so they need no entry
// here. A country's name in another language never counts ("Deutschland" is
// not "Germany"), nor does one that fits two countries (VAGUE).
export const COUNTRY_ALIASES: Record<string, string[]> = {
  US: ["USA", "US", "America", "United States of America"],
  GB: ["UK", "Britain", "Great Britain", "United Kingdom of Great Britain and Northern Ireland"],
  AE: ["UAE", "Emirates"],
  CZ: ["Czechia"],
  NL: ["Holland"],
  CI: ["Ivory Coast", "Cote d'Ivoire"],
  MM: ["Burma"],
  SZ: ["Swaziland"],
  TL: ["East Timor"],
  TR: ["Türkiye"],
  CV: ["Cabo Verde"],
  CD: ["DRC", "Democratic Republic of the Congo", "DR of the Congo", "Congo-Kinshasa"],
  CG: ["Congo-Brazzaville", "Congo Republic"],
  KR: ["Republic of Korea", "S Korea"],
  KP: ["DPRK", "Democratic People's Republic of Korea", "N Korea"],
  MK: ["Macedonia"],
  VA: ["Vatican", "Holy See"],
  BA: ["Bosnia", "Bosnia-Herzegovina"],
  CN: ["People's Republic of China", "PRC"],
  TW: ["Republic of China", "ROC"],
  PS: ["State of Palestine", "Palestinian Territories"],
  RU: ["Russian Federation"],
  MD: ["Republic of Moldova"],
  LA: ["Lao", "Lao PDR"],
  VN: ["Viet Nam"],
  KN: ["Saint Kitts"],
  VC: ["Saint Vincent"],
  TT: ["Trinidad"],
  AG: ["Antigua"],
  ST: ["Sao Tome"],
  FM: ["Federated States of Micronesia"],
  PG: ["PNG"],
  CF: ["CAR"],
  SA: ["Saudi", "KSA"],
  BN: ["Brunei Darussalam"],
  KG: ["Kyrgyz Republic"],
  IE: ["Republic of Ireland"],
}

/** Short names that fit two countries: never a right answer for either
 *  (typing one asks which), and a card that reads as one alone is never shown. */
export const VAGUE: Record<string, string[]> = {
  CG: ["Congo"], CD: ["Congo"],
  KR: ["Korea"], KP: ["Korea"],
}

const answersOf = (c: Pick<AbroadCountry, "id" | "country">) => [c.country, ...(COUNTRY_ALIASES[c.id] ?? [])]

// ── In another language ────────────────────────────────────────────────────
// A German player sees "Allemagne" and may answer "Deutschland" or "Germany",
// a Spanish one "Alemania": the answer shows in the language in use
// (i18n/places.ts), and its names count as well as the English ones (as typed
// without the language's own letters too: Oesterreich).
// Rounds whose name is, or nearly is, the answer in that language are left out
// (playable below), as those near the English are left out of the data.

/** A country's name in the language in use ("Deutschland"; "Germany" in English). */
export const shownCountry = (c: Pick<AbroadCountry, "id" | "country">) => countryName(c.id, c.country)

/** The names a player of the language in use may type besides the English ones (none in English). */
function localAnswers(id: string): string[] {
  if (lang() === "en") return []
  return [...new Set(localNames(id).flatMap(n => typedSpellings(n)))]
}

const acceptedByLang = new Map<string, Map<string, Set<string>>>()
/** Every folded answer that counts as right in the language in use: the
 *  English ones (acceptedAnswers) and, in another language, its names too. */
function acceptedHere(c: Pick<AbroadCountry, "id" | "country">): Set<string> {
  const here = lang()
  if (here === "en") return acceptedAnswers(c)
  let byId = acceptedByLang.get(here)
  if (!byId) { byId = new Map(); acceptedByLang.set(here, byId) }
  let set = byId.get(c.id)
  if (!set) { set = acceptedSet([...answersOf(c), ...localAnswers(c.id)]); byId.set(c.id, set) }
  return set
}

/** Every folded answer that counts as right for this country. */
export function acceptedAnswers(c: Pick<AbroadCountry, "id" | "country">): Set<string> {
  return acceptedSet(answersOf(c))
}
const ACCEPTED = new Map(COUNTRY_LIST.map(c => [c.id, acceptedAnswers(c)]))

/** True when `picked` (a 4-choices button: the English name, or the name in the language in use) is this country. */
export const isCountry = (c: Pick<AbroadCountry, "id" | "country">, picked: string) => acceptedHere(c).has(foldName(picked))

/** Judge a typed answer. Exact (after folding) or an accepted alternative is
 *  right. A name that fits two countries ("Congo", "Korea") is vague, so
 *  wrong. A few slips are right too, unless the guess is just as close to
 *  another country's name ("Nigera" is as near Niger as Nigeria, "Austria" is
 *  never Australia) or no further from the card than from the answer. Every
 *  country in FLAGS counts as another, not only those in the game. */
export function judgeCountry(c: Pick<AbroadCountry, "id" | "country">, typed: string, shown: string): Verdict {
  const q = foldName(typed)
  const mine = acceptedHere(c)
  if (q && !mine.has(q) && (VAGUE[c.id] ?? []).some(v => editDistance(q, foldName(v)) <= typoAllowance(foldName(v).length)))
    return { correct: false, misspelt: false, near: false, vague: true }
  const others: Set<string>[] = []
  if (lang() === "en") { for (const [id, set] of ACCEPTED) if (id !== c.id) others.push(set) }
  else for (const o of COUNTRY_LIST) if (o.id !== c.id) others.push(acceptedHere(o))
  return judgeTyped(mine, typed, shown, others)
}

// ── Never a free round ─────────────────────────────────────────────────────

// Letters foldName doesn't know, as the nearest plain letter: the Azerbaijani
// schwa (Azərbaycan) and the Pan-Nigerian hooked letters. (Cities Abroad
// keeps foldName as it is, so its names don't change.)
const latinOf = (s: string) => s.replace(/[əɛ]/g, "e").replace(/[ƏƐ]/g, "E").replace(/ɔ/g, "o").replace(/Ɔ/g, "O").replace(/ɣ/g, "gh")

// Words of a name that don't tell a country apart: a card that shows every
// other word of the name gives it away ("Îles Marshall"). The names checked
// are the English ones and, in another language, its own (Marshallinseln,
// Islas Marshall), so each language Globalio speaks lists its words, folded
// (no accents). Words under three letters never count anyway. One set serves
// every language, so a word here must tell no English name apart: "san"
// stays out, as it's half of San Marino.
const GENERIC_WORDS: Record<string, readonly string[]> = {
  en: ["and", "of", "the", "islands", "island", "republic", "saint"],
  de: ["und", "der", "die", "das", "von", "inseln", "insel", "republik", "sankt"],
  es: ["del", "las", "los", "islas", "isla", "republica", "santa", "santo"],
  pt: ["dos", "das", "ilhas", "ilha"],
  fr: ["des", "les", "iles", "ile", "republique", "sainte"],
  it: ["della", "delle", "degli", "isole", "isola", "repubblica"],
  pl: ["wyspy", "wysp", "wyspa", "republika", "republiki"],
}
const GENERIC = new Set(Object.values(GENERIC_WORDS).flat())
const telling = (s: string) => nameWords(s).filter(w => w.length >= 3 && !GENERIC.has(w))

/** True when a shown name holds a country's name: every telling word of the
 *  English name or an alternative ("Bosna i Hercegovina", "Îles Marshall",
 *  "Santa Lucía"), or the one telling word inside a longer word
 *  ("Marshallinseln", "Vatikanstadt"). `fold` is soundFold for Countries
 *  Abroad and foldName for Native Names. */
export function holdsAnswer(c: Pick<AbroadCountry, "id" | "country">, shown: string, fold: (s: string) => string = soundFold): boolean {
  return holdsAny(answersOf(c), shown, fold)
}
function holdsAny(answers: string[], shown: string, fold: (s: string) => string): boolean {
  const words = nameWords(latinOf(shown)).map(fold)
  const whole = fold(latinOf(shown))
  return answers.some(a => {
    const need = telling(a).map(fold)
    if (!need.length) return false
    if (need.every(x => words.some(w => nearlySame(w, x)))) return true
    return need.length === 1 && need[0].length >= 5 && whole.includes(need[0])
  })
}

/** Countries Abroad: true when a shown name is spelled the same or nearly the
 *  same as the English name, an alternative or a name that fits two
 *  countries, on the plain and the sound-alike spelling ("Rusia", "Kenia",
 *  "Mexiko", "Marokko"), or holds the answer. Country names share their
 *  roots more than city names, so the bar is a little higher than Cities
 *  Abroad's: up to 3 letters in 10 changed ("Irlanda", "Ireland").
 *  `shown` is the name, or its Latin spelling for a non-Latin script. */
export function looksLikeCountry(c: Pick<AbroadCountry, "id" | "country">, shown: string): boolean {
  return looksLikeAbroad(c, shown) || holdsAnswer(c, shown, soundFold)
}
export const ABROAD_RATIO = 0.3
/** looksLikeCountry without the "holds the answer" part. */
export const looksLikeAbroad = (c: Pick<AbroadCountry, "id" | "country">, shown: string) =>
  looksLikeAny([...answersOf(c), ...(VAGUE[c.id] ?? [])], latinOf(shown), ABROAD_RATIO)

/** Native Names: the same test on the plain spelling only, so a native name
 *  whose sounds are close but whose spelling isn't stays in (Rossiya,
 *  Soomaaliya, Pilipinas, Ayiti, Ityop'iya), while Italia, Brasil, México,
 *  Türkiye or Nepal go. `shown` is the name, or its Latin spelling. */
export function looksLikeNative(c: Pick<AbroadCountry, "id" | "country">, shown: string): boolean {
  return nativeClose([...answersOf(c), ...(VAGUE[c.id] ?? [])], shown) || holdsAnswer(c, shown, foldName)
}
function nativeClose(answers: string[], shown: string): boolean {
  const forms = (s: string) => [foldName(s), coreFold(s)].filter(Boolean)
  const mine = forms(latinOf(shown))
  return answers.some(a => forms(a).some(x => mine.some(m => nearlySame(m, x))))
}

/** True when a name gives a round away in the language in use, though not
 *  in English: it is that language's own name for the country (Frankreich,
 *  for a German player), or is spelled (nearly) like its name there, by the
 *  test the game uses against the English (Duitsland, Danmark). Never in English. */
export function freeInLanguage(n: CountryName, native = false): boolean {
  const here = lang()
  if (here === "en") return false
  if (n.langs.includes(here)) return true
  const local = localAnswers(n.country)
  if (!local.length) return false
  const shown = n.roman ?? n.name
  return native
    ? nativeClose(local, shown) || holdsAny(local, shown, foldName)
    : looksLikeAny(local, latinOf(shown), ABROAD_RATIO) || holdsAny(local, shown, soundFold)
}

const playableByLang = new Map<string, WeakMap<CountryName[], CountryName[]>>()
/** The names a game can show in the language in use: all of them in English. */
export function playableNames(names: CountryName[], native = false): CountryName[] {
  const here = lang()
  if (here === "en") return names
  let byList = playableByLang.get(`${here}:${native}`)
  if (!byList) { byList = new WeakMap(); playableByLang.set(`${here}:${native}`, byList) }
  let out = byList.get(names)
  if (!out) { out = names.filter(n => !freeInLanguage(n, native)); byList.set(names, out) }
  return out
}
// A name without the Arabic article (al-Maghrib → Maghrib, as-Sudan → Sudan).
const coreFold = (s: string) => foldName(s.replace(/^(?:a[lnrstdz]|ad-d|ash|ath|adh)-/i, ""))

// ── The answer box ─────────────────────────────────────────────────────────

/** The answer box's attributes: none mentions a name, or iOS offers contacts. */
export const GUESS_FIELD = {
  id: "cn-guess",
  placeholder: msg("Country in English"),
  label: msg("The country in English"),
  autoComplete: "off",
  autoCorrect: "off",
  autoCapitalize: "words",
  spellCheck: false,
  enterKeyHint: "go",
} as const satisfies GuessField

// ── Rounds ─────────────────────────────────────────────────────────────────

export interface CountryRound {
  entry: CountryName
  country: AbroadCountry
  choices: string[]   // four English country names for "4 choices" mode, one of them right
}

/** The rounds of one game in a tier: up to MAX_ROUNDS different countries,
 *  languages spread out, gentlest first (pickEntries). Countries Abroad keeps
 *  other scripts to a few rounds, as Cities Abroad does; Native Names, where
 *  they are half the game, passes Infinity. */
export function pickCountryRounds(names: CountryName[], tier: Tier, rng: () => number,
  { count = MAX_ROUNDS, maxOtherScript = MAX_OTHER_SCRIPT }: { count?: number; maxOtherScript?: number } = {}): CountryRound[] {
  const picked = pickEntries(names, n => n.country, id => !!COUNTRIES[id], tier, rng, count, maxOtherScript)
  return picked.map(entry => ({ entry, country: COUNTRIES[entry.country], choices: countryChoices(entry, COUNTRIES[entry.country], rng) }))
}

const asChoice = (c: AbroadCountry) => ({ id: c.id, answer: c.country, code: c.id, region: c.region })
const CHOICES = COUNTRY_LIST.map(asChoice)

/** The right country and three wrong ones, from the same region where it can
 *  (Allemagne: Germany, Albania, Austria, Algeria), never a second right answer. */
export function countryChoices(entry: CountryName, answer: AbroadCountry, rng: () => number): string[] {
  return pickChoices(entry.roman ?? entry.name, asChoice(answer), acceptedAnswers(answer), CHOICES, rng, { sameCode: 0, sameRegion: 2 })
}

const BY_NAME = new Map(COUNTRY_LIST.map(c => [c.country, c]))
/** A 4-choices button's text: the country's name in the language in use. */
const choiceName = (english: string) => { const c = BY_NAME.get(english); return c ? shownCountry(c) : english }

/** The screen's rounds for a list of names: Countries Abroad, or Native Names
 *  (`native`). In another language, the answers, choices and hints use its
 *  names, and rounds that would give the answer away there are left out. */
export function countryRounds(names: CountryName[], opts: { maxOtherScript?: number; native?: boolean } = {}) {
  return {
    field: GUESS_FIELD,
    rounds: (tier: Tier, rng: () => number): AbroadRound[] => pickCountryRounds(playableNames(names, opts.native), tier, rng, opts).map(r => ({
      entry: r.entry,
      answer: shownCountry(r.country),
      where: t(r.country.region),
      learnAs: shownCountry(r.country),
      hint: countryHint(r.country),
      choices: r.choices.map(choiceName),
      judge: (typed: string) => judgeCountry(r.country, typed, r.entry.roman ?? r.entry.name),
      isRight: (picked: string) => isCountry(r.country, picked),
    })),
  }
}

/** The example on each difficulty button: a real name from that tier (tested). */
export const COUNTRIES_ABROAD_SAMPLES: Record<Tier, { name: string; lang: string }> = {
  easy: { name: "Dinamarca", lang: "es" },
  medium: { name: "Allemagne", lang: "fr" },
  hard: { name: "Saksa", lang: "fi" },
}
/** The examples in another language, where an English one is its own name
 *  (Dinamarca, in Spanish and Portuguese): real names from each tier it still plays
 *  (checked with freeInLanguage in scripts/i18n.test.mjs). */
export const COUNTRIES_ABROAD_SAMPLES_IN: Record<string, Record<Tier, { name: string; lang: string }>> = {
  es: { ...COUNTRIES_ABROAD_SAMPLES, easy: { name: "Frankreich", lang: "de" } },
  pt: { ...COUNTRIES_ABROAD_SAMPLES, easy: { name: "Frankreich", lang: "de" } },
  // Allemagne is French's own name: Spanish's for the middle tier.
  fr: { ...COUNTRIES_ABROAD_SAMPLES, medium: { name: "Alemania", lang: "es" } },
  // Dinamarca is a letter swap from Italian's Danimarca.
  it: { ...COUNTRIES_ABROAD_SAMPLES, easy: { name: "Frankreich", lang: "de" } },
}
export const NATIVE_NAMES_SAMPLES: Record<Tier, { name: string; lang: string }> = {
  easy: { name: "Deutschland", lang: "de" },
  medium: { name: "Suomi", lang: "fi" },
  hard: { name: "Magyarország", lang: "hu" },
}

/** The example on each difficulty button in another language, where the
 *  English one is that language's own name (Deutschland). Each is a real name
 *  from that tier the language still plays (checked with freeInLanguage). */
export const NATIVE_NAMES_SAMPLES_IN: Record<string, Record<Tier, { name: string; lang: string }>> = {
  de: { ...NATIVE_NAMES_SAMPLES, easy: { name: "Polska", lang: "pl" } },
}

const REGION_IN: Record<string, string> = { Americas: "the Americas", "Middle East": "the Middle East" }
// The hint as a whole sentence per region, for languages whose "in" changes
// with the region ("im Nahen Osten").
const HINT_IN: Record<string, string> = {
  Europe: msg("A country in Europe, starting with {letter}"),
  Africa: msg("A country in Africa, starting with {letter}"),
  Asia: msg("A country in Asia, starting with {letter}"),
  Americas: msg("A country in the Americas, starting with {letter}"),
  "Middle East": msg("A country in the Middle East, starting with {letter}"),
  Oceania: msg("A country in Oceania, starting with {letter}"),
}

/** The hint: the region and the first letter ("A country in Europe, starting with G"),
 *  of the name in the language in use ("… beginnt mit D"). */
export function countryHint(c: AbroadCountry): string {
  const letter = shownCountry(c)[0]
  const key = HINT_IN[c.region]
  return key ? t(key, { letter }) : `A country in ${REGION_IN[c.region] ?? c.region}, starting with ${letter}`
}

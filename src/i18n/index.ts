// Globalio's translations: t(), the language in use, and loading it.
//
// t() is keyed by the English text itself, so English needs no dictionary and
// downloads nothing extra:
//
//   t("Settings")                       → "Einstellungen"
//   t("Hi {name}", { name })            → "Hallo Sam"
//   t(["{n} game", "{n} games"], { n }) → "1 Spiel" / "5 Spiele"
//
// A missing translation falls back to the English, never a blank or a key.
// The language is chosen once, before the first paint (initI18n() in
// main.tsx), from a ?lang= link, the saved choice or the browser; switching
// language saves the choice and reloads the page. Its dictionary comes in two
// chunks: the core (the shell, places and games) before the first render, and
// the data parts (facts, Codex overviews, news…) right after it
// (loadLanguageData(), started by the App root), which re-render the app once.
// How to add strings and languages: src/i18n/README.md.
//
// No library: this is ~150 lines, needs no build step, and keeps the first
// load the same size for English players. A message-format library would buy
// gender and select rules we don't use yet.
import type { LanguagePack, Message } from "./types"
import { mergeParts } from "./types"
import { LANGUAGES, SOURCE } from "./languages"
import { LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY, detectLanguage, flagFor, langFromQuery, regionalLocale } from "./detect"
import { AFTER_FILL, DATE_AFTER, GROUP_ALWAYS, PLACED, PLACED_END, PLURAL_OF_ZERO, SPACE_BEFORE } from "./grammar"

export type { LanguagePack, Message } from "./types"
export { LANGUAGES, offeredLanguages, pickerLanguages } from "./languages"
export type { Language } from "./languages"

type Vars = Record<string, string | number>
/** A key, or an English [singular, plural] pair; the plural is the dictionary key. */
export type Key = string | readonly [one: string, other: string]

let current = SOURCE
let pack: LanguagePack | null = null
let auto = false
// The data parts' load (loadLanguageData, below): once per language in use.
let dataLoad: Promise<void> | null = null
let dataVersion = 0
const dataListeners = new Set<() => void>()

/** The language in use ("en", "de"). */
export const lang = () => current
/** The loaded language's pack, or null for English. */
export const currentPack = () => pack

/** Use a language straight away (initI18n does this; the tests call it).
 *  Its data parts are loaded afresh by the next loadLanguageData(). */
export function usePack(code: string, p: LanguagePack | null) {
  current = p ? code : SOURCE
  pack = p
  dataLoad = null
}

const rules = new Map<string, Intl.PluralRules>()
function pluralOf(n: number, code: string): Intl.LDMLPluralRule {
  // Brazilian Portuguese counts zero in the plural ("0 jogos"): ./grammar.ts.
  if (n === 0 && PLURAL_OF_ZERO[code]) return PLURAL_OF_ZERO[code]
  let r = rules.get(code)
  if (!r) { r = new Intl.PluralRules(code); rules.set(code, r) }
  return r.select(n)
}

/** Fill {name} placeholders; one with no value stays as it is. A
 *  translation may ask for a placeholder in another grammatical form,
 *  "{country:gen}": the language's pack gives it for the names it declines
 *  (Polish: "Węgry" → "Węgier", LanguagePack → cases), and any other value
 *  stays as it is. */
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)(?::([a-z]+))?\}/g, (all, name: string, form: string | undefined) => {
    const value = vars[name]
    if (value === undefined || value === null) return all
    if (!form) return String(value)
    // A name tr() will wrap in an element comes between marks (./grammar.ts →
    // PLACED): the form is the name's, and the marks stay round it.
    const s = String(value)
    const placed = s.length > 1 && s[0] === PLACED && s.charCodeAt(s.length - 1) >= PLACED_END && s.charCodeAt(s.length - 1) < PLACED_END + 0x100
    return placed ? s[0] + formOf(s.slice(1, -1), form) + s.slice(-1) : formOf(s, form)
  })
}

/** A name in another form ("Węgry", "loc" → "Węgrzech"), else as it is. */
const formOf = (value: string, form: string) => pack?.cases?.[value]?.[form] ?? value

function pick(m: Message, n: number | undefined, code: string): string {
  if (typeof m === "string") return m
  const form = n === undefined ? "other" : pluralOf(n, code)
  return m[form] ?? m.other
}

/** A whole number as num() writes it ("1145", "50 000", "5.000", "5,000"),
 *  for picking a plural form; anything else (a decimal, a word) is undefined. */
const INTEGER = /^\d{1,3}(?:([\s\u00a0\u202f.,’'])\d{3}(?:\1\d{3})*)?$|^\d+$/
export const countOf = (s: string): number | undefined => (INTEGER.test(s) ? Number(s.replace(/\D/g, "")) : undefined)

/** The translation of `key` in the current language (English: the key itself).
 *  The plural form follows `n`: a number, or a whole number num() has
 *  written ("1145 flag", not "1145 flagi", from `{ n: num(1145) }`). */
export function t(key: Key, vars?: Vars): string {
  const n = typeof vars?.n === "number" ? vars.n : typeof vars?.n === "string" ? countOf(vars.n) : undefined
  const english = typeof key === "string" ? key : n !== undefined && pluralOf(n, SOURCE) === "one" ? key[0] : key[1]
  const id = typeof key === "string" ? key : key[1]
  const found = pack?.messages[id]
  if (found === undefined || found === "") return fill(english, vars)
  const text = fill(pick(found, n, current), vars)
  // The language's own rules once the placeholders are in (Spanish "de el" → "del": ./grammar.ts).
  const after = vars && AFTER_FILL[current]
  return after ? after(text) : text
}

/** A punctuation mark that code puts after translated text, with the space
 *  the language in use writes before it: `${t("Language")}${punct(":")} …`
 *  reads "Language: …" in English and "Langue : …" in French (a no-break
 *  space before ":" and "%", a narrow one before ";", "!" and "?":
 *  SPACE_BEFORE in ./grammar.ts). Inside a translation the translator types
 *  the space; this is only for marks the code adds. */
export const punct = (mark: string) => (SPACE_BEFORE[current]?.[mark] ?? "") + mark

/** Marks English text for translation without translating it yet: for text
 *  kept in a constant at a module's top level, where t() would run before the
 *  language has loaded. t() it where it's shown: t(SLIDE.title). The tests
 *  check every msg("…") has a translation, like every t("…"). */
export const msg = <S extends string>(s: S): S => s

let regional: { code: string; browser: readonly string[]; locale: string } | null = null
/** The locale numbers and dates are written in: the player's own regional
 *  variant of the language in use when their browser names one (es-MX →
 *  "5,000", es-ES → "5000" and "50.000", de-AT, de-CH), else the language
 *  ("es", "de"); see regionalLocale() in ./detect.ts. English keeps its own
 *  house style everywhere ("en"; screens that want British dates or US
 *  grouping still ask for "en-GB" / "en-US" themselves). */
export function locale(): string {
  if (current === SOURCE) return SOURCE
  const browser = browserLanguages()
  if (regional?.code !== current || regional.browser !== browser) regional = { code: current, browser, locale: regionalLocale(current, browser) }
  return regional.locale
}

/** A number written the way the player's language and region write it
 *  ("5,000" / "5.000" / "5000"). Italian groups four digits too ("5.000",
 *  ./grammar.ts → GROUP_ALWAYS); a browser too old for useGrouping "always"
 *  writes "5000", which is Italian as well. */
export const num = (n: number) =>
  GROUP_ALWAYS.has(current) ? n.toLocaleString(locale(), { useGrouping: "always" } as Intl.NumberFormatOptions) : n.toLocaleString(locale())

/** Intl's long date with the language's own fix-ups (French "1er décembre":
 *  ./grammar.ts → DATE_AFTER). Short dates stay as Intl writes them ("1 déc."),
 *  as every screen that writes one asks Intl itself. */
const dated = (text: string, day: number) => DATE_AFTER[current]?.(text, day) ?? text

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
/** "2026-12-01" → "December 1, 2026" (English, as utils/formatDate), "1. Dezember 2026", "1er décembre 2026" or "1 dicembre 2026". */
export function localDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  if (current === SOURCE) return `${MONTHS[m - 1]} ${d}, ${y}`
  try {
    return dated(new Date(y, m - 1, d).toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }), d)
  } catch {
    return `${MONTHS[m - 1]} ${d}, ${y}`
  }
}

/** "2026-12-01" → "Dec 1, 2026", "1 dic 2026", "1. Dez. 2026": a date where a
 *  long one would wrap (the patch notes' day headings). */
export function localShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  if (current === SOURCE) return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`
  try {
    return new Date(y, m - 1, d).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" })
  } catch {
    return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`
  }
}

/** "November 2026" (English, as profile/local.ts writes it) in the language
 *  in use: "November 2026" in German too, "noviembre de 2026" in Spanish. */
export function localMonthYear(text: string): string {
  const m = /^([A-Z][a-z]+) (\d{4})$/.exec(text)
  const month = m ? MONTHS.indexOf(m[1]) : -1
  if (current === SOURCE || month < 0) return text
  try {
    return new Date(Number(m![2]), month, 1).toLocaleDateString(locale(), { month: "long", year: "numeric" })
  } catch {
    return text
  }
}

/** Is this game's or tool's own screen still English in this language?
 *  (Its title, the shell around it and country names are translated either
 *  way.) The hook for an "English only" badge: nothing shows one yet, see
 *  ENGLISH_ONLY_BADGES in components/FlagTile.tsx. */
export function englishOnly(id: string): boolean {
  return !!pack && !pack.screens.includes(id)
}

/** True when the language was picked from the browser, not chosen. */
export const pickedAutomatically = () => auto && current !== SOURCE
/** True when the player chose the language (in the app or with a ?lang= link). */
export const languageChosen = () => !auto

function read(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* private mode: the choice lasts this visit */ }
}

/** The browser's languages, most preferred first: what every site is told. */
export function browserLanguages(): readonly string[] {
  try { return navigator.languages?.length ? navigator.languages : [navigator.language] } catch { return [] /* no navigator */ }
}

/** The flag to show beside a language (FlagImage code): the player's own
 *  region's when their browser's languages name one for it (de-AT → Austria,
 *  de-CH → Switzerland, en-GB → the UK), else the language's own from
 *  languages.ts. Read on the device: nothing is looked up or sent. */
export function languageFlag(code: string): string {
  return flagFor(code, LANGUAGES.find(l => l.code === code)?.flag ?? code, browserLanguages())
}

/** The language the player chose, if they did. */
export const savedLanguage = () => read(LANGUAGE_KEY)

/** Has the one-time "Auf Deutsch · Switch to English" note been shown? */
export const languageNoteSeen = () => read(LANGUAGE_NOTE_KEY) === "1"
export const markLanguageNoteSeen = () => write(LANGUAGE_NOTE_KEY, "1")

/** The languages the "also available" note on Today has offered (hint.ts). */
const offered = () => (read(LANGUAGE_OFFER_KEY) ?? "").split(",").filter(Boolean)
export const languageOffered = (code: string) => offered().includes(code)
export const markLanguageOffered = (code: string) => write(LANGUAGE_OFFER_KEY, [...new Set([...offered(), code])].join(","))
/** Has the player opened the language sheet? Its button's dot goes then. */
export const languageSheetOpened = () => read(LANGUAGE_SHEET_KEY) === "1"
export const markLanguageSheetOpened = () => write(LANGUAGE_SHEET_KEY, "1")

/** A ?lang=de link (the content pages' footer, a shared link) chooses the
 *  language, as picking it in Settings would. The parameter leaves the
 *  address bar straight away, so a refresh or a copied link doesn't carry it;
 *  the others (?play=) stay. An unknown code is dropped and ignored. */
function linkedLanguage(codes: readonly string[]): string | null {
  try {
    const { pathname, search, hash } = window.location
    const link = langFromQuery(search, codes)
    if (link.search !== search) window.history.replaceState(window.history.state, "", pathname + link.search + hash)
    return link.code
  } catch {
    return null /* not a browser */
  }
}

/**
 * Pick the language and load the core of its dictionary, before the first
 * paint (an await in main.tsx), so a German player never sees a flash of
 * English. Never throws: if the dictionary can't load, the app opens in English.
 * A ?lang= link and a saved choice may name a hidden language (languages.ts);
 * the browser's languages pick only from the offered ones.
 */
export async function initI18n(): Promise<void> {
  const codes = LANGUAGES.map(l => l.code)
  // A ?lang= link is saved as the player's choice before anything is read,
  // so it holds on the next visit too; no reload needed, the app isn't up yet.
  const linked = linkedLanguage(codes)
  if (linked) { write(LANGUAGE_KEY, linked); write(LANGUAGE_NOTE_KEY, "1") }
  const offered = LANGUAGES.filter(l => !l.hidden).map(l => l.code)
  const hidden = LANGUAGES.filter(l => l.hidden).map(l => l.code)
  const found = detectLanguage(linked ?? read(LANGUAGE_KEY), browserLanguages(), offered, hidden)
  const language = LANGUAGES.find(l => l.code === found.lang)
  auto = found.auto
  if (language?.load) {
    try { usePack(language.code, (await language.load()).default) } catch { usePack(SOURCE, null) }
  }
  try {
    document.documentElement.lang = current
    document.title = t(document.title)
  } catch { /* no document */ }
}

// ── The data parts, right after the first render ───────────────────────────
// The facts and the long content texts are most of a dictionary's weight, and
// none of them is on the first screen's critical path, so they come in their
// own chunk once the app is up. t() stays synchronous: until they arrive
// those texts show in English, then every listener (the App root) re-renders.

/** Load the data parts of the language in use and merge them into its pack,
 *  once per page load; listeners hear about it once. English loads nothing.
 *  Never throws: if they can't load, those texts stay English. */
export function loadLanguageData(): Promise<void> {
  if (dataLoad) return dataLoad
  const code = current
  const language = LANGUAGES.find(l => l.code === code)
  if (!pack || !language?.loadData) return (dataLoad = Promise.resolve())
  dataLoad = language.loadData().then(m => {
    if (!pack || current !== code) return
    pack = mergeParts([pack, m.default])
    dataVersion++
    dataListeners.forEach(f => f())
  }).catch(() => { /* the data texts stay in English */ })
  return dataLoad
}
/** How many times data parts have arrived (for useSyncExternalStore). */
export const languageDataVersion = () => dataVersion
/** Hear when the data parts arrive; returns the unsubscribe. */
export function onLanguageData(listener: () => void): () => void {
  dataListeners.add(listener)
  return () => { dataListeners.delete(listener) }
}

/** Save an explicit choice and reload in that language. */
export function chooseLanguage(code: string) {
  if (!LANGUAGES.some(l => l.code === code)) return
  write(LANGUAGE_KEY, code)
  write(LANGUAGE_NOTE_KEY, "1")
  auto = false // a choice: no more nudges towards the language button
  if (code === current) return
  try { window.location.reload() } catch { /* not a browser */ }
}

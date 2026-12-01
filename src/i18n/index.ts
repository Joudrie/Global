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
// language saves the choice and reloads the page, so nothing has to
// re-render live. How to add strings and languages:
// src/i18n/README.md.
//
// No library: this is ~150 lines, needs no build step, and keeps the first
// load the same size for English players. A message-format library would buy
// gender and select rules we don't use yet.
import type { LanguagePack, Message } from "./types"
import { LANGUAGES, SOURCE } from "./languages"
import { LANGUAGE_KEY, LANGUAGE_NOTE_KEY, LANGUAGE_OFFER_KEY, LANGUAGE_SHEET_KEY, detectLanguage, flagFor, langFromQuery } from "./detect"

export type { LanguagePack, Message } from "./types"
export { LANGUAGES } from "./languages"
export type { Language } from "./languages"

type Vars = Record<string, string | number>
/** A key, or an English [singular, plural] pair; the plural is the dictionary key. */
export type Key = string | readonly [one: string, other: string]

let current = SOURCE
let pack: LanguagePack | null = null
let auto = false

/** The language in use ("en", "de"). */
export const lang = () => current
/** The loaded language's pack, or null for English. */
export const currentPack = () => pack

/** Use a language straight away (initI18n does this; the tests call it). */
export function usePack(code: string, p: LanguagePack | null) {
  current = p ? code : SOURCE
  pack = p
}

const rules = new Map<string, Intl.PluralRules>()
function pluralOf(n: number, code: string): Intl.LDMLPluralRule {
  let r = rules.get(code)
  if (!r) { r = new Intl.PluralRules(code); rules.set(code, r) }
  return r.select(n)
}

/** Fill {name} placeholders; one with no value stays as it is. */
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (vars[name] === undefined || vars[name] === null ? all : String(vars[name])))
}

function pick(m: Message, n: number | undefined, code: string): string {
  if (typeof m === "string") return m
  const form = n === undefined ? "other" : pluralOf(n, code)
  return m[form] ?? m.other
}

/** The translation of `key` in the current language (English: the key itself). */
export function t(key: Key, vars?: Vars): string {
  const n = typeof vars?.n === "number" ? vars.n : undefined
  const english = typeof key === "string" ? key : n !== undefined && pluralOf(n, SOURCE) === "one" ? key[0] : key[1]
  const id = typeof key === "string" ? key : key[1]
  const found = pack?.messages[id]
  const text = found === undefined || found === "" ? english : pick(found, n, current)
  return fill(text, vars)
}

/** Marks English text for translation without translating it yet: for text
 *  kept in a constant at a module's top level, where t() would run before the
 *  language has loaded. t() it where it's shown: t(SLIDE.title). The tests
 *  check every msg("…") has a translation, like every t("…"). */
export const msg = <S extends string>(s: S): S => s

/** A number written the way the language writes it ("5,000" / "5.000"). */
export const num = (n: number) => n.toLocaleString(current)

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
/** "2026-12-01" → "1 December 2026" (English, as utils/formatDate) or "1. Dezember 2026". */
export function localDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  if (current === SOURCE) return `${d} ${MONTHS[m - 1]} ${y}`
  try {
    return new Date(y, m - 1, d).toLocaleDateString(current, { day: "numeric", month: "long", year: "numeric" })
  } catch {
    return `${d} ${MONTHS[m - 1]} ${y}`
  }
}

/** "November 2026" (English, as profile/local.ts writes it) in the language
 *  in use: "November 2026" in German too, "noviembre de 2026" in Spanish. */
export function localMonthYear(text: string): string {
  const m = /^([A-Z][a-z]+) (\d{4})$/.exec(text)
  const month = m ? MONTHS.indexOf(m[1]) : -1
  if (current === SOURCE || month < 0) return text
  try {
    return new Date(Number(m![2]), month, 1).toLocaleDateString(current, { month: "long", year: "numeric" })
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
 * Pick the language and load its dictionary, before the first paint (an
 * await in main.tsx), so a German player never sees a flash of English.
 * Never throws: if the dictionary can't load, the app opens in English.
 */
export async function initI18n(): Promise<void> {
  const codes = LANGUAGES.map(l => l.code)
  // A ?lang= link is saved as the player's choice before anything is read,
  // so it holds on the next visit too; no reload needed, the app isn't up yet.
  const linked = linkedLanguage(codes)
  if (linked) { write(LANGUAGE_KEY, linked); write(LANGUAGE_NOTE_KEY, "1") }
  const found = detectLanguage(linked ?? read(LANGUAGE_KEY), browserLanguages(), codes)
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

/** Save an explicit choice and reload in that language. */
export function chooseLanguage(code: string) {
  if (!LANGUAGES.some(l => l.code === code)) return
  write(LANGUAGE_KEY, code)
  write(LANGUAGE_NOTE_KEY, "1")
  auto = false // a choice: no more nudges towards the language button
  if (code === current) return
  try { window.location.reload() } catch { /* not a browser */ }
}

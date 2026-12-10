// Every language Globalio speaks. Adding one is one entry here plus its
// dictionary (src/i18n/<code>.ts and <code>-data.ts); see src/i18n/README.md.
// Nothing else in the app needs to change: the picker, detection and t() all
// read this list.
import type { LanguagePack } from "./types"

export interface Language {
  /** BCP 47 base code, as navigator.languages gives it ("de" for de-AT too). */
  code: string
  /** The language's name in itself, so anyone can find their own. */
  name: string
  /** FlagImage code for the flag shown beside the name, unless the player's
   *  browser names their own region for this language (languageFlag() in
   *  ./index.ts: de-AT shows Austria's, es-MX Mexico's). */
  flag: string
  /** Loads the core of the dictionary (its own chunk), before the first
   *  render: the shell, the places and the game screens. English has none:
   *  its text is the keys. */
  load?: () => Promise<{ default: LanguagePack }>
  /** Loads the data parts (their own chunk) right after the first render:
   *  the countries' facts and tips, and the long content texts (Codex
   *  overviews, Flag News, World Cup, Atlas). Until they arrive those texts
   *  show in English; then the app re-renders once (loadLanguageData() in
   *  ./index.ts). */
  loadData?: () => Promise<{ default: LanguagePack }>
  /** The one-time note on Today for a player whose browser also lists this
   *  language, written in it: its dictionary's translations of OFFER_KEYS,
   *  copied here so that showing it downloads nothing (scripts/i18n.test.mjs
   *  checks the copy). English needs none: the "Switch to English" note
   *  offers it. */
  offer?: readonly [text: string, action: string]
  /** Still being translated: never picked from the browser, never offered
   *  (the picker, the sheet, the nudge, the time-zone hint, the content
   *  pages' footer), but a `?lang=<code>` link opens it and saves the choice,
   *  so it can be tried on the test site. Once chosen it shows in the picker
   *  as the language in use, with the others below it as the way back. A
   *  language that isn't hidden must be complete (scripts/i18n.test.mjs). */
  hidden?: boolean
}

/** "Globalio gibt es auch auf Deutsch · Wechseln": what each language's
 *  `offer` translates. Like "Globalio in your language", each dictionary says
 *  it about its own language. */
export const OFFER_KEYS = ["Globalio is also available in your language", "Switch to this language"] as const

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "us" },
  { code: "de", name: "Deutsch", flag: "de", load: () => import("./de"), loadData: () => import("./de-data"), offer: ["Globalio gibt es auch auf Deutsch", "Wechseln"] },
  { code: "es", name: "Español", flag: "es", load: () => import("./es"), loadData: () => import("./es-data"), offer: ["Globalio también está en español", "Cambiar"] },
  { code: "pt", name: "Português", flag: "br", load: () => import("./pt"), loadData: () => import("./pt-data"), offer: ["O Globalio também está em português", "Mudar"] },
  { code: "fr", name: "Français", flag: "fr", load: () => import("./fr"), loadData: () => import("./fr-data"), offer: ["Globalio existe aussi en français", "Changer"] },
  // Hidden while it's translated: ?lang=it opens it on the test site.
  { code: "it", name: "Italiano", flag: "it", hidden: true, load: () => import("./it"), loadData: () => import("./it-data"), offer: ["Globalio è disponibile anche in italiano", "Cambia"] },
  // Hidden while it's translated: ?lang=pl opens it on the test site.
  { code: "pl", name: "Polski", flag: "pl", hidden: true, load: () => import("./pl"), loadData: () => import("./pl-data"), offer: ["Globalio jest też po polsku", "Zmień"] },
]

export const SOURCE = "en"

/** The languages a player is offered: every one that isn't hidden. */
export const offeredLanguages = (): Language[] => LANGUAGES.filter(l => !l.hidden)

/** The languages shown in the picker: the offered ones, plus the language in
 *  use if it's hidden (opened with a ?lang= link), so it shows as chosen. */
export const pickerLanguages = (current: string): Language[] => LANGUAGES.filter(l => !l.hidden || l.code === current)

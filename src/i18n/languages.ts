// Every language Globalio speaks. Adding one is one entry here plus its
// dictionary (src/i18n/<code>.ts); see src/i18n/README.md. Nothing else in
// the app needs to change: the picker, detection and t() all read this list.
import type { LanguagePack } from "./types"

export interface Language {
  /** BCP 47 base code, as navigator.languages gives it ("de" for de-AT too). */
  code: string
  /** The language's name in itself, so anyone can find their own. */
  name: string
  /** FlagImage code for the flag shown beside the name, unless the player's
   *  browser names their own region for this language (languageFlag() in
   *  ./index.ts: de-AT shows Austria's). */
  flag: string
  /** Loads the dictionary (its own chunk). English has none: its text is the keys. */
  load?: () => Promise<{ default: LanguagePack }>
  /** The one-time note on Today for a player whose browser also lists this
   *  language, written in it: its dictionary's translations of OFFER_KEYS,
   *  copied here so that showing it downloads nothing (scripts/i18n.test.mjs
   *  checks the copy). English needs none: the "Switch to English" note
   *  offers it. */
  offer?: readonly [text: string, action: string]
}

/** "Globalio gibt es auch auf Deutsch · Wechseln": what each language's
 *  `offer` translates. Like "Globalio in your language", each dictionary says
 *  it about its own language. */
export const OFFER_KEYS = ["Globalio is also available in your language", "Switch to this language"] as const

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "us" },
  { code: "de", name: "Deutsch", flag: "de", load: () => import("./de"), offer: ["Globalio gibt es auch auf Deutsch", "Wechseln"] },
]

export const SOURCE = "en"

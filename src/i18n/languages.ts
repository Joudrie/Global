// Every language Globalio speaks. Adding one is one entry here plus its
// dictionary (src/i18n/<code>.ts); see src/i18n/README.md. Nothing else in
// the app needs to change: the picker, detection and t() all read this list.
import type { LanguagePack } from "./types"

export interface Language {
  /** BCP 47 base code, as navigator.languages gives it ("de" for de-AT too). */
  code: string
  /** The language's name in itself, so anyone can find their own. */
  name: string
  /** FlagImage code for the flag shown beside the name. */
  flag: string
  /** Loads the dictionary (its own chunk). English has none: its text is the keys. */
  load?: () => Promise<{ default: LanguagePack }>
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "us" },
  { code: "de", name: "Deutsch", flag: "de", load: () => import("./de") },
]

export const SOURCE = "en"

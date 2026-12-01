// A country's name where a sentence needs it. In German some names take an
// article ("die Schweiz", "der Iran", "die Niederlande") and the article
// changes with the case: "grenzt an die Schweiz", "größer als der Iran",
// "das Diagramm von den Niederlanden". nameIn() gives the name in the case
// the translated sentence puts it in; a name without an article (Frankreich,
// Kosovo as the Foreign Office writes it) comes back as it is. English, and
// any language with no entry here, gets countryName() unchanged.
//
// The case is the one the German sentence uses (the English has none), so a
// call reads nameIn(code, name, "acc") next to the key it fills. Keep each
// sentence's case in step with its German in src/i18n/de/games-c.ts.
// Plural names (die Niederlande, die USA) also change the verb, so a German
// sentence never makes one country the subject of a verb on its own: it says
// "Lösung: Niederlande" or "Keine Grenze zwischen {a} und {b}" instead.
import { lang } from "./index"
import { countryName } from "./places"

/** Nominative (subject, after "als"/"ist"), accusative (after "an", "für"), dative (after "von", "mit", "bei"). */
export type Case = "nom" | "acc" | "dat"

type Forms = readonly [nom: string, acc: string, dat: string]
const f = (n: string): Forms => [`die ${n}`, `die ${n}`, `der ${n}`]
const m = (n: string): Forms => [`der ${n}`, `den ${n}`, `dem ${n}`]
const pl = (n: string, dat = n): Forms => [`die ${n}`, `die ${n}`, `den ${dat}`]

/** German names that take an article, by code: the name shown (de/places.ts,
 *  else the browser's) and its forms. Usage as in Duden and German news. */
const DE: Record<string, { name: string; forms: Forms }> = {
  CH: { name: "Schweiz", forms: f("Schweiz") },
  SK: { name: "Slowakei", forms: f("Slowakei") },
  TR: { name: "Türkei", forms: f("Türkei") },
  MN: { name: "Mongolei", forms: f("Mongolei") },
  UA: { name: "Ukraine", forms: f("Ukraine") },
  CI: { name: "Elfenbeinküste", forms: f("Elfenbeinküste") },
  CG: { name: "Republik Kongo", forms: f("Republik Kongo") },
  CD: { name: "DR Kongo", forms: f("DR Kongo") },
  VA: { name: "Vatikanstadt", forms: f("Vatikanstadt") },
  CF: { name: "Zentralafrikanische Republik", forms: ["die Zentralafrikanische Republik", "die Zentralafrikanische Republik", "der Zentralafrikanischen Republik"] },
  DO: { name: "Dominikanische Republik", forms: ["die Dominikanische Republik", "die Dominikanische Republik", "der Dominikanischen Republik"] },
  IR: { name: "Iran", forms: m("Iran") },
  IQ: { name: "Irak", forms: m("Irak") },
  LB: { name: "Libanon", forms: m("Libanon") },
  OM: { name: "Oman", forms: m("Oman") },
  YE: { name: "Jemen", forms: m("Jemen") },
  SD: { name: "Sudan", forms: m("Sudan") },
  SS: { name: "Südsudan", forms: m("Südsudan") },
  TD: { name: "Tschad", forms: m("Tschad") },
  NE: { name: "Niger", forms: m("Niger") },
  SN: { name: "Senegal", forms: m("Senegal") },
  GB: { name: "Vereinigtes Königreich", forms: ["das Vereinigte Königreich", "das Vereinigte Königreich", "dem Vereinigten Königreich"] },
  US: { name: "Vereinigte Staaten", forms: pl("Vereinigten Staaten") },
  AE: { name: "Vereinigte Arabische Emirate", forms: pl("Vereinigten Arabischen Emirate", "Vereinigten Arabischen Emiraten") },
  NL: { name: "Niederlande", forms: pl("Niederlande", "Niederlanden") },
  PH: { name: "Philippinen", forms: pl("Philippinen") },
  MV: { name: "Malediven", forms: pl("Malediven") },
  SC: { name: "Seychellen", forms: pl("Seychellen") },
  KM: { name: "Komoren", forms: pl("Komoren") },
  BS: { name: "Bahamas", forms: pl("Bahamas") },
  MH: { name: "Marshallinseln", forms: pl("Marshallinseln") },
  SB: { name: "Salomonen", forms: pl("Salomonen") },
}
const SLOT: Record<Case, number> = { nom: 0, acc: 1, dat: 2 }

/** The country's name as a sentence in the language in use needs it, in
 *  `kase`. `start`: it begins the sentence, so its article is capitalised. */
export function nameIn(code: string, english: string, kase: Case, start = false): string {
  const shown = countryName(code, english)
  if (lang() !== "de") return shown
  const entry = DE[code.toUpperCase()]
  if (!entry || entry.name !== shown) return shown
  const form = entry.forms[SLOT[kase]]
  return start ? form.charAt(0).toUpperCase() + form.slice(1) : form
}

/** The same for anything with a code and an English name (a FlagRecord). */
export const caseOf = (c: { code: string; name: string }, kase: Case, start = false) => nameIn(c.code, c.name, kase, start)

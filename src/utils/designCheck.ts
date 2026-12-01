// Small rules behind Flag Studio's Design check that aren't about pixels.
// (The twin finder's maths is in flagFingerprint.ts.)
import type { Design } from "./flagStudio"
import { FLAGS } from "../data/flags"
import { t, msg, lang } from "../i18n"
import { nameOf } from "../i18n/places"
import { remixTitle } from "./codexRemix"

// Shapes that divide a flag up rather than stand for something.
const PLAIN_SHAPES = new Set(["stripe", "square", "triangle", "diamond", "chevron"])

// Names the studio gives a flag by itself: a template ("New Chad"), a layout
// ("My flag"), a mix ("Sweden + Poland"), a shared link's ("Shared flag") or
// Random (randomNationName's syllables, matched here; scripts/flagtwins.test.mjs
// keeps the two in step). Each in English or in the language in use, so a
// flag named in German before a switch to English still counts, and back.
const RANDOM_CORE = /^(?:Val|Mor|Kar|Lun|Ost|Bel|Dra|Sel|Tor|Ar|Cal|Ver|Nor|Zan|El|Mar|Quel|Ish|Rav|Tal)(?:a|e|o|an|en|or|ir|el)?(?:ia|ora|ova|land|stan|eria|ania|is|aro|enia|ica|mark)$/
/** Random's forms of state (NAME_FORM in flagStudio.ts, the same keys). */
export const NATION_FORMS = [msg("Republic of {name}"), msg("Kingdom of {name}"), msg("Federation of {name}"), msg("Free State of {name}"),
  msg("Principality of {name}"), msg("Commonwealth of {name}"), msg("United Provinces of {name}"), msg("Grand Duchy of {name}")]
/** French elides before a vowel once {name} is filled ("République d’Ostania"). */
const ELIDED: [RegExp, string][] = [[/(^|\s)de $/, "$1d’"], [/(^|\s)l[ea] $/, "$1l’"], [/(^|\s)que $/, "$1qu’"]]
/** The text around {name} in a key, in English and in the language in use, with any elided form. */
const around = (key: string) => ([...new Set([key, t(key)])].map(k => k.split("{name}")).filter(p => p.length === 2) as [string, string][])
  .flatMap(([pre, post]) => [[pre, post], ...ELIDED.filter(([re]) => re.test(pre)).map(([re, to]) => [pre.replace(re, to), post])] as [string, string][])
const fills = (n: string, key: string, core: RegExp) => around(key).some(([pre, post]) => n.length > pre.length + post.length && n.startsWith(pre) && n.endsWith(post) && core.test(n.slice(pre.length, n.length - post.length)))
const isRandomName = (n: string) => RANDOM_CORE.test(n) || NATION_FORMS.some(f => fills(n, f, RANDOM_CORE))
const same = (n: string, key: string) => n === key || n === t(key)

/** "New Chad", the name a country's template starts with, in the language in use ("Neu-Tschad"). */
export const newName = (country: string) => t("New {country}", { country })
/** "My flag" (a blank layout's name), in English or the language in use. */
export const isLayoutName = (name: string) => same(name.trim(), "My flag")
/** A template's own name: "My flag", or "New <country>". */
export const isTemplateName = (name: string) => {
  const n = name.trim()
  return isLayoutName(n) || /^New /.test(n) || startsWithNew(n)
}
/** Whether a name starts as "New {country}" does in the language in use. */
function startsWithNew(n: string): boolean {
  const pre = t("New {country}").split("{country}")[0]
  return !!pre && n.startsWith(pre) && n.length > pre.length
}
/** What a template is of: "Chad" for "New Chad", "Flag of Scotland" for "Flag of Scotland remix". */
export function templateTitle(name: string): string {
  let n = name.trim()
  const pre = t("New {country}").split("{country}")[0]
  if (/^New /.test(n)) n = n.slice(4)
  else if (pre && n.startsWith(pre)) n = n.slice(pre.length)
  return remixTitle(n)
}
export const isStudioName = (name: string) => {
  const n = name.trim()
  return !n || isTemplateName(n) || same(n, "Shared flag") || n.includes(" + ") || isRandomName(n)
}

/** NAVA's "Use meaningful symbolism", as a hint: there's no way to know what
 *  a flag means to its maker, only whether it has something to carry a
 *  meaning. A symbol, emblem, coat of arms or picture counts, and so do a
 *  motto and a name of the player's own. */
export function designMeaning(d: Pick<Design, "overlays" | "motto" | "name">): "symbol" | "motto" | "name" | null {
  if (d.overlays.some(o => !o.hidden && !PLAIN_SHAPES.has(o.kind))) return "symbol"
  if (d.motto?.trim()) return "motto"
  if (!isStudioName(d.name)) return "name"
  return null
}

/** The country whose flag a design starts from ("RO"), or null for a layout or stripes. */
export const baseCountry = (base: string): string | null => base.match(/^(?:flag|real):([a-z]{2})$/)?.[1].toUpperCase() ?? null

/** The country code a design is still the untouched flag of, or null. */
export function untouchedCountry(d: Pick<Design, "base" | "parts" | "overlays" | "ratio">): string | null {
  const code = baseCountry(d.base)
  return code && !Object.keys(d.parts).length && !d.overlays.length && !d.ratio ? code : null
}

/** The Design check's row for meaning: a hint, never scored. A country's
 *  flag already means that country, so the hint says so. */
export function meaningCheck(d: Pick<Design, "overlays" | "motto" | "name" | "base">): { ok: boolean; hint?: boolean; text: string } {
  const m = designMeaning(d)
  if (m) return { ok: true, text: m === "symbol" ? t("Has a symbol to give it meaning") : m === "motto" ? t("Has a motto to give it meaning") : t("Has its own name to give it meaning") }
  const country = FLAGS.find(f => f.code === baseCountry(d.base))
  return { ok: false, hint: true, text: country ? t("Hint: {flag} has its own meanings. Add a symbol that means something to you", { flag: flagWord(country) }) : t("Hint: add a symbol that means something to you") }
}

// "the Bahamas' flag", "Chad's flag".
const THE = /^(United |Republic of |Netherlands$|Philippines$|Bahamas$|Maldives$|Comoros$|Seychelles$|Czech Republic$|Central African Republic$|Dominican Republic$|Marshall Islands$|Solomon Islands$|UAE$|DR Congo$)/
export const flagOf = (country: string) => `${THE.test(country) ? "the " : ""}${country}${/s$/.test(country) ? "'" : "'s"} flag`
/** A country's flag as a {flag} placeholder fills it: "Chad's flag" in English.
 *  Other languages say the country's name on its own ("Tschad"), and their
 *  sentences are written around it, since "die Flagge von …" needs an article
 *  that depends on the country (der Tschad, die Schweiz). */
export const flagWord = (c: { code: string; name: string }) => (lang() === "en" ? flagOf(c.name) : nameOf(c))

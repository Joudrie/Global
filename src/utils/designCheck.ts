// Small rules behind Flag Studio's Design check that aren't about pixels.
// (The twin finder's maths is in flagFingerprint.ts.)
import type { Design } from "./flagStudio"
import { FLAGS } from "../data/flags"

// Shapes that divide a flag up rather than stand for something.
const PLAIN_SHAPES = new Set(["stripe", "square", "triangle", "diamond", "chevron"])

// Names the studio gives a flag by itself: a template ("New Chad"), a layout
// ("My flag"), a mix ("Sweden + Poland") or Random (randomNationName's
// syllables, matched here; scripts/flagtwins.test.mjs keeps the two in step).
const RANDOM_NAME = /^(?:(?:Republic|Kingdom|Federation|Free State|Principality|Commonwealth|United Provinces|Grand Duchy) of )?(?:Val|Mor|Kar|Lun|Ost|Bel|Dra|Sel|Tor|Ar|Cal|Ver|Nor|Zan|El|Mar|Quel|Ish|Rav|Tal)(?:a|e|o|an|en|or|ir|el)?(?:ia|ora|ova|land|stan|eria|ania|is|aro|enia|ica|mark)$/
export const isStudioName = (name: string) => {
  const n = name.trim()
  return !n || n === "My flag" || /^New /.test(n) || n.includes(" + ") || RANDOM_NAME.test(n)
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
  if (m) return { ok: true, text: `Has ${m === "symbol" ? "a symbol" : m === "motto" ? "a motto" : "its own name"} to give it meaning` }
  const country = FLAGS.find(f => f.code === baseCountry(d.base))?.name
  return { ok: false, hint: true, text: country ? `Hint: ${flagOf(country)} has its own meanings. Add a symbol that means something to you` : "Hint: add a symbol that means something to you" }
}

// "the Bahamas' flag", "Chad's flag".
const THE = /^(United |Republic of |Netherlands$|Philippines$|Bahamas$|Maldives$|Comoros$|Seychelles$|Czech Republic$|Central African Republic$|Dominican Republic$|Marshall Islands$|Solomon Islands$|UAE$|DR Congo$)/
export const flagOf = (country: string) => `${THE.test(country) ? "the " : ""}${country}${/s$/.test(country) ? "'" : "'s"} flag`

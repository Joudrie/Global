// "Roll a nation" (Flag Studio's Nation card): one tap makes up a country for
// the flag. A name and a capital in one made-up language, its people, a motto,
// an anthem and what the flag's own colours and symbols stand for.
//
// Everything comes from a seed, so a roll can be repeated (tests use that),
// and the rolled words can follow the design: rename the country and its
// people and anthem follow; repaint the flag and the colours line follows.
// Only words Roll wrote itself (`nation.auto`) are rolled again or followed;
// anything the player typed stays as they typed it.
import type { Design, NationFacts } from "./flagStudio"
import { oklab } from "./flagStudio"
import { baseCountry, isStudioName } from "./designCheck"
import { FLAGS } from "../data/flags"
import { FLAG_ATTRIBS } from "../data/flagAttribs"
import {
  LANGUAGES, NATION_FORMS, PLACES, MOTTO_WORDS, MOTTO_PAIRS, MOTTO_THINGS, MOTTO_SIMILES, MOTTO_EVER, MOTTO_VERBS,
  MOTTO_STRENGTH, MOTTO_AFTER, ANTHEM_ADJ, ANTHEM_PLACE, ANTHEM_GROUPS, ANTHEM_ODES, ANTHEM_LINES, ANTHEM_NAMED,
  COLOUR_MEANINGS, COLOUR_PLACES, SYMBOL_MEANINGS, BLOCKED, AVOID,
} from "../data/nationWords"

export type Rand = () => number

/** A repeatable random stream (mulberry32): the same seed, the same numbers. */
export function seeded(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Each part of a roll draws from its own stream, so one part (the colours
 *  line, after a repaint) can be made again without moving the others. */
const stream = (seed: number, part: number) => seeded((seed ^ Math.imul(part, 0x9e3779b1)) >>> 0)
export const newSeed = () => Math.floor(Math.random() * 2 ** 32) >>> 0
const pick = <T,>(a: readonly T[], r: Rand): T => a[Math.floor(r() * a.length)]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ── Words that are safe to show ────────────────────────────────────────────

const REAL = new Set([...FLAGS.map(f => f.name.toLowerCase()), ...AVOID])
/** False for a word that contains something rude or holy, or is a real country. */
export function cleanWord(word: string): boolean {
  const w = word.toLowerCase()
  return !!w && !BLOCKED.some(b => w.includes(b)) && !REAL.has(w)
}

// Syllables joined edge to edge: no "aa" (Enalaani → Enalani), never three of a letter.
const tidy = (w: string) => w.replace(/([aiu])\1/gi, "$1").replace(/(.)\1\1+/gi, "$1$1")

// ── Names, capitals and people ─────────────────────────────────────────────

// A vowel where two meet is dropped (Bravo + avia → Bravavia), so names flow.
const V_END = /[aeiouy]$/i, V_START = /^[aeiou]/i
function join(start: string, link: string, end: string): string {
  if (link && V_END.test(start) && V_START.test(link)) link = link.slice(1)
  if (link && V_END.test(link) && V_START.test(end)) link = link.slice(0, -1)
  return cap(tidy(start + link + end).toLowerCase())
}

/** A country's name and its capital, in one made-up language. They start
 *  differently, so the capital isn't just the country with a new ending. */
export function rollPlaces(seed: number): { name: string; capital: string; language: string } {
  const r = stream(seed, 1)
  const lang = pick(LANGUAGES, r)
  let core = "", start = ""
  for (let i = 0; i < 40 && !cleanWord(core); i++) {
    start = pick(lang.starts, r)
    core = join(start, pick(lang.links, r), pick(lang.endings, r)[0])
  }
  if (!cleanWord(core)) { core = "Valoria"; start = "Val" }
  const styled = r()
  const name = lang.islands && styled < 0.25 ? `${core} Islands` : !lang.islands && styled < 0.2 ? `${pick(NATION_FORMS, r)} of ${core}` : core
  const c = stream(seed, 2)
  const others = lang.starts.filter(s => s !== start)
  let capital = ""
  for (let i = 0; i < 40 && !capital; i++) {
    const prefix = lang.prefixes && c() < 0.15 ? pick(lang.prefixes, c) : ""
    const w = join(pick(others, c), prefix ? "" : pick(lang.links, c), pick(lang.capitals, c))
    capital = cleanWord(w) && w !== core ? prefix + w : ""
  }
  return { name, capital: capital || "Port Valen", language: lang.id }
}

// "Republic of", "United Provinces of the"…: the styles a country's name can have.
const STYLE = /^(?:the\s+)?(?:(?:united|grand|free|federal|democratic|royal|serene|great)\s+)*(?:republic|kingdom|federation|free state|state|states|principality|commonwealth|provinces|duchy|confederation|empire|union|realm|sultanate|emirate|dominion|territory|isle|isles|islands|lands?)\s+of\s+(?:the\s+)?/i
const ISLANDS = /^(?:the\s+)?(.+?)\s+(?:islands|isles)$/i

/** The country itself, without its style: "Republic of Valoria" → "Valoria", "the Kalea Islands" → "Kalea". */
export function nameCore(name: string): string {
  const n = name.trim().replace(/\s+/g, " ").replace(STYLE, "")
  return (n.match(ISLANDS)?.[1] ?? n.replace(/^the\s+/i, "")).trim()
}

// Every language's own endings first (Ostheim → Ostheimer), longest first.
const PEOPLE = LANGUAGES.flatMap(l => l.endings).sort((a, b) => b[0].length - a[0].length)
function peopleWord(w: string): string {
  if (!/\p{L}$/u.test(w)) return w
  const lw = w.toLowerCase()
  const shout = w.length > 1 && w === w.toUpperCase()
  const out = (s: string) => (shout ? s.toUpperCase() : s)
  for (const [end, people] of PEOPLE) if (lw.endsWith(end) && lw.length > end.length) return out(w.slice(0, -end.length) + people)
  if (/stan$/.test(lw)) return out(w + "i")
  if (/(land|mark|heim|berg|burg|borg|stad|holm|vik|by|lund|ford|haven)$/.test(lw)) return out(w + "er")
  if (/a$/.test(lw)) return out(w + "n")
  if (/[iu]$/.test(lw)) return out(w + "an")
  if (/[aeiouy]s$/.test(lw)) return out(w.slice(0, -2) + "ian")
  if (/[eoy]$/.test(lw)) return out(w.slice(0, -1) + "ian")
  return out(w + "ian")
}

/** What the people of a country are called: Valoria → Valorian, Ostland → Ostlander, the Kalea Islands → Kalea Islander. */
export function demonymOf(name: string): string {
  const n = name.trim().replace(/\s+/g, " ").replace(STYLE, "")
  if (!n) return ""
  const isl = n.match(ISLANDS)
  if (isl) return `${cap(isl[1])} Islander`
  const words = nameCore(n).split(" ")
  const last = words.pop() ?? ""
  return last ? [...words, peopleWord(last)].join(" ") : ""
}

const plural = (people: string) => (/(ese|ish|s|ch|sh|x|z)$/i.test(people) ? people : `${people}s`)

// ── Mottos and anthems ─────────────────────────────────────────────────────

/** A short motto, now and then about the places the flag's colours bring to mind (a blue flag: the sea). */
export function mottoFor(seed: number, signs: Pick<FlagSigns, "colours">): string {
  const r = stream(seed, 3)
  const near = [...new Set(signs.colours.slice(0, 3).flatMap(c => COLOUR_PLACES[colourWord(c)] ?? []))]
  const place = () => (near.length && r() < 0.7 ? pick(near, r) : pick(PLACES, r))
  const some = (list: string[], n: number) => {
    const pool = [...list], out: string[] = []
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
    return out
  }
  const forms: (() => string)[] = [
    () => some(MOTTO_WORDS, 3).join(", "),
    () => some(MOTTO_WORDS, 3).join(", "),
    () => { const p = place(); return `By the ${p}, for the ${p}` },
    () => { const p = place(); return `By the ${p}, for the ${p}` },
    () => { const [a, b] = pick(MOTTO_PAIRS, r); return `One ${a}, many ${b}` },
    () => { const a = place(); const b = pick(PLACES.filter(p => p !== a), r); return `From the ${a} to the ${b}` },
    () => { const [a, b] = some(MOTTO_THINGS, 2); return `${a} and ${b.toLowerCase()}` },
    () => `Ever ${pick(MOTTO_EVER, r)}`,
    () => `${pick(MOTTO_VERBS, r)} together`,
    () => { const [a, n] = pick(MOTTO_SIMILES, r); return `${a} as the ${n}` },
    () => `Strength in ${pick(MOTTO_STRENGTH, r)}`,
    () => { const [a, b] = pick(MOTTO_AFTER, r); return `${a} after ${b}` },
  ]
  return pick(forms, r)()
}

/** An anthem's title. Every choice is drawn up front, so renaming the
 *  country changes only the name in it ("Song of Valoria" → "Song of Ostland"). */
export function anthemFor(seed: number, core: string, people: string): string {
  const r = stream(seed, 4)
  const kind = r()
  const hymn = `Hymn of the ${pick(ANTHEM_ADJ, r)} ${pick(ANTHEM_PLACE, r)}`
  const named = pick(ANTHEM_NAMED, r)
  const march = `March of the ${pick(ANTHEM_GROUPS, r)}`
  const ode = `Ode to ${pick(ANTHEM_ODES, r)}`
  const line = pick(ANTHEM_LINES, r)
  if (kind < 0.3) return hymn
  if (kind < 0.6) {
    const needsPeople = named.includes("{P}")
    if (!core || (needsPeople && !people)) return hymn
    return named.replace("{N}", core).replace("{P}", plural(people))
  }
  return kind < 0.72 ? march : kind < 0.84 ? ode : line
}

// ── What the colours mean ──────────────────────────────────────────────────

/** A colour's plain name on a flag: red, maroon, orange, gold, yellow, green,
 *  teal, light blue, blue, purple, pink, brown, white, silver, grey or black. */
export function colourWord(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return ""
  const [L, a, b] = oklab(hex.toLowerCase())
  const C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360
  if (C < 0.035) return L > 0.88 ? "white" : L < 0.3 ? "black" : L > 0.72 ? "silver" : "grey"
  if (h >= 345 || h < 12) return L > 0.68 ? "pink" : L < 0.46 ? "maroon" : "red"
  if (h < 36) return L > 0.8 ? "pink" : L < 0.46 ? "maroon" : "red"
  if (h < 70) return L >= 0.6 && C >= 0.1 ? "orange" : "brown"
  if (h < 103) return L >= 0.6 ? "gold" : "brown"
  if (h < 118) return L >= 0.7 ? "yellow" : "green"
  if (h < 178) return "green"
  if (h < 210) return "teal"
  if (h < 290) return L >= 0.64 ? "light blue" : "blue"
  return L > 0.7 ? "pink" : "purple"
}

/** What the colours line is made from: the flag's main colours, largest
 *  first, and its symbols, largest first, each with how many there are. */
export interface FlagSign { kind: string; n: number; colour?: string }
export interface FlagSigns { colours: string[]; symbols: FlagSign[] }

// Shapes that divide a flag rather than stand for something, and uploads (who knows).
const NO_MEANING = new Set(["stripe", "square", "chevron", "image"])
function signOf(kind: string): string | null {
  if (NO_MEANING.has(kind)) return null
  if (kind === "crescentstar") return kind
  if (kind.includes("star")) return "star" // star4 to star7, and any pattern of stars
  if (kind.startsWith("shield") || kind === "cartouche") return "shield"
  if (kind === "nordic" || kind === "pattee") return "cross"
  return SYMBOL_MEANINGS[kind] ? kind : null
}

/** The flag's colours (its colour strip, largest first) and symbols. A
 *  country's own flag adds the stars, crescent, cross or emblem drawn in it. */
export function flagSigns(d: Pick<Design, "overlays" | "base">, colours: string[]): FlagSigns {
  const found = new Map<string, FlagSign & { size: number }>()
  for (const o of d.overlays) {
    // A star pattern (a ring of 12, rows of 50) is one piece but that many stars.
    const stars = o.kind === "pattern" ? Math.max(1, o.pattern?.n ?? 1) : 1
    const kind = o.hidden ? null : o.kind === "pattern" ? "star" : signOf(o.kind)
    if (!kind) continue
    const had = found.get(kind)
    if (had) { had.n += stars; had.size = Math.max(had.size, o.size); continue }
    const colour = /^#[0-9a-f]{6}$/i.test(o.color) ? o.color.toLowerCase() : undefined
    found.set(kind, { kind, n: stars, size: o.size, ...(colour ? { colour } : {}) })
  }
  const symbols: FlagSign[] = [...found.values()].sort((a, b) => b.size - a.size).map(({ size: _, ...s }) => s)
  const code = baseCountry(d.base)
  const own = code ? FLAG_ATTRIBS[code] : undefined
  if (own) {
    const drawn: [string, boolean][] = [["crescentstar", own.crescent && own.star], ["crescent", own.crescent && !own.star],
      ["star", own.star && !own.crescent], ["cross", own.cross], ["emblem", own.emblem]]
    for (const [kind, on] of drawn) if (on && !found.has(kind)) symbols.push({ kind, n: 0 })
  }
  return { colours: colours.map(c => c.toLowerCase()).filter(c => /^#[0-9a-f]{6}$/.test(c)), symbols }
}

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
const numberWord = (n: number) => NUMBERS[n] ?? String(n)
export const COLOURS_MAX = 150

/** One line from the flag itself, in its colours' order: "Green for the
 *  forests, white for peace, the gold sun for a new dawn." */
export function coloursLine(signs: FlagSigns, seed: number): string {
  const r = stream(seed, 5)
  const used = new Set<string>()
  const meaning = (list: string[]) => {
    const fresh = list.filter(m => !used.has(m))
    const m = pick(fresh.length ? fresh : list, r)
    used.add(m)
    return m
  }
  const names: string[] = []
  for (const c of signs.colours) {
    const w = colourWord(c)
    if (w && COLOUR_MEANINGS[w] && !names.includes(w)) names.push(w)
    if (names.length === 3) break
  }
  const clauses = names.map(w => `${w} for ${meaning(COLOUR_MEANINGS[w])}`)
  for (const s of signs.symbols.slice(0, names.length >= 3 ? 1 : 2)) {
    const m = SYMBOL_MEANINGS[s.kind]
    if (!m) continue
    const many = s.n !== 1 && !!m.plural
    const colour = s.colour ? colourWord(s.colour) : ""
    const count = many && s.n > 1 ? `${numberWord(s.n)} ` : ""
    const what = count && m.many && r() < 0.6 ? meaning(m.many).replaceAll("{n}", numberWord(s.n)) : meaning(m.one)
    clauses.push(`the ${count}${colour ? `${colour} ` : ""}${many ? m.plural : m.noun} for ${what}`)
  }
  while (clauses.length > 1 && clauses.join(", ").length + 1 > COLOURS_MAX) clauses.pop()
  return clauses.length ? `${cap(clauses.join(", "))}.` : ""
}

// ── Rolling into a design ──────────────────────────────────────────────────

/** n(ame), m(otto), c(apital), d(emonym), a(nthem), k (the colours line). */
export type NationField = "n" | "m" | "c" | "d" | "a" | "k"
export const FACTS = { c: "capital", d: "demonym", a: "anthem", k: "colours" } as const
export type FactField = keyof typeof FACTS
const FIELDS = new Set<string>(["n", "m", "c", "d", "a", "k"])

/** The words on a design that Roll wrote and may write again. A nation from a
 *  share link doesn't say: its facts can be rolled again, its name and motto can't. */
export function autoFields(d: Pick<Design, "nation">): Set<NationField> {
  const n = d.nation
  if (!n) return new Set()
  if (typeof n.auto === "string") return new Set([...n.auto].filter((f): f is NationField => FIELDS.has(f)))
  return new Set((Object.keys(FACTS) as FactField[]).filter(f => !!n[FACTS[f]]?.trim()))
}

/** Every rolled word for a seed, as one design would get them from scratch. */
export function rollNation(signs: FlagSigns, seed: number) {
  const { name, capital } = rollPlaces(seed)
  const demonym = demonymOf(name)
  return { name, motto: mottoFor(seed, signs), capital, demonym, anthem: anthemFor(seed, nameCore(name), demonym), colours: coloursLine(signs, seed) }
}

/** A design with a new roll in it. Roll fills in anything blank, a name the
 *  studio gave ("My flag", "New Chad", a mix, a link's "Shared flag") and anything it wrote before,
 *  and leaves every word the player typed. The people and the anthem are
 *  made from the name the design ends up with, typed or rolled. */
export function rollInto<D extends Design>(d: D, signs: FlagSigns, seed: number): D {
  const auto = autoFields(d)
  const n = d.nation ?? {}
  const wrote: NationField[] = []
  const take = (f: NationField, own: string | undefined, rolled: () => string) => {
    if (!(auto.has(f) || !own?.trim() || (f === "n" && (isStudioName(own) || own.trim() === "Shared flag")))) return own ?? ""
    wrote.push(f)
    return rolled()
  }
  const places = rollPlaces(seed)
  const name = take("n", d.name, () => places.name)
  const motto = take("m", d.motto, () => mottoFor(seed, signs))
  const capital = take("c", n.capital, () => places.capital)
  const demonym = take("d", n.demonym, () => demonymOf(name).slice(0, 40))
  const anthem = take("a", n.anthem, () => anthemFor(seed, nameCore(name), demonym).slice(0, 60))
  const colours = take("k", n.colours, () => coloursLine(signs, seed))
  return { ...d, name, motto: motto || undefined, nation: { capital, demonym, anthem, colours, auto: wrote.join(""), seed } }
}

/** True after a roll that changed nothing: every word on the design was typed. */
export const rolledNothing = (d: Pick<Design, "nation">) => d.nation?.auto === ""

/** The name or motto typed by the player: Roll leaves it alone from now on.
 *  A rolled people and anthem follow a new name (Ostland → Ostlander). */
export function typedWords<D extends Design>(d: D, patch: { name: string } | { motto: string }): D {
  const next = { ...d, ...patch }
  if (!d.nation) return next
  const auto = autoFields(d)
  auto.delete("name" in patch ? "n" : "m")
  const nation: NationFacts = { ...d.nation, auto: [...auto].join("") }
  if ("name" in patch && nation.seed !== undefined) {
    const core = nameCore(patch.name)
    if (core) {
      if (auto.has("d")) nation.demonym = demonymOf(patch.name).slice(0, 40)
      if (auto.has("a")) nation.anthem = anthemFor(nation.seed, core, nation.demonym ?? "").slice(0, 60)
    }
  }
  return { ...next, nation }
}

/** A fact typed by the player (the capital, people, anthem or colours line). */
export function typedFact<D extends Design>(d: D, f: FactField, value: string): D {
  const auto = autoFields(d)
  auto.delete(f)
  const nation: NationFacts = { ...d.nation, [FACTS[f]]: value, auto: [...auto].join("") }
  if (f === "d" && auto.has("a") && nation.seed !== undefined) {
    const core = nameCore(d.name)
    if (core) nation.anthem = anthemFor(nation.seed, core, value).slice(0, 60)
  }
  return { ...d, nation }
}

/** The rolled colours line, made again for the flag as it is now (after a
 *  repaint or a new symbol). The same design when nothing changed. */
export function followFlag<D extends Design>(d: D, signs: FlagSigns): D {
  const n = d.nation
  if (!n || n.seed === undefined || !autoFields(d).has("k")) return d
  const line = coloursLine(signs, n.seed)
  return line === (n.colours ?? "") ? d : { ...d, nation: { ...n, colours: line } }
}

/** Whether a design has any nation facts to show (on the card, in the list). */
export const hasFacts = (n: NationFacts | undefined) => !!n && (["capital", "demonym", "anthem", "colours"] as const).some(k => !!n[k]?.trim())

import { FLAGS } from "./flags"
import { fp } from "./flagUrl"
import { CODEX } from "./codex"
import { UK_NATIONS } from "./ukNations"
import { TERRITORIES } from "./territories"
import { ETHNIC_FLAGS } from "./ethnicFlags"
import { EXTINCT_STATES } from "./extinctStates"
import { ORG_FLAGS } from "./orgFlags"
import { HISTORICAL_FLAGS } from "./historicalFlags"
import { FORMER_STATE_FLAGS, stateFlagTitle } from "./formerStateFlags"
import { IDENTITY_FLAGS } from "./identityFlags"
import { US_CITY_FLAGS } from "./usCityFlags"
import { WORLD_CITY_FLAGS } from "./cityFlags"
import { formatPopulation } from "./cityAtlas"
import { SUB_FLAGS } from "./subdivisions"
import { stripFlagOf, splitParen } from "./codexGalleries"
import { curatedFact, pickPhrase } from "./curatedFacts"
import { parseYears, PRESENT } from "./megaKinds"
import type { MegaKind } from "./megaKinds"
import { identityPlace, PLACE_AT, PEOPLES_AT, EXTINCT_AT, ORG_AT, SUB_ROOTS } from "./megaPlaces"
import type { IdentityFlag } from "./identityFlags"
import type { HistoricalEntity } from "./historicalFlags"

// Every flag in the app for the Codex's Mega Codex wall and its search: it
// needs all the data, so the Codex loads it only when either is used.
// Aggregated once at module load: countries, identity, cities, ethnic, extinct,
// org and historical flags, then the city flags of the world, deduped by display name.
export interface MegaFlag {
  title: string; url: string; fact: string
  /** The place it belongs to, for the wall's search (utils/megaSearch.ts): a
   *  subdivision's or a city's country, a town's county and state. */
  where?: string
  /** Other names search also finds (historicalFlags.ts → aka). */
  aka?: string[]
  // What the filters (data/megaTags.ts) and the search's ranking
  // (data/megaKinds.ts → KIND_TIER) know about it:
  /** Its source, stable across releases: "country:FR", "sub:us-tx",
   *  "hist:khiva", "id:pride-6", "cx:FR:<label>", "eth:<file>", "ext:<file>",
   *  "org:<file>", "terr:GB:Gibraltar", "uk:England" (a nation's flag today),
   *  "uk:England:<label>", "city:boston", "wcity:<id>", "fsf:<id>",
   *  "prop:<id>", "greek:<id>", "town:<level key>:<place id>"; a second
   *  gallery row of the same file adds "#<its title>". The Flag
   *  Identifier's lines use the same keys (scripts/flag-identifier/more.mjs). */
  key?: string
  /** The keys of flags of the same title folded into this one. */
  alias?: string[]
  kind?: MegaKind
  /** The countries it belongs to (data/flags.ts codes; "AQ" Antarctica). */
  cc?: string[]
  /** Where it is when that isn't its country's place (megaTags.ts places:
   *  "polynesia", "caribbean", "europe"), or [] for nowhere in particular. */
  at?: string[]
  /** When it was in use: [from, to], to = PRESENT for today. */
  years?: [number, number]
  /** A capital city's flag: first among the cities (megaKinds.ts → rankOf). */
  capital?: true
}
/** What gatherAllFlags knows of a flag's source (MegaFlag's last fields). */
export type MegaMeta = Pick<MegaFlag, "key" | "kind" | "cc" | "at" | "years" | "capital">
const IDENTITY_KIND: Record<IdentityFlag["category"], MegaKind> = {
  "Pride & LGBTQ+": "pride", "Civic & Ideological": "civic", "Pan-National & Ethnic": "people", "Indigenous Peoples": "people",
  "Separatist & Autonomous": "separatist", Micronations: "micronation", "Maritime & Signal": "signal",
}
function identityMeta(f: IdentityFlag): MegaMeta {
  const kind = IDENTITY_KIND[f.category]
  return { key: `id:${f.id}`, kind, ...identityPlace(f.id), ...(kind === "pride" ? { years: [PRESENT, PRESENT] as [number, number] } : {}) }
}
/** A subdivision's country (Jersey's parishes: the United Kingdom's, in the British Isles). */
function subPlace(code: string): MegaMeta {
  const root = SUB_ROOTS[code]
  return root ? { cc: [root.cc], ...(root.at ? { at: root.at } : {}) } : { cc: [code] }
}
const histCodes = (h: HistoricalEntity) => [...new Set([...(h.relatedCode ? [h.relatedCode] : []), ...(h.relatedCodes ?? [])])]
function gatherAllFlags(): MegaFlag[] {
  const HIST_BY_URL = new Map(HISTORICAL_FLAGS.map(h => [h.flagUrl, h]))
  const seen = new Map<string, MegaFlag>()
  const keys = new Set<string>()
  const all: MegaFlag[] = []
  // Reuse the rich facts we already have (country fun facts, identity-flag and
  // city notes, historical-flag notes); generate a brief descriptor for the
  // gallery imports that ship without one, so every tile says something.
  // A title already taken keeps the first flag; its source's key and
  // countries join that flag's (alias, cc).
  const push = (title: string, url: string, fact: string, where?: string, aka?: string[], meta?: MegaMeta) => {
    const t = (title || '').trim()
    if (!t || !url) return
    const key = t.toLowerCase()
    const had = seen.get(key)
    if (had) {
      if (meta?.key && meta.key !== had.key) (had.alias ??= []).push(meta.key)
      if (meta?.cc?.length) had.cc = [...new Set([...(had.cc ?? []), ...meta.cc])]
      return
    }
    // Two gallery rows of one file (the Ulster Scots and the Scotch-Irish
    // Americans): the second's key is "<key>#<its title>".
    const own = meta?.key && keys.has(meta.key) ? { ...meta, key: `${meta.key}#${t}` } : meta
    if (own?.key) keys.add(own.key)
    const f: MegaFlag = { title: t, url, fact: (fact || '').trim() || `A flag in the Globalio Codex.`, ...(where ? { where } : {}), ...(aka?.length ? { aka } : {}), ...own }
    seen.set(key, f); all.push(f)
  }
  const span = (from: number, to: number | null | undefined): [number, number] => [from, to ?? PRESENT]
  const years = (line: string) => { const y = parseYears(line); return y ? { years: y } : {} }
  FLAGS.forEach(f => push(f.name, f.flagUrl, f.funFact, undefined, undefined, { key: `country:${f.code}`, kind: 'country', cc: [f.code], years: span(PRESENT, PRESENT) }))
  SUB_FLAGS.forEach(s => push(s.name, s.flagUrl, curatedFact(s.name) ?? pickPhrase(s.name, [
    `The flag of ${s.name}, a subdivision of ${s.countryName}.`,
    `${s.name}, one of the administrative divisions of ${s.countryName}.`,
    `A regional flag from ${s.countryName} — that of ${s.name}.`,
    `The banner of ${s.name}, a region of ${s.countryName}.`,
    `Flag of ${s.name}, part of ${s.countryName}.`,
  ]), s.countryName, undefined, { key: `sub:${s.code}`, kind: 'subdivision', years: span(PRESENT, PRESENT), ...subPlace(s.countryCode) }))
  IDENTITY_FLAGS.forEach(f => push(f.name, f.flagUrl, f.note, undefined, undefined, identityMeta(f)))
  US_CITY_FLAGS.forEach(f => push(f.name, f.flagUrl, f.note, "United States", undefined, { key: `city:${f.id}`, kind: 'city', cc: ['US'], years: span(PRESENT, PRESENT) }))
  ETHNIC_FLAGS.forEach(r => r.groups.forEach(g => g.items.forEach(it => {
    // Use the most specific classification (deepest group segment), but never
    // when it just repeats the people's own name.
    const seg = (g.label || "").split(" · ").pop() || ""
    const overlaps = !!seg && (seg.toLowerCase().includes(it.name.toLowerCase()) || it.name.toLowerCase().includes(seg.toLowerCase()))
    const n = it.name
    const tmpl = seg && !overlaps
      ? pickPhrase(n, [
          `The ${n} are a people of the ${seg}.`,
          `A flag of the ${n}, an ethnic group of the ${seg}.`,
          `The ${n} — one of the peoples of the ${seg}.`,
          `Flag of the ${n}, an ethnic and cultural group of the ${seg}.`,
          `The ${n}, a people of the ${seg}.`,
        ])
      : pickPhrase(n, [
          `The flag of the ${n}, an ethnic and cultural group.`,
          `A banner of the ${n} people.`,
          `The ${n}, a distinct ethnic and cultural community.`,
          `Colors of the ${n}, an ethnic and cultural group.`,
        ])
    push(it.name, fp(it.file), curatedFact(it.name) ?? tmpl, undefined, undefined, { key: `eth:${it.file}`, kind: 'people', ...PEOPLES_AT(r.region) })
  })))
  EXTINCT_STATES.forEach(r => r.items.forEach(it => {
    const title = stripFlagOf(splitParen(it.name)[0])
    const [, paren] = splitParen(it.name)
    const p = paren ? paren.replace(/^(de facto |nominally )/i, "") : ""
    const tmpl = p
      ? pickPhrase(title, [
          `A state that no longer exists, ${p}.`,
          `A former state — ${p}.`,
          `Once a state in its own right, ${p}; now vanished.`,
          `A bygone state, ${p}.`,
        ])
      : pickPhrase(title, [
          `A vanished state of ${r.region}.`,
          `A former state of ${r.region}, now consigned to history.`,
          `A state of ${r.region} that no longer exists.`,
          `Once a sovereign entity in ${r.region}.`,
        ])
    // A former state the historical flags also list takes its countries.
    const hist = HIST_BY_URL.get(fp(it.file))
    push(title, fp(it.file), curatedFact(title) ?? tmpl, undefined, undefined, {
      key: `ext:${it.file}`, kind: 'historical', ...years(paren ?? ''),
      ...(hist ? { cc: histCodes(hist) } : { at: EXTINCT_AT[r.region] ?? [] }),
    })
  }))
  ORG_FLAGS.forEach(r => r.groups.forEach(g => g.items.forEach(it => {
    const title = stripFlagOf(it.name)
    const sports = /sport/i.test(r.region), former = /former/i.test(r.region)
    const scope = ["Africa", "Americas", "Asia", "Europe", "Oceania"].includes(g.label) ? ` operating across ${g.label}` : ""
    const tmpl = former
      ? pickPhrase(title, [
          `A now-defunct international organization.`,
          `A former international body, since dissolved.`,
          `An international organization that no longer operates.`,
        ])
      : sports
      ? pickPhrase(title, [
          `An international sports federation.`,
          `A governing body of international sport.`,
          `An international sporting organization.`,
        ])
      : pickPhrase(title, [
          `An international organization${scope}.`,
          `An international body${scope}.`,
          `A multinational organization${scope}.`,
        ])
    const continent = ORG_AT[g.label]
    push(title, fp(it.file), curatedFact(title) ?? tmpl, undefined, undefined, {
      key: `org:${it.file}`, kind: 'org', ...(continent ? { at: [continent] } : {}), ...(former ? {} : { years: span(PRESENT, PRESENT) }),
    })
  })))
  const countryOf = new Map(FLAGS.map(f => [f.code, f.name]))
  Object.values(CODEX).forEach(e => e.flagHistory.forEach(h => {
    const where = countryOf.get(e.code)
    // A flag still flown (no end year) is the country's flag today.
    const meta = (x: typeof h): MegaMeta => ({ key: `cx:${e.code}:${x.label}`, kind: x.toYear == null ? 'country' : 'historical', cc: [e.code], years: span(x.fromYear, x.toYear) })
    push(h.label, h.flagUrl, h.note, where, undefined, meta(h)); h.parallel?.forEach(p => push(p.label, p.flagUrl, p.note, where, undefined, meta(p)))
  }))
  // Standalone historical states (dedup-safe against the CODEX timelines above).
  HISTORICAL_FLAGS.forEach(h => push(h.name, h.flagUrl, h.note, undefined, h.aka, { key: `hist:${h.id}`, kind: 'historical', cc: histCodes(h), ...years(h.era) }))
  // Former U.S. state flags ("Mississippi state flag (1894–2020)").
  FORMER_STATE_FLAGS.forEach(x => push(stateFlagTitle(x), x.flagUrl, x.note, undefined, undefined, { key: `fsf:${x.id}`, kind: 'historical', cc: ['US'], years: [x.from, x.to] }))
  // Present-day dependent territories (skip ones with no distinct flag).
  Object.entries(TERRITORIES).forEach(([code, list]) => list.forEach(t => {
    if (t.flagUrl && !t.noFlag) push(t.name, t.flagUrl, t.note, undefined, undefined, { key: `terr:${code}:${t.name}`, kind: 'subdivision', cc: [code], years: span(PRESENT, PRESENT) })
  }))
  // UK constituent nations + their flag histories (England, Scotland, …).
  UK_NATIONS.forEach(n => {
    const first = n.flagHistory[0]
    if (first) push(n.name, first.flagUrl, first.note, undefined, undefined, { key: `uk:${n.name}`, kind: 'subdivision', cc: ['GB'], years: span(PRESENT, PRESENT) })
    n.flagHistory.forEach(h => push(h.label, h.flagUrl, h.note, undefined, undefined, {
      key: `uk:${n.name}:${h.label}`, kind: h.toYear == null ? 'subdivision' : 'historical', cc: ['GB'], years: span(h.fromYear, h.toYear),
    }))
  })
  // City flags of the world (cityFlags.ts), last, Europe's first. A city named
  // like a flag above is the same flag (Vienna, the city and the state) and
  // skipped, or another one (Madrid, the city and the region) and called
  // "Madrid (city)".
  const urlOf = new Map(all.map(f => [f.title.toLowerCase(), f.url]))
  const THE = /^(Netherlands|United |Czech Republic|UAE|DR Congo|Republic of|Central African|Dominican|Philippines|Bahamas|Gambia|Comoros|Maldives|Seychelles|Marshall Islands|Solomon Islands)/
  const countryName = new Map(FLAGS.map(f => [f.code, THE.test(f.name) ? `the ${f.name}` : f.name]))
  // Two cities of one name (Brest in Belarus and in France, Córdoba in Spain
  // and in Argentina): the second is "Brest (France)", not dropped as a
  // duplicate, nor "(city)" beside another city.
  const plainName = new Map(FLAGS.map(f => [f.code, f.name]))
  const cityTitles = new Set(US_CITY_FLAGS.map(f => f.name.toLowerCase()))
  WORLD_CITY_FLAGS.forEach(c => {
    const prev = urlOf.get(c.name.toLowerCase())
    const file = decodeURIComponent(c.commons.replace(/^.*\/File:/, "")).replace(/_/g, " ")
    if (prev && (prev === c.flagUrl || prev === fp(file))) return
    const city = `A city in ${countryName.get(c.country)}, home to ${formatPopulation(c.population)} people (${c.year}).`
    let title = prev ? `${c.name} (city)` : c.name
    if (urlOf.has(title.toLowerCase()) || (prev && cityTitles.has(c.name.toLowerCase()))) title = `${c.name} (${plainName.get(c.country)})`
    urlOf.set(title.toLowerCase(), c.flagUrl)
    cityTitles.add(title.toLowerCase())
    push(title, c.flagUrl, c.description ? `${city} ${c.description}` : city, plainName.get(c.country), undefined,
      { key: `wcity:${c.id}`, kind: 'city', cc: [c.country], years: span(PRESENT, PRESENT), ...(c.capital ? { capital: true as const } : {}) })
  })
  // A subdivision or territory that lies away from its country (Hawaii, Réunion).
  for (const f of all) if (f.kind === 'subdivision' && !f.at && PLACE_AT[f.title]) f.at = PLACE_AT[f.title]
  return all
}
export const ALL_FLAGS_AZ = gatherAllFlags()

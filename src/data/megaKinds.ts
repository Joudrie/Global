// What each Mega Codex flag is, as data/megaCodex.ts gathers it: its kind
// (the Codex section it comes from), the countries it belongs to, the years
// it was in use, and a stable key naming its source. Small, so the wall's
// search can rank by kind without loading the filters' tag module
// (data/megaTags.ts, loaded when Filters is first tapped).

/** The kinds of flag, one per Codex section a flag comes from. */
export type MegaKind =
  | "country"      // a country's flag today
  | "historical"   // former and extinct states, and a country's past flags
  | "subdivision"  // a state, province or territory
  | "town"         // a county or town (Counties & Towns)
  | "city"
  | "people"       // peoples and cultures
  | "pride"
  | "separatist"
  | "civic"
  | "micronation"
  | "org"          // an international organization
  | "signal"       // signal and maritime flags
  | "arms"         // a coat of arms
  | "proposal"     // a flag proposal
  | "greek"        // Greek life

/** The order kinds come in, in search results and filtered results (Sean's
 *  tiers): 1 countries, 2 historical, 3 states and provinces, 4 cities, 5
 *  peoples, Pride, separatist, civic and organizations, 6 micronations,
 *  proposals, signal flags and coats of arms, 7 counties, towns, Greek life. */
export const KIND_TIER: Record<MegaKind, number> = {
  country: 1, historical: 2, subdivision: 3, city: 4,
  people: 5, pride: 5, separatist: 5, civic: 5, org: 5,
  micronation: 6, proposal: 6, signal: 6, arms: 6,
  town: 7, greek: 7,
}
export const TIERS = 7
/** A flag's tier (a flag of no known kind ranks with the last). */
export const tierOf = (f: { kind?: MegaKind }) => (f.kind ? KIND_TIER[f.kind] : TIERS)
/** Where a flag ranks, 0 first: its tier, and within the cities' tier the
 *  capitals first ("France": France, its past flags, its regions, Paris, the
 *  other cities, its towns). Under 16, as utils/megaSearch.ts wants it. */
export const rankOf = (f: { kind?: MegaKind; capital?: true }) => (tierOf(f) - 1) * 2 + (f.capital ? 0 : 1)
export const RANKS = TIERS * 2

/** The year that stands for "in use today" in a flag's years. */
export const PRESENT = 9999

/**
 * The years in a date line, as [from, to] (to is PRESENT for "present"), or
 * null when it names none: "1511–1920", "1918", "1380s–1893",
 * "medieval–1868", "1300s–present", "12th century-1857", "1856–77, 1881–1902",
 * "independent until 1957", "existed 1910–1961, flag shown used 1928–1961"
 * (the flag's own years win where the line gives them).
 */
export function parseYears(line: string): [number, number] | null {
  const own = line.match(/flag (?:shown )?used (\d{3,4})\s*[–-]\s*(\d{2,4})/i)
  const text = own ? own[0].replace(/^.*?used /i, "") : line
  const years: number[] = []
  // "1856–77": the second year in the first's century.
  const re = /(\d{1,2})(?:st|nd|rd|th) century|(\d{3,4})s?\b(?:\s*[–-]\s*(\d{2})\b(?![–-]?\d))?|\b(present)\b|\b(medieval)\b/gi
  for (const m of text.matchAll(re)) {
    if (m[1]) years.push((Number(m[1]) - 1) * 100)
    else if (m[2]) {
      const y = Number(m[2])
      years.push(y)
      if (m[3]) years.push(Math.floor(y / 100) * 100 + Number(m[3]))
    } else if (m[4]) years.push(PRESENT)
    else if (m[5]) years.push(1000)
  }
  // "BC" years would count backwards; none in the data yet, so a line with them names no years.
  if (!years.length || /\bB\.?C/.test(text)) return null
  return [Math.min(...years), Math.max(...years)]
}

// A country's place-card lines (src/flagmap/countries.ts), by area id.

export type CountryCard = {
  country: string
  /** In order, the first whose `ids` (a pattern) matches an area's id wins.
   *  `code`: the report's code, "{code}" the id after the country's two letters
   *  ("DANE code {code}"); `source`: where the outline comes from, and its link. */
  card: { ids: string; code?: string; source?: [string, string] }[]
}

/** The lines for an area: { code?, source? }, or null when no config speaks for it. */
export function cardLine(cards: CountryCard[], id: string): { code?: string; source?: [string, string] } | null {
  let code: string | undefined, source: [string, string] | undefined
  for (const c of cards) for (const line of c.card) {
    if (!new RegExp(line.ids).test(id)) continue
    if (line.code && !code) code = line.code.replace("{code}", id.slice(2)).replace("{id}", id)
    if (line.source && !source) source = line.source
  }
  return code || source ? { ...(code ? { code } : {}), ...(source ? { source } : {}) } : null
}

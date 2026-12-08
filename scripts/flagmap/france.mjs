// Flag Map: France below its départements, from IGN's ADMIN EXPRESS COG CARTO
// (common.mjs → aeCommunes; the edition of 1 January 2026, Licence Ouverte /
// Etalab 2.0, credited "IGN – ADMIN EXPRESS COG CARTO 2026, Licence Ouverte
// 2.0"): what flags.mjs and geo.mjs share. france.py fits the shapes.
//
// The levels: a region (europe.mjs → FRANCE, "FR-BRE") → its départements
// (Natural Earth's, "FR-29", file "a2/FR-BRE") → a département's communes
// ("fr29019": "fr" + the commune's five-character INSEE code, Corsica's "2A"
// and "2B" among them: "fr2A004"; file "fr/c/29"). Paris, Lyon and Marseille
// are each one commune, as the Code officiel géographique has them (their
// arrondissements municipaux are not communes): Paris is its département's
// only commune, so Paris (FR-75) is the last level. Only metropolitan France:
// the overseas départements are on the map as territories of their own, with
// no level below.

/** A commune's département: the first two characters of its INSEE code
 *  ("29019" → "29", "2A004" → "2A"). */
export const frDept = insee => insee.slice(0, 2)

/** The level below a département: "FR-29" → "fr/c/29". */
export const frDeptKey = iso => `fr/c/${iso.slice(3)}`

/** A commune's name as IGN has it (nom_officiel: the Code officiel
 *  géographique's, "Saint-Pol-de-Léon"), told apart where two communes of a
 *  département share it: by their INSEE codes ("Sainte-Colombe (77404)"). */
export function frenchNames(communes) {
  const count = new Map()
  for (const c of communes) count.set(c.name, (count.get(c.name) ?? 0) + 1)
  return new Map(communes.map(c => [c.insee, count.get(c.name) > 1 ? `${c.name} (${c.insee})` : c.name]))
}

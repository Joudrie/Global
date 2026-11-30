// The continents of the Codex's "City Flags" section (cityAtlas.ts), in the
// Codex's region order, from a country's region in flags.ts: the Americas
// split into North America (with Central America and the Caribbean) and South
// America, and the Middle East under Asia. scripts/cities/build.mjs sorts its
// output the same way.

export const CITY_CONTINENTS = ["Europe", "Africa", "Asia", "North America", "South America", "Oceania"] as const
export type CityContinent = (typeof CITY_CONTINENTS)[number]

const SOUTH_AMERICA = new Set(["AR", "BO", "BR", "CL", "CO", "EC", "GY", "PY", "PE", "SR", "UY", "VE"])

/** A country's continent here, from its code and its region in flags.ts. */
export function cityContinent(code: string, region: string): CityContinent {
  if (region === "Americas") return SOUTH_AMERICA.has(code) ? "South America" : "North America"
  if (region === "Middle East") return "Asia"
  return region as CityContinent
}

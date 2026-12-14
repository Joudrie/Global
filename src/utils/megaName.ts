// A Mega Codex flag's name in the language in use, the way Poster Maker and
// the profile's flags show it: a country's from places.ts, a state's or a
// city's from regionName() / cityName(); the rest stay as the Codex writes them.
import { countryName, regionName, cityName } from "../i18n/places"

export function shownName(f: { title: string; key?: string; kind?: string }): string {
  const key = f.key ?? ""
  if (key.startsWith("country:")) return countryName(key.slice(8), f.title)
  if (f.kind === "subdivision") return regionName(f.title)
  if (f.kind === "city") return cityName(f.title)
  return f.title
}

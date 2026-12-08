import { t } from "../i18n"
import { countryName, regionName, cityName, placeName } from "../i18n/places"

/** An area's name in the player's language, wherever Flag Map's places are
 *  shown (Flag Map itself; the Codex's Counties & Towns, components/CodexTowns.tsx):
 *  the countries and territories (the browser's names, corrected by the
 *  language's), the states, provinces and departments the app has
 *  translations for (keyed by the app's English name, `en`, where it differs
 *  from the official one) and the cities it knows; everything else keeps its
 *  official name. */
export function areaName(id: string, name: string, en?: string): string {
  if (id === "xi") return t("Southern Patagonian Ice Field") // claimed by Argentina and Chile: no ISO code of its own
  if (id === "xd") return placeName("Akrotiri & Dhekelia") // the UK's bases on Cyprus: no ISO code of their own
  if (id === "xb") return t("Bir Tawil") // claimed by neither Egypt nor Sudan: no ISO code of its own
  // Held by Israel, claimed by Syria and Palestine; claimed by India and Pakistan: no ISO codes of their own.
  if (id === "xg") return t("Golan Heights")
  if (id === "xj") return t("East Jerusalem")
  if (id === "xs") return t("Siachen Glacier")
  // China's special administrative regions: the app's own names for them (the browser's are long).
  if (id === "hk") return placeName("Hong Kong")
  if (id === "mo") return placeName("Macau")
  if (/^[a-z]{2}$/.test(id)) return countryName(id, name)
  if (/^\d\d$/.test(id)) return regionName(name === "District of Columbia" ? "Washington, D.C." : name)
  if (/^ca\d\d$/.test(id)) return regionName(name)
  if (/^(br|nl|ch|jp)\d+$/.test(id)) return cityName(name)
  // Only a division in the app's own lists: a bare name could be a capital's ("Guatemala").
  if (!en) return name
  const own = regionName(en)
  return own !== en ? own : name
}

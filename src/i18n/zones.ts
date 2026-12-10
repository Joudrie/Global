// Time zones that hint at a language, keyed by language (./hint.ts). Only a
// hint: it puts a dot on the top bar's language button and names the language
// in the one-time note on Today, never switches the language by itself (the
// browser's languages do that: ./detect.ts). Read on the device from
// Intl.DateTimeFormat().resolvedOptions().timeZone; nothing is looked up or
// sent.
//
// A language that isn't offered yet is inert: one not in LANGUAGES, or one
// marked hidden there while it's being translated (Polish, for now). Its
// zones start working the day it's offered. "America/Argentina/*" covers
// every zone under that name. Zones are IANA names, including the older ones
// browsers still report (Chrome says America/Buenos_Aires, not
// America/Argentina/Buenos_Aires); scripts/i18n.test.mjs checks each is a
// zone Intl knows.

/** The zones, by language and then by country (the FlagImage code of the
 *  flag the note shows beside the language when the zone suggested it:
 *  Spanish with Mexico's flag in America/Mexico_City, Portuguese with
 *  Angola's in Africa/Luanda; ./hint.ts → zoneFlag). */
export const ZONE_COUNTRIES: Record<string, Record<string, readonly string[]>> = {
  de: {
    de: ["Europe/Berlin", "Europe/Busingen"],
    at: ["Europe/Vienna"],
    li: ["Europe/Vaduz"],
    ch: ["Europe/Zurich"],     // shared, see SHARED_ZONES
    lu: ["Europe/Luxembourg"], // shared
  },
  es: {
    es: ["Europe/Madrid", "Atlantic/Canary", "Africa/Ceuta"],
    mx: ["America/Mexico_City", "America/Cancun", "America/Merida", "America/Monterrey", "America/Matamoros",
      "America/Chihuahua", "America/Ciudad_Juarez", "America/Ojinaga", "America/Mazatlan", "America/Bahia_Banderas",
      "America/Hermosillo", "America/Tijuana"],
    gt: ["America/Guatemala"], sv: ["America/El_Salvador"], hn: ["America/Tegucigalpa"], ni: ["America/Managua"],
    cr: ["America/Costa_Rica"], pa: ["America/Panama"],
    cu: ["America/Havana"], do: ["America/Santo_Domingo"], pr: ["America/Puerto_Rico"],
    co: ["America/Bogota"], ve: ["America/Caracas"], ec: ["America/Guayaquil", "Pacific/Galapagos"], pe: ["America/Lima"],
    bo: ["America/La_Paz"], cl: ["America/Santiago", "America/Punta_Arenas", "Pacific/Easter"],
    ar: ["America/Argentina/*", "America/Buenos_Aires", "America/Cordoba", "America/Mendoza", "America/Jujuy", "America/Catamarca"],
    py: ["America/Asuncion"], uy: ["America/Montevideo"],
    gq: ["Africa/Malabo"],
  },
  pt: {
    pt: ["Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores"],
    br: ["America/Sao_Paulo", "America/Bahia", "America/Fortaleza", "America/Recife", "America/Maceio", "America/Belem",
      "America/Santarem", "America/Araguaina", "America/Manaus", "America/Cuiaba", "America/Campo_Grande",
      "America/Porto_Velho", "America/Boa_Vista", "America/Rio_Branco", "America/Eirunepe", "America/Noronha"],
    ao: ["Africa/Luanda"], mz: ["Africa/Maputo"], gw: ["Africa/Bissau"], cv: ["Atlantic/Cape_Verde"], st: ["Africa/Sao_Tome"],
    tl: ["Asia/Dili"],
  },
  // French: France with its overseas departments and territories (France's
  // flag: they're France), Monaco, Belgium (shared with Dutch, see
  // SHARED_ZONES), Haiti and the French-speaking states of Africa and the
  // Indian Ocean. No Canadian zone: most of Canada speaks English, and
  // Quebec's zones are Canada-wide names (America/Toronto). Switzerland and
  // Luxembourg are German's zones already (shared).
  fr: {
    fr: ["Europe/Paris", "America/Martinique", "America/Guadeloupe", "America/Cayenne", "America/Miquelon",
      "America/St_Barthelemy", "America/Marigot", "Indian/Reunion", "Indian/Mayotte", "Indian/Kerguelen",
      "Pacific/Noumea", "Pacific/Tahiti", "Pacific/Marquesas", "Pacific/Gambier", "Pacific/Wallis"],
    mc: ["Europe/Monaco"],
    be: ["Europe/Brussels"], // shared
    ht: ["America/Port-au-Prince"],
    sn: ["Africa/Dakar"], ci: ["Africa/Abidjan"], ml: ["Africa/Bamako"], bf: ["Africa/Ouagadougou"], ne: ["Africa/Niamey"],
    gn: ["Africa/Conakry"], tg: ["Africa/Lome"], bj: ["Africa/Porto-Novo"], cm: ["Africa/Douala"], ga: ["Africa/Libreville"],
    cg: ["Africa/Brazzaville"], cd: ["Africa/Kinshasa", "Africa/Lubumbashi"], cf: ["Africa/Bangui"], td: ["Africa/Ndjamena"],
    bi: ["Africa/Bujumbura"], dj: ["Africa/Djibouti"], km: ["Indian/Comoro"], mg: ["Indian/Antananarivo"],
  },
  // Italian: Italy, San Marino and the Vatican, each with its own flag.
  // Switzerland's Italian speakers (Ticino, the Grisons' southern valleys)
  // have no zone of their own: Europe/Zurich is the whole country's, and it's
  // German's (shared, see SHARED_ZONES), so a Swiss browser that lists
  // Italian is nudged by its languages instead. Inert while Italian is hidden.
  it: {
    it: ["Europe/Rome"],
    sm: ["Europe/San_Marino"],
    va: ["Europe/Vatican"],
  },
  // Polish: Poland, with its flag. Inert while Polish is hidden.
  pl: {
    pl: ["Europe/Warsaw"],
  },
}

/** Every zone that hints at a language, keyed by language. */
export const ZONES: Record<string, readonly string[]> =
  Object.fromEntries(Object.entries(ZONE_COUNTRIES).map(([code, countries]) => [code, Object.values(countries).flat()]))

/** Whether `zone` is `listed` or under it ("America/Argentina/*"). */
export const zoneMatches = (listed: string, zone: string) =>
  listed === zone || (listed.endsWith("/*") && zone.startsWith(listed.slice(0, -1)))

/** The country a listed zone is in (a FlagImage code), or null. */
export function zoneCountry(zone: string | null | undefined): string | null {
  if (!zone) return null
  for (const countries of Object.values(ZONE_COUNTRIES))
    for (const [country, zones] of Object.entries(countries)) if (zones.some(z => zoneMatches(z, zone))) return country
  return null
}

/** Zones where several languages are at home (Switzerland: German, French,
 *  Italian, Romansh; Belgium: Dutch, French, German). Their language is
 *  suggested only when the browser's languages name no other one besides
 *  English: a Zurich browser set to English gets the German nudge, one set to
 *  French doesn't; a Brussels one that lists Dutch gets no French nudge. */
export const SHARED_ZONES: readonly string[] = ["Europe/Zurich", "Europe/Luxembourg", "Europe/Brussels"]

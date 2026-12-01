// Time zones that hint at a language, keyed by language (./hint.ts). Only a
// hint: it puts a dot on the top bar's language button and names the language
// in the one-time note on Today, never switches the language by itself (the
// browser's languages do that: ./detect.ts). Read on the device from
// Intl.DateTimeFormat().resolvedOptions().timeZone; nothing is looked up or
// sent.
//
// A language that isn't offered yet is inert: one not in LANGUAGES, or one
// marked hidden there while it's being translated (Portuguese, next). Its
// zones start working the day it's offered. "America/Argentina/*" covers
// every zone under that name. Zones are IANA names, including the older ones
// browsers still report (Chrome says America/Buenos_Aires, not
// America/Argentina/Buenos_Aires); scripts/i18n.test.mjs checks each is a
// zone Intl knows.

export const ZONES: Record<string, readonly string[]> = {
  de: [
    "Europe/Berlin", "Europe/Busingen", // Germany
    "Europe/Vienna",                    // Austria
    "Europe/Vaduz",                     // Liechtenstein
    "Europe/Zurich",                    // Switzerland: shared, see SHARED_ZONES
    "Europe/Luxembourg",                // Luxembourg: shared
  ],
  es: [
    "Europe/Madrid", "Atlantic/Canary", "Africa/Ceuta", // Spain
    "America/Mexico_City", "America/Cancun", "America/Merida", "America/Monterrey", "America/Matamoros",
    "America/Chihuahua", "America/Ciudad_Juarez", "America/Ojinaga", "America/Mazatlan", "America/Bahia_Banderas",
    "America/Hermosillo", "America/Tijuana",            // Mexico
    "America/Guatemala", "America/El_Salvador", "America/Tegucigalpa", "America/Managua", "America/Costa_Rica", "America/Panama",
    "America/Havana", "America/Santo_Domingo", "America/Puerto_Rico",
    "America/Bogota", "America/Caracas", "America/Guayaquil", "Pacific/Galapagos", "America/Lima", "America/La_Paz",
    "America/Santiago", "America/Punta_Arenas", "Pacific/Easter",
    "America/Argentina/*", "America/Buenos_Aires", "America/Cordoba", "America/Mendoza", "America/Jujuy", "America/Catamarca",
    "America/Asuncion", "America/Montevideo",
    "Africa/Malabo",                                    // Equatorial Guinea
  ],
  pt: [
    "Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores", // Portugal
    "America/Sao_Paulo", "America/Bahia", "America/Fortaleza", "America/Recife", "America/Maceio", "America/Belem",
    "America/Santarem", "America/Araguaina", "America/Manaus", "America/Cuiaba", "America/Campo_Grande",
    "America/Porto_Velho", "America/Boa_Vista", "America/Rio_Branco", "America/Eirunepe", "America/Noronha", // Brazil
    "Africa/Luanda", "Africa/Maputo", "Africa/Bissau", "Atlantic/Cape_Verde", "Africa/Sao_Tome",
    "Asia/Dili",                                        // Timor-Leste
  ],
  fr: [
    "Europe/Paris", "Europe/Monaco",
  ],
}

/** Zones where several languages are at home (Switzerland: German, French,
 *  Italian, Romansh). Their language is suggested only when the browser's
 *  languages name no other one besides English: a Zurich browser set to
 *  English gets the German nudge, one set to French doesn't. */
export const SHARED_ZONES: readonly string[] = ["Europe/Zurich", "Europe/Luxembourg"]

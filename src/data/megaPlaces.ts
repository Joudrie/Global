// Where the Mega Codex's flags without a country of their own in the data
// belong, for the filters' Country, Continent and Region (data/megaTags.ts).
// Read by data/megaCodex.ts as it gathers the flags. Hand-checked; a flag
// left out here simply has no country.
//
// A place is a continent or a region id of megaTags.ts (REGIONS): a region
// brings its continent with it.

/** Identity flags (identityFlags.ts ids) → "CC CC/region region": the
 *  countries, then after "/" where it is when that isn't all of its
 *  countries' land ("RU/siberia": Sakha is in Russia, in Siberia). "/-" is
 *  nowhere in particular; "/north-africa" a place with no one country. */
const IDENTITY: Record<string, string> = {
  // Separatist & Autonomous
  brittany: "FR", cornwall: "GB", "estelada-blava": "ES", greenland: "DK/us-canada", "hawaii-kingdom": "US/polynesia",
  ikurrina: "ES", khalistan: "IN", kurdistan: "IQ TR IR SY/anatolia-iran levant", trnc: "CY", quebec: "CA",
  scotland: "GB", somaliland: "SO", "tamil-eelam": "LK", tibet: "CN", wales: "GB", "west-papua": "ID/melanesia",
  sadr: "/north-africa", abkhazia: "GE", acadia: "CA", aceh: "ID", aland: "FI", ambazonia: "CM", andalusia: "ES",
  artsakh: "AZ", asturias: "ES", azawad: "ML", balochistan: "PK IR AF", bangsamoro: "PH", bashkortostan: "RU/eastern-europe",
  bavaria: "DE", biafra: "NG", bougainville: "PG", cabinda: "AO", "california-republic": "US", "canary-islands": "ES",
  cascadia: "US CA", "catalonia-senyera": "ES", ichkeria: "RU/caucasus", corsica: "FR", crimea: "UA", "crimean-tatar": "UA",
  "donetsk-pr": "UA", "east-turkestan": "CN/central-asia east-asia", england: "GB", "estelada-vermella": "ES", faroe: "DK",
  flanders: "BE", friesland: "NL", gagauzia: "MD", "galicia-es": "ES", "hong-kong-colonial": "CN", "jammu-kashmir": "IN",
  kanaky: "FR/melanesia", karelia: "RU/eastern-europe", katanga: "CD", "luhansk-pr": "UA", occitania: "FR", padania: "IT",
  "puerto-rico-ind": "US/caribbean", "rif-republic": "MA", "republika-srpska": "BA", rojava: "SY", "ryukyu-indep": "JP",
  sakha: "RU/siberia", sardinia: "IT", scania: "SE", shan: "MM", "south-moluccas": "ID", "south-ossetia": "GE",
  "south-yemen": "YE", tatarstan: "RU/eastern-europe", texas: "US", tigray: "ET", transnistria: "MD", tuva: "RU/siberia",
  "ulster-banner": "GB", veneto: "IT", vojvodina: "RS", wallonia: "BE", zanzibar: "TZ", zapatistas: "MX", alsace: "FR",
  barotseland: "ZM", buryat: "RU/siberia", chuvash: "RU/eastern-europe", hejaz: "SA", kachin: "MM", kalmyk: "RU/eastern-europe",
  karenni: "MM", meitei: "IN", mon: "MM TH", "moro-milf": "PH", navarre: "ES", "norfolk-island": "AU/melanesia",
  normandy: "FR", novorossiya: "UA", pashtunistan: "AF PK", savoy: "FR IT", sicily: "IT", sindh: "PK", transylvania: "RO",
  "lombardy-padania": "IT", "vermont-republic": "US", adygea: "RU/caucasus", ahwaz: "IR", "altai-republic": "RU/siberia",
  anjouan: "KM", bodoland: "IN", cantabria: "ES", caprivi: "NA", casamance: "SN", chin: "MM", cordillera: "PH",
  "dagestan-mvt": "RU/caucasus", dalmatia: "HR", deseret: "US", franconia: "DE", friuli: "IT", "gilgit-baltistan": "PK",
  ingria: "RU/eastern-europe", ingushetia: "RU/caucasus", istria: "HR SI IT", khakassia: "RU/siberia", komi: "RU/eastern-europe",
  leon: "ES", mari: "RU/eastern-europe", mercia: "GB", mordovia: "RU/eastern-europe", "north-ossetia": "RU/caucasus",
  northumbria: "GB", ogaden: "ET", orkney: "GB", piedmont: "IT", rotuma: "FJ/polynesia", shetland: "GB",
  "south-azerbaijan": "IR", talysh: "AZ IR", udmurt: "RU/eastern-europe", "wa-state": "MM", wessex: "GB",
  "western-togoland": "GH", yorkshire: "GB",
  // Micronations (where they claim to be; online and outer-space ones have no country)
  sealand: "GB", "conch-republic": "US", austenasia: "GB", llanrwst: "GB", christiania: "DK", frestonia: "GB",
  "glacier-republic": "CL", flandrensis: "AQ", "holy-reunion": "BR", aramoana: "NZ", "islands-refreshment": "GB/-",
  elleore: "DK", redonda: "AG", vikesland: "CA", liberland: "HR RS", murrawarri: "AU", "new-atlantis": "JM",
  "aigues-mortes": "FR", "outer-baldonia": "CA", seborga: "IT", "snake-hill": "AU", "trinidad-hickey": "BR", wy: "AU",
  cospaia: "IT", jamtland: "SE", "morac-songhrati": "/southeast-asia", saugeais: "FR", uzupis: "LT", vevcani: "MK",
  msimbati: "TZ", "sunda-empire": "ID", zaqistan: "US", aerican: "CA", akhzivland: "IL", atlantium: "AU", forvik: "GB",
  wendland: "DE", avram: "AU", westarctica: "AQ", "keraton-agung-sejagat": "ID", talossa: "US", wallachia: "CZ",
  ladonia: "SE", filettino: "IT", freedonia: "US", "hutt-river": "AU", bumbunga: "AU", minerva: "TO", molossia: "US",
  "rose-island": "IT", whangamomona: "NZ", yidindji: "AU",
  // Indigenous peoples
  "aboriginal-au": "AU", cherokee: "US", maori: "NZ", navajo: "US", "wiphala-id": "BO", ainu: "JP", aymara: "BO PE CL",
  chickasaw: "US", choctaw: "US", "cusco-inca": "PE", garifuna: "HN BZ GT NI", iroquois: "US CA", "kanaka-maoli": "US/polynesia",
  mapuche: "CL AR", metis: "CA", "mohawk-warrior": "US CA", "n-cheyenne": "US", osage: "US", "rapa-nui": "CL/polynesia",
  guarani: "PY BR AR BO", kichwa: "EC", miskito: "NI HN", shuar: "EC PE",
  // Pan-national and ethnic
  amazigh: "/north-africa", sami: "NO SE FI RU/northern-europe", assyrian: "IQ SY", circassian: "RU/caucasus", coptic: "EG",
  druze: "LB SY IL", hmong: "CN VN LA", "nordic-council": "DK FI IS NO SE", oromo: "ET", "pan-iranian": "IR", rohingya: "MM",
  vergina: "GR", syriac: "SY", yazidi: "IQ SY", yoruba: "NG BJ TG", aragon: "ES", aromanians: "GR AL MK RO", ashanti: "GH",
  chaldean: "IQ", hazara: "AF", kashubia: "PL", kongo: "AO CD CG", lombardy: "IT", moravia: "CZ", silesia: "PL CZ",
  szekely: "RO", tyrol: "AT IT", valencia: "ES",
  // Civic & Ideological: the few tied to one country
  gadsden: "US", "thin-blue-line": "US", "thin-red-line": "US", antarctica: "AQ",
}

/** An identity flag's countries and place (MegaFlag's cc and at), if it has any. */
export function identityPlace(id: string): { cc?: string[]; at?: string[] } {
  const line = IDENTITY[id]
  if (line === undefined) return {}
  const [codes, places] = line.split("/")
  const cc = codes.split(" ").filter(Boolean)
  const at = places === undefined ? undefined : places === "-" ? [] : places.split(" ")
  return { ...(cc.length ? { cc } : {}), ...(at ? { at } : {}) }
}

/** Subdivisions and territories that lie away from their country's land, by title. */
export const PLACE_AT: Record<string, string[]> = {
  // United States
  Hawaii: ["polynesia"], "Puerto Rico": ["caribbean"], "U.S. Virgin Islands": ["caribbean"], Guam: ["micronesia"],
  "Northern Mariana Islands": ["micronesia"], "American Samoa": ["polynesia"],
  // United Kingdom
  Jersey: ["british-isles"], Guernsey: ["british-isles"], "Isle of Man": ["british-isles"], Anguilla: ["caribbean"],
  Bermuda: ["us-canada"], "British Virgin Islands": ["caribbean"], "Cayman Islands": ["caribbean"],
  "Falkland Islands": ["southern-cone"], Gibraltar: ["southern-europe"], Montserrat: ["caribbean"], "Pitcairn Islands": ["polynesia"],
  "St Helena, Ascension & Tristan da Cunha": ["africa"], "South Georgia & South Sandwich Islands": ["antarctica"],
  "Turks & Caicos Islands": ["caribbean"], "British Indian Ocean Territory": ["south-asia"], "British Antarctic Territory": ["antarctica"],
  "Akrotiri & Dhekelia": ["levant", "southern-europe"],
  // Netherlands
  Aruba: ["caribbean"], "Curaçao": ["caribbean"], "Sint Maarten": ["caribbean"], Bonaire: ["caribbean"], Saba: ["caribbean"], "Sint Eustatius": ["caribbean"],
  // France
  "French Polynesia": ["polynesia"], "New Caledonia": ["melanesia"], "Saint Pierre and Miquelon": ["us-canada"],
  Martinique: ["caribbean"], "Saint Martin": ["caribbean"], Guadeloupe: ["caribbean"], "Réunion": ["east-africa"],
  Mayotte: ["east-africa"], "French Guiana": ["amazonia"], "Saint Barthélemy": ["caribbean"],
  // Denmark, New Zealand, Australia
  Greenland: ["us-canada"], "Faroe Islands": ["northern-europe"], "Cook Islands": ["polynesia"], Niue: ["polynesia"],
  Tokelau: ["polynesia"], "Norfolk Island": ["melanesia"], "Christmas Island": ["southeast-asia"], "Cocos (Keeling) Islands": ["southeast-asia"],
  // Spain's lands in Africa
  "Canary Islands": ["africa"], Ceuta: ["north-africa"], Melilla: ["north-africa"],
}

/** Subdivisions' countries that aren't data/flags.ts countries (Jersey's
 *  and Guernsey's parishes): the country they belong to, and where. */
export const SUB_ROOTS: Record<string, { cc: string; at?: string[] }> = {
  JE: { cc: "GB", at: ["british-isles"] },
  GG: { cc: "GB", at: ["british-isles"] },
}

/** Counties & Towns' countries that aren't data/flags.ts countries (flagmap/codexIndex.ts → index.json ids). */
export const TOWN_ROOTS: Record<string, { cc: string; at?: string[] }> = {
  pr: { cc: "US", at: ["caribbean"] },
}

/** Peoples & Cultures' regions (ethnicFlags.ts) → where those peoples live, where one place fits. */
export function PEOPLES_AT(region: string): { at?: string[] } {
  const at = /^Peoples of Europe/.test(region) ? ["europe"]
    : /^Peoples of the Middle East/.test(region) ? ["middle-east"]
    : /^Peoples of Africa/.test(region) ? ["africa"]
    : /Indian subcontinent/.test(region) ? ["south-asia"]
    : /^Peoples of Oceania/.test(region) ? ["oceania"]
    : undefined
  return at ? { at } : {}
}

/** Extinct & Former States' regions (extinctStates.ts), for a state no historical flag names a country for. */
export const EXTINCT_AT: Record<string, string[]> = {
  Africa: ["africa"], Asia: ["asia"], "Australia/Oceania": ["oceania"], Europe: ["europe"],
}

/** International organizations' groups (orgFlags.ts) that work in one continent. */
export const ORG_AT: Record<string, string> = { Africa: "africa", Asia: "asia", Europe: "europe" }

// Flag Map: the countries and territories of Europe, and where each one's
// shapes and flag come from. Shared by flags.mjs and geo.mjs (through world.mjs).
//
// Europe is the UN geoscheme's, plus Turkey, Cyprus, Georgia, Armenia and
// Azerbaijan, and Russia in full (Asian Russia too). Kazakhstan is Asia's (asia.mjs).
// Each unit is one area on the first screen, as in americas.mjs (see there for
// `id`, `gu`, `flag`, `adm1` and `note`). What Europe adds:
//   - `regions`: Natural Earth's first-level divisions are sometimes finer than
//     the level that matters (Italy's provinces, Spain's provinces, France's
//     departments, the UK's council areas). `regions.of(row)` gives the
//     region a row belongs to (its ISO 3166-2 code: "IT-25"), or null for a
//     row that is a division of its own; geo.mjs dissolves each region's rows
//     (conform.py), and the rows become the next tap down (`a2/IT-25`) unless
//     `sub` is false (Norway's pre-2020 counties are gone: never shown).
//     A region's flag is its Wikidata item's, found by its ISO 3166-2 code (P300).
//   - outlines from a national office instead of Natural Earth (world.mjs →
//     NATIONAL): the Netherlands (CBS: its provinces are the union of its
//     municipalities) and Switzerland (swisstopo: its cantons, likewise).
//   - `add` / `cut`: first-level divisions whose land moves to this unit, or
//     out of it (Crimea and Sevastopol: Natural Earth draws them in Russia;
//     shown as part of Ukraine).
//   - `wrap`: carry longitudes west of 90°W on east past 180° (Russia's
//     Chukotka and Wrangel Island), so Russia stays in one piece. (Alaska's
//     western Aleutians are carried the other way, west past 180°W: the two
//     overhang opposite edges of the map and never meet.)
//   - `english`: division names in English (the app's own, else Natural
//     Earth's English), for countries whose official names aren't in Latin script.
//   - `merge(row)`: rows that join the neighbour they share the most border
//     with (Hungary's cities with county rights, inside their counties).
//   - `fill`: land of the unit no division covers joins its neighbour (the
//     UN buffer zone across Cyprus).
//
// Disputed places follow the app's own lists (src/data/borders.ts): Kosovo is
// a country; Crimea and Sevastopol are Ukraine's, Northern Cyprus and the UN
// buffer zone Cyprus's, Abkhazia and South Ossetia Georgia's (Natural Earth
// already draws them in Georgia) and Transnistria Moldova's.

/** @typedef {import('./americas.mjs').Unit & { regions?: Regions, sub?: boolean, add?: string[], cut?: string[], wrap?: boolean, english?: boolean, merge?: (r: Record<string, string>) => boolean, fill?: boolean }} EuropeUnit */
/** @typedef {{ of: (r: Record<string, string>) => string | null, names: Record<string, string>, items?: Record<string, string> }} Regions */

const CRIMEA = ['UA-43', 'UA-40'] // the Autonomous Republic of Crimea and Sevastopol

// Italy: 20 regions (Natural Earth's `region_cod` is the region's ISO code), then their provinces.
const ITALY = {
  of: r => r.region_cod,
  names: {
    'IT-21': 'Piemonte', 'IT-23': "Valle d'Aosta", 'IT-25': 'Lombardia', 'IT-32': 'Trentino-Alto Adige', 'IT-34': 'Veneto',
    'IT-36': 'Friuli-Venezia Giulia', 'IT-42': 'Liguria', 'IT-45': 'Emilia-Romagna', 'IT-52': 'Toscana', 'IT-55': 'Umbria',
    'IT-57': 'Marche', 'IT-62': 'Lazio', 'IT-65': 'Abruzzo', 'IT-67': 'Molise', 'IT-72': 'Campania', 'IT-75': 'Puglia',
    'IT-77': 'Basilicata', 'IT-78': 'Calabria', 'IT-82': 'Sicilia', 'IT-88': 'Sardegna',
  },
}

// Spain: 17 autonomous communities and the autonomous cities of Ceuta and
// Melilla (Natural Earth's `region_cod` is its own: "ES.CT"), then their provinces.
const ES_CODE = {
  'ES.AN': 'ES-AN', 'ES.AR': 'ES-AR', 'ES.AS': 'ES-AS', 'ES.CN': 'ES-CN', 'ES.CB': 'ES-CB', 'ES.CL': 'ES-CL', 'ES.CM': 'ES-CM',
  'ES.CT': 'ES-CT', 'ES.EX': 'ES-EX', 'ES.GA': 'ES-GA', 'ES.PM': 'ES-IB', 'ES.LO': 'ES-RI', 'ES.MD': 'ES-MD', 'ES.MU': 'ES-MC',
  'ES.NA': 'ES-NC', 'ES.PV': 'ES-PV', 'ES.VC': 'ES-VC',
}
const SPAIN = {
  of: r => (['ES-CE', 'ES-ML'].includes(r.iso_3166_2) ? r.iso_3166_2 : ES_CODE[r.region_cod] ?? null),
  names: {
    'ES-AN': 'Andalucía', 'ES-AR': 'Aragón', 'ES-AS': 'Principado de Asturias', 'ES-CN': 'Canarias', 'ES-CB': 'Cantabria',
    'ES-CL': 'Castilla y León', 'ES-CM': 'Castilla-La Mancha', 'ES-CT': 'Cataluña', 'ES-EX': 'Extremadura', 'ES-GA': 'Galicia',
    'ES-IB': 'Illes Balears', 'ES-RI': 'La Rioja', 'ES-MD': 'Comunidad de Madrid', 'ES-MC': 'Región de Murcia',
    'ES-NC': 'Comunidad Foral de Navarra', 'ES-PV': 'País Vasco', 'ES-VC': 'Comunitat Valenciana', 'ES-CE': 'Ceuta', 'ES-ML': 'Melilla',
  },
}

// France: the 13 metropolitan regions (`region_cod` is the ISO code, but
// Corsica's is FR-20R), then their departments. The overseas regions come
// with their continents (the Americas: French Guiana, Guadeloupe, Martinique).
const FRANCE = {
  of: r => (r.region_cod === 'FR-COR' ? 'FR-20R' : r.region_cod),
  names: {
    'FR-ARA': 'Auvergne-Rhône-Alpes', 'FR-BFC': 'Bourgogne-Franche-Comté', 'FR-BRE': 'Bretagne', 'FR-CVL': 'Centre-Val de Loire',
    'FR-20R': 'Corse', 'FR-GES': 'Grand Est', 'FR-HDF': 'Hauts-de-France', 'FR-IDF': 'Île-de-France', 'FR-NOR': 'Normandie',
    'FR-NAQ': 'Nouvelle-Aquitaine', 'FR-OCC': 'Occitanie', 'FR-PDL': 'Pays de la Loire', 'FR-PAC': "Provence-Alpes-Côte d'Azur",
  },
}

// The United Kingdom: its four nations (Natural Earth's map units), then
// their counties, unitary authorities, council areas and districts.
const UK = {
  of: r => ({ ENG: 'GB-ENG', SCT: 'GB-SCT', WLS: 'GB-WLS', NIR: 'GB-NIR' })[r.gu_a3] ?? null,
  names: { 'GB-ENG': 'England', 'GB-SCT': 'Scotland', 'GB-WLS': 'Wales', 'GB-NIR': 'Northern Ireland' },
}

// Norway: Natural Earth still has the 19 counties of before 2020. Today's 15
// (2024) are, near enough, unions of them (a handful of municipalities moved
// between counties are not), so they're dissolved from the old ones; the old
// counties themselves no longer exist and are never shown.
const NO_2024 = {
  'NO-01': 'NO-31', 'NO-02': 'NO-32', 'NO-03': 'NO-03', 'NO-04': 'NO-34', 'NO-05': 'NO-34', 'NO-06': 'NO-33', 'NO-07': 'NO-39',
  'NO-08': 'NO-40', 'NO-09': 'NO-42', 'NO-10': 'NO-42', 'NO-11': 'NO-11', 'NO-12': 'NO-46', 'NO-14': 'NO-46', 'NO-15': 'NO-15',
  'NO-16': 'NO-50', 'NO-17': 'NO-50', 'NO-18': 'NO-18', 'NO-19': 'NO-55', 'NO-20': 'NO-56',
}
const NORWAY = {
  of: r => NO_2024[r.iso_3166_2] ?? null,
  names: {
    'NO-31': 'Østfold', 'NO-32': 'Akershus', 'NO-03': 'Oslo', 'NO-34': 'Innlandet', 'NO-33': 'Buskerud', 'NO-39': 'Vestfold',
    'NO-40': 'Telemark', 'NO-42': 'Agder', 'NO-11': 'Rogaland', 'NO-46': 'Vestland', 'NO-15': 'Møre og Romsdal',
    'NO-50': 'Trøndelag', 'NO-18': 'Nordland', 'NO-55': 'Troms', 'NO-56': 'Finnmark',
  },
}

// Bosnia and Herzegovina: the Federation's ten cantons, Republika Srpska
// (Natural Earth splits it into regions that aren't administrative: joined)
// and the Brčko District.
const BOSNIA = {
  of: r => (r.gu_a3 === 'BIS' && r.iso_3166_2 !== 'BA-BRC' ? 'BA-SRP' : null),
  names: { 'BA-SRP': 'Republika Srpska' },
}

/** @type {EuropeUnit[]} */
export const EUROPE = [
  // Northern Europe
  { id: 'is', name: 'Iceland', gu: ['ISL'], flag: 'Flag of Iceland.svg' },
  { id: 'no', name: 'Norway', gu: ['NOW'], flag: 'Flag of Norway.svg', regions: NORWAY, sub: false },
  // Svalbard and Jan Mayen are part of Norway and fly its flag.
  { id: 'sj', name: 'Svalbard and Jan Mayen', gu: ['NSV', 'NJM'], flag: 'Flag of Norway.svg', note: 'Norway', adm1: () => false },
  { id: 'se', name: 'Sweden', gu: ['SWE'], flag: 'Flag of Sweden.svg' },
  { id: 'fi', name: 'Finland', gu: ['FIN'], flag: 'Flag of Finland.svg' },
  { id: 'ax', name: 'Åland', gu: ['ALD'], flag: 'Flag of Åland.svg' },
  { id: 'dk', name: 'Denmark', gu: ['DNK'], flag: 'Flag of Denmark.svg' },
  { id: 'fo', name: 'Faroe Islands', gu: ['FRO'], flag: 'Flag of the Faroe Islands.svg' },
  { id: 'ee', name: 'Estonia', gu: ['EST'], flag: 'Flag of Estonia.svg' },
  { id: 'lv', name: 'Latvia', gu: ['LVA'], flag: 'Flag of Latvia.svg', adm1: r => r.adm0_a3 === 'LVA' },
  { id: 'lt', name: 'Lithuania', gu: ['LTU'], flag: 'Flag of Lithuania.svg' },
  { id: 'gb', name: 'United Kingdom', gu: ['ENG', 'SCT', 'WLS', 'NIR'], flag: 'Flag of the United Kingdom.svg', regions: UK },
  { id: 'ie', name: 'Ireland', gu: ['IRL'], flag: 'Flag of Ireland.svg', adm1: r => r.adm0_a3 === 'IRL' },
  { id: 'im', name: 'Isle of Man', gu: ['IMN'], flag: 'Flag of the Isle of Man.svg' },
  { id: 'je', name: 'Jersey', gu: ['JEY'], flag: 'Flag of Jersey.svg' },
  // Natural Earth's only division of the Bailiwick is Sark: Guernsey is one area.
  { id: 'gg', name: 'Guernsey', gu: ['GGY'], flag: 'Flag of Guernsey.svg', adm1: () => false },
  // Western Europe
  { id: 'fr', name: 'France', gu: ['FXX'], flag: 'Flag of France.svg', regions: FRANCE },
  { id: 'mc', name: 'Monaco', gu: ['MCO'], flag: 'Flag of Monaco.svg' },
  { id: 'be', name: 'Belgium', gu: ['BFR', 'BWR', 'BCR'], flag: 'Flag of Belgium.svg' },
  { id: 'nl', name: 'Netherlands', gu: ['NLX'], flag: 'Flag of the Netherlands.svg', adm1: r => r.adm0_a3 === 'NLD' && !/^NL-BQ/.test(r.iso_3166_2) },
  // Natural Earth's three districts were abolished in 2015: Luxembourg is one area.
  { id: 'lu', name: 'Luxembourg', gu: ['LUX'], flag: 'Flag of Luxembourg.svg', adm1: () => false },
  { id: 'de', name: 'Germany', gu: ['DEU'], flag: 'Flag of Germany.svg' },
  { id: 'ch', name: 'Switzerland', gu: ['CHE'], flag: 'Flag of Switzerland.svg' },
  { id: 'li', name: 'Liechtenstein', gu: ['LIE'], flag: 'Flag of Liechtenstein.svg' },
  { id: 'at', name: 'Austria', gu: ['AUT'], flag: 'Flag of Austria.svg' },
  // Southern Europe
  { id: 'pt', name: 'Portugal', gu: ['PRX', 'PAZ', 'PMD'], flag: 'Flag of Portugal.svg' },
  { id: 'es', name: 'Spain', gu: ['ESP'], flag: 'Flag of Spain.svg', regions: SPAIN, adm1: r => r.adm0_a3 === 'ESP' },
  { id: 'ad', name: 'Andorra', gu: ['AND'], flag: 'Flag of Andorra.svg' },
  { id: 'gi', name: 'Gibraltar', gu: ['GIB'], flag: 'Flag of Gibraltar.svg' },
  { id: 'it', name: 'Italy', gu: ['ITA'], flag: 'Flag of Italy.svg', regions: ITALY },
  { id: 'sm', name: 'San Marino', gu: ['SMR'], flag: 'Flag of San Marino.svg' },
  { id: 'va', name: 'Vatican City', gu: ['VAT'], flag: 'Flag of Vatican City State - 2023 version.svg' },
  { id: 'mt', name: 'Malta', gu: ['MLT'], flag: 'Flag of Malta.svg', adm1: r => r.adm0_a3 === 'MLT' },
  { id: 'si', name: 'Slovenia', gu: ['SVN'], flag: 'Flag of Slovenia.svg' },
  { id: 'hr', name: 'Croatia', gu: ['HRV'], flag: 'Flag of Croatia.svg' },
  { id: 'ba', name: 'Bosnia and Herzegovina', gu: ['BHF', 'BIS', 'BHB'], flag: 'Flag of Bosnia and Herzegovina.svg', regions: BOSNIA, sub: false },
  { id: 'rs', name: 'Serbia', gu: ['SRS', 'SRV'], flag: 'Flag of Serbia.svg' },
  // Kosovo is a country in the app's own lists (src/data/borders.ts: XK).
  { id: 'xk', name: 'Kosovo', gu: ['KOS'], flag: 'Flag of Kosovo.svg' },
  { id: 'me', name: 'Montenegro', gu: ['MNE'], flag: 'Flag of Montenegro.svg' },
  { id: 'mk', name: 'North Macedonia', gu: ['MKD'], flag: 'Flag of North Macedonia.svg', english: true },
  { id: 'al', name: 'Albania', gu: ['ALB'], flag: 'Flag of Albania.svg' },
  { id: 'gr', name: 'Greece', gu: ['GRC'], flag: 'Flag of Greece.svg', english: true },
  // Eastern Europe
  { id: 'pl', name: 'Poland', gu: ['POL'], flag: 'Flag of Poland.svg' },
  { id: 'cz', name: 'Czechia', gu: ['CZE'], flag: 'Flag of the Czech Republic.svg' },
  { id: 'sk', name: 'Slovakia', gu: ['SVK'], flag: 'Flag of Slovakia.svg' },
  { id: 'hu', name: 'Hungary', gu: ['HUN'], flag: 'Flag of Hungary.svg', merge: r => r.type_en === 'Urban county' },
  { id: 'ro', name: 'Romania', gu: ['ROU'], flag: 'Flag of Romania.svg' },
  { id: 'bg', name: 'Bulgaria', gu: ['BGR'], flag: 'Flag of Bulgaria.svg', english: true },
  { id: 'md', name: 'Moldova', gu: ['MDA'], flag: 'Flag of Moldova.svg' },
  { id: 'ua', name: 'Ukraine', gu: ['UKR'], flag: 'Flag of Ukraine.svg', english: true, add: CRIMEA,
    adm1: r => r.adm0_a3 === 'UKR' || CRIMEA.includes(r.iso_3166_2) },
  { id: 'by', name: 'Belarus', gu: ['BLR'], flag: 'Flag of Belarus.svg', english: true },
  { id: 'ru', name: 'Russia', gu: ['RUS'], flag: 'Flag of Russia.svg', english: true, cut: CRIMEA, wrap: true,
    adm1: r => r.adm0_a3 === 'RUS' && !CRIMEA.includes(r.iso_3166_2) },
  // Western Asia, with Europe here: Turkey, Cyprus and the Caucasus.
  { id: 'tr', name: 'Turkey', gu: ['TUR'], flag: 'Flag of Turkey.svg' },
  // Northern Cyprus and the UN buffer zone are Cyprus's. Natural Earth's
  // districts stop at the Green Line; the north is one division with no flag.
  { id: 'cy', name: 'Cyprus', gu: ['CYP', 'CYN', 'CNM'], flag: 'Flag of Cyprus.svg', english: true, fill: true,
    adm1: r => ['CYP', 'CYN'].includes(r.adm0_a3) },
  // The UK's Sovereign Base Areas on Cyprus fly the Union Flag. No ISO code: "xd".
  { id: 'xd', name: 'Akrotiri and Dhekelia', gu: ['WSB', 'ESB'], flag: 'Flag of the United Kingdom.svg', note: 'United Kingdom', adm1: () => false },
  { id: 'ge', name: 'Georgia', gu: ['GEG', 'GEA'], flag: 'Flag of Georgia.svg', english: true, adm1: r => r.adm0_a3 === 'GEO' },
  { id: 'am', name: 'Armenia', gu: ['ARM'], flag: 'Flag of Armenia.svg', english: true },
  { id: 'az', name: 'Azerbaijan', gu: ['AZE'], flag: 'Flag of Azerbaijan.svg' },
]

/** Natural Earth admin 1 rows whose ISO code is wrong or shared, by their
 *  own code (`adm1_code`): the division's id. Russia's two Moscows have each
 *  other's codes; Bosnia's cantons all carry the Federation's, one Republika Srpska's. */
export const EUROPE_ADM1_ID = {
  'RUS-2365': 'RU-MOW', 'RUS-2364': 'RU-MOS',
  'BIH-2225': 'BA-01', 'BIH-3153': 'BA-02', 'BIH-2887': 'BA-03', 'BIH-2889': 'BA-04', 'BIH-2891': 'BA-05',
  'BIH-2226': 'BA-06', 'BIH-2228': 'BA-07', 'BIH-2227': 'BA-08', 'BIH-2890': 'BA-09', 'BIH-2224': 'BA-10',
}

/** Natural Earth's names that are wrong or out of date, by division id. */
export const EUROPE_RENAMED = {
  'FR-77': 'Seine-et-Marne',
  'GB-WRL': 'Wirral', 'GB-SHN': 'St Helens', // Natural Earth calls them Halton and Merseyside
  'GB-NAY': 'North Ayrshire', 'GB-PKN': 'Perth and Kinross',
  'IT-KR': 'Crotone', 'IT-OR': 'Oristano', 'IT-AO': 'Aosta', 'IT-BZ': 'Bolzano',
  'ES-GI': 'Girona', 'ES-L': 'Lleida', 'ES-C': 'A Coruña', 'ES-OR': 'Ourense', 'ES-PM': 'Illes Balears',
  'MD-GA': 'Găgăuzia',
  // Belarus's two Minsks (english: the app's names, src/data/challenges.ts): the
  // region, "Minsk Oblast" there, and the city, "Minsk City" there, each its own
  // name in English; the app's names stay the key of their translations
  // (EUROPE_APP_CODE).
  'BY-MI': 'Minsk Region', 'BY-HM': 'Minsk',
}

/** Division ids whose code in the app's own lists (src/data/challenges.ts) differs. */
export const EUROPE_APP_CODE = {
  'ES-ML': 'es-me', 'FR-20R': 'fr-cor',
  'RU-SPE': 'ru-spb', 'RU-KGD': 'ru-kal', 'RU-NGR': 'ru-nov', 'RU-NVS': 'ru-nsk', 'RU-ULY': 'ru-uln', 'RU-KHM': 'ru-khn',
  'BA-01': 'ba-f01', 'BA-02': 'ba-f02', 'BA-03': 'ba-f03', 'BA-04': 'ba-f04', 'BA-05': 'ba-f05',
  'BA-06': 'ba-f06', 'BA-07': 'ba-f07', 'BA-08': 'ba-f08', 'BA-09': 'ba-f09', 'BA-10': 'ba-f10',
  // The app's "by-mi" is Minsk City (ISO's BY-HM), its region "by-mo" (ISO's BY-MI).
  'BY-MI': 'by-mo', 'BY-HM': 'by-mi',
}

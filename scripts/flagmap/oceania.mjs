// Flag Map: the countries and territories of Oceania, and Antarctica, and
// where each one's shapes and flag come from. Shared by flags.mjs and geo.mjs
// (through world.mjs).
//
// Oceania is the UN geoscheme's (Australia and New Zealand, Melanesia,
// Micronesia, Polynesia), with Christmas Island and the Cocos (Keeling)
// Islands (Australia's, waiting here since asia.mjs) and Heard Island and the
// McDonald Islands; Bouvet Island (Norway's) and Antarctica close the map in
// the south. With them the first screen holds the whole world. Each unit is
// one area on the first screen, as in americas.mjs, europe.mjs, africa.mjs and
// asia.mjs (see there for `gu`, `flag`, `adm1`, `note`, `regions`, `english`,
// `merge`, `wrap`, `cod` and `item`). What Oceania adds:
//   - `wrap` for the countries the 180° meridian crosses: Fiji (the Lau Islands
//     and part of Vanua Levu and Taveuni), New Zealand (the Chatham and
//     Kermadec Islands) and Kiribati (the Phoenix and Line Islands). With the
//     map's central meridian at 0°, each is carried past 180°E to the side its
//     capital is on, as Russia's Chukotka is: Suva, Wellington and Tarawa all
//     lie just short of 180°E, so their far islands go on east past it (the
//     Line Islands to 210°E: the date line keeps them on Tarawa's side too). The US
//     stays the one country carried the other way (its western Aleutians, west
//     past 180°W). A unit with `wrap` and `cod` has its OCHA file carried the
//     same way (conform.py). Tonga, Samoa, Wallis and Futuna, Tokelau, Niue,
//     American Samoa and Tuvalu lie wholly on one side: they stay where they are.
//   - Australia's six states and two territories are Natural Earth's, Lord
//     Howe Island joining New South Wales and Macquarie Island Tasmania
//     (`merge`), and the Jervis Bay Territory a division of its own. Its local
//     government areas are not a level below: of the ABS's 540, Wikidata has a
//     flag for 4 (Sydney, Melbourne, Hobart and Perth, by their Australian
//     Statistical Geography ids, P10112), too few to be worth a tap.
//     Christmas Island, the Cocos (Keeling) Islands and Norfolk Island are
//     areas of their own on the first screen (the app's own lists have them:
//     territories.ts).
//
// Flags follow the app's own lists (src/data/territories.ts): New Caledonia in
// the Kanak flag the app gives it, French Polynesia, the Cook Islands, Niue,
// Tokelau, Norfolk Island, Christmas Island, Pitcairn, Guam, American Samoa and
// the Northern Mariana Islands in their own. The Cocos (Keeling) Islands (its
// own flag is not free to use: "No flag" in the app) and Heard Island fly
// Australia's, Wallis and Futuna France's and Bouvet Island Norway's, like
// Réunion and Svalbard. Antarctica is one plain area with no flag and no
// divisions: the Antarctic Treaty holds every claim in abeyance, and none is drawn.
//
// Left out, like the Americas' uninhabited specks: the US Minor Outlying
// Islands (Wake, Midway, Johnston, Baker, Howland, Jarvis, Palmyra, Kingman),
// the Coral Sea Islands and Ashmore and Cartier Islands, each a few square
// kilometres at most and too small to see on this map.

/** @typedef {import('./africa.mjs').AfricaUnit} OceaniaUnit */

const HDX = 'https://data.humdata.org/dataset/'
// (As in Asia, a file drawn finer than the map is simplified first, its
// divisions together (`simplify`, in degrees: conform.py); the atolls of
// Kiribati and the Marshall Islands, a few hundred metres across, less.)
const cod = (path, layer, source, divisions, level = 1, extra = {}) => ({ file: path.split('/').pop(), url: HDX + path, layer, level, source, divisions, simplify: 0.0005, ...extra })

// Papua New Guinea's 20 provinces, the National Capital District and the
// Autonomous Region of Bougainville (Hela and Jiwaka since 2012: Natural
// Earth has the 18 before them).
const PAPUA_NEW_GUINEA = cod('f260301d-c32f-4e9e-a7d6-05bde2f70b6b/resource/156e393b-1a62-46dd-a7af-e915c750a967/download/png_admin_boundaries.gdb.zip', 'png_admin1', 'Papua New Guinea National Statistics Office', {
  PG01: ['PG-WPD', 'Western'], PG02: ['PG-GPK', 'Gulf'], PG03: ['PG-CPM', 'Central'], PG04: ['PG-NCD', 'National Capital District'],
  PG05: ['PG-MBA', 'Milne Bay'], PG06: ['PG-NPP', 'Northern'], PG07: ['PG-SHM', 'Southern Highlands'], PG08: ['PG-EPW', 'Enga'],
  PG09: ['PG-WHM', 'Western Highlands'], PG10: ['PG-CPK', 'Chimbu'], PG11: ['PG-EHG', 'Eastern Highlands'], PG12: ['PG-MPL', 'Morobe'],
  PG13: ['PG-MPM', 'Madang'], PG14: ['PG-ESW', 'East Sepik'], PG15: ['PG-SAN', 'West Sepik'], PG16: ['PG-MRL', 'Manus'],
  PG17: ['PG-NIK', 'New Ireland'], PG18: ['PG-EBR', 'East New Britain'], PG19: ['PG-WBK', 'West New Britain'],
  PG20: ['PG-NSB', 'Bougainville'], PG21: ['PG-HLA', 'Hela'], PG22: ['PG-JWK', 'Jiwaka'],
})

// Kiribati's three island groups (Natural Earth has none). For the two atoll
// nations, Natural Earth's outline misses or misplaces many of the atolls:
// their divisions are SPC's whole, not clipped to it (`outline`: conform.py),
// and the first screen keeps Natural Earth's outline, a few specks at that scale.
const KIRIBATI = cod('156a0966-1e09-455c-9e4f-e68676aa2fbf/resource/30c02bf1-d705-46ad-b828-b4b9bbed46e6/download/kir_adm_2020_shp.zip', null, 'Pacific Community (SPC)', {
  KI1: ['KI-G', 'Gilbert Islands'], KI2: ['KI-P', 'Phoenix Islands'], KI3: ['KI-L', 'Line Islands'],
}, 1, { inner: 'kir_admbnda_adm1_2020.shp', simplify: 0.0002, outline: true })

// The Marshall Islands' 24 municipalities (Natural Earth has only the two
// chains), in the Ralik and Ratak chains, each chain a tap away from its
// atolls. Bikini and Kili are one municipality (Kili/Bikini/Ejit; ISO 3166-2's
// "Bikini & Kili"); Enewetak takes in Ujelang.
const MARSHALL_ISLANDS = cod('c215706c-9c22-43ca-8d36-9de4726eb9e0/resource/383a9368-998f-4657-a380-6323bb827296/download/mhl_admbnda_wgs84_ab_shp.zip', null, 'Pacific Community (SPC)', {
  MH01: ['MH-ALL', 'Ailinglaplap', 'MH-L'], MH05: ['MH-KIL', 'Bikini and Kili', 'MH-L'], MH10: ['MH-KIL', 'Bikini and Kili', 'MH-L'],
  MH06: ['MH-EBO', 'Ebon', 'MH-L'], MH07: ['MH-ENI', 'Enewetak', 'MH-L'], MH08: ['MH-JAB', 'Jabat', 'MH-L'], MH09: ['MH-JAL', 'Jaluit', 'MH-L'],
  MH11: ['MH-KWA', 'Kwajalein', 'MH-L'], MH12: ['MH-LAE', 'Lae', 'MH-L'], MH13: ['MH-LIB', 'Lib', 'MH-L'], MH19: ['MH-NMK', 'Namdrik', 'MH-L'],
  MH20: ['MH-NMU', 'Namu', 'MH-L'], MH21: ['MH-RON', 'Rongelap', 'MH-L'], MH22: ['MH-UJA', 'Ujae', 'MH-L'], MH25: ['MH-WTH', 'Wotho', 'MH-L'],
  MH02: ['MH-ALK', 'Ailuk', 'MH-T'], MH03: ['MH-ARN', 'Arno', 'MH-T'], MH04: ['MH-AUR', 'Aur', 'MH-T'], MH14: ['MH-LIK', 'Likiep', 'MH-T'],
  MH15: ['MH-MAJ', 'Majuro', 'MH-T'], MH16: ['MH-MAL', 'Maloelap', 'MH-T'], MH17: ['MH-MEJ', 'Mejit', 'MH-T'], MH18: ['MH-MIL', 'Mili', 'MH-T'],
  MH24: ['MH-UTI', 'Utrik', 'MH-T'], MH26: ['MH-WTJ', 'Wotje', 'MH-T'],
}, 1, { inner: 'mhl_admbnda_wgs84_adm1.shp', simplify: 0.0002, outline: true })
const MH_CHAINS = { 'MH-L': 'Ralik Chain', 'MH-T': 'Ratak Chain' }

// Natural Earth's own rows for Lord Howe Island (New South Wales's) and
// Macquarie Island (Tasmania's): they join their states (conform.py: the
// nearest of Australia's divisions, for an island).
const AU_JOINS = ['AUS-2659', 'AUS+00?']

/** @type {OceaniaUnit[]} */
export const OCEANIA = [
  // Australia and New Zealand
  { id: 'au', name: 'Australia', gu: ['AUS'], flag: 'Flag of Australia.svg', merge: r => AU_JOINS.includes(r.adm1_code) },
  { id: 'nf', name: 'Norfolk Island', gu: ['NFK'], flag: 'Flag of Norfolk Island.svg' },
  { id: 'cx', name: 'Christmas Island', gu: ['CXR'], flag: 'Flag of Christmas Island.svg' },
  { id: 'cc', name: 'Cocos (Keeling) Islands', gu: ['CCK'], flag: 'Flag of Australia.svg', note: 'Australia' },
  { id: 'hm', name: 'Heard Island and McDonald Islands', gu: ['HMD'], flag: 'Flag of Australia.svg', note: 'Australia' },
  { id: 'nz', name: 'New Zealand', gu: ['NZL'], flag: 'Flag of New Zealand.svg', wrap: true },
  // Melanesia
  { id: 'pg', name: 'Papua New Guinea', gu: ['PNX', 'PNB'], flag: 'Flag of Papua New Guinea.svg', cod: PAPUA_NEW_GUINEA },
  { id: 'sb', name: 'Solomon Islands', gu: ['SLB'], flag: 'Flag of the Solomon Islands.svg' },
  { id: 'vu', name: 'Vanuatu', gu: ['VUT'], flag: 'Flag of Vanuatu.svg' },
  { id: 'nc', name: 'New Caledonia', gu: ['NCL'], flag: 'Flag of FLNKS.svg' },
  { id: 'fj', name: 'Fiji', gu: ['FJI'], flag: 'Flag of Fiji.svg', wrap: true },
  // Micronesia
  { id: 'pw', name: 'Palau', gu: ['PLW'], flag: 'Flag of Palau.svg' },
  { id: 'fm', name: 'Micronesia', gu: ['FSM'], flag: 'Flag of Micronesia.svg' },
  { id: 'gu', name: 'Guam', gu: ['GUM'], flag: 'Flag of Guam.svg' },
  { id: 'mp', name: 'Northern Mariana Islands', gu: ['MNP'], flag: 'Flag of the Northern Mariana Islands.svg' },
  { id: 'mh', name: 'Marshall Islands', gu: ['MHL'], flag: 'Flag of the Marshall Islands.svg', cod: MARSHALL_ISLANDS, regions: { of: r => r.region, names: MH_CHAINS } },
  { id: 'nr', name: 'Nauru', gu: ['NRU'], flag: 'Flag of Nauru.svg' },
  { id: 'ki', name: 'Kiribati', gu: ['KIR'], flag: 'Flag of Kiribati.svg', cod: KIRIBATI, wrap: true },
  // Polynesia
  { id: 'tv', name: 'Tuvalu', gu: ['TUV'], flag: 'Flag of Tuvalu.svg' },
  // Wallis and Futuna is part of France and flies only the French tricolour (its local flag is unofficial).
  { id: 'wf', name: 'Wallis and Futuna', gu: ['WLF'], flag: 'Flag of France.svg', note: 'France' },
  { id: 'to', name: 'Tonga', gu: ['TON'], flag: 'Flag of Tonga.svg' },
  { id: 'ws', name: 'Samoa', gu: ['WSM'], flag: 'Flag of Samoa.svg' },
  { id: 'as', name: 'American Samoa', gu: ['ASM'], flag: 'Flag of American Samoa.svg' },
  { id: 'tk', name: 'Tokelau', gu: ['TKL'], flag: 'Flag of Tokelau.svg' },
  { id: 'nu', name: 'Niue', gu: ['NIU'], flag: 'Flag of Niue.svg' },
  { id: 'ck', name: 'Cook Islands', gu: ['COK'], flag: 'Flag of the Cook Islands.svg' },
  { id: 'pf', name: 'French Polynesia', gu: ['PYF'], flag: 'Flag of French Polynesia.svg' },
  { id: 'pn', name: 'Pitcairn Islands', gu: ['PCN'], flag: 'Flag of the Pitcairn Islands.svg' },
  // The far south: Bouvet Island is Norway's (like Svalbard). Antarctica flies Graham
  // Bartram's 1996 flag, shown whole on its land (src/flagmap/fit.ts → WHOLE), no divisions.
  { id: 'bv', name: 'Bouvet Island', gu: ['BVT'], flag: 'Flag of Norway.svg', note: 'Norway' },
  { id: 'aq', name: 'Antarctica', gu: ['ATA'], flag: 'Proposed flag of Antarctica (Graham Bartram).svg', adm1: () => false },
]

/** Natural Earth admin 1 rows whose ISO code is wrong or shared, by their own
 *  code: the division's id. Natural Earth gives Lord Howe Island New South
 *  Wales's code, and the Solomon Islands' Western Province Choiseul's. */
export const OCEANIA_ADM1_ID = {
  'AUS-2654': 'AU-NSW',
  'SLB-3507': 'SB-WE', 'SLB-3508': 'SB-CH',
}

/** Natural Earth's names that are out of date or without their macrons, by division id. */
export const OCEANIA_RENAMED = {
  'NZ-MWT': 'Manawatū-Whanganui',
  'WF-UV': 'Uvea', // (Natural Earth's has a stray backtick for its ʻokina)
}

/** Division ids whose code in the app's own lists (src/data/challenges.ts)
 *  differs: the key of its English name (its translations) and of its flag
 *  there ('' for none: the app's code is another division's). */
export const OCEANIA_APP_CODE = {
  'PG-MBA': 'pg-mbp', 'PG-WHM': 'pg-whp', 'PG-CPK': 'pg-chm', 'PG-MPL': 'pg-mpm', 'PG-MPM': 'pg-mad', 'PG-ESW': 'pg-esp',
  'MH-LIK': 'mh-lkp', 'MH-MAL': 'mh-mlo', 'MH-UTI': 'mh-utr', 'MH-WTJ': 'mh-woj', 'MH-EBO': 'mh-ebn', 'MH-ENI': 'mh-enw',
  'MH-KWA': 'mh-kwj', 'MH-NMK': 'mh-nmd', 'MH-KIL': '',
}

// Flag Map: the countries and territories of Africa, and where each one's
// shapes and flag come from. Shared by flags.mjs and geo.mjs (through world.mjs).
//
// Africa is the UN geoscheme's: the 54 UN members, and Saint Helena, Ascension
// and Tristan da Cunha, the British Indian Ocean Territory, the French
// Southern and Antarctic Lands, Réunion and Mayotte. Madeira, the Canaries,
// Ceuta and Melilla are already Portugal's and Spain's (europe.mjs); Socotra
// is Yemen's (asia.mjs). Each unit is one area on the first screen, as in
// americas.mjs and europe.mjs (see there for `id`, `gu`, `flag`, `adm1`,
// `note`, `regions` and `english`). What Africa adds:
//   - `cod`: where Natural Earth's first-level divisions are out of date
//     (Ghana's 16 regions of 2019, Kenya's 47 counties of 2013, DR Congo's 26
//     provinces of 2015, Ethiopia's regions of 2020–2023…), the divisions are
//     OCHA's common operational datasets of administrative boundaries (COD-AB,
//     on the Humanitarian Data Exchange, CC BY-IGO: common.mjs → hdxLayer),
//     each from the country's own office. `cod.divisions` maps each p-code to
//     its division: [id, name] (id: its ISO 3166-2 code, else the p-code; two
//     p-codes with one id are joined), and [id, name, region] for a unit with
//     `regions` (Morocco's provinces in its regions, Côte d'Ivoire's regions in
//     its districts). conform.py clips them to Natural Earth's outline of the
//     country, so the first screen and every border with a neighbour stay
//     Natural Earth's, and gives land they leave uncovered (a coast drawn a
//     little further out) to the division beside it.
//   - `item`: the unit's Wikidata item, where Natural Earth's is one of its parts.
//   - `take`: the land of another unit inside a box [west, south, east, north]
//     that is this one's (conform.py).
//   - flags: a division's flag is its Wikidata item's, as everywhere (found by
//     Natural Earth's item, else by its ISO 3166-2 code), else the flag the
//     app's own lists give it (src/data/challenges.ts, by its code there:
//     AFRICA_APP_CODE), which has many that Wikidata doesn't (Kenya's counties,
//     Nigeria's states).
//
// Disputed places follow the app's own lists, with one exception: Western
// Sahara (src/data/borders.ts: disputed, most of it held by Morocco) is one
// area in the Sahrawi Arab Democratic Republic's flag, with no divisions, and
// its place card says it's disputed (FlagMapScreen.tsx); Morocco's
// divisions are its ten regions north of it (OCHA's, from Morocco's own
// statistics office). Somaliland and Puntland are Somalia's; Bir Tawil, claimed
// by neither Egypt nor Sudan, is plain land, like the Southern Patagonian Ice
// Field; the Halaib Triangle is drawn with Egypt and Abyei with Sudan, as
// Natural Earth draws them; Western Tigray and Raya, contested by Amhara since
// 2020, are Tigray's, as in Ethiopia's constitution.

/** @typedef {import('./europe.mjs').EuropeUnit & { cod?: Cod, item?: string, take?: { from: string, box: number[] } }} AfricaUnit */
/** @typedef {{ file: string, layer: string, level: number, source: string, divisions: Record<string, [string, string] | [string, string, string]> }} Cod */

// Each COD file, pinned (HDX replaces a dataset's files when it's updated;
// common.mjs → hdxLayer downloads this one).
const HDX = 'https://data.humdata.org/dataset/'
const cod = (path, layer, source, divisions, level = 1) => ({ file: path.split('/').pop(), url: HDX + path, layer, level, source, divisions })

const GHANA = cod('dc4c17cf-59d9-478c-b2b7-acd889241194/resource/d0120bd7-1aea-4601-8fb3-637a0fa2dd7a/download/gha_admin_boundaries.gdb.zip', 'gha_admin1', 'Ghana Statistical Service', {
  GH01: ['GH-AF', 'Ahafo'], GH02: ['GH-AH', 'Ashanti'], GH03: ['GH-BO', 'Bono'], GH04: ['GH-BE', 'Bono East'], GH05: ['GH-CP', 'Central'],
  GH06: ['GH-EP', 'Eastern'], GH07: ['GH-AA', 'Greater Accra'], GH08: ['GH-NP', 'Northern'], GH09: ['GH-NE', 'North East'], GH10: ['GH-OT', 'Oti'],
  GH11: ['GH-SV', 'Savannah'], GH12: ['GH-UE', 'Upper East'], GH13: ['GH-UW', 'Upper West'], GH14: ['GH-TV', 'Volta'], GH15: ['GH-WP', 'Western'],
  GH16: ['GH-WN', 'Western North'],
})

// Kenya's 47 counties (ISO 3166-2 numbers them alphabetically; the p-codes by the constitution's order).
const KENYA = cod('2c0b7571-4bef-4347-9b81-b2174c13f9ef/resource/d247c34b-ae17-45c2-9b78-0e72dc58012f/download/ken_admin_boundaries.gdb.zip', 'ken_admin1', 'IEBC', {
  KE030: ['KE-01', 'Baringo'], KE036: ['KE-02', 'Bomet'], KE039: ['KE-03', 'Bungoma'], KE040: ['KE-04', 'Busia'], KE028: ['KE-05', 'Elgeyo-Marakwet'],
  KE014: ['KE-06', 'Embu'], KE007: ['KE-07', 'Garissa'], KE043: ['KE-08', 'Homa Bay'], KE011: ['KE-09', 'Isiolo'], KE034: ['KE-10', 'Kajiado'],
  KE037: ['KE-11', 'Kakamega'], KE035: ['KE-12', 'Kericho'], KE022: ['KE-13', 'Kiambu'], KE003: ['KE-14', 'Kilifi'], KE020: ['KE-15', 'Kirinyaga'],
  KE045: ['KE-16', 'Kisii'], KE042: ['KE-17', 'Kisumu'], KE015: ['KE-18', 'Kitui'], KE002: ['KE-19', 'Kwale'], KE031: ['KE-20', 'Laikipia'],
  KE005: ['KE-21', 'Lamu'], KE016: ['KE-22', 'Machakos'], KE017: ['KE-23', 'Makueni'], KE009: ['KE-24', 'Mandera'], KE010: ['KE-25', 'Marsabit'],
  KE012: ['KE-26', 'Meru'], KE044: ['KE-27', 'Migori'], KE001: ['KE-28', 'Mombasa'], KE021: ['KE-29', "Murang'a"], KE047: ['KE-30', 'Nairobi City'],
  KE032: ['KE-31', 'Nakuru'], KE029: ['KE-32', 'Nandi'], KE033: ['KE-33', 'Narok'], KE046: ['KE-34', 'Nyamira'], KE018: ['KE-35', 'Nyandarua'],
  KE019: ['KE-36', 'Nyeri'], KE025: ['KE-37', 'Samburu'], KE041: ['KE-38', 'Siaya'], KE006: ['KE-39', 'Taita-Taveta'], KE004: ['KE-40', 'Tana River'],
  KE013: ['KE-41', 'Tharaka-Nithi'], KE026: ['KE-42', 'Trans-Nzoia'], KE023: ['KE-43', 'Turkana'], KE027: ['KE-44', 'Uasin Gishu'], KE038: ['KE-45', 'Vihiga'],
  KE008: ['KE-46', 'Wajir'], KE024: ['KE-47', 'West Pokot'],
})

// Ethiopia's 12 regions and two chartered cities (2023). Central and South
// Ethiopia have no ISO 3166-2 code yet. The contested west and south of Tigray
// (ET99) are Tigray's.
const ETHIOPIA = cod('cb58fa1f-687d-4cac-81a7-655ab1efb2d0/resource/22ce2861-a868-4bfd-b13a-d88c3642c38b/download/eth_admin_boundaries.gdb.zip', 'eth_admin1', 'Central Statistics Agency and BoFED', {
  ET01: ['ET-TI', 'Tigray'], ET99: ['ET-TI', 'Tigray'], ET02: ['ET-AF', 'Afar'], ET03: ['ET-AM', 'Amhara'], ET04: ['ET-OR', 'Oromia'],
  ET05: ['ET-SO', 'Somali'], ET06: ['ET-BE', 'Benishangul-Gumuz'], ET07: ['ET07', 'Central Ethiopia'], ET08: ['ET08', 'South Ethiopia'],
  ET11: ['ET-SW', 'South West Ethiopia'], ET12: ['ET-GA', 'Gambela'], ET13: ['ET-HA', 'Harari'], ET14: ['ET-AA', 'Addis Ababa'],
  ET15: ['ET-DD', 'Dire Dawa'], ET16: ['ET-SI', 'Sidama'],
})

// DR Congo's 26 provinces (2015).
const DR_CONGO = cod('f42132b9-8cc6-4201-b020-9259c56e8868/resource/93d6b999-01b1-411f-aaaf-5a3a5f7ed12c/download/cod_admin_boundaries.gdb.zip', 'cod_admin1', 'GRID3 and the Ministry of Public Health', {
  CD10: ['CD-KN', 'Kinshasa'], CD20: ['CD-BC', 'Kongo-Central'], CD31: ['CD-KG', 'Kwango'], CD32: ['CD-KL', 'Kwilu'], CD33: ['CD-MN', 'Maï-Ndombe'],
  CD41: ['CD-EQ', 'Équateur'], CD42: ['CD-SU', 'Sud-Ubangi'], CD43: ['CD-NU', 'Nord-Ubangi'], CD44: ['CD-MO', 'Mongala'], CD45: ['CD-TU', 'Tshuapa'],
  CD51: ['CD-TO', 'Tshopo'], CD52: ['CD-BU', 'Bas-Uele'], CD53: ['CD-HU', 'Haut-Uele'], CD54: ['CD-IT', 'Ituri'], CD61: ['CD-NK', 'Nord-Kivu'],
  CD62: ['CD-SK', 'Sud-Kivu'], CD63: ['CD-MA', 'Maniema'], CD71: ['CD-HK', 'Haut-Katanga'], CD72: ['CD-LU', 'Lualaba'], CD73: ['CD-HL', 'Haut-Lomami'],
  CD74: ['CD-TA', 'Tanganyika'], CD81: ['CD-LO', 'Lomami'], CD82: ['CD-KE', 'Kasaï-Oriental'], CD83: ['CD-SA', 'Sankuru'], CD91: ['CD-KC', 'Kasaï-Central'],
  CD92: ['CD-KS', 'Kasaï'],
})

// Côte d'Ivoire: its 31 regions and two autonomous districts (OCHA's first
// level), dissolved into the 14 districts (2011), each a tap away from its regions.
const COTE_DIVOIRE = cod('503a9167-ba56-4174-b160-bdb0fb703719/resource/86af6c72-b289-40ff-a143-15f8c82f7813/download/civ_admin_boundaries.gdb.zip', 'civ_admin1', 'CNTIG', {
  CI01: ['CI01', 'Abidjan', 'CI-AB'], CI02: ['CI02', 'Yamoussoukro', 'CI-YM'],
  CI12: ['CI12', 'Gbôklé', 'CI-BS'], CI26: ['CI26', 'Nawa', 'CI-BS'], CI29: ['CI29', 'San-Pédro', 'CI-BS'],
  CI20: ['CI20', 'Indénié-Djuablin', 'CI-CM'], CI30: ['CI30', 'Sud-Comoé', 'CI-CM'],
  CI10: ['CI10', 'Folon', 'CI-DN'], CI21: ['CI21', 'Kabadougou', 'CI-DN'],
  CI13: ['CI13', 'Gôh', 'CI-GD'], CI22: ['CI22', 'Lôh-Djiboua', 'CI-GD'],
  CI06: ['CI06', 'Bélier', 'CI-LC'], CI19: ['CI19', 'Iffou', 'CI-LC'], CI25: ['CI25', 'Moronou', 'CI-LC'], CI27: ['CI27', "N'Zi", 'CI-LC'],
  CI03: ['CI03', 'Agnéby-Tiassa', 'CI-LG'], CI15: ['CI15', 'Grands-Ponts', 'CI-LG'], CI24: ['CI24', 'La Mé', 'CI-LG'],
  CI09: ['CI09', 'Cavally', 'CI-MG'], CI16: ['CI16', 'Guémon', 'CI-MG'], CI32: ['CI32', 'Tonkpi', 'CI-MG'],
  CI18: ['CI18', 'Haut-Sassandra', 'CI-SM'], CI23: ['CI23', 'Marahoué', 'CI-SM'],
  CI05: ['CI05', 'Bagoué', 'CI-SV'], CI28: ['CI28', 'Poro', 'CI-SV'], CI31: ['CI31', 'Tchologo', 'CI-SV'],
  CI11: ['CI11', 'Gbêkê', 'CI-VB'], CI17: ['CI17', 'Hambol', 'CI-VB'],
  CI04: ['CI04', 'Bafing', 'CI-WR'], CI07: ['CI07', 'Béré', 'CI-WR'], CI33: ['CI33', 'Worodougou', 'CI-WR'],
  CI08: ['CI08', 'Bounkani', 'CI-ZZ'], CI14: ['CI14', 'Gontougo', 'CI-ZZ'],
})
const CI_DISTRICTS = {
  'CI-AB': 'Abidjan', 'CI-YM': 'Yamoussoukro', 'CI-BS': 'Bas-Sassandra', 'CI-CM': 'Comoé', 'CI-DN': 'Denguélé', 'CI-GD': 'Gôh-Djiboua',
  'CI-LC': 'Lacs', 'CI-LG': 'Lagunes', 'CI-MG': 'Montagnes', 'CI-SM': 'Sassandra-Marahoué', 'CI-SV': 'Savanes', 'CI-VB': 'Vallée du Bandama',
  'CI-WR': 'Woroba', 'CI-ZZ': 'Zanzan',
}

// Morocco: its prefectures and provinces north of Western Sahara (2015), in
// their ten regions, each region a tap away from its provinces.
const MOROCCO = cod('7fb8f891-35f2-4bd5-8c75-5e7797ff1731/resource/d3701ff0-654f-445d-a127-52b7e4203a51/download/mar_admin_boundaries.gdb.zip', 'mar_admin2', 'Haut-Commissariat au Plan', {
  MA010001: ['MA-HOC', 'Al Hoceïma', 'MA-01'], MA010002: ['MA-CHE', 'Chefchaouen', 'MA-01'], MA010003: ['MA-FAH', 'Fahs-Anjra', 'MA-01'],
  MA010004: ['MA-LAR', 'Larache', 'MA-01'], MA010005: ['MA-MDF', "M'diq-Fnideq", 'MA-01'], MA010006: ['MA-TNG', 'Tanger-Assilah', 'MA-01'],
  MA010007: ['MA-OUZ', 'Ouezzane', 'MA-01'], MA010008: ['MA-TET', 'Tétouan', 'MA-01'],
  MA007001: ['MA-OUJ', 'Oujda-Angad', 'MA-02'], MA007002: ['MA-BER', 'Berkane', 'MA-02'], MA007003: ['MA-DRI', 'Driouch', 'MA-02'],
  MA007004: ['MA-FIG', 'Figuig', 'MA-02'], MA007005: ['MA-GUF', 'Guercif', 'MA-02'], MA007006: ['MA-JRA', 'Jerada', 'MA-02'],
  MA007007: ['MA-NAD', 'Nador', 'MA-02'], MA007008: ['MA-TAI', 'Taourirt', 'MA-02'],
  MA004001: ['MA-FES', 'Fès', 'MA-03'], MA004002: ['MA-MEK', 'Meknès', 'MA-03'], MA004003: ['MA-HAJ', 'El Hajeb', 'MA-03'],
  MA004004: ['MA-IFR', 'Ifrane', 'MA-03'], MA004005: ['MA-BOM', 'Boulemane', 'MA-03'], MA004006: ['MA-MOU', 'Moulay Yacoub', 'MA-03'],
  MA004007: ['MA-SEF', 'Sefrou', 'MA-03'], MA004008: ['MA-TAO', 'Taounate', 'MA-03'], MA004009: ['MA-TAZ', 'Taza', 'MA-03'],
  MA008001: ['MA-SKH', 'Skhirate-Témara', 'MA-04'], MA008002: ['MA-RAB', 'Rabat', 'MA-04'], MA008003: ['MA-SAL', 'Salé', 'MA-04'],
  MA008004: ['MA-KEN', 'Kénitra', 'MA-04'], MA008005: ['MA-KHE', 'Khémisset', 'MA-04'], MA008006: ['MA-SIK', 'Sidi Kacem', 'MA-04'],
  MA008007: ['MA-SIL', 'Sidi Slimane', 'MA-04'],
  MA001001: ['MA-AZI', 'Azilal', 'MA-05'], MA001002: ['MA-BEM', 'Béni Mellal', 'MA-05'], MA001003: ['MA-FQH', 'Fquih Ben Salah', 'MA-05'],
  MA001004: ['MA-KHN', 'Khénifra', 'MA-05'], MA001005: ['MA-KHO', 'Khouribga', 'MA-05'],
  MA002001: ['MA-BRR', 'Berrechid', 'MA-06'], MA002002: ['MA-JDI', 'El Jadida', 'MA-06'], MA002003: ['MA-MED', 'Médiouna', 'MA-06'],
  MA002004: ['MA-NOU', 'Nouaceur', 'MA-06'], MA002005: ['MA-CAS', 'Casablanca', 'MA-06'], MA002006: ['MA-MOH', 'Mohammédia', 'MA-06'],
  MA002007: ['MA-BES', 'Benslimane', 'MA-06'], MA002008: ['MA-SIB', 'Sidi Bennour', 'MA-06'], MA002009: ['MA-SET', 'Settat', 'MA-06'],
  MA006001: ['MA-HAO', 'Al Haouz', 'MA-07'], MA006002: ['MA-CHI', 'Chichaoua', 'MA-07'], MA006003: ['MA-ESI', 'Essaouira', 'MA-07'],
  MA006004: ['MA-MAR', 'Marrakech', 'MA-07'], MA006005: ['MA-KES', 'El Kelaâ des Sraghna', 'MA-07'], MA006006: ['MA-SAF', 'Safi', 'MA-07'],
  MA006007: ['MA-YUS', 'Youssoufia', 'MA-07'], MA006008: ['MA-REH', 'Rehamna', 'MA-07'],
  MA003001: ['MA-OUA', 'Ouarzazate', 'MA-08'], MA003002: ['MA-ERR', 'Errachidia', 'MA-08'], MA003003: ['MA-MID', 'Midelt', 'MA-08'],
  MA003004: ['MA-TIN', 'Tinghir', 'MA-08'], MA003005: ['MA-ZAG', 'Zagora', 'MA-08'],
  MA009001: ['MA-AGD', 'Agadir-Ida-Ou-Tanane', 'MA-09'], MA009002: ['MA-CHT', 'Chtouka-Aït Baha', 'MA-09'], MA009003: ['MA-INE', 'Inezgane-Aït Melloul', 'MA-09'],
  MA009004: ['MA-TAR', 'Taroudant', 'MA-09'], MA009005: ['MA-TAT', 'Tata', 'MA-09'], MA009006: ['MA-TIZ', 'Tiznit', 'MA-09'],
  MA005001: ['MA-ASZ', 'Assa-Zag', 'MA-10'], MA005002: ['MA-GUE', 'Guelmim', 'MA-10'], MA005003: ['MA-TNT', 'Tan-Tan', 'MA-10'],
  MA005004: ['MA-SIF', 'Sidi Ifni', 'MA-10'],
}, 2)
const MA_REGIONS = {
  'MA-01': 'Tanger-Tétouan-Al Hoceïma', 'MA-02': 'Oriental', 'MA-03': 'Fès-Meknès', 'MA-04': 'Rabat-Salé-Kénitra', 'MA-05': 'Béni Mellal-Khénifra',
  'MA-06': 'Casablanca-Settat', 'MA-07': 'Marrakech-Safi', 'MA-08': 'Drâa-Tafilalet', 'MA-09': 'Souss-Massa', 'MA-10': 'Guelmim-Oued Noun',
}

// Somalia's 18 regions, Somaliland's five among them.
const SOMALIA = cod('ec140a63-5330-4376-a3df-c7ebf73cfc3c/resource/d726d8b3-dc04-4246-8544-ddad6a843c51/download/som_admin_boundaries.gdb.zip', 'som_admin1', 'OCHA Somalia', {
  SO11: ['SO-AW', 'Awdal'], SO12: ['SO-WO', 'Woqooyi Galbeed'], SO13: ['SO-TO', 'Togdheer'], SO14: ['SO-SO', 'Sool'], SO15: ['SO-SA', 'Sanaag'],
  SO16: ['SO-BR', 'Bari'], SO17: ['SO-NU', 'Nugaal'], SO18: ['SO-MU', 'Mudug'], SO19: ['SO-GA', 'Galgaduud'], SO20: ['SO-HI', 'Hiiraan'],
  SO21: ['SO-SD', 'Middle Shabelle'], SO22: ['SO-BN', 'Banaadir'], SO23: ['SO-SH', 'Lower Shabelle'], SO24: ['SO-BY', 'Bay'], SO25: ['SO-BK', 'Bakool'],
  SO26: ['SO-GE', 'Gedo'], SO27: ['SO-JD', 'Middle Juba'], SO28: ['SO-JH', 'Lower Juba'],
})

// Tanzania's 31 regions (Songwe since 2016), Zanzibar's five among them.
const TANZANIA = cod('451bdd28-d06d-46ea-91c0-2e081f884395/resource/55e9e1d3-6585-4e38-ae35-726875c1e8ed/download/tza_admbnda_adm1_20181019.zip', 'tza_admbnda_adm1_20181019', 'National Bureau of Statistics', {
  TZ02: ['TZ-01', 'Arusha'], TZ07: ['TZ-02', 'Dar es Salaam'], TZ01: ['TZ-03', 'Dodoma'], TZ11: ['TZ-04', 'Iringa'], TZ18: ['TZ-05', 'Kagera'],
  TZ54: ['TZ-06', 'Kaskazini Pemba'], TZ51: ['TZ-07', 'Kaskazini Unguja'], TZ16: ['TZ-08', 'Kigoma'], TZ03: ['TZ-09', 'Kilimanjaro'],
  TZ55: ['TZ-10', 'Kusini Pemba'], TZ52: ['TZ-11', 'Kusini Unguja'], TZ08: ['TZ-12', 'Lindi'], TZ20: ['TZ-13', 'Mara'], TZ12: ['TZ-14', 'Mbeya'],
  TZ53: ['TZ-15', 'Mjini Magharibi'], TZ05: ['TZ-16', 'Morogoro'], TZ09: ['TZ-17', 'Mtwara'], TZ19: ['TZ-18', 'Mwanza'], TZ06: ['TZ-19', 'Pwani'],
  TZ15: ['TZ-20', 'Rukwa'], TZ10: ['TZ-21', 'Ruvuma'], TZ17: ['TZ-22', 'Shinyanga'], TZ13: ['TZ-23', 'Singida'], TZ14: ['TZ-24', 'Tabora'],
  TZ04: ['TZ-25', 'Tanga'], TZ21: ['TZ-26', 'Manyara'], TZ25: ['TZ-27', 'Geita'], TZ23: ['TZ-28', 'Katavi'], TZ22: ['TZ-29', 'Njombe'],
  TZ24: ['TZ-30', 'Simiyu'], TZ26: ['TZ-31', 'Songwe'],
})

// Sudan's 18 states (West Kordofan again since 2013) and the Abyei Area.
const SUDAN = cod('a66a4b6c-92de-4507-9546-aa1900474180/resource/7651165b-65dd-46d3-827b-297902bb335a/download/sdn_admin_boundaries.gdb.zip', 'sdn_admin1', 'Sudan IMWG', {
  SD01: ['SD-KH', 'Khartoum'], SD02: ['SD-DN', 'North Darfur'], SD03: ['SD-DS', 'South Darfur'], SD04: ['SD-DW', 'West Darfur'], SD05: ['SD-DE', 'East Darfur'],
  SD06: ['SD-DC', 'Central Darfur'], SD07: ['SD-KS', 'South Kordofan'], SD08: ['SD-NB', 'Blue Nile'], SD09: ['SD-NW', 'White Nile'], SD10: ['SD-RS', 'Red Sea'],
  SD11: ['SD-KA', 'Kassala'], SD12: ['SD-GD', 'Gedaref'], SD13: ['SD-KN', 'North Kordofan'], SD14: ['SD-SI', 'Sennar'], SD15: ['SD-GZ', 'Al Jazirah'],
  SD16: ['SD-NR', 'River Nile'], SD17: ['SD-NO', 'Northern'], SD18: ['SD-GK', 'West Kordofan'], SD19: ['SD19', 'Abyei'],
})

// Chad's 23 provinces (2018).
const CHAD = cod('f01c8222-b67d-41ff-954a-731aafd4466b/resource/0e50e9d0-f748-4f04-8704-3967c6a32f95/download/tcd_admin_boundaries.gdb.zip', 'tcd_admin1', 'INSEED', {
  TCD01: ['TD-BA', 'Batha'], TCD02: ['TD-BO', 'Borkou'], TCD03: ['TD-CB', 'Chari-Baguirmi'], TCD04: ['TD-GR', 'Guéra'], TCD05: ['TD-HL', 'Hadjer-Lamis'],
  TCD06: ['TD-KA', 'Kanem'], TCD07: ['TD-LC', 'Lac'], TCD08: ['TD-LO', 'Logone Occidental'], TCD09: ['TD-LR', 'Logone Oriental'], TCD10: ['TD-MA', 'Mandoul'],
  TCD11: ['TD-ME', 'Mayo-Kebbi Est'], TCD12: ['TD-MO', 'Mayo-Kebbi Ouest'], TCD13: ['TD-MC', 'Moyen-Chari'], TCD14: ['TD-OD', 'Ouaddaï'], TCD15: ['TD-SA', 'Salamat'],
  TCD16: ['TD-TA', 'Tandjilé'], TCD17: ['TD-WF', 'Wadi Fira'], TCD18: ['TD-ND', "N'Djaména"], TCD19: ['TD-BG', 'Barh El Gazel'], TCD20: ['TD-EE', 'Ennedi-Est'],
  TCD21: ['TD-SI', 'Sila'], TCD22: ['TD-TI', 'Tibesti'], TCD23: ['TD-EO', 'Ennedi-Ouest'],
})

// Mali's 19 regions and Bamako (2023).
const MALI = cod('d2ec62bb-5a93-436d-8297-88b3ee9b6818/resource/78f15074-f58c-45c5-b074-57addf0b457e/download/mli_admin_boundaries.gdb.zip', 'mli_admin1', 'Institut Géographique du Mali', {
  ML01: ['ML-1', 'Kayes'], ML02: ['ML-2', 'Koulikoro'], ML03: ['ML-3', 'Sikasso'], ML04: ['ML-4', 'Ségou'], ML05: ['ML-5', 'Mopti'],
  ML06: ['ML-6', 'Tombouctou'], ML07: ['ML-7', 'Gao'], ML08: ['ML-8', 'Kidal'], ML09: ['ML-10', 'Taoudénit'], ML10: ['ML-9', 'Ménaka'],
  ML11: ['ML-11', 'Nioro du Sahel'], ML12: ['ML-12', 'Kita'], ML13: ['ML-13', 'Dioïla'], ML14: ['ML-14', 'Nara'], ML15: ['ML-15', 'Bougouni'],
  ML16: ['ML-16', 'Koutiala'], ML17: ['ML-17', 'San'], ML18: ['ML-18', 'Douentza'], ML19: ['ML-19', 'Bandiagara'], ML20: ['ML-BKO', 'Bamako'],
})

// Mauritania's 15 regions (Nouakchott in three since 2014).
const MAURITANIA = cod('8d49f50d-92a8-46d9-9462-f821a8058f6d/resource/d42dcb59-ae2d-4cf3-adc4-94fbb88c7a2e/download/mrt_admin_boundaries.gdb.zip', 'mrt_admin1', 'ANSADE', {
  MR01: ['MR-01', 'Hodh Ech Chargui'], MR02: ['MR-02', 'Hodh El Gharbi'], MR03: ['MR-03', 'Assaba'], MR04: ['MR-04', 'Gorgol'], MR05: ['MR-05', 'Brakna'],
  MR06: ['MR-06', 'Trarza'], MR07: ['MR-07', 'Adrar'], MR08: ['MR-08', 'Dakhlet Nouadhibou'], MR09: ['MR-09', 'Tagant'], MR10: ['MR-10', 'Guidimakha'],
  MR11: ['MR-11', 'Tiris Zemmour'], MR12: ['MR-12', 'Inchiri'], MR13: ['MR-13', 'Nouakchott-Ouest'], MR14: ['MR-14', 'Nouakchott-Nord'], MR15: ['MR-15', 'Nouakchott-Sud'],
})

// The Central African Republic's 20 prefectures (2020).
const CAR = cod('78d80f16-b9ff-49cd-8195-d96efcf3b669/resource/c50c3842-b5f6-415d-bf94-33ee358b3a19/download/caf_admin_boundaries.gdb.zip', 'caf_admin1', 'ICASEES', {
  CF11: ['CF-MP', "Ombella-M'Poko"], CF12: ['CF-LB', 'Lobaye'], CF21: ['CF-HS', 'Mambéré-Kadéï'], CF22: ['CF-NM', 'Nana-Mambéré'], CF23: ['CF-SE', 'Sangha-Mbaéré'],
  CF24: ['CF24', 'Mambéré'], CF31: ['CF-OP', 'Ouham-Pendé'], CF32: ['CF-AC', 'Ouham'], CF33: ['CF33', 'Ouham-Fafa'], CF34: ['CF34', 'Lim-Pendé'],
  CF41: ['CF-KG', 'Kémo'], CF42: ['CF-KB', 'Nana-Grébizi'], CF43: ['CF-UK', 'Ouaka'], CF51: ['CF-BB', 'Bamingui-Bangoran'], CF52: ['CF-HK', 'Haute-Kotto'],
  CF53: ['CF-VK', 'Vakaga'], CF61: ['CF-BK', 'Basse-Kotto'], CF62: ['CF-MB', 'Mbomou'], CF63: ['CF-HM', 'Haut-Mbomou'], CF71: ['CF-BGF', 'Bangui'],
})

// Sierra Leone's five provinces (North West since 2017).
const SIERRA_LEONE = cod('a4816317-a913-4619-b1e9-d89e21c056b4/resource/94da9260-04b2-4944-b67d-7cf3503dab9d/download/sle_admin_boundaries.gdb.zip', 'sle_admin1', 'Statistics Sierra Leone', {
  SL01: ['SL-E', 'Eastern'], SL02: ['SL-N', 'Northern'], SL03: ['SL-S', 'Southern'], SL04: ['SL-W', 'Western Area'], SL05: ['SL-NW', 'North West'],
})

// Burundi's five provinces (2025).
const BURUNDI = cod('63148f32-4505-433d-b8ea-1fd8088b4bdf/resource/71480559-a237-454c-917f-de2adb7620f6/download/bdi_admin_boundaries.gdb.zip', 'bdi_admin1', 'Bureau de Centralisation de Géomatique', {
  BI1: ['BI1', 'Buhumuza'], BI2: ['BI2', 'Bujumbura'], BI3: ['BI3', 'Burunga'], BI4: ['BI4', 'Butanyerera'], BI5: ['BI5', 'Gitega'],
})

// Burkina Faso's 17 regions (2025).
const BURKINA_FASO = cod('2940ed80-4b69-4b98-abaf-af79088852c5/resource/042cb48b-0c3c-41cb-b296-fe50ae718510/download/bfa_admin_boundaries.gdb.zip', 'bfa_admin1', 'Institut Géographique du Burkina', {
  BF62: ['BF-01', 'Bankui'], BF47: ['BF-02', 'Tannounyan'], BF13: ['BF-03', 'Kadiogo'], BF48: ['BF-04', 'Nakambé'], BF49: ['BF-05', 'Kuilsé'],
  BF50: ['BF-06', 'Nando'], BF51: ['BF-07', 'Nazinon'], BF63: ['BF-08', 'Goulmou'], BF53: ['BF-09', 'Guiriko'], BF54: ['BF-10', 'Yaadga'],
  BF55: ['BF-11', 'Oubri'], BF64: ['BF-12', 'Liptako'], BF57: ['BF-13', 'Djôrô'], BF58: ['BF58', 'Sirba'], BF59: ['BF59', 'Soum'],
  BF60: ['BF60', 'Tapoa'], BF61: ['BF61', 'Sourou'],
})

// Namibia's 14 regions (Kavango in two since 2013).
const NAMIBIA = cod('50fda5c8-bc93-48e7-b542-f123b2038350/resource/f944335e-5d6a-4f31-82a0-924a396b831d/download/nam_admin_boundaries.gdb.zip', 'nam_admin1', 'Namibia Statistics Agency', {
  NA01: ['NA-CA', 'Zambezi'], NA02: ['NA-ER', 'Erongo'], NA03: ['NA-HA', 'Hardap'], NA04: ['NA-KA', 'ǁKaras'], NA05: ['NA-KE', 'Kavango East'],
  NA06: ['NA-KH', 'Khomas'], NA07: ['NA-KU', 'Kunene'], NA08: ['NA-OW', 'Ohangwena'], NA09: ['NA-OH', 'Omaheke'], NA10: ['NA-OS', 'Omusati'],
  NA11: ['NA-ON', 'Oshana'], NA12: ['NA-OT', 'Oshikoto'], NA13: ['NA-OD', 'Otjozondjupa'], NA14: ['NA-KW', 'Kavango West'],
})

// Madagascar's 24 regions (Vatovavy and Fitovinany since 2021, Ambatosoa
// since 2023). ISO 3166-2 still lists its old provinces: the p-codes.
const MADAGASCAR = cod('26fa506b-0727-4d9d-a590-d2abee21ee22/resource/a6289142-ca4b-494a-9a84-b5ec702df621/download/mdg_admin_boundaries.gdb.zip', 'mdg_admin1', 'BNGRC', {
  MG11: ['MG11', 'Analamanga'], MG12: ['MG12', 'Vakinankaratra'], MG13: ['MG13', 'Itasy'], MG14: ['MG14', 'Bongolava'], MG21: ['MG21', 'Haute Matsiatra'],
  MG22: ['MG22', "Amoron'i Mania"], MG24: ['MG24', 'Ihorombe'], MG25: ['MG25', 'Atsimo-Atsinanana'], MG26: ['MG26', 'Vatovavy'], MG27: ['MG27', 'Fitovinany'],
  MG31: ['MG31', 'Atsinanana'], MG32: ['MG32', 'Analanjirofo'], MG33: ['MG33', 'Alaotra-Mangoro'], MG34: ['MG34', 'Ambatosoa'], MG41: ['MG41', 'Boeny'],
  MG42: ['MG42', 'Sofia'], MG43: ['MG43', 'Betsiboka'], MG44: ['MG44', 'Melaky'], MG51: ['MG51', 'Atsimo-Andrefana'], MG52: ['MG52', 'Androy'],
  MG53: ['MG53', 'Anosy'], MG54: ['MG54', 'Menabe'], MG71: ['MG71', 'Diana'], MG72: ['MG72', 'Sava'],
})

// Guinea's seven regions and Conakry.
const GUINEA = cod('f814a950-4d4e-4f46-a880-4da5522f14c4/resource/cf6a7a35-205a-43a0-9d74-98154152c3bb/download/gin_admin_boundaries.gdb.zip', 'gin_admin1', 'World Food Programme', {
  GN001: ['GN-B', 'Boké'], GN002: ['GN-C', 'Conakry'], GN003: ['GN-F', 'Faranah'], GN004: ['GN-K', 'Kankan'], GN005: ['GN-D', 'Kindia'],
  GN006: ['GN-L', 'Labé'], GN007: ['GN-M', 'Mamou'], GN008: ['GN-N', 'Nzérékoré'],
})

// The Gambia's eight local government areas.
const GAMBIA = cod('9f2ce756-2e50-4042-a952-32160977d223/resource/861d3c08-6655-49c1-ad6b-2cb1b1907609/download/gmb_admin_boundaries.gdb.zip', 'gmb_admin1', 'National Disaster Management Agency', {
  GM01: ['GM-B', 'Banjul'], GM02: ['GM-U', 'Basse'], GM03: ['GM-W', 'Brikama'], GM04: ['GM04', 'Janjanbureh'], GM05: ['GM05', 'Kanifing'],
  GM06: ['GM-N', 'Kerewan'], GM07: ['GM07', 'Kuntaur'], GM08: ['GM-L', 'Mansakonko'],
})

// Tunisia's 24 governorates (OCHA's second level: its first is the regions of 2023).
const TUNISIA = cod('e47eda48-8f83-4858-b739-dbffb8a50c47/resource/7e820012-edaa-4e40-b9b7-2381f6d27b4d/download/tun_admin_boundaries.gdb.zip', 'tun_admin2', 'Institut National de la Statistique', {
  TN11: ['TN-11', 'Tunis'], TN12: ['TN-12', 'Ariana'], TN13: ['TN-13', 'Ben Arous'], TN14: ['TN-14', 'Manouba'], TN15: ['TN-21', 'Nabeul'],
  TN16: ['TN-22', 'Zaghouan'], TN17: ['TN-23', 'Bizerte'], TN21: ['TN-31', 'Béja'], TN22: ['TN-32', 'Jendouba'], TN23: ['TN-33', 'Le Kef'],
  TN24: ['TN-34', 'Siliana'], TN31: ['TN-51', 'Sousse'], TN32: ['TN-52', 'Monastir'], TN33: ['TN-53', 'Mahdia'], TN34: ['TN-61', 'Sfax'],
  TN41: ['TN-41', 'Kairouan'], TN42: ['TN-42', 'Kasserine'], TN43: ['TN-43', 'Sidi Bouzid'], TN51: ['TN-81', 'Gabès'], TN52: ['TN-82', 'Médenine'],
  TN53: ['TN-83', 'Tataouine'], TN61: ['TN-71', 'Gafsa'], TN62: ['TN-72', 'Tozeur'], TN63: ['TN-73', 'Kébili'],
}, 2)

// Uganda's districts (the 135 of 2020 and Kampala; OCHA's second level: its first is the four regions).
const UGANDA = cod('6d6d1495-196b-49d0-86b9-dc9022cde8e7/resource/ca93a625-4749-4bb0-a6c4-7eec58c2ca84/download/uga_admin_boundaries.gdb.zip', 'uga_admin2', 'Uganda Bureau of Statistics', {
  UG1001: ['UG-117', 'Buikwe'], UG1002: ['UG-118', 'Bukomansimbi'], UG1003: ['UG-119', 'Butambala'], UG1004: ['UG-120', 'Buvuma'], UG1005: ['UG-121', 'Gomba'],
  UG1006: ['UG-101', 'Kalangala'], UG1007: ['UG-122', 'Kalungu'], UG1008: ['UG-102', 'Kampala'], UG1009: ['UG1009', 'Kassanda'], UG1010: ['UG-112', 'Kayunga'],
  UG1011: ['UG-103', 'Kiboga'], UG1012: ['UG-123', 'Kyankwanzi'], UG1013: ['UG-125', 'Kyotera'], UG1014: ['UG-104', 'Luweero'], UG1015: ['UG-124', 'Lwengo'],
  UG1016: ['UG-114', 'Lyantonde'], UG1017: ['UG-105', 'Masaka'], UG1018: ['UG-115', 'Mityana'], UG1019: ['UG-106', 'Mpigi'], UG1020: ['UG-107', 'Mubende'],
  UG1021: ['UG-108', 'Mukono'], UG1022: ['UG-116', 'Nakaseke'], UG1023: ['UG-109', 'Nakasongola'], UG1024: ['UG-110', 'Rakai'], UG1025: ['UG-111', 'Ssembabule'],
  UG1026: ['UG-113', 'Wakiso'],
  UG2027: ['UG-216', 'Amuria'], UG2028: ['UG-217', 'Budaka'], UG2029: ['UG-218', 'Bududa'], UG2030: ['UG-201', 'Bugiri'], UG2031: ['UG2031', 'Bugweri'],
  UG2032: ['UG-219', 'Bukedea'], UG2033: ['UG-220', 'Bukwo'], UG2034: ['UG-225', 'Bulambuli'], UG2035: ['UG-202', 'Busia'], UG2036: ['UG-221', 'Butaleja'],
  UG2037: ['UG-233', 'Butebo'], UG2038: ['UG-226', 'Buyende'], UG2039: ['UG-203', 'Iganga'], UG2040: ['UG-204', 'Jinja'], UG2041: ['UG-213', 'Kaberamaido'],
  UG2042: ['UG-237', 'Kalaki'], UG2043: ['UG-222', 'Kaliro'], UG2044: ['UG-205', 'Kamuli'], UG2045: ['UG-206', 'Kapchorwa'], UG2046: ['UG2046', 'Kapelebyong'],
  UG2047: ['UG-207', 'Katakwi'], UG2048: ['UG-227', 'Kibuku'], UG2049: ['UG-208', 'Kumi'], UG2050: ['UG-228', 'Kween'], UG2051: ['UG-229', 'Luuka'],
  UG2052: ['UG-223', 'Manafwa'], UG2053: ['UG-214', 'Mayuge'], UG2054: ['UG-209', 'Mbale'], UG2055: ['UG-230', 'Namayingo'], UG2056: ['UG-234', 'Namisindwa'],
  UG2057: ['UG-224', 'Namutumba'], UG2058: ['UG-231', 'Ngora'], UG2059: ['UG-210', 'Pallisa'], UG2060: ['UG-232', 'Serere'], UG2061: ['UG-215', 'Sironko'],
  UG2062: ['UG-211', 'Soroti'], UG2063: ['UG-212', 'Tororo'],
  UG3064: ['UG-314', 'Abim'], UG3065: ['UG-301', 'Adjumani'], UG3066: ['UG-322', 'Agago'], UG3067: ['UG-323', 'Alebtong'], UG3068: ['UG-315', 'Amolatar'],
  UG3069: ['UG-324', 'Amudat'], UG3070: ['UG-316', 'Amuru'], UG3071: ['UG-302', 'Apac'], UG3072: ['UG-303', 'Arua'], UG3073: ['UG-317', 'Dokolo'],
  UG3074: ['UG-304', 'Gulu'], UG3075: ['UG-318', 'Kaabong'], UG3076: ['UG-335', 'Karenga'], UG3077: ['UG-305', 'Kitgum'], UG3078: ['UG-319', 'Koboko'],
  UG3079: ['UG-325', 'Kole'], UG3080: ['UG-306', 'Kotido'], UG3081: ['UG3081', 'Kwania'], UG3082: ['UG-326', 'Lamwo'], UG3083: ['UG-307', 'Lira'],
  UG3084: ['UG-336', 'Madi-Okollo'], UG3085: ['UG-320', 'Maracha'], UG3086: ['UG-308', 'Moroto'], UG3087: ['UG-309', 'Moyo'], UG3088: ['UG3088', 'Nabilatuk'],
  UG3089: ['UG-311', 'Nakapiripirit'], UG3090: ['UG-327', 'Napak'], UG3091: ['UG-310', 'Nebbi'], UG3092: ['UG-328', 'Nwoya'], UG3093: ['UG-337', 'Obongi'],
  UG3094: ['UG-331', 'Omoro'], UG3095: ['UG-329', 'Otuke'], UG3096: ['UG-321', 'Oyam'], UG3097: ['UG-312', 'Pader'], UG3098: ['UG-332', 'Pakwach'],
  UG3099: ['UG-313', 'Yumbe'], UG3100: ['UG-330', 'Zombo'],
  UG4101: ['UG-420', 'Buhweju'], UG4102: ['UG-416', 'Buliisa'], UG4103: ['UG-401', 'Bundibugyo'], UG4104: ['UG-430', 'Bunyangabu'], UG4105: ['UG-402', 'Bushenyi'],
  UG4106: ['UG-403', 'Hoima'], UG4107: ['UG-417', 'Ibanda'], UG4108: ['UG-418', 'Isingiro'], UG4109: ['UG-404', 'Kabale'], UG4110: ['UG-405', 'Kabarole'],
  UG4111: ['UG-427', 'Kagadi'], UG4112: ['UG-428', 'Kakumiro'], UG4113: ['UG-413', 'Kamwenge'], UG4114: ['UG-414', 'Kanungu'], UG4115: ['UG-406', 'Kasese'],
  UG4116: ['UG-433', 'Kazo'], UG4117: ['UG-407', 'Kibaale'], UG4118: ['UG4118', 'Kikuube'], UG4119: ['UG-419', 'Kiruhura'], UG4120: ['UG-421', 'Kiryandongo'],
  UG4121: ['UG-408', 'Kisoro'], UG4122: ['UG-434', 'Kitagwenda'], UG4123: ['UG-422', 'Kyegegwa'], UG4124: ['UG-415', 'Kyenjojo'], UG4125: ['UG-409', 'Masindi'],
  UG4126: ['UG-410', 'Mbarara'], UG4127: ['UG-423', 'Mitooma'], UG4128: ['UG-424', 'Ntoroko'], UG4129: ['UG-411', 'Ntungamo'], UG4130: ['UG-429', 'Rubanda'],
  UG4131: ['UG-425', 'Rubirizi'], UG4132: ['UG-431', 'Rukiga'], UG4133: ['UG-412', 'Rukungiri'], UG4134: ['UG-435', 'Rwampara'], UG4135: ['UG-426', 'Sheema'],
}, 2)

/** @type {AfricaUnit[]} */
export const AFRICA = [
  // Northern Africa
  // Natural Earth's 48 provinces: Algeria's 58 (2019) and 69 (2025) are in no open boundary file yet.
  { id: 'dz', name: 'Algeria', gu: ['DZA'], flag: 'Flag of Algeria.svg' },
  { id: 'eg', name: 'Egypt', gu: ['EGY'], flag: 'Flag of Egypt.svg' },
  { id: 'ly', name: 'Libya', gu: ['LBY'], flag: 'Flag of Libya.svg' },
  { id: 'tn', name: 'Tunisia', gu: ['TUN'], flag: 'Flag of Tunisia.svg', cod: TUNISIA },
  { id: 'ma', name: 'Morocco', gu: ['MAR'], flag: 'Flag of Morocco.svg', cod: MOROCCO, regions: { of: r => r.region, names: MA_REGIONS } },
  // Disputed, most of it held by Morocco (src/data/borders.ts): plain land, no
  // flag. Natural Earth draws the part Morocco holds in Morocco (`take`: its
  // land south of the border, the parallel 27°40'N, west of 8°40'W, is Western Sahara's).
  { id: 'eh', name: 'Western Sahara', gu: ['SAH'], flag: 'Flag of the Sahrawi Arab Democratic Republic.svg', adm1: () => false, take: { from: 'ma', box: [-20, 20, -8.6, 27 + 40 / 60] } },
  { id: 'sd', name: 'Sudan', gu: ['SDN'], flag: 'Flag of Sudan.svg', cod: SUDAN },
  // Claimed by neither Egypt nor Sudan: plain land, no flag. No ISO code: "xb".
  { id: 'xb', name: 'Bir Tawil', gu: ['BRT'], flag: null, adm1: () => false },
  // Western Africa
  { id: 'mr', name: 'Mauritania', gu: ['MRT'], flag: 'Flag of Mauritania.svg', cod: MAURITANIA },
  { id: 'ml', name: 'Mali', gu: ['MLI'], flag: 'Flag of Mali.svg', cod: MALI },
  { id: 'ne', name: 'Niger', gu: ['NER'], flag: 'Flag of Niger.svg' },
  { id: 'sn', name: 'Senegal', gu: ['SEN'], flag: 'Flag of Senegal.svg' },
  { id: 'gm', name: 'Gambia', gu: ['GMB'], flag: 'Flag of The Gambia.svg', cod: GAMBIA },
  { id: 'cv', name: 'Cape Verde', gu: ['CPV'], flag: 'Flag of Cape Verde.svg' },
  { id: 'gw', name: 'Guinea-Bissau', gu: ['GNB'], flag: 'Flag of Guinea-Bissau.svg' },
  { id: 'gn', name: 'Guinea', gu: ['GIN'], flag: 'Flag of Guinea.svg', cod: GUINEA },
  { id: 'sl', name: 'Sierra Leone', gu: ['SLE'], flag: 'Flag of Sierra Leone.svg', cod: SIERRA_LEONE },
  { id: 'lr', name: 'Liberia', gu: ['LBR'], flag: 'Flag of Liberia.svg' },
  { id: 'ci', name: "Côte d'Ivoire", gu: ['CIV'], flag: "Flag of Côte d'Ivoire.svg", cod: COTE_DIVOIRE, regions: { of: r => r.region, names: CI_DISTRICTS } },
  { id: 'bf', name: 'Burkina Faso', gu: ['BFA'], flag: 'Flag of Burkina Faso.svg', cod: BURKINA_FASO },
  { id: 'gh', name: 'Ghana', gu: ['GHA'], flag: 'Flag of Ghana.svg', cod: GHANA },
  { id: 'tg', name: 'Togo', gu: ['TGO'], flag: 'Flag of Togo.svg' },
  { id: 'bj', name: 'Benin', gu: ['BEN'], flag: 'Flag of Benin.svg' },
  { id: 'ng', name: 'Nigeria', gu: ['NGA'], flag: 'Flag of Nigeria.svg' },
  // (Natural Earth's item for it is Saint Helena the island's, which is one of its divisions: the territory's own.)
  { id: 'sh', name: 'Saint Helena, Ascension and Tristan da Cunha', gu: ['SHN'], flag: 'Flag of Saint Helena.svg', item: 'Q192184' },
  // Middle Africa
  { id: 'td', name: 'Chad', gu: ['TCD'], flag: 'Flag of Chad.svg', cod: CHAD },
  { id: 'cm', name: 'Cameroon', gu: ['CMR'], flag: 'Flag of Cameroon.svg' },
  { id: 'cf', name: 'Central African Republic', gu: ['CAF'], flag: 'Flag of the Central African Republic.svg', cod: CAR },
  { id: 'gq', name: 'Equatorial Guinea', gu: ['GNQ'], flag: 'Flag of Equatorial Guinea.svg' },
  { id: 'st', name: 'São Tomé and Príncipe', gu: ['STP'], flag: 'Flag of São Tomé and Príncipe.svg' },
  { id: 'ga', name: 'Gabon', gu: ['GAB'], flag: 'Flag of Gabon.svg' },
  { id: 'cg', name: 'Republic of the Congo', gu: ['COG'], flag: 'Flag of the Republic of the Congo.svg' },
  { id: 'cd', name: 'DR Congo', gu: ['COD'], flag: 'Flag of the Democratic Republic of the Congo.svg', cod: DR_CONGO },
  { id: 'ao', name: 'Angola', gu: ['AGO'], flag: 'Flag of Angola.svg' },
  // Eastern Africa
  { id: 'er', name: 'Eritrea', gu: ['ERI'], flag: 'Flag of Eritrea.svg' },
  { id: 'dj', name: 'Djibouti', gu: ['DJI'], flag: 'Flag of Djibouti.svg' },
  { id: 'et', name: 'Ethiopia', gu: ['ETH'], flag: 'Flag of Ethiopia.svg', cod: ETHIOPIA },
  // Somaliland and Puntland are Somalia's: its regions, as OCHA draws them.
  { id: 'so', name: 'Somalia', gu: ['SOX', 'SOP', 'SOL'], flag: 'Flag of Somalia.svg', cod: SOMALIA },
  { id: 'ss', name: 'South Sudan', gu: ['SDS'], flag: 'Flag of South Sudan.svg' },
  { id: 'ug', name: 'Uganda', gu: ['UGA'], flag: 'Flag of Uganda.svg', cod: UGANDA },
  { id: 'ke', name: 'Kenya', gu: ['KEN'], flag: 'Flag of Kenya.svg', cod: KENYA },
  { id: 'rw', name: 'Rwanda', gu: ['RWA'], flag: 'Flag of Rwanda.svg' },
  { id: 'bi', name: 'Burundi', gu: ['BDI'], flag: 'Flag of Burundi.svg', cod: BURUNDI },
  // Zanzibar is Tanzania's (its five regions among Tanzania's).
  { id: 'tz', name: 'Tanzania', gu: ['TZA', 'TZZ'], flag: 'Flag of Tanzania.svg', cod: TANZANIA },
  { id: 'zm', name: 'Zambia', gu: ['ZMB'], flag: 'Flag of Zambia.svg' },
  { id: 'mw', name: 'Malawi', gu: ['MWI'], flag: 'Flag of Malawi.svg' },
  { id: 'mz', name: 'Mozambique', gu: ['MOZ'], flag: 'Flag of Mozambique.svg' },
  { id: 'zw', name: 'Zimbabwe', gu: ['ZWE'], flag: 'Flag of Zimbabwe.svg' },
  { id: 'mg', name: 'Madagascar', gu: ['MDG'], flag: 'Flag of Madagascar.svg', cod: MADAGASCAR },
  { id: 'km', name: 'Comoros', gu: ['COM'], flag: 'Flag of the Comoros.svg' },
  // Mayotte and Réunion are part of France and fly only the French tricolour (src/data/territories.ts).
  { id: 'yt', name: 'Mayotte', gu: ['MYT'], flag: 'Flag of France.svg', note: 'France' },
  { id: 're', name: 'Réunion', gu: ['REU'], flag: 'Flag of France.svg', note: 'France' },
  { id: 'mu', name: 'Mauritius', gu: ['MUS'], flag: 'Flag of Mauritius.svg' },
  { id: 'sc', name: 'Seychelles', gu: ['SYC'], flag: 'Flag of Seychelles.svg' },
  // The Chagos Archipelago: the 2025 treaty handing it to Mauritius is not in force (src/data/territories.ts).
  { id: 'io', name: 'British Indian Ocean Territory', gu: ['IOT'], flag: 'Flag of the British Indian Ocean Territory 2025.svg' },
  // The Scattered Islands around Madagascar, and Kerguelen, Crozet, Amsterdam
  // and Saint-Paul far to the south; Adélie Land waits with Antarctica.
  { id: 'tf', name: 'French Southern and Antarctic Lands', gu: ['ATF'], flag: 'Flag of the French Southern and Antarctic Lands.svg' },
  // Southern Africa
  { id: 'na', name: 'Namibia', gu: ['NAM'], flag: 'Flag of Namibia.svg', cod: NAMIBIA },
  { id: 'bw', name: 'Botswana', gu: ['BWA'], flag: 'Flag of Botswana.svg' },
  { id: 'za', name: 'South Africa', gu: ['ZAF'], flag: 'Flag of South Africa.svg' },
  { id: 'ls', name: 'Lesotho', gu: ['LSO'], flag: 'Flag of Lesotho.svg' },
  { id: 'sz', name: 'Eswatini', gu: ['SWZ'], flag: 'Flag of Eswatini.svg' },
]

/** Natural Earth admin 1 rows whose ISO code is wrong, shared or missing, by
 *  their own code (`adm1_code`): the division's id. Natural Earth calls
 *  Malawi's Karonga "Chitipa", and gives Maputo city its province's code. */
export const AFRICA_ADM1_ID = {
  'MWI-1194': 'MW-KR', 'MWI-1873': 'MW-CT',
  'MOZ-1927': 'MZ-L', 'MOZ-5854': 'MZ-MPM',
  'LBR-1459': 'LR-GP', 'LBR-1458': 'LR-RG',
}

/** Natural Earth's names that are wrong, out of date or without their accents, by division id. */
export const AFRICA_RENAMED = {
  'MW-KR': 'Karonga',
  'MZ-MPM': 'Maputo City', 'MZ-Q': 'Zambézia',
  'LR-GP': 'Gbarpolu',
  'ATF-5919': 'Îles Éparses', 'ATF-5916': 'Kerguelen', 'ATF-5917': 'Crozet', 'ATF-5918': 'Saint-Paul and Amsterdam',
}

/** Divisions whose Natural Earth Wikidata item is another place's: the right one ('' for none). */
export const AFRICA_WIKIDATA_ITEM = {
  'MW-KR': '', // Natural Earth gives Karonga Chitipa's item
}

/** Division ids whose code in the app's own lists (src/data/challenges.ts)
 *  differs: the key of its English name (its translations) and of its flag there. */
export const AFRICA_APP_CODE = {
  // The app's own codes that are another division's ISO code; and Natural
  // Earth's Cuando Cubango, split in 2024, which isn't the app's Cubango.
  'GH-AH': 'gh-as', 'SN-KD': 'sn-kz', 'TD-TI': 'td-ts', 'ML-9': 'ml-10', 'ML-10': 'ml-9', 'AO-CCU': '',
  'EG-KN': 'eg-qna', 'LY-KF': 'ly-ku', 'LY-TN': 'ly-tb', 'SD-DN': 'sd-nd', 'SD-DS': 'sd-sd', 'SD-DW': 'sd-wd',
  'SD-DE': 'sd-ed', 'SD-DC': 'sd-cd', 'SD-KN': 'sd-no2', 'MR-13': 'mr-nkw', 'MR-14': 'mr-nkn', 'MR-15': 'mr-nks',
  'ML-11': 'ml-nio', 'ML-12': 'ml-kit', 'ML-13': 'ml-dio', 'ML-14': 'ml-nar', 'ML-15': 'ml-bgn', 'ML-16': 'ml-kou',
  'ML-17': 'ml-san', 'ML-18': 'ml-dtz', 'ML-19': 'ml-bdg', 'SN-KE': 'sn-kd', 'GM-B': 'gm-bj', 'GM-U': 'gm-bs',
  'GM-W': 'gm-br', 'GM04': 'gm-jw', 'GM05': 'gm-kf', 'GM-N': 'gm-kr', 'GM07': 'gm-ku', 'GM-L': 'gm-ml',
  'BF-01': 'bf-bnk', 'BF-02': 'bf-tan', 'BF-03': 'bf-kad', 'BF-04': 'bf-nak', 'BF-05': 'bf-kls', 'BF-06': 'bf-nan',
  'BF-07': 'bf-naz', 'BF-08': 'bf-glm', 'BF-09': 'bf-grk', 'BF-10': 'bf-yaa', 'BF-11': 'bf-oub', 'BF-12': 'bf-lip',
  'BF-13': 'bf-djo', 'BF58': 'bf-sir', 'BF59': 'bf-som', 'BF60': 'bf-tap', 'BF61': 'bf-sor', 'GH-AF': 'gh-ah',
  'GH-BO': 'gh-br', 'TD-TA': 'td-ti', 'CF24': 'cf-ma', 'CF33': 'cf-of', 'CF34': 'cf-lp', 'ST-P': 'st-pa',
  'GA-9': 'ga-wn', 'GA-6': 'ga-oi', 'GA-2': 'ga-ho', 'GA-7': 'ga-ol', 'GA-4': 'ga-ng', 'GA-5': 'ga-ny',
  'GA-1': 'ga-es', 'GA-8': 'ga-om', 'GA-3': 'ga-mo', 'CG-7': 'cg-li', 'CG-8': 'cg-cu', 'CG-14': 'cg-pl',
  'CG-12': 'cg-po', 'CG-BZV': 'cg-bz', 'CG-11': 'cg-bo', 'CG-9': 'cg-ni', 'CG-5': 'cg-ko', 'CG-13': 'cg-sa',
  'CG-15': 'cg-co', 'CG-2': 'cg-le', 'CG-16': 'cg-pn', 'ER-DU': 'er-db', 'ET07': 'et-ce', 'ET08': 'et-se',
  'SO-BK': 'so-ba', 'SS-UY': 'ss-un', 'KE-01': 'ke-baringo', 'KE-02': 'ke-bomet', 'KE-03': 'ke-bungoma', 'KE-04': 'ke-busia',
  'KE-05': 'ke-elgeyo', 'KE-06': 'ke-embu', 'KE-07': 'ke-garissa', 'KE-08': 'ke-homa-bay', 'KE-09': 'ke-isiolo', 'KE-10': 'ke-kajiado',
  'KE-11': 'ke-kakamega', 'KE-12': 'ke-kericho', 'KE-13': 'ke-kiambu', 'KE-14': 'ke-kilifi', 'KE-15': 'ke-kirinyaga', 'KE-16': 'ke-kisii',
  'KE-17': 'ke-kisumu', 'KE-18': 'ke-kitui', 'KE-19': 'ke-kwale', 'KE-20': 'ke-laikipia', 'KE-21': 'ke-lamu', 'KE-22': 'ke-machakos',
  'KE-23': 'ke-makueni', 'KE-24': 'ke-mandera', 'KE-25': 'ke-marsabit', 'KE-26': 'ke-meru', 'KE-27': 'ke-migori', 'KE-28': 'ke-mombasa',
  'KE-29': 'ke-muranga', 'KE-30': 'ke-nairobi', 'KE-31': 'ke-nakuru', 'KE-32': 'ke-nandi', 'KE-33': 'ke-narok', 'KE-34': 'ke-nyamira',
  'KE-35': 'ke-nyandarua', 'KE-36': 'ke-nyeri', 'KE-37': 'ke-samburu', 'KE-38': 'ke-siaya', 'KE-39': 'ke-taita-taveta', 'KE-40': 'ke-tana-river',
  'KE-41': 'ke-tharaka-nithi', 'KE-42': 'ke-trans-nzoia', 'KE-43': 'ke-turkana', 'KE-44': 'ke-uasin-gishu', 'KE-45': 'ke-vihiga', 'KE-46': 'ke-wajir',
  'KE-47': 'ke-west-pokot', 'BI1': 'bi-bh', 'BI2': 'bi-bj', 'BI3': 'bi-bg', 'BI4': 'bi-bt', 'BI5': 'bi-gi',
  'TZ-01': 'tz-arusha', 'TZ-02': 'tz-dar', 'TZ-03': 'tz-dodoma', 'TZ-04': 'tz-iringa', 'TZ-05': 'tz-kagera', 'TZ-08': 'tz-kigoma',
  'TZ-09': 'tz-kilimanjaro', 'TZ-12': 'tz-lindi', 'TZ-13': 'tz-mara', 'TZ-14': 'tz-mbeya', 'TZ-16': 'tz-morogoro', 'TZ-17': 'tz-mtwara',
  'TZ-18': 'tz-mwanza', 'TZ-19': 'tz-pwani', 'TZ-20': 'tz-rukwa', 'TZ-21': 'tz-ruvuma', 'TZ-22': 'tz-shinyanga', 'TZ-23': 'tz-singida',
  'TZ-24': 'tz-tabora', 'TZ-25': 'tz-tanga', 'TZ-26': 'tz-manyara', 'TZ-27': 'tz-geita', 'TZ-28': 'tz-katavi', 'TZ-29': 'tz-njombe',
  'TZ-30': 'tz-simiyu', 'TZ-31': 'tz-songwe', 'NA-OD': 'na-oj', 'ZA-NL': 'za-kzn', 'ZA-GT': 'za-gp', 'MW-CT': 'mw-ci',
  'MW-KR': 'mw-ka', 'MUS-5189': 'mu-pl',
}

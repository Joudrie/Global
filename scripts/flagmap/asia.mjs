// Flag Map: the countries and territories of Asia, and where each one's
// shapes and flag come from. Shared by flags.mjs and geo.mjs (through world.mjs).
//
// Asia is the UN geoscheme's Western, Central, Southern, Eastern and
// South-eastern Asia, less what Europe already has (Turkey, Cyprus, the
// Caucasus and Russia in full: europe.mjs). Christmas Island and the Cocos
// (Keeling) Islands wait with Australia for Oceania. Each unit is one area on
// the first screen, as in americas.mjs, europe.mjs and africa.mjs (see there
// for `gu`, `flag`, `adm1`, `note`, `regions`, `sub`, `english`, `merge`,
// `cod`, `item` and `take`). What Asia adds:
//   - `cod` with a p-code prefix: a key ending in "*" ("ID11*") takes every
//     division of the file whose p-code starts with it (Indonesia's 38
//     provinces from BPS's regencies: the four Papuan provinces of 2022 are
//     whole regencies of the old two). And `cod.inner`: the layer's path inside
//     a zipped folder of shapefiles (Kazakhstan's).
//   - `take` without a box: the unit's own Natural Earth shape (from its
//     disputed-areas layer, NE.disputed) is cut out of the other unit and its
//     divisions (the Golan Heights and East Jerusalem out of Israel).
//   - Japan's outline, prefectures and municipalities are MLIT's (world.mjs →
//     NATIONAL; common.mjs → japanFiles): its prefectures are the union of their
//     municipalities, each a tap away from them.
//
// Disputed places follow the app's own lists and otherwise show the lines as
// they are held, with no flag claiming more:
//   - Kashmir as it is held, as the app's lists have it (src/data/borders.ts:
//     Gilgit-Baltistan "held by Pakistan"; Azad Kashmir a province of Pakistan
//     and Jammu and Kashmir Indian-administered in its flag lists): India's
//     Jammu and Kashmir and Ladakh, Pakistan's Azad Kashmir and
//     Gilgit-Baltistan, Aksai Chin and the Shaksgam Valley in China (Natural
//     Earth's lines of control). The Siachen Glacier, which Natural Earth gives
//     to neither, is plain land. Arunachal Pradesh is India's, as it is held.
//   - Taiwan is its own area in its own flag (a country in the app's lists:
//     capitals.ts), Kinmen and Matsu with it. Hong Kong and Macau are China's
//     special administrative regions with flags of their own (territories.ts):
//     their own areas in their own flags, like Åland.
//   - Palestine (the West Bank and Gaza) is a country in the app's lists
//     (borders.ts: PS). The Golan Heights and East Jerusalem, held by Israel,
//     claimed by Syria and Palestine, annexed in law no other country but one
//     recognises: plain land, no flag, like Western Sahara.
//   - The Kurdistan Region is part of Iraq: one of its divisions, in its own
//     flag (its three governorates a tap away). Baikonur, leased to Russia, is
//     Kazakhstan's; the Korean DMZ is each Korea's half; the UN zone on the Golan
//     ceasefire line is Syria's.
//   - Left out, like the Americas' uninhabited specks: the Spratly and Paracel
//     Islands and Scarborough Shoal (disputed, too small to see).

/** @typedef {import('./africa.mjs').AfricaUnit} AsiaUnit */

const HDX = 'https://data.humdata.org/dataset/'
// (Asia's files are simplified first, their divisions together, to about 50 m
// (`simplify`, in degrees: conform.py): most are drawn far finer than the map.)
const cod = (path, layer, source, divisions, level = 1, extra = {}) => ({ file: path.split('/').pop(), url: HDX + path, layer, level, source, divisions, simplify: 0.0005, ...extra })

// Vietnam's 34 provinces and cities of 1 July 2025 (each the whole of one to
// three of the 63 before). ISO 3166-2 still lists the 63: the p-codes.
const VIETNAM = cod('3cb544a9-9d04-4f54-94e2-93230efd8ceb/resource/566f48d7-96fa-4af8-9a0f-cc1e84743e5f/download/vnm_admin_boundaries.gdb.zip', 'vnm_admin1', 'General Statistics Office of Vietnam', {
  VN01: ['VN01', 'Hà Nội'], VN04: ['VN04', 'Cao Bằng'], VN08: ['VN08', 'Tuyên Quang'], VN11: ['VN11', 'Điện Biên'], VN12: ['VN12', 'Lai Châu'],
  VN14: ['VN14', 'Sơn La'], VN15: ['VN15', 'Lào Cai'], VN19: ['VN19', 'Thái Nguyên'], VN20: ['VN20', 'Lạng Sơn'], VN22: ['VN22', 'Quảng Ninh'],
  VN24: ['VN24', 'Bắc Ninh'], VN25: ['VN25', 'Phú Thọ'], VN31: ['VN31', 'Hải Phòng'], VN33: ['VN33', 'Hưng Yên'], VN37: ['VN37', 'Ninh Bình'],
  VN38: ['VN38', 'Thanh Hóa'], VN40: ['VN40', 'Nghệ An'], VN42: ['VN42', 'Hà Tĩnh'], VN44: ['VN44', 'Quảng Trị'], VN46: ['VN46', 'Huế'],
  VN48: ['VN48', 'Đà Nẵng'], VN51: ['VN51', 'Quảng Ngãi'], VN52: ['VN52', 'Gia Lai'], VN56: ['VN56', 'Khánh Hòa'], VN66: ['VN66', 'Đắk Lắk'],
  VN68: ['VN68', 'Lâm Đồng'], VN75: ['VN75', 'Đồng Nai'], VN79: ['VN79', 'Thành phố Hồ Chí Minh'], VN80: ['VN80', 'Tây Ninh'], VN82: ['VN82', 'Đồng Tháp'],
  VN86: ['VN86', 'Vĩnh Long'], VN91: ['VN91', 'An Giang'], VN92: ['VN92', 'Cần Thơ'], VN96: ['VN96', 'Cà Mau'],
})

// Indonesia's 38 provinces (South, Central and Highland Papua and Southwest
// Papua since 2022), from BPS's regencies (OCHA's second level: its first is the
// 34 before), each province the whole of its regencies.
const INDONESIA = cod('84a1d98a-790b-4d66-9d14-bbfa48500802/resource/c740a308-0a63-46d6-ab15-b041e62eff58/download/idn_admin_boundaries.gdb.zip', 'idn_admin2', 'Badan Pusat Statistik', {
  'ID11*': ['ID-AC', 'Aceh'], 'ID12*': ['ID-SU', 'Sumatera Utara'], 'ID13*': ['ID-SB', 'Sumatera Barat'], 'ID14*': ['ID-RI', 'Riau'],
  'ID15*': ['ID-JA', 'Jambi'], 'ID16*': ['ID-SS', 'Sumatera Selatan'], 'ID17*': ['ID-BE', 'Bengkulu'], 'ID18*': ['ID-LA', 'Lampung'],
  'ID19*': ['ID-BB', 'Kepulauan Bangka Belitung'], 'ID21*': ['ID-KR', 'Kepulauan Riau'], 'ID31*': ['ID-JK', 'Daerah Khusus Jakarta'],
  'ID32*': ['ID-JB', 'Jawa Barat'], 'ID33*': ['ID-JT', 'Jawa Tengah'], 'ID34*': ['ID-YO', 'Daerah Istimewa Yogyakarta'], 'ID35*': ['ID-JI', 'Jawa Timur'],
  'ID36*': ['ID-BT', 'Banten'], 'ID51*': ['ID-BA', 'Bali'], 'ID52*': ['ID-NB', 'Nusa Tenggara Barat'], 'ID53*': ['ID-NT', 'Nusa Tenggara Timur'],
  'ID61*': ['ID-KB', 'Kalimantan Barat'], 'ID62*': ['ID-KT', 'Kalimantan Tengah'], 'ID63*': ['ID-KS', 'Kalimantan Selatan'], 'ID64*': ['ID-KI', 'Kalimantan Timur'],
  'ID65*': ['ID-KU', 'Kalimantan Utara'], 'ID71*': ['ID-SA', 'Sulawesi Utara'], 'ID72*': ['ID-ST', 'Sulawesi Tengah'], 'ID73*': ['ID-SN', 'Sulawesi Selatan'],
  'ID74*': ['ID-SG', 'Sulawesi Tenggara'], 'ID75*': ['ID-GO', 'Gorontalo'], 'ID76*': ['ID-SR', 'Sulawesi Barat'], 'ID81*': ['ID-MA', 'Maluku'],
  'ID82*': ['ID-MU', 'Maluku Utara'],
  // West Papua and Southwest Papua
  ID9101: ['ID-PB', 'Papua Barat'], ID9102: ['ID-PB', 'Papua Barat'], ID9103: ['ID-PB', 'Papua Barat'], ID9104: ['ID-PB', 'Papua Barat'],
  ID9105: ['ID-PB', 'Papua Barat'], ID9111: ['ID-PB', 'Papua Barat'], ID9112: ['ID-PB', 'Papua Barat'],
  ID9106: ['ID-PD', 'Papua Barat Daya'], ID9107: ['ID-PD', 'Papua Barat Daya'], ID9108: ['ID-PD', 'Papua Barat Daya'], ID9109: ['ID-PD', 'Papua Barat Daya'],
  ID9110: ['ID-PD', 'Papua Barat Daya'], ID9171: ['ID-PD', 'Papua Barat Daya'],
  // Papua, South, Central and Highland Papua
  ID9403: ['ID-PA', 'Papua'], ID9408: ['ID-PA', 'Papua'], ID9409: ['ID-PA', 'Papua'], ID9419: ['ID-PA', 'Papua'], ID9420: ['ID-PA', 'Papua'],
  ID9426: ['ID-PA', 'Papua'], ID9427: ['ID-PA', 'Papua'], ID9428: ['ID-PA', 'Papua'], ID9471: ['ID-PA', 'Papua'],
  ID9401: ['ID-PS', 'Papua Selatan'], ID9413: ['ID-PS', 'Papua Selatan'], ID9414: ['ID-PS', 'Papua Selatan'], ID9415: ['ID-PS', 'Papua Selatan'],
  ID9404: ['ID-PT', 'Papua Tengah'], ID9410: ['ID-PT', 'Papua Tengah'], ID9411: ['ID-PT', 'Papua Tengah'], ID9412: ['ID-PT', 'Papua Tengah'],
  ID9433: ['ID-PT', 'Papua Tengah'], ID9434: ['ID-PT', 'Papua Tengah'], ID9435: ['ID-PT', 'Papua Tengah'], ID9436: ['ID-PT', 'Papua Tengah'],
  ID9402: ['ID-PE', 'Papua Pegunungan'], ID9416: ['ID-PE', 'Papua Pegunungan'], ID9417: ['ID-PE', 'Papua Pegunungan'], ID9418: ['ID-PE', 'Papua Pegunungan'],
  ID9429: ['ID-PE', 'Papua Pegunungan'], ID9430: ['ID-PE', 'Papua Pegunungan'], ID9431: ['ID-PE', 'Papua Pegunungan'], ID9432: ['ID-PE', 'Papua Pegunungan'],
}, 2)

// The Philippines: its 82 provinces, Metro Manila's four districts, the City
// of Isabela and the Bangsamoro's Special Geographic Area (OCHA's second
// level), in their 18 regions (the Negros Island Region again since 2024),
// each region a tap away from its provinces.
const PH = (pcode, id, name, region) => [pcode, [id, name, region]]
const PHILIPPINES = cod('caf116df-f984-4deb-85ca-41b349d3f313/resource/3fa0dbcf-e07d-4506-9821-ba15baa6da07/download/phl_admin_boundaries.gdb.zip', 'phl_admin2', 'NAMRIA and the Philippine Statistics Authority', Object.fromEntries([
  PH('PH01028', 'PH-ILN', 'Ilocos Norte', 'PH-01'), PH('PH01029', 'PH-ILS', 'Ilocos Sur', 'PH-01'), PH('PH01033', 'PH-LUN', 'La Union', 'PH-01'), PH('PH01055', 'PH-PAN', 'Pangasinan', 'PH-01'),
  PH('PH02009', 'PH-BTN', 'Batanes', 'PH-02'), PH('PH02015', 'PH-CAG', 'Cagayan', 'PH-02'), PH('PH02031', 'PH-ISA', 'Isabela', 'PH-02'), PH('PH02050', 'PH-NUV', 'Nueva Vizcaya', 'PH-02'),
  PH('PH02057', 'PH-QUI', 'Quirino', 'PH-02'),
  PH('PH03008', 'PH-BAN', 'Bataan', 'PH-03'), PH('PH03014', 'PH-BUL', 'Bulacan', 'PH-03'), PH('PH03049', 'PH-NUE', 'Nueva Ecija', 'PH-03'), PH('PH03054', 'PH-PAM', 'Pampanga', 'PH-03'),
  PH('PH03069', 'PH-TAR', 'Tarlac', 'PH-03'), PH('PH03071', 'PH-ZMB', 'Zambales', 'PH-03'), PH('PH03077', 'PH-AUR', 'Aurora', 'PH-03'),
  PH('PH04010', 'PH-BTG', 'Batangas', 'PH-40'), PH('PH04021', 'PH-CAV', 'Cavite', 'PH-40'), PH('PH04034', 'PH-LAG', 'Laguna', 'PH-40'), PH('PH04056', 'PH-QUE', 'Quezon', 'PH-40'),
  PH('PH04058', 'PH-RIZ', 'Rizal', 'PH-40'),
  PH('PH05005', 'PH-ALB', 'Albay', 'PH-05'), PH('PH05016', 'PH-CAN', 'Camarines Norte', 'PH-05'), PH('PH05017', 'PH-CAS', 'Camarines Sur', 'PH-05'), PH('PH05020', 'PH-CAT', 'Catanduanes', 'PH-05'),
  PH('PH05041', 'PH-MAS', 'Masbate', 'PH-05'), PH('PH05062', 'PH-SOR', 'Sorsogon', 'PH-05'),
  PH('PH06004', 'PH-AKL', 'Aklan', 'PH-06'), PH('PH06006', 'PH-ANT', 'Antique', 'PH-06'), PH('PH06019', 'PH-CAP', 'Capiz', 'PH-06'), PH('PH06030', 'PH-ILI', 'Iloilo', 'PH-06'),
  PH('PH06079', 'PH-GUI', 'Guimaras', 'PH-06'),
  PH('PH07012', 'PH-BOH', 'Bohol', 'PH-07'), PH('PH07022', 'PH-CEB', 'Cebu', 'PH-07'),
  PH('PH06045', 'PH-NEC', 'Negros Occidental', 'PH18'), PH('PH07046', 'PH-NER', 'Negros Oriental', 'PH18'), PH('PH07061', 'PH-SIG', 'Siquijor', 'PH18'),
  PH('PH08026', 'PH-EAS', 'Eastern Samar', 'PH-08'), PH('PH08037', 'PH-LEY', 'Leyte', 'PH-08'), PH('PH08048', 'PH-NSA', 'Northern Samar', 'PH-08'), PH('PH08060', 'PH-WSA', 'Samar', 'PH-08'),
  PH('PH08064', 'PH-SLE', 'Southern Leyte', 'PH-08'), PH('PH08078', 'PH-BIL', 'Biliran', 'PH-08'),
  PH('PH09072', 'PH-ZAN', 'Zamboanga del Norte', 'PH-09'), PH('PH09073', 'PH-ZAS', 'Zamboanga del Sur', 'PH-09'), PH('PH09083', 'PH-ZSI', 'Zamboanga Sibugay', 'PH-09'),
  PH('PH09097', 'PH09097', 'City of Isabela', 'PH-09'),
  PH('PH10013', 'PH-BUK', 'Bukidnon', 'PH-10'), PH('PH10018', 'PH-CAM', 'Camiguin', 'PH-10'), PH('PH10035', 'PH-LAN', 'Lanao del Norte', 'PH-10'), PH('PH10042', 'PH-MSC', 'Misamis Occidental', 'PH-10'),
  PH('PH10043', 'PH-MSR', 'Misamis Oriental', 'PH-10'),
  PH('PH11023', 'PH-DAV', 'Davao del Norte', 'PH-11'), PH('PH11024', 'PH-DAS', 'Davao del Sur', 'PH-11'), PH('PH11025', 'PH-DAO', 'Davao Oriental', 'PH-11'), PH('PH11082', 'PH-COM', 'Davao de Oro', 'PH-11'),
  PH('PH11086', 'PH-DVO', 'Davao Occidental', 'PH-11'),
  PH('PH12047', 'PH-NCO', 'Cotabato', 'PH-12'), PH('PH12063', 'PH-SCO', 'South Cotabato', 'PH-12'), PH('PH12065', 'PH-SUK', 'Sultan Kudarat', 'PH-12'), PH('PH12080', 'PH-SAR', 'Sarangani', 'PH-12'),
  PH('PH13039', 'PH13039', 'Manila', 'PH-00'), PH('PH13074', 'PH13074', 'Second District', 'PH-00'), PH('PH13075', 'PH13075', 'Third District', 'PH-00'), PH('PH13076', 'PH13076', 'Fourth District', 'PH-00'),
  PH('PH14001', 'PH-ABR', 'Abra', 'PH-15'), PH('PH14011', 'PH-BEN', 'Benguet', 'PH-15'), PH('PH14027', 'PH-IFU', 'Ifugao', 'PH-15'), PH('PH14032', 'PH-KAL', 'Kalinga', 'PH-15'),
  PH('PH14044', 'PH-MOU', 'Mountain Province', 'PH-15'), PH('PH14081', 'PH-APA', 'Apayao', 'PH-15'),
  PH('PH16002', 'PH-AGN', 'Agusan del Norte', 'PH-13'), PH('PH16003', 'PH-AGS', 'Agusan del Sur', 'PH-13'), PH('PH16067', 'PH-SUN', 'Surigao del Norte', 'PH-13'), PH('PH16068', 'PH-SUR', 'Surigao del Sur', 'PH-13'),
  PH('PH16085', 'PH-DIN', 'Dinagat Islands', 'PH-13'),
  PH('PH17040', 'PH-MAD', 'Marinduque', 'PH-41'), PH('PH17051', 'PH-MDC', 'Occidental Mindoro', 'PH-41'), PH('PH17052', 'PH-MDR', 'Oriental Mindoro', 'PH-41'), PH('PH17053', 'PH-PLW', 'Palawan', 'PH-41'),
  PH('PH17059', 'PH-ROM', 'Romblon', 'PH-41'),
  PH('PH19007', 'PH-BAS', 'Basilan', 'PH19'), PH('PH19036', 'PH-LAS', 'Lanao del Sur', 'PH19'), PH('PH19066', 'PH-SLU', 'Sulu', 'PH19'), PH('PH19070', 'PH-TAW', 'Tawi-Tawi', 'PH19'),
  PH('PH19087', 'PH-MGN', 'Maguindanao del Norte', 'PH19'), PH('PH19088', 'PH-MGS', 'Maguindanao del Sur', 'PH19'), PH('PH19099', 'PH19099', 'Special Geographic Area', 'PH19'),
]), 2)
const PH_REGIONS = {
  'PH-00': 'National Capital Region', 'PH-01': 'Ilocos Region', 'PH-02': 'Cagayan Valley', 'PH-03': 'Central Luzon', 'PH-40': 'Calabarzon',
  'PH-05': 'Bicol Region', 'PH-06': 'Western Visayas', 'PH-07': 'Central Visayas', PH18: 'Negros Island Region', 'PH-08': 'Eastern Visayas',
  'PH-09': 'Zamboanga Peninsula', 'PH-10': 'Northern Mindanao', 'PH-11': 'Davao Region', 'PH-12': 'Soccsksargen', 'PH-13': 'Caraga',
  'PH-15': 'Cordillera Administrative Region', 'PH-41': 'Mimaropa', PH19: 'Bangsamoro',
}

// Bangladesh's eight divisions (Mymensingh since 2015).
const BANGLADESH = cod('401d3fae-4262-48c9-891f-461fd776d49b/resource/277b50e7-a354-48f9-81a6-a8614121b9ec/download/bgd_admin_boundaries.gdb.zip', 'bgd_admin1', 'Bangladesh Bureau of Statistics', {
  BD10: ['BD-A', 'Barishal'], BD20: ['BD-B', 'Chattogram'], BD30: ['BD-C', 'Dhaka'], BD40: ['BD-D', 'Khulna'], BD45: ['BD-H', 'Mymensingh'],
  BD50: ['BD-E', 'Rajshahi'], BD55: ['BD-F', 'Rangpur'], BD60: ['BD-G', 'Sylhet'],
})

// Nepal's seven provinces (2015).
const NEPAL = cod('07db728a-4f0f-4e98-8eb0-8fa9df61f01c/resource/37775d96-2b6a-47b4-8465-2b3238368567/download/npl_admin_boundaries.gdb.zip', 'npl_admin1', 'Survey Department of Nepal', {
  NP01: ['NP-P1', 'Koshi'], NP02: ['NP-P2', 'Madhesh'], NP03: ['NP-P3', 'Bagmati'], NP04: ['NP-P4', 'Gandaki'], NP05: ['NP-P5', 'Lumbini'],
  NP06: ['NP-P6', 'Karnali'], NP07: ['NP-P7', 'Sudurpashchim'],
})

// Lebanon's eight governorates (Akkar and Baalbek-Hermel since 2014).
const LEBANON = cod('569beba7-bad7-4951-a19d-468a035461cd/resource/e3857d04-7e82-4740-8573-0e40e9ee25f7/download/lbn_admin_boundaries.gdb.zip', 'lbn_admin1', 'Council for Development and Reconstruction', {
  LB1: ['LB-BA', 'Beirut'], LB2: ['LB-BI', 'Beqaa'], LB3: ['LB-JL', 'Mount Lebanon'], LB4: ['LB-NA', 'Nabatieh'], LB5: ['LB-AS', 'North'],
  LB6: ['LB-JA', 'South'], LB7: ['LB-AK', 'Akkar'], LB8: ['LB-BH', 'Baalbek-Hermel'],
})

// Laos's 17 provinces and Vientiane Prefecture (Xaisomboun since 2013).
const LAOS = cod('9eb6aff1-9e3f-43d3-99a6-f415fe4b4dff/resource/41a4bc7c-2411-4966-88c8-99f0eb6f190e/download/lao_admin_boundaries.gdb.zip', 'lao_admin1', 'National Geographic Department', {
  LA01: ['LA-VT', 'Vientiane Prefecture'], LA02: ['LA-PH', 'Phongsaly'], LA03: ['LA-LM', 'Luang Namtha'], LA04: ['LA-OU', 'Oudomxay'], LA05: ['LA-BK', 'Bokeo'],
  LA06: ['LA-LP', 'Luang Prabang'], LA07: ['LA-HO', 'Houaphanh'], LA08: ['LA-XA', 'Xayaboury'], LA09: ['LA-XI', 'Xiangkhouang'], LA10: ['LA-VI', 'Vientiane'],
  LA11: ['LA-BL', 'Bolikhamxay'], LA12: ['LA-KH', 'Khammouane'], LA13: ['LA-SV', 'Savannakhet'], LA14: ['LA-SL', 'Salavan'], LA15: ['LA-XE', 'Sekong'],
  LA16: ['LA-CH', 'Champasak'], LA17: ['LA-AT', 'Attapeu'], LA18: ['LA-XS', 'Xaisomboun'],
})

// Cambodia's 24 provinces and Phnom Penh (Tboung Khmum since 2013).
const CAMBODIA = cod('7472f7e0-3deb-44d9-bd36-38237c666a2e/resource/4b35fed1-ca8b-4fda-ac8d-c4a240d1379c/download/khm_admin_boundaries.gdb.zip', 'khm_admin1', 'Ministry of Land Management, Urban Planning and Construction', {
  KH01: ['KH-1', 'Banteay Meanchey'], KH02: ['KH-2', 'Battambang'], KH03: ['KH-3', 'Kampong Cham'], KH04: ['KH-4', 'Kampong Chhnang'], KH05: ['KH-5', 'Kampong Speu'],
  KH06: ['KH-6', 'Kampong Thom'], KH07: ['KH-7', 'Kampot'], KH08: ['KH-8', 'Kandal'], KH09: ['KH-9', 'Koh Kong'], KH10: ['KH-10', 'Kratié'],
  KH11: ['KH-11', 'Mondulkiri'], KH12: ['KH-12', 'Phnom Penh'], KH13: ['KH-13', 'Preah Vihear'], KH14: ['KH-14', 'Prey Veng'], KH15: ['KH-15', 'Pursat'],
  KH16: ['KH-16', 'Ratanakiri'], KH17: ['KH-17', 'Siem Reap'], KH18: ['KH-18', 'Preah Sihanouk'], KH19: ['KH-19', 'Stung Treng'], KH20: ['KH-20', 'Svay Rieng'],
  KH21: ['KH-21', 'Takéo'], KH22: ['KH-22', 'Oddar Meanchey'], KH23: ['KH-23', 'Kep'], KH24: ['KH-24', 'Pailin'], KH25: ['KH-25', 'Tboung Khmum'],
})

// Myanmar's seven regions, seven states and the Naypyidaw Union Territory
// (MIMU splits Bago and Shan in parts of its own: joined).
const MYANMAR = cod('3ac9b527-dff2-4b9f-a16e-476aa821896a/resource/6e20c699-99f5-4e8b-b38d-165626b8c660/download/mmr_admin_boundaries.gdb.zip', 'mmr_admin1', 'Myanmar Information Management Unit', {
  MMR001: ['MM-11', 'Kachin'], MMR002: ['MM-12', 'Kayah'], MMR003: ['MM-13', 'Kayin'], MMR004: ['MM-14', 'Chin'], MMR005: ['MM-01', 'Sagaing'],
  MMR006: ['MM-05', 'Tanintharyi'], MMR007: ['MM-02', 'Bago'], MMR008: ['MM-02', 'Bago'], MMR009: ['MM-03', 'Magway'], MMR010: ['MM-04', 'Mandalay'],
  MMR011: ['MM-15', 'Mon'], MMR012: ['MM-16', 'Rakhine'], MMR013: ['MM-06', 'Yangon'], MMR014: ['MM-17', 'Shan'], MMR015: ['MM-17', 'Shan'],
  MMR016: ['MM-17', 'Shan'], MMR017: ['MM-07', 'Ayeyarwady'], MMR018: ['MM-18', 'Naypyidaw'],
})

// Yemen's 21 governorates and Sanaa city (Socotra its own since 2013).
const YEMEN = cod('6b2656e2-b915-4671-bfed-468d5edcd80a/resource/0374be70-374c-4ecc-a591-b2d1f2644f06/download/yem_admin_boundaries.gdb.zip', 'yem_admin1', 'Central Statistical Organization', {
  YE11: ['YE-IB', 'Ibb'], YE12: ['YE-AB', 'Abyan'], YE13: ['YE-SA', "Sana'a City"], YE14: ['YE-BA', 'Al Bayda'], YE15: ['YE-TA', 'Taiz'],
  YE16: ['YE-JA', 'Al Jawf'], YE17: ['YE-HJ', 'Hajjah'], YE18: ['YE-HU', 'Al Hudaydah'], YE19: ['YE-HD', 'Hadramawt'], YE20: ['YE-DH', 'Dhamar'],
  YE21: ['YE-SH', 'Shabwah'], YE22: ['YE-SD', "Sa'dah"], YE23: ['YE-SN', "Sana'a"], YE24: ['YE-AD', 'Aden'], YE25: ['YE-LA', 'Lahij'],
  YE26: ['YE-MA', "Ma'rib"], YE27: ['YE-MW', 'Al Mahwit'], YE28: ['YE-MR', 'Al Mahrah'], YE29: ['YE-AM', 'Amran'], YE30: ['YE-DA', "Ad Dali'"],
  YE31: ['YE-RA', 'Raymah'], YE32: ['YE-SU', 'Socotra'],
})

// Kyrgyzstan's seven regions and two cities (Osh its own).
const KYRGYZSTAN = cod('693aca77-1252-4404-9045-785e43bb6846/resource/5e9540a9-b550-4d5d-9e98-c731ddf8fe36/download/kgz_admin_boundaries.gdb.zip', 'kgz_admin1', 'Ministry of Emergency Situations', {
  KG02000000000: ['KG-Y', 'Issyk-Kul'], KG03000000000: ['KG-J', 'Jalal-Abad'], KG04000000000: ['KG-N', 'Naryn'], KG05000000000: ['KG-B', 'Batken'],
  KG06000000000: ['KG-O', 'Osh Region'], KG07000000000: ['KG-T', 'Talas'], KG08000000000: ['KG-C', 'Chuy'], KG11000000000: ['KG-GB', 'Bishkek'],
  KG21000000000: ['KG-GO', 'Osh'],
})

// Bahrain's four governorates (the Central Governorate was dissolved in 2014).
const BAHRAIN = cod('23a85209-66d3-4d10-a69f-7baf6d2cc8c1/resource/a0c10d06-15b7-4280-8574-477f2c955941/download/bhr_admin_boundaries.gdb.zip', 'bhr_admin1', 'Ministry of Municipalities Affairs and Urban Planning', {
  BH51: ['BH-13', 'Capital'], BH52: ['BH-15', 'Muharraq'], BH53: ['BH-17', 'Northern'], BH55: ['BH-14', 'Southern'],
})

// Palestine's 16 governorates (OCHA's second level: its first is the West Bank and Gaza).
const PALESTINE = cod('2caf8373-816f-458c-9913-71bddb9cab7c/resource/c607b125-4527-4929-a77a-6f4123417975/download/pse_admin_boundaries.gdb.zip', 'pse_admin2', 'Palestinian Authority Ministry of Planning', {
  PS0101: ['PS-JEN', 'Jenin'], PS0105: ['PS-TBS', 'Tubas'], PS0110: ['PS-TKM', 'Tulkarm'], PS0115: ['PS-NBS', 'Nablus'], PS0120: ['PS-QQA', 'Qalqilya'],
  PS0125: ['PS-SLT', 'Salfit'], PS0130: ['PS-RBH', 'Ramallah and al-Bireh'], PS0135: ['PS-JRH', 'Jericho'], PS0140: ['PS-JEM', 'Jerusalem'],
  PS0145: ['PS-BTH', 'Bethlehem'], PS0150: ['PS-HBN', 'Hebron'], PS0255: ['PS-NGZ', 'North Gaza'], PS0260: ['PS-GZA', 'Gaza'],
  PS0265: ['PS-DEB', 'Deir al-Balah'], PS0270: ['PS-KYS', 'Khan Yunis'], PS0275: ['PS-RFH', 'Rafah'],
}, 2)

// Kazakhstan's 17 regions and three cities (Shymkent since 2018; Abai, Jetisu
// and Ulytau since 2022). UNHCR's file is drawn from OpenStreetMap (ODbL).
const KAZAKHSTAN = cod('afb05759-c3da-44f4-93a1-6bd2d8bcd431/resource/86cce6ba-4b79-4b4e-8961-3e6e04308395/download/kaz_adm_unhcr_2023_shp.zip', 'kaz_admbnda_adm1_unhcr_2023', 'UNHCR and OpenStreetMap contributors', {
  KAZ001: ['KZ-10', 'Abai'], KAZ002: ['KZ-11', 'Akmola'], KAZ003: ['KZ-15', 'Aktobe'], KAZ004: ['KZ-75', 'Almaty'], KAZ005: ['KZ-19', 'Almaty Region'],
  KAZ006: ['KZ-71', 'Astana'], KAZ007: ['KZ-23', 'Atyrau'], KAZ008: ['KZ-63', 'East Kazakhstan'], KAZ009: ['KZ-31', 'Jambyl'], KAZ010: ['KZ-33', 'Jetisu'],
  KAZ011: ['KZ-35', 'Karaganda'], KAZ012: ['KZ-39', 'Kostanay'], KAZ013: ['KZ-43', 'Kyzylorda'], KAZ014: ['KZ-47', 'Mangystau'], KAZ015: ['KZ-59', 'North Kazakhstan'],
  KAZ016: ['KZ-55', 'Pavlodar'], KAZ017: ['KZ-79', 'Shymkent'], KAZ018: ['KZ-61', 'Turkistan'], KAZ019: ['KZ-62', 'Ulytau'], KAZ020: ['KZ-27', 'West Kazakhstan'],
}, 1, { inner: 'kaz_adm_unhcr_2023_SHP/kaz_admbnda_adm1_unhcr_2023.shp', licence: 'ODbL' })

// Sri Lanka: its nine provinces (Natural Earth's `region_cod` is the
// province's ISO code), each a tap away from its districts.
const SRI_LANKA = {
  of: r => r.region_cod || null,
  names: {
    'LK-1': 'Western', 'LK-2': 'Central', 'LK-3': 'Southern', 'LK-4': 'Northern', 'LK-5': 'Eastern', 'LK-6': 'North Western',
    'LK-7': 'North Central', 'LK-8': 'Uva', 'LK-9': 'Sabaragamuwa',
  },
}

// Iraq: the Kurdistan Region (Erbil, Duhok and Sulaymaniyah) is one division,
// in its own flag, a tap away from its governorates; the rest are governorates.
const IRAQ = {
  of: r => (['IQ-AR', 'IQ-DA', 'IQ-SU'].includes(r.iso_3166_2) ? 'IQ-KR' : null),
  names: { 'IQ-KR': 'Kurdistan Region' },
  items: { 'IQ-KR': 'Q205047' }, // its flag by its Wikidata item: it has no ISO 3166-2 code there
}

/** @type {AsiaUnit[]} */
export const ASIA = [
  // Western Asia (Turkey, Cyprus and the Caucasus are in europe.mjs)
  { id: 'sy', name: 'Syria', gu: ['SYX', 'SYU'], flag: 'Flag of Syria (2025-).svg', english: true, merge: r => r.gu_a3 === 'SYU' },
  { id: 'lb', name: 'Lebanon', gu: ['LBN'], flag: 'Flag of Lebanon.svg', cod: LEBANON },
  { id: 'il', name: 'Israel', gu: ['ISR'], flag: 'Flag of Israel.svg', english: true },
  // Plain land, no flag (see above): Natural Earth's own shapes from its disputed-areas
  // layer, cut out of Israel. No ISO codes: "xg" and "xj".
  { id: 'xg', name: 'Golan Heights', gu: ['B16', 'B58'], flag: null, adm1: () => false, take: { from: 'il' } },
  { id: 'xj', name: 'East Jerusalem', gu: ['B98', 'B79', 'B99'], flag: null, adm1: () => false, take: { from: 'il' } },
  { id: 'ps', name: 'Palestine', gu: ['WEB', 'GAZ'], flag: 'Flag of Palestine.svg', cod: PALESTINE },
  { id: 'jo', name: 'Jordan', gu: ['JOR'], flag: 'Flag of Jordan.svg', english: true },
  { id: 'iq', name: 'Iraq', gu: ['IRR', 'IRK'], flag: 'Flag of Iraq.svg', english: true, regions: IRAQ, adm1: r => r.adm0_a3 === 'IRQ' },
  { id: 'kw', name: 'Kuwait', gu: ['KWT'], flag: 'Flag of Kuwait.svg', english: true },
  { id: 'sa', name: 'Saudi Arabia', gu: ['SAU'], flag: 'Flag of Saudi Arabia.svg', english: true },
  { id: 'bh', name: 'Bahrain', gu: ['BHR'], flag: 'Flag of Bahrain.svg', cod: BAHRAIN },
  { id: 'qa', name: 'Qatar', gu: ['QAT'], flag: 'Flag of Qatar.svg', english: true },
  // (The two "neutral zones" Natural Earth draws between Fujairah and Sharjah join their neighbours.)
  { id: 'ae', name: 'United Arab Emirates', gu: ['ARE'], flag: 'Flag of the United Arab Emirates.svg', english: true, merge: r => /^AE-X/.test(r.iso_3166_2) },
  { id: 'om', name: 'Oman', gu: ['OMN'], flag: 'Flag of Oman.svg', english: true },
  { id: 'ye', name: 'Yemen', gu: ['YEM'], flag: 'Flag of Yemen.svg', cod: YEMEN },
  // Central Asia
  { id: 'kz', name: 'Kazakhstan', gu: ['KAZ', 'KAB'], flag: 'Flag of Kazakhstan.svg', cod: KAZAKHSTAN },
  { id: 'uz', name: 'Uzbekistan', gu: ['UZB'], flag: 'Flag of Uzbekistan.svg', english: true },
  // (Natural Earth's names for two of its provinces are Soviet-era: the app's are today's.)
  { id: 'tm', name: 'Turkmenistan', gu: ['TKM'], flag: 'Flag of Turkmenistan.svg', english: true },
  { id: 'kg', name: 'Kyrgyzstan', gu: ['KGZ'], flag: 'Flag of Kyrgyzstan.svg', cod: KYRGYZSTAN },
  { id: 'tj', name: 'Tajikistan', gu: ['TJK'], flag: 'Flag of Tajikistan.svg', english: true },
  // Southern Asia
  { id: 'ir', name: 'Iran', gu: ['IRN'], flag: 'Flag of Iran.svg', english: true },
  // The flag the app shows for Afghanistan (src/data/flags.ts).
  { id: 'af', name: 'Afghanistan', gu: ['AFG'], flag: 'Flag of Afghanistan (2013–2021).svg', english: true },
  // The tribal areas joined Khyber Pakhtunkhwa in 2018.
  { id: 'pk', name: 'Pakistan', gu: ['PAK'], flag: 'Flag of Pakistan.svg', english: true, merge: r => r.iso_3166_2 === 'PK-TA' },
  { id: 'in', name: 'India', gu: ['IND'], flag: 'Flag of India.svg', english: true },
  // Claimed by India and Pakistan, in neither's divisions on Natural Earth's map: plain land. No ISO code: "xs".
  { id: 'xs', name: 'Siachen Glacier', gu: ['KAS'], flag: null, adm1: () => false },
  { id: 'np', name: 'Nepal', gu: ['NPL'], flag: 'Flag of Nepal.svg', cod: NEPAL },
  { id: 'bt', name: 'Bhutan', gu: ['BTN'], flag: 'Flag of Bhutan.svg', english: true },
  { id: 'bd', name: 'Bangladesh', gu: ['BGD'], flag: 'Flag of Bangladesh.svg', cod: BANGLADESH },
  { id: 'lk', name: 'Sri Lanka', gu: ['LKA'], flag: 'Flag of Sri Lanka.svg', english: true, regions: SRI_LANKA },
  { id: 'mv', name: 'Maldives', gu: ['MDV'], flag: 'Flag of Maldives.svg' },
  // Eastern Asia
  { id: 'cn', name: 'China', gu: ['CHN'], flag: 'Flag of China.svg', english: true },
  { id: 'hk', name: 'Hong Kong', gu: ['HKG'], flag: 'Flag of Hong Kong.svg', english: true },
  { id: 'mo', name: 'Macau', gu: ['MAC'], flag: 'Flag of Macau.svg', adm1: () => false },
  { id: 'tw', name: 'Taiwan', gu: ['TWN'], flag: 'Flag of the Republic of China.svg', english: true },
  { id: 'mn', name: 'Mongolia', gu: ['MNG'], flag: 'Flag of Mongolia.svg', english: true },
  { id: 'kp', name: 'North Korea', gu: ['PRK', 'KNZ'], flag: 'Flag of North Korea.svg', english: true, adm1: r => r.adm0_a3 === 'PRK' },
  { id: 'kr', name: 'South Korea', gu: ['KOR', 'KNX'], flag: 'Flag of South Korea.svg', english: true, adm1: r => r.adm0_a3 === 'KOR' },
  { id: 'jp', name: 'Japan', gu: ['JPN'], flag: 'Flag of Japan.svg' },
  // South-eastern Asia
  { id: 'mm', name: 'Myanmar', gu: ['MMR'], flag: 'Flag of Myanmar.svg', cod: MYANMAR },
  { id: 'th', name: 'Thailand', gu: ['THA'], flag: 'Flag of Thailand.svg', english: true },
  { id: 'la', name: 'Laos', gu: ['LAO'], flag: 'Flag of Laos.svg', cod: LAOS },
  { id: 'kh', name: 'Cambodia', gu: ['KHM'], flag: 'Flag of Cambodia.svg', cod: CAMBODIA },
  { id: 'vn', name: 'Vietnam', gu: ['VNM'], flag: 'Flag of Vietnam.svg', cod: VIETNAM },
  { id: 'my', name: 'Malaysia', gu: ['MYS'], flag: 'Flag of Malaysia.svg' },
  { id: 'sg', name: 'Singapore', gu: ['SGP'], flag: 'Flag of Singapore.svg' },
  { id: 'bn', name: 'Brunei', gu: ['BRN'], flag: 'Flag of Brunei.svg' },
  { id: 'id', name: 'Indonesia', gu: ['IDN'], flag: 'Flag of Indonesia.svg', cod: INDONESIA },
  { id: 'tl', name: 'Timor-Leste', gu: ['TLS'], flag: 'Flag of East Timor.svg' },
  { id: 'ph', name: 'Philippines', gu: ['PHL'], flag: 'Flag of the Philippines.svg', cod: PHILIPPINES, regions: { of: r => r.region, names: PH_REGIONS } },
]

/** Natural Earth admin 1 rows whose ISO code is wrong, shared or missing, by
 *  their own code (`adm1_code`): the division's id. Natural Earth gives Malé
 *  and Meemu one code, and calls Afghanistan's Daykundi "Uruzgan" and
 *  Panjshir "Parwan" (the provinces they were split from), with their codes. */
export const ASIA_ADM1_ID = {
  'MDV-5234': 'MV-MLE', 'MDV-5236': 'MV-12',
  'TJK-368': 'TJ-RA',
  'AFG-1752': 'AF-URU', 'AFG-1753': 'AF-DAY', 'AFG-1769': 'AF-PAN', 'AFG-1772': 'AF-PAR',
}

/** Natural Earth's names that are wrong, out of date or without their accents, by division id. */
export const ASIA_RENAMED = {
  'KR-42': 'Gangwon State', 'KR-45': 'Jeonbuk State',
  'TW-TAO': 'Taoyuan City',
  'PK-GB': 'Gilgit-Baltistan', 'PK-KP': 'Khyber Pakhtunkhwa', 'PK-IS': 'Islamabad Capital Territory',
  'IN-HP': 'Himachal Pradesh',
}

/** Divisions whose Natural Earth Wikidata item is another place's, or missing: the right one. */
export const ASIA_WIKIDATA_ITEM = {
  'TW-TXG': 'Q245023', // Taichung (Natural Earth gives it none)
  'AF-DAY': '', 'AF-PAN': '', // Natural Earth gives them Uruzgan's and Parwan's: found by ISO code instead
}

/** Division ids whose code in the app's own lists (src/data/challenges.ts)
 *  differs: the key of its English name (its translations) and of its flag
 *  there ('' for none: the app's code is another division's). */
export const ASIA_APP_CODE = {
  'SY-DI': 'sy-dm', 'LB-JA': 'lb-jn',
  'PS-BTH': 'ps-bt', 'PS-DEB': 'ps-dc', 'PS-GZA': 'ps-gz', 'PS-HBN': 'ps-hb', 'PS-JEM': 'ps-jm', 'PS-JEN': 'ps-jn', 'PS-JRH': 'ps-jr', 'PS-KYS': 'ps-ky',
  'PS-NBS': 'ps-nb', 'PS-NGZ': 'ps-ng', 'PS-QQA': 'ps-ql', 'PS-RBH': 'ps-rh', 'PS-RFH': 'ps-rf', 'PS-SLT': 'ps-sl', 'PS-TBS': 'ps-tb', 'PS-TKM': 'ps-tl',
  'IQ-SD': 'iq-sa', 'IQ-TS': 'iq-kr', 'IQ-KR': '',
  'BH-14': 'bh-17', 'BH-15': 'bh-14', 'BH-17': 'bh-15', 'QA-MS': 'qa-sm',
  'OM-BJ': 'om-bs', 'OM-MU': 'om-md', 'OM-SH': 'om-sj', 'OM-SS': 'om-sa', 'OM-ZU': 'om-dh',
  'YE-AM': 'ye-an', 'YE-HD': 'ye-hm', 'YE-HU': 'ye-hd', 'YE-LA': 'ye-lh', 'YE-RA': 'ye-rm', 'YE-SA': 'ye-am', 'YE-SD': 'ye-sa', 'YE-SU': 'ye-so',
  'KZ-10': 'kz-aba', 'KZ-11': 'kz-akm', 'KZ-15': 'kz-akt', 'KZ-19': 'kz-ala', 'KZ-23': 'kz-atr', 'KZ-27': 'kz-wk', 'KZ-31': 'kz-zha', 'KZ-33': 'kz-jet',
  'KZ-35': 'kz-kar', 'KZ-39': 'kz-kos', 'KZ-43': 'kz-kzy', 'KZ-47': 'kz-mng', 'KZ-55': 'kz-pav', 'KZ-59': 'kz-nko', 'KZ-61': 'kz-tur', 'KZ-62': 'kz-uly',
  'KZ-63': 'kz-ek', 'KZ-71': 'kz-ast', 'KZ-75': 'kz-alm', 'KZ-79': 'kz-sky',
  'UZ-JI': 'uz-jz', 'UZ-TO': 'uz-ta', 'UZ-XO': 'uz-kh',
  'KG-GB': 'kg-bish', 'KG-GO': 'kg-osh', 'KG-N': 'kg-go', 'KG-Y': 'kg-n',
  'TJ-KT': 'tj-kh', 'TJ-RA': 'tj-rr', 'TJ-SU': 'tj-sg',
  'IR-01': 'ir-aze', 'IR-02': 'ir-azw', 'IR-03': 'ir-ard', 'IR-04': 'ir-isp', 'IR-05': 'ir-iln', 'IR-06': 'ir-bus', 'IR-08': 'ir-chb', 'IR-10': 'ir-khz',
  'IR-11': 'ir-znj', 'IR-12': 'ir-smn', 'IR-13': 'ir-sbl', 'IR-14': 'ir-frs', 'IR-15': 'ir-krm', 'IR-16': 'ir-krd', 'IR-17': 'ir-ksh', 'IR-18': 'ir-kby',
  'IR-19': 'ir-gln', 'IR-20': 'ir-lor', 'IR-21': 'ir-mzn', 'IR-22': 'ir-mrk', 'IR-23': 'ir-hgb', 'IR-24': 'ir-hmd', 'IR-25': 'ir-yaz', 'IR-26': 'ir-qom',
  'IR-27': 'ir-gls', 'IR-28': 'ir-qzn', 'IR-29': 'ir-khs', 'IR-30': 'ir-khr', 'IR-31': 'ir-khn', 'IRN-3216': 'ir-teh', 'IRN-5490': 'ir-alb',
  'AF-FYB': 'af-fra', 'AF-KDZ': 'af-kun', 'AF-KNR': 'af-kna', 'AF-PIA': 'af-pik', 'AF-PKA': 'af-pkt', 'AF-DAY': 'af-day', 'AF-URU': 'af-ora', 'AF-PAN': 'af-pan', 'AF-PAR': 'af-par',
  'PK-JK': 'pk-aj', 'PK-KP': 'pk-kb', 'IN-CT': 'in-cg', 'IN-DH': 'in-dn',
  'NP-P1': 'np-1', 'NP-P2': 'np-2', 'NP-P3': 'np-3', 'NP-P4': 'np-4', 'NP-P5': 'np-5', 'NP-P6': 'np-6', 'NP-P7': 'np-7',
  'BT-11': 'bt-pa', 'BT-12': 'bt-ch', 'BT-13': 'bt-ha', 'BT-14': 'bt-sm', 'BT-15': 'bt-th', 'BT-21': 'bt-ts', 'BT-22': 'bt-da', 'BT-23': 'bt-pu', 'BT-24': 'bt-wp',
  'BT-31': 'bt-sr', 'BT-32': 'bt-to', 'BT-33': 'bt-bu', 'BT-34': 'bt-zh', 'BT-41': 'bt-tg', 'BT-42': 'bt-mo', 'BT-43': 'bt-pe', 'BT-44': 'bt-lh', 'BT-45': 'bt-sj',
  'BD-E': 'bd-f', 'BD-F': 'bd-g', 'BD-G': 'bd-h', 'BD-H': 'bd-e',
  'MV-00': 'mv-adh', 'MV-01': 'mv-s', 'MV-02': 'mv-aa', 'MV-03': 'mv-lh', 'MV-04': 'mv-v', 'MV-05': 'mv-l', 'MV-07': 'mv-ha', 'MV-08': 'mv-th', 'MV-12': 'mv-m',
  'MV-13': 'mv-r', 'MV-14': 'mv-f', 'MV-17': 'mv-dh', 'MV-20': 'mv-b', 'MV-23': 'mv-hd', 'MV-24': 'mv-sh', 'MV-25': 'mv-no', 'MV-26': 'mv-k', 'MV-27': 'mv-ga',
  'MV-28': 'mv-gd', 'MV-29': 'mv-gn', 'MV-MLE': 'mv-ml',
  'MN-035': 'mn-or', 'MN-037': 'mn-da', 'MN-039': 'mn-kh', 'MN-041': 'mn-kv', 'MN-043': 'mn-kd', 'MN-046': 'mn-uv', 'MN-047': 'mn-to', 'MN-049': 'mn-se',
  'MN-051': 'mn-su', 'MN-053': 'mn-og', 'MN-055': 'mn-ov', 'MN-057': 'mn-za', 'MN-059': 'mn-dz', 'MN-061': 'mn-do', 'MN-063': 'mn-dg', 'MN-064': 'mn-gs',
  'MN-065': 'mn-ga', 'MN-067': 'mn-bu', 'MN-069': 'mn-bk', 'MN-071': 'mn-bh', 'MN-073': 'mn-ar', 'MN-1': 'mn-ub',
  'KP-01': 'kp-py', 'KP-02': 'kp-ns', 'KP-03': 'kp-nb', 'KP-04': 'kp-ch', 'KP-05': 'kp-hz', 'KP-06': 'kp-hw', 'KP-07': 'kp-ka', 'KP-08': 'kp-hn', 'KP-09': 'kp-hb',
  'KP-10': 'kp-ry', 'KP-13': 'kp-ra',
  'KR-26': 'kr-21', 'KR-27': 'kr-22', 'KR-28': 'kr-23', 'KR-29': 'kr-24', 'KR-30': 'kr-25', 'KR-31': 'kr-26',
  'MM-01': 'mm-sa', 'MM-02': 'mm-ba', 'MM-03': 'mm-ma', 'MM-04': 'mm-md', 'MM-05': 'mm-ta', 'MM-06': 'mm-ya', 'MM-07': 'mm-ay', 'MM-11': 'mm-ka', 'MM-12': 'mm-kah',
  'MM-13': 'mm-kn', 'MM-14': 'mm-ch', 'MM-15': 'mm-mo', 'MM-16': 'mm-ra', 'MM-17': 'mm-sh', 'MM-18': 'mm-np',
  'TH-10': 'th-bk2', 'TH-11': 'th-sb', 'TH-12': 'th-nb2', 'TH-13': 'th-pt', 'TH-14': 'th-ay', 'TH-15': 'th-an', 'TH-16': 'th-lb', 'TH-17': 'th-sg', 'TH-18': 'th-cn',
  'TH-19': 'th-sr', 'TH-20': 'th-cb', 'TH-21': 'th-ry', 'TH-22': 'th-ct', 'TH-23': 'th-tr', 'TH-24': 'th-cc', 'TH-25': 'th-pi', 'TH-26': 'th-ny', 'TH-27': 'th-sk2',
  'TH-30': 'th-nr', 'TH-31': 'th-br', 'TH-32': 'th-su', 'TH-33': 'th-sk', 'TH-34': 'th-ub', 'TH-35': 'th-ys', 'TH-36': 'th-cp', 'TH-37': 'th-ac', 'TH-38': 'th-bk',
  'TH-39': 'th-nb', 'TH-40': 'th-ke', 'TH-41': 'th-ud', 'TH-42': 'th-le', 'TH-43': 'th-nk', 'TH-44': 'th-mk', 'TH-45': 'th-re', 'TH-46': 'th-kn', 'TH-47': 'th-sn',
  'TH-48': 'th-np', 'TH-49': 'th-md', 'TH-50': 'th-cm', 'TH-51': 'th-lp', 'TH-52': 'th-lg', 'TH-53': 'th-ut', 'TH-54': 'th-pr', 'TH-55': 'th-nn', 'TH-56': 'th-py',
  'TH-57': 'th-cr', 'TH-58': 'th-ms', 'TH-60': 'th-nw', 'TH-61': 'th-utn', 'TH-62': 'th-kp', 'TH-63': 'th-tk', 'TH-64': 'th-skt', 'TH-65': 'th-pl', 'TH-66': 'th-pc',
  'TH-67': 'th-pk', 'TH-70': 'th-rb', 'TH-71': 'th-kj', 'TH-72': 'th-sp', 'TH-73': 'th-npm', 'TH-74': 'th-sm', 'TH-75': 'th-ss', 'TH-76': 'th-pb', 'TH-77': 'th-pkk',
  'TH-80': 'th-nst', 'TH-81': 'th-kb', 'TH-82': 'th-png', 'TH-83': 'th-phu', 'TH-84': 'th-srth', 'TH-85': 'th-rn', 'TH-86': 'th-ch', 'TH-90': 'th-so', 'TH-91': 'th-st',
  'TH-92': 'th-tg', 'TH-93': 'th-phg', 'TH-94': 'th-pn', 'TH-95': 'th-yl', 'TH-96': 'th-nw2',
  'LA-HO': 'la-hu', 'LA-LM': 'la-lu', 'LA-OU': 'la-og', 'LA-XS': 'la-xk',
  'KH-9': 'kh-10', 'KH-10': 'kh-11', 'KH-11': 'kh-12', 'KH-12': 'kh-15', 'KH-13': 'kh-17', 'KH-14': 'kh-18', 'KH-15': 'kh-19', 'KH-16': 'kh-20', 'KH-17': 'kh-21',
  'KH-18': 'kh-16', 'KH-19': 'kh-22', 'KH-20': 'kh-23', 'KH-21': 'kh-24', 'KH-22': 'kh-13', 'KH-23': 'kh-9', 'KH-24': 'kh-14',
  VN01: 'vn-hn', VN04: 'vn-cb', VN08: 'vn-tq', VN11: 'vn-db', VN12: 'vn-lc', VN14: 'vn-sl', VN15: 'vn-lk', VN19: 'vn-tn', VN20: 'vn-ls',
  VN22: 'vn-qn', VN24: 'vn-bn', VN25: 'vn-pt', VN31: 'vn-hp', VN33: 'vn-hy', VN37: 'vn-nb', VN38: 'vn-th', VN40: 'vn-na', VN42: 'vn-ht',
  VN44: 'vn-qt', VN46: 'vn-hue', VN48: 'vn-dn', VN51: 'vn-qng', VN52: 'vn-gl', VN56: 'vn-kh', VN66: 'vn-dl', VN68: 'vn-ld', VN75: 'vn-dna',
  VN79: 'vn-sg', VN80: 'vn-ty', VN82: 'vn-dt', VN86: 'vn-vl', VN91: 'vn-ag', VN92: 'vn-ct', VN96: 'vn-cm',
  'MY-01': 'my-jh', 'MY-02': 'my-kd', 'MY-03': 'my-kn', 'MY-04': 'my-me', 'MY-05': 'my-ns', 'MY-06': 'my-ph', 'MY-07': 'my-py', 'MY-08': 'my-pk', 'MY-09': 'my-pl',
  'MY-10': 'my-sb2', 'MY-11': 'my-tr', 'MY-12': 'my-sa', 'MY-13': 'my-sw', 'MY-14': 'my-kl', 'MY-15': 'my-lb', 'MY-16': 'my-pu',
  'SG-01': 'sg-ce', 'SG-02': 'sg-ne', 'SG-03': 'sg-nw', 'SG-04': 'sg-se', 'SG-05': 'sg-sw',
  'ID-PD': 'id-pw', 'TL-MF': 'tl-mn', 'TL-MT': 'tl-ma',
  'PH-00': 'ph-ncr', 'PH-01': 'ph-1', 'PH-02': 'ph-2', 'PH-03': 'ph-3', 'PH-05': 'ph-5', 'PH-06': 'ph-6', 'PH-07': 'ph-7', 'PH-08': 'ph-8', 'PH-09': 'ph-9',
  'PH-15': 'ph-car', 'PH-40': 'ph-4a', 'PH-41': 'ph-4b', PH18: 'ph-nir', PH19: 'ph-bm',
}

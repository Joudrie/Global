// What's new on Globalio, newest first. Shown on /whats-new/ and in the app's
// "Last updated" line. Add an entry whenever a change ships to players.
export interface ChangelogEntry {
  date: string; title: string; items: string[]
  /** Kept out of Today's "New this week" line (a feature since taken out); still listed in the notes. */
  quiet?: true
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2027-01-01",
    title: "Flag Map shows you where to tap",
    items: [
      "A short hint at the top of Flag Map: tap a country to look inside, then tap one of its subdivisions.",
    ],
  },
  {
    date: "2027-01-01",
    title: "Flag Map, one tap away",
    items: [
      "A blue globe in the middle of the bottom bar opens Flag Map from anywhere in the app.",
    ],
  },
  {
    date: "2027-01-01",
    title: "Flag Map: Western Sahara gets a flag",
    items: [
      "Western Sahara on Flag Map now shows the flag of the Sahrawi Arab Democratic Republic in place of plain land. Its place card notes that the territory is disputed: Morocco controls most of it, and both claim it.",
    ],
  },
  {
    date: "2027-01-01",
    title: "Any flag as your profile picture",
    items: [
      "Your profile picture can now be any flag in the Codex: a state, a city, an identity flag and more. In Edit profile, under Picture, tap Search every flag in the Codex.",
    ],
  },
  {
    date: "2026-12-31",
    title: "Flag Map: Antarctica gets a flag",
    items: [
      "Antarctica on Flag Map now flies Graham Bartram's 1996 flag, a white map of the continent on blue, in place of plain land. Thanks to Sam for asking.",
    ],
  },
  {
    date: "2026-12-16",
    title: "Support Globalio",
    items: [
      "Globalio is free and stays free. If you'd like to help keep it running, there's now a Support Globalio link (Ko-fi) on the You tab, in Settings, at the bottom of Today, in Today's carousel and on the About page. Flag of the Day now shows the country's enamel pin.",
    ],
  },
  {
    date: "2026-12-15",
    title: "Poster Maker: edit right on the poster",
    items: [
      "Tap any flag on the poster preview to remove it, or to move it: tap Move, then the flag it should go before. Undo brings back the last change.",
    ],
  },
  {
    date: "2026-12-15",
    title: "A new look: a simpler top bar, a faster Play page, and everything moves",
    items: [
      "The top bar is simpler: tap the Globalio logo to go to Today, tap your streak for the Daily Expedition. Language and Settings are now on your profile.",
      "Play is one page you can scan: pick a category from the chips, three games to a row, and Surprise me next to the search.",
      "Every game's poster now moves in its own way, one at a time as you scroll.",
      "On Today, each carousel slide plays a small scene, and Flag Map's banner is a map of the world in flags that keeps turning.",
    ],
  },
  {
    date: "2026-12-15",
    title: "Codex: subdivisions always show their squares",
    items: [
      "In a country's Codex entry, Subdivisions is the same grid of squares everywhere. Regions without a flag keep their square, marked \"No flag\", in place of a plain list of names.",
    ],
  },
  {
    date: "2026-12-15",
    title: "A cleaner Today screen",
    items: [
      "Today fits more on one screen: a shorter carousel, Flag Map with its own banner and a turning globe, and Flag Gacha and Daily Dig right below.",
      "Flag Studio's card shows a flag being made: the pointer recolors a stripe and drags the star into place.",
      "On Play, some game posters now move: Real or Bot, GeoPaint, Flag Fusion and Flag Studio.",
    ],
  },
  {
    date: "2026-12-14",
    title: "Flag Gacha: every flag is now a 3D pin",
    items: [
      "Each pull is now an enamel pin of a country's flag, in its real proportions: a metal frame, raised metal lines and glossy enamel, and Nepal's pin is cut to Nepal's shape. The pull charges up face down, spins round and lands with a shine.",
      "Open any pin in your collection and drag it to turn it over in 3D.",
      "A new look for all of Flag Gacha: night blue and gold, with the pin centre stage. After a pull, its name appears a moment after it lands, then its fact.",
      "Flag Gacha's card on Today is now a little display case, with pins slowly turning on it: each half turn shows a new flag.",
      "Pulls are national flags for now, and rarity is gone: every flag counts the same. Regional flags you collected (US states, Japanese prefectures and the rest) are stored safely and come back once their pins are made. Set badges you earned stay earned.",
    ],
  },
  {
    date: "2026-12-14",
    title: "Your flags on your profile",
    items: [
      "Show up to three flags next to your name: your country, your state, your city, your fraternity or sorority, any flag in the Codex. Choose them in Edit profile under Your flags, and put them in the order you like.",
      "Not signed in? Your profile now has a Sign in button right under your name. An account keeps your progress, your flags and your Flag Gacha pulls on every device.",
      "Flag Gacha reminds you, at most once a day after a pull, that your pulls are only saved on this device until you sign in. Tap Not now to hide it for a week.",
    ],
  },
  {
    date: "2026-12-14",
    title: "New: Poster Maker",
    items: [
      "Lay out flags as a poster to print: pick a ready-made set (the flags of Europe, US states, Nordic crosses and more) or choose your own from the whole Codex, then download a print-size PNG or PDF. Find it in the menu under Flag Identifier, or on Play next to Flag Studio.",
      "Styles in one tap (Modern, Vintage chart, Spectrum, Classroom), grid, circle or banded layouts, twelve backgrounds with optional paper textures, and up to 500 flags. Flags come in a sensible order by type; drag, type a new place or rename any flag, and remove duplicates in one tap.",
      "Flags with a Nazi swastika can't be added to a poster.",
    ],
  },
  {
    date: "2026-12-14",
    title: "Greek Life: five flags drawn for the Codex",
    items: [
      "Phi Delta Theta, Sigma Phi Epsilon, Delta Tau Delta, Tau Kappa Epsilon and Zeta Beta Tau now show their flags. These flags are only stripes, stars and letters, so Globalio drew them from the real ones; each says it was drawn here.",
    ],
  },
  {
    date: "2026-12-14",
    title: "Greek Life: three more flags",
    items: [
      "Omega Delta Phi's flag now shows in the Codex, and two fraternities join Greek Life with their flags: Kappa Kappa Psi, the honorary band fraternity, and Epsilon Tau Pi, the fraternity for Eagle Scouts.",
      "Most fraternity and sorority flags on Wikipedia are trademarked images used under fair use, so they can't be shown here. Those rows keep describing the flag in words.",
    ],
  },
  {
    date: "2026-12-14",
    title: "New daily game: Daily Dig",
    items: [
      "Five questions a day, each with many right answers: a flag with a star, a capital that isn't its country's biggest city, a flag from the Codex. The rarer your answer, the more it scores and the deeper your drill digs towards the Earth's core.",
      "30 seconds and two tries a question. Reach the inner core to join the Inner Core Club, then share a picture of your dig.",
      "Your profile flag rides the drill in a miner's helmet; choose any Codex flag or your own picture instead. Find it in Today's Daily rituals and on Play.",
    ],
  },
  {
    date: "2026-12-11",
    title: "Codex: Flag Proposals and Greek Life",
    items: [
      "Flag Proposals: 188 national flags that were proposed but never adopted, from 23 countries. New Zealand's silver fern finalists, Red Peak and the laser kiwi, Canada's Pearson Pennant, Fiji's 2015 shortlist, four flags for Antarctica and more, oldest first.",
      "Greek Life: 48 fraternities and 34 sororities, each with its Greek letters and founding year. Where no free image of its flag exists yet, the row describes the flag in words or gives its colors.",
      "Both are in the Codex search, the Mega Codex and the menu.",
    ],
  },
  {
    date: "2026-12-11",
    title: "Caliphates, sultanates and dynasties in the Codex",
    items: [
      "10 more caliphates, sultanates, dynasties and empires in Extinct & Former States: the Almohad Caliphate, the Marinid and Saadi sultanates of Morocco, the Ahmadnagar Sultanate, the Aq Qoyunlu, the Timurid Empire, the Yuan dynasty, the Caucasian Imamate, Yettishar and the Sasanian Empire.",
      "Only flags with a source made it in. Where all we have is a banner, a reconstruction or a medieval map's drawing, the note says so. The Marinid entry shows a real banner from 1340.",
      "Search finds them by their other names too: \"Almohads\", \"Timurids\", \"Sassanid\", \"Kashgaria\".",
    ],
  },
  {
    date: "2026-12-11",
    title: "More Russian Civil War states in the Codex",
    items: [
      "19 more states and movements from the Russian Civil War now have their flags in the Codex, each with what it was and when: the United Baltic Duchy, the Estonian Workers' Commune, the Iskolat and the Latvian Socialist Soviet Republic, the Republic of Perloja, the Kholodny Yar Republic, the Ukrainian People's Republic of Soviets, the Crimean Regional Government, Bashkurdistan, the Urals' provisional government, North Ingria, the Karelian republics of Uhtua and Olonets and their united government, the Republic of Aras, the Baku Commune, the Centrocaspian Dictatorship, the Tungus Republic and the Basmachi movement.",
      "Find them under Extinct & Former States, in the Codex search and on the Mega Codex wall.",
    ],
  },
  {
    date: "2026-12-11",
    title: "About: meet the person behind Globalio",
    items: [
      "The About page now opens with Sean's story and photo: why flags matter to him, why he built Globalio, and how to tell him what to add or fix.",
    ],
  },
  {
    date: "2026-12-11",
    title: "Codex: one look for every list, and every former state dated",
    items: [
      "The Mega Codex button now sits at the top of the Codex, above the search.",
      "Every former state in Extinct & Former States, and under each country's Predecessor & Related States, now says in one line what it was and when it existed: \"Short-lived European republic, 1918\", \"German grand duchy, 1806–1918\".",
      "Former U.S. State Flags is a list like the rest of the Codex: one row per state with today's flag, opening to its earlier flags, oldest first.",
      "Every list in the Codex now uses the same rows and flag bullets, including subdivisions, territories and the UK's nations inside a country's entry. City Flags lists the countries with the most city flags first.",
    ],
  },
  {
    date: "2026-12-11",
    title: "A menu with your favorites",
    items: [
      "Tap ☰ at the top left for a menu of everything in Globalio: Flag Map, every game, every section of the Codex and the rest of the app.",
      "Star the ones you use most and they sit at the top of the menu, one tap away. Stars match the favorites on Play.",
    ],
  },
  {
    date: "2026-12-11",
    title: "Cleaner credits and a welcome that stays dismissed",
    items: [
      "Picture credits are one small \"Source\" button now. Tap it for the article, the image, its author and its license, all still linked: in the Codex's coats of arms, cities, towns and former state flags, on Flag Map's place cards, in Whose Arms? and in Flag Studio.",
      "The welcome now opens in front of the page on your first visit, not at the top of Today. Skip it (or tap outside it) and it's gone for good on that device, and it never covers a link to a game.",
      "Your progress is safer on your device: Globalio keeps a second copy of it in your browser and asks the browser to keep it, so a cleared save comes back, and so does your sign-in.",
    ],
  },
  {
    date: "2026-12-10",
    title: "Globalio po polsku",
    items: [
      "Globalio now speaks Polish: every game, the Codex, Flag Map and the country facts and tips. Phones set to Polish open in Polish, and country names take the form each sentence needs (flaga Węgier, na Kubie, we Francji).",
      "Typed answers accept Polish or English, with or without Polish letters (Węgry = Wegry, Łotwa = Lotwa, Wybrzeże Kości Słoniowej = Wybrzeze Kosci Sloniowej), plus the names people use: Holandia or Niderlandy, Wielka Brytania or Zjednoczone Królestwo, Czechy.",
    ],
  },
  {
    date: "2026-12-10",
    title: "Globalio in italiano",
    items: [
      "Globalio now speaks Italian: every game, the Codex, Flag Map and the country facts and tips. Phones set to Italian open in Italian, with your country's flag on the language button (Italy, Switzerland, San Marino, the Vatican).",
      "Typed answers accept Italian or English, with or without accents, with either apostrophe (Città del Vaticano = Citta del Vaticano, Costa d’Avorio = Costa d'Avorio), plus the names people use: Olanda, USA, Inghilterra.",
      "Small fixes for every language: the difficulty buttons in Abroad, Native Names, Spoken Here, Whose Arms? and Flag Fusion keep their words whole on small phones, and the Codex's search bar no longer pushes its clear button off the screen.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Mega Codex: search every flag",
    items: [
      "The Mega Codex, the wall of every flag in Globalio, now has a search bar. Type two letters and the wall gives way to the flags that match: countries, states and provinces, historical and identity flags, cities, counties and towns.",
      "Names that start with what you type come first, then names with a word that starts with it. Accents don't matter: \"zur\" finds Zürich and \"lodz\" finds Łódź. Tap a result to read about it, as on the wall.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Puerto Rico, Luxembourg and the French Caribbean open up",
    items: [
      "Places Flag Map drew as one piece now open when you tap them: Puerto Rico to its 78 municipios, Luxembourg to its 100 communes, Guam to its 19 villages, and Guadeloupe, Martinique, French Guiana, Réunion and Mayotte to their communes.",
      "73 of Puerto Rico's municipios fly their own flag, from Mayagüez and Bayamón to Vieques and Culebra, and they're in the Codex's Counties & Towns too. Flags that carry the town's name, or are only its arms on white, are left out.",
      "Belarus's Minsk Region and the city of Minsk now carry the right names on Flag Map: the region had been labeled as the city.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Hungary, Slovakia, Croatia, Romania, Bulgaria and Serbia go local",
    items: [
      "Six more countries on Flag Map now open to the level below their counties and regions: Hungary's 3,155 towns and villages with Budapest's 23 districts, Slovakia's 2,890 municipalities with the boroughs of Bratislava and Košice, Croatia's 556 towns and municipalities, Romania's 3,179 communes, towns and municipalities with Bucharest's six sectors, Bulgaria's 265 municipalities and Serbia's 168 municipalities and cities.",
      "4,514 of them fly their own flag: 2,692 in Slovakia, where nearly every village has its swallow-tailed stripes, 739 in Hungary, from Szeged, Debrecen and Székesfehérvár to hundreds of villages, 85 in Bulgaria, 53 in Croatia, from Rijeka and Osijek to most of Istria, 13 in Romania and 10 in Serbia, half of them Belgrade's. Flags that are only the coat of arms on white, or carry the town's name across them, are left out.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Russia, Ukraine and eastern Europe go deeper",
    items: [
      "Russia's federal subjects on Flag Map now open to their 2,327 municipal districts and urban okrugs, and 1,614 of them fly a flag: from Kaliningrad to Chukotka, bears, elk, sables and wheat sheaves by the hundred.",
      "Ukraine's oblasts open to their 1,466 hromadas, the communities of the 2020 reform, and Crimea to its 297 village and town councils; 82 hromadas fly a flag. Belarus's regions open to its 118 districts, 108 of them flagged, and Bosnia and Herzegovina's cantons, Republika Srpska and Brčko District to 142 municipalities and cities, 10 with a flag.",
      "Greece (330 municipalities, Thessaloniki's flag among them), Cyprus (610 municipalities and communities), Ireland (101 municipal districts) and Iceland (62 municipalities) open one level further too, though their towns use coats of arms rather than flags.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: towns and districts across Asia",
    items: [
      "37 countries in Asia and the Middle East on Flag Map now open one level further, to 12,974 places in all. The Philippines' provinces open to their 1,639 cities and municipalities, Indonesia's provinces to 516 regencies and cities, and South Korea's provinces and big cities to 228 cities, counties and districts.",
      "Turkey opens to its 973 districts, Thailand to 928, India to 699 and China to its 354 prefectures, Taiwan to 364 townships and Vietnam to its 3,317 communes and wards, as its new two-tier government has them, with Iraq, Georgia, Kazakhstan, Uzbekistan, Malaysia and more from Afghanistan to Yemen.",
      "483 of these places fly their own flag: 324 Philippine towns, among them Vigan, Calbayog and Dipolog, 84 Indonesian regencies and cities from Banda Aceh to Surabaya, 44 Georgian municipalities, 24 Malaysian districts in Johor, Kelantan and Terengganu, and Dongducheon in South Korea.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: South America's municipalities and cantons",
    items: [
      "Six more South American countries on Flag Map now open one level further: Chile's regions to their 345 communes, Peru's departments to 194 provinces, Ecuador's provinces to 221 cantons, Venezuela's states to 333 municipalities, Bolivia's departments to 342 municipalities and Paraguay's departments to 260 districts, with their official names.",
      "735 of them fly their own flag: 230 Venezuelan municipalities, from Maracaibo, Valencia and San Cristóbal to Chacao and Baruta; 169 in Bolivia, among them El Alto, Potosí, Uyuni and Santa Cruz de la Sierra; 163 Ecuadorian cantons, Quito and Cuenca among them; 82 Chilean communes, from Santiago and Valparaíso to Rapa Nui; 68 Peruvian provinces and 23 Paraguayan districts.",
      "Ecuador's Napo and Tungurahua had each other's names and flags on the map; they are the right way round now.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Central America, the Caribbean and Oceania go a level deeper",
    items: [
      "Central America on Flag Map now opens from its departments and provinces to the places inside them: Guatemala's 340 municipalities, Honduras's 298, El Salvador's 262 districts, Nicaragua's 153 municipalities, Costa Rica's 83 cantons and Panama's 75 districts. In the Caribbean, Cuba opens to its 167 municipalities, the Dominican Republic to 153 and Haiti to its 42 arrondissements; Suriname to its 62 resorts.",
      "In Oceania, Australia's states open to their 543 local government areas and New Zealand's regions to their districts and cities, Auckland to its 21 local boards; Papua New Guinea to its 85 districts, Fiji to its 14 provinces, and Micronesia, Vanuatu, Tonga and Palau to their municipalities, area councils, districts and hamlets.",
      "151 of these fly their own flag: 75 of Costa Rica's cantons, from San José and Cartago to Limón's Talamanca, 20 Guatemalan towns, Quetzaltenango and Huehuetenango among them, 17 in Honduras, San Pedro Sula, Danlí and Juticalpa included, and Bayamo, Santa Clara, Cienfuegos and Trinidad in Cuba. Australia adds Melbourne, Brisbane, Adelaide and Launceston, and New Zealand Hastings.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: municipalities of the Nordic and Baltic countries",
    items: [
      "Sweden, Norway, Denmark, Finland and Estonia on Flag Map now open, county by county or region by region, to their municipalities: Sweden's 290 kommuner, Norway's 357 kommuner (Sámi and Kven names included), Denmark's 98 kommuner, mainland Finland's 292 kunnat and Estonia's 78 omavalitsused, from each country's own statistics or mapping office. Latvia's 119 municipalities open to their 589 parishes and towns.",
      "Norway's municipalities nearly all fly a banner of their arms, and 305 of them are on the map, from Bergen, Trondheim and Stavanger to Tromsø and Bodø. Estonia has 76, Tallinn, Tartu, Pärnu and Narva among them; Latvia 68, among them Cēsis, Sigulda, Kuldīga and Talsi; Finland 25, from Helsinki and Turku to Tampere, Oulu and Vaasa; Sweden 12, among them Kalmar and Täby; and Denmark 3: Ærø, Horsens and Frederikssund. The rest use only their coat of arms, so they show none.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: districts across Africa",
    items: [
      "36 African countries on Flag Map now open one level further, from their regions, provinces and states to the districts inside them: 3,898 in all, among them Nigeria's 774 local government areas, Kenya's 290 constituencies, Ghana's 260 districts, DR Congo's and Sudan's 188 each, Tanzania's 170 and South Africa's 52 district municipalities.",
      "Few African districts fly a flag of their own, so most are plain shapes to explore, but 9 do: Lobito in Angola, Lubumbashi, Kumasi, Harare, Berbera and Borama in Somaliland, and Água Grande, Cantagalo and Lobata on São Tomé.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Czech districts and towns",
    items: [
      "Every Czech region on Flag Map now opens to its districts, and each district to its towns and villages: 76 districts and 6,256 municipalities, with their official names, from ČÚZK's maps. Prague opens to its 57 city districts, from Praha 1 to Praha-Zbraslav.",
      "Czech towns and villages very often have flags of their own, and 5,648 of them fly theirs, as do Brno and 56 of Prague's city districts: České Budějovice, Ostrava, Plzeň, Olomouc, Hradec Králové, Znojmo and thousands more.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Italy's comuni",
    items: [
      "Every Italian province on Flag Map now opens to its comuni: all 7,896 of them, with their official names, from ISTAT's maps. The Aosta Valley, a region that is one province, opens straight to its 74 comuni.",
      "554 comuni fly their own flag: Rome, Milan, Naples, Turin, Palermo, Genoa, Florence, Bologna, Venice, Bari and many more. Most Italian towns carry a gonfalone, a tall ceremonial banner, rather than a flag, so those show none.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Belgium's municipalities",
    items: [
      "Every Belgian province on Flag Map now opens to its arrondissements, and each arrondissement to its municipalities: all 565, with their official names, as the mergers of January 1, 2025, left them, drawn from Statbel's maps. Walloon Brabant and the Brussels-Capital Region open straight to their municipalities.",
      "505 of them fly their own flag, from Antwerpen, Gent, Brugge and Leuven to Liège, Eupen and the 19 municipalities of Brussels, and new ones for Lokeren, Pajottegem and Tongeren-Borgloon after their mergers.",
      "Brussels is on the map too: the Brussels-Capital Region, missing before, now sits in the middle of Flemish Brabant with its own flag.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Codex: Counties & Towns",
    items: [
      "The Codex has a new section, Counties & Towns, between Extinct & Former States and City Flags: every country where Flag Map goes below its states and provinces, by continent, down to its counties, districts, municipalities and towns, in the Codex's usual rows with each place's flag first.",
      "That is 18,351 local flags from 16 countries so far, from the US, Canada and Mexico to Germany, Spain, Portugal and Poland. The Codex's search finds those places too, \"Show on Flag Map\" takes you straight to one, and the Mega Codex now shows their flags as well.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Argentina's departments and partidos",
    items: [
      "Every Argentine province on Flag Map now opens to the level below, 527 places in all with their official names, from the maps of Argentina's Instituto Geográfico Nacional: 377 departments, Buenos Aires Province's 135 partidos and the 15 comunas of the city of Buenos Aires.",
      "35 of them fly their own flag, among them La Matanza, La Plata, Quilmes, Bahía Blanca and Olavarría, Mendoza's San Rafael and General Alvear, and Santa Fe's General López.",
    ],
  },
  {
    date: "2026-12-08",
    quiet: true,
    title: "Flag Map guide: the globe and every town level",
    items: [
      "The Flag Map page now explains the 3D globe and the Map / Globe switch, how each flag is fitted to its land, and how deep every country goes, with the real counts: from the 33,541 US towns and cities to Portugal's 3,259 parishes.",
      "It has screenshots of the globe and of a German district's town flags, and says where the maps and flags come from and how to report a wrong one.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Portugal's municipalities and parishes",
    items: [
      "Every Portuguese district, the Azores and Madeira on Flag Map now open to their municipalities, all 308 of them, each in its own flag, and each municipality to its parishes: 3,259 in all, the ones restored in 2025 among them, from the official administrative map of Portugal (DGT's CAOP).",
      "151 parishes fly their own flag too, among them many around Braga, Guimarães and Paços de Ferreira, and the Azores and Madeira now show their regional flags.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Colombia's municipalities",
    items: [
      "Every Colombian department on Flag Map now opens to its towns: 1,103 municipalities with their official names, from IGAC's maps, and the 18 áreas no municipalizadas of Amazonas, Guainía and Vaupés. Bogotá is a district of its own.",
      "Colombian towns love their flags: 1,054 municipalities fly theirs, from Medellín, Cali, Barranquilla, Cartagena and Bucaramanga to the smallest villages of Boyacá and Cundinamarca.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Poland's counties and communes",
    items: [
      "Every Polish voivodeship on Flag Map now opens to its 380 counties (powiaty), and each county to its communes (gminy), 2,479 in all, with their official Polish names, from the State Register of Borders kept by Poland's Head Office of Geodesy and Cartography. The 66 cities that are counties of their own, like Warsaw, Kraków and Łódź, are one commune each, so they open no further.",
      "343 of the counties and 1,002 communes fly their own flags: Warsaw, Kraków, Łódź, Wrocław, Gdańsk, Szczecin, Katowice, the Hel peninsula's towns and many more.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Austria's districts and towns",
    items: [
      "Every Austrian state on Flag Map now opens to its districts, and each district to its towns and villages: 116 districts and 2,077 municipalities, with their official names, from Statistik Austria's maps. Vienna opens to its 23 Bezirke.",
      "Cities with their own statute, like Graz, Linz, Salzburg and Innsbruck, are districts of their own. Towns with a flag or hanging banner fly it: Graz, Innsbruck, Salzburg, Eisenstadt, Wiener Neustadt, Kitzbühel, Kapfenberg and more.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: France's communes",
    items: [
      "Every département of mainland France and Corsica on Flag Map now opens to its communes: all 34,746 of them, with their official names, from IGN's maps. Paris, Lyon and Marseille are one commune each, as the law has them.",
      "Most French communes use a coat of arms rather than a flag, so only those with a real flag show one: 242 of them, among them Marseille, Strasbourg, Nantes, Rennes, Brest, Dijon, Metz, Toulon and Ajaccio.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Spain's municipalities",
    items: [
      "Every Spanish province on Flag Map now opens to its municipalities, all 8,132 of them, with thousands in their own flags: Madrid, Barcelona, Valencia, Seville, Zaragoza, Málaga, Bilbao, Palma and villages across the country.",
      "Communities that are one province, like Madrid, Navarre or the Balearic Islands, go straight to their municipalities. The boundaries come from Spain's Instituto Geográfico Nacional.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Mexico's municipalities",
    items: [
      "Every Mexican state on Flag Map now opens to its municipalities, and Mexico City to its 16 boroughs: all 2,478, with their official Spanish names, from INEGI's maps.",
      "Most Mexican municipalities use a coat of arms rather than a flag, so only those with a real flag show one: Guadalajara, Zapopan, San Pedro Tlaquepaque, León, Morelia, Chihuahua and a few more.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: Germany's districts and towns",
    items: [
      "Every German state on Flag Map now opens to its districts, the Landkreise and the cities that are districts of their own, and each Landkreis to its towns and villages: 399 districts and more than 10,800 municipalities, from the Federal Agency for Cartography and Geodesy's maps.",
      "396 of the districts and about 1,500 towns fly their own flags, hanging banners included: Munich, Cologne, Frankfurt am Main, Stuttgart, Düsseldorf, Leipzig, Dresden, Hanover, Nuremberg and many more. Berlin and Hamburg are cities and states at once, so they stay one place.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: the UK's counties and districts",
    items: [
      "Tap England on the Flag Map and you now get its 48 counties as people know them, 43 of them in their own flags: Cornwall's St Piran's cross, Kent's white horse, Devon, Lancashire, the Sussexes and more. Tap a county for its districts and boroughs, like Birmingham, Lincoln and St Albans.",
      "Scotland shows its 32 council areas, Wales its 22 counties and county boroughs, and Northern Ireland its 11 districts, with Belfast in its flag. Today's boundaries come from the Office for National Statistics.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: towns and cities in every U.S. state",
    items: [
      "Every U.S. county on Flag Map now opens to its towns and cities, across the country and not just New England: about 33,000 places, more than 800 of them in their own flags (Austin, Chicago, Philadelphia, Cleveland and many more).",
      "Where towns and townships are local governments (New York, Pennsylvania, New Jersey and the Midwest), a county shows them, with any city that has its own flag on top. Elsewhere it shows its cities, towns and villages, and the land between them is marked as unincorporated.",
    ],
  },
  {
    date: "2026-12-08",
    title: "Flag Map: 63 more Canadian town and region flags",
    items: [
      "Canada's towns, cities and regions on the Flag Map now show 173 flags, up from 110: Calgary, Mississauga, Gatineau, Saguenay, Sherbrooke, Fredericton, Whistler and dozens more, and the regions of Peel and Metro Vancouver.",
      "Toronto keeps its flag when you tap down to the city itself.",
    ],
  },
  {
    date: "2026-12-07",
    title: "Flag Map: every level on the globe",
    items: [
      "Tap a country on the Flag Map globe and it now zooms in on the globe itself, with its states, provinces and regions drawn on it in their flags, and deeper still to counties, towns and municipalities. Back or the path at the top zooms back out.",
      "Flags sit upright and centered on their land on the globe, even near the poles: Russia, Canada and Greenland no longer look skewed.",
      "A new Map / Globe switch next to Fill / Label puts the flat map back at any level, on the same place. Your phone remembers which you picked.",
      "Smoother zooming: pinch zooms around your fingers, a mouse wheel glides, and a flick no longer coasts on after you've stopped.",
    ],
  },
  {
    date: "2026-12-07",
    title: "Flag Map: the world on a globe",
    items: [
      "Flag Map's first screen is now a globe of flags. It turns slowly until you touch it; drag to spin it, pinch to zoom, and tap a country to go into its states, provinces and towns.",
    ],
  },
  {
    date: "2026-12-07",
    title: "Flag Map on Today",
    items: [
      "Today's slides have a new one for Flag Map: a little globe of the world in flags turns slowly beside it, every country in its own. Tap it to open Flag Map.",
    ],
  },
  {
    date: "2026-12-06",
    title: "A simpler Today screen",
    items: [
      "Today is shorter: the rows of links at the top and bottom are gone, and About Globalio is now two sentences at the very end, with the privacy, terms and contact links under it.",
    ],
  },
  {
    date: "2026-12-06",
    title: "Flag pages: flags on every list, clearer games page",
    items: [
      "The historical and identity flag pages show every entry with its flag and dates, starting with three states that barely lasted a year, and every list of flags has links to jump straight to a region or category.",
      "The country flags page has bigger flags, a box to find a country as you type, and the flags people mix up most. The Codex shows four flags from each of its sections.",
      "The games page starts with the daily puzzles, sorts the rest under plain headings like Maps & borders and History, language & trivia, and shows a picture of every game. A Play button on any page opens the game, and Back takes you straight back to the page.",
      "Each flag guide ends with a button into the game that practices it, and links, buttons and menu items are easier to tap on a phone.",
    ],
  },
  {
    date: "2026-12-06",
    title: "Cleaner, easier-to-read flag pages",
    items: [
      "The flag, guide and game pages are calmer on a phone: smaller, easier text, a one-line menu with More for everything else, and the flag shown first on every country page, followed by a facts box and links to jump to each section.",
    ],
  },
  {
    date: "2026-12-06",
    title: "Flag guides: six in-depth articles",
    items: [
      "A new Flag guides section has six long reads about the world's flags: how to tell apart flags that look alike, why so many flags are red, white and blue and where the other color families came from, the principles of good flag design, how and why national flags change, what the symbols on flags stand for, and a study plan for learning every flag.",
      "Each guide links to the country pages for every flag it mentions and to the games that practice each skill. Find them from the menu on every archive page, the links at the top of Today, and the country pages they cover.",
    ],
  },
  {
    date: "2026-12-06",
    title: "Links to the flag archive at the top of Today",
    items: [
      "A row of links under the welcome card goes straight to the country, historical and identity flag pages, the Codex, every game and About, and About Globalio now sits right after the daily tiles.",
      "The flag maker page has a full guide to designing a flag in Flag Studio: layouts, symbols, colors, the five principles of good flag design, and saving and sharing.",
      "Fixed France's 1790–1794 flag note: that first tricolor had red at the hoist, the reverse of today's.",
    ],
  },
  {
    date: "2026-12-05",
    title: "Deeper pages for every country flag",
    items: [
      "Every country's flag page now tells the full story of its flag: what it looks like and why it matters, more on what its colors and emblems mean (and which meanings are official and which are popular readings), how and when it was adopted and what it replaced, its design details and proportions, and how to tell it from the flags it is most often confused with.",
    ],
  },
  {
    date: "2026-12-05",
    title: "Every game now has a full how-to-play guide",
    items: [
      "Each game's own page, from Flagle to Border Path, now has a full guide: how a game goes step by step, how scoring and saving work, tips from the game's own flags and maps, and what it covers, with worked examples.",
    ],
  },
  {
    date: "2026-12-05",
    title: "About Globalio on the home screen",
    items: [
      "The bottom of Today now has a short, always-open About Globalio section: what the games teach, the flag archive behind them, and links to start reading, from the flags of the world to France, Japan, Brazil, Nepal and South Africa.",
    ],
  },
  {
    date: "2026-12-05",
    title: "Flag Map: thinner borders and a classic flag map look",
    items: [
      "Borders on Flag Map are now faint and thin out as you zoom out, so small countries like the Netherlands, Switzerland, Costa Rica and the Caribbean islands show their flags instead of a dark outline. Zoom in and the borders between states, counties and towns come back.",
      "Flags now sit on the map like a classic flag map. A flag made only of stripes, like Russia's, Germany's or France's, stretches to fill its land, so Russia shows its white, blue and red. Every other flag keeps its own shape and covers its whole country, centered, so each country shows the part of the flag it sits under: Argentina's light blue, white with the sun and light blue from top to bottom, Brazil's globe, Canada's maple leaf and the USA's stars and stripes. Far-off islands no longer pull a country's flag off its mainland.",
    ],
  },
  {
    date: "2026-12-04",
    title: "Flag Map: the whole world",
    items: [
      "Flag Map now covers the whole world. Oceania joins the Americas, Europe, Africa and Asia: Australia, New Zealand, Papua New Guinea, Fiji, Samoa, Tonga, Kiribati, Palau and every other Pacific country in its own flag, and New Caledonia, French Polynesia, Guam, American Samoa, the Cook Islands, Niue, Tokelau, Norfolk Island and Pitcairn in theirs. Antarctica is there too, as one plain area with no flag.",
      "Fiji, New Zealand and Kiribati each stay in one piece across the 180° line: their islands beyond it sit just past the map's eastern edge, beside the rest of the country.",
      "Tap an Oceanian country for its states, provinces, regions or districts: 161 of them, 76 in their own flag, from Australia's states and territories and New Zealand's regions to all 22 of Papua New Guinea's provinces (Hela and Jiwaka included) and Palau's 16 states. The Marshall Islands' two chains go on to their 24 atolls.",
      "Papua New Guinea's provinces, Kiribati's island groups and the Marshall Islands' atolls come from Papua New Guinea's statistics office and the Pacific Community, through the UN's OCHA.",
    ],
  },
  {
    date: "2026-12-04",
    title: "Flag Map: Asia",
    items: [
      "Flag Map now covers Asia too: every country from Syria and Yemen to Japan and Indonesia, each in its own flag, with Taiwan, Hong Kong and Macau in theirs. Kashmir is drawn as it is held; the Golan Heights, East Jerusalem and the Siachen Glacier, whose status is disputed, are shown on their own, without a flag.",
      "Tap an Asian country for its provinces, states, regions or prefectures: 798 of them, 285 in their own flag, from India's 28 states and 8 union territories and China's provinces to Indonesia's 38 provinces and Vietnam's 34 of 2025.",
      "Japan goes down to all 1,741 of its cities, towns and villages, 1,655 in their own flag. The Philippines' regions go on to their 88 provinces and districts (77 in their own flag), Sri Lanka's provinces to their districts, and the Kurdistan Region to its governorates.",
      "Where Natural Earth's divisions are out of date, Asia's are today's, from each country's own statistics or mapping office through the UN's OCHA: Indonesia's, Vietnam's, the Philippines', Kazakhstan's and 10 more. Japan's boundaries are MLIT's.",
    ],
  },
  {
    date: "2026-12-04",
    title: "Flag Map: Africa",
    items: [
      "Flag Map now covers Africa too: all 54 African countries, each in its own flag, with Saint Helena, Ascension and Tristan da Cunha, Réunion, Mayotte, the British Indian Ocean Territory and the French Southern Lands. Western Sahara, whose status is disputed, is shown on its own, without a flag.",
      "Tap an African country for its regions, states, provinces or counties: 966 of them, 200 in their own flag, from Nigeria's 36 states and Egypt's governorates to Kenya's 47 counties and Ethiopia's regions.",
      "Morocco's regions go one level deeper, to their 69 provinces and prefectures (32 in their own flag), and Côte d'Ivoire's districts to their 31 regions.",
      "Where Natural Earth's divisions are out of date, Africa's are today's, from each country's own statistics or mapping office through the UN's OCHA: Ghana's 16 regions, Kenya's counties, DR Congo's 26 provinces, Ethiopia's new regions and 18 more countries.",
    ],
  },
  {
    date: "2026-12-04",
    title: "Flag Map: Europe",
    items: [
      "Flag Map now opens on the world so far: the Americas and all of Europe, from Iceland to Russia's Pacific coast, with Turkey, Cyprus and the Caucasus, each country and territory in its own flag. The microstates are there too, from the Vatican to Liechtenstein, and so are the Faroes, Åland, Gibraltar, the Isle of Man, Jersey and Guernsey.",
      "Tap a European country for its states, regions, provinces or counties: 1,386 of them, 752 in their own flag, from Germany's 16 states and Switzerland's 26 cantons to Russia's 83 federal subjects.",
      "Italy, Spain, France and the UK open on their regions, communities and nations; tap one for its provinces, departments, counties or council areas: 480 of them, 273 in their own flag.",
      "The Netherlands and Switzerland go down to their municipalities: all 342 Dutch municipalities in their own flag, and 1,646 of Switzerland's 2,110.",
      "Europe's boundaries are Natural Earth's, except the Netherlands' (CBS) and Switzerland's (swisstopo).",
    ],
  },
  {
    date: "2026-12-04",
    title: "Flag Map: the Americas",
    items: [
      "Flag Map now covers North and South America: every country and territory from Greenland to Tierra del Fuego, Bermuda and every Caribbean island included, each in its own flag. Hawaii is now in its true place in the Pacific.",
      "Tap any country for its states, provinces or departments: 603 of them outside the US and Canada, 309 with their own flag, from Mexico's states to Argentina's provinces.",
      "Brazil goes one level deeper: tap a state for its municipalities, 3,996 of the 5,570 in their own flag.",
      "Outside the US, Canada and Brazil the boundaries are Natural Earth's; Brazil's are IBGE's.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Flag Map: move freely",
    items: [
      "Drag or scroll anywhere on Flag Map; tapping a place no longer moves the map.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Flag Map: Canada",
    items: [
      "Flag Map now opens on the United States and Canada together, each in its own flag, with Alaska back in its real place next to the Yukon.",
      "Tap Canada for its 13 provinces and territories, each in its flag, then a province for its counties, regions and districts, and one of those for its towns and cities.",
      "Town and county flags for Canada are being added; places without a flag on record stay plain. Canada's boundaries are Statistics Canada's 2016 census boundaries, with coastlines from the Atlas of Canada.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Flag Map: county and town flags",
    items: [
      "Flag Map now shows 252 county flags and 93 New England town flags, each glued to its own patch of land. Tap into a state to see them.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Flag Map: faster and layered",
    items: [
      "Tapping a place on Flag Map now switches levels instantly, and pinching out takes you back up: from a county's towns to the state, then the whole US.",
      "In a state, counties get bold borders. Where a county has no flag, the towns inside it that do have one show through, so you can see exactly where the flags are.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Flag Map",
    items: [
      "New on the Play tab: Flag Map. The United States with its flag on every piece of land, from the mainland to Alaska and Hawaii. Tap in to see all 50 state flags, then a state's counties and a county's towns.",
      "Switch between Fill (the flag covers the land) and Label (names with a small flag). Pinch, drag and double-tap to explore.",
      "County and town flags are being added; places without a flag on record stay plain.",
    ],
  },
  {
    date: "2026-12-03",
    title: "The Codex on the web",
    items: [
      "The Codex has pages of its own at globalio.app/codex/: flags of the world's peoples, vanished states, international organizations, nearly 1,000 city flags and former US state flags, each with its notes.",
      "The home screen links to the Codex pages, and its About section says what the Codex holds.",
      "Codex fixes: Goryeo's and the Maratha Empire's names no longer show stray code.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Small-screen fixes",
    items: [
      "Patch notes: each day's update count sits neatly under its date on small phones.",
      "Atlas: the drag-and-zoom hint no longer covers the zoom buttons on small phones.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Globalio en français",
    items: [
      "Globalio now speaks French: every game, the Codex, the facts and the news. Phones set to French open in French, with your country's flag on the language button (France, Canada, Belgium, Switzerland, Senegal…).",
      "Typed answers accept French or English, with or without accents (États-Unis = Etats-Unis).",
      "Small fixes everywhere: Capital Match's shared result is translated, counts like \"1 square\" read right, and long country names no longer break mid-word on small phones.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Bhutan's happiness fact",
    items: [
      "Bhutan's fact now quotes its king correctly: in the 1970s he called Gross National Happiness more important than Gross National Product.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Globalio em português",
    items: [
      "Globalio now speaks Brazilian Portuguese: every game, the Codex, the facts and the news. Phones set to Portuguese open in Portuguese, with Brazil's or Portugal's flag on the language button.",
      "Typed answers accept Portuguese or English, with or without accents (França = Franca).",
      "When your phone's time zone suggests another language Globalio speaks, the language button's note now shows your country's flag.",
      "Fact fixes in every language: the Nobel Peace Prize is awarded in Oslo, only the Great Pyramid survives of the Seven Wonders, Guinea-Bissau declared independence in 1973, and Challenge Mode counts Brazil's, Mexico's, Argentina's and the Dominican Republic's capitals separately.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Tuvalu's stars",
    items: [
      "Tuvalu's flag tip now says its nine stars stand for its nine islands: six are atolls and three are reef islands.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Globalio en español",
    items: [
      "Globalio now speaks Spanish: every game, the Codex, the facts and the news. Phones set to Spanish open in Spanish, with your own country's flag on the language button (Mexico, Argentina, Spain…).",
      "Typed answers accept Spanish or English, with or without accents (España = Espana).",
      "German and Spanish now use local names for regions, cities and languages, such as München, Múnich and Nueva York.",
      "Small fixes in English too: Flag Fusion's middle tier is now Lesser known, Province Roulette counts Hits, and the patch notes use short dates.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Two facts corrected",
    items: [
      "Paraguay's flag is the only national flag with a different emblem on each side (Oregon's state flag does it too).",
      "Bahrain's 1932 oil strike was the first on the Arab side of the Persian Gulf.",
    ],
  },
  {
    date: "2026-12-01",
    title: "German opens faster",
    items: [
      "Globalio auf Deutsch now opens with about half the download: the menus and games load first, and the facts follow a moment later.",
      "Numbers and dates follow your region, so Austria and Switzerland see their own formats.",
    ],
  },
  {
    date: "2026-12-01",
    title: "A language button on every screen",
    items: [
      "Tap the A文 button at the top of any tab to switch language. It shows your region's flag, so an Austrian phone shows Austria's and a British one the UK's.",
      "If your phone suggests German but Globalio is in English, a small dot and a one-time note point you to the switch.",
      "Links ending in ?lang=de open Globalio straight in German, and every page's footer links to each language.",
    ],
  },
  {
    date: "2026-12-01",
    title: "German, polished",
    items: [
      "Shared results, achievement names and the Quest log read fully in German, with German dates and numbers.",
      "The same flag terms everywhere in German (Nordisches Kreuz, Andreaskreuz, Obereck), and long German titles no longer run under the counters on small phones.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Facts and stories in German, and a few fixes",
    items: [
      "Every country's fun fact and flag tip is now in German, in Quick Play, the Codex, Flag Gacha, Flashcards, Describe-It, Lookalikes and more.",
      "Fixed the tips for Iceland, Norway and Jamaica, which had their colors the wrong way round.",
      "The Codex's country overviews, Flag News stories, World Cup team cards and Atlas clues are in German too.",
      "Corrected two Codex overviews: Bosnia and Herzegovina has a short coast, and Cape Horn belongs to Chile, not Argentina.",
    ],
  },
  {
    date: "2026-12-01",
    title: "The games in German",
    items: [
      "Quick Play, the Daily Game, Flag Sets, Flashcards, Capitals, Capital Match, Gauntlet, Challenge Mode, Stat Clash, Continent Sort, Province Roulette, Subdivision Stumper, World Cup and more are now fully in German, with German names for regions such as Bayern, Katalonien and Toskana.",
      "Capital Match fits small phones better: long country names sit under the flag instead of breaking mid-word.",
      "Also in German: Border Map, Border Path, Odd Border Out, Atlas, Guess the Language, Spoken Here, Whose Arms?, Real or Bot, Two Truths, Dead or Alive, Lineage, Flag Timeline, Higher / Lower, Describe-It, Flag Gacha, Flag Identifier and Flag News, with German names for languages.",
      "Flag Studio, the daily design brief, Explore, profiles and friends are in German too.",
      "Flagle, Connections, Flag Forgery, Abroad and Native Names play in German: answer with the German country name (English still counts). The Codex pages, the Quest log and achievements are in German as well.",
      "The visual games are in German too: Silhouette, The Crop, The Peel, Tile Flipper, Build the Flag, GeoPaint, Sketch the Flag, Flag Outline, Frankenflag, Flag Fusion, Flag Bracket, Tier List, Odd One Out, Lookalikes, Flag DNA, Flag Grid, Symbol Hunt, Flag Families and Spot the Error.",
    ],
  },
  {
    date: "2026-12-01",
    title: "Globalio auf Deutsch",
    items: [
      "Globalio now speaks German. If your phone or browser is set to German, it opens in German; anyone can switch in Settings, under the speech icon with each language's flag.",
      "Menus, the Play tab, the Codex, your profile and Settings are in German, and country names and capitals use their German names. Typed answers accept German or English, with or without umlauts.",
      "The games themselves are being translated next. Spot something that reads oddly? Tap Report a translation in Settings and we'll fix it.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Pick a username",
    items: [
      "Signed in without a username? Globalio now asks you to pick one, so friends can find you and your flags show up in Explore. Tap Not now to be asked again in a few days.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Smoother Trending deck",
    items: [
      "Swiping the Play tab's Trending this week cards is much smoother on phones, and a quick flick now changes the card.",
      "Tap a card to open its game. The flags and icons are bigger, and the Trending label sits in the corner.",
    ],
  },
  {
    date: "2026-11-30",
    title: "A fresher home screen",
    items: [
      "The home carousel has a new order, ending with the World Cup's 48 nations.",
      "Crown & Succession gets a full slide of its own, with a line of real rulers.",
      "Not signed in? A new slide shows how to save your progress and get 5 bonus Flag Gacha pulls.",
      "Daily Expedition now shows your streak for the ten daily flags.",
      "The Vault: explore the flags players make in Flag Studio, right from Daily Rituals.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Flag Gacha: more flags, less clutter",
    items: [
      "Bigger flags in your albums, with small album buttons in one row and your badges tucked into a single line.",
      "Connect your email and get 5 bonus pulls, once per account.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Quest log",
    items: [
      "See how close you are to every achievement: a bar and a count for each one, nearest to done first.",
      "Your next three quests show on the You tab. Tap See all for the full log, with finished ones folded at the bottom.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Shared results link to the game",
    items: [
      "When you share a score, the link now opens that game's own page, so the preview in a chat shows the game you played instead of the Globalio home page.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Flag Gacha: albums, badges and trades",
    items: [
      "Pick an album to pull from: countries, or the flags of U.S. states, Canada, Mexico, Brazil, Germany, Spain, Japan or Australia.",
      "Finish a set to earn its badge, such as Grand tour of Europe or All 50 states. 15 badges to collect, and you can pin them on your profile.",
      "Most pulls now give a flag you don't have yet. A duplicate becomes a spare, and 3 spares trade for any flag you're missing.",
      "Tap a flag in your collection to read about it.",
    ],
  },
  {
    date: "2026-11-30",
    title: "City flags from every continent",
    items: [
      "The Codex's City Flags section now covers the whole world: 992 cities, up from 609, adding Asia, Africa, North and South America and Oceania.",
      "Up to 15 cities per country, such as Tokyo, Osaka and Kyoto, Rio and São Paulo, Toronto and Vancouver, Seoul and Busan.",
      "Every new flag was checked by eye, so a city never shows its province's flag, a logo or a coat of arms in its place.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Friends and Explore are open",
    items: [
      "Add friends by username on the You tab, accept their requests, and see each other's stats, even on private profiles.",
      "Explore flags: post one Flag Studio design a week, browse this week's best, all-time favorites and the newest, and like the ones you love.",
      "A flag that three players report is hidden until it's checked.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Pride and identity flags, checked",
    items: [
      "All 424 pride, identity, regional and movement flags were checked: 117 notes or pictures corrected.",
      "Right pictures for the polyamory, queer, omnisexual and peace flags, and for Normandy, Friuli, Cabinda and Novorossiya.",
      "The identity quiz and Pride Roulette never offer two flags that look the same, such as the lipstick and pink lesbian flags.",
    ],
  },
  {
    date: "2026-11-30",
    title: "US city flags and provinces, checked",
    items: [
      "US City Flags: Anaheim, Riverside, Irving, Grand Rapids and Tempe now show their current flags, and every note describes the flag you see.",
      "US City Flags never puts two look-alike flags in one round, such as two city seals on plain blue.",
      "Province counts updated for countries that redrew their maps, like Vietnam's 34 provinces since 2025.",
      "Cocos (Keeling) Islands no longer shows Australia's flag in its place.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Cities and Countries Abroad, checked",
    items: [
      "Every name was compared with Wiktionary, and wrong ones were removed, such as Armenian \"Orleans Parish\" for New Orleans.",
      "No card has two right answers any more: Greek Λιντς is both Leeds and Linz, so it is gone.",
      "Latin spellings for Greek, Belarusian and Armenian now follow the standard systems.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Historical flags, checked one by one",
    items: [
      "All 477 historical flags were checked: 187 corrected, and 5 removed that had no real flag.",
      "Dead or Alive now asks whether a flag is still flown today, and never shows a flag that still is, such as Catalonia's, Bavaria's or Tibet's.",
      "Wrong pictures fixed, including the Duchy of Burgundy showing Austria's flag and the Crimean Khanate showing a flag from a video game.",
      "The historical flags quiz no longer offers a look-alike flag as a wrong answer.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Bigger flags in Flag Timeline",
    items: [
      "The flags you put in order are about four times bigger and are never cropped, so you can count the stars on flags like Brazil's old versions.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Names and languages, checked",
    items: [
      "Demonyms accept Bajan, Beninois and Madagascan, and no longer offer real words such as Quebecian as fake answers.",
      "Language Quiz: the Indonesian and Croatian sentences now use words only that language uses, so picking Malay or Serbian can't be wrongly marked.",
      "Connections and Odd One Out: the UAE left OPEC in May 2026, and close calls are never used to decide a group.",
      "Spoken Here: Namibia and Latvia use their correct census figures.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Fairer Flag Timeline and flag clues",
    items: [
      "Flag Timeline: 22 years corrected and four wrong pictures replaced, such as Cuba in 1898 showing the 45-star US flag rather than today's.",
      "Flag Timeline never shows the same flag twice in one round, so you can't lose points swapping two identical tiles.",
      "Flag Grid accepts Ethiopia, Taiwan, Argentina and Uruguay for \"coat of arms or emblem\", and San Marino for red.",
      "Describe It and Higher or Lower clues are worded more carefully, for example \"main colors\" and \"coat of arms or emblem\".",
    ],
  },
  {
    date: "2026-11-30",
    title: "Quiz answers, checked again",
    items: [
      "Populations now use 2025 figures, and a few areas were corrected, so Stat Clash and Higher or Lower always mark the right answer.",
      "Equatorial Guinea's capital is now Ciudad de la Paz, which replaced Malabo in January 2026.",
      "Two Truths can no longer pass off a true statement as the lie, such as France bordering the Netherlands on Saint Martin.",
      "Border games explain borders that only run through overseas land, like Spain and Morocco at Ceuta and Melilla.",
    ],
  },
  {
    date: "2026-11-30",
    title: "The Codex, fact-checked",
    items: [
      "We checked every country's Codex summary, flag meaning and flag details against sources and corrected about 130 of them: Argentina's Flag Day is June 20, Syria's stars, the Marshall Islands' stripes and the UAE's colors now carry their real meanings, and out-of-date figures are fixed.",
      "Look-alike flags are better matched: Thailand and Costa Rica, Canada and Peru, Albania and Montenegro now count as look-alikes, so Lookalikes has more than half as many flags again to choose from and quiz wrong answers are trickier.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Every country fact, checked again",
    items: [
      "We re-checked all 197 country fun facts against sources: 87 were sharpened or replaced (Estonia's first national online vote was 2007, not 2005; the croissant didn't come from Austria; Istanbul isn't the only city on two continents) and 8 flag-spotting tips were corrected, such as Burundi's stars and Saint Lucia's triangles.",
      "Many replacements are about the flag itself: why Greece has nine stripes, what the namele leaves on Vanuatu's flag mean, and why Qatar's flag is so long.",
    ],
  },
  {
    date: "2026-11-30",
    quiet: true,
    title: "Flag Grid on Today, and a faster start",
    items: [
      "Today has a Flag Grid card under the Daily Expedition, showing your squares so far and whether today's grid is done.",
      "The home screen downloads about a fifth less code before it appears, so Globalio opens faster, especially on phones.",
    ],
  },
  {
    date: "2026-11-30",
    quiet: true,
    title: "New game: Flag Grid",
    items: [
      "Flag Grid is a new daily puzzle: a 3×3 grid where every row and column has a rule, such as Has a star, Africa or Landlocked. Name a country that fits both for each square, with 9 guesses. Smaller countries score more rarity points, and you can share your grid when you're done.",
      "Fixed the colors listed for the flags of Malawi, Bhutan, Iraq and Venezuela, and marked Iran's flag as having an emblem, which also makes clues in Flagle, Flag DNA and Describe-It more accurate.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Clearer right and wrong answers",
    items: [
      "After you answer, the right and wrong choices are easier to read and now carry a small check or cross, so they don't rely on color alone. Screen readers say right answer or wrong answer.",
      "The Codex reads better with a screen reader: section titles are real headings, the Mega Codex behaves like a proper pop-up, and faint text in country entries is a shade darker.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Put a flag in the corner",
    items: [
      "Flag Studio's Symbols tab can now put any flag in the corner of yours, the way Australia and New Zealand carry the Union Jack: pick a country or search the Codex, choose Quarter or Canton, then drag, stretch or recolor it like any other piece.",
      "Flag Studio is easier to use with a screen reader or keyboard: its pop-ups keep focus inside, close with Escape, and every button reads clearly.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Easier to read, and kinder to screen readers",
    items: [
      "Colored text and buttons are a shade deeper where they were hard to read, so every screen now passes the standard contrast check.",
      "Screen readers now hear Flagle's clues in words, know which Codex sections are open, and stay inside a sheet until it closes. Pages also load their main picture first.",
    ],
  },
  {
    date: "2026-11-30",
    title: "New: a daily flag brief",
    quiet: true,
    items: [
      "Every day there's a new design challenge in Flag Studio, the same for everyone: a theme like \"A flag for a rainy city\" with two or three rules, such as using three vertical stripes or adding a tower. The checklist ticks as you design.",
      "Finish it to keep your streak going, save your flag and share it. Find today's brief on Today or at the top of Flag Studio's Edit tab.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Redesign any flag in the Codex",
    items: [
      "Every flag in the Codex now has a Redesign this flag button: it opens in Flag Studio with every shape ready to recolor, from the Byzantine Empire to pride flags and city flags. Over 4,000 of them are fully editable; the rest open as a picture you can build on.",
      "Flag Studio's Templates tab can search the whole Codex: type a name and start from any flag.",
      "The Nordic cross, centered cross, saltire and border layouts have a Bar thickness slider, and the Nordic cross a Cross position slider.",
      "Dragging a layer on a phone with the Layers tab open no longer makes the flag jump under your finger.",
    ],
  },
  {
    date: "2026-11-30",
    title: "A page for every game",
    items: [
      "Every game now has its own page with a short how-to-play, a Play now button, related games and its own picture for when the link is shared. The Games page links to each one.",
      "Fixed the descriptions of Fun Fact, Tier List, GeoPaint, Symbol Hunt and Higher / Lower on the Games page, and swapped the last text arrows for proper icons.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Faster Real or Bot, and smaller fixes",
    items: [
      "Real or Bot opens about five times faster on phones, and the home screen downloads about 10% less.",
      "Flag Outline's suggestions now look and work like the other type-in games.",
      "The Codex uses proper arrow icons, and every text box shows a clear outline while you type in it.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Lock layers in Flag Studio",
    items: [
      "Each layer in Flag Studio's Layers tab now has a padlock: a locked layer stays put, and taps and drags on the flag go straight through it to whatever is underneath. You can still recolor it, hide it or unlock it from its row. A padlock on The flag locks the flag's own stripes and shapes too.",
      "The color strip's padlocks are now called Lock color, to tell them apart.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Share your result from any game",
    items: [
      "54 games now end with a Share result button: a short, spoiler-free summary with colored squares for each round and a link straight to that game, ready for Messages, WhatsApp or anywhere else. The daily games (Daily Game, Flagle, Connections, Atlas) include the date or puzzle number.",
      "If your phone can't share or copy, the text appears ready to copy instead of a pop-up.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Polish from a check of every screen",
    items: [
      "The phone's Back gesture now closes the Mega Codex, Edit profile and other sheets instead of leaving the site.",
      "Today fits small phones (320 px) without buttons wrapping onto three lines, and its footer links and Skip are easier to tap.",
      "Countries whose regions have no flags of their own now list the regions instead of a wall of No flag tiles.",
      "Flag Fusion opens much faster on phones; the Mega Codex has a proper back button and sorts names starting with quotes correctly; Play says 58 games and 3 tools; profile banners fill the width on tablets and computers; Reduce Motion now stops every transition.",
      "Small fixes in Flag Forgery, Flag Bracket, The Peel, Border Map and Border Path.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Flag Studio: stretch any piece",
    items: [
      "Any piece on your flag can now be stretched: drag the new side handles, or use Width and Height under Stretch, to turn a square into a bar, a disc into an oval or a star into a wide star. Presets like Bar across, Fill the flag and Oval do it in one tap, and Reset shape puts it back. Outlines stay an even thickness.",
      "Picking a template, Random, an idea or a flag from My flags no longer asks about saving: Undo brings back the flag you had. Flag Studio only asks when you actually leave, and it lists every unsaved flag Undo would lose.",
      "Polish: long flag names fit on small phones, the side panels scroll on their own on computers, every button shows a clear focus ring, and Ideas keeps moved symbols visible.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Flag Studio: a real Save button, and emblems you can move",
    items: [
      "Flags no longer go into My flags by themselves: tap Save (top right, or at the top of Export) to keep one. Your work in progress is still kept on this device, and leaving with unsaved changes asks first: Save and leave, Leave without saving, or Keep editing.",
      "The Export tab is reorganized: Save (private), Download & share, Make it public (Post to Explore, Show on my profile), then Extras (nation card, Wave it).",
      "The emblem in a real country's flag can now be dragged on its own: move Albania's eagle, Mexico's eagle or Cyprus's island anywhere, or tap Move the eagle, then flip it, outline it or put it back.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Former coats of arms everywhere, and former U.S. state flags",
    items: [
      "Every country's coat of arms in the Codex now shows its former versions, or says plainly when it has never changed: 27 former coats of arms joined, from Sweden's and Denmark's great arms to the Ottoman arms and Vatican City's earlier designs. Nothing says Coming soon any more.",
      "New in the Codex, under Coats of arms: Former U.S. state flags, 41 flags from 24 states, such as Mississippi's 1894 flag, Georgia's 1956 and 2001 flags, and the flags Utah and Minnesota retired in 2024. Tap one for its years and the flag that replaced it.",
    ],
  },
  {
    date: "2026-11-30",
    title: "New: Flag News",
    items: [
      "Flag News tells you when a flag changes, in a short paragraph with the date and its sources: North Korea's new shape, Honduras going back to navy blue, Syria's three-star flag, Kyrgyzstan's straighter sun rays, new flags for Minnesota, Utah and Mississippi, and the votes that kept Maine's and Illinois' flags. Find it on Today and in Play.",
      "North Korea's flag in Flag Studio now has its new, shorter shape.",
    ],
  },
  {
    date: "2026-11-30",
    title: "Tidier flag lists and a Mega Codex button up top",
    items: [
      "The Historical flags and Identity flags pages now list their flags as tidy bullet lists instead of long runs of links.",
      "What's new links now open the patch notes in the app.",
      "The Mega Codex button sits at the top of Beyond countries in the Codex.",
      "Crown & Succession is marked Beta on Today, and there's a card for anyone who'd like to advertise on Globalio.",
    ],
  },
  {
    date: "2026-11-29",
    title: "A livelier Flag Gacha, steadier Fun Facts",
    items: [
      "Flag Gacha's pull now builds up: the card shakes, its edge shows the rarity's color, then it flips to reveal your flag, with a burst of confetti for Rare and Legendary pulls. Tap the card to skip it.",
      "Fun Facts no longer jump up and down as you go from card to card: the flag and the fact stay in place, and Prev and Next stay put at the bottom.",
      "Connections is off the Today page for now. It's still in Play.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Show your flags on your profile from My flags",
    items: [
      "Each flag in Flag Studio's My flags now has a Show on my profile switch, so you can choose which of your flags appear on your public profile without leaving the studio.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Ideas: eight takes on your flag",
    items: [
      "Flag Studio has a new Ideas button beside Random and Shuffle. It shows your flag in the middle of eight takes on it: new colors, another country's colors, another layout, a symbol moved, mirrored, swapped, added or removed.",
      "Tap one to use it and eight new ideas grow from there. Roll the dice on any tile for another, or More ideas for all eight; Undo steps back. Colors you've locked stay put.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Roll a nation for your flag",
    items: [
      "In Flag Studio's Export tab, Roll a nation invents a country for your flag in one tap: its name, capital, people, motto, anthem and what the colors mean, worked out from your flag's own colors and symbols.",
      "Change any of it by typing; Roll again keeps what you typed. Everything goes on the nation card picture.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Star patterns in Flag Studio",
    items: [
      "Flag Studio's Symbols tab has Star patterns: a ring like the European flag's, rows like the 50 stars of the US flag, an arc, a line, or the Southern Cross as on Australia's and New Zealand's flags.",
      "Pick how many stars with the plus and minus buttons, and which star (4, 5, 6 or 7 points). Each pattern moves, resizes, recolors and flips as one piece.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Flag Studio finds your flag's twin",
    items: [
      "The Design check in Flag Studio now compares your flag with every country's flag and tells you which one it looks most like: \"Looks 99% like Chad\". If yours is too close to a real one, it suggests changing a color or adding a symbol.",
      "The check now covers all five rules of good flag design, including \"Be distinctive\" and a hint about meaningful symbols.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Wave your flag",
    items: [
      "In Flag Studio's Export tab, Wave your flag shows your design flying in the wind: on a flagpole, in a line-up with real countries' flags, or as a hand flag. Save the picture, or share it from your phone.",
    ],
  },
  {
    date: "2026-11-29",
    title: "Flag Studio: color locks, flip, stickers and more",
    items: [
      "Lock a color with the padlock under it and Shuffle keeps it. Shuffle is smarter too: no two near-identical reds, and no white next to yellow. On a computer, Space shuffles and R makes a random flag.",
      "Random can now be undone, and Reroll swaps just the piece you've selected for another of its kind.",
      "Flip any symbol, emblem or coat of arms left-to-right or upside down, or Mirror it to add a flipped copy on the other side of the flag.",
      "Download your flag as a sticker, an emoji, a phone or desktop wallpaper, or a square post, and send it straight from your phone with Share. Duplicate any flag in My flags, and pick official shapes like Brazil's, Sweden's, Mexico's and the USA's.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Edit any coat of arms, piece by piece",
    items: [
      "In Flag Studio, a coat of arms on your flag now has an arrow in Layers that opens all its parts: hide one with the eye, or tap its color to change it. Andorra's cows can turn blue, or go entirely.",
      "Select a coat of arms and Edit shows its colors: tap one to change it everywhere in the arms (all red to green, say). Coats of arms are now sharp vector drawings at any size, including big downloads.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Flag Studio: layers, outlines and easier dragging",
    items: [
      "A new Layers tab lists every piece of your flag, down to each part of a crest like Andorra's: tap one to select it, hide it with the eye, drag to reorder, or pick several to move, recolor or delete together.",
      "Any symbol, emblem or coat of arms can turn into an outline with one tap, with a thickness slider: a square becomes a frame, Albania's eagle becomes its outline.",
      "Every piece can be grabbed by its whole area, so thin ones like the laurel wreath drag easily with a thumb. Picking a template keeps you on Templates so you can try several, and the flag, undo and the tabs stay on screen on phones.",
      "Fixed thin lines where cross bars meet (Sweden, England) and the saltire's hollow center. Symbols from Wikimedia Commons are credited in Export.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Real heraldic symbols in Flag Studio",
    items: [
      "Flag Studio's symbols are now real artwork from Wikimedia Commons instead of simple shapes: Quebec's fleur-de-lis, Canada's maple leaf, St Edward's Crown, a mural crown, a heraldic tower, anchor, sword and cross pattée, a motto scroll, a laurel wreath, the Ashoka wheel, an Irish shamrock and real shield shapes.",
    ],
  },
  {
    date: "2026-11-28",
    title: "New game: Whose Arms?",
    items: [
      "Whose Arms? shows a country's coat of arms; name the country. Easy gives four well-known choices, Medium four from the same region, and Hard has you type it. After each answer, Next sits right under the choices, with the flag beside the arms and its Codex entry below.",
      "Every country now has a coat of arms in the Codex: Libya, Oman and Nicaragua joined, and Lebanon and Turkey show their widely used emblems, marked unofficial since neither has an official one. They're in Flag Studio and the Coats of Arms flashcards too.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Coats of arms in Flag Studio",
    items: [
      "Flag Studio's Emblems tab has a new Coats of arms list: search any country, tap its coat of arms to put it on your flag, then move, resize or rotate it like an emblem. It stays in saved flags, downloads and share links, with the image's credit in Export.",
      "Flag Studio's emblems are sorted by country name, and pale ones like Bhutan's dragon sit on a darker tile so you can see them.",
    ],
  },
  {
    date: "2026-11-28",
    title: "A tidier Play tab and Settings",
    items: [
      "Settings is easier to read: short sections for Account, Your progress, Help and About. Patch notes now open with a button to contact support or request a feature.",
      "Play is shorter: an All button beside the search box (the row of category buttons is gone), then the Trending carousel, your Favorites, Creator's Picks, a big View all games button, then the categories. Jump back in, Recommended for you, Top games and Discover something new are gone (Surprise me still picks a random game).",
      "On the All page, thumbnails fit their squares: Dead or Alive shows the Soviet hammer and sickle instead of a red block, Stat Clash shows the Vatican's emblem, Lineage and Flag Timeline stack their flags, and Spoken Here and Guess the Language no longer get cut off.",
      "The Daily Rituals shelf is split up: Connections is in Spot It, Fun Fact and World Cup 2026 in Learn the World, and Flag Bracket and Tier List Maker in One Glance.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Fixes from a check of every game",
    items: [
      "Type-in games accept a country's code on Enter (BH for Bahrain), as the box says.",
      "Build the Flag: the ticks and crosses on the result are easy to see on any color, and stripe names sit inside their stripes.",
      "Symbol Hunt: after Submit, found, missed and wrong flags are clearly marked, with a Found X of Y line.",
      "Lookalikes shows its tip once, under the flags, without pushing them down. GeoPaint and Flag Outline show the real flag without black bars, and Flag Outline says \"1 guess left\".",
      "The Crop's zoom bar ends on the last step, and Flag Identifier's counts have thousands commas.",
      "Historical Flags and Identity Flags scroll the note and Next button into view after you answer. Silhouette's guess box no longer zooms the page on iPhones.",
      "Subdivision Stumper's \"Other way to play\" switches to the other mode, and Province Roulette's banner shows the flag on wide screens instead of an empty white box.",
      "Lineage shows each country's flags oldest to newest, ending on today's flag (Turkey and South Korea were out of order), and skips missing images.",
      "Challenge Mode and Higher / Lower no longer move the answer buttons between questions, Capital Match no longer jumps on the first mistake, and Odd Border Out marks the right answer green and a wrong pick red.",
      "Describe-It's last tip no longer names the country, Flag Timeline's ticks show on every flag, Atlas keeps its zoom button on screen, and Guess the Language says Japanese uses kanji and kana.",
      "Capital Cities picks wrong answers from the same region, as intended. US City Flags never shows two \"Springfield\" buttons, its note no longer pushes the answers down, and Yonkers' flag loads.",
      "Stat Clash and Pride Roulette no longer jump when you answer, Flag Forgery's side labels fit on phones, and Border Path names the countries on its shortest route.",
      "Text boxes no longer zoom the page in on iPhones. Dallas, Oklahoma City and Jersey City were showing a county or state flag instead of their own, so they're left out until their real flags can be added.",
      "Codex: tapping a region lower down a long list (Thuringia, Cardiff) now scrolls its details into view, and long region names break more cleanly on phones.",
      "World Cup: a nation's Codex entry keeps its Back button on screen, and the phone's Back gesture now closes Play's All page instead of leaving the site.",
    ],
  },
  {
    date: "2026-11-28",
    title: "Creator's Picks, a View all page, tidier patch notes and Codex fixes",
    items: [
      "Play has a new Creator's Picks row: my personal favorites, in the order I'd play them (Abroad, Flag Fusion, Flag Studio, Flag Identifier, Guess the Language, Real or Bot, Lineage).",
      "Play: Top games now comes before Recommended for you, Jump back in no longer repeats games you've starred, and the All chip (or View all at the bottom) opens every game A–Z in one block, four to a row.",
      "The Codex no longer shows stray code after some names (Eastern Andalusians and the two Mirandese proposals), and flags whose image was missing are back: the Commonwealth of Nations, the Baltic Assembly, Montgomery (Alabama), and Iraq's Basra, Babylon and Nineveh governorates. Flags with no image left anywhere are hidden instead of showing an empty box.",
      "Flag Fusion: a fused flag that wouldn't draw on some iPhones (a small question-mark icon) now draws properly.",
      "Patch notes now start closed: tap a day to see its list of updates, then tap an update to read what changed.",
      "The button at the bottom of the Codex is now Mega Codex: it opens the Mega Codex with every flag, sorted A–Z, Z–A or shuffled, and you can tap any flag for its description.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Identifier finds city flags",
    items: [
      "Flag Identifier now searches 3,619 flags, up from 3,230: 389 city flags of Europe joined, so describing red-black-red with three white crosses finds Amsterdam. Pick City as the kind to search city flags first.",
      "Brest in France is back in the Mega Codex, beside Brest in Belarus.",
    ],
  },
  {
    date: "2026-11-27",
    title: "City flags in the Codex (beta)",
    items: [
      "A new City Flags section lists cities by continent, then by country: open France and you'll find its 24 cities from Paris down, each with its flag, population and, for well-known flags, a line on what it shows.",
      "Europe comes first, with 491 cities across 44 countries. The 124 American city flags now sit under North America → United States, sorted by size.",
      "All of them are in the Mega Codex, which now holds over 5,000 flags, and in a new City Flags deck in Flashcards.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Small fixes",
    items: [
      "Links to Globalio now show the tan globe logo in previews instead of an old map.",
      "The Belarusian People's Republic (1918) shows its white-red-white flag instead of today's Belarus flag.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Sharper flags on phones: no more thin lines between stripes",
    items: [
      "73 country flags, Germany, Austria, the Netherlands, Russia, Greece, South Africa and the US among them, no longer show a faint line where two stripes meet on some phone screens. The flags look exactly the same otherwise.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Identifier searches 3,230 flags",
    items: [
      "Flag Identifier now covers most of the Codex: 3,230 flags, up from 1,192. New: regions of about 80 more countries (Kenya's counties, Thailand's provinces, Colombia, Nigeria, Ukraine, Poland and more), nearly 800 historical flags, about 600 peoples' flags, overseas territories like Gibraltar and the Falklands, and more organizations.",
      "It now says how much of the Codex it searches, so the count is never confused with the 4,500+ total.",
    ],
  },
  {
    date: "2026-11-27",
    title: "New game: Spoken Here",
    items: [
      "Each round is a pie chart of one country's languages from its latest census or survey, with the year it's from (\u201cMother tongue, 2021 census\u201d, and \u201cFrom 2001, 25 years ago\u201d when the figures are old). Name the country from four choices, or type it for double points.",
      "Easy and medium name the languages; hard shows only their families, from Romance and Bantu to Turkic and Austronesian. After each answer you see the flag, every language counted and where the figures come from. 100 countries.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Coats of arms for every country, and a Coats of Arms flashcard deck",
    items: [
      "The Codex's Coats of Arms section now covers every country: 192 national emblems by region, and the ones that came before for 160 of them.",
      "Flashcards has a new Coats of Arms deck in the Codex tab: the emblem on the front, the country and what it shows on the back.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Identifier now finds 1,192 flags, historical ones included",
    items: [
      "Flag Identifier adds 206 historical flags (the USSR and its republics, Yugoslavia, the Ottoman Empire, Austria-Hungary, Rhodesia and more), Japan's 47 prefectures, Argentina's provinces, Russia's regions, UK county flags, and over a hundred more movements and micronations.",
      "Six new details to pick from: fleur-de-lis, key, anchor, hand, heart and checkerboard. Quebec, New Orleans and Croatia are now a tap away.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Many more former coats of arms in the Codex",
    items: [
      "Coats of arms (beta): 86 countries now show the coats of arms that came before, up from 49, with small redesigns included: Hungary has nine, plus Cambodia, Laos, Chile, Austria, Lithuania, Mexico and more.",
      "Pale emblems like Afghanistan's sit on a soft backing so they're easy to see, and image credits are shorter and clearer.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag DNA now plays like Wordle",
    items: [
      "Each guess lists only what its own flag has: colors, pattern and symbols. Green means the mystery flag has it too, yellow means its stripes or cross run the other way, gray means it doesn't. Nothing is said about things your guess doesn't have.",
      "A Known so far panel collects what you've confirmed and ruled out, and shows how many colors the mystery flag has. Six guesses, and your best streak is saved.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Spot the Error uses real forgeries, and Flag Families stays still",
    items: [
      "Spot the Error: each flag now has one doctored detail, like a missing star, a mirrored crescent, an off-center disc or a wrong-colored band. Tap where it is, then see the real flag beside it with the mistake circled. It gets harder as your streak grows, and your best streak is saved.",
      "Flag Forgery has nine new fakes, among them China, Switzerland, India, Japan and Canada.",
      "Flag Families: flags no longer shift when you pick one up or sort it.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Favorites, Abroad, and Flag Fusion up front",
    items: [
      "Star any game to pin it to a new Favorites row at the top of Play, with the games you open most first.",
      "Cities Abroad and Countries Abroad are now one game, Abroad, with a Countries / Cities switch. Your best scores in both carried over.",
      "Flag Fusion now leads the Top games row, and US City Flags is back on the main list.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Patch notes in the app",
    items: [
      "A new line at the top of Today sums up the week's changes, with a dot when there's something you haven't read. Tap it (or Patch notes in Settings) to see every update grouped by day, newest first, with the ones you haven't read marked New.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Identifier finds 662 flags, not just countries",
    items: [
      "Flag Identifier now finds US states and Canadian provinces, regions of Europe and Brazil, 104 US city flags, every pride flag, movements like the Catalan estelada, and organizations like the EU and the Olympics.",
      "A new first step asks what kind of flag it was (country, region, city, pride, movement…). Your pick comes first, and every other flag that fits still shows underneath.",
      "A seal or coat of arms in a round frame now counts as a circle in the middle, so Boston turns up. New colors (pink, purple, brown, gray) and a person or face detail help with pride and city flags.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Name it no longer shows flags with the answer written on them",
    items: [
      "Subdivision Stumper's Name it and Province Roulette never ask you to name a flag that spells out its own name, like Kansas, Montana or Indiana. Those flags can still turn up as wrong answers.",
      "Whose is it? skips the few flags that spell out their country, like Romania's Timiș.",
      "The US state of Georgia now shows its own flag instead of the country's.",
    ],
  },
  {
    date: "2026-11-27",
    title: "\u201cDid you mean…?\u201d, a fairer Build the Flag and harder Frankenflag cuts",
    items: [
      "Typed a country slightly wrong? Thirteen type-in games now offer \u201cDid you mean Papua New Guinea?\u201d after Enter, and it doesn't cost a guess. Old names like Zaire, Ceylon, Persia and Siam are understood too.",
      "Build the Flag: each color appears once and never runs out, so two reds no longer give the answer away. Drag a color onto the flag or tap it, and use Clear to empty a part.",
      "Frankenflag: the cuts get harder each round: top and bottom, left and right, diagonal, thirds, then four flags in quarters. Every piece scores, and your best game is saved.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Coats of arms in the Codex (beta)",
    items: [
      "A new Coats of Arms section in the Codex, below Browse all 4,500+ flags: every country from A to M with its current coat of arms, emblem or seal, grouped by region, with what it shows and where the image comes from.",
      "49 countries also show the coats of arms that came before, in the same browser as flag history. N to Z is next.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Province Roulette and Subdivision Stumper are now two different games",
    items: [
      "Province Roulette: choose where the spins come from: the whole world, a continent or one country. Each spin asks for the continent, then the country, then the state or province, and three misses stop the wheel.",
      "Subdivision Stumper has two ways to play. Whose is it? shows a flag from anywhere and asks for its country. Name it lets you pick a country or continent, and all four answers come from the flag's own country (Oregon, Florida, Massachusetts, Texas), so you have to know the flag, not guess from the names.",
      "Both games now keep your best score.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Bracket: mix any continents and Codex sections",
    items: [
      "Flag Bracket: pick any mix of continents, so Asia and Europe can share one bracket while the rest sit out.",
      "A new More flags drop-down adds any Codex section to the mix: Pride, Separatist & Autonomous, Micronations, former states, American cities, US states, provinces and more. Each set gets an even share of the bracket.",
      "Bracket sizes the pool can't fill are grayed out, and your last mix is remembered.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flashcards for every section of the Codex",
    items: [
      "Flashcards has a new Codex tab with a deck for every Codex section: Pride, Separatist & Autonomous, Civic & Ideological, Micronations, Extinct & Former States, American Cities, International Organizations, Signal flags, Peoples & Cultures, and 50 random flags from the Mega Codex.",
      "The big decks split by region like the Codex does, so you can study just Europe's former states or just Africa's peoples.",
      "Identity Flags: Movements & Identity is now five decks that match the Codex: Separatist & Autonomous, Civic & Ideological, Micronations, Pan-National & Ethnic and Indigenous Peoples.",
    ],
  },
  {
    date: "2026-11-27",
    title: "New game: Demonyms",
    items: [
      "What do you call someone from Naples? Neapolitan, not Nepalese. Name the people of 195 cities, regions and countries, from Venetian and Mancunian to Haligonian, Porteño and I-Kiribati.",
      "Pick from four believable answers (some are real words for somewhere else, and the game tells you whose) or type it for double points. Every answer is checked against Wikidata, Wikipedia and Wiktionary.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Gauntlet progress, faster Dead or Alive, records in The Peel, fairer Real or Bot",
    items: [
      "Gauntlet: your best run in every region now shows as a progress bar, and clearing a region marks it Passed with the date. Two new achievements: Survivor and Iron will.",
      "Dead or Alive: after a right answer the next flag opens by itself; Next still skips ahead.",
      "The Peel: keeps your best streak and best streak points, with a streak counter and “New best!” when you beat them.",
      "Real or Bot: the fakes no longer give themselves away with hairline seams where their stripes and crosses meet.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Lineage scores double when you type, and the Tier List gets eight new lists",
    items: [
      "Lineage: type the country instead of picking from four and every round scores double. Small spelling slips still count, and your results show which rounds you typed.",
      "Tier List Maker: the “Other” pile is now eight lists: Pride, Separatist, Regions, Peoples, Indigenous, Micronations, Organizations and Movements. Your old rankings moved over with them.",
    ],
  },
  {
    date: "2026-11-27",
    title: "A paint bucket for Sketch the Flag, and levels in Tile Flipper",
    items: [
      "Sketch the Flag has a paint bucket: tap an area to fill it, or tap the blank canvas to paint the background. Drawings are sharper on phones too.",
      "Tile Flipper now has levels: solve a flag and the next one hides under more, smaller tiles, from 3×3 up to 7×5, then trickier look-alike flags. Points grow with each level, your best level and best run are saved, and reaching level 5 earns “Tile master”.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Flag Studio up front, and Connections in beta",
    items: [
      "Flag Studio now opens the carousel on Today, so making your own flag is one tap away.",
      "Connections is in beta while its categories are tuned: each puzzle now runs for two weeks instead of one day. Today's puzzle stays on until December 11.",
      "Browse all 4,500+ flags moved from Settings to the bottom of the Codex.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Sign in with an email link",
    items: [
      "No Google account? On the You tab or in Settings, enter your email and we'll send you a sign-in link from noreply@globalio.app. Open it and your progress syncs across your devices, just like with Google.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Profiles: find a friend by username",
    items: [
      "Signed in? Claim a username on the You tab and your profile becomes public: anyone can look it up with Find a player or open it from a link like globalio.app/?u=yourname. Only your username, picture, banner, bio, badges, stats and the Flag Studio designs you choose are shown, never your email.",
      "Turn off Public profile at any time to keep it to yourself. There are no followers, messages or comments: just your stats, and a card you can save, for a friend's profile too.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Fixes",
    items: [
      "Edit profile stays where you are: picking a picture, banner or design no longer jumps you back to your designs, and the keyboard no longer closes while you type.",
      "On small phones, Flag Outline's Guess button fits on the screen, and Flag Fusion's header keeps to one line, with bigger help and clear buttons.",
      "The Daily log on the You tab shows dates as 24 Nov, like the rest of your profile, and the text boxes there show a clear outline while you type.",
    ],
  },
  {
    date: "2026-11-27",
    title: "A cleaner profile",
    items: [
      "Your profile is calmer and more compact: a slim banner with your picture over its edge, your three pinned badges beside it (tap a dashed + to pin one), and three small counts under your name for flags learned, achievements and published flags. Tap a count to jump to it.",
      "Your published Flag Studio designs sit in a strip you can swipe, with See all, and achievements show as small badges. Tap one to see how to unlock it, or to pin it.",
      "New banners on the site's tan paper, each with a single color and drawn after a flag: waves, a Nordic cross, a disc, a hoist triangle, a diagonal band, a saltire, a sun, a crescent and star, stripes or a star field. Or make any country's flag your banner. Your saved card shows it too.",
      "The rest of the You tab is shorter: World mastery, your crowns, the Daily log, best scores and the collection tools are now one list of rows that open in place.",
    ],
  },
  {
    date: "2026-11-27",
    title: "Profiles: your stats in one place, and 25 achievements",
    items: [
      "The You tab now opens on your profile. Pick any country's flag or one of your own Flag Studio designs as your picture, choose a banner and write a short bio. Underneath are your flags learned, crowns, streaks, Daily Games, games played, Gacha flags and your best score in every game you've played. The new button at the top right of the app opens it from anywhere.",
      "25 achievements to unlock across the Daily Game, Flagle, Real or Bot, Cities Abroad, Flag Fusion, Connections and more, from your first expedition to Real or Bot Master. Progress you've already made counts. Pin up to three as badges on your profile.",
      "Save my card turns your profile into a picture sized for posts and stories, ready to share or save.",
    ],
  },
  {
    date: "2026-11-26",
    title: "Accounts: keep your progress on every device",
    items: [
      "Sign in with Google (Settings → Your progress, or the You tab) and your flags, streaks, best scores and collections stay the same on your phone, tablet and computer. It's free and optional; we only use your email and your game progress.",
      "Nothing is ever overwritten: what's already on each device is combined with your account, keeping the best of both, and it keeps syncing in the background as you play, even after time offline.",
      "Supporters stay ad-free on every device they sign in on. You can sign out or delete your account at any time; your progress stays on your device.",
    ],
  },
  {
    date: "2026-11-26",
    title: "Combine backups: bring progress from your phone and computer together",
    items: [
      "Backed up on two devices? Restore in Settings now asks whether to combine the backup with this device or replace it. Combine keeps the best of both: every flag learned, the higher score in each game and your longest streaks. You can choose the backup file instead of pasting the code, and combine several backups one after another.",
    ],
  },
  {
    date: "2026-11-24",
    title: "New: Flag Identifier",
    items: [
      "Saw a flag on the drive or on TV and can't name it? Describe it and Globalio finds it. Pick its layout (stripes, a cross, a triangle at the pole, a circle in the middle…), the colors you remember, then anything on it, like stars, a sun, a crescent, a coat of arms or writing.",
      "Every country flag is ranked by how well it fits, so one color remembered wrong doesn't hide the answer: that flag shows as close instead. The count of flags that fit is always on screen, and you can open the list or change an answer at any step.",
      "Tap a match to see the flag up close, how to tell it apart, and a link to its meaning and history.",
      "A new page, globalio.app/flag-identifier/, lists every flag by design: Nordic crosses, triangles at the hoist, suns, crescents, red, white and blue flags and more.",
    ],
  },
  {
    date: "2026-11-17",
    title: "New game: Flag Fusion",
    items: [
      "One flag, fused from three: a made-up flag takes its structure from one country, its emblem from a second and its colors from a third. Name all three.",
      "Brazil's diamond with Afghanistan's emblem, painted in Bhutan's yellow, orange and white, is one. A box you name turns green and stays; five wrong guesses are shared between the three boxes.",
      "Five flags a game on easy (famous flags), medium or hard (obscure ones), with a best score for each. After every flag you see the three real flags it was made from.",
      "When countries share a layout (the Nordic crosses, Czechia and the Philippines) or a set of colors (Germany and Belgium), every one of them counts. 91 layouts, 33 emblems and the colors of 41 countries.",
    ],
  },
  {
    date: "2026-11-14",
    title: "Two new games: Countries Abroad and Native Names",
    items: [
      "Countries Abroad: name the country from its name in another language. Allemagne, Niemcy, Saksa and Almanya are all Germany, Ruotsi is Sweden and Viro is Estonia. 1,900 names for 184 countries in 57 languages.",
      "Native Names: name the country from what it calls itself. Suomi is Finland, Magyarország is Hungary, Sakartvelo is Georgia and Druk Yul is Bhutan. 85 names for 68 countries in 64 languages, each in its own script with a Latin spelling under it.",
      "Both play like Cities Abroad: ten right before three strikes on easy, medium or hard. Typing scores double, and a hint (the region and the first letter) halves the points.",
      "Names spelled like the English one are left out, a small slip in spelling still counts, and look-alike countries never count for each other: Niger is not Nigeria and Austria is not Australia.",
    ],
  },
  {
    date: "2026-11-14",
    title: "New game: Cities Abroad",
    items: [
      "Name the city from its name in another language: Wien is Vienna, Benetke is Venice, Kaupmannahöfn is Copenhagen and Pietari is Saint Petersburg. Get ten right before three strikes.",
      "Capitals and famous cities alike, from New York and Istanbul to Cape Town, Kraków and Thessaloniki. Names spelled like the English one are left out, so every round makes you think.",
      "Easy keeps to sound-alikes such as Moskau and Londres, Medium strays further (Varsovia, Monaco di Baviera) and Hard brings Bécs, iKapa and the Cyrillic, Greek, Georgian, Armenian, Korean and Japanese scripts, with a Latin spelling under each.",
      "The stranger the name, the more it scores. Typing doubles the points, a hint halves them, and a small slip in spelling still counts.",
      "1,732 names for 310 cities in 57 languages, from Wikidata, each checked against that language's Wikipedia. The end of a game lists every name you saw.",
    ],
  },
  {
    date: "2026-10-26",
    title: "New game: Atlas",
    items: [
      "Explore a real world map printed between 1784 and 2015, read its borders and place names, then guess the year it was made. Printed dates are masked.",
      "The map fills the screen with the guess right under it: slide to a year or fine-tune with −10, −1, +1 and +10, then see your guess and the answer side by side on a timeline.",
      "One daily map for everyone, changing at midnight UK time, plus an archive of 197 maps from the Library of Congress and the David Rumsey Map Collection to practice on.",
      "Zoom in and the original scan sharpens tile by tile. After your guess, the clues explain which names and borders give the date away, with a link to the original.",
    ],
  },
  {
    date: "2026-10-09",
    title: "Flag Studio: mix two flags",
    items: [
      "New in Templates: \"Mix in its colors\". Pick a flag, then tap another to paint the first in the second's colors: Sweden in Poland's red and white, Saudi Arabia in Ireland's green and orange.",
      "\"Next mix\" cycles through the other ways the colors can pair up. Crests and emblems keep their own colors, and Undo takes the whole mix back.",
      "On phones you stay in the list while you mix, with your flag pinned at the top, so you can tap country after country to compare color schemes.",
      "Flag Studio now opens on Barbados.",
    ],
  },
  {
    date: "2026-10-09",
    title: "Faster on phones, sharper forgeries",
    items: [
      "The Codex tab opens in a blink: each collection loads when you open it, instead of every flag up front.",
      "Geography, Border Map and the Progress Map draw the same country shapes from a fraction of the data.",
      "Historical Flag, Identity Flags, Dead or Alive, Challenge Mode and a dozen other games download up to four times less before they start.",
      "Flag Forgery's fakes are redrawn from the real flags, so they're as crisp as the genuine ones and only the doctored detail gives them away.",
      "Sharing a country page now shows that country's flag in the preview.",
      "Population and area for Switzerland, Kosovo, Bahrain, the Maldives, Saint Vincent and the Vatican, and French overseas regions show the flag they fly.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Connections, rebuilt",
    items: [
      "The daily Connections board now mixes four kinds of tile: countries, capitals, flags and what each country calls itself, like Deutschland, Nippon or Aotearoa.",
      "52 brand-new puzzles, from Union Jack flags and capitals on the Danube to capitals once named after a person.",
      "Every solved group spells out its answers, so Österreich shows as Austria and each flag gets its name.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Fairer games, everywhere",
    items: [
      "Every game was checked answer by answer. Flag Timeline now orders every country's flags by year, and flags adopted in the same year count either way round.",
      "Two Truths never calls a true statement the lie (Turkey really is in Asia), and tells you when you picked a truth.",
      "Typing a country works with other names and without accents in every game: USA, UK, Ivory Coast, Holland, Burma, Czechia, Sao Tome. \"UK\" is never Ukraine, and Enter never guesses for you.",
      "A quick double tap can no longer skip a question, cast two votes in Flag Bracket, or jump past a result.",
      "No more twin flags as wrong answers (Sharjah and Ras al-Khaimah), no Monaco vs Indonesia, and Frankenflag accepts any flag whose half looks the same.",
      "The suggestion lists in Silhouette, The Crop, The Peel and Composer show names only, so they no longer give the answer away.",
      "Your progress in long Flag Sets is saved as you go, the daily picks up where you left off, and the streak shows 0 after a missed day.",
      "The phone's Back button takes you home instead of leaving the site.",
      "Change your mind mid-move: in Flag Timeline, tap a placed flag to take it back and put another in its place; in Build the Flag, tap a piece again to put it down or tap a placed piece to take it off; in Spot the Error, tap a band again to unpick it. Flag Bracket can undo your last pick (even the final), The Peel lets you go back to scratching, Capital Match works capital-first too, Describe It no longer charges a clue for a repeated guess, and Pride Roulette asks before 10/All restarts a run.",
      "The Codex keeps your search and place when you switch tabs, opens Flag of the Day right on its entry, and finds countries by any name.",
      "Screen readers hear \"Flag 2 of 4\" on picture answers, never the answer itself, and more buttons and fields have names.",
      "Flag facts checked flag by flag: stripes, stars, crescents, suns and colors are fixed in Flag DNA, Flagle, Describe It, Higher or Lower and Symbol Hunt (Kazakhstan has no crescent; Malawi's sun isn't a star).",
      "Odd One Out's odd one is always really odd: fuller country lists, no countries that arguably belong, and the answers spread across far more flags.",
      "Flag Families never has two right ways to sort, and Symbol Hunt no longer marks a right tap wrong.",
      "Corrected tips and facts for Turkey, Cyprus, Liechtenstein, Mozambique, Kazakhstan, Croatia, San Marino, Chile, Lebanon and more. Malay has its own sentence in Language Quiz, and Crimea is listed once.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Smoother on phones",
    items: [
      "The welcome card shows on your first visit only.",
      "The Trending deck on Play swipes with a quick flick, and the next card no longer slides back in.",
      "Real or Bot and Flag Forgery no longer let the page slide sideways on phones.",
      "The category buttons on Play are bigger and easier to tap.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Flag Studio: build a crest, add your own pictures",
    items: [
      "Build your own coat of arms: six blank shields, a crown, a mural crown, a scroll, a fleur-de-lis, a tower, an anchor, a sword and a cross pattée. Add a shield first and the other pieces fit around it.",
      "Upload your own picture, like a logo or a drawing, and put it on your flag. Pictures stay on your device.",
      "New symbols: mountains and waves.",
      "Saudi Arabia's emblem no longer leaves green specks on other flags.",
      "Selection boxes now hug each shape, Escape always deselects, and dragging the color picker is one undo step.",
      "Much smoother on phones: dragging a symbol no longer redraws the whole flag, and a pinch works with your fingers on the symbol.",
      "Real flags show their true colors in the color strip (no more stray black on the US, UK, Nepal or Brazil), and tapping picks the part under your finger.",
      "Changing the flag's shape keeps a crest together, undo keeps your flag's name and motto, and taps that change nothing no longer fill the undo list.",
      "Downloads wait for emblems, the nation card no longer puts a white box behind Nepal, edits save when you switch apps, and a broken flag link says so.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Bug fixes",
    items: [
      "Geography no longer skips a question or crashes when you switch between Choices and Type-in after answering, and Play again deals new countries.",
      "Flag Families: tap a flag in a group to move it back, so a wrong sort can always be fixed on a phone.",
      "Border Map: giving up now ends the round and shows your result.",
      "Typing a full country name and pressing Enter picks that country, so Sudan is no longer read as South Sudan, or Oman as Romania, in Border Map, Border Path and Lineage.",
      "The Daily Game and Flagle count once a day: coming back after finishing shows today's result instead of a fresh try.",
      "Frankenflag's score counts halves correctly, Identity Flags' Play again replays the same deck, and the Tier List lets you switch which flag is selected.",
      "World Cup 2026: the arrow buttons change nation again, and going back from a nation's Codex page returns to that nation.",
      "Browse all flags shows full-size tiles on a computer, and the trophy shelf labels no longer overlap on small phones.",
    ],
  },
  {
    date: "2026-10-08",
    title: "Flag Studio: make your own flag",
    items: [
      "New: Flag Studio. Start from any real flag or a blank layout and make it your own.",
      "Tap any stripe, star or emblem to recolor it, or change a color everywhere at once.",
      "Add stars, suns, crescents, crosses and more, then drag, resize and rotate them.",
      "Download your flag as a PNG up to 4K or as an SVG, or share it with a link.",
      "Every flag you make is saved on your device under My flags.",
      "Add real emblems to your flag, like Albania's eagle, Mexico's eagle or Spain's coat of arms, keep their colors or make them one color, or download one on its own as a PNG.",
      "Pick your flag's shape: 1:1, 2:3, 3:5 or 1:2.",
      "Symbols snap to the center of the flag as you drag them.",
      "A design check scores your flag against the classic rules of flag design.",
      "Real flags now open at their official shape, like 10:19 for the United States and 1:1 for Switzerland.",
      "Striped flags are fully editable: change the number of stripes, flip them, and drag a stripe to make it wider.",
      "Nine new symbols, including a maple leaf, shamrock, laurel wreath, wheel, chevron, crescent and star, Nordic cross and saltire.",
      "Resize and rotate symbols with handles on the flag, pinch with two fingers on a phone, or nudge them with the arrow keys. A layers list picks out anything hidden underneath.",
      "Make a nation card: your flag, name and motto in one image, ready to post.",
      "New Random button: a brand-new flag and nation name with one tap.",
      "A new Flag maker page explains Flag Studio, with example flags and five tips for designing a good one.",
      "Tap the red × on a selected symbol or emblem to delete it, and tap the empty table to deselect.",
      "Real or Bot has 600 new computer-made flags from Flag Studio's Random button, for 1,500 in all.",
    ],
  },
  {
    date: "2026-10-08",
    title: "A cleaner look across every game",
    items: [
      "Every game now has the same header: a round back button, the game's name and your score or round in one place.",
      "Next, Play again and the other main buttons look and feel the same in every game, and end screens share one clear layout.",
      "Emoji icons are gone from the game screens, replaced by simple line icons that match the rest of Globalio.",
    ],
  },
  {
    date: "2026-10-02",
    title: "What every flag means",
    items: [
      "Every country page now explains what its flag means: where the colors and symbols come from, who designed it and when it was adopted.",
      "Country pages also list the capital, population, area, flag colors and neighboring countries, with links to their flags.",
      "Syria's page and games now describe its current green-white-black flag, and Taiwan has a full flag history.",
      "Fixed flag descriptions for Mauritania, Japan, Comoros, Antigua and Barbuda, and Guyana.",
      "Globalio opens straight to the home screen, and the welcome tips sit at the top of Today instead of covering it.",
    ],
  },
  {
    date: "2026-09-29",
    title: "Connections, and a much harder Real or Bot",
    items: [
      "New daily game: Connections. Find four groups of four countries, with a new puzzle every day.",
      "Connections gives you six mistakes and three free hints.",
      "Real or Bot now has 900 computer-made flags, and fewer real flags with giveaway crests.",
      "The first visit loads much less: about 0.4 MB of code instead of 1.9 MB.",
      "Every flag image is now served by Globalio itself, so flags no longer go missing when Wikimedia is slow.",
      "Privacy policy and terms updated for visitors in Europe and US states.",
    ],
  },
  {
    date: "2026-09-28",
    title: "Bug fixes across the games",
    items: [
      "Challenge Mode only shows countries with enough region flags, so no more broken images.",
      "Region and city flag games skip a flag that fails to load instead of getting stuck.",
      "Flagle shows full country names on phones.",
      "Typing a name like Niger or Guinea and pressing Enter now works.",
      "Flags are no longer cropped in quizzes.",
      "The whole site now uses the same parchment look.",
    ],
  },
  {
    date: "2026-07-02",
    title: "Flag Forgery",
    items: [
      "New game: spot the real flag against a doctored copy, including Turkey and Jamaica.",
      "Wider layout on desktop and a Top Games shelf.",
    ],
  },
  {
    date: "2026-06-30",
    title: "The flag archive",
    items: [
      "A readable page for every one of the 197 countries, with its flag's history.",
      "Archives of historical states and identity flags.",
    ],
  },
  {
    date: "2026-06-20",
    title: "Four drawing and spotting games",
    items: [
      "New games: GeoPaint, Sketch the Flag, Spot the Error and Flag Outline.",
      "City flags and regional flag symbols added to the Codex.",
    ],
  },
]

export const LAST_UPDATED = CHANGELOG[0].date

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  return `${months[m - 1]} ${d}, ${y}`
}

// Polish country, place and capital names, and the forms they decline into.
//
// Countries: the browser's Intl.DisplayNames("pl") gives most names (no
// download), as Poland writes them: Niemcy, Wielka Brytania, Stany
// Zjednoczone, Holandia, Szwajcaria, Węgry. This list overrides it where that
// name is wrong for a game, too long, has changed between browser versions,
// or is missing; each line says why. The rule, from glossary-pl.md: the name
// the Komisja Standaryzacji Nazw Geograficznych (KSNG) gives as the short
// name, which the MSZ, atlases and the press use; the official, older and
// other forms are still accepted as typed answers. scripts/i18n.test.mjs
// checks a sample, the overrides included. Each country's cases, gender and
// prepositions ("w Polsce", "na Węgrzech", "ze Szwecji") are in
// ../countryCase.ts → PL, keyed by the name shown here; `cases` below is that
// table, for "{country:gen}" in a translation (fill() in ../index.ts).
//
// Typed answers: case, accents, hyphens and spaces are folded away by the
// matcher (Węgry = Wegry), and ł is typed as l too (Łotwa = Lotwa:
// ../places.ts → typedSpellings), so no alias needs a version without them.
import type { PackPart } from "../types"
import { PL_CASES } from "../countryCase"

const part: PackPart = {
  countryNames: {
    // Browser says "Demokratyczna Republika Konga": too long for a button.
    // "DR Konga" is what Polish sport and the press write (the long form,
    // DRK, Kongo-Kinszasa and Zair are accepted), and it never declines:
    // "w DR Konga", "z DR Konga".
    CD: "DR Konga",
    // Browser says "Kongo", which the long form keeps apart from its
    // neighbour, as German's "Republik Kongo" and Italian's "Repubblica del
    // Congo" do. "Kongo" and "Kongo-Brazzaville" are accepted.
    CG: "Republika Konga",
    // Browser says "Côte d’Ivoire"; KSNG and every Polish atlas say
    // Wybrzeże Kości Słoniowej (the French name is accepted).
    CI: "Wybrzeże Kości Słoniowej",
    // Browser says "Mjanma (Birma)": too long for a button. Mjanma is KSNG's
    // name and the press's; Birma and Myanmar are accepted.
    MM: "Mjanma",
    // Browser says "Terytoria Palestyńskie"; our list means the State of Palestine.
    PS: "Palestyna",
    // Not an ISO code: some browsers have none.
    XK: "Kosowo",
    // Pinned so every browser shows the same name, and its forms
    // (countryCase.ts) apply: older browsers say "Republika Czeska",
    // "Macedonia", "Suazi", "Kirgizja", "Mołdowa" or "Türkiye" (accepted
    // when typed).
    CZ: "Czechy",
    MK: "Macedonia Północna",
    SZ: "Eswatini",
    BY: "Białoruś",
    TR: "Turcja",
    TL: "Timor Wschodni",
    KG: "Kirgistan",
    KZ: "Kazachstan",
    MD: "Mołdawia",
    SS: "Sudan Południowy",
    AD: "Andora",
    VA: "Watykan",
    // KSNG's short names, long as they are: no shorter Polish name exists
    // (RPA, Wyspy Zielonego Przylądka and São Tomé i Príncipe are accepted).
    CV: "Republika Zielonego Przylądka",
    ZA: "Republika Południowej Afryki",
    ST: "Wyspy Świętego Tomasza i Książęca",
    // The names people use, pinned (glossary-pl.md → Names): Wielka Brytania,
    // not Zjednoczone Królestwo; Holandia, not Niderlandy; Dominikana, not
    // Republika Dominikańska; Salwador, not El Salvador. The others are accepted.
    GB: "Wielka Brytania",
    NL: "Holandia",
    DO: "Dominikana",
    SV: "Salwador",
  },

  // Other names Polish speakers type: official and older names, short forms,
  // abbreviations. Case, accents, ł, hyphens and spaces are handled by the
  // matcher, so they need no entry; an alias may not be another country's
  // name (tested).
  countryAliases: {
    US: ["USA", "Stany", "Ameryka", "Stany Zjednoczone Ameryki"],
    GB: ["Zjednoczone Królestwo", "Anglia", "Brytania", "UK"],
    NL: ["Niderlandy", "Królestwo Niderlandów"],
    DE: ["RFN", "Republika Federalna Niemiec"],
    AE: ["Emiraty", "Emiraty Arabskie", "ZEA"],
    CD: ["Demokratyczna Republika Konga", "DRK", "Kongo-Kinszasa", "Zair"],
    CG: ["Kongo", "Kongo-Brazzaville"],
    CI: ["Côte d’Ivoire"],
    MM: ["Birma", "Myanmar"],
    PS: ["Państwo Palestyna", "Autonomia Palestyńska"],
    CZ: ["Republika Czeska", "Czechia"],
    MK: ["Macedonia"],
    MD: ["Mołdowa", "Republika Mołdawii"],
    BA: ["Bośnia", "Bośnia-Hercegowina"],
    KG: ["Kirgizja"],
    KR: ["Korea", "Republika Korei"],
    KP: ["KRLD", "Koreańska Republika Ludowo-Demokratyczna"],
    CN: ["ChRL", "Chińska Republika Ludowa"],
    RU: ["Federacja Rosyjska"],
    TL: ["Timor-Leste"],
    TR: ["Türkiye"],
    ZA: ["RPA", "Afryka Południowa"],
    CV: ["Wyspy Zielonego Przylądka", "Zielony Przylądek", "Cabo Verde"],
    ST: ["São Tomé i Príncipe", "Wyspy Świętego Tomasza"],
    SZ: ["Suazi"],
    DO: ["Republika Dominikańska"],
    SV: ["El Salvador"],
    VA: ["Państwo Watykańskie", "Stolica Apostolska"],
    KN: ["Saint Kitts", "Saint Christopher i Nevis"],
    VC: ["Saint Vincent"],
    LC: ["Święta Łucja"],
    TT: ["Trynidad"],
    PG: ["Papua"],
    FM: ["Sfederowane Stany Mikronezji"],
    IR: ["Persja"],
    ET: ["Abisynia"],
    BF: ["Górna Wolta"],
    LK: ["Cejlon"],
    ZW: ["Rodezja"],
  },

  // Places with no ISO code of their own in our data (the UK's nations, the
  // territories in the Codex), by their English name: KSNG's names, which the
  // browser's mostly match. The rest (Jersey, Guernsey, Anguilla, Montserrat,
  // Aruba, Curaçao, Sint Maarten, Bonaire, Saba, Guam, Niue, Tokelau,
  // Gibraltar) are the same in Polish.
  placeNames: {
    England: "Anglia",
    Scotland: "Szkocja",
    Wales: "Walia",
    "Northern Ireland": "Irlandia Północna",
    "Isle of Man": "Wyspa Man",
    Bermuda: "Bermudy",
    "British Virgin Islands": "Brytyjskie Wyspy Dziewicze",
    "Cayman Islands": "Kajmany",
    "Falkland Islands": "Falklandy",
    "Pitcairn Islands": "Pitcairn",
    "St Helena, Ascension & Tristan da Cunha": "Wyspa Świętej Heleny, Wyspa Wniebowstąpienia i Tristan da Cunha",
    "South Georgia & South Sandwich Islands": "Georgia Południowa i Sandwich Południowy",
    "Turks & Caicos Islands": "Turks i Caicos",
    "British Indian Ocean Territory": "Brytyjskie Terytorium Oceanu Indyjskiego",
    "British Antarctic Territory": "Brytyjskie Terytorium Antarktyczne",
    "Akrotiri & Dhekelia": "Akrotiri i Dhekelia",
    "French Polynesia": "Polinezja Francuska",
    "New Caledonia": "Nowa Kaledonia",
    "Saint Pierre and Miquelon": "Saint-Pierre i Miquelon",
    Martinique: "Martynika",
    "Saint Martin": "Saint-Martin",
    Guadeloupe: "Gwadelupa",
    Réunion: "Reunion",
    Mayotte: "Majotta",
    "French Guiana": "Gujana Francuska",
    "Saint Barthélemy": "Saint-Barthélemy",
    "Puerto Rico": "Portoryko",
    "U.S. Virgin Islands": "Wyspy Dziewicze Stanów Zjednoczonych",
    "American Samoa": "Samoa Amerykańskie",
    "Northern Mariana Islands": "Mariany Północne",
    Greenland: "Grenlandia",
    "Faroe Islands": "Wyspy Owcze",
    "Cook Islands": "Wyspy Cooka",
    "Norfolk Island": "Norfolk",
    "Christmas Island": "Wyspa Bożego Narodzenia",
    "Cocos (Keeling) Islands": "Wyspy Kokosowe",
    "Hong Kong": "Hongkong",
    Macau: "Makau",
  },

  // Capitals with a Polish name (Wiedeń, Paryż, Londyn, Pekin, Moskwa, Kair,
  // Waszyngton, Hawana…), plus the accents our English list leaves out
  // (Reykjavík, Lomé, São Tomé, Asunción). Kijów, as Polish has always
  // written it. A capital's name also names the cities and regions spelt
  // like it (cityName, regionName), so Victoria (the Seychelles') has no
  // entry: Australia's state is Wiktoria, Canada's city stays Victoria.
  capitals: {
    Vienna: "Wiedeń",
    Minsk: "Mińsk",
    Zagreb: "Zagrzeb",
    Ouagadougou: "Wagadugu",
    "Sri Jayawardenepura Kotte": "Sri Dźajawardanapura Kotte",
    Brussels: "Bruksela",
    Sarajevo: "Sarajewo",
    Nicosia: "Nikozja",
    Prague: "Praga",
    Copenhagen: "Kopenhaga",
    Paris: "Paryż",
    Athens: "Ateny",
    Budapest: "Budapeszt",
    Reykjavik: "Reykjavík",
    Rome: "Rzym",
    Pristina: "Prisztina",
    Riga: "Ryga",
    Vilnius: "Wilno",
    "Luxembourg City": "Luksemburg",
    Chisinau: "Kiszyniów",
    Monaco: "Monako",
    Warsaw: "Warszawa",
    Lisbon: "Lizbona",
    Bucharest: "Bukareszt",
    Moscow: "Moskwa",
    "San Marino City": "San Marino",
    Belgrade: "Belgrad",
    Bratislava: "Bratysława",
    Ljubljana: "Lublana",
    Stockholm: "Sztokholm",
    Bern: "Berno",
    Kyiv: "Kijów",
    London: "Londyn",
    "Vatican City": "Watykan",
    Algiers: "Algier",
    Yaounde: "Jaunde",
    "N'Djamena": "Ndżamena",
    Kinshasa: "Kinszasa",
    Yamoussoukro: "Jamusukro",
    "Djibouti City": "Dżibuti",
    Cairo: "Kair",
    "Addis Ababa": "Addis Abeba",
    Accra: "Akra",
    Conakry: "Konakry",
    Tripoli: "Trypolis",
    Nouakchott: "Nawakszut",
    Niamey: "Niamej",
    Abuja: "Abudża",
    "Sao Tome": "São Tomé",
    Mogadishu: "Mogadiszu",
    Juba: "Dżuba",
    Khartoum: "Chartum",
    Lome: "Lomé",
    Yerevan: "Erywań",
    Beijing: "Pekin",
    "New Delhi": "Nowe Delhi",
    Jakarta: "Dżakarta",
    Tokyo: "Tokio",
    Bishkek: "Biszkek",
    Vientiane: "Wientian",
    Ulaanbaatar: "Ułan Bator",
    Kathmandu: "Katmandu",
    Pyongyang: "Pjongjang",
    Singapore: "Singapur",
    Seoul: "Seul",
    Taipei: "Tajpej",
    Dushanbe: "Duszanbe",
    Ashgabat: "Aszchabad",
    Tashkent: "Taszkent",
    Tehran: "Teheran",
    Baghdad: "Bagdad",
    Jerusalem: "Jerozolima",
    "Kuwait City": "Kuwejt",
    Beirut: "Bejrut",
    Muscat: "Maskat",
    Riyadh: "Rijad",
    Damascus: "Damaszek",
    "Abu Dhabi": "Abu Zabi",
    Sanaa: "Sana",
    Brasilia: "Brasília",
    "San Jose": "San José",
    Havana: "Hawana",
    "Guatemala City": "Gwatemala",
    "Mexico City": "Meksyk",
    "Panama City": "Panama",
    Asuncion: "Asunción",
    "Port of Spain": "Port-of-Spain",
    "Washington, D.C.": "Waszyngton",
    "South Tarawa": "Tarawa Południowa",
    Nukualofa: "Nuku’alofa",
  },

  // Every country's other cases (../countryCase.ts → PL), and the UK's
  // nations', keyed by the name shown: "{country:gen}" reads them. A place,
  // capital or region a translation needs declined goes here too.
  cases: {
    ...PL_CASES,
    Anglia: { gen: "Anglii", dat: "Anglii", acc: "Anglię", ins: "Anglią", loc: "Anglii" },
    Szkocja: { gen: "Szkocji", dat: "Szkocji", acc: "Szkocję", ins: "Szkocją", loc: "Szkocji" },
    Walia: { gen: "Walii", dat: "Walii", acc: "Walię", ins: "Walią", loc: "Walii" },
    "Irlandia Północna": { gen: "Irlandii Północnej", dat: "Irlandii Północnej", acc: "Irlandię Północną", ins: "Irlandią Północną", loc: "Irlandii Północnej" },
  },
}

export default part

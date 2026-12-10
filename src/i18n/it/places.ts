// Italian country, place and capital names.
//
// Countries: the browser's Intl.DisplayNames("it") gives most names (no
// download), as Italy writes them: Germania, Regno Unito, Stati Uniti,
// Paesi Bassi, Costa d’Avorio, Svizzera. This list overrides it where that
// name is wrong for a game, too long, has changed between browser versions,
// or is missing; each line says why. The rule, from glossary-it.md: the name
// the Italian press and atlases use (the Farnesina's list of countries,
// Treccani, De Agostini), as read the same in Italy, Ticino and San Marino;
// the official, older and other forms are still accepted as typed answers.
// scripts/i18n.test.mjs checks a sample, the overrides included. Each
// country's article and in/to form ("la Francia", "negli Stati Uniti", "a
// Cuba") is in ../countryCase.ts → IT, keyed by the name shown here.
//
// Typed answers: case, accents, hyphens, apostrophes and spaces are folded
// away by the matcher (Perù = Peru = Peru', Costa d’Avorio = Costa d'Avorio),
// so no alias needs a version without them.
import type { PackPart } from "../types"

const part: PackPart = {
  countryNames: {
    // Browser says "Congo - Kinshasa" (colloquial, with a spaced hyphen); our
    // English list says "DR Congo", and Italian football and the press write
    // RD Congo (Repubblica Democratica del Congo, RDC accepted).
    CD: "RD Congo",
    // Browser says "Congo-Brazzaville"; the long form keeps it apart from its
    // neighbour, as German's "Republik Kongo" does.
    CG: "Repubblica del Congo",
    // Pinned with the typographic apostrophe, as every Italian string has it.
    CI: "Costa d’Avorio",
    // Browser says "Myanmar (Birmania)": too long for a button. Myanmar is
    // what the Farnesina and most of the press write; Birmania is accepted.
    MM: "Myanmar",
    // Browser says "Territori Palestinesi"; our list means the State of Palestine.
    PS: "Palestina",
    // Not an ISO code: some browsers have none.
    XK: "Kosovo",
    // Browser says "Cechia", the official short name that hardly anyone in
    // Italy uses yet: the press, the atlases and sport say Repubblica Ceca.
    // Cechia is accepted.
    CZ: "Repubblica Ceca",
    // Older browsers say "Macedonia", "Swaziland", "Kazakhstan" or "Türkiye"
    // (accepted when typed); pinned to today's Italian names so every browser
    // shows the same one, and its article (countryCase.ts) applies.
    MK: "Macedonia del Nord",
    SZ: "Eswatini",
    BY: "Bielorussia",
    TR: "Turchia",
    TL: "Timor Est",
    KG: "Kirghizistan",
    KZ: "Kazakistan",
    MD: "Moldavia",
    SS: "Sud Sudan",
    BH: "Bahrein",
    VA: "Città del Vaticano",
  },

  // Other names Italian speakers type: official and older names, short forms,
  // other countries' spellings. Case, accents, hyphens and spaces are handled
  // by the matcher, so they need no entry; an alias may not be another
  // country's name (tested). The plural and compound names are listed with
  // their article too ("gli Stati Uniti"), as people type them that way.
  countryAliases: {
    US: ["USA", "gli USA", "gli Stati Uniti", "Stati Uniti d’America", "America"],
    GB: ["il Regno Unito", "Gran Bretagna", "Inghilterra", "UK"],
    NL: ["i Paesi Bassi", "Olanda", "l’Olanda"],
    AE: ["gli Emirati Arabi Uniti", "Emirati", "EAU"],
    PH: ["le Filippine"],
    MV: ["le Maldive"],
    BS: ["le Bahamas"],
    MH: ["le Isole Marshall", "Marshall"],
    SB: ["le Isole Salomone", "Salomone"],
    SC: ["le Seychelles"],
    KM: ["le Comore"],
    FJ: ["le Figi"],
    CF: ["la Repubblica Centrafricana", "Centrafrica"],
    DO: ["la Repubblica Dominicana"],
    CG: ["la Repubblica del Congo", "Congo-Brazzaville"],
    CD: ["Repubblica Democratica del Congo", "la RD Congo", "RDC", "Congo-Kinshasa", "Zaire"],
    VA: ["Vaticano", "il Vaticano", "Stato della Città del Vaticano", "Santa Sede"],
    MM: ["Birmania"],
    PS: ["Stato di Palestina", "Territori palestinesi"],
    CZ: ["Cechia", "la Repubblica Ceca"],
    MK: ["Macedonia"],
    MD: ["Moldova", "Repubblica di Moldavia"],
    BA: ["Bosnia", "Bosnia-Erzegovina"],
    KG: ["Kirghizia"],
    KR: ["Corea", "Repubblica di Corea"],
    KP: ["Repubblica Popolare Democratica di Corea"],
    CN: ["Repubblica Popolare Cinese"],
    RU: ["Federazione Russa"],
    TL: ["Timor Orientale"],
    TR: ["Türkiye"],
    ZA: ["Sud Africa", "Repubblica Sudafricana"],
    SS: ["Sudan del Sud"],
    CV: ["Capoverde"],
    KN: ["Saint Kitts", "San Cristoforo e Nevis"],
    VC: ["Saint Vincent"],
    LC: ["Santa Lucia"],
    TT: ["Trinidad"],
    PG: ["Papua"],
    FM: ["Stati Federati di Micronesia"],
    MU: ["isola di Mauritius", "Maurizio"],
    VN: ["Viet Nam"],
    IR: ["Persia"],
    ET: ["Abissinia"],
    BF: ["Alto Volta", "Burkina"],
    LK: ["Ceylon"],
    ZW: ["Rhodesia"],
  },

  // Places with no ISO code of their own in our data (the UK's nations, the
  // territories in the Codex), by their English name: the names Italian
  // atlases use (and the browser's, Intl.DisplayNames). The rest (Jersey,
  // Aruba, Curaçao, Sint Maarten, Guam, Hong Kong, Niue…) are the same in
  // Italian.
  placeNames: {
    England: "Inghilterra",
    Scotland: "Scozia",
    Wales: "Galles",
    "Northern Ireland": "Irlanda del Nord",
    "Isle of Man": "Isola di Man",
    "British Virgin Islands": "Isole Vergini britanniche",
    "Cayman Islands": "Isole Cayman",
    "Falkland Islands": "Isole Falkland",
    "Pitcairn Islands": "Isole Pitcairn",
    "St Helena, Ascension & Tristan da Cunha": "Sant’Elena, Ascensione e Tristan da Cunha",
    "South Georgia & South Sandwich Islands": "Georgia del Sud e Isole Sandwich Australi",
    "Turks & Caicos Islands": "Isole Turks e Caicos",
    "British Indian Ocean Territory": "Territorio britannico dell’Oceano Indiano",
    "British Antarctic Territory": "Territorio antartico britannico",
    "Akrotiri & Dhekelia": "Akrotiri e Dhekelia",
    Gibraltar: "Gibilterra",
    "French Polynesia": "Polinesia francese",
    "New Caledonia": "Nuova Caledonia",
    "Saint Pierre and Miquelon": "Saint-Pierre e Miquelon",
    "Saint Martin": "Saint-Martin",
    Réunion: "Riunione",
    "French Guiana": "Guyana francese",
    Martinique: "Martinica",
    Guadeloupe: "Guadalupa",
    "Saint Barthélemy": "Saint-Barthélemy",
    "Puerto Rico": "Porto Rico",
    "U.S. Virgin Islands": "Isole Vergini americane",
    "American Samoa": "Samoa americane",
    "Northern Mariana Islands": "Isole Marianne Settentrionali",
    Greenland: "Groenlandia",
    "Faroe Islands": "Isole Fær Øer",
    "Cook Islands": "Isole Cook",
    "Norfolk Island": "Isola Norfolk",
    "Christmas Island": "Isola di Natale",
    "Cocos (Keeling) Islands": "Isole Cocos",
    Macau: "Macao",
  },

  // Capitals with an Italian name (Londra, Parigi, Berlino, Pechino, Mosca,
  // Città del Messico, Il Cairo, L’Avana…), plus the accents and the
  // typographic apostrophe our English list leaves out (Yaoundé, Lomé,
  // N’Djamena, Bogotà, Asunción). Kiev, as most of the Italian press still
  // writes it (Kyiv is accepted; see the glossary's open questions). A
  // capital whose name starts with its own article (Il Cairo, L’Avana)
  // joins it to the preposition after filling: "del Cairo", "all’Avana"
  // (../grammar.ts).
  capitals: {
    Brussels: "Bruxelles",
    Copenhagen: "Copenaghen",
    Prague: "Praga",
    Paris: "Parigi",
    Berlin: "Berlino",
    Athens: "Atene",
    Reykjavik: "Reykjavík",
    Dublin: "Dublino",
    Rome: "Roma",
    "Luxembourg City": "Lussemburgo",
    Valletta: "La Valletta",
    Chisinau: "Chișinău",
    Warsaw: "Varsavia",
    Lisbon: "Lisbona",
    Bucharest: "Bucarest",
    Moscow: "Mosca",
    "San Marino City": "San Marino",
    Belgrade: "Belgrado",
    Ljubljana: "Lubiana",
    Stockholm: "Stoccolma",
    Bern: "Berna",
    Kyiv: "Kiev",
    London: "Londra",
    Zagreb: "Zagabria",
    "Vatican City": "Città del Vaticano",
    Algiers: "Algeri",
    Yaounde: "Yaoundé",
    "N'Djamena": "N’Djamena",
    "Djibouti City": "Gibuti",
    Cairo: "Il Cairo",
    "Addis Ababa": "Addis Abeba",
    Lome: "Lomé",
    Tunis: "Tunisi",
    "Sao Tome": "São Tomé",
    Mogadishu: "Mogadiscio",
    Khartoum: "Khartum",
    Yerevan: "Erevan",
    Dhaka: "Dacca",
    Beijing: "Pechino",
    "New Delhi": "Nuova Delhi",
    Jakarta: "Giacarta",
    Male: "Malé",
    Ulaanbaatar: "Ulan Bator",
    Tehran: "Teheran",
    Jerusalem: "Gerusalemme",
    "Kuwait City": "Città del Kuwait",
    Muscat: "Mascate",
    Riyadh: "Riad",
    Damascus: "Damasco",
    Sanaa: "Sana’a",
    "Saint John's": "Saint John’s",
    Brasilia: "Brasília",
    // Not "Santiago del Cile": a capital's name also names the regions and
    // cities spelt like it (cityName, regionName), and the Dominican
    // Republic's Santiago is no Chilean city.
    Bogota: "Bogotà",
    "San Jose": "San José",
    Havana: "L’Avana",
    "Saint George's": "Saint George’s",
    "Guatemala City": "Città del Guatemala",
    "Mexico City": "Città del Messico",
    "Panama City": "Città di Panama",
    Asuncion: "Asunción",
    "Washington, D.C.": "Washington",
    "South Tarawa": "Tarawa Sud",
    Nukualofa: "Nuku’alofa",
  },
}

export default part

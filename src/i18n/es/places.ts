// Spanish country, place and capital names.
//
// Countries: the browser's Intl.DisplayNames("es") gives most names (no
// download). This list overrides it where that name is wrong for a game, too
// long, Spain-only where Latin America says otherwise, has changed between
// browser versions, or is missing; each line says why. The rule, from
// glossary-es.md: the name the RAE and Fundéu recommend and Spanish-language
// news uses on both sides of the Atlantic; the official or other regional
// form is still accepted as a typed answer. scripts/i18n.test.mjs checks a
// sample, the overrides included.
//
// Typed answers: case, accents and ñ are folded away by the matcher
// (España = Espana = espana), so no alias needs a version without them.
import type { PackPart } from "../types"

const part: PackPart = {
  countryNames: {
    // Browser says "Congo": it fits both Congos. Our English list says
    // "Republic of the Congo" / "DR Congo"; es-419 already says this.
    CG: "República del Congo",
    CD: "República Democrática del Congo",
    // Browser says "Côte d’Ivoire" (official, accepted when typed); the RAE,
    // Fundéu, es-419 and the news say Costa de Marfil.
    CI: "Costa de Marfil",
    // Browser says "Myanmar (Birmania)": too long for a button.
    MM: "Myanmar",
    // Browser says "Timor-Leste" (official, accepted when typed); es-419,
    // Fundéu and the news say Timor Oriental.
    TL: "Timor Oriental",
    // Browser says "Territorios Palestinos"; our list means the State of Palestine.
    PS: "Palestina",
    // Browser says "Arabia Saudí" (Spain's usual form, accepted when typed);
    // Latin America says Arabia Saudita, and the RAE accepts both.
    SA: "Arabia Saudita",
    // Not an ISO code: some browsers have no name for it.
    XK: "Kosovo",
    // Older browsers still say "República Checa", "Macedonia", "Suazilandia"
    // or "Belarús", and some "Eswatini"; pinned to the RAE and Fundéu forms
    // so every browser shows the same name.
    CZ: "Chequia",
    MK: "Macedonia del Norte",
    SZ: "Esuatini",
    BY: "Bielorrusia",
    TR: "Turquía",
  },

  // Other names Spanish speakers type. Case, accents, ñ, hyphens and spaces
  // are handled by the matcher, so they need no entry; an alias may not be
  // another country's name (tested). Names that take an article are listed
  // with it too ("el Reino Unido"), as people type them that way.
  countryAliases: {
    US: ["EEUU", "EE. UU.", "EE.UU.", "EUA", "USA", "Estados Unidos de América"],
    GB: ["el Reino Unido", "Gran Bretaña", "Inglaterra", "UK"],
    NL: ["los Países Bajos", "Holanda"],
    AE: ["los Emiratos Árabes Unidos", "EAU", "Emiratos"],
    LB: ["el Líbano"],
    DO: ["la República Dominicana", "Dominicana", "RD"],
    CF: ["la República Centroafricana", "RCA"],
    CG: ["la República del Congo", "Congo-Brazzaville"],
    CD: ["la República Democrática del Congo", "RD Congo", "RDC", "Congo-Kinshasa", "Zaire"],
    VA: ["la Ciudad del Vaticano", "Vaticano", "Santa Sede"],
    BS: ["las Bahamas", "Islas Bahamas"],
    MH: ["las Islas Marshall", "Marshall"],
    SB: ["las Islas Salomón", "Salomón"],
    CI: ["Côte d’Ivoire", "Cote d'Ivoire"],
    MM: ["Birmania"],
    TL: ["Timor-Leste", "Timor Este"],
    PS: ["Territorios Palestinos", "Estado de Palestina"],
    SA: ["Arabia Saudí"],
    CZ: ["República Checa"],
    MK: ["Macedonia"],
    SZ: ["Eswatini", "Suazilandia"],
    BY: ["Belarús"],
    MD: ["República de Moldavia", "Moldova"],
    BA: ["Bosnia", "Bosnia-Herzegovina"],
    KN: ["San Cristóbal", "Saint Kitts y Nevis"],
    VC: ["San Vicente"],
    TT: ["Trinidad"],
    AG: ["Antigua"],
    ST: ["Santo Tomé"],
    PG: ["Papúa"],
    FM: ["Estados Federados de Micronesia"],
    MV: ["Islas Maldivas"],
    BH: ["Bahréin"],
    KG: ["Kirguizistán"],
    KZ: ["Kazajstán"],
    IR: ["Persia"],
    ET: ["Abisinia"],
    RU: ["Federación de Rusia", "Federación Rusa"],
    CN: ["República Popular China"],
    KR: ["República de Corea"],
    KP: ["República Popular Democrática de Corea"],
  },

  // Places with no ISO code of their own in our data (the UK's nations, the
  // territories in the Codex), by their English name: the Spanish names the
  // browser uses for them too (Intl.DisplayNames), which follow the RAE and
  // Fundéu. The rest (Gibraltar, Aruba, Puerto Rico, Sint Maarten…) are the
  // same in Spanish.
  placeNames: {
    England: "Inglaterra",
    Scotland: "Escocia",
    Wales: "Gales",
    "Northern Ireland": "Irlanda del Norte",
    "Isle of Man": "Isla de Man",
    Guernsey: "Guernesey",
    Anguilla: "Anguila",
    Bermuda: "Bermudas",
    "British Virgin Islands": "Islas Vírgenes Británicas",
    "Cayman Islands": "Islas Caimán",
    // The name every Spanish-speaking country uses, Spain's news included.
    "Falkland Islands": "Islas Malvinas",
    "Pitcairn Islands": "Islas Pitcairn",
    "St Helena, Ascension & Tristan da Cunha": "Santa Elena, Ascensión y Tristán de Acuña",
    "South Georgia & South Sandwich Islands": "Islas Georgia del Sur y Sandwich del Sur",
    "Turks & Caicos Islands": "Islas Turcas y Caicos",
    "British Indian Ocean Territory": "Territorio Británico del Océano Índico",
    "British Antarctic Territory": "Territorio Antártico Británico",
    "Akrotiri & Dhekelia": "Acrotiri y Dhekelia",
    Curaçao: "Curazao",
    "Sint Eustatius": "San Eustaquio",
    "French Polynesia": "Polinesia Francesa",
    "New Caledonia": "Nueva Caledonia",
    "Saint Pierre and Miquelon": "San Pedro y Miquelón",
    Martinique: "Martinica",
    "Saint Martin": "San Martín",
    Guadeloupe: "Guadalupe",
    Réunion: "Reunión",
    "French Guiana": "Guayana Francesa",
    "Saint Barthélemy": "San Bartolomé",
    "U.S. Virgin Islands": "Islas Vírgenes de EE.\u00a0UU.",
    "American Samoa": "Samoa Americana",
    "Northern Mariana Islands": "Islas Marianas del Norte",
    Greenland: "Groenlandia",
    "Faroe Islands": "Islas Feroe",
    "Cook Islands": "Islas Cook",
    "Norfolk Island": "Isla Norfolk",
    "Christmas Island": "Isla de Navidad",
    "Cocos (Keeling) Islands": "Islas Cocos",
    Macau: "Macao",
  },

  // Capitals with a standard Spanish name (RAE, Fundéu), plus the accents our
  // English list leaves out. The rest are the same in Spanish.
  capitals: {
    "Andorra la Vella": "Andorra la Vieja",
    Vienna: "Viena",
    Brussels: "Bruselas",
    Sofia: "Sofía",
    Prague: "Praga",
    Copenhagen: "Copenhague",
    Tallinn: "Tallin",
    Vilnius: "Vilna",
    Paris: "París",
    Berlin: "Berlín",
    Athens: "Atenas",
    Reykjavik: "Reikiavik",
    Dublin: "Dublín",
    Rome: "Roma",
    "Luxembourg City": "Luxemburgo",
    Valletta: "La Valeta",
    Chisinau: "Chisináu",
    Monaco: "Mónaco",
    Amsterdam: "Ámsterdam",
    Skopje: "Skopie",
    Warsaw: "Varsovia",
    Lisbon: "Lisboa",
    Bucharest: "Bucarest",
    Moscow: "Moscú",
    "San Marino City": "San Marino",
    Belgrade: "Belgrado",
    Ljubljana: "Liubliana",
    Stockholm: "Estocolmo",
    Bern: "Berna",
    // Fundéu still recommends Kiev; Kyiv (the English) is accepted when typed.
    Kyiv: "Kiev",
    London: "Londres",
    "Vatican City": "Ciudad del Vaticano",
    Algiers: "Argel",
    Ouagadougou: "Uagadugú",
    Yaounde: "Yaundé",
    "N'Djamena": "Yamena",
    "Djibouti City": "Yibuti",
    Cairo: "El Cairo",
    "Addis Ababa": "Adís Abeba",
    Bissau: "Bisáu",
    Tripoli: "Trípoli",
    Nouakchott: "Nuakchot",
    "Sao Tome": "Santo Tomé",
    Mogadishu: "Mogadiscio",
    Khartoum: "Jartum",
    Lome: "Lomé",
    Tunis: "Túnez",
    Yerevan: "Ereván",
    Baku: "Bakú",
    Dhaka: "Daca",
    Thimphu: "Timbu",
    "Phnom Penh": "Nom Pen",
    Beijing: "Pekín",
    Tbilisi: "Tiflis",
    "New Delhi": "Nueva Delhi",
    Jakarta: "Yakarta",
    Tokyo: "Tokio",
    Bishkek: "Biskek",
    Astana: "Astaná",
    Vientiane: "Vientián",
    Male: "Malé",
    Ulaanbaatar: "Ulán Bator",
    Naypyidaw: "Naipyidó",
    Kathmandu: "Katmandú",
    Pyongyang: "Pionyang",
    Singapore: "Singapur",
    Seoul: "Seúl",
    Taipei: "Taipéi",
    Dushanbe: "Dusambé",
    Ashgabat: "Asjabad",
    Tashkent: "Taskent",
    Hanoi: "Hanói",
    Tehran: "Teherán",
    Baghdad: "Bagdad",
    Jerusalem: "Jerusalén",
    Amman: "Amán",
    "Kuwait City": "Kuwait",
    Muscat: "Mascate",
    Ramallah: "Ramala",
    Riyadh: "Riad",
    Damascus: "Damasco",
    "Abu Dhabi": "Abu Dabi",
    Sanaa: "Saná",
    Nassau: "Nasáu",
    Bogota: "Bogotá",
    "San Jose": "San José",
    Havana: "La Habana",
    "Guatemala City": "Ciudad de Guatemala",
    "Port-au-Prince": "Puerto Príncipe",
    "Mexico City": "Ciudad de México",
    "Panama City": "Ciudad de Panamá",
    Asuncion: "Asunción",
    "Port of Spain": "Puerto España",
    "Washington, D.C.": "Washington D. C.",
    "South Tarawa": "Tarawa Sur",
  },
}

export default part

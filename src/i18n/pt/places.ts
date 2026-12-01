// Brazilian Portuguese country, place and capital names.
//
// Countries: the browser's Intl.DisplayNames("pt") gives most names (no
// download), and its "pt" is Brazil's: Irã, Quênia, Vietnã, Polônia,
// Moldávia. This list overrides it where that name is wrong for a game, too
// long, has changed between browser versions, or is missing; each line says
// why. The rule, from glossary-pt.md: the name Brazilian news, the Senate's
// style guide (Manual de Comunicação do Senado Federal → Países) and
// Itamaraty use; Portugal's spelling (Irão, Quénia, Vietname) and the
// official or older forms are still accepted as typed answers.
// scripts/i18n.test.mjs checks a sample, the overrides included. Each
// country's article ("o Brasil", "a França", "Portugal") is in
// ../countryCase.ts → PT, keyed by the name shown here.
//
// Typed answers: case, accents, ç and the tilde are folded away by the
// matcher (França = Franca = franca, Japão = Japao), and so are hyphens and
// spaces, so no alias needs a version without them.
import type { PackPart } from "../types"

const part: PackPart = {
  countryNames: {
    // Browser says "Congo - Kinshasa" (colloquial, and "Congo-Kinshasa" in
    // pt-PT); our English list says "DR Congo", and Brazilian news and the
    // Senate say República Democrática do Congo.
    CD: "República Democrática do Congo",
    // pt-PT says "Congo-Brazzaville"; pinned to the Brazilian browser's name.
    CG: "República do Congo",
    // pt-PT says "Côte d’Ivoire (Costa do Marfim)"; Brazil says Costa do Marfim.
    CI: "Costa do Marfim",
    // Browser says "Mianmar (Birmânia)": too long for a button. Mianmar is
    // the Senate's and Itamaraty's spelling; Myanmar and Birmânia are accepted.
    MM: "Mianmar",
    // Browser says "Territórios palestinos"; our list means the State of Palestine.
    PS: "Palestina",
    // Not an ISO code: some browsers have no name for it.
    XK: "Kosovo",
    // Older browsers still say "República Tcheca", "Macedônia" or
    // "Suazilândia" (accepted when typed); pinned to today's names so every
    // browser shows the same one, and its article (countryCase.ts) applies.
    CZ: "Tchéquia",
    MK: "Macedônia do Norte",
    SZ: "Essuatíni",
    BY: "Bielorrússia",
    TR: "Turquia",
  },

  // Other names Portuguese speakers type: Portugal's spellings where they
  // fold differently from Brazil's (Irão, Vietname), older and official
  // names, short forms. Case, accents, ç, the tilde, hyphens and spaces are
  // handled by the matcher, so they need no entry; an alias may not be
  // another country's name (tested). The plural and compound names are
  // listed with their article too ("os Estados Unidos"), as people type them
  // that way.
  countryAliases: {
    US: ["EUA", "E.U.A.", "USA", "os EUA", "os Estados Unidos", "Estados Unidos da América"],
    GB: ["o Reino Unido", "Grã-Bretanha", "Inglaterra", "UK"],
    NL: ["os Países Baixos", "Holanda", "a Holanda"],
    AE: ["os Emirados Árabes Unidos", "Emirados Árabes", "Emirados", "EAU"],
    PH: ["as Filipinas"],
    MV: ["as Maldivas", "Ilhas Maldivas"],
    BS: ["as Bahamas", "Baamas", "Ilhas Bahamas"],
    MH: ["as Ilhas Marshall", "Marshall"],
    SB: ["as Ilhas Salomão", "Salomão"],
    SC: ["as Seicheles"],
    KM: ["as Comores", "Ilhas Comores"],
    CF: ["a República Centro-Africana", "RCA"],
    DO: ["a República Dominicana", "Dominicana"],
    CG: ["a República do Congo", "Congo-Brazzaville"],
    CD: ["a República Democrática do Congo", "RD do Congo", "RD Congo", "RDC", "Congo-Kinshasa", "Zaire"],
    VA: ["a Cidade do Vaticano", "Vaticano", "o Vaticano", "Santa Sé"],
    CI: ["Côte d’Ivoire", "Cote d'Ivoire"],
    MM: ["Birmânia"],
    TL: ["Timor Oriental"],
    PS: ["Territórios Palestinos", "Estado da Palestina"],
    CZ: ["República Tcheca", "Chéquia", "República Checa"],
    MK: ["Macedônia", "Macedónia"],
    SZ: ["Suazilândia"],
    BY: ["Bielo-Rússia"],
    MD: ["República da Moldávia", "Moldova"],
    BA: ["Bósnia", "Bósnia-Herzegovina"],
    BH: ["Bahrein", "Barém"],
    BJ: ["Benim"],
    DJ: ["Jibuti"],
    IR: ["Irão", "Pérsia"],
    VN: ["Vietname"],
    SG: ["Cingapura"],
    TJ: ["Tajiquistão"],
    UZ: ["Usbequistão"],
    TM: ["Turquemenistão"],
    MU: ["Maurícia", "Ilhas Maurício"],
    KN: ["São Cristóvão e Neves", "São Cristóvão", "Saint Kitts e Nevis"],
    VC: ["São Vicente"],
    TT: ["Trinidad", "Trindade e Tobago"],
    AG: ["Antígua"],
    ST: ["São Tomé"],
    PG: ["Papua"],
    FM: ["Estados Federados da Micronésia"],
    SV: ["Salvador"],
    SM: ["São Marinho"],
    LI: ["Listenstaine"],
    ET: ["Abissínia"],
    RU: ["Federação Russa"],
    CN: ["República Popular da China"],
    KR: ["República da Coreia"],
    KP: ["República Popular Democrática da Coreia"],
  },

  // Places with no ISO code of their own in our data (the UK's nations, the
  // territories in the Codex), by their English name: the Brazilian names the
  // browser uses for them too (Intl.DisplayNames), except where Brazilian
  // reference works and news use another (Ilha do Natal). The rest (Jersey,
  // Gibraltar, Aruba, Curaçao, Sint Maarten, Guam, Hong Kong, Macau…) are
  // the same in Portuguese.
  placeNames: {
    England: "Inglaterra",
    Scotland: "Escócia",
    Wales: "País de Gales",
    "Northern Ireland": "Irlanda do Norte",
    "Isle of Man": "Ilha de Man",
    Anguilla: "Anguila",
    Bermuda: "Bermudas",
    "British Virgin Islands": "Ilhas Virgens Britânicas",
    "Cayman Islands": "Ilhas Cayman",
    // The name Brazil uses, officially and in the news.
    "Falkland Islands": "Ilhas Malvinas",
    "Pitcairn Islands": "Ilhas Pitcairn",
    "St Helena, Ascension & Tristan da Cunha": "Santa Helena, Ascensão e Tristão da Cunha",
    "South Georgia & South Sandwich Islands": "Ilhas Geórgia do Sul e Sandwich do Sul",
    "Turks & Caicos Islands": "Ilhas Turcas e Caicos",
    "British Indian Ocean Territory": "Território Britânico do Oceano Índico",
    "British Antarctic Territory": "Território Antártico Britânico",
    "Akrotiri & Dhekelia": "Acrotíri e Deceleia",
    "Sint Eustatius": "Santo Eustáquio",
    "French Polynesia": "Polinésia Francesa",
    "New Caledonia": "Nova Caledônia",
    "Saint Pierre and Miquelon": "São Pedro e Miquelão",
    Martinique: "Martinica",
    "Saint Martin": "São Martinho",
    Guadeloupe: "Guadalupe",
    Réunion: "Reunião",
    "French Guiana": "Guiana Francesa",
    "Saint Barthélemy": "São Bartolomeu",
    "Puerto Rico": "Porto Rico",
    "U.S. Virgin Islands": "Ilhas Virgens Americanas",
    "American Samoa": "Samoa Americana",
    "Northern Mariana Islands": "Ilhas Marianas do Norte",
    Greenland: "Groenlândia",
    "Faroe Islands": "Ilhas Faroé",
    "Cook Islands": "Ilhas Cook",
    "Norfolk Island": "Ilha Norfolk",
    // The browser says "Ilha Christmas"; Brazilian reference works say Ilha do Natal.
    "Christmas Island": "Ilha do Natal",
    "Cocos (Keeling) Islands": "Ilhas Cocos",
  },

  // Capitals with a standard Portuguese name, in Brazil's form where Brazil
  // and Portugal differ (Moscou, not Moscovo; Teerã, not Teerão; Madri, not
  // Madrid; Amsterdã, Copenhague, Helsinque, Bagdá, Montevidéu), plus the
  // accents our English list leaves out. Names Brazilian news leaves as the
  // country writes them (Phnom Penh, Pyongyang, Tashkent, Abu Dhabi,
  // Washington, D.C.) need no entry; Bangkok is Bangcoc, as Itamaraty and
  // the Brazilian press write it.
  capitals: {
    "Andorra la Vella": "Andorra-a-Velha",
    Vienna: "Viena",
    Brussels: "Bruxelas",
    Sofia: "Sófia",
    Nicosia: "Nicósia",
    Prague: "Praga",
    Copenhagen: "Copenhague",
    Helsinki: "Helsinque",
    Berlin: "Berlim",
    Athens: "Atenas",
    Budapest: "Budapeste",
    Reykjavik: "Reykjavík",
    Rome: "Roma",
    "Luxembourg City": "Luxemburgo",
    Valletta: "Valeta",
    Monaco: "Mônaco",
    Amsterdam: "Amsterdã",
    Warsaw: "Varsóvia",
    Lisbon: "Lisboa",
    Bucharest: "Bucareste",
    Moscow: "Moscou",
    "San Marino City": "San Marino",
    Belgrade: "Belgrado",
    Ljubljana: "Liubliana",
    Madrid: "Madri",
    Stockholm: "Estocolmo",
    Bern: "Berna",
    // Brazilian news still says Kiev; Kyiv (the English) is accepted when typed.
    Kyiv: "Kiev",
    London: "Londres",
    "Vatican City": "Cidade do Vaticano",
    Algiers: "Argel",
    Ouagadougou: "Uagadugu",
    Yaounde: "Iaundé",
    "Djibouti City": "Djibuti",
    "Addis Ababa": "Adis Abeba",
    Accra: "Acra",
    Conakry: "Conacri",
    Nairobi: "Nairóbi",
    Monrovia: "Monróvia",
    Tripoli: "Trípoli",
    "Sao Tome": "São Tomé",
    Dakar: "Dacar",
    // Equatorial Guinea's new capital, in Portuguese (one of its official languages).
    "Ciudad de la Paz": "Cidade da Paz",
    Victoria: "Vitória",
    Mogadishu: "Mogadíscio",
    Pretoria: "Pretória",
    Khartoum: "Cartum",
    Lome: "Lomé",
    Tunis: "Túnis",
    Kabul: "Cabul",
    // Ierevan, as Itamaraty and the Brazilian press write it (Portugal: Erevan).
    Yerevan: "Ierevan",
    Dhaka: "Daca",
    Beijing: "Pequim",
    "New Delhi": "Nova Délhi",
    Jakarta: "Jacarta",
    Tokyo: "Tóquio",
    Male: "Malé",
    Ulaanbaatar: "Ulan Bator",
    Kathmandu: "Katmandu",
    Singapore: "Singapura",
    Seoul: "Seul",
    Bangkok: "Bangcoc",
    Taipei: "Taipé",
    Dili: "Díli",
    Hanoi: "Hanói",
    Tehran: "Teerã",
    Baghdad: "Bagdá",
    Jerusalem: "Jerusalém",
    Amman: "Amã",
    "Kuwait City": "Cidade do Kuwait",
    Beirut: "Beirute",
    Muscat: "Mascate",
    Riyadh: "Riad",
    Damascus: "Damasco",
    Ankara: "Ancara",
    Bogota: "Bogotá",
    "San Jose": "San José",
    Brasilia: "Brasília",
    "Guatemala City": "Cidade da Guatemala",
    "Port-au-Prince": "Porto Príncipe",
    "Mexico City": "Cidade do México",
    Managua: "Manágua",
    "Panama City": "Cidade do Panamá",
    Asuncion: "Assunção",
    "Port of Spain": "Porto de Espanha",
    Montevideo: "Montevidéu",
    Canberra: "Camberra",
    "South Tarawa": "Tarawa do Sul",
    Apia: "Ápia",
    "Port Vila": "Porto Vila",
  },
}

export default part

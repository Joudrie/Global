// French country, place and capital names.
//
// Countries: the browser's Intl.DisplayNames("fr") gives most names (no
// download), as France writes them: Allemagne, Royaume-Uni, États-Unis,
// Pays-Bas, Biélorussie, Moldavie. This list overrides it where that name is
// wrong for a game, too long, has changed between browser versions, or is
// missing; each line says why. The rule, from glossary-fr.md: the name of the
// list of France's Commission nationale de toponymie (CNT, "Pays, territoires
// et villes du monde", 2025), which the Quai d'Orsay and the French-language
// press use, read the same in Belgium, Switzerland, Quebec and Africa; the
// official, older and other countries' forms are still accepted as typed
// answers. scripts/i18n.test.mjs checks a sample, the overrides included.
// Each country's article and in/to form ("la France", "au Japon", "à Cuba")
// is in ../countryCase.ts → FR, keyed by the name shown here.
//
// Typed answers: case, accents, ç, œ, hyphens, apostrophes and spaces are
// folded away by the matcher (États-Unis = Etats Unis = etats-unis, Côte
// d’Ivoire = Cote d'Ivoire), so no alias needs a version without them.
import type { PackPart } from "../types"

const part: PackPart = {
  countryNames: {
    // Browser says "Congo-Kinshasa" (colloquial); our English list says "DR
    // Congo", and the French-language press and football say RD Congo.
    CD: "RD Congo",
    // Browser says "Congo-Brazzaville"; the long form keeps it apart from its
    // neighbour, as German's "Republik Kongo" does. The CNT's short form is
    // "le Congo" (accepted when typed).
    CG: "République du Congo",
    // Pinned with the typographic apostrophe, as French writes it.
    CI: "Côte d’Ivoire",
    // Browser says "République centrafricaine": the CNT's short form is
    // shorter and as common.
    CF: "Centrafrique",
    // Browser says "Myanmar (Birmanie)": too long for a button. Birmanie is
    // the CNT's and the French press's name; Myanmar is accepted.
    MM: "Birmanie",
    // Browser says "Territoires palestiniens"; our list means the State of Palestine.
    PS: "Palestine",
    // Browser says "État de la Cité du Vatican": the CNT's short form is le Vatican.
    VA: "Vatican",
    // Browser says "Viêt Nam"; the CNT gives both, and Vietnam is how French
    // players and the press write it. Viêt Nam is accepted.
    VN: "Vietnam",
    // Browser leaves out a hyphen ("Saint-Vincent-et-les Grenadines").
    VC: "Saint-Vincent-et-les-Grenadines",
    // Not an ISO code: some browsers have none.
    XK: "Kosovo",
    // Older browsers say "République tchèque", "Macédoine", "Swaziland" or
    // "Kirghizistan" (accepted when typed); pinned to today's names so every
    // browser shows the same one, and its article (countryCase.ts) applies.
    CZ: "Tchéquie",
    MK: "Macédoine du Nord",
    SZ: "Eswatini",
    BY: "Biélorussie",
    TR: "Turquie",
    TL: "Timor oriental",
    KG: "Kirghizstan",
  },

  // Other names French speakers type: official and older names, short forms,
  // other countries' spellings. Case, accents, ç, œ, hyphens and spaces are
  // handled by the matcher, so they need no entry; an alias may not be
  // another country's name (tested). The plural and compound names are
  // listed with their article too ("les États-Unis"), as people type them
  // that way.
  countryAliases: {
    US: ["USA", "les USA", "les États-Unis", "États-Unis d’Amérique", "Amérique"],
    GB: ["le Royaume-Uni", "Grande-Bretagne", "Angleterre", "UK"],
    NL: ["les Pays-Bas", "Hollande", "la Hollande"],
    AE: ["les Émirats arabes unis", "Émirats", "EAU"],
    PH: ["les Philippines"],
    MV: ["les Maldives"],
    BS: ["les Bahamas"],
    MH: ["les Îles Marshall", "Marshall"],
    SB: ["les Îles Salomon", "Salomon"],
    SC: ["les Seychelles"],
    KM: ["les Comores"],
    FJ: ["les Fidji"],
    PW: ["les Palaos"],
    CF: ["République centrafricaine", "la Centrafrique", "RCA"],
    DO: ["la République dominicaine"],
    CG: ["la République du Congo", "Congo-Brazzaville"],
    CD: ["République démocratique du Congo", "la RD Congo", "RDC", "Congo-Kinshasa", "Zaïre"],
    VA: ["le Vatican", "Cité du Vatican", "État de la Cité du Vatican", "Saint-Siège"],
    MM: ["Myanmar"],
    PS: ["État de Palestine", "Territoires palestiniens"],
    CZ: ["République tchèque"],
    MK: ["Macédoine"],
    MD: ["Moldova", "République de Moldavie"],
    BA: ["Bosnie"],
    VN: ["Viêt Nam"],
    KG: ["Kirghizistan", "Kirghizie"],
    KR: ["Corée", "République de Corée"],
    KP: ["République populaire démocratique de Corée"],
    CN: ["République populaire de Chine"],
    RU: ["Fédération de Russie"],
    BN: ["Brunei Darussalam"],
    GW: ["Guinée-Bissao"],
    KN: ["Saint-Kitts-et-Nevis", "Saint-Kitts"],
    VC: ["Saint-Vincent"],
    TT: ["Trinité"],
    PG: ["Papouasie"],
    FM: ["États fédérés de Micronésie"],
    MU: ["île Maurice", "l’île Maurice"],
    IR: ["Perse"],
    ET: ["Abyssinie"],
    BF: ["Haute-Volta", "Burkina"],
    LK: ["Ceylan"],
    ZW: ["Rhodésie"],
  },

  // Places with no ISO code of their own in our data (the UK's nations, the
  // territories in the Codex), by their English name: the CNT's names (and
  // the browser's, Intl.DisplayNames). The rest (Jersey, Gibraltar, Aruba,
  // Curaçao, Sint Maarten, Guam, Hong Kong, Niue…) are the same in French.
  placeNames: {
    England: "Angleterre",
    Scotland: "Écosse",
    Wales: "Pays de Galles",
    "Northern Ireland": "Irlande du Nord",
    Guernsey: "Guernesey",
    "Isle of Man": "Île de Man",
    Bermuda: "Bermudes",
    "British Virgin Islands": "Îles Vierges britanniques",
    "Cayman Islands": "Îles Caïmans",
    // The French name; Falkland is accepted.
    "Falkland Islands": "Îles Malouines",
    "Pitcairn Islands": "Îles Pitcairn",
    "St Helena, Ascension & Tristan da Cunha": "Sainte-Hélène, Ascension et Tristan da Cunha",
    "South Georgia & South Sandwich Islands": "Géorgie du Sud-et-les Îles Sandwich du Sud",
    "Turks & Caicos Islands": "Îles Turques-et-Caïques",
    "British Indian Ocean Territory": "Territoire britannique de l’océan Indien",
    "British Antarctic Territory": "Territoire antarctique britannique",
    "Akrotiri & Dhekelia": "Akrotiri et Dhekelia",
    "Sint Eustatius": "Saint-Eustache",
    "French Polynesia": "Polynésie française",
    "New Caledonia": "Nouvelle-Calédonie",
    "Saint Pierre and Miquelon": "Saint-Pierre-et-Miquelon",
    "Saint Martin": "Saint-Martin",
    Réunion: "La Réunion",
    "French Guiana": "Guyane",
    "Saint Barthélemy": "Saint-Barthélemy",
    "Puerto Rico": "Porto Rico",
    "U.S. Virgin Islands": "Îles Vierges des États-Unis",
    "American Samoa": "Samoa américaines",
    "Northern Mariana Islands": "Îles Mariannes du Nord",
    Greenland: "Groenland",
    "Faroe Islands": "Îles Féroé",
    "Cook Islands": "Îles Cook",
    "Norfolk Island": "Île Norfolk",
    "Christmas Island": "Île Christmas",
    "Cocos (Keeling) Islands": "Îles Cocos",
    Macau: "Macao",
  },

  // Capitals with a French name (the CNT's: Londres, Pékin, Moscou, Vienne,
  // Mexico, Washington, Le Caire, La Havane…), plus the accents and the
  // typographic apostrophe our English list leaves out (Yaoundé, Lomé,
  // N’Djamena, Saint John’s). Kiev, as the CNT still writes it (Kyiv is
  // accepted; see the glossary's open questions). Where the CNT keeps an old
  // French form that the press no longer uses (Tananarive, Assomption,
  // Djouba), the city's own name stands (Antananarivo, Asunción, Juba).
  capitals: {
    "Andorra la Vella": "Andorre-la-Vieille",
    Vienna: "Vienne",
    Brussels: "Bruxelles",
    Nicosia: "Nicosie",
    Copenhagen: "Copenhague",
    Athens: "Athènes",
    "Luxembourg City": "Luxembourg",
    Valletta: "La Valette",
    Warsaw: "Varsovie",
    Lisbon: "Lisbonne",
    Bucharest: "Bucarest",
    Moscow: "Moscou",
    "San Marino City": "Saint-Marin",
    Bern: "Berne",
    Kyiv: "Kiev",
    London: "Londres",
    "Vatican City": "Cité du Vatican",
    Algiers: "Alger",
    Yaounde: "Yaoundé",
    "N'Djamena": "N’Djamena",
    "Djibouti City": "Djibouti",
    Cairo: "Le Caire",
    "Addis Ababa": "Addis-Abeba",
    Lome: "Lomé",
    "Port Louis": "Port-Louis",
    "Sao Tome": "Sao Tomé",
    Mogadishu: "Mogadiscio",
    Kabul: "Kaboul",
    Yerevan: "Erevan",
    Baku: "Bakou",
    Dhaka: "Dacca",
    Thimphu: "Thimphou",
    Beijing: "Pékin",
    Tbilisi: "Tbilissi",
    Bishkek: "Bichkek",
    Male: "Malé",
    Ulaanbaatar: "Oulan-Bator",
    Kathmandu: "Katmandou",
    Manila: "Manille",
    Singapore: "Singapour",
    Seoul: "Séoul",
    Dushanbe: "Douchanbé",
    Ashgabat: "Achgabat",
    Tashkent: "Tachkent",
    Hanoi: "Hanoï",
    Tehran: "Téhéran",
    Baghdad: "Bagdad",
    Jerusalem: "Jérusalem",
    "Kuwait City": "Koweït",
    Beirut: "Beyrouth",
    Muscat: "Mascate",
    Riyadh: "Riyad",
    Damascus: "Damas",
    "Abu Dhabi": "Abou Dhabi",
    "Saint John's": "Saint John’s",
    "San Jose": "San José",
    Havana: "La Havane",
    "Santo Domingo": "Saint-Domingue",
    "Saint George's": "Saint George’s",
    "Guatemala City": "Guatemala",
    "Mexico City": "Mexico",
    "Panama City": "Panama",
    Asuncion: "Asunción",
    "Port of Spain": "Port-d’Espagne",
    "Washington, D.C.": "Washington",
    "South Tarawa": "Tarawa-Sud",
    Nukualofa: "Nuku’alofa",
    "Port Vila": "Port-Vila",
  },
}

export default part

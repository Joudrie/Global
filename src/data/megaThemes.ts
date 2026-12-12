import { msg } from "../i18n"
import { FLAGS } from "./flags"
import { fp } from "./flagUrl"
import { CODEX } from "./codex"
import { HISTORICAL_FLAGS } from "./historicalFlags"
import { IDENTITY_FLAGS, type IdentityCategory } from "./identityFlags"
import { ETHNIC_FLAGS } from "./ethnicFlags"
import { EXTINCT_STATES } from "./extinctStates"
import { ORG_FLAGS } from "./orgFlags"
import { FORMER_STATE_FLAGS, stateFlagTitle } from "./formerStateFlags"
import { TERRITORIES } from "./territories"
import { SUB_FLAGS } from "./subdivisions"
import { stripFlagOf, splitParen } from "./codexGalleries"
import type { MegaFlag } from "./megaCodex"

// The Mega Codex's history Themes: the Soviet Union, the British Empire, the
// Pan-African colors… Each theme names its flags by the ids of the data they
// come from, never by the Mega Codex's own titles, so the rules stay right
// when a title changes; resolveThemes() turns them into the wall's entries
// (data/megaCodex.ts → gatherAllFlags), matched by title the way the wall
// dedupes, and checked against the url (scripts/megathemes.test.mjs proves
// every id is in its data and every rule reaches a flag on the wall).
//
// Loaded with the Mega Codex only (it needs all the data). Labels are English
// keys marked with msg(); t() them where they're shown (src/i18n/<code>/games-e.ts).
//
// Accuracy notes (2026-12):
// - Colors themes follow English Wikipedia's "Pan-African colours",
//   "Pan-Arab colors" and "Pan-Slavic colors" lists (current national flags,
//   former flags, other entities), as of 2026-12-12; Ethiopia, the source of
//   the Pan-African colors, is added.
// - Membership themes are correct as of 2026-12-12 (Wikipedia: "List of
//   current monarchies", 43; "Member states of the Commonwealth of Nations",
//   56; "Member state of the European Union", 27; "Member states of the Arab
//   League", 22, Syria readmitted 2023). Update them when membership changes.
// - The Russian Civil War's Bolshevik states (1917–1922: Iskolat, the Baku
//   Commune…) are under Russian Civil War and Communist states, not Soviet
//   Union, which is the USSR (1922–1991), its union and autonomous republics
//   and the Soviet republics of Central Asia that were folded into it.

export type MegaThemeId =
  | "soviet-union" | "russian-civil-war" | "russian-empire" | "ottoman-empire" | "habsburg"
  | "holy-roman-empire" | "british-empire" | "french-colonial" | "spanish-empire"
  | "portuguese-empire" | "dutch-colonial" | "german-colonial" | "italian-colonial"
  | "empire-of-japan" | "napoleonic" | "axis-ww2" | "yugoslavia" | "confederacy"
  | "caliphates-sultanates" | "khanates" | "chinese-dynasties" | "italian-states"
  | "bantustans" | "pan-african" | "pan-arab" | "pan-slavic" | "nordic" | "communist"
  | "monarchies" | "commonwealth" | "eu" | "arab-league" | "indigenous"

/** Flags named by their own data's ids. Every list may be left out. */
export interface ThemeRule {
  /** Current national flags: codes in data/flags.ts. */
  countries?: string[]
  /** Country flag histories (data/codex.ts → flagHistory, parallel flags
   *  included): by country code, each entry its fromYear (when only one entry
   *  of that history starts that year) or its exact label. */
  history?: Record<string, (number | string)[]>
  /** data/historicalFlags.ts ids. */
  historical?: string[]
  /** data/extinctStates.ts: the row's name, as written there. */
  extinct?: string[]
  /** data/identityFlags.ts ids. */
  identity?: string[]
  /** Every flag of these data/identityFlags.ts categories. */
  identityCategories?: IdentityCategory[]
  /** data/ethnicFlags.ts: the row's name. */
  ethnic?: string[]
  /** Every row of these data/ethnicFlags.ts groups: "<region> · <label>", or
   *  the start of it ("Peoples of Oceania (indigenous)" takes all its groups). */
  ethnicGroups?: string[]
  /** data/orgFlags.ts: the name without "Flag of (the)". */
  orgs?: string[]
  /** data/formerStateFlags.ts ids ("mississippi-1894"). */
  formerStates?: string[]
  /** data/territories.ts: "<country code>:<name>". */
  territories?: string[]
  /** data/subdivisions.ts codes ("au-nsw"). */
  subdivisions?: string[]
  /** Every flag of these themes too. */
  themes?: MegaThemeId[]
}

export type ThemeKind = "history" | "colors" | "today" | "peoples"

export interface MegaTheme {
  id: MegaThemeId
  /** English, marked with msg(): t() it where it's shown. */
  label: string
  /** For grouping the filter: empires and eras, shared colors, today's
   *  memberships, peoples. */
  kind: ThemeKind
  members: ThemeRule
  /** When a membership list was last checked against its source. */
  asOf?: string
}

// ── Shared lists ──────────────────────────────────────────────────────────────

const SOVIET_HISTORY: Record<string, (number | string)[]> = {
  RU: [1922, 1954], UA: [1949], BY: [1951], EE: [1940, 1953], LV: [1940, 1953], LT: [1940, 1953],
  MD: [1952], GE: [1951], AM: [1952], AZ: [1952], KZ: [1953], KG: [1952], TJ: [1953], TM: [1953],
  UZ: [1952, "Bukharan People's Soviet Republic", "Khorezm People's Soviet Republic"],
}
const YUGOSLAV_REPUBLICS: Record<string, (number | string)[]> = {
  BA: [1946], HR: [1947], ME: [1946], MK: [1946], RS: [1947], SI: [1945],
}
const BOLSHEVIK_STATES = [
  "estonian-workers-commune", "iskolat", "latvian-socialist-soviet-republic", "ukrainian-pr-soviets",
  "donets-krivoy-rog", "baku-commune",
]
const JAPANESE_PUPPETS = ["manchukuo", "mengjiang", "state-of-burma", "empire-vietnam", "azad-hind"]

// ── The themes ────────────────────────────────────────────────────────────────

export const MEGA_THEMES: MegaTheme[] = [
  {
    id: "soviet-union", label: msg("Soviet Union"), kind: "history",
    members: {
      historical: [
        "soviet-union", "russian-sfsr", "ukrainian-ssr", "byelorussian-ssr", "lithuanian-ssr", "latvian-ssr",
        "estonian-ssr", "moldavian-ssr", "georgian-ssr", "armenian-ssr", "azerbaijan-ssr", "kazakh-ssr",
        "kirghiz-ssr", "tajik-ssr", "turkmen-ssr", "uzbek-ssr", "transcaucasian-sfsr", "abkhazia-ssr",
        "bukharan-psr",
      ],
      history: SOVIET_HISTORY,
      extinct: [
        "Flag of the U.S.S.R. (Existed 1922-1991)",
        "Flag of the Byelorussian Soviet Socialist Republic (constituent republic of the USSR, but separate member of the United Nations, 1919-1927)",
        "Flag of the Byelorussian Soviet Socialist Republic (constituent republic of the USSR, but separate member of the United Nations, 1945-1991)",
        "Flag of the Ukrainian Soviet Socialist Republic (1937-1941, 1945-1949)",
        "Flag of the Ukrainian Soviet Socialist Republic (constituent republic of the USSR, but separate member of the United Nations, 1949-1991)",
      ],
    },
  },
  {
    id: "russian-civil-war", label: msg("Russian Civil War"), kind: "history",
    members: {
      historical: [
        "kuban", "don-republic", "mountainous-caucasus", "north-caucasian-emirate", "makhnovshchina",
        "far-eastern-republic", "crimean-pr", "alash-autonomy", "idel-ural", "green-ukraine", "belarusian-pr",
        "first-republic-armenia", "azerbaijan-democratic-republic", "democratic-republic-georgia",
        "united-baltic-duchy", "perloja", "kholodny-yar", "crimean-regional-government", "bashkurdistan",
        "urals-government", "north-ingria", "uhtua", "olonets-government", "karelian-united-government",
        "republic-of-aras", "centrocaspian-dictatorship", "tungus-republic", "basmachi",
        ...BOLSHEVIK_STATES,
      ],
      history: { UA: [1917], RU: [1917, 1920], UZ: [1917], TR: [1918] },
      extinct: [
        "Flag of the Siberian Republic (independent 1918)",
        "Flag of the Transcaucasian Democratic Federative Republic (independent 1918)",
        "Flag of the Moldavian Democratic Republic (independent 1917–1918)",
        "Flag of the Soviet Republic of Naissaar (independent 1917–1918)",
        "Flag of Galician Soviet Socialist Republic (independent 1920)",
        "Flag of Idel-Ural State (independent 1917–1918)",
        "Flag of Kuban People's Republic (independent 1918–1920)",
        "Flag of the Far Eastern Republic (nominally independent 1920-1922)",
      ],
    },
  },
  {
    id: "russian-empire", label: msg("Russian Empire"), kind: "history",
    members: {
      historical: ["russian-empire", "khiva", "bukhara-emirate", "kokand", "mingrelia"],
      history: { RU: [1696, 1858, 1914], FI: [1809], UZ: [1511, 1709, 1785] },
    },
  },
  {
    id: "ottoman-empire", label: msg("Ottoman Empire"), kind: "history",
    members: {
      historical: [
        "ottoman", "ottoman-egypt", "khedivate-egypt", "beylik-tunis", "principality-wallachia",
        "principality-moldavia", "principality-transylvania", "principality-serbia", "eastern-rumelia",
        "cretan-state", "samos", "crimean-khanate", "ragusa", "septinsular",
      ],
      history: {
        TR: [1517, 1844], EG: [1844], DZ: [1516], MD: [1346], IL: [1517], JO: [1516], PS: [1517],
        LB: [1861], YE: [1849],
      },
      extinct: ["Last Flag of the Ottoman Empire (independent 14th century-1922)"],
    },
  },
  {
    id: "habsburg", label: msg("Habsburg & Austria-Hungary"), kind: "history",
    members: {
      historical: [
        "austria-hungary", "styria", "carinthia", "gorizia", "illyria", "kingdom-dalmatia", "kingdom-bohemia",
        "margraviate-moravia", "tuscany", "duchy-of-modena", "principality-transylvania",
      ],
      history: { AT: [1804, 1869], BA: [1878], HR: [1868], HU: [1896], SI: [1836] },
    },
  },
  {
    id: "holy-roman-empire", label: msg("Holy Roman Empire"), kind: "history",
    members: {
      historical: [
        "holy-roman-empire", "kingdom-bohemia", "margraviate-moravia", "styria", "carinthia", "gorizia",
        "duchy-lorraine", "free-city-lubeck", "principality-reuss", "principality-lippe", "duchy-of-savoy",
        "duchy-of-mantua", "duchy-of-modena", "montferrat",
      ],
      history: { LU: [1100] },
      extinct: [
        "Flag of Holy Roman Empire (independent 843-1806)",
        "Flag of the Patriarch State of Friuli (independent 1077–1420)",
      ],
    },
  },
  {
    id: "british-empire", label: msg("British Empire"), kind: "history",
    members: {
      // The Union Jack itself, and today's flags with a Union Jack canton.
      countries: ["GB", "AU", "NZ", "FJ", "TV"],
      territories: [
        "GB:Anguilla", "GB:Bermuda", "GB:British Virgin Islands", "GB:Cayman Islands", "GB:Falkland Islands",
        "GB:Montserrat", "GB:Pitcairn Islands", "GB:St Helena, Ascension & Tristan da Cunha",
        "GB:South Georgia & South Sandwich Islands", "GB:Turks & Caicos Islands",
        "GB:British Indian Ocean Territory", "GB:British Antarctic Territory", "NZ:Cook Islands", "NZ:Niue",
      ],
      subdivisions: ["au-nsw", "au-vic", "au-qld", "au-sa", "au-wa", "au-tas", "ca-on", "ca-mb"],
      // Colonial ensigns and the flags of British colonies, protectorates and dominions.
      history: {
        GB: [1707, 1801], AU: [1801, 1901, 1903, "Australian National Flag", "Australian Red Ensign"],
        NZ: [1840, 1867, 1902], FJ: [1908, 1924, 1970], KI: [1937], TV: [1937, 1997], SB: [1966], VU: [1953],
        PG: [1906], WS: [1925], CY: [1922], MT: [1813, 1943], GM: [1889], GH: [1877], KE: [1895], MU: [1810],
        NG: [1914], SC: [1903], SL: [1889, 1916], BW: [1885], SZ: [1903], UG: [1894], ZA: [1910, 1928],
        ZW: [1964], SD: [1899], IN: [1880], PK: [1858], MM: [1939], SG: [1946, 1952], IL: [1920],
        AG: [1632, 1958], BS: [1718], BB: [1627], BZ: [1862], CA: [1868, 1921, 1957], DM: [1763], GD: [1763],
        GY: [1814], JM: [1655], KN: [1623], LC: [1814], VC: [1763], TT: [1797],
      },
      historical: [
        "kingdom-great-britain", "grand-union", "union-south-africa", "british-somaliland", "us-ionian-islands",
        "anglo-corsican", "north-borneo", "state-of-aden", "federation-south-arabia", "anglo-egyptian-sudan",
        "new-hebrides",
      ],
      extinct: [
        "Flag of the Federation of Rhodesia and Nyasaland (British colony 1953-1963)",
        "Flag of the Dominion of Newfoundland (self-governing 1907-1934)",
        "Flag of Saint Christopher-Nevis Anguilla (British colony 1883-1983, Flag 1958-1983)",
        "Flag of West Indies Federation (British colony 1958-1962)",
        "Flag of the Union of South Africa (existed 1910–1961, flag shown used 1928–1961)",
      ],
      identity: ["hong-kong-colonial"],
    },
  },
  {
    id: "french-colonial", label: msg("French colonial empire"), kind: "history",
    members: {
      history: {
        DZ: [1830], CF: [1903], TD: [1900], CI: [1893], DJ: [1888], GA: [1959], GN: [1891], MG: [1897],
        ML: [1880], NE: [1922], SN: [1958], TG: [1958], KH: [1863], LA: [1893], VN: [1802, 1946, 1948],
        LB: [1920], CA: [1534],
      },
      historical: ["french-sudan", "raiatea", "comoros-1963", "new-hebrides"],
    },
  },
  {
    id: "spanish-empire", label: msg("Spanish Empire"), kind: "history",
    members: {
      historical: ["cross-of-burgundy", "iberian-union"],
      history: { ES: [1506, 1785], CU: [1516], BO: [1559], CL: [1542], PE: [1542], AR: [1776], JM: [1494], TT: [1498] },
    },
  },
  {
    id: "portuguese-empire", label: msg("Portuguese Empire"), kind: "history",
    members: {
      historical: ["kingdom-portugal", "iberian-union"],
      history: { AO: [1655], GW: [1474], ST: [1753], TL: [1702] },
    },
  },
  {
    id: "dutch-colonial", label: msg("Dutch colonial empire"), kind: "history",
    members: {
      historical: ["dutch-east-indies", "new-holland", "state-east-indonesia", "pasundan"],
      history: {
        ID: [1816, 1947, "State of East Java", "State of Madura", "State of Pasundan"], GY: [1667], SR: [1667, 1959],
      },
    },
  },
  {
    id: "german-colonial", label: msg("German colonial empire"), kind: "history",
    // The Reich's own flag flew over its colonies; German Samoa is the only
    // colony with a flag of its own in the data.
    members: { history: { WS: [1900] }, historical: ["german-empire"] },
  },
  {
    id: "italian-colonial", label: msg("Italian colonial empire"), kind: "history",
    members: { history: { SO: [1889], AL: [1939] }, historical: ["kingdom-italy"] },
  },
  {
    id: "empire-of-japan", label: msg("Empire of Japan"), kind: "history",
    members: {
      historical: ["empire-japan", "empire-japan-naval", ...JAPANESE_PUPPETS],
      history: {
        JP: ["Rising Sun (Imperial military)"], KR: [1910], KP: [1910], TW: ["Japanese rule"], MH: [1914],
        FM: [1914], PW: [1914], CN: [1932, 1935, 1938], PH: [1943],
      },
      extinct: ["Flag of the Empire of Japan (existed 1868–1947, flag used 1870–1947)"],
    },
  },
  {
    id: "napoleonic", label: msg("Napoleonic client states"), kind: "history",
    members: {
      historical: [
        "cisalpine", "cispadane", "transpadane", "roman-republic-1798", "ancona", "parthenopean", "alba",
        "rhodanic", "batavian", "kingdom-naples-1811", "etruria", "lucca-piombino", "westphalia",
        "grand-duchy-berg", "duchy-warsaw",
      ],
      history: { CH: [1798], IT: [1797, 1802], DE: [1807] },
    },
  },
  {
    id: "axis-ww2", label: msg("Axis & occupation (WWII)"), kind: "history",
    members: {
      historical: [
        "nazi-germany", "first-slovak-republic", "independent-state-croatia", "italian-social-republic",
        "pindus", ...JAPANESE_PUPPETS,
      ],
      history: {
        DE: [1933, 1935], AT: [1938], CZ: [1939], SK: [1939], HR: [1941], AL: [1939, 1943],
        CN: [1932, 1935, 1938], PH: [1943],
      },
      extinct: [
        "Flag of Independent State of Croatia (1941-1945)",
        "Flag of the State of Burma (nominally independent 1942-1945)",
        "Flag of Manchukuo (nominally independent 1932–1945)",
        "Flag of Mengjiang (nominally independent 1936–1945)",
        "Flag of the Empire of Vietnam (nominally independent 1945)",
      ],
    },
  },
  {
    id: "yugoslavia", label: msg("Yugoslavia & its breakup"), kind: "history",
    members: {
      historical: ["kingdom-yugoslavia", "sfr-yugoslavia"],
      history: {
        ...YUGOSLAV_REPUBLICS,
        HR: [1939, 1947], BA: [1946, 1992], ME: [1946, 1993], MK: [1946, 1992], RS: [1947, 1992],
      },
      extinct: [
        "Flag of the Kingdom of Yugoslavia (existed 1918–1941)",
        "Flag of the SFR Yugoslavia (existed 1943–1992)",
        "Flag of the Republic of Serbian Krajina (de facto independent 1991–1995)",
        "Flag of the Republic of Western Bosnia (de facto independent 1993–1995)",
      ],
      identity: ["republika-srpska"],
    },
  },
  {
    id: "confederacy", label: msg("Confederacy & the American Civil War"), kind: "history",
    members: {
      historical: ["confederate", "confederate-stainless", "confederate-bloodstained", "confederate-battle"],
      extinct: ["Flag of the Confederate States of America (de facto independent 1861–1865, third of three versions)"],
      history: { US: [1861] },
      // State flags of the secession, and those that carried the Confederacy's flags or its star.
      formerStates: ["mississippi-1861", "mississippi-1894", "georgia-1956", "georgia-2001", "arkansas-1923"],
    },
  },
  {
    id: "caliphates-sultanates", label: msg("Caliphates & sultanates"), kind: "history",
    members: {
      historical: [
        "umayyad", "abbasid", "fatimid", "almohad-caliphate", "hafsid", "ottoman", "ayyubid", "mamluk",
        "marinid-sultanate", "saadi-sultanate", "morocco-alaouite", "sultanate-of-rum", "delhi-sultanate",
        "ahmadnagar-sultanate", "adal", "sulu", "malacca", "aceh", "mataram", "gowa", "ternate", "tidore",
        "banten", "maguindanao", "siak", "pontianak", "bulungan", "buton", "deli", "johor", "riau-lingga",
        "zanzibar", "witu", "muscat", "lahej", "mahra", "nejd",
      ],
      history: {
        NG: [1804], IN: [1518], PH: [1520], KE: [1858], BN: [1368, 1906], MV: [1926], OM: [1856], MA: [1666],
        SA: [1902], TZ: [975, 1963],
        ID: [1081, 1460, 1526, 1568, 1587, 1605, 1631, 1659, 1731, 1771, "Sultanate of Serdang", "Sultanate of Siak Sri Indrapura"],
        SO: [1100, 1415, 1600, 1878, "Sultanate of the Geledi", "Isaaq Sultanate"],
        YE: [1395, 1500, 1740, "Fadhli Sultanate", "Wahidi Sultanate of Balhaf", "Wahidi Sultanate of Haban"],
      },
      extinct: [
        "Flag of the Aceh Sultanate (independent until 1874)",
        "Flag of the Sultanate of Banten (independent until 1808)",
        "Flag of the Sultanate of Maguindanao (independent 1500–1888)",
        "Flag of the Mataram Sultanate (independent 1588-1755)",
        "Flag of the Sultanate of Nejd (existed 1921-1926)",
        "Flag of the Sultinate of Zanzibar (independent 1856-1885 and 1963-1964)",
        "Flag of the Sultanate of Sulu (independent 1578–1851, 1898–1903)",
        "Last Flag of the Ottoman Empire (independent 14th century-1922)",
      ],
    },
  },
  {
    id: "khanates", label: msg("Mongol & Turkic khanates"), kind: "history",
    members: {
      historical: [
        "golden-horde", "kazan-khanate", "crimean-khanate", "khanate-sibir", "khiva", "kokand", "yuan-dynasty",
        "timurid-empire", "bogd-khanate",
      ],
      history: { MN: [1911], CN: [1642], UZ: [1511, 1709] },
    },
  },
  {
    id: "chinese-dynasties", label: msg("Chinese dynasties & warlord era"), kind: "history",
    members: {
      historical: [
        "yuan-dynasty", "qing", "qing-triangular", "taiping", "empire-china-1915", "roc-fivecolor",
        "roc-twelve-symbols",
      ],
      history: { CN: [1661, 1889, 1912] },
      extinct: ["Flag of the Qing dynasty (existed 1644–1912, flag used 1889–1912)"],
    },
  },
  {
    id: "italian-states", label: msg("Italian states before unification"), kind: "history",
    members: {
      historical: [
        "venice", "genoa", "florence", "siena", "noli", "two-sicilies", "papal-states", "sardinia",
        "duchy-of-savoy", "duchy-of-modena", "duchy-of-mantua", "duchy-of-ferrara", "duchy-of-urbino",
        "montferrat", "kingdom-naples", "tuscany", "parma", "cospaia", "cisalpine", "cispadane", "transpadane",
        "roman-republic-1798", "ancona", "parthenopean", "alba", "etruria", "lucca-piombino",
        "kingdom-naples-1811", "elba", "san-marco",
      ],
      history: { IT: [839, 1797, 1802, 1848], VA: [1750, 1808] },
      extinct: [
        "Flag of the Most Serene Republic of Venice (independent 9th century – 1797)",
        "Flag of the Most Serene Republic of Genoa (independent 1005–1814, with interruptions)",
        "Last Flag of the Kingdom of Sardinia (independent 1720–1861)",
        "Flag of the Grand Duchy of Tuscany (independent 1569–1807 and 1814–1859)",
        "Flag of the Kingdom of the Two Sicilies (independent 1130[as Kingdom of Sicily]–1861)",
        "Flag of the Republic of Cospaia (independent 1440–1826)",
        "Flag of the Patriarch State of Friuli (independent 1077–1420)",
      ],
    },
  },
  {
    id: "bantustans", label: msg("Apartheid homelands"), kind: "history",
    members: {
      historical: ["transkei", "bophuthatswana", "venda", "ciskei", "kwazulu", "gazankulu", "lebowa", "qwaqwa"],
      history: { ZA: [1976, 1981] },
      extinct: [
        "Flag of Bophuthatswana (independent 1977–1994; recognized by South Africa)",
        "Flag of Ciskei (independent 1981–1994; recognized by South Africa)",
        "Flag of Transkei (independent 1976–1994; recognized by South Africa)",
        "Flag of Venda (independent 1979–1994; recognized by South Africa)",
      ],
    },
  },
  {
    id: "pan-african", label: msg("Pan-African colors"), kind: "colors",
    members: {
      countries: [
        "ET", "BJ", "BF", "CM", "CF", "TD", "CG", "GH", "GN", "GW", "KE", "MW", "ML", "MR", "SN", "ST", "SS", "TG",
      ],
      history: {
        ET: [1975], CV: [1975], MW: [2010], RW: ["Original tricolor with 'R'"], CD: [1971, "South Kasai"],
        TZ: [1961], SN: [1958],
      },
      historical: ["ethiopian-empire", "south-kasai", "zaire", "tanganyika", "azawad"],
      identity: ["pan-african", "azawad"],
      ethnic: ["Pan-African flag", "African Americans"],
    },
  },
  {
    id: "pan-arab", label: msg("Pan-Arab colors"), kind: "colors",
    members: {
      countries: ["EG", "IQ", "JO", "KW", "PS", "SD", "SY", "AE", "YE"],
      identity: ["pan-arab", "somaliland", "sadr", "south-yemen", "ahwaz"],
      history: {
        SA: [1916], SY: [1920, 1946, 1958, 1963, 1980], IQ: [1921, 1958, 1959, 1963, 1991, 2004], JO: [1916, 1920],
        EG: [1953, 1958, 1972], YE: [1962, 1967], PS: [1916, 1964], LY: [1969],
      },
      historical: [
        "hejaz", "kingdom-iraq", "transjordan", "egypt-republic-1953", "arab-federation", "uar", "south-yemen",
        "libyan-arab-republic", "far", "umayyad", "abbasid",
      ],
      extinct: [
        "Flag of the United Arab Republic (existed 1958-1972; also used by Syria from 1980-2024)",
        "Flag of South Yemen (independent 1967–1990)",
      ],
    },
  },
  {
    id: "pan-slavic", label: msg("Pan-Slavic colors"), kind: "colors",
    members: {
      countries: ["HR", "CZ", "RU", "RS", "SK", "SI"],
      history: {
        ME: [1905], RS: [1882, 1992], RU: [1991], SK: [1939], CZ: [1920, 1939], HR: [1868, 1941],
      },
      historical: [
        "kingdom-montenegro", "kingdom-serbia", "kingdom-yugoslavia", "independent-state-croatia",
        "sfr-yugoslavia", "first-slovak-republic", "czechoslovakia",
      ],
      extinct: [
        "Flag of the Kingdom of Yugoslavia (existed 1918–1941)",
        "Flag of Independent State of Croatia (1941-1945)",
        "Flag of the SFR Yugoslavia (existed 1943–1992)",
        "Flag of the Republic of Serbian Krajina (de facto independent 1991–1995)",
      ],
      identity: ["pan-slavic", "republika-srpska", "vojvodina", "crimea"],
      ethnic: ["Pan-Slavic flag", "Sorbs", "Rusyns"],
    },
  },
  {
    id: "nordic", label: msg("Nordic countries"), kind: "colors",
    members: {
      countries: ["DK", "SE", "NO", "FI", "IS"],
      territories: ["DK:Greenland", "DK:Faroe Islands"],
      identity: ["aland", "faroe", "nordic-council"],
      orgs: ["Nordic Council"],
      history: {
        DK: [1370], NO: [1524, 1814, 1821], SE: [1521, 1906, "Swedish Flag with Union Mark", "Norwegian counterpart"],
        FI: [1249, 1918], IS: [1897, 1915, 1944],
      },
      historical: ["kalmar-union", "kingdom-finland", "scania"],
    },
  },
  {
    id: "communist", label: msg("Communist states"), kind: "history",
    members: {
      themes: ["soviet-union"],
      countries: ["CN", "VN", "LA", "KP", "CU"],
      historical: [
        "east-germany", "polish-peoples-republic", "hungarian-soviet-republic", "hungarian-peoples-republic",
        "sfr-yugoslavia", "mongolian-pr-1924", "tannu-tuva", "democratic-kampuchea", "south-yemen", "pr-congo",
        "pr-benin", ...BOLSHEVIK_STATES,
      ],
      history: {
        ...YUGOSLAV_REPUBLICS,
        DE: [1959], PL: [1980], HU: [1949], AL: [1946], BG: [1948, 1967, 1971], RO: [1952, 1965],
        MN: [1924, 1945], RU: [1943], CN: [1931, 1949], VN: [1945, 1976], LA: [1975], KP: [1948],
        KH: [1975, 1979], YE: [1967], AF: [1978, 1980], ET: [1987], CG: [1970], BJ: [1975],
      },
      extinct: [
        "Flag of East Germany (independent 1949–1990)",
        "Flag of the SFR Yugoslavia (existed 1943–1992)",
        "Flag of Galician Soviet Socialist Republic (independent 1920)",
        "Flag of the Soviet Republic of Naissaar (independent 1917–1918)",
        "Flag of South Yemen (independent 1967–1990)",
      ],
    },
  },
  {
    id: "monarchies", label: msg("Monarchies today"), kind: "today", asOf: "2026-12",
    members: {
      countries: [
        "AD", "AG", "AU", "BS", "BH", "BE", "BZ", "BT", "BN", "KH", "CA", "DK", "SZ", "GD", "JM", "JP", "JO", "KW",
        "LS", "LI", "LU", "MY", "MC", "MA", "NL", "NZ", "NO", "OM", "PG", "QA", "KN", "LC", "VC", "SA", "SB", "ES",
        "SE", "TH", "TO", "TV", "AE", "GB", "VA",
      ],
    },
  },
  {
    id: "commonwealth", label: msg("Commonwealth members"), kind: "today", asOf: "2026-12",
    members: {
      countries: [
        // Africa
        "BW", "CM", "SZ", "GA", "GM", "GH", "KE", "LS", "MW", "MU", "MZ", "NA", "NG", "RW", "SC", "SL", "ZA", "TZ",
        "TG", "UG", "ZM",
        // Asia
        "BD", "BN", "IN", "MY", "MV", "PK", "SG", "LK",
        // The Caribbean and Americas
        "AG", "BS", "BB", "BZ", "CA", "DM", "GD", "GY", "JM", "KN", "LC", "VC", "TT",
        // Europe
        "CY", "MT", "GB",
        // The Pacific
        "AU", "FJ", "KI", "NR", "NZ", "PG", "WS", "SB", "TO", "TV", "VU",
      ],
      orgs: ["Commonwealth of Nations"],
      identity: ["commonwealth"],
    },
  },
  {
    id: "eu", label: msg("EU members"), kind: "today", asOf: "2026-12",
    members: {
      countries: [
        "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
        "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
      ],
      orgs: ["European Union"],
      identity: ["flag-of-europe"],
    },
  },
  {
    id: "arab-league", label: msg("Arab League members"), kind: "today", asOf: "2026-12",
    members: {
      countries: [
        "DZ", "BH", "KM", "DJ", "EG", "IQ", "JO", "KW", "LB", "LY", "MR", "MA", "OM", "PS", "QA", "SA", "SO", "SD",
        "SY", "TN", "AE", "YE",
      ],
      orgs: ["Arab League"],
      identity: ["arab-league"],
    },
  },
  {
    id: "indigenous", label: msg("Indigenous peoples"), kind: "peoples",
    members: {
      identityCategories: ["Indigenous Peoples"],
      historical: ["ainu", "inca-wiphala", "iroquois", "cherokee-nation"],
      ethnicGroups: [
        "Peoples of the Americas (indigenous)", "Peoples of Oceania (indigenous)",
        "Peoples of Europe · Uralic peoples · Sami peoples", "Peoples of Europe · Uralic peoples · Samoyedic peoples",
        "Peoples of Europe · Uralic peoples · Ugric peoples · Ob-Ugric peoples", "Peoples of Eurasia · Paleo-Siberian peoples",
        "Peoples of Africa · Pygmy peoples",
      ],
      // Russia's small-numbered peoples of the North, Siberia and the Far
      // East; Taiwan's indigenous peoples; the Philippines' and Indochina's
      // highland peoples; historic peoples of the Americas.
      ethnic: [
        "Evenks", "Evens", "Nanai people", "Oroks", "Dolgans", "Tozhu Tuvans", "Shors", "Chulyms", "Soyots",
        "Taiwanese indigenous peoples of Taichung", "Tao people", "Amis people", "Igorot", "Subanon people",
        "Degar (Montagnard)", "Khmer Loeu", "Charrúas", "Incas",
      ],
    },
  },
]

// ── Resolving the rules ───────────────────────────────────────────────────────

/** One flag a rule names, as gatherAllFlags() would title it. */
export interface ThemeRef {
  /** Which data it's from, and its id there ("historical", "soviet-union"). */
  source: keyof ThemeRule
  id: string
  title: string
  url: string
  /** The country of a flag-history entry (the wall's `where`). */
  where?: string
}

type HistoryEntry = { label: string; fromYear: number; flagUrl: string }
const historyOf = (code: string): HistoryEntry[] =>
  (CODEX[code]?.flagHistory ?? []).flatMap(h => [h, ...(h.parallel ?? [])])
const countryName = (code: string) => FLAGS.find(f => f.code === code)?.name

/** The flags a theme's rules name (its included themes' too), and the ids
 *  that name nothing: not in the data, or a year that fits two entries. */
export function themeRefs(theme: MegaTheme, seen = new Set<MegaThemeId>()): { refs: ThemeRef[]; missing: string[] } {
  const refs: ThemeRef[] = [], missing: string[] = []
  const m = theme.members
  seen.add(theme.id)
  const one = <T>(source: keyof ThemeRule, id: string, found: T[], ref: (x: T) => Omit<ThemeRef, "source" | "id">) => {
    if (found.length !== 1) missing.push(`${theme.id} ${source}: ${id}${found.length ? ` (${found.length} matches)` : ""}`)
    found.forEach(x => refs.push({ source, id, ...ref(x) }))
  }
  m.countries?.forEach(c => one("countries", c, FLAGS.filter(f => f.code === c), f => ({ title: f.name, url: f.flagUrl })))
  Object.entries(m.history ?? {}).forEach(([code, sel]) => sel.forEach(s => one("history", `${code}:${s}`,
    historyOf(code).filter(h => typeof s === "number" ? h.fromYear === s : h.label === s),
    h => ({ title: h.label, url: h.flagUrl, where: countryName(code) }))))
  m.historical?.forEach(id => one("historical", id, HISTORICAL_FLAGS.filter(h => h.id === id), h => ({ title: h.name, url: h.flagUrl })))
  // Two rows of the extinct gallery may share a name (the Transcaucasian
  // federation is under Asia and Europe); they're one flag on the wall.
  m.extinct?.forEach(name => {
    const rows = EXTINCT_STATES.flatMap(r => r.items).filter(it => it.name === name).slice(0, 1)
    one("extinct", name, rows, it => ({ title: stripFlagOf(splitParen(it.name)[0]), url: fp(it.file) }))
  })
  m.identity?.forEach(id => one("identity", id, IDENTITY_FLAGS.filter(f => f.id === id), f => ({ title: f.name, url: f.flagUrl })))
  m.identityCategories?.forEach(c => {
    const found = IDENTITY_FLAGS.filter(f => f.category === c && f.flagUrl && !f.noFlag)
    if (!found.length) missing.push(`${theme.id} identityCategories: ${c}`)
    found.forEach(f => refs.push({ source: "identityCategories", id: f.id, title: f.name, url: f.flagUrl }))
  })
  const ethnic = ETHNIC_FLAGS.flatMap(r => r.groups.flatMap(g => g.items.map(it => ({ group: `${r.region} · ${g.label}`, ...it }))))
  // A people may have two rows ("African Americans"): the first is the one on the wall.
  m.ethnic?.forEach(name => one("ethnic", name, ethnic.filter(it => it.name === name).slice(0, 1), it => ({ title: it.name, url: fp(it.file) })))
  m.ethnicGroups?.forEach(g => {
    const found = ethnic.filter(it => it.group === g || it.group.startsWith(`${g} · `))
    if (!found.length) missing.push(`${theme.id} ethnicGroups: ${g}`)
    found.forEach(it => refs.push({ source: "ethnicGroups", id: it.name, title: it.name, url: fp(it.file) }))
  })
  const orgs = ORG_FLAGS.flatMap(r => r.groups.flatMap(g => g.items))
  m.orgs?.forEach(name => one("orgs", name, orgs.filter(it => stripFlagOf(it.name) === name), it => ({ title: stripFlagOf(it.name), url: fp(it.file) })))
  m.formerStates?.forEach(id => one("formerStates", id, FORMER_STATE_FLAGS.filter(x => x.id === id), x => ({ title: stateFlagTitle(x), url: x.flagUrl })))
  m.territories?.forEach(key => {
    const [code, name] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)]
    one("territories", key, (TERRITORIES[code] ?? []).filter(t => t.name === name && t.flagUrl && !t.noFlag), t => ({ title: t.name, url: t.flagUrl }))
  })
  m.subdivisions?.forEach(code => one("subdivisions", code, SUB_FLAGS.filter(s => s.code === code), s => ({ title: s.name, url: s.flagUrl })))
  m.themes?.forEach(id => {
    const other = MEGA_THEMES.find(t => t.id === id)
    if (!other || seen.has(id)) { missing.push(`${theme.id} themes: ${id}`); return }
    const sub = themeRefs(other, seen)
    refs.push(...sub.refs); missing.push(...sub.missing)
  })
  return { refs, missing }
}

let subdivisionUrls: Set<string> | undefined
/** The wall's entry a ref names: the one with its title (the wall keeps the
 *  first flag of each title), usually the same image. Another image of that
 *  title counts as the same state ("Estonian SSR" is in Estonia's history and
 *  in historicalFlags.ts), except where the title is plain enough to name
 *  something else: a flag-history entry ("Independence flag") counts only
 *  when the wall's is the same country's, and nothing else resolves to a
 *  subdivision's flag (the Nenets people's row is not Nenets Okrug's). */
export function findOnWall(ref: ThemeRef, byTitle: Map<string, MegaFlag>): MegaFlag | undefined {
  const f = byTitle.get(ref.title.trim().toLowerCase())
  if (!f || f.url === ref.url) return f
  if (ref.source === "history") return f.where === ref.where ? f : undefined
  subdivisionUrls ??= new Set(SUB_FLAGS.map(s => s.flagUrl))
  return ref.source !== "subdivisions" && subdivisionUrls.has(f.url) ? undefined : f
}

const titleIndex = (all: MegaFlag[]) => {
  const byTitle = new Map<string, MegaFlag>()
  all.forEach(f => { const k = f.title.toLowerCase(); if (!byTitle.has(k)) byTitle.set(k, f) })
  return byTitle
}

/** Each theme's flags on the wall, in the wall's order. Pass the list the
 *  wall shows (ALL_FLAGS_AZ, or with the proposals and Greek Life added):
 *  the entries come back as the same objects, so key them by url or title. */
export function resolveThemes(all: MegaFlag[]): Map<MegaThemeId, MegaFlag[]> {
  const byTitle = titleIndex(all)
  const order = new Map(all.map((f, i) => [f, i]))
  return new Map(MEGA_THEMES.map(t => {
    const set = new Set<MegaFlag>()
    themeRefs(t).refs.forEach(r => { const f = findOnWall(r, byTitle); if (f) set.add(f) })
    return [t.id, [...set].sort((a, b) => order.get(a)! - order.get(b)!)]
  }))
}

/** The other way round: each wall entry's themes, for a "Theme" filter. */
export function themesByFlag(all: MegaFlag[]): Map<MegaFlag, MegaThemeId[]> {
  const out = new Map<MegaFlag, MegaThemeId[]>()
  resolveThemes(all).forEach((flags, id) => flags.forEach(f => out.set(f, [...(out.get(f) ?? []), id])))
  return out
}

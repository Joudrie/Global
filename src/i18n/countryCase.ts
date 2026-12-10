// A country's name where a sentence needs it, with the article some names
// take in the language in use. Keyed by language: a language with no table
// here (English) gets countryName() unchanged, and so does every name a table
// doesn't list (Frankreich, Francia).
//
// German: the article changes with the case ("grenzt an die Schweiz", "größer
// als der Iran", "das Diagramm von den Niederlanden"), so nameIn() takes the
// case the German sentence puts the name in. The case is the one the German
// sentence uses (the English has none), so a call reads nameIn(code, name,
// "acc") next to the key it fills. Keep each sentence's case in step with its
// German in src/i18n/de/games-c.ts. Plural names (die Niederlande, die USA)
// also change the verb, so a German sentence never makes one country the
// subject of a verb on its own: it says "Lösung: Niederlande" or "Keine
// Grenze zwischen {a} und {b}" instead.
//
// Spanish: most names take no article ("Francia", "Estados Unidos", as RAE's
// Diccionario panhispánico de dudas prefers it); a few always do ("el Reino
// Unido", "los Países Bajos", "el Líbano"). That form doesn't change with the
// case, so Spanish ignores the German case a call passes. After "de" and "a"
// the article contracts ("del Reino Unido", "al Líbano"): t() does that once
// the placeholders are in (./grammar.ts), so a Spanish sentence may say
// "la bandera de {country}". The plural ones (los Países Bajos, las Bahamas)
// change the verb, so, as in German, never make one country the subject of a
// verb on its own ("{a} y {b} son vecinos" is fine).
//
// Portuguese: most names take an article, and its gender and number are the
// name's ("o Brasil", "a França", "os Estados Unidos", "as Filipinas"); some
// take none ("Portugal", "Angola", "Moçambique", "Cuba", "Israel",
// "Honduras"). Every country Globalio uses is in the table below, with its
// article or none, as Brazilian usage has it (the Senate's style guide,
// Manual de Comunicação do Senado Federal → Países). Like Spanish, the form
// doesn't change with the case. After "de", "em", "a" and "por" the article
// contracts ("do Brasil", "na França", "à Itália", "pelos Estados Unidos"):
// t() does that once the placeholders are in (./grammar.ts), so a Portuguese
// sentence says "a bandeira de {country}" and "em {country}", and gets "de
// Portugal" and "em Cuba" right too. A name without an article has no
// gender a sentence can lean on, and a plural one (os Estados Unidos)
// changes the verb, so never make one country the subject of a verb or an
// adjective on its own: "{a} e {b} são vizinhos" is fine.
//
// French: most names take an article, as Portuguese's do, and its form is
// the name's: "la France", "le Japon", "les États-Unis", "l’Iran" (l’ before a
// vowel or a mute h). Island states and a few others take none ("Cuba",
// "Malte", "Monaco", "Israël", "Haïti", "Singapour"). Every country Globalio
// uses is in the table below with its article, its gender and its in/to form
// ("en France", "au Japon", "aux États-Unis", "à Cuba", "à la Barbade", "en
// Israël"): the articles from the list of France's Commission nationale de
// toponymie (CNT, "Pays, territoires et villes du monde", 2025), which the
// Quai d'Orsay follows; where usage or the name we show differs (Vatican,
// Eswatini, RD Congo, Trinité-et-Tobago), the line says so. One form for
// every case, like Spanish. t() then contracts and elides once the placeholders are in
// (./grammar.ts): "de {country}" reads "du Japon", "des États-Unis", "de la
// France", "de l’Iran", "d’Israël"; "à {country}" reads "au Japon", "aux
// Pays-Bas"; "en {country}" is the place, in or to it: "en France", "au
// Japon", "aux États-Unis", "à Cuba" (the table's `at`, which the test checks
// t() gets right for every country). A plural name (les États-Unis, les
// Philippines) changes the verb, and the gender changes the adjective, so
// never make one country the subject of a verb or an adjective on its own:
// "{a} et {b} sont voisins" is fine.
//
// Italian: most names take an article, as French's and Portuguese's do, and
// its form is the name's: "la Francia", "il Brasile", "lo Yemen", "l’Italia",
// "gli Stati Uniti", "i Paesi Bassi", "le Filippine". Island and city states
// and a few others take none ("Cuba", "Malta", "Singapore", "Israele",
// "Andorra"). Every country Globalio uses is in the table below with its
// article, its gender and its in/to form ("in Francia", "nel Regno Unito",
// "negli Stati Uniti", "a Cuba", "alle Maldive"). One form for every case.
// t() then joins the article to the preposition once the placeholders are in
// (./grammar.ts): "di {country}" reads "del Brasile", "della Francia",
// "dell’Italia", "degli Stati Uniti", "di Cuba"; "a", "da" and "su" alike
// ("al Brasile", "dagli Stati Uniti"); "in {country}" is the place: "in
// Francia", "in Brasile", "negli Stati Uniti", "a Cuba" (the table's `at`,
// which the test checks t() gets right for every country). A plural name
// changes the verb and the gender changes the adjective, so never make one
// country the subject of a verb or an adjective on its own: "{a} e {b}
// confinano" is fine.
//
// Polish: no article, but seven cases, and the sentence decides the case
// ("flaga Polski", "w Polsce", "z Niemcami", "między Francją a Niemcami"),
// not the German one the call passes, so nameIn() gives the nominative, the
// name as shown, and the translation picks the form with the placeholder:
// "{country}" is the nominative, "{country:gen}", ":dat", ":acc", ":ins" and
// ":loc" the others ("flaga {country:gen}", "graniczy z {country:ins}"). The
// table below has every country's forms, gender and prepositions; the Polish
// pack carries the forms (pl/places.ts → cases), so fill() in ./index.ts
// finds them for any placeholder holding a country's name as shown, from
// nameIn(), nameOf() or countryName() alike. t() then fixes the prepositions
// once the placeholders are in (./grammar.ts): "w {country:loc}" reads "we
// Francji", "na Węgrzech", "na Kubie"; "do {country:gen}" reads "do Polski",
// "na Węgry"; "z {country:gen}" reads "ze Szwecji" (the table's at, to and
// from, which the test checks for every country). A plural name (Niemcy,
// Stany Zjednoczone) changes the verb and the gender changes the adjective
// and the past tense, so never make one country the subject of a verb or an
// adjective on its own: "{a} i {b} graniczą ze sobą" is fine.
//
// `start`: the name begins the sentence, so its article is capitalised. The
// call site decides it from the English and German, so a translation that
// fills such a placeholder must begin with it too (or not use the article form).
import { lang } from "./index"
import { countryName } from "./places"

/** German's cases: nominative (subject, after "als"/"ist"), accusative (after "an", "für"), dative (after "von", "mit", "bei"). */
export type Case = "nom" | "acc" | "dat"

type Forms = readonly [nom: string, acc: string, dat: string]
interface Entry { name: string; forms: Forms }

const f = (n: string): Forms => [`die ${n}`, `die ${n}`, `der ${n}`]
const m = (n: string): Forms => [`der ${n}`, `den ${n}`, `dem ${n}`]
const pl = (n: string, dat = n): Forms => [`die ${n}`, `die ${n}`, `den ${dat}`]

/** German names that take an article, by code: the name shown (de/places.ts,
 *  else the browser's) and its forms. Usage as in Duden and German news. */
const DE: Record<string, Entry> = {
  CH: { name: "Schweiz", forms: f("Schweiz") },
  SK: { name: "Slowakei", forms: f("Slowakei") },
  TR: { name: "Türkei", forms: f("Türkei") },
  MN: { name: "Mongolei", forms: f("Mongolei") },
  UA: { name: "Ukraine", forms: f("Ukraine") },
  CI: { name: "Elfenbeinküste", forms: f("Elfenbeinküste") },
  CG: { name: "Republik Kongo", forms: f("Republik Kongo") },
  CD: { name: "DR Kongo", forms: f("DR Kongo") },
  VA: { name: "Vatikanstadt", forms: f("Vatikanstadt") },
  CF: { name: "Zentralafrikanische Republik", forms: ["die Zentralafrikanische Republik", "die Zentralafrikanische Republik", "der Zentralafrikanischen Republik"] },
  DO: { name: "Dominikanische Republik", forms: ["die Dominikanische Republik", "die Dominikanische Republik", "der Dominikanischen Republik"] },
  IR: { name: "Iran", forms: m("Iran") },
  IQ: { name: "Irak", forms: m("Irak") },
  LB: { name: "Libanon", forms: m("Libanon") },
  OM: { name: "Oman", forms: m("Oman") },
  YE: { name: "Jemen", forms: m("Jemen") },
  SD: { name: "Sudan", forms: m("Sudan") },
  SS: { name: "Südsudan", forms: m("Südsudan") },
  TD: { name: "Tschad", forms: m("Tschad") },
  NE: { name: "Niger", forms: m("Niger") },
  SN: { name: "Senegal", forms: m("Senegal") },
  GB: { name: "Vereinigtes Königreich", forms: ["das Vereinigte Königreich", "das Vereinigte Königreich", "dem Vereinigten Königreich"] },
  US: { name: "Vereinigte Staaten", forms: pl("Vereinigten Staaten") },
  AE: { name: "Vereinigte Arabische Emirate", forms: pl("Vereinigten Arabischen Emirate", "Vereinigten Arabischen Emiraten") },
  NL: { name: "Niederlande", forms: pl("Niederlande", "Niederlanden") },
  PH: { name: "Philippinen", forms: pl("Philippinen") },
  MV: { name: "Malediven", forms: pl("Malediven") },
  SC: { name: "Seychellen", forms: pl("Seychellen") },
  KM: { name: "Komoren", forms: pl("Komoren") },
  BS: { name: "Bahamas", forms: pl("Bahamas") },
  MH: { name: "Marshallinseln", forms: pl("Marshallinseln") },
  SB: { name: "Salomonen", forms: pl("Salomonen") },
}

const same = (form: string): Forms => [form, form, form]
const es = (name: string, article: string): Entry => ({ name, forms: same(`${article} ${name}`) })

/** Spanish names that always take an article (RAE, Fundéu), by code: the
 *  name shown (es/places.ts, else the browser's) and that name with it. One
 *  form for every case. Optional articles (la India, el Perú, los Estados
 *  Unidos) are left out: the bare name is right there. */
const ES: Record<string, Entry> = {
  GB: es("Reino Unido", "el"),
  NL: es("Países Bajos", "los"),
  AE: es("Emiratos Árabes Unidos", "los"),
  LB: es("Líbano", "el"),
  DO: es("República Dominicana", "la"),
  CF: es("República Centroafricana", "la"),
  CG: es("República del Congo", "la"),
  CD: es("República Democrática del Congo", "la"),
  VA: es("Ciudad del Vaticano", "la"),
  BS: es("Bahamas", "las"),
  MH: es("Islas Marshall", "las"),
  SB: es("Islas Salomón", "las"),
}

type Artigo = "o" | "a" | "os" | "as" | ""
const pt = (name: string, article: Artigo): Entry => ({ name, forms: same(article ? `${article} ${name}` : name) })

/** Every country in Portuguese, by code: the name shown (pt/places.ts, else
 *  the browser's) and its article ("" for none). One form for every case.
 *  Source: the Brazilian Senate's list (Manual de Comunicação → Países),
 *  which matches Itamaraty and Brazilian news; the names it doesn't list
 *  (Kosovo, Taiwan) and the one where Brazilian usage has settled
 *  otherwise (o Marrocos) say so. The test checks every country is here. */
const PT: Record<string, Entry> = {
  // Europe
  AL: pt("Albânia", "a"), AD: pt("Andorra", ""), AT: pt("Áustria", "a"), BY: pt("Bielorrússia", "a"),
  BE: pt("Bélgica", "a"), BA: pt("Bósnia e Herzegovina", "a"), BG: pt("Bulgária", "a"), HR: pt("Croácia", "a"),
  CY: pt("Chipre", "o"), CZ: pt("Tchéquia", "a"), DK: pt("Dinamarca", "a"), EE: pt("Estônia", "a"),
  FI: pt("Finlândia", "a"), FR: pt("França", "a"), DE: pt("Alemanha", "a"), GR: pt("Grécia", "a"),
  HU: pt("Hungria", "a"), IS: pt("Islândia", "a"), IE: pt("Irlanda", "a"), IT: pt("Itália", "a"),
  XK: pt("Kosovo", "o"), // not in the Senate's list; "no Kosovo" in Brazilian news
  LV: pt("Letônia", "a"), LI: pt("Liechtenstein", ""), LT: pt("Lituânia", "a"), LU: pt("Luxemburgo", ""),
  MT: pt("Malta", ""), MD: pt("Moldávia", "a"), MC: pt("Mônaco", ""), ME: pt("Montenegro", ""),
  NL: pt("Países Baixos", "os"), MK: pt("Macedônia do Norte", "a"), NO: pt("Noruega", "a"), PL: pt("Polônia", "a"),
  PT: pt("Portugal", ""), RO: pt("Romênia", "a"), RU: pt("Rússia", "a"), SM: pt("San Marino", ""),
  RS: pt("Sérvia", "a"), SK: pt("Eslováquia", "a"), SI: pt("Eslovênia", "a"), ES: pt("Espanha", "a"),
  SE: pt("Suécia", "a"), CH: pt("Suíça", "a"), UA: pt("Ucrânia", "a"), GB: pt("Reino Unido", "o"),
  VA: pt("Cidade do Vaticano", "a"),
  // Africa
  DZ: pt("Argélia", "a"), AO: pt("Angola", ""), BJ: pt("Benin", "o"), BW: pt("Botsuana", ""),
  BF: pt("Burquina Faso", ""), BI: pt("Burundi", ""), CM: pt("Camarões", ""), CV: pt("Cabo Verde", ""),
  CF: pt("República Centro-Africana", "a"), TD: pt("Chade", "o"), KM: pt("Comores", "as"), CG: pt("República do Congo", "a"),
  CD: pt("República Democrática do Congo", "a"), CI: pt("Costa do Marfim", "a"), DJ: pt("Djibuti", "o"), EG: pt("Egito", "o"),
  GQ: pt("Guiné Equatorial", "a"), ER: pt("Eritreia", "a"), SZ: pt("Essuatíni", ""), ET: pt("Etiópia", "a"),
  GA: pt("Gabão", "o"), GM: pt("Gâmbia", "a"), GH: pt("Gana", ""), GN: pt("Guiné", "a"),
  GW: pt("Guiné-Bissau", "a"), KE: pt("Quênia", "o"), LS: pt("Lesoto", "o"), LR: pt("Libéria", "a"),
  LY: pt("Líbia", "a"), MG: pt("Madagascar", ""), MW: pt("Malaui", "o"), ML: pt("Mali", "o"),
  MR: pt("Mauritânia", "a"), MU: pt("Maurício", ""),
  MA: pt("Marrocos", "o"), // the Senate lists it bare; Brazil says "o Marrocos" (Itamaraty, FUNAG, the news)
  MZ: pt("Moçambique", ""), NA: pt("Namíbia", "a"), NE: pt("Níger", "o"), NG: pt("Nigéria", "a"),
  RW: pt("Ruanda", ""), ST: pt("São Tomé e Príncipe", ""), SN: pt("Senegal", "o"), SC: pt("Seicheles", "as"),
  SL: pt("Serra Leoa", ""), SO: pt("Somália", "a"), ZA: pt("África do Sul", "a"), SS: pt("Sudão do Sul", "o"),
  SD: pt("Sudão", "o"), TZ: pt("Tanzânia", "a"), TG: pt("Togo", "o"), TN: pt("Tunísia", "a"),
  UG: pt("Uganda", ""), ZM: pt("Zâmbia", "a"), ZW: pt("Zimbábue", "o"),
  // Asia
  AF: pt("Afeganistão", "o"), AM: pt("Armênia", "a"), AZ: pt("Azerbaijão", "o"), BD: pt("Bangladesh", ""),
  BT: pt("Butão", "o"), BN: pt("Brunei", ""), KH: pt("Camboja", "o"), CN: pt("China", "a"),
  GE: pt("Geórgia", "a"), IN: pt("Índia", "a"), ID: pt("Indonésia", "a"), JP: pt("Japão", "o"),
  KZ: pt("Cazaquistão", "o"), KG: pt("Quirguistão", "o"), LA: pt("Laos", "o"), MY: pt("Malásia", "a"),
  MV: pt("Maldivas", "as"), MN: pt("Mongólia", "a"), MM: pt("Mianmar", ""), NP: pt("Nepal", "o"),
  KP: pt("Coreia do Norte", "a"), PK: pt("Paquistão", "o"), PH: pt("Filipinas", "as"), SG: pt("Singapura", ""),
  LK: pt("Sri Lanka", "o"), KR: pt("Coreia do Sul", "a"),
  TW: pt("Taiwan", ""), // not in the Senate's list; "em Taiwan" in Brazilian news
  TJ: pt("Tadjiquistão", "o"), TH: pt("Tailândia", "a"), TL: pt("Timor-Leste", ""), TM: pt("Turcomenistão", "o"),
  UZ: pt("Uzbequistão", "o"), VN: pt("Vietnã", "o"),
  // Middle East
  BH: pt("Barein", "o"), IR: pt("Irã", "o"), IQ: pt("Iraque", "o"), IL: pt("Israel", ""),
  JO: pt("Jordânia", "a"), KW: pt("Kuwait", "o"), LB: pt("Líbano", "o"), OM: pt("Omã", ""),
  PS: pt("Palestina", "a"), QA: pt("Catar", "o"), SA: pt("Arábia Saudita", "a"), SY: pt("Síria", "a"),
  TR: pt("Turquia", "a"), AE: pt("Emirados Árabes Unidos", "os"), YE: pt("Iêmen", "o"),
  // Americas
  AG: pt("Antígua e Barbuda", ""), AR: pt("Argentina", "a"), BS: pt("Bahamas", "as"), BB: pt("Barbados", ""),
  BZ: pt("Belize", ""), BO: pt("Bolívia", "a"), BR: pt("Brasil", "o"), CA: pt("Canadá", "o"),
  CL: pt("Chile", "o"), CO: pt("Colômbia", "a"), CR: pt("Costa Rica", "a"), CU: pt("Cuba", ""),
  DM: pt("Dominica", "a"), DO: pt("República Dominicana", "a"), EC: pt("Equador", "o"), SV: pt("El Salvador", ""),
  GD: pt("Granada", ""), GT: pt("Guatemala", "a"), GY: pt("Guiana", "a"), HT: pt("Haiti", "o"),
  HN: pt("Honduras", ""), JM: pt("Jamaica", "a"), MX: pt("México", "o"), NI: pt("Nicarágua", "a"),
  PA: pt("Panamá", "o"), PY: pt("Paraguai", "o"), PE: pt("Peru", "o"), KN: pt("São Cristóvão e Névis", ""),
  LC: pt("Santa Lúcia", ""), VC: pt("São Vicente e Granadinas", ""), SR: pt("Suriname", "o"), TT: pt("Trinidad e Tobago", ""),
  US: pt("Estados Unidos", "os"), UY: pt("Uruguai", "o"), VE: pt("Venezuela", "a"),
  // Oceania
  AU: pt("Austrália", "a"), FJ: pt("Fiji", ""), KI: pt("Quiribati", ""), MH: pt("Ilhas Marshall", "as"),
  FM: pt("Micronésia", "a"), NR: pt("Nauru", ""), NZ: pt("Nova Zelândia", "a"), PW: pt("Palau", ""),
  PG: pt("Papua-Nova Guiné", "a"), WS: pt("Samoa", "a"), SB: pt("Ilhas Salomão", "as"), TO: pt("Tonga", ""),
  TV: pt("Tuvalu", ""), VU: pt("Vanuatu", ""),
}

type Article = "le" | "la" | "l’" | "les" | ""
/** Masculine, feminine; plural. Kept for adjectives and pronouns that must agree. */
export type Gender = "m" | "f" | "mp" | "fp"
/** A French name: its article form, its gender and its in/to form. */
export interface FrenchEntry extends Entry { gender: Gender; at: string }
/** The in/to form by the rule (le → au, les → aux, la and l’ → en, no
 *  article → à), unless the table says otherwise (en Israël, à la Barbade). */
const frAt = (name: string, article: Article) =>
  article === "le" ? `au ${name}` : article === "les" ? `aux ${name}` : article ? `en ${name}` : `à ${name}`
const fr = (name: string, article: Article, gender: Gender, at = frAt(name, article)): FrenchEntry =>
  ({ name, forms: same(article === "l’" ? `l’${name}` : article ? `${article} ${name}` : name), gender, at })

/** Every country in French, by code: the name shown (fr/places.ts, else the
 *  browser's), its article ("" for none), its gender and, where the rule
 *  doesn't give it, its in/to form. Source for the articles and genders: the
 *  CNT's list (Commission nationale de toponymie, "Pays, territoires et
 *  villes du monde", February 2025), which the Quai d'Orsay follows. The
 *  in/to forms follow the rule the OQLF and Canada's Translation Bureau give
 *  (en before a feminine name or a vowel, au, aux, and à before an island
 *  state without an article: the Bureau's list has à Cuba, à Bahreïn, à
 *  Oman, à la Barbade), and the OQLF for "en Haïti". The test checks every
 *  country is here and that t() builds each `at` from "en {country}"
 *  (./grammar.ts). */
export const FR: Record<string, FrenchEntry> = {
  // Europe
  AL: fr("Albanie", "l’", "f"), AD: fr("Andorre", "l’", "f"), AT: fr("Autriche", "l’", "f"), BY: fr("Biélorussie", "la", "f"),
  BE: fr("Belgique", "la", "f"), BA: fr("Bosnie-Herzégovine", "la", "f"), BG: fr("Bulgarie", "la", "f"), HR: fr("Croatie", "la", "f"),
  CY: fr("Chypre", "", "f"), CZ: fr("Tchéquie", "la", "f"), DK: fr("Danemark", "le", "m"), EE: fr("Estonie", "l’", "f"),
  FI: fr("Finlande", "la", "f"), FR: fr("France", "la", "f"), DE: fr("Allemagne", "l’", "f"), GR: fr("Grèce", "la", "f"),
  HU: fr("Hongrie", "la", "f"), // an aspirated h: "la Hongrie", "de la Hongrie"
  IS: fr("Islande", "l’", "f"), IE: fr("Irlande", "l’", "f"), IT: fr("Italie", "l’", "f"),
  XK: fr("Kosovo", "le", "m"), LV: fr("Lettonie", "la", "f"), LI: fr("Liechtenstein", "le", "m"), LT: fr("Lituanie", "la", "f"),
  LU: fr("Luxembourg", "le", "m"), MT: fr("Malte", "", "f"), MD: fr("Moldavie", "la", "f"), MC: fr("Monaco", "", "m"),
  ME: fr("Monténégro", "le", "m"), NL: fr("Pays-Bas", "les", "mp"), MK: fr("Macédoine du Nord", "la", "f"), NO: fr("Norvège", "la", "f"),
  PL: fr("Pologne", "la", "f"), PT: fr("Portugal", "le", "m"), RO: fr("Roumanie", "la", "f"), RU: fr("Russie", "la", "f"),
  SM: fr("Saint-Marin", "", "m"), RS: fr("Serbie", "la", "f"), SK: fr("Slovaquie", "la", "f"), SI: fr("Slovénie", "la", "f"),
  ES: fr("Espagne", "l’", "f"), SE: fr("Suède", "la", "f"), CH: fr("Suisse", "la", "f"), UA: fr("Ukraine", "l’", "f"),
  GB: fr("Royaume-Uni", "le", "m"),
  VA: fr("Vatican", "le", "m"), // the CNT's short form for the State (and "le Saint-Siège" for the Holy See)
  // Africa
  DZ: fr("Algérie", "l’", "f"), AO: fr("Angola", "l’", "m"), BJ: fr("Bénin", "le", "m"), BW: fr("Botswana", "le", "m"),
  BF: fr("Burkina Faso", "le", "m"), BI: fr("Burundi", "le", "m"), CM: fr("Cameroun", "le", "m"), CV: fr("Cap-Vert", "le", "m"),
  CF: fr("Centrafrique", "la", "f"), TD: fr("Tchad", "le", "m"), KM: fr("Comores", "les", "fp"),
  CG: fr("République du Congo", "la", "f"), // the CNT says "le Congo"; the long form keeps it apart from its neighbour
  CD: fr("RD Congo", "la", "f"), // "la République démocratique du Congo", short as the press and football write it
  CI: fr("Côte d’Ivoire", "la", "f"), DJ: fr("Djibouti", "", "m"), EG: fr("Égypte", "l’", "f"),
  GQ: fr("Guinée équatoriale", "la", "f"), ER: fr("Érythrée", "l’", "f"),
  SZ: fr("Eswatini", "l’", "m"), // the UN's French name since 2018; the CNT still lists le Swaziland
  ET: fr("Éthiopie", "l’", "f"), GA: fr("Gabon", "le", "m"), GM: fr("Gambie", "la", "f"), GH: fr("Ghana", "le", "m"),
  GN: fr("Guinée", "la", "f"), GW: fr("Guinée-Bissau", "la", "f"), KE: fr("Kenya", "le", "m"), LS: fr("Lesotho", "le", "m"),
  LR: fr("Liberia", "le", "m"), LY: fr("Libye", "la", "f"), MG: fr("Madagascar", "", "f"), MW: fr("Malawi", "le", "m"),
  ML: fr("Mali", "le", "m"), MR: fr("Mauritanie", "la", "f"), MU: fr("Maurice", "", "f"), MA: fr("Maroc", "le", "m"),
  MZ: fr("Mozambique", "le", "m"), NA: fr("Namibie", "la", "f"), NE: fr("Niger", "le", "m"), NG: fr("Nigeria", "le", "m"),
  RW: fr("Rwanda", "le", "m"), ST: fr("Sao Tomé-et-Principe", "", "m"), SN: fr("Sénégal", "le", "m"), SC: fr("Seychelles", "les", "fp"),
  SL: fr("Sierra Leone", "la", "f"), SO: fr("Somalie", "la", "f"), ZA: fr("Afrique du Sud", "l’", "f"), SS: fr("Soudan du Sud", "le", "m"),
  SD: fr("Soudan", "le", "m"), TZ: fr("Tanzanie", "la", "f"), TG: fr("Togo", "le", "m"), TN: fr("Tunisie", "la", "f"),
  UG: fr("Ouganda", "l’", "m"), ZM: fr("Zambie", "la", "f"), ZW: fr("Zimbabwe", "le", "m"),
  // Asia
  AF: fr("Afghanistan", "l’", "m"), AM: fr("Arménie", "l’", "f"), AZ: fr("Azerbaïdjan", "l’", "m"), BD: fr("Bangladesh", "le", "m"),
  BT: fr("Bhoutan", "le", "m"), BN: fr("Brunei", "le", "m"), KH: fr("Cambodge", "le", "m"), CN: fr("Chine", "la", "f"),
  GE: fr("Géorgie", "la", "f"), IN: fr("Inde", "l’", "f"), ID: fr("Indonésie", "l’", "f"), JP: fr("Japon", "le", "m"),
  KZ: fr("Kazakhstan", "le", "m"), KG: fr("Kirghizstan", "le", "m"), LA: fr("Laos", "le", "m"), MY: fr("Malaisie", "la", "f"),
  MV: fr("Maldives", "les", "fp"), MN: fr("Mongolie", "la", "f"), MM: fr("Birmanie", "la", "f"), NP: fr("Népal", "le", "m"),
  KP: fr("Corée du Nord", "la", "f"), PK: fr("Pakistan", "le", "m"), PH: fr("Philippines", "les", "fp"), SG: fr("Singapour", "", "f"),
  LK: fr("Sri Lanka", "le", "m"), KR: fr("Corée du Sud", "la", "f"),
  TW: fr("Taïwan", "", "m"), // no article and no gender in the CNT's list; "à Taïwan" in the press
  TJ: fr("Tadjikistan", "le", "m"), TH: fr("Thaïlande", "la", "f"), TL: fr("Timor oriental", "le", "m"), TM: fr("Turkménistan", "le", "m"),
  UZ: fr("Ouzbékistan", "l’", "m"), VN: fr("Vietnam", "le", "m"),
  // Middle East
  BH: fr("Bahreïn", "", "m"), IR: fr("Iran", "l’", "m"), IQ: fr("Irak", "l’", "m"),
  IL: fr("Israël", "", "m", "en Israël"), // no article, but "en", as everyone writes it
  JO: fr("Jordanie", "la", "f"), KW: fr("Koweït", "le", "m"), LB: fr("Liban", "le", "m"), OM: fr("Oman", "", "m"),
  PS: fr("Palestine", "la", "f"), QA: fr("Qatar", "le", "m"), SA: fr("Arabie saoudite", "l’", "f"), SY: fr("Syrie", "la", "f"),
  TR: fr("Turquie", "la", "f"), AE: fr("Émirats arabes unis", "les", "mp"), YE: fr("Yémen", "le", "m"),
  // Americas
  AG: fr("Antigua-et-Barbuda", "", "f"), AR: fr("Argentine", "l’", "f"), BS: fr("Bahamas", "les", "fp"),
  BB: fr("Barbade", "la", "f", "à la Barbade"), // an island: "à la", as Dominique and Grenade
  BZ: fr("Belize", "le", "m"), BO: fr("Bolivie", "la", "f"), BR: fr("Brésil", "le", "m"), CA: fr("Canada", "le", "m"),
  CL: fr("Chili", "le", "m"), CO: fr("Colombie", "la", "f"), CR: fr("Costa Rica", "le", "m"), CU: fr("Cuba", "", "f"),
  DM: fr("Dominique", "la", "f", "à la Dominique"), DO: fr("République dominicaine", "la", "f"), EC: fr("Équateur", "l’", "m"),
  SV: fr("Salvador", "le", "m"), GD: fr("Grenade", "la", "f", "à la Grenade"), GT: fr("Guatemala", "le", "m"),
  GY: fr("Guyana", "le", "m"),
  HT: fr("Haïti", "", "f", "en Haïti"), // a mute h: "d’Haïti"; "en Haïti" is by far the usual form (OQLF)
  HN: fr("Honduras", "le", "m"), // an aspirated h: "du Honduras"
  JM: fr("Jamaïque", "la", "f"), MX: fr("Mexique", "le", "m"), NI: fr("Nicaragua", "le", "m"), PA: fr("Panama", "le", "m"),
  PY: fr("Paraguay", "le", "m"), PE: fr("Pérou", "le", "m"), KN: fr("Saint-Christophe-et-Niévès", "", "m"), LC: fr("Sainte-Lucie", "", "f"),
  VC: fr("Saint-Vincent-et-les-Grenadines", "", "m"), SR: fr("Suriname", "le", "m"),
  TT: fr("Trinité-et-Tobago", "", "f"), // the CNT says "la"; usage (Larousse, the press) has none: "à Trinité-et-Tobago"
  US: fr("États-Unis", "les", "mp"), UY: fr("Uruguay", "l’", "m"), VE: fr("Venezuela", "le", "m"),
  // Oceania: the archipelagos are plural in the CNT's list (les Fidji, les Tonga, les Samoa, les Tuvalu, les Kiribati)
  AU: fr("Australie", "l’", "f"), FJ: fr("Fidji", "les", "fp"), KI: fr("Kiribati", "les", "fp"), MH: fr("Îles Marshall", "les", "fp"),
  FM: fr("Micronésie", "la", "f"), NR: fr("Nauru", "", "f"), NZ: fr("Nouvelle-Zélande", "la", "f"), PW: fr("Palaos", "les", "fp"),
  PG: fr("Papouasie-Nouvelle-Guinée", "la", "f"), WS: fr("Samoa", "les", "fp"), SB: fr("Îles Salomon", "les", "fp"), TO: fr("Tonga", "les", "fp"),
  TV: fr("Tuvalu", "les", "fp"), VU: fr("Vanuatu", "le", "m"),
}

type Articolo = "il" | "lo" | "la" | "l’" | "i" | "gli" | "le" | ""
/** An Italian name: its article form, its gender and its in/to form. */
export interface ItalianEntry extends Entry { gender: Gender; at: string }
const IT_IN: Record<string, string> = { i: "nei", gli: "negli", le: "nelle" }
/** The in/to form by the rule (a singular name drops its article, "in
 *  Francia", "in Brasile"; a plural one merges, "negli Stati Uniti"; a name
 *  without one takes "in", "in Israele"), unless the table says otherwise
 *  (nel Regno Unito, alle Maldive, a Cuba). */
const itAt = (name: string, article: Articolo) => (IT_IN[article] ? `${IT_IN[article]} ${name}` : `in ${name}`)
const it = (name: string, article: Articolo, gender: Gender, at = itAt(name, article)): ItalianEntry =>
  ({ name, forms: same(article === "l’" ? `l’${name}` : article ? `${article} ${name}` : name), gender, at })

/** Every country in Italian, by code: the name shown (it/places.ts, else the
 *  browser's), its article ("" for none), its gender and, where the rule
 *  doesn't give it, its in/to form. Source for the articles and genders:
 *  Treccani and the Italian Wikipedia's country pages ("Lo Zambia", "Il
 *  Gambia", "La Costa Rica", "L’Uganda"), which the Farnesina's pages and the
 *  press follow; for the in/to forms, Treccani's rule (in before a country,
 *  with the article only where the name needs it: nel Regno Unito, negli
 *  Stati Uniti; a before an island or city state without one: a Cuba, a
 *  Malta, a Singapore; alle for the holiday archipelagos: alle Maldive). The
 *  test checks every country is here and that t() builds each `at` from "in
 *  {country}" (./grammar.ts). */
export const IT: Record<string, ItalianEntry> = {
  // Europe
  AL: it("Albania", "l’", "f"), AD: it("Andorra", "", "f"), AT: it("Austria", "l’", "f"), BY: it("Bielorussia", "la", "f"),
  BE: it("Belgio", "il", "m"), BA: it("Bosnia ed Erzegovina", "la", "f"), BG: it("Bulgaria", "la", "f"), HR: it("Croazia", "la", "f"),
  CY: it("Cipro", "", "f", "a Cipro"), CZ: it("Repubblica Ceca", "la", "f", "nella Repubblica Ceca"), DK: it("Danimarca", "la", "f"),
  EE: it("Estonia", "l’", "f"), FI: it("Finlandia", "la", "f"), FR: it("Francia", "la", "f"), DE: it("Germania", "la", "f"),
  GR: it("Grecia", "la", "f"), HU: it("Ungheria", "l’", "f"), IS: it("Islanda", "l’", "f"), IE: it("Irlanda", "l’", "f"),
  IT: it("Italia", "l’", "f"), XK: it("Kosovo", "il", "m"), LV: it("Lettonia", "la", "f"), LI: it("Liechtenstein", "il", "m"),
  LT: it("Lituania", "la", "f"), LU: it("Lussemburgo", "il", "m"), MT: it("Malta", "", "f", "a Malta"), MD: it("Moldavia", "la", "f"),
  MC: it("Monaco", "", "m", "a Monaco"), ME: it("Montenegro", "il", "m"), NL: it("Paesi Bassi", "i", "mp"),
  MK: it("Macedonia del Nord", "la", "f"), NO: it("Norvegia", "la", "f"), PL: it("Polonia", "la", "f"), PT: it("Portogallo", "il", "m"),
  RO: it("Romania", "la", "f"), RU: it("Russia", "la", "f"), SM: it("San Marino", "", "m", "a San Marino"), RS: it("Serbia", "la", "f"),
  SK: it("Slovacchia", "la", "f"), SI: it("Slovenia", "la", "f"), ES: it("Spagna", "la", "f"), SE: it("Svezia", "la", "f"),
  CH: it("Svizzera", "la", "f"), UA: it("Ucraina", "l’", "f"), GB: it("Regno Unito", "il", "m", "nel Regno Unito"),
  VA: it("Città del Vaticano", "la", "f", "nella Città del Vaticano"),
  // Africa
  DZ: it("Algeria", "l’", "f"), AO: it("Angola", "l’", "f"), BJ: it("Benin", "il", "m"), BW: it("Botswana", "il", "m"),
  BF: it("Burkina Faso", "il", "m"), BI: it("Burundi", "il", "m"), CM: it("Camerun", "il", "m"), CV: it("Capo Verde", "", "m", "a Capo Verde"),
  CF: it("Repubblica Centrafricana", "la", "f", "nella Repubblica Centrafricana"), TD: it("Ciad", "il", "m"),
  KM: it("Comore", "le", "fp", "alle Comore"), CG: it("Repubblica del Congo", "la", "f", "nella Repubblica del Congo"),
  CD: it("RD Congo", "la", "f"), // "in RD Congo", as the press writes it
  CI: it("Costa d’Avorio", "la", "f"), DJ: it("Gibuti", "", "m", "a Gibuti"), EG: it("Egitto", "l’", "m"),
  GQ: it("Guinea Equatoriale", "la", "f"), ER: it("Eritrea", "l’", "f"), SZ: it("Eswatini", "l’", "m"), ET: it("Etiopia", "l’", "f"),
  GA: it("Gabon", "il", "m"), GM: it("Gambia", "il", "m"), GH: it("Ghana", "il", "m"), GN: it("Guinea", "la", "f"),
  GW: it("Guinea-Bissau", "la", "f"), KE: it("Kenya", "il", "m"), LS: it("Lesotho", "il", "m"), LR: it("Liberia", "la", "f"),
  LY: it("Libia", "la", "f"), MG: it("Madagascar", "il", "m"), MW: it("Malawi", "il", "m"), ML: it("Mali", "il", "m"),
  MR: it("Mauritania", "la", "f"), MU: it("Mauritius", "", "f", "a Mauritius"), MA: it("Marocco", "il", "m"), MZ: it("Mozambico", "il", "m"),
  NA: it("Namibia", "la", "f"), NE: it("Niger", "il", "m"), NG: it("Nigeria", "la", "f"), RW: it("Ruanda", "il", "m"),
  ST: it("São Tomé e Príncipe", "", "m", "a São Tomé e Príncipe"), SN: it("Senegal", "il", "m"), SC: it("Seychelles", "le", "fp", "alle Seychelles"),
  SL: it("Sierra Leone", "la", "f"), SO: it("Somalia", "la", "f"), ZA: it("Sudafrica", "il", "m"), SS: it("Sud Sudan", "il", "m"),
  SD: it("Sudan", "il", "m"), TZ: it("Tanzania", "la", "f"), TG: it("Togo", "il", "m"), TN: it("Tunisia", "la", "f"),
  UG: it("Uganda", "l’", "m"), ZM: it("Zambia", "lo", "m"), ZW: it("Zimbabwe", "lo", "m"),
  // Asia
  AF: it("Afghanistan", "l’", "m"), AM: it("Armenia", "l’", "f"), AZ: it("Azerbaigian", "l’", "m"), BD: it("Bangladesh", "il", "m"),
  BT: it("Bhutan", "il", "m"), BN: it("Brunei", "il", "m"), KH: it("Cambogia", "la", "f"), CN: it("Cina", "la", "f"),
  GE: it("Georgia", "la", "f"), IN: it("India", "l’", "f"), ID: it("Indonesia", "l’", "f"), JP: it("Giappone", "il", "m"),
  KZ: it("Kazakistan", "il", "m"), KG: it("Kirghizistan", "il", "m"), LA: it("Laos", "il", "m"), MY: it("Malaysia", "la", "f"),
  MV: it("Maldive", "le", "fp", "alle Maldive"), MN: it("Mongolia", "la", "f"), MM: it("Myanmar", "il", "m"), NP: it("Nepal", "il", "m"),
  KP: it("Corea del Nord", "la", "f"), PK: it("Pakistan", "il", "m"), PH: it("Filippine", "le", "fp"), SG: it("Singapore", "", "f", "a Singapore"),
  LK: it("Sri Lanka", "lo", "m"), KR: it("Corea del Sud", "la", "f"), TW: it("Taiwan", "", "f", "a Taiwan"),
  TJ: it("Tagikistan", "il", "m"), TH: it("Thailandia", "la", "f"), TL: it("Timor Est", "", "m", "a Timor Est"),
  TM: it("Turkmenistan", "il", "m"), UZ: it("Uzbekistan", "l’", "m"), VN: it("Vietnam", "il", "m"),
  // Middle East
  BH: it("Bahrein", "il", "m"), IR: it("Iran", "l’", "m"), IQ: it("Iraq", "l’", "m"), IL: it("Israele", "", "m"),
  JO: it("Giordania", "la", "f"), KW: it("Kuwait", "il", "m"), LB: it("Libano", "il", "m"), OM: it("Oman", "l’", "m"),
  PS: it("Palestina", "la", "f"), QA: it("Qatar", "il", "m"), SA: it("Arabia Saudita", "l’", "f"), SY: it("Siria", "la", "f"),
  TR: it("Turchia", "la", "f"), AE: it("Emirati Arabi Uniti", "gli", "mp"), YE: it("Yemen", "lo", "m"),
  // Americas
  AG: it("Antigua e Barbuda", "", "f", "ad Antigua e Barbuda"), AR: it("Argentina", "l’", "f"), BS: it("Bahamas", "le", "fp", "alle Bahamas"),
  BB: it("Barbados", "", "f", "a Barbados"), BZ: it("Belize", "il", "m"), BO: it("Bolivia", "la", "f"), BR: it("Brasile", "il", "m"),
  CA: it("Canada", "il", "m"), CL: it("Cile", "il", "m"), CO: it("Colombia", "la", "f"), CR: it("Costa Rica", "la", "f"),
  CU: it("Cuba", "", "f", "a Cuba"), DM: it("Dominica", "", "f", "a Dominica"),
  DO: it("Repubblica Dominicana", "la", "f", "nella Repubblica Dominicana"), EC: it("Ecuador", "l’", "m"),
  SV: it("El Salvador", "", "m"), // its own article is part of the name: "in El Salvador", "di El Salvador"
  GD: it("Grenada", "", "f", "a Grenada"), GT: it("Guatemala", "il", "m"), GY: it("Guyana", "la", "f"),
  HT: it("Haiti", "", "f", "ad Haiti"), // a silent h: "ad Haiti", as before a vowel
  HN: it("Honduras", "l’", "m"), JM: it("Giamaica", "la", "f"), MX: it("Messico", "il", "m"), NI: it("Nicaragua", "il", "m"),
  PA: it("Panama", "il", "m"), PY: it("Paraguay", "il", "m"), PE: it("Perù", "il", "m"),
  KN: it("Saint Kitts e Nevis", "", "m", "a Saint Kitts e Nevis"), LC: it("Saint Lucia", "", "f", "a Saint Lucia"),
  VC: it("Saint Vincent e Grenadine", "", "m", "a Saint Vincent e Grenadine"), SR: it("Suriname", "il", "m"),
  TT: it("Trinidad e Tobago", "", "m", "a Trinidad e Tobago"), US: it("Stati Uniti", "gli", "mp"), UY: it("Uruguay", "l’", "m"),
  VE: it("Venezuela", "il", "m"),
  // Oceania: the small island states take no article and "a" (a Tonga, a Tuvalu), as the press writes them
  AU: it("Australia", "l’", "f"), FJ: it("Figi", "le", "fp", "alle Figi"), KI: it("Kiribati", "", "m", "a Kiribati"),
  MH: it("Isole Marshall", "le", "fp"), FM: it("Micronesia", "la", "f"), NR: it("Nauru", "", "f", "a Nauru"),
  NZ: it("Nuova Zelanda", "la", "f"), PW: it("Palau", "", "m", "a Palau"), PG: it("Papua Nuova Guinea", "la", "f"),
  WS: it("Samoa", "", "f", "a Samoa"), SB: it("Isole Salomone", "le", "fp"), TO: it("Tonga", "", "f", "a Tonga"),
  TV: it("Tuvalu", "", "m", "a Tuvalu"), VU: it("Vanuatu", "", "m", "a Vanuatu"),
}

type Rodzaj = "m" | "f" | "n" | "p"
/** Polish's cases beyond the nominative (the name as shown), as a translation
 *  names them in a placeholder: "{country:gen}". */
export type PolishCase = "gen" | "dat" | "acc" | "ins" | "loc"
export const POLISH_CASES: readonly PolishCase[] = ["gen", "dat", "acc", "ins", "loc"]
/** A Polish name: its forms, its gender ("p" for a plural name: Niemcy,
 *  Węgry, Stany Zjednoczone) and its "in", "to" and "from" (w Polsce, do
 *  Polski, z Polski; na Węgrzech, na Węgry, z Węgier; we Francji; ze Szwecji). */
export interface PolishEntry extends Entry { gender: Rodzaj; cases: Readonly<Record<PolishCase, string>>; at: string; to: string; from: string }
/** `forms`: genitive, dative, accusative, instrumental and locative, split by
 *  "|"; "" for a name that never changes (Peru, Fidżi, Monako). `prep`: "in"
 *  is "w" (we before W or F and a consonant: we Francji, we Włoszech) or
 *  "na" (na Węgrzech, na Kubie), and "to" follows it (do Polski, na Węgry).
 *  `z`: "from" is "z", or "ze" before S, Z or Sz and a consonant (ze Szwecji). */
const pol = (name: string, forms: string, gender: Rodzaj, prep: "w" | "we" | "na" = "w", z: "z" | "ze" = "z"): PolishEntry => {
  const [gen, dat, acc, ins, loc] = forms ? forms.split("|") : [name, name, name, name, name]
  return {
    name, forms: same(name), gender, cases: { gen, dat, acc, ins, loc },
    at: `${prep} ${loc}`, to: prep === "na" ? `na ${acc}` : `do ${gen}`, from: `${z} ${gen}`,
  }
}

/** Every country in Polish, by code: the name shown (pl/places.ts, else the
 *  browser's), its five other cases, its gender and its prepositions. Source
 *  for the names: the Komisja Standaryzacji Nazw Geograficznych's list of
 *  countries (KSNG, "Urzędowe nazwy państw i terytoriów niesamodzielnych",
 *  which the MSZ and the press follow), with the exceptions pl/places.ts
 *  gives; for the forms, the Wielki słownik ortograficzny PWN and the Poradnia
 *  językowa PWN; for "na": islands and island states (na Kubie, na Malcie,
 *  na Cyprze, na Filipinach, na Haiti) and the five neighbours that keep it
 *  by tradition (na Węgrzech, na Ukrainie, na Słowacji, na Litwie, na Łotwie,
 *  na Białorusi). The test checks every country is here and that t() reads
 *  "w {country:loc}", "do {country:gen}" and "z {country:gen}" as each
 *  entry's at, to and from (./grammar.ts). */
export const PL: Record<string, PolishEntry> = {
  // Europe
  AL: pol("Albania", "Albanii|Albanii|Albanię|Albanią|Albanii", "f"),
  AD: pol("Andora", "Andory|Andorze|Andorę|Andorą|Andorze", "f"),
  AT: pol("Austria", "Austrii|Austrii|Austrię|Austrią|Austrii", "f"),
  BY: pol("Białoruś", "Białorusi|Białorusi|Białoruś|Białorusią|Białorusi", "f", "na"),
  BE: pol("Belgia", "Belgii|Belgii|Belgię|Belgią|Belgii", "f"),
  BA: pol("Bośnia i Hercegowina", "Bośni i Hercegowiny|Bośni i Hercegowinie|Bośnię i Hercegowinę|Bośnią i Hercegowiną|Bośni i Hercegowinie", "f"),
  BG: pol("Bułgaria", "Bułgarii|Bułgarii|Bułgarię|Bułgarią|Bułgarii", "f"),
  HR: pol("Chorwacja", "Chorwacji|Chorwacji|Chorwację|Chorwacją|Chorwacji", "f"),
  CY: pol("Cypr", "Cypru|Cyprowi|Cypr|Cyprem|Cyprze", "m", "na"),
  CZ: pol("Czechy", "Czech|Czechom|Czechy|Czechami|Czechach", "p"),
  DK: pol("Dania", "Danii|Danii|Danię|Danią|Danii", "f"),
  EE: pol("Estonia", "Estonii|Estonii|Estonię|Estonią|Estonii", "f"),
  FI: pol("Finlandia", "Finlandii|Finlandii|Finlandię|Finlandią|Finlandii", "f"),
  FR: pol("Francja", "Francji|Francji|Francję|Francją|Francji", "f", "we"),
  DE: pol("Niemcy", "Niemiec|Niemcom|Niemcy|Niemcami|Niemczech", "p"),
  GR: pol("Grecja", "Grecji|Grecji|Grecję|Grecją|Grecji", "f"),
  HU: pol("Węgry", "Węgier|Węgrom|Węgry|Węgrami|Węgrzech", "p", "na"),
  IS: pol("Islandia", "Islandii|Islandii|Islandię|Islandią|Islandii", "f", "na"),
  IE: pol("Irlandia", "Irlandii|Irlandii|Irlandię|Irlandią|Irlandii", "f"), // an island, but "w Irlandii", as Polish says it
  IT: pol("Włochy", "Włoch|Włochom|Włochy|Włochami|Włoszech", "p", "we"),
  XK: pol("Kosowo", "Kosowa|Kosowu|Kosowo|Kosowem|Kosowie", "n"),
  LV: pol("Łotwa", "Łotwy|Łotwie|Łotwę|Łotwą|Łotwie", "f", "na"),
  LI: pol("Liechtenstein", "Liechtensteinu|Liechtensteinowi|Liechtenstein|Liechtensteinem|Liechtensteinie", "m"),
  LT: pol("Litwa", "Litwy|Litwie|Litwę|Litwą|Litwie", "f", "na"),
  LU: pol("Luksemburg", "Luksemburga|Luksemburgowi|Luksemburg|Luksemburgiem|Luksemburgu", "m"),
  MT: pol("Malta", "Malty|Malcie|Maltę|Maltą|Malcie", "f", "na"),
  MD: pol("Mołdawia", "Mołdawii|Mołdawii|Mołdawię|Mołdawią|Mołdawii", "f"),
  MC: pol("Monako", "", "n"),
  ME: pol("Czarnogóra", "Czarnogóry|Czarnogórze|Czarnogórę|Czarnogórą|Czarnogórze", "f"),
  NL: pol("Holandia", "Holandii|Holandii|Holandię|Holandią|Holandii", "f"),
  MK: pol("Macedonia Północna", "Macedonii Północnej|Macedonii Północnej|Macedonię Północną|Macedonią Północną|Macedonii Północnej", "f"),
  NO: pol("Norwegia", "Norwegii|Norwegii|Norwegię|Norwegią|Norwegii", "f"),
  PL: pol("Polska", "Polski|Polsce|Polskę|Polską|Polsce", "f"),
  PT: pol("Portugalia", "Portugalii|Portugalii|Portugalię|Portugalią|Portugalii", "f"),
  RO: pol("Rumunia", "Rumunii|Rumunii|Rumunię|Rumunią|Rumunii", "f"),
  RU: pol("Rosja", "Rosji|Rosji|Rosję|Rosją|Rosji", "f"),
  SM: pol("San Marino", "", "n"),
  RS: pol("Serbia", "Serbii|Serbii|Serbię|Serbią|Serbii", "f"),
  SK: pol("Słowacja", "Słowacji|Słowacji|Słowację|Słowacją|Słowacji", "f", "na", "ze"),
  SI: pol("Słowenia", "Słowenii|Słowenii|Słowenię|Słowenią|Słowenii", "f", "w", "ze"),
  ES: pol("Hiszpania", "Hiszpanii|Hiszpanii|Hiszpanię|Hiszpanią|Hiszpanii", "f"),
  SE: pol("Szwecja", "Szwecji|Szwecji|Szwecję|Szwecją|Szwecji", "f", "w", "ze"),
  CH: pol("Szwajcaria", "Szwajcarii|Szwajcarii|Szwajcarię|Szwajcarią|Szwajcarii", "f", "w", "ze"),
  // "Na Ukrainie" is the traditional form and still the commoner; the Rada
  // Języka Polskiego accepts "w Ukrainie" too (glossary-pl.md → Open questions).
  UA: pol("Ukraina", "Ukrainy|Ukrainie|Ukrainę|Ukrainą|Ukrainie", "f", "na"),
  GB: pol("Wielka Brytania", "Wielkiej Brytanii|Wielkiej Brytanii|Wielką Brytanię|Wielką Brytanią|Wielkiej Brytanii", "f"),
  VA: pol("Watykan", "Watykanu|Watykanowi|Watykan|Watykanem|Watykanie", "m"),
  // Africa
  DZ: pol("Algieria", "Algierii|Algierii|Algierię|Algierią|Algierii", "f"),
  AO: pol("Angola", "Angoli|Angoli|Angolę|Angolą|Angoli", "f"),
  BJ: pol("Benin", "Beninu|Beninowi|Benin|Beninem|Beninie", "m"),
  BW: pol("Botswana", "Botswany|Botswanie|Botswanę|Botswaną|Botswanie", "f"),
  BF: pol("Burkina Faso", "Burkiny Faso|Burkinie Faso|Burkinę Faso|Burkiną Faso|Burkinie Faso", "f"),
  BI: pol("Burundi", "", "n"),
  CM: pol("Kamerun", "Kamerunu|Kamerunowi|Kamerun|Kamerunem|Kamerunie", "m"),
  CV: pol("Republika Zielonego Przylądka", "Republiki Zielonego Przylądka|Republice Zielonego Przylądka|Republikę Zielonego Przylądka|Republiką Zielonego Przylądka|Republice Zielonego Przylądka", "f"),
  CF: pol("Republika Środkowoafrykańska", "Republiki Środkowoafrykańskiej|Republice Środkowoafrykańskiej|Republikę Środkowoafrykańską|Republiką Środkowoafrykańską|Republice Środkowoafrykańskiej", "f"),
  TD: pol("Czad", "Czadu|Czadowi|Czad|Czadem|Czadzie", "m"),
  KM: pol("Komory", "Komorów|Komorom|Komory|Komorami|Komorach", "p", "na"),
  CG: pol("Republika Konga", "Republiki Konga|Republice Konga|Republikę Konga|Republiką Konga|Republice Konga", "f"),
  CD: pol("DR Konga", "", "f"), // "Demokratyczna Republika" in every case, so the short form never changes
  CI: pol("Wybrzeże Kości Słoniowej", "Wybrzeża Kości Słoniowej|Wybrzeżu Kości Słoniowej|Wybrzeże Kości Słoniowej|Wybrzeżem Kości Słoniowej|Wybrzeżu Kości Słoniowej", "n", "na"), // a coast: "na Wybrzeżu"
  DJ: pol("Dżibuti", "", "n"),
  EG: pol("Egipt", "Egiptu|Egiptowi|Egipt|Egiptem|Egipcie", "m"),
  GQ: pol("Gwinea Równikowa", "Gwinei Równikowej|Gwinei Równikowej|Gwineę Równikową|Gwineą Równikową|Gwinei Równikowej", "f"),
  ER: pol("Erytrea", "Erytrei|Erytrei|Erytreę|Erytreą|Erytrei", "f"),
  SZ: pol("Eswatini", "", "n"),
  ET: pol("Etiopia", "Etiopii|Etiopii|Etiopię|Etiopią|Etiopii", "f"),
  GA: pol("Gabon", "Gabonu|Gabonowi|Gabon|Gabonem|Gabonie", "m"),
  GM: pol("Gambia", "Gambii|Gambii|Gambię|Gambią|Gambii", "f"),
  GH: pol("Ghana", "Ghany|Ghanie|Ghanę|Ghaną|Ghanie", "f"),
  GN: pol("Gwinea", "Gwinei|Gwinei|Gwineę|Gwineą|Gwinei", "f"),
  GW: pol("Gwinea Bissau", "Gwinei Bissau|Gwinei Bissau|Gwineę Bissau|Gwineą Bissau|Gwinei Bissau", "f"),
  KE: pol("Kenia", "Kenii|Kenii|Kenię|Kenią|Kenii", "f"),
  LS: pol("Lesotho", "", "n"),
  LR: pol("Liberia", "Liberii|Liberii|Liberię|Liberią|Liberii", "f"),
  LY: pol("Libia", "Libii|Libii|Libię|Libią|Libii", "f"),
  MG: pol("Madagaskar", "Madagaskaru|Madagaskarowi|Madagaskar|Madagaskarem|Madagaskarze", "m", "na"),
  MW: pol("Malawi", "", "n"),
  ML: pol("Mali", "", "n"),
  MR: pol("Mauretania", "Mauretanii|Mauretanii|Mauretanię|Mauretanią|Mauretanii", "f"),
  MU: pol("Mauritius", "Mauritiusa|Mauritiusowi|Mauritius|Mauritiusem|Mauritiusie", "m", "na"),
  MA: pol("Maroko", "Maroka|Maroku|Maroko|Marokiem|Maroku", "n"),
  MZ: pol("Mozambik", "Mozambiku|Mozambikowi|Mozambik|Mozambikiem|Mozambiku", "m"),
  NA: pol("Namibia", "Namibii|Namibii|Namibię|Namibią|Namibii", "f"),
  NE: pol("Niger", "Nigru|Nigrowi|Niger|Nigrem|Nigrze", "m"),
  NG: pol("Nigeria", "Nigerii|Nigerii|Nigerię|Nigerią|Nigerii", "f"),
  RW: pol("Rwanda", "Rwandy|Rwandzie|Rwandę|Rwandą|Rwandzie", "f"),
  ST: pol("Wyspy Świętego Tomasza i Książęca", "Wysp Świętego Tomasza i Książęca|Wyspom Świętego Tomasza i Książęca|Wyspy Świętego Tomasza i Książęca|Wyspami Świętego Tomasza i Książęca|Wyspach Świętego Tomasza i Książęca", "p", "na"),
  SN: pol("Senegal", "Senegalu|Senegalowi|Senegal|Senegalem|Senegalu", "m"),
  SC: pol("Seszele", "Seszeli|Seszelom|Seszele|Seszelami|Seszelach", "p", "na"),
  SL: pol("Sierra Leone", "", "n"),
  SO: pol("Somalia", "Somalii|Somalii|Somalię|Somalią|Somalii", "f"),
  ZA: pol("Republika Południowej Afryki", "Republiki Południowej Afryki|Republice Południowej Afryki|Republikę Południowej Afryki|Republiką Południowej Afryki|Republice Południowej Afryki", "f"),
  SS: pol("Sudan Południowy", "Sudanu Południowego|Sudanowi Południowemu|Sudan Południowy|Sudanem Południowym|Sudanie Południowym", "m"),
  SD: pol("Sudan", "Sudanu|Sudanowi|Sudan|Sudanem|Sudanie", "m"),
  TZ: pol("Tanzania", "Tanzanii|Tanzanii|Tanzanię|Tanzanią|Tanzanii", "f"),
  TG: pol("Togo", "", "n"),
  TN: pol("Tunezja", "Tunezji|Tunezji|Tunezję|Tunezją|Tunezji", "f"),
  UG: pol("Uganda", "Ugandy|Ugandzie|Ugandę|Ugandą|Ugandzie", "f"),
  ZM: pol("Zambia", "Zambii|Zambii|Zambię|Zambią|Zambii", "f"),
  ZW: pol("Zimbabwe", "", "n"),
  // Asia
  AF: pol("Afganistan", "Afganistanu|Afganistanowi|Afganistan|Afganistanem|Afganistanie", "m"),
  AM: pol("Armenia", "Armenii|Armenii|Armenię|Armenią|Armenii", "f"),
  AZ: pol("Azerbejdżan", "Azerbejdżanu|Azerbejdżanowi|Azerbejdżan|Azerbejdżanem|Azerbejdżanie", "m"),
  BD: pol("Bangladesz", "Bangladeszu|Bangladeszowi|Bangladesz|Bangladeszem|Bangladeszu", "m"),
  BT: pol("Bhutan", "Bhutanu|Bhutanowi|Bhutan|Bhutanem|Bhutanie", "m"),
  BN: pol("Brunei", "", "n"),
  KH: pol("Kambodża", "Kambodży|Kambodży|Kambodżę|Kambodżą|Kambodży", "f"),
  CN: pol("Chiny", "Chin|Chinom|Chiny|Chinami|Chinach", "p"),
  GE: pol("Gruzja", "Gruzji|Gruzji|Gruzję|Gruzją|Gruzji", "f"),
  IN: pol("Indie", "Indii|Indiom|Indie|Indiami|Indiach", "p"),
  ID: pol("Indonezja", "Indonezji|Indonezji|Indonezję|Indonezją|Indonezji", "f"),
  JP: pol("Japonia", "Japonii|Japonii|Japonię|Japonią|Japonii", "f"),
  KZ: pol("Kazachstan", "Kazachstanu|Kazachstanowi|Kazachstan|Kazachstanem|Kazachstanie", "m"),
  KG: pol("Kirgistan", "Kirgistanu|Kirgistanowi|Kirgistan|Kirgistanem|Kirgistanie", "m"),
  LA: pol("Laos", "Laosu|Laosowi|Laos|Laosem|Laosie", "m"),
  MY: pol("Malezja", "Malezji|Malezji|Malezję|Malezją|Malezji", "f"),
  MV: pol("Malediwy", "Malediwów|Malediwom|Malediwy|Malediwami|Malediwach", "p", "na"),
  MN: pol("Mongolia", "Mongolii|Mongolii|Mongolię|Mongolią|Mongolii", "f"),
  MM: pol("Mjanma", "Mjanmy|Mjanmie|Mjanmę|Mjanmą|Mjanmie", "f"),
  NP: pol("Nepal", "Nepalu|Nepalowi|Nepal|Nepalem|Nepalu", "m"),
  KP: pol("Korea Północna", "Korei Północnej|Korei Północnej|Koreę Północną|Koreą Północną|Korei Północnej", "f"),
  PK: pol("Pakistan", "Pakistanu|Pakistanowi|Pakistan|Pakistanem|Pakistanie", "m"),
  PH: pol("Filipiny", "Filipin|Filipinom|Filipiny|Filipinami|Filipinach", "p", "na"),
  SG: pol("Singapur", "Singapuru|Singapurowi|Singapur|Singapurem|Singapurze", "m"), // a city state: "w Singapurze"
  LK: pol("Sri Lanka", "Sri Lanki|Sri Lance|Sri Lankę|Sri Lanką|Sri Lance", "f", "na", "ze"),
  KR: pol("Korea Południowa", "Korei Południowej|Korei Południowej|Koreę Południową|Koreą Południową|Korei Południowej", "f"),
  TW: pol("Tajwan", "Tajwanu|Tajwanowi|Tajwan|Tajwanem|Tajwanie", "m", "na"),
  TJ: pol("Tadżykistan", "Tadżykistanu|Tadżykistanowi|Tadżykistan|Tadżykistanem|Tadżykistanie", "m"),
  TH: pol("Tajlandia", "Tajlandii|Tajlandii|Tajlandię|Tajlandią|Tajlandii", "f"),
  TL: pol("Timor Wschodni", "Timoru Wschodniego|Timorowi Wschodniemu|Timor Wschodni|Timorem Wschodnim|Timorze Wschodnim", "m"), // the state: "w Timorze Wschodnim", as the press writes it
  TM: pol("Turkmenistan", "Turkmenistanu|Turkmenistanowi|Turkmenistan|Turkmenistanem|Turkmenistanie", "m"),
  UZ: pol("Uzbekistan", "Uzbekistanu|Uzbekistanowi|Uzbekistan|Uzbekistanem|Uzbekistanie", "m"),
  VN: pol("Wietnam", "Wietnamu|Wietnamowi|Wietnam|Wietnamem|Wietnamie", "m"),
  // Middle East
  BH: pol("Bahrajn", "Bahrajnu|Bahrajnowi|Bahrajn|Bahrajnem|Bahrajnie", "m"),
  IR: pol("Iran", "Iranu|Iranowi|Iran|Iranem|Iranie", "m"),
  IQ: pol("Irak", "Iraku|Irakowi|Irak|Irakiem|Iraku", "m"),
  IL: pol("Izrael", "Izraela|Izraelowi|Izrael|Izraelem|Izraelu", "m"),
  JO: pol("Jordania", "Jordanii|Jordanii|Jordanię|Jordanią|Jordanii", "f"),
  KW: pol("Kuwejt", "Kuwejtu|Kuwejtowi|Kuwejt|Kuwejtem|Kuwejcie", "m"),
  LB: pol("Liban", "Libanu|Libanowi|Liban|Libanem|Libanie", "m"),
  OM: pol("Oman", "Omanu|Omanowi|Oman|Omanem|Omanie", "m"),
  PS: pol("Palestyna", "Palestyny|Palestynie|Palestynę|Palestyną|Palestynie", "f"),
  QA: pol("Katar", "Kataru|Katarowi|Katar|Katarem|Katarze", "m"),
  SA: pol("Arabia Saudyjska", "Arabii Saudyjskiej|Arabii Saudyjskiej|Arabię Saudyjską|Arabią Saudyjską|Arabii Saudyjskiej", "f"),
  SY: pol("Syria", "Syrii|Syrii|Syrię|Syrią|Syrii", "f"),
  TR: pol("Turcja", "Turcji|Turcji|Turcję|Turcją|Turcji", "f"),
  AE: pol("Zjednoczone Emiraty Arabskie", "Zjednoczonych Emiratów Arabskich|Zjednoczonym Emiratom Arabskim|Zjednoczone Emiraty Arabskie|Zjednoczonymi Emiratami Arabskimi|Zjednoczonych Emiratach Arabskich", "p", "w", "ze"),
  YE: pol("Jemen", "Jemenu|Jemenowi|Jemen|Jemenem|Jemenie", "m"),
  // Americas
  AG: pol("Antigua i Barbuda", "Antigui i Barbudy|Antigui i Barbudzie|Antiguę i Barbudę|Antiguą i Barbudą|Antigui i Barbudzie", "f", "na"),
  AR: pol("Argentyna", "Argentyny|Argentynie|Argentynę|Argentyną|Argentynie", "f"),
  BS: pol("Bahamy", "Bahamów|Bahamom|Bahamy|Bahamami|Bahamach", "p", "na"),
  BB: pol("Barbados", "Barbadosu|Barbadosowi|Barbados|Barbadosem|Barbadosie", "m", "na"),
  BZ: pol("Belize", "", "n"),
  BO: pol("Boliwia", "Boliwii|Boliwii|Boliwię|Boliwią|Boliwii", "f"),
  BR: pol("Brazylia", "Brazylii|Brazylii|Brazylię|Brazylią|Brazylii", "f"),
  CA: pol("Kanada", "Kanady|Kanadzie|Kanadę|Kanadą|Kanadzie", "f"),
  CL: pol("Chile", "", "n"),
  CO: pol("Kolumbia", "Kolumbii|Kolumbii|Kolumbię|Kolumbią|Kolumbii", "f"),
  CR: pol("Kostaryka", "Kostaryki|Kostaryce|Kostarykę|Kostaryką|Kostaryce", "f"),
  CU: pol("Kuba", "Kuby|Kubie|Kubę|Kubą|Kubie", "f", "na"),
  DM: pol("Dominika", "Dominiki|Dominice|Dominikę|Dominiką|Dominice", "f", "na"),
  DO: pol("Dominikana", "Dominikany|Dominikanie|Dominikanę|Dominikaną|Dominikanie", "f", "na"),
  EC: pol("Ekwador", "Ekwadoru|Ekwadorowi|Ekwador|Ekwadorem|Ekwadorze", "m"),
  SV: pol("Salwador", "Salwadoru|Salwadorowi|Salwador|Salwadorem|Salwadorze", "m"),
  GD: pol("Grenada", "Grenady|Grenadzie|Grenadę|Grenadą|Grenadzie", "f", "na"),
  GT: pol("Gwatemala", "Gwatemali|Gwatemali|Gwatemalę|Gwatemalą|Gwatemali", "f"),
  GY: pol("Gujana", "Gujany|Gujanie|Gujanę|Gujaną|Gujanie", "f"),
  HT: pol("Haiti", "", "n", "na"),
  HN: pol("Honduras", "Hondurasu|Hondurasowi|Honduras|Hondurasem|Hondurasie", "m"),
  JM: pol("Jamajka", "Jamajki|Jamajce|Jamajkę|Jamajką|Jamajce", "f", "na"),
  MX: pol("Meksyk", "Meksyku|Meksykowi|Meksyk|Meksykiem|Meksyku", "m"),
  NI: pol("Nikaragua", "Nikaragui|Nikaragui|Nikaraguę|Nikaraguą|Nikaragui", "f"),
  PA: pol("Panama", "Panamy|Panamie|Panamę|Panamą|Panamie", "f"),
  PY: pol("Paragwaj", "Paragwaju|Paragwajowi|Paragwaj|Paragwajem|Paragwaju", "m"),
  PE: pol("Peru", "", "n"),
  KN: pol("Saint Kitts i Nevis", "", "n", "na"),
  LC: pol("Saint Lucia", "", "f", "na"),
  VC: pol("Saint Vincent i Grenadyny", "Saint Vincent i Grenadyn|Saint Vincent i Grenadynom|Saint Vincent i Grenadyny|Saint Vincent i Grenadynami|Saint Vincent i Grenadynach", "p", "na"),
  SR: pol("Surinam", "Surinamu|Surinamowi|Surinam|Surinamem|Surinamie", "m"),
  TT: pol("Trynidad i Tobago", "Trynidadu i Tobago|Trynidadowi i Tobago|Trynidad i Tobago|Trynidadem i Tobago|Trynidadzie i Tobago", "m", "na"),
  US: pol("Stany Zjednoczone", "Stanów Zjednoczonych|Stanom Zjednoczonym|Stany Zjednoczone|Stanami Zjednoczonymi|Stanach Zjednoczonych", "p", "w", "ze"),
  UY: pol("Urugwaj", "Urugwaju|Urugwajowi|Urugwaj|Urugwajem|Urugwaju", "m"),
  VE: pol("Wenezuela", "Wenezueli|Wenezueli|Wenezuelę|Wenezuelą|Wenezueli", "f"),
  // Oceania: the island states take "na" (na Fidżi, na Tonga)
  AU: pol("Australia", "Australii|Australii|Australię|Australią|Australii", "f"),
  FJ: pol("Fidżi", "", "n", "na"),
  KI: pol("Kiribati", "", "n", "na"),
  MH: pol("Wyspy Marshalla", "Wysp Marshalla|Wyspom Marshalla|Wyspy Marshalla|Wyspami Marshalla|Wyspach Marshalla", "p", "na"),
  FM: pol("Mikronezja", "Mikronezji|Mikronezji|Mikronezję|Mikronezją|Mikronezji", "f"),
  NR: pol("Nauru", "", "n", "na"),
  NZ: pol("Nowa Zelandia", "Nowej Zelandii|Nowej Zelandii|Nową Zelandię|Nową Zelandią|Nowej Zelandii", "f"),
  PW: pol("Palau", "", "n", "na"),
  PG: pol("Papua-Nowa Gwinea", "Papui-Nowej Gwinei|Papui-Nowej Gwinei|Papuę-Nową Gwineę|Papuą-Nową Gwineą|Papui-Nowej Gwinei", "f"),
  WS: pol("Samoa", "", "n", "na"),
  SB: pol("Wyspy Salomona", "Wysp Salomona|Wyspom Salomona|Wyspy Salomona|Wyspami Salomona|Wyspach Salomona", "p", "na"),
  TO: pol("Tonga", "", "n", "na"),
  TV: pol("Tuvalu", "", "n", "na"),
  VU: pol("Vanuatu", "", "n", "na"),
}

/** Each country's other cases in Polish, keyed by the name shown: the Polish
 *  pack's `cases` (pl/places.ts), which "{country:gen}" reads (fill() in ./index.ts). */
export const PL_CASES: Record<string, Readonly<Record<PolishCase, string>>> =
  Object.fromEntries(Object.values(PL).map(e => [e.name, e.cases]))

/** Each language's names that take an article (or, in Polish, decline), by language. */
export const ARTICLE_NAMES: Record<string, Record<string, Entry>> = { de: DE, es: ES, pt: PT, fr: FR, it: IT, pl: PL }
const SLOT: Record<Case, number> = { nom: 0, acc: 1, dat: 2 }

/** The country's name as a sentence in the language in use needs it, in
 *  `kase` (German's case; Spanish, Portuguese, French and Italian have one
 *  form, and Polish gives the nominative: its translation picks the case,
 *  "{country:gen}").
 *  `start`: it begins the sentence, so its article is capitalised. */
export function nameIn(code: string, english: string, kase: Case, start = false): string {
  const shown = countryName(code, english)
  const entry = ARTICLE_NAMES[lang()]?.[code.toUpperCase()]
  if (!entry || entry.name !== shown) return shown
  const form = entry.forms[SLOT[kase]]
  return start ? form.charAt(0).toUpperCase() + form.slice(1) : form
}

/** The same for anything with a code and an English name (a FlagRecord). */
export const caseOf = (c: { code: string; name: string }, kase: Case, start = false) => nameIn(c.code, c.name, kase, start)

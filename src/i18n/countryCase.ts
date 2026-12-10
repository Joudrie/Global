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

/** Each language's names that take an article, by language. */
export const ARTICLE_NAMES: Record<string, Record<string, Entry>> = { de: DE, es: ES, pt: PT, fr: FR, it: IT }
const SLOT: Record<Case, number> = { nom: 0, acc: 1, dat: 2 }

/** The country's name as a sentence in the language in use needs it, in
 *  `kase` (German's case; Spanish, Portuguese, French and Italian have one form).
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

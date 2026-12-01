// Whose Arms?: a country's current coat of arms (or emblem, or seal) from the
// Codex's data (data/coatsOfArms.ts), and the player names the country.
//
//   Easy    four choices, all well-known countries
//   Medium  four choices, any country, the wrong ones from the same region
//   Hard    type it (did-you-mean and Enter as in the other typed games)
//
// Ten rounds, a point for each right answer, and a best score per difficulty.
// The arms data is passed in, so the Codex's big file loads only when the game
// opens (and the tests can deal from it directly).
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import type { CountryArms } from "../data/coatsOfArms"
import { shuffleWithRng } from "./prng"
import { lang, msg, t } from "../i18n"

export type ArmsTier = "easy" | "medium" | "hard"
export const ARMS_TIERS: ArmsTier[] = ["easy", "medium", "hard"]
export const ARMS_ROUNDS = 10
export const ARMS_CHOICES = 4

const BY_CODE = new Map(FLAGS.map(f => [f.code, f]))
export const countryOf = (code: string): FlagRecord => BY_CODE.get(code)!

/** Countries most players can name: Easy asks only these, and its wrong
 *  choices are these too. Picked by hand (2026-11) for size, news, travel and
 *  sport: from four in Oceania to twenty in Europe. */
export const WELL_KNOWN = new Set([
  // Europe
  "GB", "FR", "DE", "IT", "ES", "PT", "NL", "BE", "CH", "AT", "IE", "SE", "NO", "DK", "FI", "IS", "PL", "GR", "RU", "UA",
  // Americas
  "US", "CA", "MX", "BR", "AR", "CL", "CO", "PE", "CU", "JM",
  // Asia
  "CN", "JP", "KR", "KP", "IN", "PK", "TH", "VN", "ID", "PH", "SG",
  // Middle East
  "TR", "SA", "AE", "IL", "IR", "IQ",
  // Africa
  "EG", "MA", "ZA", "NG", "KE", "ET", "GH",
  // Oceania
  "AU", "NZ", "FJ", "PG",
])

/** Arms that spell out their own country's name where the game can read it
 *  (shown about 200px tall): never asked, since the answer is written on them.
 *  They can still be a wrong choice. Hand-checked (2026-11-28) by rendering
 *  every current image at game size and reading it. As with flags
 *  (data/flagText.ts), Latin and Cyrillic letters count, and so does a name
 *  in the country's own language ("NAOERO", "REPVBBLICA ITALIANA"); a name
 *  only in Arabic, Hebrew, Georgian, Korean, Burmese or Lao script doesn't,
 *  nor one too small to read at that size (Ecuador's, Venezuela's, São
 *  Tomé's). Each value is the text on the arms. */
export const NAME_ON_ARMS: Record<string, string> = {
  // Africa
  AO: "REPÚBLICA DE ANGOLA",
  BF: "BURKINA FASO",
  CG: "RÉPUBLIQUE DU CONGO",
  CI: "RÉPUBLIQUE DE CÔTE D'IVOIRE",
  CM: "RÉPUBLIQUE DU CAMEROUN · REPUBLIC OF CAMEROON",
  CV: "REPÚBLICA DE CABO VERDE",
  ER: "THE STATE OF ERITREA",
  KM: "UNION DES COMORES",
  LR: "REPUBLIC OF LIBERIA",
  MG: "REPOBLIKAN'I MADAGASIKARA",
  ML: "RÉPUBLIQUE DU MALI",
  MR: "RÉPUBLIQUE ISLAMIQUE DE MAURITANIE",
  MZ: "REPÚBLICA DE MOÇAMBIQUE",
  NE: "RÉPUBLIQUE DU NIGER",
  RW: "REPUBULIKA Y'U RWANDA",
  SS: "REPUBLIC OF SOUTH SUDAN",
  ZM: "ONE ZAMBIA ONE NATION",
  // Americas
  BO: "BOLIVIA",
  BR: "REPÚBLICA FEDERATIVA DO BRASIL",
  CR: "REPÚBLICA DE COSTA RICA",
  DO: "REPÚBLICA DOMINICANA",
  HN: "REPÚBLICA DE HONDURAS",
  NI: "REPÚBLICA DE NICARAGUA",
  PY: "REPÚBLICA DEL PARAGUAY",
  SV: "REPÚBLICA DE EL SALVADOR EN LA AMÉRICA CENTRAL",
  // Asia
  KG: "КЫРГЫЗ РЕСПУБЛИКАСЫ",
  KZ: "QAZAQSTAN",
  PH: "REPUBLIKA NG PILIPINAS",
  SG: "MAJULAH SINGAPURA",
  TL: "REPÚBLICA DEMOCRÁTICA DE TIMOR-LESTE",
  UZ: "O'ZBEKISTON",
  VN: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  // Europe
  BY: "РЭСПУБЛІКА БЕЛАРУСЬ",
  FR: "RÉPUBLIQUE FRANÇAISE",
  IT: "REPVBBLICA ITALIANA",
  MT: "REPUBBLIKA TA' MALTA",
  // Oceania
  AU: "AUSTRALIA",
  FM: "GOVERNMENT OF THE FEDERATED STATES OF MICRONESIA",
  MH: "REPUBLIC OF THE MARSHALL ISLANDS",
  NR: "NAOERO",
  NZ: "NEW ZEALAND",
  PW: "REPUBLIC OF PALAU",
  TO: "KOE 'OTUA MO TONGA KO HOKU TOFI'A",
  TV: "TUVALU MO TE ATUA",
  WS: "FA'AVAE I LE ATUA SAMOA",
}

/** The arms that can be asked about: in the game's country list, no name on them. */
export const askableArms = (arms: CountryArms[]): CountryArms[] =>
  arms.filter(a => BY_CODE.has(a.code) && !NAME_ON_ARMS[a.code])

/** The arms a difficulty asks about. */
export function armsPool(tier: ArmsTier, arms: CountryArms[]): CountryArms[] {
  const ok = askableArms(arms)
  return tier === "easy" ? ok.filter(a => WELL_KNOWN.has(a.code)) : ok
}

/** The countries the wrong choices come from: well-known ones on Easy, the
 *  answer's region on Medium (every country there, asked about or not). */
export function decoyPool(code: string, tier: ArmsTier): string[] {
  if (tier === "easy") return [...WELL_KNOWN].filter(c => c !== code)
  const region = countryOf(code).region
  return FLAGS.filter(f => f.region === region && f.code !== code).map(f => f.code)
}

/** The answer and three different wrong countries, shuffled. Hard has none. */
export function armsChoices(code: string, tier: ArmsTier, rng: () => number): string[] {
  if (tier === "hard") return []
  const wrong = shuffleWithRng(decoyPool(code, tier), rng).slice(0, ARMS_CHOICES - 1)
  return shuffleWithRng([code, ...wrong], rng)
}

export interface ArmsRound { arms: CountryArms; choices: string[] }

/** A game: ten different countries from the difficulty's pool, each with its choices. */
export function dealArmsRounds(tier: ArmsTier, arms: CountryArms[], rng: () => number, count = ARMS_ROUNDS): ArmsRound[] {
  return shuffleWithRng(armsPool(tier, arms), rng).slice(0, count)
    .map(a => ({ arms: a, choices: armsChoices(a.code, tier, rng) }))
}

/** A point for each right answer. */
export const armsScore = (answers: { correct: boolean }[]): number => answers.filter(a => a.correct).length

/** Best scores, one per difficulty, after a game: the higher one stays. */
export function nextArmsBest(best: Partial<Record<ArmsTier, number>>, tier: ArmsTier, score: number): Partial<Record<ArmsTier, number>> {
  const prev = best[tier]
  return prev !== undefined && prev >= score ? best : { ...best, [tier]: score }
}

/** What the image is, without saying whose: "a coat of arms", "an emblem". */
export const armsNoun = (kind: CountryArms["kind"]): string =>
  ({ arms: "a coat of arms", emblem: "an emblem", seal: "a seal", crest: "a crest" })[kind]

/** The arms' own name, saying so when no law adopted them:
 *  "Coat of arms of Albania", "Emblem of Turkey (unofficial)". */
export const armsTitle = (a: Pick<CountryArms, "name" | "unofficial">): string =>
  a.unofficial ? `${a.name} (unofficial)` : a.name

// What the arms are called, for a language other than English: the kind of
// thing ("Coat of arms", "Great Seal") without "of <country>", whose name is
// always shown beside it. Matched on the English name (data/coatsOfArms.ts).
const TITLE_KIND: [RegExp, string][] = [
  [/^Coat of arms of /, msg("Coat of arms")],
  // "Arms of Canada", "Greater coat of arms of Denmark", "Variant of the coat of arms of Iraq"
  [/^((Greater|Great|Lesser|Second|Imperial|Provisional|Early|Royal|Heraldic) )?(coat of )?arms of |^Variant of the coat of arms of /i, msg("Coat of arms")],
  [/^(National|State) emblem of /i, msg("State emblem")],
  [/^((First|Original) )?[Ee]mblem of |^Garuda Pancasila/, msg("Emblem")],
  [/^Great Seal of /, msg("Great Seal")],
  [/^(National|State|Public) seal of /i, msg("State seal")],
  [/^(Royal )?Seal of /, msg("Seal")],
  [/^Imperial crest of /, msg("Imperial Seal")],
  // A British colony's badge: "Badge of Malta (colony)", "Solomon Islands badge (colony)"
  [/^Badge of |\bbadge \(colony\)$/, msg("Badge")],
  [/^Blue Sky with a White Sun$/, msg("Blue Sky with a White Sun")],
]

/** The kind of thing the arms are ("Coat of arms", "Great Seal"), from their
 *  English name, marked for t(); null when the name isn't one of these. */
export const armsKind = (name: string): string | null => TITLE_KIND.find(([re]) => re.test(name))?.[1] ?? null

/** armsTitle() in the language in use. English is armsTitle() itself. */
export function armsTitleIn(a: Pick<CountryArms, "name" | "unofficial">): string {
  if (lang() === "en") return armsTitle(a)
  const kind = armsKind(a.name)
  const title = kind ? t(kind) : a.name
  return a.unofficial ? t("{title} (unofficial)", { title }) : title
}

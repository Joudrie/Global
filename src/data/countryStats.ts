import { FLAGS } from "./flags"

// Population (millions) and total area (thousand km², land plus inland water)
// for Stat Clash, Two Truths, Flag Grid and the Connections checker.
//
// Population: World Bank, World Development Indicators, "Population, total"
// (SP.POP.TOTL) for 2025, which follows the UN World Population Prospects 2024
// (data updated 11 Nov 2026). Taiwan, which the World Bank leaves out: Ministry
// of the Interior, end of 2025 (23.30 M). Vatican City: 2024 estimate (882).
// Rounded to whole millions from 11 M up, one decimal from 1 to 11 M, and two
// significant figures below 1 M.
//
// Area: Wikipedia's "List of countries and dependencies by area" (checked Nov
// 2026), using the CIA World Factbook's headline figure where they differ:
// the United States includes coastal and territorial water (9,833,517 km²),
// Norway leaves out Svalbard and Jan Mayen, France includes its five overseas
// regions, Yemen is 527,968 km². Ecuador uses the World Bank and UN figure
// (256,370 km²; the Factbook's 283,561 is far above other sources). Serbia
// leaves out Kosovo and Comoros leaves out Mayotte, since both are counted
// separately here. Vatican City is 0.44 km² (44 hectares), the figure the
// rest of the app uses (some atlases give 0.49).
//
// The games only ask about two countries when one value is at least 1.25 times
// the other, so the rounding never decides an answer (scripts/data.test.mjs
// checks Stat Clash and Two Truths keep that gap). Checked Nov 2026: no pair
// they can ask about comes out the other way round in the exact figures.
export interface Stat { pop: number; area: number }

const RAW: Record<string, Stat> = {
  CN: { pop: 1407, area: 9597 }, IN: { pop: 1464, area: 3287 }, US: { pop: 342, area: 9834 },
  ID: { pop: 286, area: 1905 }, PK: { pop: 255, area: 881 }, BR: { pop: 213, area: 8516 },
  NG: { pop: 238, area: 924 }, BD: { pop: 176, area: 148 }, RU: { pop: 144, area: 17098 },
  MX: { pop: 132, area: 1964 }, JP: { pop: 123, area: 378 }, ET: { pop: 135, area: 1104 },
  PH: { pop: 117, area: 300 }, EG: { pop: 118, area: 1001 }, VN: { pop: 102, area: 331 },
  CD: { pop: 113, area: 2345 }, TR: { pop: 86, area: 783 }, IR: { pop: 92, area: 1648 },
  DE: { pop: 83, area: 357 }, TH: { pop: 72, area: 513 }, GB: { pop: 69, area: 244 },
  FR: { pop: 69, area: 644 }, IT: { pop: 59, area: 301 }, ZA: { pop: 65, area: 1221 },
  TZ: { pop: 71, area: 945 }, MM: { pop: 55, area: 677 }, KE: { pop: 58, area: 580 },
  KR: { pop: 52, area: 100 }, CO: { pop: 53, area: 1142 }, ES: { pop: 49, area: 506 },
  UG: { pop: 51, area: 241 }, AR: { pop: 46, area: 2780 }, DZ: { pop: 47, area: 2382 },
  SD: { pop: 52, area: 1886 }, UA: { pop: 39, area: 604 }, IQ: { pop: 47, area: 435 },
  AF: { pop: 44, area: 653 }, PL: { pop: 36, area: 313 }, CA: { pop: 42, area: 9985 },
  MA: { pop: 38, area: 447 }, SA: { pop: 37, area: 2150 }, UZ: { pop: 37, area: 449 },
  PE: { pop: 35, area: 1285 }, AO: { pop: 39, area: 1247 }, MY: { pop: 36, area: 330 },
  GH: { pop: 35, area: 239 }, MZ: { pop: 36, area: 799 }, YE: { pop: 42, area: 528 },
  NP: { pop: 30, area: 147 }, VE: { pop: 29, area: 916 }, MG: { pop: 33, area: 587 },
  CM: { pop: 30, area: 475 }, CI: { pop: 33, area: 322 }, AU: { pop: 28, area: 7692 },
  KP: { pop: 27, area: 121 }, NE: { pop: 28, area: 1267 }, TW: { pop: 23, area: 36 },
  LK: { pop: 22, area: 66 }, BF: { pop: 24, area: 274 }, ML: { pop: 25, area: 1240 },
  SY: { pop: 26, area: 185 }, CL: { pop: 20, area: 756 }, KZ: { pop: 21, area: 2725 },
  MW: { pop: 22, area: 118 }, RO: { pop: 19, area: 238 }, ZM: { pop: 22, area: 753 },
  EC: { pop: 18, area: 256 }, SO: { pop: 20, area: 638 }, GT: { pop: 19, area: 109 },
  SN: { pop: 19, area: 197 }, NL: { pop: 18, area: 42 }, TD: { pop: 21, area: 1284 },
  KH: { pop: 18, area: 181 }, ZW: { pop: 17, area: 391 }, GN: { pop: 15, area: 246 },
  RW: { pop: 15, area: 26 }, BJ: { pop: 15, area: 115 }, BI: { pop: 14, area: 28 },
  TN: { pop: 12, area: 164 }, BO: { pop: 13, area: 1099 }, BE: { pop: 12, area: 31 },
  HT: { pop: 12, area: 28 }, JO: { pop: 12, area: 89 }, CU: { pop: 10.9, area: 110 },
  SS: { pop: 12, area: 644 }, DO: { pop: 12, area: 49 }, CZ: { pop: 10.9, area: 79 },
  GR: { pop: 10.4, area: 132 }, PT: { pop: 10.8, area: 92 }, SE: { pop: 10.6, area: 450 },
  AZ: { pop: 10.2, area: 87 }, HU: { pop: 9.5, area: 93 }, AE: { pop: 12, area: 84 },
  HN: { pop: 11, area: 112 }, TJ: { pop: 10.8, area: 143 }, BY: { pop: 9.1, area: 208 },
  AT: { pop: 9.2, area: 84 }, PG: { pop: 10.8, area: 463 }, RS: { pop: 6.5, area: 77 },
  IL: { pop: 10.1, area: 22 }, TG: { pop: 8.6, area: 57 }, SL: { pop: 8.8, area: 72 },
  LA: { pop: 7.9, area: 237 }, PY: { pop: 7, area: 407 }, LY: { pop: 7.5, area: 1760 },
  NI: { pop: 7, area: 130 }, KG: { pop: 7.3, area: 200 }, BG: { pop: 6.4, area: 111 },
  SV: { pop: 6.4, area: 21 }, CG: { pop: 6.5, area: 342 }, TM: { pop: 7.6, area: 488 },
  DK: { pop: 6, area: 43 }, SG: { pop: 6.1, area: 0.73 }, FI: { pop: 5.6, area: 338 },
  CF: { pop: 5.5, area: 623 }, NO: { pop: 5.6, area: 324 }, SK: { pop: 5.4, area: 49 },
  LB: { pop: 5.8, area: 10 }, IE: { pop: 5.5, area: 70 }, NZ: { pop: 5.3, area: 268 },
  CR: { pop: 5.2, area: 51 }, LR: { pop: 5.7, area: 111 }, PS: { pop: 5.4, area: 6 },
  OM: { pop: 5.5, area: 310 }, MR: { pop: 5.3, area: 1031 }, PA: { pop: 4.6, area: 75 },
  KW: { pop: 4.9, area: 18 }, HR: { pop: 3.9, area: 57 }, GE: { pop: 3.9, area: 70 },
  ER: { pop: 3.6, area: 118 }, UY: { pop: 3.4, area: 176 }, MN: { pop: 3.6, area: 1564 },
  BA: { pop: 3.1, area: 51 }, AM: { pop: 3.1, area: 30 }, LT: { pop: 2.9, area: 65 },
  AL: { pop: 2.3, area: 29 }, JM: { pop: 2.8, area: 11 }, QA: { pop: 3, area: 12 },
  MD: { pop: 2.4, area: 34 }, NA: { pop: 3.1, area: 825 }, GM: { pop: 2.8, area: 11 },
  BW: { pop: 2.6, area: 582 }, GA: { pop: 2.6, area: 268 }, LS: { pop: 2.4, area: 30 },
  SI: { pop: 2.1, area: 20 }, MK: { pop: 1.8, area: 26 }, LV: { pop: 1.8, area: 65 },
  GW: { pop: 2.2, area: 36 }, GQ: { pop: 1.9, area: 28 }, TT: { pop: 1.4, area: 5 },
  EE: { pop: 1.4, area: 45 }, TL: { pop: 1.4, area: 15 }, MU: { pop: 1.2, area: 2 },
  CY: { pop: 1.4, area: 9 }, SZ: { pop: 1.3, area: 17 }, DJ: { pop: 1.2, area: 23 },
  FJ: { pop: 0.93, area: 18 }, KM: { pop: 0.88, area: 1.9 }, GY: { pop: 0.84, area: 215 },
  BT: { pop: 0.8, area: 38 }, SB: { pop: 0.84, area: 29 }, ME: { pop: 0.62, area: 14 },
  LU: { pop: 0.69, area: 2.6 }, SR: { pop: 0.64, area: 164 }, CV: { pop: 0.53, area: 4 },
  MT: { pop: 0.58, area: 0.32 }, BN: { pop: 0.47, area: 6 }, BZ: { pop: 0.42, area: 23 },
  BS: { pop: 0.4, area: 14 }, IS: { pop: 0.39, area: 103 }, VU: { pop: 0.34, area: 12 },
  BB: { pop: 0.28, area: 0.43 }, ST: { pop: 0.24, area: 1 }, WS: { pop: 0.22, area: 2.8 },
  LC: { pop: 0.18, area: 0.62 }, KI: { pop: 0.14, area: 0.81 }, GD: { pop: 0.12, area: 0.34 },
  TO: { pop: 0.1, area: 0.75 }, FM: { pop: 0.11, area: 0.7 }, SC: { pop: 0.12, area: 0.46 },
  AG: { pop: 0.094, area: 0.44 }, AD: { pop: 0.083, area: 0.47 }, DM: { pop: 0.066, area: 0.75 },
  KN: { pop: 0.047, area: 0.26 }, MH: { pop: 0.036, area: 0.18 }, LI: { pop: 0.041, area: 0.16 },
  MC: { pop: 0.038, area: 0.002 }, SM: { pop: 0.034, area: 0.061 }, PW: { pop: 0.018, area: 0.46 },
  NR: { pop: 0.012, area: 0.021 }, TV: { pop: 0.0095, area: 0.026 },
  CH: { pop: 9.1, area: 41.3 }, XK: { pop: 1.6, area: 10.9 }, BH: { pop: 1.6, area: 0.78 },
  MV: { pop: 0.53, area: 0.3 }, VC: { pop: 0.1, area: 0.389 }, VA: { pop: 0.00088, area: 0.00044 },
}

const CODES = new Set(FLAGS.map(f => f.code))
export const STATS: Record<string, Stat> = Object.fromEntries(
  Object.entries(RAW).filter(([code]) => CODES.has(code))
)
export const STAT_CODES = Object.keys(STATS)

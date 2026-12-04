// Flag Map: the countries and territories of the Americas, and where each
// one's shapes and flag come from. Shared by flags.mjs and geo.mjs.
//
// Every unit is one area on the first screen, keyed by its ISO 3166-1 code in
// lower case ("mx", "gf"). Its outline is Natural Earth's admin 0 map unit(s)
// (`gu`, Natural Earth's GU_A3), except the United States (the Census
// Bureau's states), Canada (Statistics Canada's provinces) and Brazil (IBGE's
// states). Its flag is the app's own national flag (`flag`: the Commons file,
// which flags.mjs resolves to the app's self-hosted copy and records the
// licence of), or none (`flag: null`): such a unit is plain land, and its
// flagged divisions show through it (the layer rule).
//
// When the world comes, this list grows; nothing else here is specific to
// the Americas.

/** @typedef {{ id: string, name: string, gu: string[], flag: string | null, adm1?: (r: Record<string, string>) => boolean, note?: string }} Unit */

/** @type {Unit[]} */
export const UNITS = [
  // North America
  { id: 'us', name: 'United States', gu: ['USA'], flag: 'Flag of the United States.svg' },
  { id: 'ca', name: 'Canada', gu: ['CAN'], flag: 'Flag of Canada.svg' },
  { id: 'mx', name: 'Mexico', gu: ['MEX'], flag: 'Flag of Mexico.svg' },
  { id: 'gl', name: 'Greenland', gu: ['GRL'], flag: 'Flag of Greenland.svg' },
  { id: 'bm', name: 'Bermuda', gu: ['BMU'], flag: 'Flag of Bermuda.svg' },
  { id: 'pm', name: 'Saint Pierre and Miquelon', gu: ['SPM'], flag: 'Flag of Saint-Pierre and Miquelon.svg' },
  // Central America
  { id: 'bz', name: 'Belize', gu: ['BLZ'], flag: 'Flag of Belize.svg' },
  { id: 'gt', name: 'Guatemala', gu: ['GTM'], flag: 'Flag of Guatemala.svg' },
  { id: 'hn', name: 'Honduras', gu: ['HND'], flag: 'Flag of Honduras.svg' },
  { id: 'sv', name: 'El Salvador', gu: ['SLV'], flag: 'Flag of El Salvador.svg' },
  { id: 'ni', name: 'Nicaragua', gu: ['NIC'], flag: 'Flag of Nicaragua.svg' },
  { id: 'cr', name: 'Costa Rica', gu: ['CRI'], flag: 'Flag of Costa Rica.svg' },
  { id: 'pa', name: 'Panama', gu: ['PAN'], flag: 'Flag of Panama.svg' },
  // The Caribbean
  // Guantánamo Bay is Cuba's, leased to the United States: part of Cuba, a division of its own.
  { id: 'cu', name: 'Cuba', gu: ['CUB', 'USG'], flag: 'Flag of Cuba.svg' },
  { id: 'ht', name: 'Haiti', gu: ['HTI'], flag: 'Flag of Haiti.svg' },
  { id: 'do', name: 'Dominican Republic', gu: ['DOM'], flag: 'Flag of the Dominican Republic.svg' },
  { id: 'jm', name: 'Jamaica', gu: ['JAM'], flag: 'Flag of Jamaica.svg' },
  { id: 'bs', name: 'Bahamas', gu: ['BHS'], flag: 'Flag of the Bahamas.svg' },
  { id: 'tc', name: 'Turks and Caicos Islands', gu: ['TCA'], flag: 'Flag of the Turks and Caicos Islands.svg' },
  { id: 'ky', name: 'Cayman Islands', gu: ['CYM'], flag: 'Flag of the Cayman Islands.svg' },
  { id: 'pr', name: 'Puerto Rico', gu: ['PRI'], flag: 'Flag of Puerto Rico.svg' },
  { id: 'vi', name: 'U.S. Virgin Islands', gu: ['VIR'], flag: 'Flag of the United States Virgin Islands.svg' },
  { id: 'vg', name: 'British Virgin Islands', gu: ['VGB'], flag: 'Flag of the British Virgin Islands.svg' },
  { id: 'ai', name: 'Anguilla', gu: ['AIA'], flag: 'Flag of Anguilla.svg' },
  { id: 'mf', name: 'Saint Martin', gu: ['MAF'], flag: 'Local flag of the Collectivity of Saint Martin.svg' },
  { id: 'sx', name: 'Sint Maarten', gu: ['SXM'], flag: 'Flag of Sint Maarten.svg' },
  // Saint Barthélemy, Guadeloupe and French Guiana are part of France and fly
  // only the French tricolour (their local designs are unofficial): France's flag.
  { id: 'bl', name: 'Saint Barthélemy', gu: ['BLM'], flag: 'Flag of France.svg', note: 'France' },
  { id: 'kn', name: 'Saint Kitts and Nevis', gu: ['KNA'], flag: 'Flag of Saint Kitts and Nevis.svg' },
  { id: 'ag', name: 'Antigua and Barbuda', gu: ['ACA', 'ACB'], flag: 'Flag of Antigua and Barbuda.svg' },
  { id: 'ms', name: 'Montserrat', gu: ['MSR'], flag: 'Flag of Montserrat.svg' },
  { id: 'gp', name: 'Guadeloupe', gu: ['GLP'], flag: 'Flag of France.svg', note: 'France' },
  { id: 'dm', name: 'Dominica', gu: ['DMA'], flag: 'Flag of Dominica.svg' },
  // Martinique adopted its own flag in 2023 (src/data/territories.ts).
  { id: 'mq', name: 'Martinique', gu: ['MTQ'], flag: 'Flag-of-Martinique.svg' },
  { id: 'lc', name: 'Saint Lucia', gu: ['LCA'], flag: 'Flag of Saint Lucia.svg' },
  { id: 'vc', name: 'Saint Vincent and the Grenadines', gu: ['VCT'], flag: 'Flag of Saint Vincent and the Grenadines.svg' },
  { id: 'bb', name: 'Barbados', gu: ['BRB'], flag: 'Flag of Barbados.svg' },
  { id: 'gd', name: 'Grenada', gu: ['GRD'], flag: 'Flag of Grenada.svg' },
  { id: 'tt', name: 'Trinidad and Tobago', gu: ['TTO'], flag: 'Flag of Trinidad and Tobago.svg' },
  { id: 'aw', name: 'Aruba', gu: ['ABW'], flag: 'Flag of Aruba.svg' },
  { id: 'cw', name: 'Curaçao', gu: ['CUW'], flag: 'Flag of Curaçao.svg' },
  // The Caribbean Netherlands has no flag of its own (the Dutch tricolour is
  // the official one); Bonaire, Saba and Sint Eustatius each have theirs, and show through.
  { id: 'bq', name: 'Caribbean Netherlands', gu: ['NLY'], flag: null, adm1: r => /^NL-BQ/.test(r.iso_3166_2) },
  // South America
  { id: 'co', name: 'Colombia', gu: ['COL'], flag: 'Flag of Colombia.svg' },
  { id: 've', name: 'Venezuela', gu: ['VEN'], flag: 'Flag of Venezuela.svg' },
  { id: 'gy', name: 'Guyana', gu: ['GUY'], flag: 'Flag of Guyana.svg' },
  { id: 'sr', name: 'Suriname', gu: ['SUR'], flag: 'Flag of Suriname.svg' },
  { id: 'gf', name: 'French Guiana', gu: ['GUF'], flag: 'Flag of France.svg', note: 'France' },
  { id: 'br', name: 'Brazil', gu: ['BRA'], flag: 'Flag of Brazil.svg' },
  { id: 'ec', name: 'Ecuador', gu: ['ECU'], flag: 'Flag of Ecuador.svg' },
  { id: 'pe', name: 'Peru', gu: ['PER'], flag: 'Flag of Peru.svg' },
  { id: 'bo', name: 'Bolivia', gu: ['BOL'], flag: 'Flag of Bolivia.svg' },
  { id: 'py', name: 'Paraguay', gu: ['PRY'], flag: 'Flag of Paraguay.svg' },
  { id: 'uy', name: 'Uruguay', gu: ['URY'], flag: 'Flag of Uruguay.svg' },
  { id: 'ar', name: 'Argentina', gu: ['ARG'], flag: 'Flag of Argentina.svg' },
  { id: 'cl', name: 'Chile', gu: ['CHL'], flag: 'Flag of Chile.svg' },
  { id: 'fk', name: 'Falkland Islands', gu: ['FLK'], flag: 'Flag of the Falkland Islands.svg' },
  { id: 'gs', name: 'South Georgia and the South Sandwich Islands', gu: ['SGS'], flag: 'Flag of South Georgia and the South Sandwich Islands.svg' },
  // Claimed by both Argentina and Chile, in neither's divisions: plain land, no flag.
  { id: 'xi', name: 'Southern Patagonian Ice Field', gu: ['SPI'], flag: null },
]
// Left out: uninhabited specks too small to see on this map, most of them
// disputed (Navassa Island, Clipperton Island, Bajo Nuevo and Serranilla Banks),
// and the Brazilian Island in the Quaraí river (IBGE's map has it in Brazil).

/** Units whose outlines come from a national statistics office, not Natural Earth. */
export const NATIONAL = { us: 'Census Bureau', ca: 'Statistics Canada', br: 'IBGE' }

/** Natural Earth admin 1 rows (states, provinces, departments) of a unit: by
 *  its map unit, else (rows Natural Earth gives no map unit) by its country. */
export function admin1Of(unit, row) {
  if (unit.adm1) return unit.adm1(row)
  return unit.gu.includes(row.gu_a3) || (!row.gu_a3 && unit.gu.includes(row.adm0_a3))
}

/** An admin 1 row's id: its ISO 3166-2 code ("MX-JAL") when it has a clean,
 *  unique one, else Natural Earth's own code ("GRL-2742"; "USG" for one
 *  Natural Earth codes "USG+00?"). `isoCount` counts the ISO codes. */
export function admin1Id(row, isoCount) {
  const iso = String(row.iso_3166_2 ?? '').trim()
  if (/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(iso) && isoCount.get(iso) === 1) return iso
  const code = String(row.adm1_code).trim()
  return /^[A-Z]{3}-\d+$/.test(code) ? code : code.replace(/[^A-Z].*$/, '')
}

/** All admin 1 rows of the Americas' units (the US's and Canada's come from
 *  their own offices; Brazil's from IBGE, matched to these by their codes),
 *  with each row's `id` and `unit`. */
export function americasAdmin1(rows) {
  const isoCount = new Map()
  for (const r of rows) isoCount.set(String(r.iso_3166_2 ?? '').trim(), (isoCount.get(String(r.iso_3166_2 ?? '').trim()) ?? 0) + 1)
  const out = []
  for (const unit of UNITS) {
    if (unit.id === 'us' || unit.id === 'ca') continue
    for (const r of rows) if (admin1Of(unit, r)) out.push({ ...r, id: admin1Id(r, isoCount), unit: unit.id })
  }
  return out
}

/** Natural Earth's names that are out of date, by division id: the official name now. */
export const RENAMED = {
  'MX-DIF': 'Ciudad de México', // the Distrito Federal became Mexico City in 2016
  'VE-X': 'La Guaira',          // Vargas state was renamed in 2019
}
/** Division ids whose code in the app's own lists (src/data/challenges.ts) differs. */
export const APP_CODE = { 'MX-DIF': 'mx-cmx' }

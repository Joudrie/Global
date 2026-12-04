// Flag Map: the world so far, continent by continent: the Americas
// (americas.mjs) and Europe (europe.mjs). Shared by flags.mjs and geo.mjs.
//
// UNITS is every area on the first screen, in order; the rest of this file
// finds each unit's Natural Earth first-level divisions (admin 1 rows) and
// gives each its id, its unit and, where a unit dissolves its rows into
// regions (europe.mjs → `regions`), its region.
import { AMERICAS, AMERICAS_RENAMED, AMERICAS_APP_CODE } from './americas.mjs'
import { EUROPE, EUROPE_ADM1_ID, EUROPE_RENAMED, EUROPE_APP_CODE } from './europe.mjs'

/** @typedef {import('./europe.mjs').EuropeUnit} Unit */

/** @type {Unit[]} */
export const UNITS = [...AMERICAS, ...EUROPE]

/** Units whose outlines come from a national office, not Natural Earth. */
export const NATIONAL = { us: 'Census Bureau', ca: 'Statistics Canada', br: 'IBGE', nl: 'CBS', ch: 'swisstopo' }

/** Natural Earth admin 1 rows (states, provinces, departments) of a unit: by
 *  its map unit, else (rows Natural Earth gives no map unit) by its country. */
export function admin1Of(unit, row) {
  if (unit.adm1) return unit.adm1(row)
  return unit.gu.includes(row.gu_a3) || (!row.gu_a3 && unit.gu.includes(row.adm0_a3))
}

/** An admin 1 row's id: its ISO 3166-2 code ("MX-JAL") when it has a clean,
 *  unique one, else Natural Earth's own code ("GRL-2742"; "USG" for one
 *  Natural Earth codes "USG+00?"); a row whose code is wrong has its id in
 *  EUROPE_ADM1_ID. `isoCount` counts the ISO codes. */
export function admin1Id(row, isoCount) {
  const code = String(row.adm1_code).trim()
  if (EUROPE_ADM1_ID[code]) return EUROPE_ADM1_ID[code]
  const iso = String(row.iso_3166_2 ?? '').trim()
  if (/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(iso) && isoCount.get(iso) === 1) return iso
  return /^[A-Z]{3}-\d+$/.test(code) ? code : code.replace(/[^A-Z].*$/, '')
}

/** All admin 1 rows of the units (the US's and Canada's come from their own
 *  offices; Brazil's, the Netherlands' and Switzerland's shapes from theirs,
 *  matched to these by their codes for the flags), with each row's `id`,
 *  `unit`, `region` (the region it dissolves into, or null) and `merge`
 *  (joins its neighbour). */
export function worldAdmin1(rows) {
  const isoCount = new Map()
  for (const r of rows) isoCount.set(String(r.iso_3166_2 ?? '').trim(), (isoCount.get(String(r.iso_3166_2 ?? '').trim()) ?? 0) + 1)
  const out = []
  for (const unit of UNITS) {
    if (unit.id === 'us' || unit.id === 'ca') continue
    for (const r of rows) {
      if (!admin1Of(unit, r)) continue
      out.push({ ...r, id: admin1Id(r, isoCount), unit: unit.id, region: unit.regions?.of(r) ?? null, merge: !!unit.merge?.(r) })
    }
  }
  return out
}

/** Natural Earth's names that are wrong or out of date, by division id: the official name now. */
export const RENAMED = { ...AMERICAS_RENAMED, ...EUROPE_RENAMED }
/** Division ids whose code in the app's own lists (src/data/challenges.ts) differs. */
export const APP_CODE = { ...AMERICAS_APP_CODE, ...EUROPE_APP_CODE }
/** Divisions whose Natural Earth Wikidata item is another place's: the right item. */
export const WIKIDATA_ITEM = {
  'RU-ALT': 'Q5942', // Altai Krai (Natural Earth gives it the Altai Republic's, Q5971)
}

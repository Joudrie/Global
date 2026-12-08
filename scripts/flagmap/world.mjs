// Flag Map: the whole world, continent by continent: the Americas
// (americas.mjs), Europe (europe.mjs), Africa (africa.mjs), Asia (asia.mjs)
// and Oceania and Antarctica (oceania.mjs). Shared by flags.mjs and geo.mjs.
//
// UNITS is every area on the first screen, in order; the rest of this file
// finds each unit's first-level divisions (Natural Earth's admin 1 rows, or
// for a unit with `cod`, OCHA's: africa.mjs, asia.mjs, oceania.mjs) and gives each its id, its unit
// and, where a unit dissolves its rows into regions (europe.mjs → `regions`),
// its region.
import { AMERICAS, AMERICAS_ADM1_ID, AMERICAS_RENAMED, AMERICAS_APP_CODE } from './americas.mjs'
import { EUROPE, EUROPE_ADM1_ID, EUROPE_RENAMED, EUROPE_APP_CODE } from './europe.mjs'
import { AFRICA, AFRICA_ADM1_ID, AFRICA_RENAMED, AFRICA_APP_CODE, AFRICA_WIKIDATA_ITEM } from './africa.mjs'
import { ASIA, ASIA_ADM1_ID, ASIA_RENAMED, ASIA_APP_CODE, ASIA_WIKIDATA_ITEM } from './asia.mjs'
import { OCEANIA, OCEANIA_ADM1_ID, OCEANIA_RENAMED, OCEANIA_APP_CODE } from './oceania.mjs'

/** @typedef {import('./africa.mjs').AfricaUnit} Unit */

/** @type {Unit[]} */
export const UNITS = [...AMERICAS, ...EUROPE, ...AFRICA, ...ASIA, ...OCEANIA]

/** Natural Earth admin 1 rows whose ISO code is wrong or shared, by their own code: the division's id. */
const ADM1_ID = { ...AMERICAS_ADM1_ID, ...EUROPE_ADM1_ID, ...AFRICA_ADM1_ID, ...ASIA_ADM1_ID, ...OCEANIA_ADM1_ID }

/** Units whose outlines come from a national office, not Natural Earth. */
export const NATIONAL = { us: 'Census Bureau', ca: 'Statistics Canada', br: 'IBGE', nl: 'CBS', ch: 'swisstopo', jp: 'MLIT' }

/** Natural Earth admin 1 rows (states, provinces, departments) of a unit: by
 *  its map unit, else (rows Natural Earth gives no map unit) by its country.
 *  None for a unit whose divisions are OCHA's (`cod`). */
export function admin1Of(unit, row) {
  if (unit.cod) return false
  if (unit.adm1) return unit.adm1(row)
  return unit.gu.includes(row.gu_a3) || (!row.gu_a3 && unit.gu.includes(row.adm0_a3))
}

/** An admin 1 row's id: its ISO 3166-2 code ("MX-JAL") when it has a clean,
 *  unique one, else Natural Earth's own code ("GRL-2742"; "USG" for one
 *  Natural Earth codes "USG+00?"); a row whose code is wrong has its id in
 *  EUROPE_ADM1_ID. `isoCount` counts the ISO codes. */
export function admin1Id(row, isoCount) {
  const code = String(row.adm1_code).trim()
  if (ADM1_ID[code]) return ADM1_ID[code]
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
    out.push(...codRows(unit))
  }
  return out
}

/** A unit's divisions from OCHA's file (`cod`), one row per id, without
 *  geometry (conform.py reads it from the file): `id`, `name`, `region`, and
 *  `pcodes`, the file's divisions it is made of (a p-code ending in "*": every
 *  one that starts with the rest). An ISO 3166-2 id is also its `iso_3166_2`,
 *  by which its flag is found. */
export function codRows(unit) {
  if (!unit.cod) return []
  const byId = new Map()
  for (const [pcode, [id, name, region = null]] of Object.entries(unit.cod.divisions)) {
    if (!byId.has(id)) byId.set(id, { id, name, unit: unit.id, region, merge: false, wikidataid: '', iso_3166_2: /^[A-Z]{2}-/.test(id) ? id : '', pcodes: [] })
    byId.get(id).pcodes.push(pcode)
  }
  return [...byId.values()]
}

/** Natural Earth's names that are wrong or out of date, by division id: the official name now. */
export const RENAMED = { ...AMERICAS_RENAMED, ...EUROPE_RENAMED, ...AFRICA_RENAMED, ...ASIA_RENAMED, ...OCEANIA_RENAMED }
/** Division ids whose code in the app's own lists (src/data/challenges.ts) differs. */
export const APP_CODE = { ...AMERICAS_APP_CODE, ...EUROPE_APP_CODE, ...AFRICA_APP_CODE, ...ASIA_APP_CODE, ...OCEANIA_APP_CODE }
/** Divisions whose Natural Earth Wikidata item is another place's: the right item. */
export const WIKIDATA_ITEM = {
  'RU-ALT': 'Q5942', // Altai Krai (Natural Earth gives it the Altai Republic's, Q5971)
  ...AFRICA_WIKIDATA_ITEM,
  ...ASIA_WIKIDATA_ITEM,
}

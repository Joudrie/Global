// Flag Map: the shapes the worker hands the screen (src/flagmap/worker.ts) and
// the properties scripts/flagmap/geo.mjs writes on every area.
import type { GlobeLod, GlobeRect } from "./globe"

export type Box = [number, number, number, number] // minX, minY, maxX, maxY in map units

/** The properties of an area in a level's file, flagmap/geo/*.json (where it's served: dataUrl.ts). */
export interface AreaProps {
  id: string               // a country's ISO code ("mx"), a division's or region's ISO 3166-2 code ("MX-JAL", "IT-25"), Natural Earth's ("GRL-2742") or OCHA's p-code ("ET07"), a Census GEOID ("25", "25017", a town "2501711000", a city "4805000"; "48453r": the rest of a county outside its towns and cities), "ca" + Statistics Canada's code ("ca35", "ca3520005"), "br" + IBGE's ("br3550308"), "nl" + CBS's ("nl0363"), "ch" + the BFS number ("ch261") "jp" + Japan's local government code ("jp13101"), "de" + a German district's Kreisschlüssel ("de09162") or a municipality's Amtlicher Gemeindeschlüssel ("de09184119"), "mx" + a Mexican municipality's INEGI key ("mx14039"), or "es" + a Spanish municipality's INE code ("es08019")
  n: string                // name: English for the countries, the official name for the rest (Census, Statistics Canada, IBGE, CBS, swisstopo, BKG, INEGI, IGN, OCHA, Natural Earth; English where that isn't in Latin script: Wikidata's for Japan's municipalities)
  en?: string              // a division's English name in the app's own lists (src/data/challenges.ts): the key of its translations
  k?: string               // the deeper level's file, under geo/ without ".json" ("a1/us", "c/25", "ca/s/3520", "br/m/35", "a2/IT-25", "a2/MA-01", "nl/m/NH", "ch/m/ZH", "jp/m/13", "de/k/BY", "de/g/09184", "mx/m/JAL", "es/m/08")
  lp?: [number, number]    // label point
  f?: string               // flag image, relative to its level's site ("flagmap/f/….svg"; dataUrl.ts → flagUrl)
  fa?: number              // the flag's width / height
  fg?: number[]            // each polygon's landmass (absent: all in the first); the worker glues a flag to each (fit.ts)
  // (Files built before December 2026 also carry `fr`, the flags' old rectangles: unused.)
  fc?: string[]            // credit: Commons page (after "https://commons.wikimedia.org/wiki/": "File:Flag_of_Ohio.svg"), licence, author
  p?: string               // a patch's: the id of the area it shows through
  r?: 1                    // the rest of a US county outside its towns and cities: unincorporated land, never flagged or labelled (scripts/flagmap/us_towns.py)
}

export interface AreaData {
  id: string
  name: string
  en?: string
  /** The level below (its key: "c/25"), or null when this is the last level. */
  kids: string | null
  box: Box
  label: [number, number] | null
  flag: {
    url: string; aspect: number; rects: [number, number, number, number][]; credit: string[] | null
    /** On a globe: per landmass, its own plane and the flag's rectangle there (globe.ts → globeFlagRects). */
    globe?: GlobeRect[]
  } | null
  /** Hit-testing: per polygon, its rings as [first vertex, vertex count] in ringPos. */
  polys: [number, number][][]
  /** A patch's: the id of the level's area it shows through. */
  parent?: string
}

/** One level of detail: the same areas, simplified for drawing at a zoom. */
export interface Lod {
  /** Drawn when a map unit of error is at most this many device pixels… */
  tol: number               // …i.e. this is the simplification's tolerance, in map units
  fillPos: Float32Array     // x, y
  fillIdx: Uint32Array
  /** Per area, then per patch: fill triangles per landmass, [landmass, first index, index count]. */
  draws: [number, number, number][][]
  linePos: Float32Array     // x, y, normal x, y, tangent x, y, side (a border segment's corner)
  lineIdx: Uint32Array
  /** Borders in tiles, so only the visible ones are drawn: [first index, count, minX, minY, maxX, maxY]. */
  lineTiles: [number, number, number, number, number, number][]
}

export interface LayerData {
  key: string
  origin: [number, number]  // every position is relative to this (float32 precision)
  box: Box
  areas: AreaData[]
  /** Flagged descendants that show through areas without a flag: drawn over
   *  their area in their own shape and flag, with no borders (the layering
   *  rule, scripts/flagmap/match.mjs → flagPatches). Not hit-tested: a tap on
   *  one is a tap on its area. */
  patches: AreaData[]
  lods: Lod[]               // finest first
  ringPos: Float32Array     // x, y of every ring, at full detail, for hit-testing
  /** On a globe (globe.ts): the level's mesh per level of detail, as `lods`… */
  globe?: GlobeLod[]
  /** …each area's, then patch's, cap of the sphere: x, y, z, half-angle… */
  caps?: Float64Array
  /** …and where the globe looks to show the level whole (globe.ts → layerFrame): lon, lat, half width, half height (radii). */
  frame?: [number, number, number, number]
}

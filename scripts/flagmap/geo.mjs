// Flag Map: the map's geometry.
//
//   node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/geo.mjs
//
// Sources (all downloaded into the gitignored .cache/ by common.mjs):
//   - the United States: the Census Bureau's cartographic boundary files (2023,
//     1:500,000, public domain: www2.census.gov/geo/tiger/GENZ2023): states,
//     counties, and each county's towns and cities (us_towns.py: its county
//     subdivisions where they're towns and townships, else its incorporated places);
//   - Canada: Statistics Canada's 2016 Census boundary files (via Natural
//     Resources Canada's ftp.maps.canada.ca), clipped to the Atlas of Canada
//     1:1,000,000 landmass, both Open Government Licence – Canada
//     (common.mjs → statcanFeatures, which tries the 2021 files first);
//   - Brazil: IBGE's municipal mesh (servicodados.ibge.gov.br), its states
//     being the union of their municipalities;
//   - the Netherlands: CBS's municipalities for the year (PDOK, CC BY 4.0),
//     its provinces being the union of their municipalities;
//   - Switzerland: swisstopo's swissBOUNDARIES3D municipalities, its cantons
//     likewise;
//   - Germany below its states: BKG's VG250 districts and municipalities
//     (Verwaltungsgebiete 1:250 000, 1 January 2026, dl-de/by-2-0:
//     germany.mjs, germany.py), cut to the map's own outline of Germany, its
//     states as a1/de.json draws them (Natural Earth's);
//   - Mexico below its states: INEGI's Marco Geoestadístico 2024
//     municipalities (free to use with credit: mexico.mjs, mexico.py), fitted
//     to its states as a1/mx.json draws them (Natural Earth's);
//   - Spain's municipalities: the IGN's administrative units (INSPIRE WFS,
//     CC BY 4.0, © Instituto Geográfico Nacional), fitted to the provinces
//     (spain.mjs, spain.py);
//   - France below its départements: IGN's ADMIN EXPRESS COG CARTO communes
//     (1 January 2026, Licence Ouverte 2.0: france.mjs, france.py), fitted to
//     its départements as a2/FR-*.json draws them (Natural Earth's);
//   - Austria below its states: Statistik Austria's generalised districts and
//     municipalities (1 January 2026, CC BY 4.0: austria.mjs, austria.py),
//     fitted to its states as a1/at.json draws them (Natural Earth's);
//   - Poland below its voivodeships: GUGiK's Państwowy Rejestr Granic powiaty
//     and gminy (PRG, open data, its newest edition: poland.mjs, poland.py),
//     fitted to its voivodeships as a1/pl.json draws them (Natural Earth's);
//   - Colombia below its departments: IGAC's municipalities (CC BY 4.0) and
//     DANE's áreas no municipalizadas (geoBoundaries, CC BY 4.0: colombia.mjs,
//     colombia.py), fitted to its departments as a1/co.json draws them (Natural Earth's);
//   - Portugal below its districts and autonomous regions: DGT's CAOP2025
//     municipalities and parishes (CC BY 4.0: portugal.mjs, portugal.py),
//     fitted to them as a1/pt.json draws them (Natural Earth's);
//   - Argentina below its provinces: IGN's departments, partidos and comunas
//     (argentina.mjs, argentina.py), fitted to its provinces as a1/ar.json draws them;
//   - Italy below its provinces: ISTAT's generalised comuni (Limiti
//     amministrativi, 1 January 2026, CC BY 4.0: italy.mjs, italy.py), fitted
//     to its provinces as a2/IT-*.json draw them (Natural Earth's);
//   - Japan: MLIT's National Land Numerical Information administrative areas
//     (N03, 2026, CC BY 4.0: japan.py), its prefectures being the union of
//     their municipalities;
//   - much of Africa, Asia and Oceania (africa.mjs, asia.mjs, oceania.mjs → `cod`): the first-level
//     divisions of OCHA's common operational datasets (COD-AB,
//     data.humdata.org, CC BY-IGO), each from the country's own office, where
//     Natural Earth's are out of date, clipped to Natural Earth's outline of the
//     country (conform.py);
//   - everywhere else: Natural Earth's 1:10m admin 0 map units (the countries
//     and territories) and admin 1 states and provinces (public domain,
//     naciscdn.org), fitted to the Census's, IBGE's, CBS's and swisstopo's
//     borders where they meet (conform.py, with Python: no slivers along the
//     Rio Grande or Brazil's or Switzerland's borders), and, where they're
//     finer than the level that matters, dissolved into regions (europe.mjs);
//     the Golan Heights and East Jerusalem are Natural Earth's disputed areas
//     (asia.mjs).
//
// Writes public/flagmap/geo/:
//   countries.json       the first level: every country and territory of the
//                        world, the Americas, Europe, Africa, Asia and
//                        Oceania, and Antarctica (world.mjs → UNITS), each
//                        with its flag
//   a1/<cc>.json         a country's first-level divisions ("a1/mx": Mexico's
//                        states; "a1/us": the 50 states and DC, with the
//                        app's state flags; "a1/ca": the 13 provinces and
//                        territories; "a1/it": Italy's 20 regions); only
//                        countries with more than one
//   a2/<id>.json         a region's divisions ("a2/IT-25": Lombardy's provinces,
//                        "a2/MA-01": a Moroccan region's prefectures and provinces)
//   c/<SS>.json          one US state's counties
//   t/<SSCCC>.json       one county's towns and cities (us_towns.py): its county
//                        subdivisions (New England, New York, Pennsylvania, the
//                        Midwest: common.mjs → usTownCounties), with any flagged
//                        city inside them on its own; elsewhere its incorporated
//                        places, and the rest of the county, unincorporated, as
//                        one area with no flag (`r`, id "<SSCCC>r")
//   ca/d/<PR>.json       one province's census divisions
//   ca/s/<CDUID>.json    one census division's census subdivisions (municipalities)
//   br/m/<UF>.json       one Brazilian state's municipalities ("br/m/35": São Paulo's)
//   nl/m/<XX>.json       one Dutch province's municipalities ("nl/m/NH": North Holland's)
//   ch/m/<XX>.json       one Swiss canton's municipalities ("ch/m/ZH": Zurich's)
//   jp/m/<NN>.json       one Japanese prefecture's municipalities ("jp/m/13": Tokyo's)
//   es/m/<NN>.json       one Spanish province's municipalities, by the INE's province
//                        code ("es/m/08": Barcelona's: spain.mjs)
//   de/k/<XX>.json       one German state's districts ("de/k/BY": Bavaria's
//                        Landkreise and kreisfreie Städte; not Berlin's or
//                        Hamburg's, each one city)
//   de/g/<KKKKK>.json    one German Landkreis's municipalities ("de/g/09184":
//                        Landkreis München's); a kreisfreie Stadt is the last level
//   mx/m/<XXX>.json      one Mexican state's municipalities ("mx/m/JAL": Jalisco's;
//                        Mexico City's alcaldías, "mx/m/DIF")
//   fr/c/<DD>.json       one French département's communes ("fr/c/29": Finistère's;
//                        not Paris's, one commune)
//   at/b/<L>.json        one Austrian state's districts ("at/b/3": Lower Austria's
//                        Bezirke and Statutarstädte; "at/b/9": Vienna's 23 Bezirke)
//   at/g/<BBB>.json      one Austrian Bezirk's municipalities ("at/g/317": Mödling's);
//                        a Statutarstadt, and a Bezirk of Vienna, is the last level
//   pl/p/<WW>.json       one Polish voivodeship's powiaty, by its TERYT code
//                        ("pl/p/12": Lesser Poland's; poland.mjs)
//   pl/g/<WWPP>.json     one powiat's gminy ("pl/g/1206": powiat krakowski's); a
//                        city with powiat rights (Kraków) is the last level
//   co/m/<DD>.json       one Colombian department's municipalities ("co/m/05":
//                        Antioquia's; not Bogotá's, one municipality)
//   pt/m/<DD>.json       one Portuguese district's or autonomous region's municipalities
//                        ("pt/m/11": Lisbon District's; "pt/m/20": the Azores'; portugal.mjs)
//   pt/f/<DICO>.json     one Portuguese municipality's parishes ("pt/f/1106": Lisboa's);
//                        a municipality that is one parish is the last level
//   ar/d/<PP>.json       one Argentine province's departments, partidos or
//                        comunas ("ar/d/06": Buenos Aires Province's partidos)
//   it/c/<XX>.json       one Italian province's comuni, by its sigla ("it/c/MI":
//                        Milan's; "it/c/AO": the Aosta Valley's, a tap from its region)
// Each is TopoJSON, simplified for the zoom it's seen at and quantized. Every
// area carries its id, its name, its flag (scripts/flagmap/flags.json, from
// flags.mjs), which landmass each of its polygons belongs to (`fg`: match.mjs
// → landmassGroups; the app glues one flag to each, src/flagmap/fit.ts) and,
// when there's a level below, its file (`k`). Ids: a country's ISO
// code in lower case ("mx"); a division's ISO 3166-2 code ("MX-JAL", else
// Natural Earth's own: "GRL-2742", or OCHA's p-code: "ET07"; a region's ISO
// 3166-2 code: "IT-25"); US
// Census GEOIDs ("25", "25017", a county subdivision "2501711000", an
// incorporated place "4805000"); "ca" + Statistics Canada's code
// ("ca35", "ca3520005"); "br" + IBGE's municipality code ("br3550308"); "nl" +
// CBS's ("nl0363"); "ch" + the BFS number ("ch261"); "jp" + the local government
// code ("jp13101"); "de" + a German district's Kreisschlüssel ("de09162") or a
// municipality's Amtlicher Gemeindeschlüssel ("de09184119"); "mx" + a Mexican
// municipality's INEGI key, CVEGEO ("mx14039"); "es" + a Spanish municipality's INE code ("es08019").
// "fr" + a French commune's INSEE code ("fr29019", "fr2A004"); "at" + an Austrian
// district's Bezirkskennziffer ("at317") or a municipality's Gemeindekennziffer
// ("at31717"); "pl" + a Polish
// powiat's or gmina's TERYT code ("pl1261", "pl1206022"); "co" + a Colombian municipality's DANE code ("co05001"); "pt" + a Portuguese municipality's or
// parish's INE code ("pt1106", "pt110658"); "ar" + an Argentine
// department's INDEC code ("ar06427"); "it" + an Italian comune's ISTAT code ("it015146").
// None can meet another.
// Layers (match.mjs → flagPatches): an area without a flag shows its flagged
// descendants through it, so each file also has a second object, `patches`:
// those descendants' shapes and flags, each with `p`, the id of the area it
// shows through (the Caribbean Netherlands shows Bonaire, Saba and Sint Eustatius).
//
// Everything here is rebuilt from flags.json and the boundary files: re-run it
// after flags.mjs; never edit its output by hand.
// Also writes src/data/flagMapPoster.ts, the Play tile's outlines of the world.
//
// Map units: Equal Earth (match.mjs → equalEarth), the projection the whole
// world will use, so a country added later fits without moving any other.
// Hawaii sits in its true place in the Pacific; Alaska's western Aleutians,
// across the antimeridian, are carried on west of it so Alaska stays in one
// piece, and Russia's Chukotka on east of it, so Russia does; so are Fiji's Lau
// Islands, New Zealand's Chatham and Kermadec Islands and Kiribati's Phoenix and
// Line Islands (oceania.mjs → `wrap`: each country to the side its capital is
// on), so no country is ever split across the map or flung to its far edge.
import fs from 'node:fs'
import path from 'node:path'
import shapefile from 'shapefile'
import { topology } from 'topojson-server'
import { presimplify, simplify, filter, planarRingArea } from 'topojson-simplify'
import { feature, quantize } from 'topojson-client'
import polylabel from 'polylabel'
import { geoEqualEarthRaw } from 'd3-geo'
import { ROOT, CACHE, MANIFEST, GEO_DIR, TOWN_STATES, STATE_FIPS, NE, usTownCounties, censusFile, statcanFeatures, naturalEarth, ibgeStates, ibgeMesh, ibgeMunicipalities, cbsLayer, swissTerritories, hdxFile, japanFiles, vg250Dir, mgMunicipalities, aeCommunes, readShapefile, python, imageSize } from './common.mjs'
import { flagPlacement, flagPatches, landmassGroups, licenceOf, equalEarth, ringBox, placeName, MAP_SCALE } from './match.mjs'
import { DE_STATES, germanDistrictName } from './germany.mjs'
import { MX_STATES, mexicanName, mxStateKey } from './mexico.mjs'
import { frDept, frDeptKey, frenchNames } from './france.mjs'
import { UNITS, NATIONAL, worldAdmin1, RENAMED, APP_CODE } from './world.mjs'
import { ukLevels } from './uk.mjs'
import { esLevels, esAttach, esNaturalEarthRows } from './spain.mjs'
import { atLevels, atStateKey } from './austria.mjs'
import { plLevels, plVoivodeshipKey } from './poland.mjs'
import { coLevels, coDeptKey } from './colombia.mjs'
import { ptLevels, ptRegionKey } from './portugal.mjs'
import { arLevels, arProvKey } from './argentina.mjs'
import { itLevels, itKey, IT_AOSTA } from './italy.mjs'
import { ensureWorkData } from './regions.mjs'

// A fresh checkout has only the first level here: the rest comes from the region checkouts (regions.mjs).
ensureWorkData()

const r4 = v => Math.round(v * 1e4) / 1e4
async function readShp(base) {
  // (The Census's files are UTF-8, as their .cpg says: "Doña Ana County".)
  const src = await shapefile.open(base + '.shp', base + '.dbf', { encoding: 'utf-8' })
  const out = []
  for (;;) {
    const r = await src.read()
    if (r.done) return out
    out.push(r.value)
  }
}
/** Natural Earth's fields can end in NUL padding. */
const trimmed = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/^[\s\0]+|[\s\0]+$/g, '') : v]))

const polysOf = g => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

/** A feature in longitude and latitude → in map units. `unwrap`: carry
 *  longitudes east of 90°E on west past 180° (only the US has any: the
 *  western Aleutians). */
function project(f, unwrap = false) {
  const ring = r => r.map(([lon, lat]) => equalEarth(unwrap && lon > 90 ? lon - 360 : lon, lat))
  return { type: 'Feature', properties: f.properties, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(ring)) } }
}

function bboxOf(features) {
  let b = [Infinity, Infinity, -Infinity, -Infinity]
  for (const f of features) for (const poly of polysOf(f.geometry)) for (const [x, y] of poly[0]) {
    b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]
  }
  return b
}

/** Features → a simplified, quantized topology with the object `areas` and,
 *  when there are any, `patches` (what shows through unflagged areas).
 *  `detail`: how far in the level is meant to be zoomed (larger keeps more).
 *  A small area (an island nation beside a continent) is kept in proportion
 *  to its own size, not the level's: it never melts into a blob, or vanishes.
 *  `span`: the level's size to measure all this by, where not its own box's;
 *  `specks`: the detail whose specks are dropped, where not `detail`'s (a
 *  level simplified further to fit its budget keeps the islands it had). */
function build(features, detail = 1, patches = [], floor = false, maxQ = 1e5, span = null, specks = null) {
  const b = bboxOf(features)
  const size = span ?? Math.max(b[2] - b[0], b[3] - b[1])
  const eps = size / 6400 / detail                // ~½ px at 8× past fitting the screen
  // Fresh properties each time: finish() writes into them, and fitted() may build a level twice.
  const fresh = list => list.map(f => ({ ...f, properties: { ...f.properties } }))
  const objects = { areas: { type: 'FeatureCollection', features: fresh(features) } }
  if (patches.length) objects.patches = { type: 'FeatureCollection', features: fresh(patches) }
  let topo = presimplify(topology(objects))
  // Each area's own tolerance: the level's, or (with `floor`) finer for an area much smaller than the level.
  const geoms = Object.values(topo.objects).flatMap(o => o.geometries)
  const all = [...features, ...patches]
  // (An area's own size: the side of a square of its land, so a few islands
  // strewn over the sea count as small, which they are.)
  const epsOf = geoms.map((g, i) => {
    const own = Math.sqrt(polysOf(all[i].geometry).reduce((a, poly) => a + Math.abs(planarRingArea(poly[0])), 0))
    return floor && own > 0 && own < size / 100 ? Math.min(eps, own / 300 / detail) : eps
  })
  const arcEps = new Float64Array(topo.arcs.length).fill(eps)
  const ringsOf = g => (g.type === 'Polygon' ? g.arcs : g.type === 'MultiPolygon' ? g.arcs.flat() : [])
  const ringEps = new Map()
  // Each area's biggest piece is never a speck: no area vanishes (Brazil's smallest municipalities).
  const biggest = new Set()
  /** A ring's area, straight from its arcs (unquantized: absolute positions). */
  const ringArea = (t, ring) => {
    let a = 0
    for (const i of ring) {
      const arc = t.arcs[i < 0 ? ~i : i]
      const n = arc.length
      for (let k = 0; k + 1 < n; k++) {
        const p = arc[i < 0 ? n - 1 - k : k], q = arc[i < 0 ? n - 2 - k : k + 1]
        a += p[0] * q[1] - q[0] * p[1]
      }
    }
    return Math.abs(a / 2)
  }
  for (const g of geoms) {
    const outers = g.type === 'Polygon' ? [g.arcs[0]] : g.type === 'MultiPolygon' ? g.arcs.map(p => p[0]) : []
    let best = null, bestA = -1
    for (const r of outers) { const a = ringArea(topo, r); if (a > bestA) { bestA = a; best = r } }
    if (best) biggest.add(best)
  }
  geoms.forEach((g, i) => {
    for (const ring of ringsOf(g)) {
      ringEps.set(ring, epsOf[i])
      for (const a of ring) { const k = a < 0 ? ~a : a; arcEps[k] = Math.min(arcEps[k], epsOf[i]) }
    }
  })
  // Points of a finer area's arcs weigh more, so the one threshold keeps more of
  // them; and every arc keeps its three most telling points, so no island
  // collapses to nothing before the speck filter has weighed it.
  // Around a small, compact area (with `floor`: Singapore, Bahrain, a
  // microstate), every coast within its own width is kept as finely as the
  // area itself (Malaysia's across the strait from Singapore), so a coarse
  // coast never crosses it. (Island chains strewn over the sea are left out:
  // their box is no longer small.)
  const nearSmall = floor ? features.map((f, i) => {
    if (!(epsOf[i] < eps)) return null
    const bx = bboxOf([f]), m = Math.max(bx[2] - bx[0], bx[3] - bx[1])
    return m < size / 200 ? [bx[0] - m, bx[1] - m, bx[2] + m, bx[3] + m, epsOf[i]] : null
  }).filter(Boolean) : []
  topo.arcs.forEach((arc, k) => {
    const boost = (eps / arcEps[k]) ** 2
    if (boost > 1) for (const p of arc) p[2] *= boost
    if (nearSmall.length) {
      const ab = ringBox(arc)
      const hits = nearSmall.filter(h => h[0] <= ab[2] && ab[0] <= h[2] && h[1] <= ab[3] && ab[1] <= h[3] && h[4] < arcEps[k])
      if (hits.length) for (const p of arc) {
        let e = arcEps[k]
        for (const h of hits) if (p[0] >= h[0] && p[0] <= h[2] && p[1] >= h[1] && p[1] <= h[3]) e = Math.min(e, h[4])
        if (e < arcEps[k]) p[2] *= (arcEps[k] / e) ** 2
      }
    }
    for (const [, i] of arc.map((p, i) => [p[2], i]).sort((a, b) => b[0] - a[0]).slice(0, 3)) arc[i][2] = Infinity
  })
  topo = simplify(topo, eps * eps)
  // Drop specks: rings smaller than a few pixels at the deepest zoom of the area's own scale.
  const speck = detail / (specks ?? detail)
  topo = filter(topo, ring => {
    const e = (ringEps.get(ring) ?? eps) * speck
    return biggest.has(ring) || ringArea(topo, ring) >= (e * 4) ** 2
  })
  // Fine enough for the finest area, within reason (an island nation, not every speck).
  // (`maxQ`: the finest grid allowed. The first level spans the world and holds
  // the Vatican, half a kilometre across: it gets a finer grid than the rest.)
  const finest = Math.max(maxQ > 1e5 ? 4 * size / maxQ : eps / 8, Math.min(eps, ...epsOf))
  return quantize(topo, Math.min(maxQ, Math.max(1e4, Math.ceil(4 * size / finest))))
}

/** Every credit's Commons page starts with this; the files keep only the rest. */
const COMMONS_PAGE = 'https://commons.wikimedia.org/wiki/'
/** Writes each area's (and patch's) flag placement and label point into the topology. */
function finish(topo, flagOf) {
  for (const name of ['areas', 'patches']) if (topo.objects[name]) place(topo, topo.objects[name], flagOf)
  // A patch whose every ring was too small to keep at this level's zoom is dropped.
  if (topo.objects.patches) {
    topo.objects.patches.geometries = topo.objects.patches.geometries.filter(g => g.type)
    if (!topo.objects.patches.geometries.length) delete topo.objects.patches
  }
  return topo
}
function place(topo, obj, flagOf) {
  const fc = feature(topo, obj)
  obj.geometries.forEach((g, i) => {
    const f = fc.features[i]
    const polys = polysOf(f.geometry)
    const props = g.properties
    // Label: the point deepest inside the biggest piece.
    let best = null, bestA = -1
    for (const poly of polys) {
      const a = Math.abs(planarRingArea(poly[0]))
      if (a > bestA) { bestA = a; best = poly }
    }
    // (The rest of a county, outside its towns, `r`, is never labelled: it's no place's name.)
    if (best && !props.r) {
      // (A sliver too thin to have an inside: its first point. polylabel would never finish.)
      const p = bestA > 1e-10 ? polylabel(best, Math.sqrt(bestA) / 50) : best[0][0]
      props.lp = [r4(p[0]), r4(p[1])]
    }
    const flag = flagOf(props)
    if (flag && polys.length) {
      const groups = landmassGroups(polys.map(p => ringBox(p[0])), 0.03)
      props.f = flag.file
      props.fa = r4(flag.w / flag.h)
      if (Math.max(...groups) > 0) props.fg = groups
      // The credit: the Commons page (its name after COMMONS_PAGE, which the worker puts back), licence and author.
      if (flag.commons) props.fc = [flag.commons.replace(COMMONS_PAGE, ''), flag.licence, flag.author ?? ''].filter((v, j) => v || j < 2)
    }
  })
}

/** Size budgets in KB, so every file loads quickly on a phone: a level whose
 *  build comes out bigger is rebuilt with less detail until it fits.
 *  (Coastlines like British Columbia's or the Arctic islands would otherwise
 *  outweigh a whole state.) */
// A US county's towns and cities: a city's limits can be intricate (Birmingham's,
// Houston's), so a county with many may lose more detail (as Brazil's states).
// A Brazilian state has up to 853 municipalities (Minas Gerais), more than three
// times Texas's counties, and their names and flag credits alone come to
// 170 KB: its budget is bigger, and it may lose more detail (each file is
// about a third of this size as sent, compressed).
// The first level holds the whole world: 478 KB (about 170 KB as sent). It is
// seen whole, zoomed out, so it gives up detail rather than grow further
// (fitted() simplifies it until it fits, in small steps, so it keeps as much
// as fits); small countries and islands keep their own, finer detail
// (`floor`), the Pacific's too. A Japanese prefecture has up to 179
// municipalities (Hokkaidō) and many islands.
// A German Landkreis has up to 235 municipalities (the Eifelkreis Bitburg-Prüm), most of
// them villages a few kilometres across: its file may lose more detail, as Brazil's states.
// A Mexican state has up to 570 municipalities (Oaxaca's): its file is as big as Brazil's states', and may lose as much detail.
// A French département has up to 890 communes (the Pas-de-Calais), most of them
// villages a few kilometres across: its file may lose as much detail as Mexico's states.
const BUDGET = { 'countries.json': 478, 'a1/us.json': 330, 'a1/ca.json': 330, 'a1/ru.json': 330, 'a1/jp.json': 330, a1: 240, a2: 240, c: 240, t: 58, 'ca/d': 240, 'ca/s': 100, 'br/m': 400, 'nl/m': 240, 'ch/m': 240, 'jp/m': 300, 'gb/c': 240, 'gb/d': 240, 'de/k': 240, 'de/g': 200, 'mx/m': 400, 'es/m': 300, 'fr/c': 290, 'at/b': 240, 'at/g': 200, 'pl/p': 240, 'pl/g': 200, 'co/m': 240, 'ar/d': 240 }
/** finish(build(…)) at the most detail that fits the budget, giving up at a
 *  third of the detail (a sixth with `maxTries` 8), `step` less each try.
 *  `floor`: keep small areas in proportion to their own size (the first two
 *  levels' islands). `log`: say what each try came to. */
function fitted(budget, features, detail, patches, flagOf, { maxTries = 5, floor = false, maxQ = 1e5, step = 0.8, log = '', span = null, specks = null } = {}) {
  for (let d = detail, tries = 0; ; d *= step, tries++) {
    const topo = finish(build(features, d, patches, floor, maxQ, span, specks), flagOf)
    const size = JSON.stringify(topo).length
    if (log) process.stderr.write(`${log}: detail ${d.toFixed(3)}, ${(size / 1024).toFixed(1)} KB\n`)
    if (size <= budget * 1024 || tries >= maxTries) return topo
  }
}

const write = (rel, topo) => {
  const file = path.join(GEO_DIR, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(topo))
  return fs.statSync(file).size
}

// ── flags ───────────────────────────────────────────────────────────────────
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const hosted = id => manifest[id] ?? null
// Licence and author of the app's own flags, where flags.mjs read their Commons page.
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/flagmap/commons.json'), 'utf8'))
const { CHALLENGE_CONTINENTS } = await import(path.join(ROOT, 'src/data/challenges.ts'))
const country = code => CHALLENGE_CONTINENTS.flatMap(c => c.countries).find(c => c.code === code)
/** A flag already in the app (state and province flags): its file under public/. */
function appFlag(url, commonsName) {
  if (!url?.startsWith('/')) throw new Error(`not self-hosted: ${url}`)
  const { w, h } = imageSize(path.join(ROOT, 'public', url))
  const page = pages[commonsName]
  const lic = page ? licenceOf(page) : null
  return {
    file: url.slice(1), w, h, commons: 'https://commons.wikimedia.org/wiki/File:' + commonsName.replace(/ /g, '_'),
    licence: lic?.ok ? lic.licence : 'Public domain',
  }
}
const STATE_FLAG_FILE = { 'us-ga': 'Flag of the State of Georgia.svg', 'us-dc': 'Flag of Washington, D.C..svg' }
const stateFlag = new Map()
for (const s of country('US').subRegions) {
  if (!s.flagUrl) continue
  const name = s.name === 'Washington, D.C.' ? 'District of Columbia' : s.name
  stateFlag.set(name, appFlag(s.flagUrl, STATE_FLAG_FILE[s.code] ?? `Flag of ${s.name}.svg`))
}
const PROVINCE_FLAG_FILE = { 'ca-nt': 'Flag of the Northwest Territories.svg' }
const provinceFlag = new Map()
for (const s of country('CA').subRegions) provinceFlag.set(s.name, appFlag(s.flagUrl, PROVINCE_FLAG_FILE[s.code] ?? `Flag of ${s.name}.svg`))
/** The app's English name of a division (its code: "mx-cmx"), the key its translations use. */
const appName = new Map(CHALLENGE_CONTINENTS.flatMap(c => c.countries).flatMap(c => c.subRegions).map(s => [s.code, s.name]))

/** A level's area: its feature, flag and the areas one level down. */
const node = (feature, flag, kids = []) => ({ id: feature.properties.id, feature, flag, kids })
/** What shows through a level's unflagged areas: each flagged descendant's
 *  shape, marked with the area it sits in. */
const patchesOf = nodes => nodes.filter(n => !n.flag).flatMap(n => flagPatches(n).map(d =>
  ({ ...d.feature, properties: { id: d.id, n: d.feature.properties.n, ...(d.feature.properties.en ? { en: d.feature.properties.en } : {}), p: n.id } })))
const flagById = new Map()
const sizes = {}
const counts = {}
const byId = (a, b) => a.properties.id.localeCompare(b.properties.id)

// ── Italy: comuni (ISTAT's Limiti amministrativi: italy.mjs, italy.py) ─────
BUDGET['it/c'] = 260
/** Italy's comuni as nodes by province sigla ("MI"), fitted to the provinces
 *  as a2/IT-*.json draw them and the Aosta Valley's to a1/it.json's region,
 *  so call this once those are written. */
async function italyLevels() {
  const it = await itLevels({ project, node, hosted, polysOf })
  for (const list of it.comuniOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return it
}
/** Writes the comuni (it/c/<sigla>), then the regions' files (a2/IT-*.json)
 *  again with each province's key to them and, through a province without a
 *  flag, its flagged comuni (`patches`), and gives a1/it.json's Aosta Valley
 *  its key to its comuni (every region has a flag: a1/it.json has no patches
 *  to change). The provinces keep their flags as the regions' files have them. */
function writeItaly({ comuniOf, files }) {
  writeLevel('Italian comuni', 'it/c', comuniOf, 0.8)
  for (const file of files) {
    const rel = `a2/${file}`
    const a2 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, rel), 'utf8'))
    const provinces = feature(a2, a2.objects.areas).features.map(f => {
      const p = f.properties
      const flag = p.f ? { file: p.f, w: p.fa, h: 1, commons: p.fc ? COMMONS_PAGE + p.fc[0] : undefined, licence: p.fc?.[1], author: p.fc?.[2] } : null
      const k = itKey(p.id)
      const kids = (k && comuniOf.get(k.slice(5))) ?? []
      const props = { id: p.id, n: p.n, ...(p.en ? { en: p.en } : {}), ...(kids.length > 1 ? { k } : {}) }
      return node({ type: 'Feature', properties: props, geometry: f.geometry }, flag, kids)
    })
    const own = new Map(provinces.map(n => [n.id, n.flag]))
    sizes[rel] = write(rel, fitted(BUDGET.a2, provinces.map(n => n.feature), 0.9, patchesOf(provinces),
      p => own.get(p.id) ?? flagById.get(p.id) ?? null))
  }
  const rel = path.join(GEO_DIR, 'a1/it.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) if (g.properties.id === IT_AOSTA.region) g.properties.k = itKey(IT_AOSTA.region)
  fs.writeFileSync(rel, JSON.stringify(a1))
}

// FLAGMAP_ONLY=it: only Italy's comuni are written again (it/), and the
// regions' files (a2/IT-*.json) given each province's key to them and the
// flagged comuni showing through the provinces without a flag, and a1/it.json
// the Aosta Valley's key; every other file stays as it is.
if (process.env.FLAGMAP_ONLY === 'it') {
  fs.rmSync(path.join(GEO_DIR, 'it'), { recursive: true, force: true })
  writeItaly(await italyLevels())
  const v = Object.entries(sizes).filter(([k]) => k.startsWith('it/c/')).map(([, b]) => b)
  const c = counts['Italian comuni']
  console.log(`Italian comuni: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} showing through`)
  for (const [k, b] of Object.entries(sizes)) if (k.startsWith('a2/')) console.log(`  ${k} ${(b / 1024).toFixed(1)} KB`)
  process.exit(0)
}

// ── Germany: districts and municipalities (BKG's VG250) ─────────────────────
// Which states go down to districts: all but Berlin and Hamburg, each one
// district (and one municipality), the last level (VG250 has no boroughs).
// (FLAGMAP_ONLY=us, gb, mx, es, fr, at, pl, co or pt: not read; Germany's files stay as they are.)
const deDistrictCount = new Map() // ISO suffix ("BY") → its districts
for (const { properties: p } of ['us', 'gb', 'mx', 'es', 'fr', 'at', 'pl', 'co', 'pt', 'ar'].includes(process.env.FLAGMAP_ONLY) ? [] : await readShapefile(path.join(await vg250Dir(), 'VG250_KRS'), false)) {
  if (p.GF !== 4) continue
  const st = DE_STATES[p.SN_L]
  if (!deDistrictCount.has(st)) deDistrictCount.set(st, new Set())
  deDistrictCount.get(st).add(p.AGS)
}
/** A German state's level below (its districts' file), or undefined: Berlin, Hamburg. */
const deStateKey = iso => ((deDistrictCount.get(iso.slice(3))?.size ?? 0) > 1 ? `de/k/${iso.slice(3)}` : undefined)
/** Germany's districts (by state: "BY") and municipalities (by district: "09184")
 *  as nodes, fitted to the states as a1/de.json draws them (germany.py), so
 *  call this once a1/de.json is written. */
async function germanyLevels() {
  const vg = await vg250Dir()
  const work = path.join(CACHE, 'germany')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/de.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const states = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  fs.writeFileSync(path.join(work, 'states.geojson'), JSON.stringify({ type: 'FeatureCollection', features: states }))
  python('germany.py', vg, path.join(work, 'states.geojson'), work)
  const read = name => JSON.parse(fs.readFileSync(path.join(work, `${name}.geojson`), 'utf8')).features
  const munisOf = new Map() // district key → municipality nodes
  for (const f of read('municipalities')) {
    const { ags, gen, bez, vwg } = f.properties
    const g = project(f)
    g.properties = { id: 'de' + ags, n: gen }
    const krs = ags.slice(0, 5)
    if (!munisOf.has(krs)) munisOf.set(krs, [])
    munisOf.get(krs).push({ ...node(g, hosted(g.properties.id)), vg: { bez, vwg } })
  }
  // Two areas of one name in a district: a town and the gemeindefreies Gebiet
  // named for it (Helmstedt's forest), told apart as such; two municipalities
  // (Vorpommern-Greifswald's two Neuenkirchens) by their Ämter.
  for (const list of munisOf.values()) {
    const free = n => n.vg.bez === 'Gemeindefreies Gebiet'
    const count = (pick) => { const c = new Map(); for (const n of list.filter(pick)) c.set(n.feature.properties.n, (c.get(n.feature.properties.n) ?? 0) + 1); return c }
    const all = count(() => true), towns = count(n => !free(n))
    for (const n of list) {
      const name = n.feature.properties.n
      if (free(n) && all.get(name) > 1) n.feature.properties.n += ' (gemeindefreies Gebiet)'
      else if (!free(n) && towns.get(name) > 1) n.feature.properties.n += n.vg.vwg ? ` (${n.vg.vwg})` : ` (${n.id.slice(2)})`
    }
    list.sort((a, b) => byId(a.feature, b.feature))
  }
  const districtsOf = new Map() // state ("BY") → district nodes
  for (const f of read('districts')) {
    const { krs, gen, bez } = f.properties
    const kids = munisOf.get(krs) ?? []
    const g = project(f)
    g.properties = { id: 'de' + krs, n: germanDistrictName({ GEN: gen, BEZ: bez }), k: kids.length > 1 ? `de/g/${krs}` : undefined }
    const st = DE_STATES[krs.slice(0, 2)]
    if (!districtsOf.has(st)) districtsOf.set(st, [])
    districtsOf.get(st).push(node(g, hosted(g.properties.id), kids.length > 1 ? kids : []))
  }
  for (const list of districtsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
  for (const [st, list] of districtsOf) if (!deStateKey(`DE-${st}`)) districtsOf.delete(st)
  const municipalitiesOf = new Map([...munisOf].filter(([krs, list]) => list.length > 1))
  for (const list of [...districtsOf.values(), ...municipalitiesOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return { districtsOf, municipalitiesOf }
}
/** Writes Germany's two levels. */
function writeGermany({ districtsOf, municipalitiesOf }) {
  writeLevel('German districts', 'de/k', districtsOf, 0.7)
  writeLevel('German municipalities', 'de/g', municipalitiesOf, 0.8)
}

// FLAGMAP_ONLY=de: only Germany's districts and municipalities are written
// again (de/), and the states' file (a1/de.json) given each state's key to
// them; every other file stays as it is. (The states' file has no patches:
// every state has a flag.)
if (process.env.FLAGMAP_ONLY === 'de') {
  const rel = path.join(GEO_DIR, 'a1/de.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) {
    const k = deStateKey(g.properties.id)
    if (k) g.properties.k = k
    else delete g.properties.k
  }
  fs.writeFileSync(rel, JSON.stringify(a1))
  fs.rmSync(path.join(GEO_DIR, 'de'), { recursive: true, force: true })
  writeGermany(await germanyLevels())
  for (const [name, pre] of [['German districts', 'de/k/'], ['German municipalities', 'de/g/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── Mexico: municipalities (INEGI's Marco Geoestadístico) ───────────────────
/** Mexico's municipalities as nodes by state ("JAL"), fitted to the states as
 *  a1/mx.json draws them (mexico.py), so call this once a1/mx.json is written. */
async function mexicoLevels() {
  const work = path.join(CACHE, 'mexico')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/mx.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const states = feature(a1, a1.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
    geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  fs.writeFileSync(path.join(work, 'states.geojson'), JSON.stringify({ type: 'FeatureCollection', features: states }))
  const r6 = v => Math.round(v * 1e6) / 1e6
  const mun = (await readShapefile(await mgMunicipalities())).map(f => ({ ...f, geometry: { type: 'MultiPolygon',
    coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(([x, y]) => [r6(x), r6(y)]))) } }))
  fs.writeFileSync(path.join(work, 'mun.geojson'), JSON.stringify({ type: 'FeatureCollection', features: mun }))
  python('mexico.py', path.join(work, 'mun.geojson'), path.join(work, 'states.geojson'), work)
  const munisOf = new Map() // state ("JAL") → municipality nodes
  for (const f of JSON.parse(fs.readFileSync(path.join(work, 'municipalities.geojson'), 'utf8')).features) {
    const { cvegeo, nomgeo } = f.properties
    const g = project(f)
    g.properties = { id: 'mx' + cvegeo, n: mexicanName(cvegeo, nomgeo) }
    const st = MX_STATES[cvegeo.slice(0, 2)]
    if (!munisOf.has(st)) munisOf.set(st, [])
    munisOf.get(st).push(node(g, hosted(g.properties.id)))
  }
  for (const list of munisOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
  for (const list of munisOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return { munisOf, a1 }
}
/** Writes the municipalities (mx/m/<state>), then the states' file again with
 *  each state's key to them and, through a state without a flag, its
 *  flagged municipalities (`patches`). The states keep their flags as
 *  a1/mx.json has them. */
function writeMexico({ munisOf, a1 }) {
  writeLevel('Mexican municipalities', 'mx/m', munisOf, 0.8)
  const states = feature(a1, a1.objects.areas).features.map(f => {
    const p = f.properties
    const flag = p.f ? { file: p.f, w: p.fa, h: 1, commons: p.fc ? COMMONS_PAGE + p.fc[0] : undefined, licence: p.fc?.[1], author: p.fc?.[2] } : null
    const kids = munisOf.get(p.id.slice(3)) ?? []
    const props = { id: p.id, n: p.n, ...(p.en ? { en: p.en } : {}), ...(kids.length > 1 ? { k: mxStateKey(p.id) } : {}) }
    return node({ type: 'Feature', properties: props, geometry: f.geometry }, flag, kids.length > 1 ? kids : [])
  })
  const own = new Map(states.map(n => [n.id, n.flag]))
  sizes['a1/mx.json'] = write('a1/mx.json', fitted(BUDGET.a1, states.map(n => n.feature), 1.5, patchesOf(states),
    p => own.get(p.id) ?? flagById.get(p.id) ?? null, { floor: true }))
}

// FLAGMAP_ONLY=mx: only Mexico's municipalities are written again (mx/), and
// the states' file (a1/mx.json) given each state's key to them and the
// flagged municipalities showing through the states without a flag; every
// other file stays as it is.
if (process.env.FLAGMAP_ONLY === 'mx') {
  fs.rmSync(path.join(GEO_DIR, 'mx'), { recursive: true, force: true })
  writeMexico(await mexicoLevels())
  const v = Object.entries(sizes).filter(([k]) => k.startsWith('mx/m/')).map(([, b]) => b)
  const c = counts['Mexican municipalities']
  console.log(`Mexican municipalities: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; a1/mx.json ${(sizes['a1/mx.json'] / 1024).toFixed(1)} KB`)
  process.exit(0)
}

// ── Spain alone (FLAGMAP_ONLY=es): its communities, provinces and municipalities (spain.mjs) ──
// Only Spain's levels are written again (a1/es, a2/ES-*, es/); every other
// file stays as it is. Its provinces are Natural Earth's, as conform.py would
// pass them on (Spain borders only Natural Earth's countries: nothing is
// fitted), its communities their union.
if (process.env.FLAGMAP_ONLY === 'es') {
  const u = UNITS.find(x => x.id === 'es')
  const neRow = new Map((await esNaturalEarthRows()).map(r => [r.id, r]))
  const es = await esLevels({ project, node, hosted, regions: true,
    provinces: [...neRow.values()].map(r => ({ type: 'Feature', properties: { id: r.id, region: r.region }, geometry: r.geometry })) })
  const rowNode = f => {
    const r = neRow.get(f.properties.id)
    const g = project(f)
    g.properties = { id: r.id, ...names(r.id, r.name, u, r.name_en) }
    return node(g, hosted(r.id))
  }
  const regionKids = new Map()
  const list = es.regions.map(f => {
    const id = f.properties.id
    const kids = es.provinces.filter(p => p.properties.region === id).map(rowNode).sort((a, b) => byId(a.feature, b.feature))
    const g = project(f)
    g.properties = { id, ...names(id, u.regions.names[id], u), k: kids.length > 1 ? `a2/${id}` : undefined }
    if (kids.length > 1) regionKids.set(id, kids)
    return node(g, hosted(id), kids.length > 1 ? kids : [])
  }).sort((a, b) => byId(a.feature, b.feature))
  esAttach(es, list, regionKids, new Map(es.provinces.map(p => [p.properties.region, p.properties.id])))
  for (const n of [...list, ...[...regionKids.values()].flat(), ...[...es.municipalitiesOf.values()].flat()]) if (n.flag) flagById.set(n.id, n.flag)
  fs.rmSync(path.join(GEO_DIR, 'es'), { recursive: true, force: true })
  for (const f of fs.readdirSync(path.join(GEO_DIR, 'a2'))) if (/^ES-/.test(f)) fs.rmSync(path.join(GEO_DIR, 'a2', f))
  sizes['a1/es.json'] = write('a1/es.json', fitted(BUDGET.a1, list.map(n => n.feature), 1.5, patchesOf(list), p => flagById.get(p.id) ?? null, { floor: true }))
  writeLevel('Spanish provinces', 'a2', regionKids, 0.9)
  writeLevel('Spanish municipalities', 'es/m', es.municipalitiesOf, 0.8)
  console.log(`a1/es.json ${(sizes['a1/es.json'] / 1024).toFixed(1)} KB`)
  for (const [name, pre] of [['Spanish provinces', 'a2/'], ['Spanish municipalities', 'es/m/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── France: communes (IGN's ADMIN EXPRESS COG CARTO) ────────────────────────
/** France's communes as nodes by département ("29"), fitted to the
 *  départements as a2/FR-*.json draws them (france.py), so call this once the
 *  regions' files are written. A département that is one commune (Paris) has none. */
async function franceLevels() {
  const work = path.join(CACHE, 'france')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const files = fs.readdirSync(path.join(GEO_DIR, 'a2')).filter(f => /^FR-/.test(f)).sort()
  const depts = files.flatMap(file => {
    const a2 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a2', file), 'utf8'))
    return feature(a2, a2.objects.areas).features.map(f => ({ type: 'Feature', properties: { id: f.properties.id },
      geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry).map(poly => poly.map(r => r.map(back))) } }))
  })
  fs.writeFileSync(path.join(work, 'departements.geojson'), JSON.stringify({ type: 'FeatureCollection', features: depts }))
  python('france.py', await aeCommunes(), path.join(work, 'departements.geojson'), work)
  const byDept = new Map() // département ("29") → its communes' features
  for (const f of JSON.parse(fs.readFileSync(path.join(work, 'communes.geojson'), 'utf8')).features) {
    const d = frDept(f.properties.insee)
    if (!byDept.has(d)) byDept.set(d, [])
    byDept.get(d).push(f)
  }
  const communesOf = new Map() // département ("29") → commune nodes
  for (const [d, list] of byDept) {
    if (list.length < 2) continue
    const names = frenchNames(list.map(f => ({ insee: f.properties.insee, name: f.properties.nom })))
    communesOf.set(d, list.map(f => {
      const g = project(f)
      g.properties = { id: 'fr' + f.properties.insee, n: names.get(f.properties.insee) }
      return node(g, hosted(g.properties.id))
    }).sort((a, b) => byId(a.feature, b.feature)))
  }
  for (const list of communesOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return { communesOf, files }
}
/** Writes the communes (fr/c/<département>), then the regions' files
 *  (a2/FR-*.json) again with each département's key to them and, through a
 *  département without a flag, its flagged communes (`patches`). The
 *  départements keep their flags as the regions' files have them. */
function writeFrance({ communesOf, files }) {
  writeLevel('French communes', 'fr/c', communesOf, 0.8)
  for (const file of files) {
    const rel = `a2/${file}`
    const a2 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, rel), 'utf8'))
    const depts = feature(a2, a2.objects.areas).features.map(f => {
      const p = f.properties
      const flag = p.f ? { file: p.f, w: p.fa, h: 1, commons: p.fc ? COMMONS_PAGE + p.fc[0] : undefined, licence: p.fc?.[1], author: p.fc?.[2] } : null
      const kids = communesOf.get(p.id.slice(3)) ?? []
      const props = { id: p.id, n: p.n, ...(p.en ? { en: p.en } : {}), ...(kids.length > 1 ? { k: frDeptKey(p.id) } : {}) }
      return node({ type: 'Feature', properties: props, geometry: f.geometry }, flag, kids)
    })
    const own = new Map(depts.map(n => [n.id, n.flag]))
    sizes[rel] = write(rel, fitted(BUDGET.a2, depts.map(n => n.feature), 0.9, patchesOf(depts),
      p => own.get(p.id) ?? flagById.get(p.id) ?? null))
  }
}

// FLAGMAP_ONLY=fr: only France's communes are written again (fr/), and the
// regions' files (a2/FR-*.json) given each département's key to them and the
// flagged communes showing through the départements without a flag; every
// other file stays as it is.
if (process.env.FLAGMAP_ONLY === 'fr') {
  fs.rmSync(path.join(GEO_DIR, 'fr'), { recursive: true, force: true })
  writeFrance(await franceLevels())
  const v = Object.entries(sizes).filter(([k]) => k.startsWith('fr/c/')).map(([, b]) => b)
  const c = counts['French communes']
  console.log(`French communes: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} showing through`)
  for (const [k, b] of Object.entries(sizes)) if (k.startsWith('a2/')) console.log(`  ${k} ${(b / 1024).toFixed(1)} KB`)
  process.exit(0)
}

// ── Poland: powiaty and gminy (GUGiK's PRG: poland.mjs, poland.py) ─────────
/** Poland's powiaty (by voivodeship, "12") and gminy (by powiat, "1206") as
 *  nodes, fitted to the voivodeships as a1/pl.json draws them, so call this
 *  once a1/pl.json is written. */
async function polandLevels() {
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/pl.json'), 'utf8'))
  const RAD = Math.PI / 180
  const back = ([x, y]) => geoEqualEarthRaw.invert(x / MAP_SCALE, -y / MAP_SCALE).map(v => v / RAD)
  const pl = await plLevels({ a1, back, feature, polysOf, project, node, hosted })
  for (const list of [...pl.powiatyOf.values(), ...pl.gminyOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return pl
}
/** Writes Poland's two levels. */
function writePoland({ powiatyOf, gminyOf }) {
  writeLevel('Polish powiaty', 'pl/p', powiatyOf, 0.7)
  writeLevel('Polish gminy', 'pl/g', gminyOf, 0.8)
}

// FLAGMAP_ONLY=pl: only Poland's powiaty and gminy are written again (pl/),
// and the voivodeships' file (a1/pl.json) given each voivodeship's key to them;
// every other file stays as it is. (The voivodeships' file has no patches:
// every voivodeship has a flag.)
if (process.env.FLAGMAP_ONLY === 'pl') {
  const rel = path.join(GEO_DIR, 'a1/pl.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) {
    const k = plVoivodeshipKey(g.properties.id)
    if (k) g.properties.k = k
    else delete g.properties.k
  }
  fs.writeFileSync(rel, JSON.stringify(a1))
  fs.rmSync(path.join(GEO_DIR, 'pl'), { recursive: true, force: true })
  writePoland(await polandLevels())
  for (const [name, pre] of [['Polish powiaty', 'pl/p/'], ['Polish gminy', 'pl/g/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── Austria: districts and municipalities (Statistik Austria: austria.mjs) ──
/** Writes Austria's two levels (call once a1/at.json is written: atLevels fits to it). */
async function writeAustria() {
  const { districtsOf, municipalitiesOf } = await atLevels({ project, node, hosted })
  for (const list of [...districtsOf.values(), ...municipalitiesOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  writeLevel('Austrian districts', 'at/b', districtsOf, 0.7)
  writeLevel('Austrian municipalities', 'at/g', municipalitiesOf, 0.8)
}

// FLAGMAP_ONLY=at: only Austria's districts and municipalities are written
// again (at/), and the states' file (a1/at.json) given each state's key to
// them; every other file stays as it is. (The states' file has no patches:
// every state has a flag.)
if (process.env.FLAGMAP_ONLY === 'at') {
  const rel = path.join(GEO_DIR, 'a1/at.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) g.properties.k = atStateKey(g.properties.id)
  fs.writeFileSync(rel, JSON.stringify(a1))
  fs.rmSync(path.join(GEO_DIR, 'at'), { recursive: true, force: true })
  await writeAustria()
  for (const [name, pre] of [['Austrian districts', 'at/b/'], ['Austrian municipalities', 'at/g/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── Colombia: municipalities (IGAC's, and DANE's áreas no municipalizadas: colombia.mjs) ──
/** Writes Colombia's municipalities (call once a1/co.json is written: coLevels fits to it). */
async function writeColombia() {
  const munisOf = await coLevels({ project, node, hosted })
  for (const list of munisOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  writeLevel('Colombian municipalities', 'co/m', munisOf, 0.8)
}

// FLAGMAP_ONLY=co: only Colombia's municipalities are written again (co/),
// and the departments' file (a1/co.json) given each department's key to them;
// every other file stays as it is. (The departments' file has no patches:
// every department has a flag.)
if (process.env.FLAGMAP_ONLY === 'co') {
  const rel = path.join(GEO_DIR, 'a1/co.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) {
    delete g.properties.k
    const k = coDeptKey(g.properties.id)
    if (k) g.properties.k = k
  }
  fs.writeFileSync(rel, JSON.stringify(a1))
  fs.rmSync(path.join(GEO_DIR, 'co'), { recursive: true, force: true })
  await writeColombia()
  const v = Object.entries(sizes).filter(([k]) => k.startsWith('co/m/')).map(([, b]) => b)
  const c = counts['Colombian municipalities']
  console.log(`Colombian municipalities: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  process.exit(0)
}

// ── Portugal: municipalities and parishes (DGT's CAOP2025: portugal.mjs) ──────
// A Portuguese district has up to 24 municipalities (Viseu), a municipality up
// to 65 parishes (Barcelos): their files are small.
Object.assign(BUDGET, { 'pt/m': 240, 'pt/f': 200 })
/** Portugal's municipalities and parishes as nodes (portugal.mjs → ptLevels),
 *  fitted to a1/pt.json's districts and regions, so call this once it's written. */
async function portugalLevels() {
  const pt = await ptLevels({ geoDir: GEO_DIR, project, node, hosted, polysOf })
  for (const list of [...pt.munisOf.values(), ...pt.parishesOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  return pt
}
/** Writes the municipalities (pt/m/<district>) and parishes (pt/f/<DICO>), then
 *  a1/pt.json again with each district's and region's key to its municipalities
 *  and, through those without a flag (the districts have none), their flagged
 *  municipalities and parishes (`patches`). */
function writePortugal({ munisOf, parishesOf }) {
  writeLevel('Portuguese municipalities', 'pt/m', munisOf, 0.8)
  writeLevel('Portuguese parishes', 'pt/f', parishesOf, 0.8)
  const a1 = JSON.parse(fs.readFileSync(path.join(GEO_DIR, 'a1/pt.json'), 'utf8'))
  const regions = feature(a1, a1.objects.areas).features.map(f => {
    const p = f.properties
    const flag = p.f ? { file: p.f, w: p.fa, h: 1, commons: p.fc ? COMMONS_PAGE + p.fc[0] : undefined, licence: p.fc?.[1], author: p.fc?.[2] } : hosted(p.id)
    const kids = munisOf.get(p.id.slice(3)) ?? []
    const props = { id: p.id, n: p.n, ...(p.en ? { en: p.en } : {}), ...(kids.length > 1 ? { k: ptRegionKey(p.id) } : {}) }
    return node({ type: 'Feature', properties: props, geometry: f.geometry }, flag, kids.length > 1 ? kids : [])
  })
  const own = new Map(regions.map(n => [n.id, n.flag]))
  sizes['a1/pt.json'] = write('a1/pt.json', fitted(BUDGET.a1, regions.map(n => n.feature), 1.5, patchesOf(regions),
    p => own.get(p.id) ?? flagById.get(p.id) ?? null, { floor: true, maxTries: 10, log: 'a1/pt.json' }))
}

// FLAGMAP_ONLY=pt: only Portugal's municipalities and parishes are written
// again (pt/), and a1/pt.json given each district's key to them, the regions'
// flags and the flagged places showing through; every other file stays as it is.
if (process.env.FLAGMAP_ONLY === 'pt') {
  fs.rmSync(path.join(GEO_DIR, 'pt'), { recursive: true, force: true })
  writePortugal(await portugalLevels())
  for (const [name, pre] of [['Portuguese municipalities', 'pt/m/'], ['Portuguese parishes', 'pt/f/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  console.log(`a1/pt.json ${(sizes['a1/pt.json'] / 1024).toFixed(1)} KB`)
  process.exit(0)
}

// ── Argentina: departments, partidos and comunas (IGN's: argentina.mjs) ──
/** Writes Argentina's departments (call once a1/ar.json is written: arLevels fits to it). */
async function writeArgentina() {
  const deptsOf = await arLevels({ project, node, hosted })
  for (const list of deptsOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
  writeLevel('Argentine departments', 'ar/d', deptsOf, 0.8)
}

// FLAGMAP_ONLY=ar: only Argentina's departments are written again (ar/),
// and the provinces' file (a1/ar.json) given each province's key to them;
// every other file stays as it is.
if (process.env.FLAGMAP_ONLY === 'ar') {
  const rel = path.join(GEO_DIR, 'a1/ar.json')
  const a1 = JSON.parse(fs.readFileSync(rel, 'utf8'))
  for (const g of a1.objects.areas.geometries) {
    delete g.properties.k
    const k = arProvKey(g.properties.id)
    if (k) g.properties.k = k
  }
  fs.writeFileSync(rel, JSON.stringify(a1))
  fs.rmSync(path.join(GEO_DIR, 'ar'), { recursive: true, force: true })
  await writeArgentina()
  const v = Object.entries(sizes).filter(([k]) => k.startsWith('ar/d/')).map(([, b]) => b)
  const c = counts['Argentine departments']
  console.log(`Argentine departments: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  process.exit(0)
}

// ── the United Kingdom: its nations, counties and districts (uk.mjs) ─────────
const uk = await ukLevels({ project, node, hosted })
for (const list of [...uk.counties.values(), ...uk.districts.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
for (const n of uk.nations) if (n.flag) flagById.set(n.id, n.flag)
// FLAGMAP_ONLY=gb: only the UK's levels are written again (a1/gb, gb/); every
// other file stays as it is (the UK's outline on the first level is Natural
// Earth's, which uk.py fits its levels to).
if (process.env.FLAGMAP_ONLY === 'gb') {
  fs.rmSync(path.join(GEO_DIR, 'gb'), { recursive: true, force: true })
  for (const f of fs.existsSync(path.join(GEO_DIR, 'a2')) ? fs.readdirSync(path.join(GEO_DIR, 'a2')) : []) if (/^GB-/.test(f)) fs.rmSync(path.join(GEO_DIR, 'a2', f))
  sizes['a1/gb.json'] = write('a1/gb.json', fitted(BUDGET.a1, uk.nations.map(n => n.feature), 1.5, patchesOf(uk.nations), p => flagById.get(p.id) ?? null, { floor: true }))
  writeLevel('UK counties and council areas', 'gb/c', uk.counties, 0.8)
  writeLevel('English districts', 'gb/d', uk.districts, 0.8)
  console.log(`a1/gb.json ${(sizes['a1/gb.json'] / 1024).toFixed(1)} KB`)
  for (const [name, pre] of [['UK counties and council areas', 'gb/c/'], ['English districts', 'gb/d/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── the United States: counties, and their towns and cities ─────────────────
// Read first, then written: a county's file needs its towns (its patches).
const counties = await readShp(await censusFile('cb_2023_us_county_500k'))
const townsOf = new Map() // county GEOID → town and city nodes
{
  // us_towns.py cuts each county's level from the Census's county
  // subdivisions and incorporated places; a city inside a township is cut out
  // of it only when it has a flag (flags.json), so flags.mjs runs first.
  const isTownCounty = await usTownCounties()
  const states = STATE_FIPS.filter(st => st !== '11') // DC is its own last level
  const townCounties = counties.map(f => f.properties.GEOID).filter(id => states.includes(id.slice(0, 2)) && isTownCounty(id)).sort()
  const cousubs = states.filter(st => townCounties.some(id => id.startsWith(st)))
  for (const st of states) {
    await censusFile(`cb_2023_${st}_place_500k`)
    if (cousubs.includes(st)) await censusFile(`cb_2023_${st}_cousub_500k`)
  }
  const work = path.join(CACHE, 'us-towns')
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const flagged = Object.keys(manifest).filter(id => ['town', 'place'].includes(manifest[id].kind)).sort()
  fs.writeFileSync(path.join(work, 'in.json'), JSON.stringify({ cache: CACHE, states, mcd: townCounties, flagged, cousubs }))
  python('us_towns.py', work)
  for (const st of states) {
    const byCounty = JSON.parse(fs.readFileSync(path.join(work, 'out', `${st}.json`), 'utf8'))
    for (const [cid, areas] of Object.entries(byCounty)) {
      // Two areas of one name (Wisconsin's "Madison" city and town): the Census's full names.
      const seen = new Map()
      for (const a of areas) if (a.kind !== 'rest') { const n = a.kind === 'place' ? placeName(a.n) : a.n; seen.set(n, (seen.get(n) ?? 0) + 1) }
      const list = areas.map(a => {
        const g = project({ type: 'Feature', properties: {}, geometry: a.geometry }, true)
        const n = a.kind === 'place' ? placeName(a.n) : a.n
        g.properties = a.kind === 'rest' ? { id: a.id, n: a.n, r: 1 } : { id: a.id, n: seen.get(n) > 1 ? a.lsad : n }
        return node(g, a.kind === 'rest' ? null : hosted(a.id))
      }).sort((a, b) => byId(a.feature, b.feature))
      // A county that is one city (Philadelphia, San Francisco) goes down to it only for its flag
      // (New England's every county goes down to its towns, Nantucket's one too, as it always has).
      const towns = list.filter(n => !n.feature.properties.r)
      if (list.length > 1 || towns[0]?.flag || TOWN_STATES.includes(st)) townsOf.set(cid, list)
    }
  }
}
const countiesOf = new Map() // state FIPS → county nodes
for (const st of STATE_FIPS) {
  if (st === '11') continue // DC is its own last level
  countiesOf.set(st, counties.filter(f => f.properties.STATEFP === st)
    .sort((a, b) => a.properties.GEOID.localeCompare(b.properties.GEOID))
    .map(f => {
      const p = f.properties
      const g = project(f, true)
      g.properties = { id: p.GEOID, n: p.NAMELSAD, k: townsOf.has(p.GEOID) ? `t/${p.GEOID}` : undefined }
      return node(g, hosted(p.GEOID), townsOf.get(p.GEOID) ?? [])
    }))
}
for (const list of [...countiesOf.values(), ...townsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// FLAGMAP_ONLY=us: only the US's counties and towns are written again (c/, t/);
// every other file stays as it is, so none of the other countries' sources is
// downloaded. (The states' file has no patches: every state has a flag.)
if (process.env.FLAGMAP_ONLY === 'us') {
  for (const dir of ['c', 't']) fs.rmSync(path.join(GEO_DIR, dir), { recursive: true, force: true })
  writeLevel('counties', 'c', countiesOf, 0.7)
  writeLevel('towns', 't', townsOf, 0.8)
  for (const [name, pre] of [['counties', 'c/'], ['towns', 't/']]) {
    const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, b]) => b)
    const c = counts[name]
    console.log(`${name}: ${v.length} files, ${(v.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} KB (largest ${(Math.max(...v) / 1024).toFixed(1)} KB); ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
  }
  process.exit(0)
}

// ── Canada: census divisions and subdivisions ───────────────────────────────
const subdivisionsOf = new Map() // CDUID → subdivision nodes
for (const f of (await statcanFeatures('subdivisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.CSDUID, n: p.CSDNAME }
  if (!subdivisionsOf.has(p.CDUID)) subdivisionsOf.set(p.CDUID, [])
  subdivisionsOf.get(p.CDUID).push(node(g, hosted(g.properties.id)))
}
for (const list of subdivisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
const divisionsOf = new Map() // PRUID → division nodes
for (const f of (await statcanFeatures('divisions')).filter(f => f.geometry)) {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.CDUID, n: p.CDNAME, k: subdivisionsOf.has(p.CDUID) ? `ca/s/${p.CDUID}` : undefined }
  if (!divisionsOf.has(p.PRUID)) divisionsOf.set(p.PRUID, [])
  divisionsOf.get(p.PRUID).push(node(g, hosted(g.properties.id), subdivisionsOf.get(p.CDUID) ?? []))
}
for (const list of divisionsOf.values()) list.sort((a, b) => byId(a.feature, b.feature))
for (const list of [...divisionsOf.values(), ...subdivisionsOf.values()]) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

const provinceFiles = (await statcanFeatures('provinces')).filter(f => f.geometry)
const stateFiles = (await readShp(await censusFile('cb_2023_us_state_500k')))
  .filter(f => STATE_FIPS.includes(f.properties.STATEFP))
  .sort((a, b) => a.properties.STATEFP.localeCompare(b.properties.STATEFP))

// ── Brazil (IBGE), the Netherlands (CBS), Switzerland (swisstopo) and the rest (Natural Earth) ──
// conform.py fits Natural Earth's outlines to the Census's, IBGE's, CBS's and swisstopo's where they meet.
const ufs = await ibgeStates()
const meshes = new Map()
for (const uf of ufs) meshes.set(uf.id, await ibgeMesh(uf.id))
const cbsMunis = await cbsLayer('gemeente')
const cbsProvinces = await cbsLayer('provincie')
// Switzerland's own territories (Liechtenstein's and the German and Italian enclaves are left out).
const swiss = (await swissTerritories()).filter(f => f.geometry && f.properties.ICC === 'CH')
/** Lakes no municipality takes (Kantonsgebiet named for its lake): water. */
const swissLake = p => p.OBJEKTART === 'Kantonsgebiet' && /see\b|^lac |^lago /i.test(p.NAME)
const neRows = async name => (await readShapefile(await naturalEarth(name))).map(f => ({ ...trimmed(f.properties), geometry: f.geometry }))
// Only the map's units' rows are kept (Natural Earth's world is big). The
// disputed areas a unit is made of (asia.mjs: the Golan Heights) are found by their own code (BRK_A3).
const disputedRows = (await neRows(NE.disputed)).map(r => ({ ...r, GU_A3: r.BRK_A3 }))
const unitRows = [...(await neRows(NE.units)), ...disputedRows].filter(r => UNITS.some(u => u.gu.includes(r.GU_A3)))
const admin1All = worldAdmin1(await neRows(NE.admin1))
// A unit that crosses 180° (Russia, New Zealand, Fiji, Kiribati): its land west of 90°W is carried on east past 180°E.
// (Natural Earth cuts its land at ±180°, give or take a hair: the two edges are made one line, so the pieces join.)
const east = lon => { const x = lon < -90 ? lon + 360 : lon; return Math.abs(x - 180) < 1e-9 ? 180 : x }
const wrapEast = g => ({ type: 'MultiPolygon', coordinates: polysOf(g).map(poly => poly.map(r => r.map(([lon, lat]) => [east(lon), lat]))) })
for (const u of UNITS.filter(u => u.wrap)) {
  for (const r of unitRows) if (u.gu.includes(r.GU_A3)) r.geometry = wrapEast(r.geometry)
  for (const r of admin1All) if (r.unit === u.id) r.geometry = wrapEast(r.geometry)
}
/** Units drawn from a national office's divisions, not Natural Earth's. */
const OWN = Object.keys(NATIONAL)
// (OCHA's divisions have no shapes here: conform.py reads them from OCHA's files.)
const admin1Rows = admin1All.filter(r => !OWN.includes(r.unit) && !r.pcodes)
// Natural Earth's rows of the national offices' units: only their codes and Wikidata items (their flags).
const ownAdmin1 = admin1All.filter(r => OWN.includes(r.unit)).map(({ geometry, ...r }) => r)
const brAdmin1 = ownAdmin1.filter(r => r.unit === 'br')
const CONFORM = path.join(CACHE, 'conform')
fs.rmSync(CONFORM, { recursive: true, force: true })
fs.mkdirSync(path.join(CONFORM, 'br'), { recursive: true })
const fc = features => JSON.stringify({ type: 'FeatureCollection', features })
const merged = geoms => ({ type: 'MultiPolygon', coordinates: geoms.flatMap(polysOf) })
fs.writeFileSync(path.join(CONFORM, 'units.geojson'), fc(UNITS.filter(u => !OWN.includes(u.id)).map(u => {
  const parts = unitRows.filter(r => u.gu.includes(r.GU_A3))
  if (!parts.length) throw new Error(`no Natural Earth unit for ${u.id} (${u.gu})`)
  // (OCHA's divisions whole, `cod.outline`: no land of Natural Earth's outline to share out.)
  const cod = !!u.cod && !u.cod.outline
  return { type: 'Feature', properties: { id: u.id, add: u.add ?? null, cut: u.cut ?? null, fill: !!u.fill || cod, share: cod, take: u.take ?? null }, geometry: merged(parts.map(r => r.geometry)) }
})))
fs.writeFileSync(path.join(CONFORM, 'admin1.geojson'), fc(admin1Rows.map(r => ({
  type: 'Feature', properties: { id: r.id, unit: r.unit, name: r.name, name_en: r.name_en || null, region: r.region, merge: r.merge }, geometry: r.geometry,
}))))
fs.writeFileSync(path.join(CONFORM, 'us.geojson'), fc(stateFiles.map(f => ({ type: 'Feature', properties: { id: f.properties.STATEFP }, geometry: f.geometry }))))
fs.writeFileSync(path.join(CONFORM, 'ca.geojson'), fc(provinceFiles.map(f => ({ type: 'Feature', properties: {}, geometry: f.geometry }))))
for (const [uf, mesh] of meshes) fs.writeFileSync(path.join(CONFORM, 'br', `${uf}.geojson`), JSON.stringify(mesh))
fs.writeFileSync(path.join(CONFORM, 'nl.geojson'), fc(cbsMunis.map(f => ({ type: 'Feature', properties: { id: f.properties.statcode }, geometry: f.geometry }))))
fs.writeFileSync(path.join(CONFORM, 'nl-provinces.geojson'), fc(cbsProvinces.map(f => ({ type: 'Feature', properties: { id: f.properties.statcode }, geometry: f.geometry }))))
const cod = []
for (const u of UNITS.filter(u => u.cod)) {
  cod.push({ unit: u.id, file: await hdxFile(u.cod), layer: u.cod.layer, inner: u.cod.inner ?? null, simplify: u.cod.simplify ?? null, level: u.cod.level, wrap: !!u.wrap, outline: !!u.cod.outline,
    rows: admin1All.filter(r => r.unit === u.id && r.pcodes).map(r => ({ id: r.id, name: r.name, region: r.region, pcodes: r.pcodes })) })
}
fs.writeFileSync(path.join(CONFORM, 'cod.json'), JSON.stringify(cod))
fs.writeFileSync(path.join(CONFORM, 'ch.geojson'), fc(swiss.map(f => ({
  type: 'Feature', properties: { id: 'ch' + f.properties.BFS_NUMMER, canton: f.properties.KANTONSNUM, water: swissLake(f.properties) }, geometry: f.geometry,
}))))
unitRows.length = admin1All.length = admin1Rows.length = 0 // done with Natural Earth's own shapes
python('conform.py', CONFORM)
const conformed = name => JSON.parse(fs.readFileSync(path.join(CONFORM, 'out', `${name}.geojson`), 'utf8')).features
// Japan (MLIT): its municipalities, prefectures and outline, as japan.py writes them.
const JAPAN = await japanFiles()
const japan = name => JSON.parse(fs.readFileSync(path.join(JAPAN, `${name}.geojson`), 'utf8')).features

// ── Brazil: municipalities, then states ─────────────────────────────────────
const muniName = new Map((await ibgeMunicipalities()).map(m => [m.id, m.nome]))
const municipalitiesOf = new Map() // UF code → municipality nodes
for (const [uf, mesh] of meshes) {
  const list = mesh.features.map(f => {
    const code = String(f.properties.codarea)
    const g = project(f)
    g.properties = { id: 'br' + code, n: muniName.get(code) ?? code }
    return node(g, hosted(g.properties.id))
  }).sort((a, b) => byId(a.feature, b.feature))
  municipalitiesOf.set(uf, list)
  for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
}

// ── the Netherlands (CBS) and Switzerland (swisstopo): municipalities ──────
/** CBS's province codes → ISO 3166-2. */
const NL_PROVINCE = { PV20: 'GR', PV21: 'FR', PV22: 'DR', PV23: 'OV', PV24: 'FL', PV25: 'GE', PV26: 'UT', PV27: 'NH', PV28: 'ZH', PV29: 'ZE', PV30: 'NB', PV31: 'LI' }
const nlMembers = JSON.parse(fs.readFileSync(path.join(CONFORM, 'out', 'nl-members.json'), 'utf8'))
const nlMunicipalitiesOf = new Map() // province code ("NH") → municipality nodes
for (const f of cbsMunis) {
  const code = f.properties.statcode.replace(/^GM/, '')
  const g = project(f)
  g.properties = { id: 'nl' + code, n: f.properties.statnaam }
  const pv = NL_PROVINCE[nlMembers[f.properties.statcode]]
  if (!nlMunicipalitiesOf.has(pv)) nlMunicipalitiesOf.set(pv, [])
  nlMunicipalitiesOf.get(pv).push(node(g, hosted(g.properties.id)))
}
/** The Swiss cantons by number (swisstopo's KANTONSNUM): ISO code and official name. */
const CH_CANTON = [null, ['ZH', 'Zürich'], ['BE', 'Bern'], ['LU', 'Luzern'], ['UR', 'Uri'], ['SZ', 'Schwyz'], ['OW', 'Obwalden'],
  ['NW', 'Nidwalden'], ['GL', 'Glarus'], ['ZG', 'Zug'], ['FR', 'Fribourg'], ['SO', 'Solothurn'], ['BS', 'Basel-Stadt'],
  ['BL', 'Basel-Landschaft'], ['SH', 'Schaffhausen'], ['AR', 'Appenzell Ausserrhoden'], ['AI', 'Appenzell Innerrhoden'],
  ['SG', 'St. Gallen'], ['GR', 'Graubünden'], ['AG', 'Aargau'], ['TG', 'Thurgau'], ['TI', 'Ticino'], ['VD', 'Vaud'],
  ['VS', 'Valais'], ['NE', 'Neuchâtel'], ['GE', 'Genève'], ['JU', 'Jura']]
const chMunicipalitiesOf = new Map() // canton code ("ZH") → municipality nodes
{
  const parts = new Map() // id → { props, geoms }: a municipality in several pieces is one area
  for (const f of swiss) {
    if (swissLake(f.properties)) continue
    const id = 'ch' + f.properties.BFS_NUMMER
    if (!parts.has(id)) parts.set(id, { p: f.properties, geoms: [] })
    parts.get(id).geoms.push(f.geometry)
  }
  for (const [id, { p, geoms }] of parts) {
    const g = project({ type: 'Feature', properties: {}, geometry: merged(geoms) })
    g.properties = { id, n: p.NAME }
    const ct = CH_CANTON[p.KANTONSNUM][0]
    if (!chMunicipalitiesOf.has(ct)) chMunicipalitiesOf.set(ct, [])
    chMunicipalitiesOf.get(ct).push(node(g, hosted(id)))
  }
}
// Japan: each municipality ("jp13101"), named in English where Wikidata has
// its name (scripts/flagmap/names-jp.json, from flags.mjs), else in Japanese.
const JP_NAMES = path.join(ROOT, 'scripts/flagmap/names-jp.json')
const jpName = fs.existsSync(JP_NAMES) ? JSON.parse(fs.readFileSync(JP_NAMES, 'utf8')) : {}
const jpMunicipalitiesOf = new Map() // prefecture code ("13") → municipality nodes
for (const f of japan('municipalities')) {
  const { code, pref, name } = f.properties
  const g = project(f)
  g.properties = { id: 'jp' + code, n: jpName[code] ?? name }
  if (!jpMunicipalitiesOf.has(pref)) jpMunicipalitiesOf.set(pref, [])
  jpMunicipalitiesOf.get(pref).push(node(g, hosted(g.properties.id)))
}
for (const m of [nlMunicipalitiesOf, chMunicipalitiesOf, jpMunicipalitiesOf]) for (const list of m.values()) {
  list.sort((a, b) => byId(a.feature, b.feature))
  for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
}

/** A division's names: `n` official (in English for a unit marked `english`:
 *  the app's English name, else Natural Earth's), `en` its English name in
 *  the app's own lists when it's there (the key its translations are found by). */
function names(id, official, unit = null, english = null) {
  const en = appName.get(APP_CODE[id] ?? id.toLowerCase())
  const n = RENAMED[id] ?? (unit?.english ? en ?? english ?? official : official)
  return en ? { n, en } : { n }
}

// ── every country's first-level divisions ───────────────────────────────────
/** Unit id → its division nodes (only for units with more than one division). */
const divisionsByUnit = new Map()
// The US: states (Census), with the app's state flags; Canada: provinces and territories.
const stateFeatures = stateFiles.map(f => {
  const p = f.properties
  const g = project(f, true)
  g.properties = { id: p.STATEFP, n: p.NAME, k: p.STATEFP === '11' ? undefined : `c/${p.STATEFP}` }
  return g
})
for (const s of stateFeatures) if (!stateFlag.has(s.properties.n)) throw new Error(`no state flag: ${s.properties.n}`)
divisionsByUnit.set('us', stateFeatures.map(g => node(g, stateFlag.get(g.properties.n), countiesOf.get(g.properties.id) ?? [])))
const provinceFeatures = provinceFiles.map(f => {
  const p = f.properties
  const g = project(f)
  g.properties = { id: 'ca' + p.PRUID, n: p.PRENAME, k: divisionsOf.has(p.PRUID) ? `ca/d/${p.PRUID}` : undefined }
  return g
}).sort(byId)
if (provinceFeatures.length !== 13) throw new Error(`${provinceFeatures.length} provinces and territories, not 13`)
for (const s of provinceFeatures) if (!provinceFlag.has(s.properties.n)) throw new Error(`no province flag: ${s.properties.n}`)
divisionsByUnit.set('ca', provinceFeatures.map(g => node(g, provinceFlag.get(g.properties.n), divisionsOf.get(g.properties.id.slice(2)) ?? [])))
// Brazil: its states (the union of their IBGE municipalities), named by IBGE, flagged through Natural Earth's items.
const brStates = conformed('br-states').map(f => {
  const uf = ufs.find(u => String(u.id) === String(f.properties.uf))
  const row = brAdmin1.find(r => r.iso_3166_2 === `BR-${uf.sigla}`)
  if (!row) throw new Error(`no Natural Earth row for BR-${uf.sigla}`)
  const kids = municipalitiesOf.get(uf.id)
  const g = project(f)
  g.properties = { id: row.id, ...names(row.id, uf.nome), k: kids.length > 1 ? `br/m/${uf.id}` : undefined }
  return node(g, hosted(row.id), kids.length > 1 ? kids : [])
}).sort((a, b) => byId(a.feature, b.feature))
divisionsByUnit.set('br', brStates)
// The Netherlands and Switzerland: provinces and cantons (the union of their
// municipalities), flagged through Natural Earth's items, found by ISO code.
const ownRow = iso => ownAdmin1.find(r => r.iso_3166_2 === iso) ?? null
divisionsByUnit.set('nl', conformed('nl-provinces').map(f => {
  const pv = NL_PROVINCE[f.properties.id]
  const id = `NL-${pv}`
  if (!ownRow(id)) throw new Error(`no Natural Earth row for ${id}`)
  const kids = nlMunicipalitiesOf.get(pv) ?? []
  const g = project(f)
  g.properties = { id, ...names(id, cbsProvinces.find(x => x.properties.statcode === f.properties.id).properties.statnaam), k: `nl/m/${pv}` }
  return node(g, hosted(id), kids)
}).sort((a, b) => byId(a.feature, b.feature)))
divisionsByUnit.set('ch', conformed('ch-cantons').map(f => {
  const [ct, name] = CH_CANTON[f.properties.canton]
  const id = `CH-${ct}`
  if (!ownRow(id)) throw new Error(`no Natural Earth row for ${id}`)
  const kids = chMunicipalitiesOf.get(ct) ?? []
  const g = project(f)
  g.properties = { id, ...names(id, name), k: kids.length > 1 ? `ch/m/${ct}` : undefined }
  return node(g, hosted(id), kids.length > 1 ? kids : [])
}).sort((a, b) => byId(a.feature, b.feature)))
// Japan: its 47 prefectures (the union of their MLIT municipalities), flagged
// through Natural Earth's items, found by ISO code, each a tap away from its municipalities.
divisionsByUnit.set('gb', uk.nations) // (uk.mjs: its nations, from the ONS's districts)
divisionsByUnit.set('jp', japan('prefectures').map(f => {
  const pref = f.properties.pref
  const id = `JP-${pref}`
  const row = ownRow(id)
  if (!row) throw new Error(`no Natural Earth row for ${id}`)
  const kids = jpMunicipalitiesOf.get(pref) ?? []
  const g = project(f)
  g.properties = { id, ...names(id, row.name), k: kids.length > 1 ? `jp/m/${pref}` : undefined }
  return node(g, hosted(id), kids.length > 1 ? kids : [])
}).sort((a, b) => byId(a.feature, b.feature)))
// Everyone else: Natural Earth's divisions, as fitted, and the regions dissolved from them.
const admin1Out = conformed('admin1')
const regionsOut = conformed('regions')
const regionKids = new Map() // region id → its division nodes (the level below)
for (const u of UNITS) {
  if (divisionsByUnit.has(u.id)) continue
  const rows = admin1Out.filter(f => f.properties.unit === u.id)
  const rowNode = f => {
    const g = project(f)
    // (A German state's districts are read once a1/de.json is written: germanyLevels.)
    // (A Mexican state's municipalities likewise, once a1/mx.json is written: mexicoLevels.)
    // (An Austrian state's districts likewise, once a1/at.json is written: writeAustria.)
    // (A Polish voivodeship's powiaty likewise, once a1/pl.json is written: polandLevels.)
    // (A Colombian department's municipalities likewise, once a1/co.json is written: writeColombia.)
    const k = u.id === 'de' ? deStateKey(f.properties.id) : u.id === 'mx' ? mxStateKey(f.properties.id) : u.id === 'at' ? atStateKey(f.properties.id) : u.id === 'pl' ? plVoivodeshipKey(f.properties.id)
      : u.id === 'co' ? coDeptKey(f.properties.id) : u.id === 'ar' ? arProvKey(f.properties.id) : undefined
    g.properties = { id: f.properties.id, ...names(f.properties.id, f.properties.name, u, f.properties.name_en), ...(k ? { k } : {}) }
    return node(g, hosted(f.properties.id))
  }
  const list = rows.filter(f => !f.properties.region).map(rowNode)
  for (const f of regionsOut.filter(r => r.properties.unit === u.id)) {
    const id = f.properties.id
    const kids = u.sub === false ? [] : rows.filter(r => r.properties.region === id).map(rowNode).sort((a, b) => byId(a.feature, b.feature))
    const g = project(f)
    g.properties = { id, ...names(id, u.regions.names[id], u), k: kids.length > 1 ? `a2/${id}` : undefined }
    if (kids.length > 1) regionKids.set(id, kids)
    list.push(node(g, hosted(id), kids.length > 1 ? kids : []))
  }
  list.sort((a, b) => byId(a.feature, b.feature))
  if (list.length > 1) divisionsByUnit.set(u.id, list)
}
// Spain: each province a tap away from its municipalities (spain.mjs), the
// IGN's, fitted to the provinces as conform.py drew them.
const es = await esLevels({ project, node, hosted, provinces: admin1Out.filter(f => f.properties.unit === 'es') })
esAttach(es, divisionsByUnit.get('es'), regionKids, new Map(admin1Out.filter(f => f.properties.unit === 'es').map(f => [f.properties.region, f.properties.id])))
for (const list of es.municipalitiesOf.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
for (const [unit, list] of divisionsByUnit) if (unit !== 'us' && unit !== 'ca') for (const n of list) if (n.flag) flagById.set(n.id, n.flag)
for (const list of regionKids.values()) for (const n of list) if (n.flag) flagById.set(n.id, n.flag)

// Everything is read; the output starts afresh, so no file outlives its area.
fs.rmSync(GEO_DIR, { recursive: true, force: true })
const levelFlag = unit => p => (unit === 'us' && /^\d\d$/.test(p.id) ? stateFlag.get(p.n) : unit === 'ca' && /^ca\d\d$/.test(p.id) ? provinceFlag.get(p.n) : flagById.get(p.id)) ?? null
for (const [unit, list] of divisionsByUnit) {
  const rel = `a1/${unit}.json`
  sizes[rel] = write(rel, fitted(BUDGET[rel] ?? BUDGET.a1, list.map(n => n.feature), 1.5, patchesOf(list), levelFlag(unit), { floor: true }))
}

// ── the first level: the countries and territories ──────────────────────────
// The US in three parts (the lower 48, Alaska, Hawaii), so each part's
// islands are grouped on their own; it, Canada, Brazil, the Netherlands,
// Switzerland and Japan are the union of their divisions (conform.py,
// japan.py); the rest as fitted.
const nations = [...conformed('nations'), ...japan('nation')]
const nation = (id, part) => {
  const f = nations.find(x => x.properties.id === id && (!part || x.properties.part === part))
  const g = project(f, id === 'us')
  g.properties = { id, n: UNITS.find(u => u.id === id).name, k: `a1/${id}` }
  return g
}
const lower48 = nation('us', 'lower48'), alaska = nation('us', 'alaska')
const countryFeatures = []
const unitsOut = conformed('units')
for (const u of UNITS) {
  const k = divisionsByUnit.has(u.id) ? `a1/${u.id}` : undefined
  if (u.id === 'us') countryFeatures.push(lower48, alaska, nation('us', 'hawaii'))
  else if (OWN.includes(u.id)) countryFeatures.push(nation(u.id))
  else {
    const f = unitsOut.find(x => x.properties.id === u.id)
    const g = project(f)
    g.properties = { id: u.id, n: u.name, ...(k ? { k } : {}) }
    countryFeatures.push(g)
  }
}
const countryNodes = UNITS.map(u => ({ id: u.id, flag: u.flag ? hosted(u.id) : null, kids: divisionsByUnit.get(u.id) ?? [], feature: countryFeatures.find(f => f.properties.id === u.id) }))
for (const n of countryNodes) if (UNITS.find(u => u.id === n.id).flag && !n.flag) {
  if (!process.env.FLAGMAP_DRAFT) throw new Error(`no flag in flags.json for ${n.id}: run flags.mjs`)
  process.stderr.write(`draft: no flag in flags.json for ${n.id}\n`)
}
const countryFlag = id => countryNodes.find(n => n.id === id)?.flag ?? null
// The first level is simplified by the world's width as it was before Oceania
// (4,743 map units, the Northwestern Hawaiian Islands to Chukotka): the atolls
// strewn to either edge of the map, Kiribati's Line Islands past 180°, widen
// its box by a fifth, which would otherwise coarsen every coast and count
// mid-sized countries (Greece, Cuba) among the small ones kept finer (build → `span`).
const WORLD_SPAN = 4743
// (From the detail it had before Oceania, 0.32, a little less each try: the
// most that fits. Its coasts give way, not its islands: Socotra and Mallorca
// stay, as they were (`specks`).)
sizes['countries.json'] = write('countries.json', fitted(BUDGET['countries.json'], countryFeatures, 0.32, patchesOf(countryNodes),
  p => (/^[a-z]{2}$/.test(p.id) ? countryFlag(p.id) : flagById.get(p.id)) ?? null,
  { floor: true, maxQ: 1e6, step: 0.96, maxTries: 27, log: 'countries.json', span: WORLD_SPAN, specks: 0.32 }))

// The Play tile's art: the world as coarse outlines, each landmass with its
// own country's flag, as the map draws them (a flag of stripes stretched to fill
// the main body, any other covering it in its own proportions; the tile fills
// land past the flag with its edges, as the map's clamped texture does). The islands too small to see at
// that size are left out, and so are Hawaii and the far Aleutians and
// anything east of where 180°E meets the equator (cut along that line of the
// map), which would only make the tile wider, and Antarctica, which has no
// flag and would only make it taller.
{
  const s = 0.16 // map units → poster units
  const farWest = equalEarth(-170, 52)[0]
  const farEast = equalEarth(180, 0)[0]
  /** A ring cut to the map west of x = farEast (Sutherland–Hodgman, one edge). */
  const westOf = r => {
    const out = []
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length]
      const ain = a[0] <= farEast, bin = b[0] <= farEast
      if (ain) out.push(a)
      if (ain !== bin) { const k = (farEast - a[0]) / (b[0] - a[0]); out.push([farEast, a[1] + k * (b[1] - a[1])]) }
    }
    if (out.length && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) out.push(out[0])
    return out
  }
  const scaled = f => ({ ...f, geometry: { type: 'MultiPolygon', coordinates: polysOf(f.geometry)
    .filter(poly => poly[0].some(([x]) => x > farWest))
    .map(poly => poly.map(westOf).filter(r => r.length >= 4))
    .filter(poly => poly.length)
    .map(poly => poly.map(r => r.map(([x, y]) => [x * s, y * s]))) } })
  const shown = countryFeatures.filter(f => f === lower48 || f === alaska || (f.properties.id !== 'us' && f.properties.id !== 'aq')).map(scaled).filter(f => f.geometry.coordinates.length)
  let t = topology({ a: { type: 'FeatureCollection', features: shown } }, 1e5)
  t = presimplify(t)
  t = simplify(t, 36)
  t = filter(t, ring => Math.abs(planarRingArea(feature(t, { type: 'Polygon', arcs: [ring] }).geometry.coordinates[0])) >= 60)
  const feats = feature(t, t.objects.a).features.filter(f => f.geometry)
  const b = bboxOf(feats)
  const pt = ([x, y]) => `${Math.round(x - b[0])} ${Math.round(y - b[1])}`
  const parts = []
  for (const f of feats) {
    const flag = countryFlag(f.properties.id)
    if (!flag) continue
    const polys = polysOf(f.geometry)
    const { groups, rects } = flagPlacement(polys, flag.file, flag.w / flag.h, 0.03)
    rects.forEach((r, gi) => {
      const ring = r => 'M' + r.map(pt).filter((v, k, a) => v !== a[k - 1]).join('L') + 'Z'
      const d = polys.filter((_, j) => groups[j] === gi).map(p => p.map(ring).join('')).join('')
      parts.push({ flag: '/' + flag.file, d, rect: [r[0] - b[0], r[1] - b[1], r[2], r[3]].map(v => Math.round(v * 10) / 10) })
    })
  }
  const vb = `0 0 ${Math.ceil(b[2] - b[0])} ${Math.ceil(b[3] - b[1])}`
  fs.writeFileSync(path.join(ROOT, 'src/data/flagMapPoster.ts'),
    `// The world (the Americas, Europe, Africa, Asia and Oceania) in outline for Flag Map's tile on Play\n` +
    `// (components/GamePoster.tsx). Written by scripts/flagmap/geo.mjs from the map's own first level\n` +
    `// (Natural Earth, the Census Bureau, Statistics Canada, IBGE, CBS, swisstopo and MLIT), each country in its own flag.\n` +
    `export const FLAG_MAP_VIEWBOX = "${vb}"\n` +
    `/** Each landmass: its country's flag (a file under public/), its outline and where the flag sits (x, y, width, height; its edges fill any land past it). */\n` +
    `export const FLAG_MAP_PARTS: { flag: string; d: string; rect: [number, number, number, number] }[] = [\n` +
    parts.map(p => `  { flag: "${p.flag}", rect: [${p.rect.join(', ')}], d: "${p.d}" },\n`).join('') + `]\n`)
}

// ── deeper levels: written ──────────────────────────────────────────────────
/** Writes one level's file per parent; counts its areas, flags and patches. */
// (`floor`: keep small areas in proportion to their own size: Tokyo's wards beside the Ogasawara Islands.)
function writeLevel(name, dir, parents, detail, floor = false) {
  const c = counts[name] = { files: 0, areas: 0, flags: 0, patches: 0 }
  for (const [id, list] of parents) {
    if (list.length < 2 && dir === 'br/m') continue // a state that is one municipality (the Federal District) is the last level
    const topo = fitted(BUDGET[dir], list.map(n => n.feature), detail, patchesOf(list), p => flagById.get(p.id) ?? null, { maxTries: dir === 'br/m' || dir === 'mx/m' || dir === 'fr/c' || dir === 't' ? 8 : 5, floor })
    c.files++
    c.areas += list.length
    c.flags += topo.objects.areas.geometries.filter(g => g.properties.f).length
    c.patches += topo.objects.patches?.geometries.length ?? 0
    sizes[`${dir}/${id}.json`] = write(`${dir}/${id}.json`, topo)
  }
}
writeLevel('counties', 'c', countiesOf, 0.7)
writeLevel('towns', 't', townsOf, 0.8)
writeLevel('census divisions', 'ca/d', divisionsOf, 0.7)
writeLevel('census subdivisions', 'ca/s', subdivisionsOf, 0.8)
writeLevel('Brazilian municipalities', 'br/m', municipalitiesOf, 0.7)
writeLevel('regions\' divisions', 'a2', regionKids, 0.9)
writeLevel('Dutch municipalities', 'nl/m', nlMunicipalitiesOf, 0.8)
writeLevel('Swiss municipalities', 'ch/m', new Map([...chMunicipalitiesOf].filter(([, l]) => l.length > 1)), 0.8)
writeLevel('Japanese municipalities', 'jp/m', jpMunicipalitiesOf, 0.8, true)
writeLevel('UK counties and council areas', 'gb/c', uk.counties, 0.8)
writeLevel('English districts', 'gb/d', uk.districts, 0.8)
writeGermany(await germanyLevels())
writeMexico(await mexicoLevels())
writeLevel('Spanish municipalities', 'es/m', es.municipalitiesOf, 0.8)
writeFrance(await franceLevels())
await writeAustria()
writePoland(await polandLevels())
await writeColombia()
writePortugal(await portugalLevels())
await writeArgentina()
writeItaly(await italyLevels())

const total = Object.values(sizes).reduce((a, b) => a + b, 0)
const kb = n => `${(n / 1024).toFixed(1)} KB`
console.log(`countries.json ${kb(sizes['countries.json'])}, a1/us.json ${kb(sizes['a1/us.json'])}, a1/ca.json ${kb(sizes['a1/ca.json'])}, a1/br.json ${kb(sizes['a1/br.json'])}`)
const group = pre => { const v = Object.entries(sizes).filter(([k]) => k.startsWith(pre)).map(([, s]) => s); return `${v.length} files, ${kb(v.reduce((a, b) => a + b, 0))} (largest ${kb(Math.max(...v))})` }
console.log(`first-level divisions: ${group('a1/')}`)
for (const [unit, list] of divisionsByUnit) {
  const flags = list.filter(n => levelFlag(unit)(n.feature.properties)).length
  console.log(`  ${unit}: ${list.length} divisions, ${flags} with a flag`)
}
for (const [name, pre] of [['counties', 'c/'], ['towns', 't/'], ['census divisions', 'ca/d/'], ['census subdivisions', 'ca/s/'], ['Brazilian municipalities', 'br/m/'],
  ['regions\' divisions', 'a2/'], ['Dutch municipalities', 'nl/m/'], ['Swiss municipalities', 'ch/m/'], ['Japanese municipalities', 'jp/m/'],
  ['UK counties and council areas', 'gb/c/'], ['English districts', 'gb/d/'],
  ['German districts', 'de/k/'], ['German municipalities', 'de/g/'], ['Mexican municipalities', 'mx/m/'], ['Spanish municipalities', 'es/m/'], ['French communes', 'fr/c/'],
  ['Austrian districts', 'at/b/'], ['Austrian municipalities', 'at/g/'],
  ['Polish powiaty', 'pl/p/'], ['Polish gminy', 'pl/g/'], ['Colombian municipalities', 'co/m/'],
  ['Portuguese municipalities', 'pt/m/'], ['Portuguese parishes', 'pt/f/'], ['Argentine departments', 'ar/d/'],
  ['Italian comuni', 'it/c/']]) {
  const c = counts[name]
  console.log(`${name}: ${group(pre)}; ${c.flags} of ${c.areas} with a flag; ${c.patches} flagged areas below showing through`)
}
console.log(`total ${kb(total)}`)

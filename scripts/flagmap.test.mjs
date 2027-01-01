// Flag Map (components/FlagMapScreen.tsx): matching Census, Statistics
// Canada, Natural Earth, IBGE, CBS, swisstopo, BKG, INEGI, OCHA and MLIT areas to their Wikidata flags
// (scripts/flagmap/match.mjs), the projection, where each flag is glued, and
// the data the screen loads (public/flagmap/, written by
// scripts/flagmap/flags.mjs and geo.mjs).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { feature } from 'topojson-client'
import {
  gnisKey, fips55Key, sgcKey, ibgeKey, cbsKey, bfsKey, isoKey, qid, commonsFile, usableFile, buildIndex, pickFlag, matchCounty, matchTown, matchPlace, placeName, matchStatcan,
  matchWikidata, matchIbge, matchIso, matchCbs, matchBfs, matchDantai, dantaiKey, agsKey, krsKey, matchAgs, matchKrs, inegiKey, inegiLocalityKey, matchInegi, inseeKey, matchInsee, WRONG_FLAG, ringBox, landmassGroups, flagPlacement, parseFilePage, licenceOf, flagPatches,
  parsePrj, lccInverse, lv95Inverse, equalEarth, infoboxFlag, indexWikipedia, matchStatcanWikipedia, resolveAlts, canadaWanted,
} from './flagmap/match.mjs'
import { LEAVE_AT, leaveBase, leavesLevel, zoomFloor, isMouseWheel } from '../src/flagmap/zoom.ts'
import { fitOf, fitRect, flagRects, mainBox } from '../src/flagmap/fit.ts'
import { bandOf } from '../src/flagmap/bands.ts'
import { eeForward, eeInverse, toSphere, mapToSphere, pick, turnTo, wrap, rotation, rotate, onCut, projectionFor, PROJECTION_KEY, localForward, localInverse, localOf, globeFlagRects, layerFrame, eeScale, capsMeet, MAX_EDGE, MAX_CHORD, MAP_SCALE } from '../src/flagmap/globe.ts'
import { buildLayer } from '../src/flagmap/build.ts'
import { makeGrid, hitGlobe } from '../src/flagmap/hit.ts'
import earcut from 'earcut'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
const GEO = path.join(ROOT, 'public/flagmap/geo')
const geo = rel => JSON.parse(fs.readFileSync(path.join(GEO, rel), 'utf8'))
const MANIFEST = JSON.parse(read('scripts/flagmap/flags.json'))
const { TOWN_STATES, STATE_FIPS, imageSize } = await import('./flagmap/common.mjs')
const { UNITS } = await import('./flagmap/world.mjs')
const { AMERICAS } = await import('./flagmap/americas.mjs')
const { EUROPE } = await import('./flagmap/europe.mjs')
const { AFRICA, AFRICA_APP_CODE } = await import('./flagmap/africa.mjs')
const { ASIA, ASIA_APP_CODE } = await import('./flagmap/asia.mjs')
const { OCEANIA, OCEANIA_APP_CODE } = await import('./flagmap/oceania.mjs')
const { DE_STATES, germanDistrictName } = await import('./flagmap/germany.mjs')
const { MX_STATES, mexicanName, mxStateKey } = await import('./flagmap/mexico.mjs')
const { frDept, frDeptKey, frenchNames } = await import('./flagmap/france.mjs')
const { atDistrictName, atOwns, gkzKey } = await import('./flagmap/austria.mjs')
const { PL_VOIVODESHIPS, plCity, plVoivodeshipKey, powiatName, gminaNames, plOwns } = await import('./flagmap/poland.mjs')
const { CO_DEPTS, CO_ANM, coName, coDeptKey, coOwns, daneKey } = await import('./flagmap/colombia.mjs')
const { AR_PROVS, AR_ITEM, AR_LEFT_OUT, arKey, arProvKey, arOwns } = await import('./flagmap/argentina.mjs')
const { BE_PROVINCES, BE_MERGED, beOwns, beProvinceKey, beNames, fillBelgium } = await import('./flagmap/belgium.mjs')
const { itKey, itName, itOwns, istatKey, pickItalianFlag, IT_AOSTA } = await import('./flagmap/italy.mjs')
const { czOwns, czKey, czOkresName, czObecName, pickCzechFlag, czKrajKey } = await import('./flagmap/czechia.mjs')
// The levels below the first and their flags are the pipeline's working copy
// (scripts/flagmap/regions.mjs), not committed: they're on the region sites.
// Where they aren't here (CI, a fresh checkout), the tests that read them are
// skipped; publish-regions.mjs --pull brings them from the region checkouts.
const { haveWorkData } = await import('./flagmap/regions.mjs')
const { configFlagFiles, configCountries, readManifest } = await import('./flagmap/country.mjs')
const BUILT_FROM_CONFIG = configCountries() // (scripts/flagmap-country.test.mjs tests them)
/** The flags of the countries built from a config, by area id (each country's own countries/<cc>.flags.json). */
const CONFIG_FLAGS = Object.fromEntries(BUILT_FROM_CONFIG.flatMap(cc => Object.entries(readManifest(cc).flags)))
const NO_DATA = !haveWorkData() && 'no Flag Map data below the first level here (node --experimental-strip-types --import ./scripts/ts-resolve.mjs scripts/flagmap/publish-regions.mjs --pull)'
const dataTest = (name, fn) => test(name, { skip: NO_DATA }, fn)

const FP = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
/** A division's or region's id: its ISO 3166-2 code, Natural Earth's own code, or OCHA's p-code. */
const DIVISION_ID = /^[A-Z]{2}-[A-Z0-9]{1,3}$|^[A-Z]{3}(-\d+)?$|^[A-Z]{2}\d{1,6}$/
const row = (kind, item, id, file, rank = 'http://wikiba.se/ontology#NormalRank') => ({ kind, item, id, flag: FP + encodeURIComponent(file), rank })

test('identifiers compare the way Census and Wikidata write them', () => {
  assert.equal(gnisKey('00619396'), '619396')
  assert.equal(gnisKey('619396'), '619396')
  assert.equal(gnisKey(''), '')
  assert.equal(fips55Key('25-11000'), '2511000')
  assert.equal(fips55Key('2507000'), '2507000')
  assert.equal(fips55Key('11000'), '', 'a bare place code is only unique inside its state')
  assert.equal(commonsFile(FP + 'Flag%20of%20Cambridge%2C%20Massachusetts.svg'), 'Flag of Cambridge, Massachusetts.svg')
  assert.equal(usableFile('Flags in Swansea, Massachusetts (cropped).jpg'), false)
  assert.equal(usableFile('Flag of Boston.svg'), true)
})

test('a county matches by FIPS first, then by GNIS; a town by GNIS, then FIPS 55', () => {
  const by = buildIndex([
    row('fips', 'Q1', '25017', 'Flag of Middlesex County.svg'),
    row('gnis', 'Q2', '606927', 'Flag of Barnstable County, Massachusetts.svg'),
    row('gnis', 'Q3', '619396', 'Flag of Cambridge, Massachusetts.svg'),
    row('f55', 'Q4', '25-44140', 'Flag of Needham, Massachusetts.jpg'),
    // A county with two items that disagree: no flag rather than a guess.
    row('fips', 'Q5', '25021', 'Flag A.svg'),
    row('fips', 'Q6', '25021', 'Flag B.svg'),
  ])
  assert.deepEqual(matchCounty({ GEOID: '25017', COUNTYNS: '00606935' }, by), { item: 'Q1', file: 'Flag of Middlesex County.svg', via: 'FIPS' })
  assert.deepEqual(matchCounty({ GEOID: '25001', COUNTYNS: '00606927' }, by), { item: 'Q2', file: 'Flag of Barnstable County, Massachusetts.svg', via: 'GNIS' })
  assert.equal(matchCounty({ GEOID: '25021', COUNTYNS: '00606937' }, by), null)
  assert.equal(matchCounty({ GEOID: '25003', COUNTYNS: '00606928' }, by), null)
  assert.deepEqual(matchTown({ STATEFP: '25', COUSUBFP: '11000', COUSUBNS: '00619396' }, by), { item: 'Q3', file: 'Flag of Cambridge, Massachusetts.svg', via: 'GNIS' })
  assert.deepEqual(matchTown({ STATEFP: '25', COUSUBFP: '44140', COUSUBNS: '00618325' }, by), { item: 'Q4', file: 'Flag of Needham, Massachusetts.jpg', via: 'FIPS 55' })
  // The same FIPS 55 code in another state is another place.
  assert.equal(matchTown({ STATEFP: '09', COUSUBFP: '44140', COUSUBNS: '00000001' }, by), null)
})

test('a Canadian division or subdivision matches by its Statistics Canada code', () => {
  assert.equal(sgcKey('3520005'), '3520005')
  assert.equal(sgcKey('2021A00053520005'), '3520005', 'a 2021 DGUID')
  assert.equal(sgcKey('35'), '35')
  assert.equal(sgcKey('123'), '', 'no level has 3 digits')
  const by = buildIndex([
    row('sgc', 'Q172', '3520', 'Flag of Toronto, Canada.svg'),
    row('sgc', 'Q340', '2466023', 'Flag of Montreal.svg'),
    row('sgc', 'Q1', '2466', 'Flag A.svg'),
    row('sgc', 'Q2', '2466', 'Flag B.svg'),
  ])
  assert.deepEqual(matchStatcan('3520', by), { item: 'Q172', file: 'Flag of Toronto, Canada.svg', via: 'SGC' })
  assert.deepEqual(matchStatcan('2466023', by), { item: 'Q340', file: 'Flag of Montreal.svg', via: 'SGC' })
  assert.equal(matchStatcan('2466', by), null, 'two items that disagree: no flag')
  assert.equal(matchStatcan('3520005', by), null, 'a division\'s code is not its city\'s')
})

test("a Wikipedia infobox's flag: only its flag parameter, never arms, seal or logo", () => {
  const en = '{{Short description|City}}\n{{Infobox settlement\n| name = Calgary\n| image_seal = Seal of X.svg\n| image_flag = Flag of Calgary (1983).svg <!-- old: Flag A.svg -->\n| image_shield = Coat of arms of Calgary.svg\n| caption = {{lang|fr|x}} [[A|b]]\n}}\nText [[File:Flag of Elsewhere.svg]].'
  assert.equal(infoboxFlag(en, 'en'), 'Flag of Calgary (1983).svg')
  assert.equal(infoboxFlag(en, 'fr'), '', 'the French parameter only in French')
  const fr = "{{Infobox Municipalité du Canada\n | nom = Lévis\n | blason = Armoiries de Lévis.svg\n | drapeau = [[Fichier:Flag_of_Levis.svg|120px]]\n | drapeau taille = 120px\n}}"
  assert.equal(infoboxFlag(fr, 'fr'), 'Flag of Levis.svg', 'a file link, underscores as spaces')
  assert.equal(infoboxFlag('{{Infobox Municipalité du Canada | drapeau = Logo Ville Rimouski.jpg }}', 'fr'), '', 'a logo is not a flag')
  assert.equal(infoboxFlag('{{Infobox settlement | image_flag = Coat of arms of X.svg }}', 'en'), '', 'nor are arms')
  assert.equal(infoboxFlag('{{Infobox settlement | image_flag = {{#property:P41}} }}', 'en'), '', 'only a file name')
  assert.equal(infoboxFlag('{{Infobox settlement | image_flag = }}', 'en'), '')
  assert.equal(infoboxFlag('No infobox. | image_flag = Flag of X.svg', 'en'), '')
  assert.equal(infoboxFlag('{{Infobox settlement | image_flag = flag of x.png }}', 'en'), 'Flag of x.png', "Commons' first letter is a capital")
})

test("Canada: Wikidata's flag first, else the place's own article's, only when there's no doubt", () => {
  const by = buildIndex([row('sgc', 'Q172', '3520', 'Flag of Toronto, Canada.svg'), row('sgc', 'Q340', '2466023', 'Flag of Montreal.svg')])
  const wiki = indexWikipedia([
    { item: 'Q340', id: '2466023', file: 'Other Montreal flag.svg', lang: 'en' },     // Wikidata's wins
    { item: 'Q36312', id: '4806016', file: 'Flag of Calgary (1983).svg', lang: 'en' },
    { item: 'Q1', id: '2425213', file: 'Flag of Levis.svg', lang: 'en' },
    { item: 'Q1', id: '2425213', file: 'Flag of Levis.svg', lang: 'fr' },
    { item: 'Q2', id: '2494068', file: 'Flag A.svg', lang: 'en' },
    { item: 'Q2', id: '2494068', file: 'Flag B.svg', lang: 'fr' },                  // the two articles disagree
    { item: 'Q3', id: '1209034', file: 'Flag C.svg', lang: 'en' },
    { item: 'Q4', id: '1209034', file: 'Flag C.svg', lang: 'en' },                  // two items, one code
    { item: 'Q5', id: '4811061', file: 'Shared.svg', lang: 'en' },
    { item: 'Q6', id: '4811062', file: 'Shared.svg', lang: 'en' },                  // one file, two places
  ])
  assert.deepEqual(matchStatcanWikipedia('4806016', wiki), { item: 'Q36312', file: 'Flag of Calgary (1983).svg', via: 'Wikipedia (en)' })
  assert.deepEqual(matchStatcanWikipedia('2425213', wiki), { item: 'Q1', file: 'Flag of Levis.svg', via: 'Wikipedia (en, fr)' })
  // English and French disagree: both are kept, for the licences to settle (one free file), else neither.
  const saguenay = matchStatcanWikipedia('2494068', wiki)
  assert.deepEqual(saguenay, { item: 'Q2', file: 'Flag A.svg', via: 'Wikipedia (en)', alts: [{ file: 'Flag B.svg', via: 'Wikipedia (fr)' }] })
  const w = { geoid: 'ca2494068', name: 'Saguenay', kind: 'subdivision', ...saguenay }
  assert.deepEqual(resolveAlts([w], f => f === 'Flag B.svg'), [{ geoid: 'ca2494068', name: 'Saguenay', kind: 'subdivision', item: 'Q2', file: 'Flag B.svg', via: 'Wikipedia (fr)' }])
  assert.deepEqual(resolveAlts([w], () => true), [], 'both free: no telling which')
  assert.deepEqual(resolveAlts([w], () => false), [])
  assert.equal(matchStatcanWikipedia('1209034', wiki), null, 'two items carry the code')
  const divisions = [{ CDUID: '3520', CDNAME: 'Toronto' }, { CDUID: '4806', CDNAME: 'Division No. 6' }, { CDUID: '4811', CDNAME: 'Division No. 11' }]
  const subdivisions = [
    { CSDUID: '3520005', CSDNAME: 'Toronto', CDUID: '3520' }, { CSDUID: '2466023', CSDNAME: 'Montréal', CDUID: '2466' },
    { CSDUID: '2466007', CSDNAME: 'Montréal-Est', CDUID: '2466' }, { CSDUID: '4806016', CSDNAME: 'Calgary', CDUID: '4806' },
    { CSDUID: '4806017', CSDNAME: 'Chestermere', CDUID: '4806' }, { CSDUID: '4811061', CSDNAME: 'Edmonton', CDUID: '4811' },
    { CSDUID: '4811062', CSDNAME: 'Beaumont', CDUID: '4811' },
  ]
  const got = Object.fromEntries(canadaWanted(by, wiki, divisions, subdivisions).map(w => [w.geoid, `${w.file} (${w.via})`]))
  assert.deepEqual(got, {
    ca3520: 'Flag of Toronto, Canada.svg (SGC)',
    ca2466023: 'Flag of Montreal.svg (SGC)',
    ca4806016: 'Flag of Calgary (1983).svg (Wikipedia (en))',
    // Toronto's division is its one subdivision: the city takes the division's flag.
    ca3520005: 'Flag of Toronto, Canada.svg (SGC, its census division)',
  })
})

test('a division matches by its Natural Earth Wikidata item, a Brazilian municipality by its IBGE code', () => {
  assert.equal(qid('http://www.wikidata.org/entity/Q175'), 'Q175')
  assert.equal(qid('Q44762'), 'Q44762')
  assert.equal(qid(''), '')
  assert.equal(ibgeKey('3550308'), '3550308')
  assert.equal(ibgeKey('355030'), '', 'six digits is the old code, without its check digit')
  const by = buildIndex([
    row('wd', 'Q175', 'Q175', 'Bandeira do estado de São Paulo.svg'),
    row('wd', 'Q34617', 'Q34617', 'Flag of Saint-Pierre and Miquelon.svg'),
    row('ibge', 'Q174', '3550308', 'Bandeira da cidade de São Paulo.svg'),
  ])
  assert.deepEqual(matchWikidata('Q175', by), { item: 'Q175', file: 'Bandeira do estado de São Paulo.svg', via: 'Wikidata' })
  assert.equal(matchWikidata('Q1', by), null)
  // Natural Earth gives the commune of Saint-Pierre the whole territory's item: never the country's own flag.
  assert.equal(matchWikidata('Q34617', by, ['Q34617']), null)
  assert.deepEqual(matchIbge('3550308', by), { item: 'Q174', file: 'Bandeira da cidade de São Paulo.svg', via: 'IBGE' })
  assert.equal(matchIbge('3304557', by), null)
})

test('a region matches by its ISO 3166-2 code, a Dutch municipality by its CBS code, a Swiss one by its BFS number', () => {
  assert.equal(isoKey('it-25'), 'IT-25')
  assert.equal(isoKey('FR-20R'), 'FR-20R')
  assert.equal(isoKey('Lombardy'), '')
  assert.equal(cbsKey('GM0363'), '0363')
  assert.equal(cbsKey('363'), '0363', 'Wikidata may drop the leading zero')
  assert.equal(cbsKey('12345'), '', 'four digits at most')
  assert.equal(bfsKey('0261'), '261')
  assert.equal(bfsKey('261'), '261')
  const by = buildIndex([
    row('iso', 'Q1210', 'IT-25', 'Flag of Lombardy.svg'),
    row('cbs', 'Q727', '0363', 'Flag of Amsterdam.svg'),
    row('bfs', 'Q72', '261', 'Flag of Zürich.svg'),
    // An ISO code two items share, with different flags: no flag rather than a guess.
    row('iso', 'Q2', 'XX-1', 'Flag A.svg'),
    row('iso', 'Q3', 'XX-1', 'Flag B.svg'),
  ])
  assert.deepEqual(matchIso('IT-25', by), { item: 'Q1210', file: 'Flag of Lombardy.svg', via: 'ISO 3166-2' })
  assert.equal(matchIso('XX-1', by), null)
  assert.deepEqual(matchCbs('0363', by), { item: 'Q727', file: 'Flag of Amsterdam.svg', via: 'CBS' })
  assert.deepEqual(matchBfs('261', by), { item: 'Q72', file: 'Flag of Zürich.svg', via: 'BFS' })
  assert.equal(matchBfs('262', by), null)
})

test("a German district matches by its Kreisschlüssel, a municipality by its Gemeindeschlüssel; a flag or banner, never the arms", () => {
  assert.equal(agsKey('09162000'), '09162000')
  assert.equal(agsKey('09 1 62 000'), '09162000', 'Wikidata may space it')
  assert.equal(agsKey('091620000000'), '', 'the 12-digit regional key is not the AGS')
  assert.equal(krsKey('09162'), '09162')
  assert.equal(krsKey('09 1 62'), '09162')
  assert.equal(krsKey('09162000'), '')
  const by = buildIndex([
    row('krs', 'Q10566', '09184', 'Flagge Landkreis München.svg'),
    row('ags', 'Q1726', '09162000', 'Flag of Munich (striped).svg'),
    row('ags', 'Q1', '09184119', 'Wappen von Unterhaching.svg'),
    row('ags', 'Q2', '09184120', 'Banner Unterschleißheim.svg'),
    row('ags', 'Q3', '09184121', 'DEU Unterföhring COA.svg'),
    row('ags', 'Q4', '09184122', 'Flagge Gemeinde Ismaning Wappen.svg'),
    // Düsseldorf's item lists its banner and its flag; Bochum's a flag, its upright form and another.
    row('krs', 'Q1718', '05111', 'Banner Duesseldorf.svg'),
    row('krs', 'Q1718', '05111', 'Flagge der Landeshauptstadt Duesseldorf.svg'),
    row('ags', 'Q2103', '05911000', 'DEU Bochum Flag (v).svg'),
    row('ags', 'Q2103', '05911000', 'DEU Bochum Flag.svg'),
    row('ags', 'Q2103', '05911000', 'Flagge Bochum.svg'),
    // An item whose flag is listed with its arms.
    row('ags', 'Q5', '09184123', 'Wappen Oberhaching.svg'),
    row('ags', 'Q5', '09184123', 'Flagge Oberhaching.svg'),
  ])
  assert.deepEqual(matchKrs('09184', by), { item: 'Q10566', file: 'Flagge Landkreis München.svg', via: 'Kreisschlüssel' })
  // A kreisfreie Stadt is its own one municipality: failing its district key, its city's flag.
  assert.equal(matchKrs('09162', by), null)
  assert.deepEqual(matchKrs('09162', by, true), { item: 'Q1726', file: 'Flag of Munich (striped).svg', via: 'AGS' })
  assert.equal(matchAgs('09184119', by), null, 'a coat of arms is not a flag')
  assert.deepEqual(matchAgs('09184120', by), { item: 'Q2', file: 'Banner Unterschleißheim.svg', via: 'AGS' }, 'a hanging banner is a flag')
  assert.equal(matchAgs('09184121', by), null)
  assert.ok(matchAgs('09184122', by), 'a flag with the arms on it is a flag')
  assert.equal(matchKrs('05111', by).file, 'Flagge der Landeshauptstadt Duesseldorf.svg', 'the flag before its banner')
  assert.equal(matchAgs('05911000', by).file, 'DEU Bochum Flag.svg', 'the flag before its upright form, then by name')
  assert.equal(matchAgs('09184123', by).file, 'Flagge Oberhaching.svg', 'the flag, not the arms beside it')
  // Districts by their official names.
  assert.equal(germanDistrictName({ GEN: 'München', BEZ: 'Landkreis' }), 'Landkreis München')
  assert.equal(germanDistrictName({ GEN: 'München', BEZ: 'Kreisfreie Stadt' }), 'München')
  assert.equal(germanDistrictName({ GEN: 'Pinneberg', BEZ: 'Kreis' }), 'Kreis Pinneberg')
  assert.equal(germanDistrictName({ GEN: 'Rhein-Sieg-Kreis', BEZ: 'Kreis' }), 'Rhein-Sieg-Kreis')
  assert.equal(germanDistrictName({ GEN: 'Region Hannover', BEZ: 'Landkreis' }), 'Region Hannover')
})

test("a Mexican municipality matches by its INEGI key, or its seat's; a flag, never the arms", () => {
  assert.equal(inegiKey('14039'), '14039')
  assert.equal(inegiKey('140390001'), '', "a locality's key is not the municipality's")
  assert.equal(inegiLocalityKey('140390001'), '140390001')
  assert.equal(inegiLocalityKey('14039'), '')
  const by = buildIndex([
    row('inegi', 'Q10972151', '16053', 'Flag of Morelia, Michoacán.svg'),
    row('inegi', 'Q1', '14001', 'Escudo de Acatic.svg'),
    row('inegi', 'Q2', '14002', 'Bandera de Acatlán con escudo.svg'),
    row('inegi', 'Q3', '14003', 'Coat of arms of Ahualulco.svg'),
    row('inegi', 'Q3', '14003', 'Flag of Ahualulco.svg'),
    // Guadalajara: the municipality's item has no flag; its seat, the city (locality 0001), flies it.
    row('inegiloc', 'Q9022', '140390001', 'Flag of Guadalajara, MX.svg'),
    // A locality that isn't the seat gives its municipality nothing.
    row('inegiloc', 'Q7414372', '140770016', 'SanJeronimoFlag.PNG'),
  ])
  assert.deepEqual(matchInegi('16053', by), { item: 'Q10972151', file: 'Flag of Morelia, Michoacán.svg', via: 'INEGI municipality' })
  assert.deepEqual(matchInegi('14039', by), { item: 'Q9022', file: 'Flag of Guadalajara, MX.svg', via: 'INEGI locality (seat)' })
  assert.equal(matchInegi('14077', by), null)
  assert.equal(matchInegi('14001', by), null, 'a coat of arms is not a flag')
  assert.ok(matchInegi('14002', by), 'a flag with the arms on it is a flag')
  assert.equal(matchInegi('14003', by).file, 'Flag of Ahualulco.svg', 'the flag, not the arms beside it')
  // A state's flag on a municipality's item, and arms on a white sheet, were checked by eye and left out.
  for (const id of ['mx29033', 'mx29056', 'mx32056', 'mx07101', 'mx30193', 'mx27003']) assert.ok(WRONG_FLAG[id], id)
  // Names as INEGI has them; two Oaxacan names that are each two municipalities, by their districts.
  assert.equal(mexicanName('14098', 'San Pedro Tlaquepaque'), 'San Pedro Tlaquepaque')
  assert.equal(mexicanName('20208', 'San Juan Mixtepec'), 'San Juan Mixtepec (Dto. 08)')
  assert.equal(mexicanName('20209', 'San Juan Mixtepec'), 'San Juan Mixtepec (Dto. 26)')
  assert.equal(mxStateKey('MX-JAL'), 'mx/m/JAL')
})

test("a Japanese municipality matches by its local government code, Wikidata's with its check digit", () => {
  assert.equal(dantaiKey('131016'), '13101', "Wikidata's dantai code (P429) carries a check digit")
  assert.equal(dantaiKey('13101'), '13101', "MLIT's code as it is")
  assert.equal(dantaiKey('1310'), '')
  const by = buildIndex([
    row('jp', 'Q214051', '131016', 'Flag of Chiyoda, Tokyo.svg'),
    row('jp', 'Q38283', '141003', 'Flag of Yokohama, Kanagawa.svg'),
  ])
  assert.deepEqual(matchDantai('13101', by), { item: 'Q214051', file: 'Flag of Chiyoda, Tokyo.svg', via: 'dantai code' })
  assert.deepEqual(matchDantai('14100', by), { item: 'Q38283', file: 'Flag of Yokohama, Kanagawa.svg', via: 'dantai code' }, 'a designated city by its own code, its wards joined')
  assert.equal(matchDantai('13102', by), null)
})

test("swisstopo's LV95 files come back to longitude and latitude", () => {
  const wkt = 'PROJCS["CH1903+_LV95",GEOGCS["GCS_CH1903+",DATUM["D_CH1903+",SPHEROID["Bessel_1841",6377397.155,299.1528128]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],PROJECTION["Hotine_Oblique_Mercator_Azimuth_Center"],PARAMETER["False_Easting",2600000.0],PARAMETER["False_Northing",1200000.0],PARAMETER["Scale_Factor",1.0],PARAMETER["Azimuth",90.0],PARAMETER["Longitude_Of_Center",7.439583333333333],PARAMETER["Latitude_Of_Center",46.95240555555556],UNIT["Meter",1.0]]'
  assert.deepEqual(parsePrj(wkt), { kind: 'lv95' })
  const near = ([x, y], [lon, lat]) => assert.ok(Math.abs(x - lon) < 2e-4 && Math.abs(y - lat) < 2e-4, `${x}, ${y} vs ${lon}, ${lat}`)
  near(lv95Inverse([2600000, 1200000]), [7.43864, 46.95108])    // Bern, the old observatory (the projection's origin)
  near(lv95Inverse([2700000, 1100000]), [8.730497, 46.044130])  // swisstopo's worked example
})

test('the map is Equal Earth, central meridian 0°: north up, east right, the Aleutians in one piece', () => {
  assert.deepEqual(equalEarth(0, 0).map(v => Math.abs(v)), [0, 0])
  const [x1, y1] = equalEarth(-100, 40), [x2, y2] = equalEarth(100, -40)
  assert.ok(Math.abs(x1 + x2) < 1e-9 && Math.abs(y1 + y2) < 1e-9, 'symmetric')
  assert.ok(y1 < 0, 'north is up (y grows down, as on screen)')
  assert.ok(equalEarth(-70, 10)[0] > equalEarth(-80, 10)[0], 'east is right')
  // Beyond 180°W the map carries on west: Attu (172°E, given as −188°) lies just west of Adak.
  assert.ok(equalEarth(-188, 52.9)[0] < equalEarth(-176.6, 51.9)[0])
  assert.ok(equalEarth(-188, 52.9)[0] - equalEarth(-176.6, 51.9)[0] > -150, 'beside it, not across the world')
  // And beyond 180°E it carries on east: Lakeba (in Fiji's Lau Islands, 178.8°W, given as 181.2°) lies just east of Suva.
  assert.ok(equalEarth(181.2, -18.2)[0] > equalEarth(178.44, -18.14)[0])
  assert.ok(equalEarth(181.2, -18.2)[0] - equalEarth(178.44, -18.14)[0] < 60, 'beside it, not across the world')
})

test("the globe: Equal Earth inverted back to longitude and latitude, past ±180° too", () => {
  const D = Math.PI / 180
  assert.equal(MAP_SCALE, 1000)
  for (let lat = -89.9; lat <= 89.9; lat += 7.7) {
    for (const lon of [-187, -180, -123.4, -45, 0, 12.5, 90, 178.44, 180, 181.2, 190]) {
      // The same projection as the build's (d3-geo's, scripts/flagmap/match.mjs).
      const [x, y] = eeForward(lon * D, lat * D), [ex, ey] = equalEarth(lon, lat)
      assert.ok(Math.abs(x - ex) < 1e-9 && Math.abs(y - ey) < 1e-9, `forward ${lon}, ${lat}`)
      const [l2, a2] = eeInverse(x, y)
      assert.ok(Math.abs(l2 / D - lon) < 1e-7 && Math.abs(a2 / D - lat) < 1e-7, `round trip ${lon}, ${lat}: ${l2 / D}, ${a2 / D}`)
    }
  }
  // The poles are lines on the map: every point of one is the pole.
  for (const x of [-1000, 0, 700]) assert.ok(Math.abs(eeInverse(x, eeForward(0, Math.PI / 2)[1])[1] - Math.PI / 2) < 1e-9)
  // A piece carried past 180° lands where it belongs on the sphere: Lakeba at 181.2° is at 178.8°W.
  const a = mapToSphere(...equalEarth(181.2, -18.2)), b = toSphere(-178.8 * D, -18.2 * D)
  assert.ok(a.every((v, i) => Math.abs(v - b[i]) < 1e-9))
})

test('the globe turns with the finger: the point grabbed stays under it, north up', () => {
  const D = Math.PI / 180
  let v = { lon: 10 * D, lat: 20 * D, r: 200 }
  for (const [lon, lat, u, w] of [[-50, -10, 0, 0], [-50, -10, 0.3, -0.2], [140, 60, -0.1, 0.4], [178, -17, 0.5, 0.5]]) {
    const t = turnTo(v, lon * D, lat * D, u, w)
    assert.ok(t.exact, `${lon}, ${lat} can reach (${u}, ${w})`)
    v = { ...v, lon: t.lon, lat: t.lat }
    const [l2, a2] = pick(v, u, w)
    assert.ok(Math.abs(wrap(l2 - lon * D)) < 1e-9 && Math.abs(a2 - lat * D) < 1e-9, `${lon}, ${lat} under the finger`)
    // North stays up: the north pole is straight above the middle (or behind it).
    const n = rotate(rotation(v), [0, 1, 0])
    assert.ok(Math.abs(n[0]) < 1e-12 && n[1] >= 0)
  }
  // Out of reach (a point near the rim pulled further than it can go): as close as it gets.
  assert.equal(turnTo(v, 0, 80 * D, 0.9, 0).exact, false)
  assert.equal(pick(v, 0.8, 0.7), null, 'off the globe')
})

test('Map or Globe: the globe by default, the choice remembered on the device; ?globe= forces it', () => {
  assert.equal(projectionFor('', null), 'globe', 'nothing saved: the globe')
  assert.equal(projectionFor('?play=flagmap', 'globe'), 'globe')
  assert.equal(projectionFor('', 'map'), 'map', 'the flat map, once picked')
  assert.equal(projectionFor('', 'something else'), 'globe')
  assert.equal(projectionFor('?globe=1', 'map'), 'globe', '?globe=1 wins over the saved choice')
  assert.equal(projectionFor('?play=flagmap&globe=0', null), 'map')
  assert.equal(PROJECTION_KEY, 'globalio_flagmap_view')
  // The app keeps the switch when it tidies a ?play= link away.
  assert.match(read('src/App.tsx'), /for \(const k of \["globe", "fmprobe"\]\)/)
  // The screen: read from the URL and the device, saved when picked, the switch beside Fill / Label, translated.
  const screen = read('src/components/FlagMapScreen.tsx')
  assert.match(screen, /projectionFor\(window\.location\.search, saved\)/)
  assert.match(screen, /localStorage\.getItem\(PROJECTION_KEY\)/)
  assert.match(screen, /localStorage\.setItem\(PROJECTION_KEY, p\)/)
  assert.match(screen, /\{ globe: savedProjection\(\) === "globe" \}/)
  assert.match(screen, /engine\.current\?\.setGlobe\(p === "globe"\)/)
  assert.match(screen, /options=\{\[\["map", t\("Map"\)\], \["globe", t\("Globe"\)\]\]\}/)
  assert.match(screen, /options=\{\[\["fill", t\("Fill"\)\], \["label", t\("Label"\)\]\]\}/)
})

test("a landmass's own plane on the globe: seen from above its middle, north up, there and back", () => {
  const D = Math.PI / 180
  for (const [lon0, lat0] of [[0, 0], [95, 62], [-42, 72], [-100, 60], [140, -30], [179, 85], [-170, -89]]) {
    // Its middle is the plane's origin, and north is straight up (y down, as on the map).
    const [x0, y0] = localForward(lon0 * D, lat0 * D, lon0 * D, lat0 * D)
    assert.ok(Math.abs(x0) < 1e-9 && Math.abs(y0) < 1e-9)
    if (Math.abs(lat0) < 80) {
      const [xn, yn] = localForward(lon0 * D, lat0 * D, lon0 * D, (lat0 + 1) * D)
      assert.ok(Math.abs(xn) < 1e-9 && yn < 0, `north is up at ${lon0}, ${lat0}`)
      const [xe] = localForward(lon0 * D, lat0 * D, (lon0 + 1) * D, lat0 * D)
      assert.ok(xe > 0, 'east is right')
    }
    // There and back, near and far (past 90° from the middle too, where it carries on outward).
    for (const [dl, da] of [[3, 2], [-20, 10], [40, -35], [80, 5], [120, -40], [-150, 20]]) {
      const lon = (lon0 + dl) * D, lat = Math.max(-89.5, Math.min(89.5, lat0 + da)) * D
      const [x, y] = localForward(lon0 * D, lat0 * D, lon, lat)
      const [l2, a2] = localInverse(lon0 * D, lat0 * D, x, y)
      assert.ok(Math.abs(wrap(l2 - lon)) * Math.cos(lat) < 1e-9 && Math.abs(a2 - lat) < 1e-9, `round trip about ${lon0}, ${lat0}: ${dl}, ${da}`)
    }
  }
  // It is what the globe shows with that point facing you: orthographic, a radius MAP_SCALE across.
  const v = { lon: 95 * D, lat: 62 * D, r: 1 }
  const p = toSphere(120 * D, 55 * D), q = rotate(rotation(v), p), [x, y] = localOf(rotation(v), p)
  assert.ok(Math.abs(x - q[0] * MAP_SCALE) < 1e-9 && Math.abs(y + q[1] * MAP_SCALE) < 1e-9)
  // Equal Earth's scale: a flat camera's scale times this is the globe radius that shows a place at the same size.
  const sx = eeForward(1e-7, 0)[0] / 1e-7, sy = -eeForward(0, 1e-7)[1] / 1e-7
  assert.ok(Math.abs(eeScale(0, 0) - Math.sqrt(sx * sy)) < 1e-3 * sx)
})

test('flags on the globe: upright and centred on their main body in its own plane, by the flat map\'s rules', () => {
  const topo = geo('countries.json')
  const layer = { key: 'countries', ...buildLayer(topo, true) }
  const area = id => layer.areas.find(a => a.id === id)
  const polysOf = a => a.polys.map(rings => rings.map(([start, n]) => Array.from({ length: n }, (_, i) => [layer.ringPos[(start + i) * 2] + layer.origin[0], layer.ringPos[(start + i) * 2 + 1] + layer.origin[1]])))
  for (const id of ['ru', 'ca', 'gl', 'us', 'br', 'aq', 'no', 'fr']) {
    const a = area(id)
    if (!a?.flag) continue
    assert.equal(a.flag.globe.length, a.flag.rects.length, `${id}: a rectangle per landmass`)
    for (const [g, [lon0, lat0, x, y, w, h]] of a.flag.globe.entries()) {
      if (!w) continue
      const band = bandOf(a.flag.url)
      // A flag of stripes fills its box; any other keeps its proportions.
      if (!band) assert.ok(Math.abs(w / h - a.flag.aspect) < 1e-6, `${id} ${g}: the flag's own proportions`)
      // The plane's middle is near the rectangle's middle: the flag stands on the landmass's middle, upright.
      // (Not Antarctica's: it spans every longitude, so its middle on the flat map, the plane's middle, is
      // off the pole; its flag is centred on its land as the plane shows it.)
      if (id !== 'aq') assert.ok(Math.hypot(x + w / 2, y + h / 2) < 0.25 * Math.max(w, h), `${id} ${g}: centred (${x + w / 2}, ${y + h / 2} for ${w} × ${h})`)
      assert.ok(Math.abs(lon0) <= 2 * Math.PI && Math.abs(lat0) <= Math.PI / 2)
    }
  }
  // Russia's tricolour, stretched to its main body: white at the top (north), red at the bottom, the
  // stripes level as the globe shows Russia when it faces you.
  const ru = area('ru').flag.globe[0]
  const D = Math.PI / 180
  const uv = (lon, lat) => { const [x, y] = localForward(ru[0], ru[1], lon * D, lat * D); return [(x - ru[2]) / ru[4], (y - ru[3]) / ru[5]] }
  assert.ok(uv(ru[0] / D, 76)[1] < 1 / 3 && uv(ru[0] / D, 52)[1] > 2 / 3, 'white in the north, red in the south')
  assert.ok(uv(40, 56)[0] < 0.25 && uv(160, 62)[0] > 0.75, 'Moscow on the left, Kamchatka on the right')
  // Canada's leaf (the middle third) is over its main body's middle, not off towards the pole.
  const ca = area('ca').flag.globe[0]
  const [cx, cy] = localForward(ca[0], ca[1], -100 * D, 58 * D)
  assert.ok((cx - ca[2]) / ca[4] > 0.3 && (cx - ca[2]) / ca[4] < 0.7 && (cy - ca[3]) / ca[5] > 0.25 && (cy - ca[3]) / ca[5] < 0.75, "Canada's leaf on its middle")
  // The same function, called on the shapes alone, gives the same rectangles.
  const again = globeFlagRects(polysOf(area('gl')), area('gl').polys.map(() => 0), area('gl').flag.aspect, bandOf(area('gl').flag.url))
  assert.ok(again[0].every((v, i) => Math.abs(v - area('gl').flag.globe[0][i]) < 1e-6 * Math.max(1, Math.abs(v))))
})

dataTest('a level on the globe is framed on its main land: Russia whole, the US with Alaska and not Hawaii, Tokyo without its far islands', () => {
  const D = Math.PI / 180
  const frame = rel => buildLayer(geo(rel), true).frame
  const [rl, ra, rw, rh] = frame('a1/ru.json')
  assert.ok(rl / D > 80 && rl / D < 110 && ra / D > 55 && ra / D < 72, `Russia: ${rl / D}, ${ra / D}`)
  assert.ok(rw > 0.4 && rw < 0.7 && rh > 0.2 && rh < 0.45)
  const [ul, ua, uw] = frame('a1/us.json')
  assert.ok(ul / D < -95 && ul / D > -125 && ua / D > 40, `the US with Alaska: ${ul / D}, ${ua / D}`)
  assert.ok(uw < 0.5, 'and not Hawaii')
  const [tl, ta, tw, th] = frame('jp/m/13.json')
  assert.ok(Math.abs(tl / D - 139.4) < 0.6 && Math.abs(ta / D - 35.7) < 0.3 && tw < 0.01 && th < 0.01, `Tokyo's municipalities: ${tl / D}, ${ta / D}`)
})

dataTest("deep levels on the globe: every vertex on the sphere, in chunks, steady to a fraction of a pixel at the deepest close-up", () => {
  const f = Math.fround
  for (const rel of ['t/25017.json', 'jp/m/13.json', 'a1/ru.json']) {
    const layer = buildLayer(geo(rel), true)
    assert.equal(layer.globe.length, layer.lods.length)
    assert.equal(layer.caps.length, (layer.areas.length + layer.patches.length) * 4)
    for (const g of layer.globe) {
      let n = 0
      for (const list of g.draws) for (const d of list) {
        for (let k = d[1]; k < d[1] + d[2]; k++) {
          const o = g.idx[k] * 5
          const p = [d[3] + g.pos[o + 2], d[4] + g.pos[o + 3], d[5] + g.pos[o + 4]]
          assert.ok(Math.abs(Math.hypot(...p) - 1) < 1e-6, `${rel}: on the sphere`)
          // The offset from its chunk's origin is within the chunk's cap.
          assert.ok(Math.hypot(g.pos[o + 2], g.pos[o + 3], g.pos[o + 4]) <= 2 * Math.sin(d[6] / 2) + 1e-6)
          n++
        }
      }
      assert.ok(n > 0)
      for (const t of g.lineTiles) assert.ok(Math.abs(Math.hypot(t[2], t[3], t[4]) - 1) < 1e-9, 'a tile origin on the sphere')
    }
  }
  // The deepest close-up: a town (Cambridge, Massachusetts) on a globe ~12 million px across.
  const layer = buildLayer(geo('t/25017.json'), true)
  const g = layer.globe[0]
  const R0 = 11.9e6
  const cam = layer.areas.find(a => a.id === '2501711000')
  const [lon, lat] = eeInverse(cam.label[0] + 0.0123, cam.label[1] - 0.0071)
  const R = rotation({ lon, lat })
  let worst = 0, worstFlat = 0
  for (const d of g.draws.flat()) {
    const o3 = rotate(R, [d[3], d[4], d[5]]).map(f) // turned on the CPU in doubles, sent as float32
    const Rf = R.map(f)
    for (let k = d[1]; k < d[1] + d[2]; k++) {
      const o = g.idx[k] * 5
      const a = [g.pos[o + 2], g.pos[o + 3], g.pos[o + 4]]
      // The GPU, in float32: u_o + u_rot * a_d.
      const gx = f(o3[0] + f(f(f(Rf[0] * a[0]) + f(Rf[1] * a[1])) + f(Rf[2] * a[2])))
      const gy = f(o3[1] + f(f(f(Rf[3] * a[0]) + f(Rf[4] * a[1])) + f(Rf[5] * a[2])))
      const exact = rotate(R, [d[3] + a[0], d[4] + a[1], d[5] + a[2]])
      if (exact[2] < 0.99999) continue
      worst = Math.max(worst, Math.hypot(gx - exact[0], gy - exact[1]) * R0)
      // Whole positions in float32, as before the chunks: off by pixels.
      const p = [f(d[3] + a[0]), f(d[4] + a[1]), f(d[5] + a[2])]
      const fx = f(f(f(Rf[0] * p[0]) + f(Rf[1] * p[1])) + f(Rf[2] * p[2])), fy = f(f(f(Rf[3] * p[0]) + f(Rf[4] * p[1])) + f(Rf[5] * p[2]))
      worstFlat = Math.max(worstFlat, Math.hypot(fx - exact[0], fy - exact[1]) * R0)
    }
  }
  assert.ok(worst < 0.25, `a town on the globe is placed to ${worst.toFixed(3)} px`)
  assert.ok(worstFlat > 4 * worst, `(positions without chunks: off by ${worstFlat.toFixed(2)} px)`)
  // Culling: a cap can tell a town round the back, or a few pixels off the screen, from one in view.
  const view = [...toSphere(lon, lat), 1e-5]
  const capOfArea = i => layer.caps.subarray(i * 4, i * 4 + 4)
  const i = layer.areas.indexOf(cam)
  assert.ok(capsMeet(capOfArea(i), 0, view), 'the town in view is drawn')
  assert.ok(!capsMeet(capOfArea(i), 0, [-view[0], -view[1], -view[2], Math.PI / 2]), 'round the back it is not')
})

test("the globe's mesh and taps: Brazil, Fiji and Chukotka across 180°, nothing round the back", () => {
  const D = Math.PI / 180
  const topo = geo('countries.json')
  const layer = { key: 'countries', ...buildLayer(topo, true) }
  const grid = makeGrid(layer)
  const [ox, oy] = layer.origin
  // The mesh: per level of detail, every vertex on the unit sphere (its chunk's origin plus its offset),
  // no edge longer than MAX_CHORD on the sphere, and the same landmasses as the flat map's draws.
  assert.equal(layer.globe.length, layer.lods.length)
  assert.equal(layer.caps.length, (layer.areas.length + layer.patches.length) * 4)
  for (const [i, g] of layer.globe.entries()) {
    for (const list of g.draws) for (const d of list) {
      const at = v => { const o = g.idx[v] * 5; return [d[3] + g.pos[o + 2], d[4] + g.pos[o + 3], d[5] + g.pos[o + 4]] }
      for (let k = d[1]; k < d[1] + d[2]; k += 3) {
        const t = [at(k), at(k + 1), at(k + 2)]
        for (const p of t) assert.ok(Math.abs(Math.hypot(...p) - 1) < 1e-5)
        for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) assert.ok(Math.hypot(t[a][0] - t[b][0], t[a][1] - t[b][1], t[a][2] - t[b][2]) <= MAX_CHORD * 1.001, 'short on the sphere')
      }
    }
    assert.deepEqual(g.draws.map(d => [...new Set(d.map(x => x[0]))]), layer.lods[i].draws.map(d => [...new Set(d.map(x => x[0]))]), 'the same landmasses')
    for (const t of g.lineTiles) for (let k = t[0]; k < t[0] + t[1]; k++) {
      const o = g.lineIdx[k] * 8
      assert.ok(Math.hypot(g.line[o] - g.line[o + 3], g.line[o + 1] - g.line[o + 4], g.line[o + 2] - g.line[o + 5]) <= MAX_CHORD * 1.01, 'short border pieces')
    }
  }
  void MAX_EDGE
  // Antarctica's cut along 180° is the flat map's edge, not a border: none on the globe.
  for (const g of layer.globe) for (const t of g.lineTiles) for (let k = t[0]; k < t[0] + t[1]; k += 6) {
    const o = g.lineIdx[k] * 8
    const end = e => [t[2] + g.line[o + e], t[3] + g.line[o + e + 1], t[4] + g.line[o + e + 2]]
    const lon = p => Math.atan2(p[0], p[2])
    const a = end(0), b = end(3)
    assert.ok(!(Math.abs(Math.abs(lon(a)) - Math.PI) < 1e-4 && Math.abs(Math.abs(lon(b)) - Math.PI) < 1e-4 && Math.abs(a[1]) < 0.9999), 'no border on the cut')
  }
  assert.ok(onCut(...equalEarth(180, -80)) && onCut(...equalEarth(-180, -70)) && !onCut(...equalEarth(179, -80)))

  const tap = (lon, lat, u = 0, w = 0) => hitGlobe(layer, grid, { lon: wrap(lon), lat, r: 200 }, u, w)
  // A point in Brazil, in the middle of the globe, hits Brazil.
  assert.equal(tap(-52 * D, -10 * D)?.area.id, 'br')
  assert.equal(tap(2.35 * D, 46.5 * D)?.area.id, 'fr')
  // A point inside one of a country's pieces carried past 180° on the map hits the country, at its place on the map.
  const inside = (id, test) => {
    const a = layer.areas.find(x => x.id === id)
    for (const rings of a.polys) {
      const [start, n] = rings[0]
      const flat = Array.from(layer.ringPos.subarray(start * 2, (start + n) * 2))
      const pts = flat.map((v, i) => v + (i % 2 ? oy : ox))
      if (!pts.every((v, i) => i % 2 || test(v, pts[i + 1]))) continue
      const t = earcut(flat)
      let best = null, area = 0
      for (let k = 0; k < t.length; k += 3) {
        const [p, q, r] = [t[k], t[k + 1], t[k + 2]].map(j => [pts[j * 2], pts[j * 2 + 1]])
        const s = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]))
        if (s > area) { area = s; best = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3] }
      }
      return best
    }
    return null
  }
  const past = (x, y) => x > eeForward(Math.PI, eeInverse(x, y)[1])[0] + 1e-6
  // Fiji: an island of the Lau group, wholly past 180° on the map.
  const pt = inside('fj', past)
  assert.ok(pt, 'Fiji has islands carried past 180°')
  const [lon, lat] = eeInverse(...pt)
  assert.ok(lon > Math.PI, 'past 180° on the map')
  const h = tap(lon, lat)
  assert.equal(h?.area.id, 'fj', 'Fiji across 180°')
  assert.ok(Math.abs(h.at[0] - pt[0]) < 1e-6 && Math.abs(h.at[1] - pt[1]) < 1e-6, 'found where it is on the map')
  // Russia: Chukotka east of 180° (173°W), carried on east on the map, joined to the rest.
  const ch = tap(-173 * D, 66.5 * D)
  assert.equal(ch?.area.id, 'ru', 'Chukotka')
  assert.ok(ch.at[0] > eeForward(Math.PI, 66.5 * D)[0], 'on the piece past 180°')
  // Round the back: only the near side can be touched. Facing Brazil's antipode, nowhere on the globe is Brazil.
  assert.equal(tap(-52 * D, -10 * D, 1.01, 0), null, 'off the globe')
  for (let u = -0.99; u <= 0.99; u += 0.06) for (let w = -0.99; w <= 0.99; w += 0.06) {
    assert.notEqual(tap(128 * D, 10 * D, u, w)?.area.id, 'br')
  }
})

test("Statistics Canada's Lambert files come back to longitude and latitude", () => {
  // EPSG:3347 (the 2021 files) and EPSG:3978; expected values from PROJ.
  const wkt = 'PROJCS["NAD_1983_Statistics_Canada_Lambert",GEOGCS["GCS_North_American_1983",DATUM["D_North_American_1983",SPHEROID["GRS_1980",6378137.0,298.257222101]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],PROJECTION["Lambert_Conformal_Conic"],PARAMETER["False_Easting",6200000.0],PARAMETER["False_Northing",3000000.0],PARAMETER["Central_Meridian",-91.86666666666666],PARAMETER["Standard_Parallel_1",49.0],PARAMETER["Standard_Parallel_2",77.0],PARAMETER["Latitude_Of_Origin",63.390675],UNIT["Meter",1.0]]'
  const inv = lccInverse(parsePrj(wkt))
  const near = ([x, y], [lon, lat]) => assert.ok(Math.abs(x - lon) < 1e-6 && Math.abs(y - lat) < 1e-6, `${x}, ${y} vs ${lon}, ${lat}`)
  near(inv([7225147.84, 928393.47]), [-79.38, 43.65])       // Toronto
  near(inv([4018447.831, 2003423.832]), [-123.1, 49.25])    // Vancouver
  near(inv([6548791.49, 5176822.465]), [-68.5, 82.5])       // Ellesmere Island
  const atlas = lccInverse({ a: 6378137, rf: 298.257222101, lat1: 49, lat2: 77, lat0: 49, lon0: -95, x0: 0, y0: 0 })
  near(atlas([2971104.124, 865451.571]), [-52.7, 47.56])    // St. John's
  assert.equal(parsePrj('GEOGCS["GCS_WGS_1984"]'), null, 'already longitude and latitude')
})

test('a Commons file page gives its file, licence and author; only free licences pass', () => {
  const page = (lic, extra = '') => `<link rel="canonical" href="https://commons.wikimedia.org/wiki/File:Flag_of_Boston.svg">
<a href="https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Boston.svg?utm_source=x">Original file</a>
<td id="fileinfotpl&#95;aut" class="fileinfo-paramfield">Author</td>
<td><a href="/wiki/User:Someone">Someone</a></td>
<table class="licensetpl"><tr><td><span class="licensetpl&#95;short">${lic}</span></td></tr></table>${extra}`
  const info = parseFilePage(page('Public domain'))
  assert.deepEqual(info, { title: 'File:Flag of Boston.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Boston.svg', licences: ['Public domain'], nonFree: false, author: 'Someone' })
  assert.deepEqual(licenceOf(info), { ok: true, licence: 'Public domain' })
  assert.deepEqual(licenceOf(parseFilePage(page('CC BY-SA 4.0'))), { ok: true, licence: 'CC BY-SA 4.0' })
  assert.equal(licenceOf(parseFilePage(page('CC BY-SA 4.0', '<span class="licensetpl&#95;nonfree">true</span>'))).ok, false)
  assert.equal(licenceOf(parseFilePage(page('Copyrighted, used with permission'))).ok, false)
  assert.equal(parseFilePage('<html>no file</html>'), null)
  // A licence box whose short name shares its span with the long one (France's Licence Ouverte).
  const lo = parseFilePage(page('x').replace('<span class="licensetpl&#95;short">x</span>', '<span class="licensetpl&#95;long licensetpl&#95;short" style="display: none">Licence Ouverte</span>'))
  assert.deepEqual(lo.licences, ['Licence Ouverte'])
  assert.deepEqual(licenceOf(lo), { ok: true, licence: 'Licence Ouverte' })
  // Oman's Open Government Licence (its national flag).
  assert.deepEqual(licenceOf(parseFilePage(page('OGL-om 1.0'))), { ok: true, licence: 'OGL-om 1.0' })
})

test('an item with several current flags gives its preferred one', () => {
  const by = buildIndex([
    row('fips', 'Q1', '06059', 'Flag of Orange County, California (old).svg'),
    row('fips', 'Q1', '06059', 'Flag of Orange County, California.svg', 'http://wikiba.se/ontology#PreferredRank'),
  ])
  assert.equal(pickFlag([...by.fips.get('06059')][0]), 'Flag of Orange County, California.svg')
})

test('a flag is glued to each landmass: a flag of stripes fills its box, any other keeps its proportions and covers it', () => {
  const box = [10, 20, 110, 70] // 100 × 50
  const near = (a, b) => Math.abs(a - b) < 1e-9
  // Stripes have nothing to distort: they fill the box exactly, whatever the flag's proportions.
  for (const band of ['h', 'v']) for (const aspect of [1, 1.5, 2, 3]) assert.deepEqual(fitRect(box, aspect, band).map(v => Math.round(v * 1e9) / 1e9), [10, 20, 100, 50], `${band} ${aspect}`)
  // Anything else: its exact proportions, covering the box (as small as it can be), centred.
  for (const [b, aspect] of [[box, 1.5], [box, 2], [box, 3], [[0, 0, 400, 50], 1.5], [[0, 0, 10, 100], 1.5], [[0, 0, 10, 100], 0.5]]) {
    const [x, y, w, h] = fitRect(b, aspect)
    assert.ok(near(w / h, aspect), `${aspect} → ${w / h}`)
    assert.ok(x <= b[0] + 1e-9 && y <= b[1] + 1e-9 && x + w >= b[2] - 1e-9 && y + h >= b[3] - 1e-9, 'covers the box: the land shows the flag')
    assert.ok(near(w, b[2] - b[0]) || near(h, b[3] - b[1]), 'no bigger than it needs to be')
    assert.ok(near(x + w / 2, (b[0] + b[2]) / 2) && near(y + h / 2, (b[1] + b[3]) / 2), 'centred')
  }
  // A tall box (Argentina, Chile) shows the flag's middle column; a wide one its middle band.
  assert.deepEqual(fitRect([0, 0, 10, 100], 1.5), [-70, 0, 150, 100])
  assert.deepEqual(fitRect([0, 0, 400, 50], 2), [0, -75, 400, 200])
  // The box is the main body: a far-flung islet doesn't pull it away.
  const sq = (x, y, s) => [[[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]]]
  assert.deepEqual(mainBox([sq(0, 0, 100)], 0), [0, 0, 100, 100])
  const [, y0] = mainBox([sq(0, 0, 100), sq(40, -30, 2)])
  assert.ok(y0 > -1, `islet left out: ${y0}`)
  // Two islands far apart get a flag each; a chain of near ones shares one.
  assert.deepEqual(landmassGroups([[0, 0, 10, 10], [100, 0, 110, 10]], 0.03), [0, 1])
  assert.deepEqual(landmassGroups([[0, 0, 10, 10], [10.5, 0, 20, 10], [20.5, 0, 30, 10]], 0.03), [0, 0, 0])
  assert.deepEqual(ringBox(sq(5, 5, 10)[0]), [5, 5, 15, 15])
  // flagPlacement (the Play tile's poster) follows the same rule, the stripes looked up by the flag's file.
  const ru = MANIFEST.ru.file, br = MANIFEST.br.file
  const { groups, rects } = flagPlacement([sq(0, 0, 10), sq(200, 0, 10)], br, 1.5, 0.03)
  assert.deepEqual(groups, [0, 1])
  assert.equal(rects.length, 2)
  assert.deepEqual(flagRects([sq(0, 0, 10), sq(200, 0, 10)], groups, 1.5), rects)
  assert.deepEqual(flagPlacement([sq(0, 0, 10)], ru, 1.5, 0.03).rects, flagRects([sq(0, 0, 10)], [0], 1.5, 'h'))
})

test('only flags made of nothing but stripes may stretch: found from the images themselves', () => {
  const band = id => bandOf(MANIFEST[id].file)
  // Horizontal stripes, vertical stripes.
  for (const id of ['ru', 'de', 'nl', 'at', 'ee', 'hu', 'ye', 'co', 'ua', 'lt', 'bo', 'ga', 'sl', 'gm', 'th', 'pl', 'id', 'am', 'bg', 'lu']) assert.equal(band(id), 'h', id)
  for (const id of ['fr', 'it', 'ie', 'be', 'ng', 'ml', 'td', 'ro', 'pe', 'ci', 'gn']) assert.equal(band(id), 'v', id)
  // Any emblem, star, disc, cross, canton, triangle, diagonal, arms, seal or text: never.
  for (const id of ['br', 'ar', 'in', 'mx', 'es', 'pt', 'jp', 'ca', 'us', 'cl', 'vn', 'gb', 'no', 'se', 'dk', 'fi', 'au', 'lb', 'kz', 'ly', 'by', 'az', 'eg', 'ir', 'iq', 'tj', 'mw', 'za', 'cz', 'ph', 'cu', 'gr', 'tr', 'kr', 'cn', 'sa', 'qa', 've', 'ec', 'py', 'hr', 'rs', 'sk', 'si', 'sv'])
    assert.equal(band(id), null, id)
  // Austria's states: those flying the plain stripes stretch, those with the arms don't.
  assert.equal(bandOf(MANIFEST['AT-9'].file), 'h', 'Vienna')
  assert.equal(bandOf(MANIFEST['AT-4'].file), null, 'Upper Austria (with its arms)')
  // Written from flags.json (scripts/flagmap/bands.mjs → bands.py), with resvg pinned for the SVGs.
  const files = new Set(Object.values(MANIFEST).map(m => m.file))
  const listed = [...read('src/flagmap/bands.ts').matchAll(/^ {2}"([^"]+)",$/gm)].map(m => m[1])
  assert.ok(listed.length > 150 && listed.length < 2000, `${listed.length} flags of stripes`)
  for (const f of listed) assert.ok(files.has(f), `${f}: not a flag the map uses`)
  assert.match(read('scripts/flagmap/requirements.txt'), /^resvg-py==[\d.]+$/m)
  assert.match(read('scripts/flagmap/flags.mjs'), /writeBands\(\)/, 'flags.mjs brings it up to date')
})

/** The land's share of a part of a flag's rectangle, [u0, v0] to [u1, v1] in the flag's own
 *  0–1 coordinates (v down), sampled. */
function landIn(polys, [x, y, w, h], [u0, v0, u1, v1], n = 16) {
  const inRing = (r, px, py) => { let o = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > py) !== (r[j][1] > py) && px < (r[j][0] - r[i][0]) * (py - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) o = !o; return o }
  const land = (px, py) => polys.some(p => inRing(p[0], px, py) && !p.slice(1).some(r => inRing(r, px, py)))
  let k = 0
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (land(x + w * (u0 + ((u1 - u0) * (i + 0.5)) / n), y + h * (v0 + ((v1 - v0) * (j + 0.5)) / n))) k++
  return k / n / n
}
/** The share of land in each ninth of a flag's rectangle (rows top to bottom), sampled. */
const ninths = (polys, rect) => [0, 1, 2].map(cy => [0, 1, 2].map(cx => landIn(polys, rect, [cx / 3, cy / 3, (cx + 1) / 3, (cy + 1) / 3], 8)))

test('the classic flag map: stripes stretched across their land, every other flag in its own proportions covering it', () => {
  const areas = areasOf(geo('countries.json'))
  const main = id => {
    const a = areas.filter(x => x.p.id === id).sort((p, q) => q.polys.length - p.polys.length)[0]
    const groups = a.polys.map((_, i) => a.p.fg?.[i] ?? 0)
    const big = a.polys.reduce((b, p, i) => (ringBox(p[0])[2] - ringBox(p[0])[0]) > (ringBox(a.polys[b][0])[2] - ringBox(a.polys[b][0])[0]) ? i : b, 0)
    const g = groups[big]
    const polys = a.polys.filter((_, i) => groups[i] === g)
    return { polys, box: mainBox(polys), rect: flagRects(a.polys, groups, a.p.fa, bandOf(a.p.f))[g], fa: a.p.fa }
  }
  const at = (m, part) => landIn(m.polys, m.rect, part)
  const row = (m, r) => m[r].reduce((s, v) => s + v, 0) / 3
  // Russia: white, blue and red, each on a good share of its land (it used to show only blue),
  // the flag stretched to its main body.
  const ru = main('ru'), ruN = ninths(ru.polys, ru.rect)
  for (const r of [0, 1, 2]) assert.ok(row(ruN, r) > 0.2, `Russia's stripe ${r}: ${row(ruN, r).toFixed(2)}`)
  assert.deepEqual(ru.rect, [ru.box[0], ru.box[1], ru.box[2] - ru.box[0], ru.box[3] - ru.box[1]])
  assert.ok(ru.rect[2] / ru.rect[3] > ru.fa * 1.5, 'stretched well past its own proportions')
  // Its Arctic islands (y grows southwards) don't stretch its flag north: they're left out of its box.
  assert.ok(ru.box[1] > Math.min(...ru.polys.map(p => ringBox(p[0])[1])) + 0.05 * (ru.rect[3]), 'its box starts well south of the northernmost island')
  // France and Colombia fill their main bodies too.
  for (const id of ['fr', 'co', 'de']) { const m = main(id); assert.deepEqual(m.rect, [m.box[0], m.box[1], m.box[2] - m.box[0], m.box[3] - m.box[1]], id) }
  // Every other flag: its exact proportions, covering its main body, centred, as small as it can be.
  const near = (a, b) => Math.abs(a - b) < 1e-9
  for (const id of ['br', 'ca', 'jp', 'us', 'cl', 'ar', 'no', 'vn', 'mx', 'in', 'es', 'pt', 'gb', 'au', 'cn', 'mw']) {
    const { rect: [x, y, w, h], box: b, fa } = main(id)
    assert.ok(Math.abs(w / h - fa) < 1e-9, `${id}: ${(w / h).toFixed(3)} for ${fa}`)
    assert.ok(x <= b[0] + 1e-9 && y <= b[1] + 1e-9 && x + w >= b[2] - 1e-9 && y + h >= b[3] - 1e-9, `${id}: covers its main body`)
    assert.ok(near(w, b[2] - b[0]) || near(h, b[3] - b[1]), `${id}: no bigger than it needs to be`)
    assert.ok(near(x + w / 2, (b[0] + b[2]) / 2) && near(y + h / 2, (b[1] + b[3]) / 2), `${id}: centred`)
  }
  // Argentina, tall and narrow, shows the flag's middle top to bottom: light blue, white with
  // the sun, light blue (the land under the middle tenth of each band, and under the sun).
  const ar = main('ar')
  for (const r of [0, 1, 2]) assert.ok(at(ar, [0.45, r / 3, 0.55, (r + 1) / 3]) > 0.8, `Argentina's band ${r}: ${at(ar, [0.45, r / 3, 0.55, (r + 1) / 3])}`)
  assert.ok(at(ar, [0.45, 0.4, 0.55, 0.6]) > 0.9, "Argentina's sun")
  // Chile, a thin strip, shows its flag's middle column: white over red, and no blue canton.
  const cl = main('cl')
  assert.ok(at(cl, [1 / 3, 0, 2 / 3, 0.5]) > 0.03 && at(cl, [1 / 3, 0.5, 2 / 3, 1]) > 0.03, 'Chile: white and red')
  assert.equal(at(cl, [0, 0, 1 / 3, 1]) + at(cl, [2 / 3, 0, 1, 1]), 0, "Chile: only its flag's middle column")
  // Brazil's globe, Canada's leaf and the USA's stars and stripes on their land.
  assert.ok(at(main('br'), [0.4, 0.4, 0.6, 0.6]) > 0.9, "Brazil's globe")
  assert.ok(at(main('ca'), [0.35, 0.2, 0.65, 0.8]) > 0.7, "Canada's leaf")
  const us = main('us')
  assert.ok(at(us, [0, 0, 0.4, 0.54]) > 0.2, `the USA's stars: ${at(us, [0, 0, 0.4, 0.54])}`)
  assert.ok(at(us, [0.4, 0, 1, 0.54]) > 0.5 && at(us, [0, 0.54, 1, 1]) > 0.3, "the USA's stripes")
  // The Play tile's poster: the same rule.
  return import(path.join(ROOT, 'src/data/flagMapPoster.ts')).then(({ FLAG_MAP_PARTS }) => {
    const aspect = f => { const m = Object.values(MANIFEST).find(x => '/' + x.file === f); return m.w / m.h }
    for (const id of ['br', 'ca', 'jp', 'us', 'cl', 'ar', 'in']) {
      const parts = FLAG_MAP_PARTS.filter(p => p.flag === '/' + MANIFEST[id].file)
      assert.ok(parts.length, id)
      for (const p of parts) assert.ok(Math.abs(p.rect[2] / p.rect[3] - aspect(p.flag)) < 0.05 * aspect(p.flag), `${id} on the poster: ${p.rect}`)
    }
    // Argentina's flag covers its outline's main body, so it's far wider than the land.
    const arPart = FLAG_MAP_PARTS.filter(p => p.flag === '/' + MANIFEST.ar.file).sort((p, q) => q.rect[3] - p.rect[3])[0]
    const ys = arPart.d.match(/-?\d+(?:\.\d+)?/g).map(Number).filter((_, k) => k % 2)
    assert.ok(arPart.rect[3] > 0.85 * (Math.max(...ys) - Math.min(...ys)), `Argentina on the poster, top to bottom: ${arPart.rect}`)
    const ruPart = FLAG_MAP_PARTS.filter(p => p.flag === '/' + MANIFEST.ru.file).sort((p, q) => q.rect[2] - p.rect[2])[0]
    assert.ok(ruPart.rect[2] / ruPart.rect[3] > aspect(ruPart.flag) * 1.5, 'Russia stretched on the poster')
  })
})

dataTest('every hosted flag is downloaded, credited and free to reuse', () => {
  const entries = Object.entries(MANIFEST)
  assert.ok(entries.length > 0, 'scripts/flagmap/flags.json is empty: run scripts/flagmap/flags.mjs')
  const files = new Set()
  const kindOf = id => /^\d{5}$/.test(id) ? 'county' : /^\d{10}$/.test(id) ? 'town' : /^\d{7}$/.test(id) ? 'place' : /^ca\d{4}$/.test(id) ? 'division' : /^ca\d{7}$/.test(id) ? 'subdivision'
    : /^[a-z]{2}$/.test(id) ? 'country' : /^(br\d{7}|nl\d{4}|ch\d{1,4}|jp\d{5}|de\d{8}|mx\d{5}|es\d{5}|fr(\d{2}|2[AB])\d{3}|at\d{5}|pl\d{7}|co\d{5}|pt\d{4}|ar\d{5}|be\d{2}(?!000)\d{3}|it\d{6}|cz\d{6})$/.test(id) ? 'municipality' : /^(de\d{5}|at\d{3}|pl\d{4}|be\d{2}000|cz\d{4})$/.test(id) ? 'district' : /^pt\d{4}[0-9A-Z]{2}$/.test(id) ? 'parish'
    : /^gb-[a-z-]+$/.test(id) ? 'gb-county' : /^gb[ENSW]\d{8}$/.test(id) ? 'gb-district' : DIVISION_ID.test(id) ? 'region' : null
  // (A division's flag is its Wikidata item's; in Africa and Oceania, failing that, the one the app's own lists give it.)
  // (A Canadian place's, failing Wikidata, its own article's (in English, French or both), or a Commons file named for it;
  // a census division that is one subdivision gives it its flag.)
  const CA = ['SGC', 'Wikipedia (en)', 'Wikipedia (fr)', 'Wikipedia (en, fr)']
  const VIA = { county: ['FIPS', 'GNIS'], town: ['GNIS', 'FIPS 55'], place: ['GNIS', 'FIPS 55'], division: CA, subdivision: [...CA, 'Commons, by name', ...CA.map(v => `${v}, its census division`)], country: ['app'], region: ['Wikidata', 'ISO 3166-2', 'app', 'NIS code'], municipality: ['IBGE', 'CBS', 'BFS', 'dantai code', 'AGS', 'INEGI municipality', 'INEGI locality (seat)', 'INE code', 'INSEE', 'Gemeindekennziffer', 'TERYT', 'TERYT (the town)', 'DANE code', 'Wikidata (city)', 'Wikidata (province and name)', 'Wikidata, its municipality', 'NIS code', 'ISTAT code', 'Czech municipality ID', 'Czech city district ID'], district: ['Kreisschlüssel', 'AGS', 'Gemeindekennziffer', 'TERYT', 'TERYT (the city)', 'NIS code', 'Czech municipality ID'], parish: ['INE code'],
    // (The UK's: a ceremonial county's item, or a district's by its GSS code, Natural Earth's item for it, its own town's, or the app's: uk.mjs.)
    'gb-county': ['Wikidata'], 'gb-district': ['GSS code', 'Natural Earth', 'Wikidata, its town', 'app'] }
  for (const [geoid, m] of entries) {
    assert.ok(kindOf(geoid), geoid)
    assert.equal(m.kind, kindOf(geoid), geoid)
    // Ours are SVGs or WebPs (flags.mjs re-encodes every PNG, JPEG and GIF: webp.py).
    assert.match(m.file, /^(flagmap\/f\/[0-9a-f]{16}\.(svg|webp)|cf\/[0-9a-f]{16}\.(svg|png|jpg|gif|webp)|flags\/[a-z0-9/-]+\.(svg|png|jpg|gif|webp))$/, geoid)
    const file = path.join(ROOT, 'public', m.file)
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 100, `${geoid}: ${m.file} is missing`)
    assert.ok(m.w > 0 && m.h > 0, `${geoid}: size`)
    if (m.file.endsWith('.webp')) assert.deepEqual(imageSize(file), { w: m.w, h: m.h }, `${geoid}: ${m.file}'s size`)
    assert.match(m.commons, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, geoid)
    assert.match(m.licence, /^(Public domain|CC0|CC BY(-SA)? [\d.]+( [A-Za-z-]+)?|Licence Ouverte|OGL-[a-z]{2} [\d.]+)$/, `${geoid}: licence ${m.licence}`)
    if ((m.via !== 'app' && m.via !== 'Commons, by name') || m.wikidata) assert.match(m.wikidata, /^Q\d+$/, geoid)
    if (m.kind === 'region' && m.via === 'app') assert.ok([...AFRICA, ...OCEANIA].some(u => geoid.startsWith(u.id.toUpperCase())), `${geoid}: the app's flag, for Africa and Oceania only`)
    assert.ok(VIA[m.kind].includes(m.via), `${geoid}: via ${m.via}`)
    if (m.via === 'CBS') assert.match(geoid, /^nl/, geoid)
    if (m.via === 'BFS') assert.match(geoid, /^ch/, geoid)
    if (m.via === 'IBGE') assert.match(geoid, /^br/, geoid)
    if (m.via === 'dantai code') assert.match(geoid, /^jp/, geoid)
    if (m.via === 'AGS' || m.via === 'Kreisschlüssel') assert.match(geoid, /^de\d/, geoid)
    if (/^INEGI/.test(m.via)) assert.match(geoid, /^mx\d{5}$/, geoid)
    if (m.via === 'INSEE') assert.match(geoid, /^fr(\d{2}|2[AB])\d{3}$/, geoid)
    if (m.via === 'ISO 3166-2') assert.ok([...AFRICA, ...ASIA, ...OCEANIA].some(u => geoid.startsWith(u.id.toUpperCase())) || UNITS.some(u => u.regions?.names[geoid]), `${geoid}: by ISO code in Africa, Asia and Oceania, or a region`)
    files.add(path.basename(m.file))
  }
  // Never a flag no level shows: DC is its own last level (its one county never shown), and a
  // region that is one division (the Aosta Valley) the last level, with the region's flag.
  for (const id of ['11001', 'IT-AO']) assert.equal(MANIFEST[id], undefined, id)
  // Nothing in public/flagmap/f/ that no area uses.
  // (Nor any a live config's country shows: its own countries/<cc>.flags.json has them, country.mjs.)
  const configFiles = configFlagFiles()
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'public/flagmap/f')).filter(f => !files.has(f) && !configFiles.has(f)), [])
})

test('the flags are re-encoded with one pinned Pillow, so every machine writes the same bytes', () => {
  // webp.py runs in common.mjs's virtual environment, set up from requirements.txt.
  const pins = read('scripts/flagmap/requirements.txt').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  assert.ok(pins.length > 0)
  for (const p of pins) assert.match(p, /^[a-z0-9_-]+==\d+(\.\d+)*$/i, `${p}: pin an exact version`)
  assert.ok(pins.some(p => /^pillow==/i.test(p)), 'Pillow is pinned')
})

/** An area's rings from a level's TopoJSON. */
function areasOf(topo) {
  return feature(topo, topo.objects.areas).features.map(f => ({
    p: f.properties,
    polys: !f.geometry ? [] : f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
  }))
}
function checkLevel(rel, { flagOf }) {
  const topo = geo(rel)
  assert.ok(topo.transform, `${rel}: quantized`)
  checkAreas(rel, areasOf(topo), flagOf)
  if (topo.objects.patches) checkAreas(rel, patchesOf(topo), p => MANIFEST[p.id]?.file ?? CONFIG_FLAGS[p.id]?.file ?? null)
  return topo
}
/** A level's patches: the flagged descendants showing through its unflagged areas. */
function patchesOf(topo) {
  if (!topo.objects.patches) return []
  return feature(topo, topo.objects.patches).features.map(f => ({
    p: f.properties,
    polys: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
  }))
}
function checkAreas(rel, list, flagOf) {
  for (const { p, polys } of list) {
    assert.ok(p.id && p.n, `${rel}: id and name`)
    // (The rest of a US county outside its towns and cities: no flag, no label.)
    if (p.r) { assert.ok(/^\d{5}r$/.test(p.id) && !p.f && !p.lp && !p.k, `${rel} ${p.id}: the county's rest`); continue }
    assert.ok(Array.isArray(p.lp) && p.lp.length === 2, `${rel} ${p.id}: label point`)
    const want = flagOf(p)
    assert.equal(p.f ?? null, want, `${rel} ${p.id} (${p.n}): flag`)
    if (!p.f) continue
    assert.ok(fs.existsSync(path.join(ROOT, 'public', p.f)), `${rel} ${p.id}: ${p.f}`)
    assert.ok(p.fa > 0.2 && p.fa < 4, `${rel} ${p.id}: proportions: from a hanging banner to a wide flag, never a pennant`)
    // Landmasses numbered 0, 1, … with none empty: the app glues a flag to each (src/flagmap/fit.ts).
    const groups = polys.map((_, i) => p.fg?.[i] ?? 0)
    assert.equal(new Set(groups).size, Math.max(...groups) + 1, `${rel} ${p.id}: landmasses`)
    assert.ok(!p.fg || p.fg.length === polys.length, `${rel} ${p.id}: a landmass for each polygon`)
  }
}

const boxOf = a => a.polys.reduce((b, p) => { const r = ringBox(p[0]); return [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])] }, [Infinity, Infinity, -Infinity, -Infinity])

dataTest('the first level: every country and territory of the world, each with its national flag', () => {
  const topo = checkLevel('countries.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })
  const areas = areasOf(topo)
  assert.deepEqual([...new Set(areas.map(a => a.p.id))], UNITS.map(u => u.id), 'every unit, in order')
  assert.deepEqual(UNITS.map(u => u.id), [...AMERICAS, ...EUROPE, ...AFRICA, ...ASIA, ...OCEANIA].map(u => u.id), 'the Americas, then Europe, Africa, Asia and Oceania')
  assert.equal(new Set(UNITS.map(u => u.id)).size, UNITS.length, 'one unit per id')
  for (const u of UNITS) {
    const a = areas.find(x => x.p.id === u.id)
    assert.ok(a.polys.length, `${u.id}: drawn`)
    if (u.flag) assert.equal(MANIFEST[u.id].via, 'app', `${u.id}: the app's flag`)
    else assert.equal(a.p.f, undefined, `${u.id}: no flag of its own`)
  }
  // The app's own national flags: the same files as the rest of the app.
  for (const [id, file] of [['us', 'cf/85882d260fbabfc3.svg'], ['ca', 'cf/f5d4a857364ea888.svg'], ['mx', 'cf/b7ceca44d82e516a.svg'], ['br', 'cf/51bb3aa36de6bf74.svg']]) {
    assert.equal(areas.find(a => a.p.id === id).p.f, file, id)
  }
  // French Guiana, Guadeloupe and Saint Barthélemy fly France's flag; Martinique its own.
  for (const id of ['gf', 'gp', 'bl']) assert.equal(areas.find(a => a.p.id === id).p.f, 'cf/506a790117cd5910.svg', id)
  assert.notEqual(areas.find(a => a.p.id === 'mq').p.f, 'cf/506a790117cd5910.svg')
  // The US in three parts; Hawaii's islands each carry their own flag.
  const us = areas.filter(a => a.p.id === 'us')
  assert.equal(us.length, 3)
  assert.ok(Math.max(...us[2].p.fg) + 1 >= 4, `Hawaii: ${Math.max(...us[2].p.fg) + 1} flags`)
  for (const a of us) assert.equal(a.p.k, 'a1/us')
  // Alaska next to the Yukon; Hawaii in its true place, out in the Pacific southwest of California.
  const [l48, ak, hi] = us.map(boxOf), ca = boxOf(areas.find(a => a.p.id === 'ca'))
  assert.ok(ak[3] < l48[1] + (l48[3] - l48[1]) * 0.2, 'Alaska is north of the lower 48')
  assert.ok(ak[2] > ca[0] && ak[0] < ca[0], "Alaska's east reaches Canada's west")
  assert.ok(hi[2] < l48[0] && hi[1] > l48[1] + (l48[3] - l48[1]) * 0.5, 'Hawaii is west and south of the lower 48')
  assert.ok(hi[0] > ak[0] - 400, 'Hawaii is where it is, not far out west')
  // Each country with divisions leads to them.
  for (const a of areas) if (a.p.k) assert.ok(fs.existsSync(path.join(GEO, `${a.p.k}.json`)), a.p.k)
  assert.equal(areas.find(a => a.p.id === 'mx').p.k, 'a1/mx')
  assert.equal(areas.find(a => a.p.id === 'aw').p.k, undefined, 'Aruba is one division: the last level')
  // The Caribbean Netherlands has no flag of its own: Bonaire, Saba and Sint Eustatius show through.
  const bq = patchesOf(topo).filter(x => x.p.p === 'bq').map(x => x.p.id).sort()
  assert.deepEqual(bq, ['NL-BQ1', 'NL-BQ2', 'NL-BQ3'])
  assert.equal(fs.existsSync(path.join(GEO, 'na.json')), false, 'the old first level is gone')
})

test('Europe on the first level: every country and territory, microstates and Crown dependencies included', () => {
  const areas = areasOf(geo('countries.json'))
  const ids = new Set(areas.map(a => a.p.id))
  for (const id of ['de', 'fr', 'gb', 'it', 'es', 'pt', 'nl', 'be', 'ch', 'at', 'pl', 'ua', 'ru', 'tr', 'cy', 'ge', 'am', 'az', 'is', 'no', 'se', 'fi', 'xk',
    'va', 'mc', 'sm', 'li', 'ad', 'mt', 'fo', 'gi', 'ax', 'im', 'je', 'gg', 'sj']) assert.ok(ids.has(id), id)
  assert.ok(ids.has('kz') && ASIA.some(u => u.id === 'kz') && !EUROPE.some(u => u.id === 'kz'), "Kazakhstan is Asia's")
  // Each with its own flag; Svalbard and Jan Mayen fly Norway's, Akrotiri and Dhekelia the Union Flag.
  const flag = id => areas.find(a => a.p.id === id).p.f
  for (const id of ['va', 'mc', 'sm', 'li', 'ad', 'mt', 'fo', 'gi', 'ax', 'im', 'je', 'gg', 'xk']) assert.ok(flag(id), `${id}: its own flag`)
  assert.equal(flag('sj'), flag('no'))
  assert.equal(flag('xd'), flag('gb'))
  assert.notEqual(flag('ax'), flag('fi'))
  // The microstates are drawn, however small.
  // (Natural Earth's Vatican is a token 120 m across: the first level's finer grid keeps it a shape, not a point.)
  const area = r => Math.abs(r.reduce((a, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * y }, 0) / 2)
  for (const id of ['va', 'mc', 'sm', 'li', 'ad', 'gi']) assert.ok(areas.find(a => a.p.id === id).polys.some(p => area(p[0]) > 1e-4), `${id}: drawn`)
  // Russia in one piece: Chukotka carried on east past 180°, never next to Alaska (carried the other way).
  const ru = areas.filter(a => a.p.id === 'ru')
  assert.equal(ru.length, 1)
  const rb = boxOf(ru[0]), ak = boxOf(areas.filter(a => a.p.id === 'us')[1])
  assert.ok(rb[2] > equalEarth(180, 66)[0], "Chukotka's tip is east of 180°")
  assert.ok(rb[2] < equalEarth(195, 66)[0], 'but not much')
  assert.ok(ak[2] < 0 && rb[0] > 0, 'Alaska and Russia on opposite sides of the map')
  // Crimea is Ukraine's: its land (Simferopol) is in Ukraine's outline, not Russia's.
  const [sx, sy] = equalEarth(34.1, 44.95)
  const inside = (a, x, y) => a.polys.some(poly => { let c = false; const r = poly[0]; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c })
  assert.ok(inside(areas.find(a => a.p.id === 'ua'), sx, sy), 'Crimea in Ukraine')
  assert.ok(!inside(ru[0], sx, sy), 'not in Russia')
  // Northern Cyprus is Cyprus's (Kyrenia), and Kosovo its own.
  const [kx, ky] = equalEarth(33.32, 35.33)
  assert.ok(inside(areas.find(a => a.p.id === 'cy'), kx, ky), 'Kyrenia in Cyprus')
})

dataTest("every country's first-level divisions: flags from flags.json (Wikidata), or plain", () => {
  let files = 0
  for (const u of UNITS) {
    const rel = `a1/${u.id}.json`
    if (!fs.existsSync(path.join(GEO, rel)) || u.id === 'us' || u.id === 'ca' || u.id === 'gb' || BUILT_FROM_CONFIG.includes(u.id)) continue // (the UK, and the countries built from a config: their own tests)
    files++
    const areas = areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null }))
    assert.ok(areas.length > 1, rel)
    for (const { p } of areas) {
      assert.match(p.id, DIVISION_ID, `${rel}: ${p.id}`)
      // Brazil's states, the Dutch provinces and the Swiss cantons lead to their municipalities, Germany's states to their districts; a region to its divisions
      // (a Spanish community that is one province, to its municipalities).
      const deeper = { br: /^br\/m\/\d\d$/, nl: /^nl\/m\/[A-Z]{2}$/, ch: /^ch\/m\/[A-Z]{2}$/, jp: /^jp\/m\/\d\d$/, de: /^de\/k\/[A-Z]{2}$/, mx: /^mx\/m\/[A-Z]{3}$/, at: /^at\/b\/\d$/, pl: /^pl\/p\/\d\d$/, co: /^co\/m\/\d\d$/, ar: /^ar\/d\/\d\d$/, cz: /^cz\/o\/[A-Z]{2}$/, it: /^(a2\/IT-\d\d|it\/c\/AO)$/, be: /^be\/(a\/[A-Z]{3}|m\/\d{5})$/, es: /^(a2\/ES-[A-Z]{2}|es\/m\/\d\d)$/, pt: /^pt\/m\/\d\d$/ }[u.id] ?? (u.regions && u.sub !== false ? /^a2\/([A-Z]{2}-[A-Z0-9]{1,3}|[A-Z]{2}\d{1,6})$/ : null)
      if (!deeper) assert.equal(p.k, undefined, `${rel}: ${p.id}: the last level`)
      else if (p.k) assert.match(p.k, deeper, `${rel}: ${p.id}`)
    }
  }
  assert.ok(files >= 85, `${files} countries with divisions`)
  const mx = areasOf(geo('a1/mx.json')).map(a => a.p)
  assert.equal(mx.length, 32, "Mexico's 31 states and Mexico City")
  assert.equal(mx.find(p => p.id === 'MX-DIF').n, 'Ciudad de México')
  assert.equal(mx.find(p => p.id === 'MX-DIF').en, 'Mexico City', 'the key of its translations')
  assert.equal(areasOf(geo('a1/ar.json')).length, 24, "Argentina's 23 provinces and Buenos Aires")
})

dataTest("Brazil: 27 states (IBGE's, their names), each but the Federal District with its municipalities", async () => {
  const states = areasOf(checkLevel('a1/br.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  assert.equal(states.length, 27)
  assert.equal(states.find(p => p.id === 'BR-SP').n, 'São Paulo')
  let municipalities = 0
  for (const s of states) {
    if (s.id === 'BR-DF') { assert.equal(s.k, undefined, 'Brasília is the whole Federal District'); continue }
    const uf = s.k.slice(5)
    for (const { p } of areasOf(checkLevel(`${s.k}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null }))) {
      municipalities++
      assert.match(p.id, new RegExp(`^br${uf}\\d{5}$`), p.id)
      assert.equal(p.k, undefined, `${p.n}: the last level`)
    }
  }
  assert.equal(municipalities, 5569, '5,570 municipalities, Brasília being the Federal District')
  const sp = areasOf(geo('br/m/35.json')).find(a => a.p.id === 'br3550308').p
  assert.equal(sp.n, 'São Paulo')
})

dataTest("Europe's divisions: the level that matters, and a tap deeper where the finer one has flags", () => {
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  const count = (rel, n, what) => { const l = level(rel); assert.equal(l.length, n, `${rel}: ${what}`); return l }
  const de = count('a1/de.json', 16, "Germany's states")
  const by = de.find(p => p.id === 'DE-BY')
  assert.equal(by.n, 'Bayern', 'its official name')
  assert.equal(by.en, 'Bavaria', 'the key of its translations')
  count('a1/at.json', 9, "Austria's states")
  count('a1/pl.json', 16, "Poland's voivodeships")
  count('a1/hu.json', 20, "Hungary's 19 counties and Budapest (its cities with county rights are in their counties)")
  count('a1/no.json', 15, "Norway's counties since 2024")
  count('a1/ba.json', 12, "the Federation's ten cantons, Republika Srpska and Brčko")
  // Belarus's two Minsks: the region (ISO's BY-MI, the app's "by-mo") and the city (BY-HM, the app's "by-mi"),
  // each with its own name and the app's name as the key of its translations; the region still opens on its districts.
  const belarus = count('a1/by.json', 7, "Belarus's six regions and Minsk")
  const mi = belarus.find(p => p.id === 'BY-MI'), hm = belarus.find(p => p.id === 'BY-HM')
  assert.deepEqual([mi.n, mi.en, mi.k], ['Minsk Region', 'Minsk Oblast', 'by/r/MI'])
  assert.deepEqual([hm.n, hm.en], ['Minsk', 'Minsk City'])
  // Regions, each a tap away from its provinces, departments or council areas.
  const regions = (rel, n, what, total, below, deeper = false) => {
    const list = count(rel, n, what)
    let kids = 0
    for (const p of list) {
      if (!p.k || (deeper && !p.k.startsWith('a2/'))) continue
      assert.equal(p.k, `a2/${p.id}`)
      for (const c of level(`${p.k}.json`)) {
        kids++
        assert.match(c.id, below, `${p.k}: ${c.id}`)
        if (!deeper) assert.equal(c.k, undefined, `${c.id}: the last level`)
      }
    }
    assert.equal(kids, total, `${rel}: ${total} below`)
    return list
  }
  // (Italy's provinces go on down to their comuni, and the Aosta Valley, one province, straight to its own: their own test.)
  const it = regions('a1/it.json', 20, "Italy's regions", 109, /^IT-[A-Z]{2}$/, true)
  assert.equal(it.find(p => p.id === 'IT-25').en, 'Lombardy')
  assert.equal(it.find(p => p.id === 'IT-23').k, 'it/c/AO')
  assert.equal(level('a2/IT-25.json').length, 12, "Lombardy's provinces")
  // (Spain's provinces go on down to their municipalities: their own test.)
  const es = regions('a1/es.json', 19, "Spain's 17 communities, Ceuta and Melilla", 43, /^ES-[A-Z]{1,2}$/, true)
  for (const id of ['ES-CE', 'ES-ML']) assert.equal(es.find(p => p.id === id).k, undefined, `${id}: one municipality`)
  for (const id of ['ES-MD', 'ES-AS']) assert.match(es.find(p => p.id === id).k, /^es\/m\/\d\d$/, `${id}: one province, straight to its municipalities`)
  assert.equal(level('a2/ES-CT.json').length, 4, "Catalonia's provinces")
  // (France's departments go on down to their communes, but Paris: their own test.)
  regions('a1/fr.json', 13, "France's metropolitan regions", 96, /^FR-(\d\d|2[AB])$/, true)
  assert.equal(level('a2/FR-IDF.json').length, 8, "Île-de-France's departments")
  // Disputed places: Crimea and Sevastopol are Ukraine's; Russia has every federal subject but them.
  const ua = count('a1/ua.json', 27, "Ukraine's oblasts, Kyiv, Crimea and Sevastopol").map(p => p.id)
  for (const id of ['UA-43', 'UA-40']) assert.ok(ua.includes(id), id)
  const ru = level('a1/ru.json')
  assert.ok(ru.length >= 80 && ru.length <= 85, `${ru.length} federal subjects`)
  assert.ok(!ru.some(p => /^UA-/.test(p.id)), 'no Ukrainian division in Russia')
  assert.equal(ru.find(p => p.id === 'RU-MOW').n, 'Moscow', 'in English, Moscow the city')
  assert.equal(ru.find(p => p.id === 'RU-ALT').n, 'Altai Krai')
  if (MANIFEST['RU-ALT']) assert.equal(MANIFEST['RU-ALT'].wikidata, 'Q5942', "Altai Krai's own flag, not the Altai Republic's")
  // Northern Cyprus is one division of Cyprus, with no flag of its own.
  const cy = level('a1/cy.json')
  assert.equal(cy.find(p => p.n === 'Northern Cyprus').f, undefined)
  // Each dissolved region found its flag by its ISO code.
  for (const id of ['IT-25', 'ES-CT', 'FR-BRE', 'GB-SCT', 'GB-WLS', 'GB-ENG']) if (MANIFEST[id]) assert.equal(MANIFEST[id].via, 'ISO 3166-2', id)
})

dataTest("the UK: four nations, then England's 48 ceremonial counties, Scotland's 32 council areas, Wales's 22 principal areas and Northern Ireland's 11 districts, then England's districts (the ONS's)", async () => {
  const { CEREMONIAL } = await import('./flagmap/uk.mjs')
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  const nations = level('a1/gb.json')
  assert.deepEqual(nations.map(p => [p.id, p.n, p.k]), [['GB-ENG', 'England', 'gb/c/ENG'], ['GB-NIR', 'Northern Ireland', 'gb/c/NIR'], ['GB-SCT', 'Scotland', 'gb/c/SCT'], ['GB-WLS', 'Wales', 'gb/c/WLS']])
  for (const id of ['GB-ENG', 'GB-SCT', 'GB-WLS']) assert.ok(nations.find(p => p.id === id).f, `${id}: its flag`)
  assert.equal(nations.find(p => p.id === 'GB-NIR').f, undefined, 'Northern Ireland: no flag of its own')
  // Belfast's flag shows through Northern Ireland.
  assert.deepEqual(geo('a1/gb.json').objects.patches.geometries.map(g => g.properties.id), ['gbN09000003'])
  const counties = level('gb/c/ENG.json')
  assert.equal(counties.length, 48, "England's ceremonial counties")
  assert.deepEqual(counties.map(p => p.id).sort(), CEREMONIAL.map(c => c.id).sort())
  for (const p of counties) assert.match(p.id, /^gb-[a-z-]{1,21}$/, 'a plain id a deep link can carry')
  // Every English district is in exactly one county.
  const lads = CEREMONIAL.flatMap(c => c.lads)
  assert.equal(lads.length, 296)
  assert.equal(new Set(lads).size, 296)
  let districts = 0
  for (const c of counties) {
    const own = CEREMONIAL.find(x => x.id === c.id)
    if (own.lads.length === 1) { assert.equal(c.k, undefined, `${c.n}: one district, the last level`); continue }
    assert.equal(c.k, `gb/d/${own.slug}`, c.n)
    const kids = level(`${c.k}.json`)
    assert.deepEqual(kids.map(p => p.id.slice(2)).sort(), [...own.lads].sort(), c.n)
    for (const p of kids) assert.equal(p.k, undefined, `${p.n}: the last level`)
    districts += kids.length
  }
  assert.equal(districts, 290, 'England\'s districts below their counties (six counties are one district)')
  const scotland = level('gb/c/SCT.json'), wales = level('gb/c/WLS.json'), ni = level('gb/c/NIR.json')
  assert.equal(scotland.length, 32, "Scotland's council areas")
  assert.equal(wales.length, 22, "Wales's principal areas")
  assert.equal(ni.length, 11, "Northern Ireland's districts")
  for (const [list, re] of [[scotland, /^gbS12\d{6}$/], [wales, /^gbW06\d{6}$/], [ni, /^gbN09\d{6}$/]]) {
    for (const p of list) { assert.match(p.id, re); assert.equal(p.k, undefined, `${p.n}: the last level`) }
  }
  assert.equal(scotland.find(p => p.id === 'gbS12000017').n, 'Highland')
  assert.equal(ni.find(p => p.id === 'gbN09000003').n, 'Belfast')
  // Names as people write them: no ", City of".
  assert.equal(level('gb/d/east-riding.json').find(p => p.id === 'gbE06000010').n, 'Kingston upon Hull')
  // Old files are gone.
  assert.ok(!fs.readdirSync(path.join(GEO, 'a2')).some(f => /^GB-/.test(f)), 'no Natural Earth level of the UK left')
})

dataTest("the UK's flags: each county's and district's own, checked by eye", () => {
  const gb = Object.entries(MANIFEST).filter(([, m]) => m.kind === 'gb-county' || m.kind === 'gb-district')
  assert.ok(gb.length >= 88, `${gb.length} UK places with a flag`)
  assert.ok(gb.filter(([, m]) => m.kind === 'gb-county').length >= 43, 'ceremonial counties with a flag')
  const want = {
    'gb-cornwall': 'Flag_of_Cornwall.svg', 'gb-kent': 'FlagOfKent.svg', 'gb-devon': 'Flag_of_Devon.svg',
    'gb-lancashire': 'Lancashire_County_Flag.svg', 'gb-east-sussex': 'Flag_of_East_Sussex.svg', 'gb-west-sussex': 'Flag_of_West_Sussex.svg',
    'gb-north-yorkshire': 'North-Yorkshire-Flag.svg', 'gb-east-riding': 'Flag_of_the_East_Riding_of_Yorkshire.svg',
    'gb-durham': 'Flag_of_County_Durham.svg', 'gb-gloucestershire': 'Severn_Cross.svg', 'gb-city-of-london': 'Flag_of_the_City_of_London.svg',
    gbE08000025: 'Flag_of_Birmingham,_United_Kingdom.svg', gbE07000138: 'Flag_of_Lincoln.svg', gbE06000053: 'ScillonianCross.svg',
    gbS12000027: 'Flag_of_Shetland.svg', gbS12000036: 'Flag_of_Edinburgh.svg', gbW06000002: 'Flag_of_Gwynedd.svg',
    gbW06000001: 'Flag_of_Anglesey.svg', gbN09000003: 'Flag_of_Belfast.svg',
  }
  for (const [id, file] of Object.entries(want)) assert.equal(MANIFEST[id]?.commons, 'https://commons.wikimedia.org/wiki/File:' + encodeURI(file), id)
  // Never an unofficial flag (West Yorkshire's and Greater Manchester's are, by their files' own names); no flag on record stays plain.
  for (const id of ['gb-west-yorkshire', 'gb-greater-manchester', 'gb-tyne-and-wear', 'gbS12000047', 'gbS12000017']) assert.equal(MANIFEST[id], undefined, id)
  for (const [, m] of gb) assert.doesNotMatch(decodeURIComponent(m.commons), /unofficial/i)
  // Every flag is on its place's map.
  const where = new Map()
  for (const f of ['ENG', 'SCT', 'WLS', 'NIR']) for (const a of areasOf(geo(`gb/c/${f}.json`))) where.set(a.p.id, a.p)
  for (const f of fs.readdirSync(path.join(GEO, 'gb/d'))) for (const a of areasOf(geo(`gb/d/${f}`))) where.set(a.p.id, a.p)
  for (const [id, m] of gb) assert.equal(where.get(id)?.f, m.file, `${id} on the map`)
})

dataTest("Spain: communities, provinces, then their 8,132 municipalities (the IGN's), by INE code", async () => {
  const { PROVINCE } = await import('./flagmap/spain.mjs')
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  // Each province's municipalities, as the INE counts them (2025).
  const COUNT = { '01': 51, '02': 87, '03': 141, '04': 103, '05': 248, '06': 165, '07': 67, '08': 311, '09': 371, 10: 223, 11: 45, 12: 135, 13: 102,
    14: 77, 15: 93, 16: 238, 17: 221, 18: 174, 19: 288, 20: 88, 21: 80, 22: 202, 23: 97, 24: 211, 25: 231, 26: 174, 27: 67, 28: 179, 29: 103,
    30: 45, 31: 272, 32: 92, 33: 78, 34: 191, 35: 34, 36: 61, 37: 362, 38: 54, 39: 102, 40: 209, 41: 106, 42: 183, 43: 184, 44: 236, 45: 204,
    46: 266, 47: 225, 48: 113, 49: 248, 50: 293, 51: 1, 52: 1 }
  // Down the map as a player goes: a community, its provinces (or the community, where it is one), their municipalities.
  const keys = new Set()
  const all = new Map()
  const byProvince = new Map()
  const visit = (p, provinceId) => {
    const code = Object.keys(PROVINCE).find(c => PROVINCE[c][0] === provinceId)
    assert.ok(code, provinceId)
    if (COUNT[code] === 1) { assert.equal(p.k, undefined, `${p.n}: one municipality, the last level`); return }
    assert.equal(p.k, `es/m/${code}`, p.n)
    keys.add(`${p.k}.json`)
    const kids = level(`${p.k}.json`)
    byProvince.set(code, kids.length)
    for (const m of kids) {
      assert.match(m.id, new RegExp(`^es${code}\\d{3}$`), m.id)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
      assert.ok(!all.has(m.id), `${m.id} once`)
      all.set(m.id, m)
    }
  }
  const ONE = { 'ES-MD': 'ES-M', 'ES-AS': 'ES-O', 'ES-CB': 'ES-S', 'ES-RI': 'ES-LO', 'ES-NC': 'ES-NA', 'ES-MC': 'ES-MU', 'ES-IB': 'ES-PM', 'ES-CE': 'ES-CE', 'ES-ML': 'ES-ML' }
  for (const c of level('a1/es.json')) {
    if (ONE[c.id]) visit(c, ONE[c.id])
    else {
      assert.equal(c.k, `a2/${c.id}`, c.n)
      for (const p of level(`${c.k}.json`)) visit(p, p.id)
    }
  }
  assert.deepEqual(Object.fromEntries([...byProvince].sort()), Object.fromEntries(Object.entries(COUNT).filter(([, n]) => n > 1).sort()))
  assert.equal(all.size + 2, 8132, "Spain's 8,132 municipalities (Ceuta and Melilla are their cities)")
  // Every file below es/ is a level the map reaches, and every level it reaches is there.
  assert.deepEqual(fs.readdirSync(path.join(GEO, 'es/m')).map(f => `es/m/${f}`).sort(), [...keys].sort())
  // Names as the IGN writes them; Ceuta and Melilla keep their flags.
  assert.equal(all.get('es28079').n, 'Madrid')
  assert.equal(all.get('es08019').n, 'Barcelona')
  assert.equal(all.get('es41091').n, 'Sevilla')
  for (const id of ['ES-CE', 'ES-ML']) assert.ok(level('a1/es.json').find(p => p.id === id).f, id)
  // Every municipal flag is on its municipality's map.
  const es = Object.entries(MANIFEST).filter(([id]) => /^es\d{5}$/.test(id))
  for (const [id, m] of es) assert.equal(all.get(id)?.f, m.file, `${id} on the map`)
})

test("Spain's municipal flags: each one's own, by its INE code, checked by eye", () => {
  const es = Object.entries(MANIFEST).filter(([id]) => /^es\d{5}$/.test(id))
  assert.ok(es.length >= 3900, `${es.length} Spanish municipalities with a flag`)
  for (const [id, m] of es) {
    assert.equal(m.kind, 'municipality', id)
    assert.equal(m.via, 'INE code', id)
    assert.match(m.wikidata, /^Q\d+$/, id)
    assert.doesNotMatch(decodeURIComponent(m.commons), /File:(Escudo|Coat_of_arms)|unofficial|no_oficial/i, id)
  }
  const want = {
    es28079: 'Bandera_de_la_ciudad_de_Madrid.svg', es08019: 'Flag_of_Barcelona.svg', es46250: 'Flag_of_the_Land_of_Valencia_(official).svg',
    es41091: 'Flag_of_Sevilla,_Spain.svg', es50297: 'Zaragoza_(ciudad).svg', es29067: 'Flag_of_Málaga,_Spain.svg', es48020: 'Bandera_de_Bilbao.svg',
    es07040: 'Flag_of_Mallorca.svg', es20069: 'Bandera_de_San_Sebastián.svg', es15078: 'Bandera_de_Santiago_de_Compostela.svg',
    es17124: 'Bandera_de_Pals.svg', es17126: 'Bandera_de_Parlavà.svg', es17019: 'Bandera_de_Besalú.svg', es16190: 'Bandera_de_San_Clemente.svg',
  }
  for (const [id, file] of Object.entries(want)) assert.equal(MANIFEST[id]?.commons, 'https://commons.wikimedia.org/wiki/File:' + encodeURI(file), id)
  // Ceuta and Melilla are their communities: their flags are there, not twice.
  for (const id of ['es51001', 'es52001']) assert.equal(MANIFEST[id], undefined, id)
})

dataTest("the Netherlands: 12 provinces (CBS's), then their municipalities", () => {
  const provinces = areasOf(checkLevel('a1/nl.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  assert.deepEqual(provinces.map(p => p.id), ['NL-DR', 'NL-FL', 'NL-FR', 'NL-GE', 'NL-GR', 'NL-LI', 'NL-NB', 'NL-NH', 'NL-OV', 'NL-UT', 'NL-ZE', 'NL-ZH'])
  assert.equal(provinces.find(p => p.id === 'NL-FR').n, 'Fryslân', "CBS's name")
  let municipalities = 0
  for (const p of provinces) {
    assert.equal(p.k, `nl/m/${p.id.slice(3)}`)
    for (const { p: m } of areasOf(checkLevel(`${p.k}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null }))) {
      municipalities++
      assert.match(m.id, /^nl\d{4}$/)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
    }
  }
  assert.equal(municipalities, 342, "the Netherlands' 342 municipalities of 2026")
  assert.equal(areasOf(geo('nl/m/NH.json')).find(a => a.p.id === 'nl0363').p.n, 'Amsterdam')
})

dataTest("Switzerland: 26 cantons (swisstopo's), then their municipalities", () => {
  const cantons = areasOf(checkLevel('a1/ch.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  assert.equal(cantons.length, 26)
  let municipalities = 0
  for (const p of cantons) {
    assert.match(p.id, /^CH-[A-Z]{2}$/)
    assert.equal(p.k, `ch/m/${p.id.slice(3)}`)
    for (const { p: m } of areasOf(checkLevel(`${p.k}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null }))) {
      municipalities++
      assert.match(m.id, /^ch\d{1,4}$/)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
    }
  }
  assert.ok(municipalities >= 2100 && municipalities <= 2130, `${municipalities} municipalities`)
  assert.equal(areasOf(geo('ch/m/ZH.json')).find(a => a.p.id === 'ch261').p.n, 'Zürich')
})

dataTest("Germany: its 16 states, then 399 districts and 10,832 municipalities (BKG's VG250), each in the file its key names", () => {
  const states = areasOf(geo('a1/de.json')).map(a => a.p)
  assert.equal(states.length, 16)
  // Each state's districts (Landkreise, Kreise and kreisfreie Städte) and each Landkreis's municipalities.
  const want = { SH: [15, 1100], NI: [45, 956], HB: [2, 0], NW: [53, 374], HE: [27, 419], RP: [36, 2288], BW: [44, 1094], BY: [96, 2192],
    SL: [6, 52], BB: [18, 409], MV: [8, 722], SN: [13, 415], ST: [14, 215], TH: [22, 596] }
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let districts = 0, municipalities = 0, cities = 0
  for (const s of states) {
    const st = s.id.slice(3)
    assert.equal(DE_STATES[Object.keys(DE_STATES).find(k => DE_STATES[k] === st)], st)
    // Berlin and Hamburg are each one city: the state is the last level.
    if (st === 'BE' || st === 'HH') { assert.equal(s.k, undefined, `${s.n}: the last level`); continue }
    assert.equal(s.k, `de/k/${st}`, s.n)
    const list = areasOf(checkLevel(`${s.k}.json`, { flagOf })).map(a => a.p)
    let munis = 0
    for (const d of list) {
      assert.match(d.id, /^de\d{5}$/, d.id)
      assert.equal(DE_STATES[d.id.slice(2, 4)], st, `${d.id} (${d.n}) is in ${s.n}`)
      if (!d.k) { cities++; continue } // a kreisfreie Stadt: its own one municipality, the last level
      assert.equal(d.k, `de/g/${d.id.slice(2)}`, `${d.n}: its municipalities' file is its key's`)
      const towns = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
      assert.ok(towns.length > 1, `${d.n}: more than one municipality`)
      for (const m of towns) {
        assert.match(m.id, /^de\d{8}$/, m.id)
        assert.equal(m.id.slice(2, 7), d.id.slice(2), `${m.n} (${m.id}) is in ${d.n}`)
        assert.equal(m.k, undefined, `${m.n}: the last level`)
      }
      munis += towns.length
    }
    assert.deepEqual([list.length, munis], want[st], `${s.n}: districts and municipalities`)
    districts += list.length
    municipalities += munis
  }
  assert.equal(districts, 399)
  assert.equal(cities, 105, 'the kreisfreie Städte and Stadtkreise, Bremen and Bremerhaven among them')
  assert.equal(municipalities, 10832)
  // Official names: the cities as they're called, the Landkreise with their kind.
  const district = (st, id) => areasOf(geo(`de/k/${st}.json`)).find(a => a.p.id === id)?.p
  assert.equal(district('BY', 'de09162').n, 'München')
  assert.equal(district('BY', 'de09184').n, 'Landkreis München')
  assert.equal(district('HE', 'de06412').n, 'Frankfurt am Main')
  assert.equal(district('NW', 'de05382').n, 'Rhein-Sieg-Kreis')
  assert.equal(district('SH', 'de01056').n, 'Kreis Pinneberg')
  assert.equal(district('NI', 'de03241').n, 'Region Hannover')
  assert.deepEqual(areasOf(geo('de/k/HB.json')).map(a => a.p.n), ['Bremen', 'Bremerhaven'])
  // Two of one name in a district are told apart: a town and the forest named for it, two villages by their Ämter.
  const helmstedt = areasOf(geo('de/g/03154.json')).map(a => a.p.n)
  assert.ok(helmstedt.includes('Helmstedt') && helmstedt.includes('Helmstedt (gemeindefreies Gebiet)'))
  const vg = areasOf(geo('de/g/13075.json')).map(a => a.p.n)
  assert.ok(vg.includes('Neuenkirchen (Amt Anklam-Land)') && vg.includes('Neuenkirchen (Amt Landhagen)'))
  // Islands Natural Earth leaves out are there: Helgoland, the Halligen.
  assert.ok(areasOf(geo('de/g/01056.json')).some(a => a.p.n === 'Helgoland'))
  assert.ok(areasOf(geo('de/g/01054.json')).some(a => a.p.n === 'Hallig Hooge'))
  // Flags checked by eye: the cities' own, the districts' own; a Landkreis's town in its file.
  for (const [file, id, name, flag] of [
    ['de/k/BY', 'de09162', 'München', 'Flag of Munich (striped).svg'],
    ['de/k/NW', 'de05315', 'Köln', 'Flagge Köln.svg'],
    ['de/k/HE', 'de06412', 'Frankfurt am Main', 'Flag of Frankfurt am Main.svg'],
    ['de/k/BW', 'de08111', 'Stuttgart', 'Flagge Stuttgart.svg'],
    ['de/k/NW', 'de05111', 'Düsseldorf', 'Flagge der Landeshauptstadt Duesseldorf.svg'], // its flag, not the banner beside it
    ['de/k/SN', 'de14713', 'Leipzig', 'Flag of Leipzig.svg'],
    ['de/k/SN', 'de14612', 'Dresden', 'Flag of Dresden.svg'],
    ['de/g/03241', 'de03241001', 'Hannover', 'Flagge Hannover.svg'],
    ['de/k/BY', 'de09564', 'Nürnberg', 'Flagge Nürnberg.svg'],
    ['de/k/HB', 'de04012', 'Bremerhaven', 'Flagge Bremerhaven.svg'],
    ['de/k/BY', 'de09184', 'Landkreis München', 'Flagge Landkreis München.svg'],
    ['de/k/NW', 'de05382', 'Rhein-Sieg-Kreis', 'DEU Rhein-Sieg-Kreis Flag.svg'],
    ['de/k/BW', 'de08115', 'Landkreis Böblingen', 'Flagge Landkreis Böblingen.svg'],
    ['de/k/NI', 'de03241', 'Region Hannover', 'Flagge Region Hannover.svg'],
  ]) {
    const p = areasOf(geo(`${file}.json`)).find(a => a.p.id === id)?.p
    assert.ok(p, `${name} in ${file}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  // The place card credits BKG, as its licence asks.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^de\\d\/\.test\(card\.id\) \? \["© GeoBasis-DE \/ BKG \(2026\) · dl-de\/by-2-0"/)
})

test("a French commune matches by its INSEE code; a flag or a banner Wikidata gives as its flag, never the arms", () => {
  assert.equal(inseeKey('29019'), '29019')
  assert.equal(inseeKey('2a004'), '2A004', "Corsica's codes")
  assert.equal(inseeKey('290190'), '')
  assert.equal(inseeKey('2C004'), '')
  const by = buildIndex([
    row('insee', 'Q12193', '29019', 'Flag of Brest.svg'),
    row('insee', 'Q1', '29001', 'Blason ville fr Argol (Finistère).svg'),
    row('insee', 'Q2', '29002', 'Blason de Arzano.svg'),
    row('insee', 'Q2', '29002', 'Drapeau de Arzano.svg'),
    row('insee', 'Q3', '67482', 'Banner of arms of Strasbourg.svg'),
    row('insee', 'Q4', '29003', 'Armoiries Audierne.svg'),
  ])
  assert.deepEqual(matchInsee('29019', by), { item: 'Q12193', file: 'Flag of Brest.svg', via: 'INSEE' })
  assert.equal(matchInsee('29001', by), null, 'a coat of arms is not a flag')
  assert.equal(matchInsee('29003', by), null, 'nor are armoiries')
  assert.equal(matchInsee('29002', by).file, 'Drapeau de Arzano.svg', 'the flag, not the arms beside it')
  assert.ok(matchInsee('67482', by), 'a banner of arms Wikidata gives as the flag is a flag')
  assert.equal(matchInsee('75056', by), null)
  // Names as the Code officiel géographique has them; two of one name in a département by their INSEE codes.
  const names = frenchNames([{ insee: '77404', name: 'Sainte-Colombe' }, { insee: '77405', name: 'Sainte-Colombe' }, { insee: '77001', name: 'Achères-la-Forêt' }])
  assert.equal(names.get('77001'), 'Achères-la-Forêt')
  assert.equal(names.get('77404'), 'Sainte-Colombe (77404)')
  assert.equal(frDept('2A004'), '2A')
  assert.equal(frDeptKey('FR-29'), 'fr/c/29')
})

/** Communes per département, as the Code officiel géographique of 1 January 2026 counts them (a few). */
const FR_COMMUNES = { '01': 391, '13': 119, '29': 277, '2A': 124, '2B': 236, '62': 887, '69': 266, '92': 36 }
/** Big cities' flags, checked by eye on the review sheet: [département, id, name, Commons file]. */
const FR_FLAGS = [
  ['13', 'fr13055', 'Marseille', 'Flag of Marseille.svg'],
  ['67', 'fr67482', 'Strasbourg', 'Flag of Strasbourg.svg'],
  ['29', 'fr29019', 'Brest', 'Brest flag.svg'],
  ['35', 'fr35238', 'Rennes', 'Drapeau Rennes.svg'],
  ['44', 'fr44109', 'Nantes', 'Nantes.svg'],
  ['2A', 'fr2A004', 'Ajaccio', 'Flag of Ajaccio.svg'],
  ['21', 'fr21231', 'Dijon', 'Flag of Dijon.svg'],
  ['83', 'fr83137', 'Toulon', 'Flag of Toulon.svg'],
]
dataTest("France: its 96 metropolitan départements, then 34,746 communes (IGN's ADMIN EXPRESS COG CARTO 2026), each in the file its département's key names", () => {
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  const depts = []
  for (const r of areasOf(geo('a1/fr.json')).map(a => a.p)) {
    assert.equal(r.k, `a2/${r.id}`, r.n)
    const level = checkLevel(`${r.k}.json`, { flagOf: p => p.f ?? null })
    for (const a of areasOf(level)) depts.push({ ...a.p, level, region: r.id })
  }
  assert.equal(depts.length, 96)
  let total = 0, flags = 0
  const seen = new Set()
  for (const d of depts) {
    const dep = d.id.slice(3)
    if (dep === '75') { assert.equal(d.k, undefined, 'Paris is one commune: the last level'); total++; continue }
    assert.equal(d.k, `fr/c/${dep}`, d.n)
    const communes = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
    assert.ok(communes.length > 1, d.n)
    for (const c of communes) {
      assert.match(c.id, /^fr(\d{2}|2[AB])\d{3}$/, c.id)
      assert.equal(c.id.slice(2, 4), dep, `${c.n} (${c.id}) is in ${d.n}`)
      assert.equal(c.k, undefined, `${c.n}: the last level`)
      assert.ok(!seen.has(c.id), c.id)
      seen.add(c.id)
      if (c.f) flags++
    }
    // No two of one name in a département.
    assert.equal(new Set(communes.map(c => c.n)).size, communes.length, `${d.n}: names told apart`)
    total += communes.length
  }
  assert.equal(total, 34746)
  assert.equal(flags, Object.keys(MANIFEST).filter(id => /^fr(\d|2[AB])/.test(id)).length, 'every flag found is on the map')
  // Communes by département, as the Code officiel géographique counts them.
  const count = dep => areasOf(geo(`fr/c/${dep}.json`)).length
  for (const [dep, n] of Object.entries(FR_COMMUNES)) assert.equal(count(dep), n, dep)
  // Départements without a flag show their flagged communes through them.
  const unflagged = depts.filter(d => !d.f && d.k)
  assert.ok(unflagged.length > 0)
  for (const d of unflagged) {
    const flagged = areasOf(geo(`${d.k}.json`)).filter(a => a.p.f).map(a => a.p.id)
    const through = patchesOf(d.level).filter(a => a.p.p === d.id).map(a => a.p.id)
    // (A commune too small to see at the region's zoom is left out.)
    if (flagged.length) assert.ok(through.length > 0, `${d.n}: its flagged communes show through`)
    for (const id of through) assert.ok(flagged.includes(id), `${id} through ${d.n}`)
  }
  // Official names: Paris, Lyon and Marseille one commune each.
  const commune = (dep, id) => areasOf(geo(`fr/c/${dep}.json`)).find(a => a.p.id === id)?.p
  // Never the arms or a logo: Montpellier's and Lille's items give only those; Lyon's flag is GFDL only.
  for (const [dep, id] of [['34', 'fr34172'], ['59', 'fr59350'], ['69', 'fr69123'], ['33', 'fr33063']]) assert.equal(commune(dep, id).f, undefined, id)
  assert.equal(commune('69', 'fr69123').n, 'Lyon')
  assert.equal(commune('13', 'fr13055').n, 'Marseille')
  assert.equal(commune('29', 'fr29019').n, 'Brest')
  assert.equal(commune('2A', 'fr2A004').n, 'Ajaccio')
  assert.equal(commune('62', 'fr62041').n, 'Arras')
  assert.ok(!fs.existsSync(path.join(GEO, 'fr/c/75.json')), 'Paris: no level below')
  // Flags checked by eye: big cities' own, never the arms.
  for (const [dep, id, name, flag] of FR_FLAGS) {
    const p = commune(dep, id)
    assert.ok(p, `${name} in fr/c/${dep}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  // The place card credits IGN, the edition and the licence.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^fr\(\\d\|2\[AB\]\)\/\.test\(card\.id\) \? \["IGN – ADMIN EXPRESS COG CARTO 2026 · Licence Ouverte 2\.0"/)
})

test("a Polish powiat or gmina is named as it's officially called, and two of one name in a powiat are told apart", () => {
  assert.equal(powiatName('1206', 'powiat krakowski'), 'Powiat krakowski')
  assert.equal(powiatName('1261', 'powiat Kraków'), 'Kraków', 'a city with powiat rights by its own name')
  assert.equal(powiatName('2479', 'powiat Żory'), 'Żory')
  assert.ok(plCity('1465') && plCity('2479') && !plCity('1206'))
  const names = gminaNames([{ teryt: '2001011', name: 'Augustów' }, { teryt: '2001022', name: 'Augustów' }, { teryt: '2001032', name: 'Bargłów Kościelny' }])
  assert.equal(names.get('2001011'), 'Augustów', 'the town')
  assert.equal(names.get('2001022'), 'Augustów (gmina wiejska)', 'the rural gmina around it')
  assert.equal(names.get('2001032'), 'Bargłów Kościelny')
  assert.equal(plVoivodeshipKey('PL-MA'), 'pl/p/12')
  assert.equal(plVoivodeshipKey('PL-XX'), undefined)
  assert.ok(plOwns('pl1261') && plOwns('pl1206022') && !plOwns('pl') && !plOwns('PL-MA'))
})

/** Each voivodeship's powiaty (the cities with powiat rights among them) and the gminy of its land powiaty, as PRG (3 December 2026) counts them. */
const PL_LEVELS = { DS: [30, 165], KP: [23, 140], LB: [14, 80], LD: [24, 174], LU: [24, 209], MA: [22, 180], MZ: [42, 309], OP: [12, 70],
  PD: [17, 116], PK: [25, 156], PM: [20, 119], SK: [14, 101], SL: [36, 148], WN: [21, 114], WP: [35, 222], ZP: [21, 110] }
/** Flags checked by eye on the review sheet: [file, id, name, Commons file]. */
const PL_FLAGS = [
  ['pl/p/12', 'pl1261', 'Kraków', 'Flag of Kraków(2-3).svg'],
  ['pl/p/14', 'pl1465', 'Warszawa', 'Flag of Warsaw.svg'],
  ['pl/p/10', 'pl1061', 'Łódź', 'Flag of Łódź.svg'],
  ['pl/p/02', 'pl0264', 'Wrocław', 'POL Wrocław flag.svg'],
  ['pl/p/24', 'pl2469', 'Katowice', 'Katowice Flaga.svg'], // the city's item's: the powiat's has none
  ['pl/p/22', 'pl2261', 'Gdańsk', 'POL Gdańsk flag.svg'],
  ['pl/p/32', 'pl3262', 'Szczecin', 'POL Szczecin flag.svg'],
  ['pl/p/12', 'pl1206', 'Powiat krakowski', 'POL powiat krakowski flag.svg'],
  ['pl/p/30', 'pl3021', 'Powiat poznański', 'POL powiat poznański flag.svg'],
  ['pl/g/2211', 'pl2211011', 'Hel', 'POL Hel flag.svg'],
  ['pl/g/2211', 'pl2211043', 'Władysławowo', 'POL Władysławowo flag.svg'],
]
dataTest("Poland: its 16 voivodeships, then 380 powiaty and the 2,413 gminy of its land powiaty (GUGiK's PRG), each in the file its key names", () => {
  const voivs = areasOf(geo('a1/pl.json')).map(a => a.p)
  assert.equal(voivs.length, 16)
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let powiaty = 0, gminy = 0, cities = 0, flags = 0
  const seen = new Set()
  for (const v of voivs) {
    const iso = v.id.slice(3)
    const w = Object.keys(PL_VOIVODESHIPS).find(k => PL_VOIVODESHIPS[k] === iso)
    assert.equal(v.k, `pl/p/${w}`, v.n)
    const list = areasOf(checkLevel(`${v.k}.json`, { flagOf })).map(a => a.p)
    let munis = 0
    for (const d of list) {
      assert.match(d.id, /^pl\d{4}$/, d.id)
      assert.equal(d.id.slice(2, 4), w, `${d.n} (${d.id}) is in ${v.n}`)
      if (d.f) flags++
      if (plCity(d.id.slice(2))) { assert.equal(d.k, undefined, `${d.n}: a city with powiat rights, the last level`); assert.doesNotMatch(d.n, /^Powiat /); cities++; continue }
      assert.match(d.n, /^Powiat [a-ząćęłńóśźż]/, d.id)
      assert.equal(d.k, `pl/g/${d.id.slice(2)}`, `${d.n}: its gminy's file is its key's`)
      const towns = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
      assert.ok(towns.length > 1, `${d.n}: more than one gmina`)
      for (const g of towns) {
        assert.match(g.id, /^pl\d{6}[123]$/, g.id)
        assert.equal(g.id.slice(2, 6), d.id.slice(2), `${g.n} (${g.id}) is in ${d.n}`)
        assert.equal(g.k, undefined, `${g.n}: the last level`)
        assert.ok(!seen.has(g.id), g.id)
        seen.add(g.id)
        if (g.f) flags++
      }
      assert.equal(new Set(towns.map(g => g.n)).size, towns.length, `${d.n}: names told apart`)
      munis += towns.length
    }
    assert.deepEqual([list.length, munis], PL_LEVELS[iso], `${v.n}: powiaty and gminy`)
    powiaty += list.length
    gminy += munis
  }
  assert.equal(powiaty, 380)
  assert.equal(cities, 66, 'the cities with powiat rights')
  assert.equal(gminy, 2413)
  assert.equal(flags, Object.keys(MANIFEST).filter(id => plOwns(id)).length, 'every flag found is on the map')
  // Official names: the cities by their own, the land powiaty with their kind; a town and the rural gmina around it told apart.
  const at = (file, id) => areasOf(geo(`${file}.json`)).find(a => a.p.id === id)?.p
  assert.equal(at('pl/p/12', 'pl1261').n, 'Kraków')
  assert.equal(at('pl/p/12', 'pl1206').n, 'Powiat krakowski')
  assert.equal(at('pl/p/14', 'pl1465').n, 'Warszawa')
  assert.equal(at('pl/g/2001', 'pl2001011').n, 'Augustów')
  assert.equal(at('pl/g/2001', 'pl2001022').n, 'Augustów (gmina wiejska)')
  // Bełżec, which Natural Earth's border puts wholly in Subcarpathia, is still there, in its own powiat.
  assert.ok(at('pl/g/0618', 'pl0618022'), 'Bełżec')
  // Flags checked by eye: the big cities' own, the powiaty's own; a gmina in its powiat's file.
  for (const [file, id, name, flag] of PL_FLAGS) {
    const p = at(file, id)
    assert.ok(p, `${name} in ${file}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  // Never a coat of arms as a flag: Poznań's and Gniezno's files are the arms on a white sheet.
  assert.equal(at('pl/p/30', 'pl3064').f, undefined, 'Poznań')
  assert.equal(at('pl/g/3003', 'pl3003011').f, undefined, 'Gniezno')
  for (const [id, m] of Object.entries(MANIFEST)) if (plOwns(id)) assert.doesNotMatch(decodeURIComponent(m.commons), /herb(?!u)|coat_of_arms|godło/i, id)
  // The place card credits GUGiK's PRG, and reports a place by its TERYT code.
  const screen = read('src/components/FlagMapScreen.tsx')
  assert.match(screen, /\/\^pl\\d\/\.test\(card\.id\) \? \["GUGiK – Państwowy Rejestr Granic \(PRG\) 2026"/)
  assert.match(screen, /\/\^pl\\d\/\.test\(card\.id\) \? `TERYT code \$\{card\.id\.slice\(2\)\}`/)
})

dataTest("Portugal: its 18 districts, the Azores and Madeira, then 308 municipalities and 3,259 parishes (DGT's CAOP2025), by INE code", async () => {
  const { ptRegion, ptRegionKey } = await import('./flagmap/portugal.mjs')
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  // Municipalities by district and region, as the CAOP counts them; the seven that are one parish are the last level.
  const COUNT = { '01': 19, '02': 14, '03': 14, '04': 12, '05': 11, '06': 17, '07': 14, '08': 16, '09': 14, 10: 16, 11: 16, 12: 15, 13: 18, 14: 21, 15: 13, 16: 10, 17: 14, 18: 24, 20: 19, 30: 11 }
  const ONE = ['0116', '0204', '0812', '1007', '1404', '3201', '4901']
  const top = checkLevel('a1/pt.json', { flagOf })
  const regions = areasOf(top).map(a => a.p)
  assert.equal(regions.length, 20)
  const munis = new Map(), parishes = new Map()
  const keys = new Set()
  for (const r of regions) {
    assert.equal(r.k, ptRegionKey(r.id), r.n)
    keys.add(r.k)
    const list = areasOf(checkLevel(`${r.k}.json`, { flagOf })).map(a => a.p)
    assert.equal(list.length, COUNT[r.id.slice(3)], `${r.n}: its municipalities`)
    assert.equal(new Set(list.map(m => m.n)).size, list.length, `${r.n}: names told apart`)
    for (const m of list) {
      assert.match(m.id, /^pt\d{4}$/, m.id)
      assert.equal(ptRegion(m.id.slice(2)), r.id, `${m.n} is in ${r.n}`)
      assert.ok(!munis.has(m.id), m.id)
      munis.set(m.id, m)
      if (ONE.includes(m.id.slice(2))) { assert.equal(m.k, undefined, `${m.n}: one parish, the last level`); continue }
      assert.equal(m.k, `pt/f/${m.id.slice(2)}`, m.n)
      keys.add(m.k)
      const ps = areasOf(checkLevel(`${m.k}.json`, { flagOf })).map(a => a.p)
      assert.ok(ps.length > 1, m.n)
      assert.equal(new Set(ps.map(p => p.n)).size, ps.length, `${m.n}: names told apart`)
      for (const p of ps) {
        assert.match(p.id, /^pt\d{4}[0-9A-Z]{2}$/, p.id)
        assert.equal(p.id.slice(0, 6), m.id, `${p.n} is in ${m.n}`)
        assert.equal(p.k, undefined, `${p.n}: the last level`)
        assert.ok(!parishes.has(p.id), p.id)
        parishes.set(p.id, p)
      }
    }
  }
  assert.equal(munis.size, 308)
  assert.equal(parishes.size + ONE.length, 3259, "Portugal's 3,259 parishes, the 2025 restorations among them")
  // Every file below pt/ is a level the map reaches, and every level it reaches is there.
  const files = ['m', 'f'].flatMap(d => fs.readdirSync(path.join(GEO, 'pt', d)).map(f => `pt/${d}/${f.replace(/\.json$/, '')}`))
  assert.deepEqual(files.sort(), [...keys].sort())
  assert.equal(areasOf(geo('pt/f/0302.json')).length, 65, "Barcelos's parishes")
  // Official names, as the CAOP writes them.
  for (const [id, n] of [['pt1106', 'Lisboa'], ['pt1312', 'Porto'], ['pt3103', 'Funchal'], ['pt4203', 'Ponta Delgada'], ['pt0806', 'Lagoa'], ['pt4201', 'Lagoa'], ['pt1317', 'Vila Nova de Gaia']]) assert.equal(munis.get(id).n, n, id)
  for (const [id, n] of [['pt110658', 'Belém'], ['pt110662', 'Parque das Nações'], ['pt110665', 'Santa Maria Maior']]) assert.equal(parishes.get(id).n, n, id)
  // Every municipality has its flag; every Portuguese flag found is on the map, a parish never with its municipality's.
  for (const m of munis.values()) assert.ok(m.f, `${m.n}: its flag`)
  for (const [id, m] of Object.entries(MANIFEST).filter(([id]) => /^pt\d/.test(id))) {
    const place = munis.get(id) ?? parishes.get(id)
    assert.equal(place?.f, m.file, `${id} on the map`)
    if (m.kind === 'parish') assert.notEqual(m.file, MANIFEST[id.slice(0, 6)]?.file, `${id}: its municipality's flag`)
    assert.doesNotMatch(decodeURIComponent(m.commons), /File:[^/]*(Bras[aã]o|Escudo|Coat_of_arms)/i, id)
  }
  // The districts have no flag: their municipalities' flags show through. The Azores and Madeira fly their own.
  const through = patchesOf(top).map(a => a.p)
  for (const r of regions.filter(r => !r.f)) {
    const ids = through.filter(p => p.p === r.id).map(p => p.id)
    // (A municipality too small to see at the country's zoom is left out.)
    assert.ok(ids.length > COUNT[r.id.slice(3)] / 2, `${r.n}: its municipalities' flags show through`)
    for (const id of ids) assert.equal(ptRegion(id.slice(2)), r.id, `${id} through ${r.n}`)
  }
  assert.equal(regions.filter(r => r.f).map(r => r.id).sort().join(), 'PT-20,PT-30')
  assert.ok(fs.statSync(path.join(GEO, 'a1/pt.json')).size < 300 * 1024, 'a1/pt.json under 300 KB')
  // The place card credits DGT's CAOP.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^pt\\d\/\.test\(card\.id\) \? \["© DGT – CAOP2025 · CC BY 4\.0"/)
})

test("Portugal's flags: each place's own, by its INE code, checked by eye; never the arms or another place's", () => {
  const pt = Object.entries(MANIFEST).filter(([id]) => /^pt\d/.test(id))
  assert.equal(pt.filter(([, m]) => m.kind === 'municipality').length, 308)
  assert.ok(pt.filter(([, m]) => m.kind === 'parish').length >= 140)
  const want = {
    pt1106: 'Bandeira_municipal_de_Lisboa.png', pt1312: 'Flag_of_Porto.svg', pt0303: 'Pt-brg1.png', pt0603: 'Flag_of_Coimbra.svg',
    pt3103: 'Flag_of_Funchal.svg', pt4203: 'Pt-pdl1.png', pt0805: 'Faroflag.svg', pt0705: 'Pt-evr1.png',
    'PT-20': 'Flag_of_the_Azores.svg', 'PT-30': 'Flag_of_Madeira.svg',
  }
  for (const [id, file] of Object.entries(want)) assert.equal(decodeURIComponent(MANIFEST[id]?.commons ?? ''), 'https://commons.wikimedia.org/wiki/File:' + file, id)
  assert.equal(MANIFEST.pt1106.via, 'Wikidata (city)', "Lisbon's flag is on the city's item")
  // Dropped: three old parishes' arms on white, the national flag, a photograph (match.mjs → WRONG_FLAG).
  for (const id of ['pt040252', 'pt110508', 'pt310106']) assert.equal(MANIFEST[id], undefined, id)
  // A municipality that is one parish: its parish is never listed.
  for (const id of ['pt011601', 'pt020401']) assert.equal(MANIFEST[id], undefined, id)
  // Drawn on their staffs with cords and tassels (the "Pt-xxx1.png" series and more): cut to the
  // cloth, square, by the boxes kept in pt-crops.json (portugal_crop.py), and credited as cropped.
  const crops = JSON.parse(read('scripts/flagmap/pt-crops.json'))
  const cut = pt.filter(([, m]) => / \(cropped\)$|^cropped$/.test(m.author ?? ''))
  assert.ok(cut.length >= 430, `${cut.length} cut to their cloth`)
  for (const [id, m] of cut) {
    assert.match(m.file, /^flagmap\/f\/[0-9a-f]{16}\.webp$/, id)
    assert.ok(Object.values(crops).some(c => c.box[2] - c.box[0] === m.w && c.box[3] - c.box[1] === m.h), `${id}: its box`)
  }
  for (const id of ['pt0101', 'pt0303', 'pt1309', 'pt0308', 'pt3101', 'pt4203', 'pt030836']) {
    const m = MANIFEST[id]
    assert.ok(/cropped/.test(m.author), `${id}: cut`)
    assert.ok(m.w / m.h > 0.9 && m.w / m.h < 1.12, `${id}: a square cloth (${m.w} × ${m.h})`)
  }
  // Flags already flat are left as they are.
  for (const id of ['pt1106', 'pt1312', 'PT-20', 'PT-30']) assert.doesNotMatch(MANIFEST[id].author ?? '', /cropped/, id)
})

dataTest("Mexico: its 32 states, then 2,478 municipalities (INEGI's Marco Geoestadístico 2024), each in the file its state's key names", () => {
  const states = checkLevel('a1/mx.json', { flagOf: p => p.f ?? null })
  const list = areasOf(states).map(a => a.p)
  assert.equal(list.length, 32)
  // Each state's municipalities, as INEGI counts them (Mexico City's 16 alcaldías among them).
  const want = { AGU: 11, BCN: 7, BCS: 5, CAM: 13, COA: 38, COL: 10, CHP: 124, CHH: 67, DIF: 16, DUR: 39, GUA: 46, GRO: 85, HID: 84, JAL: 125, MEX: 125, MIC: 113,
    MOR: 36, NAY: 20, NLE: 51, OAX: 570, PUE: 217, QUE: 18, ROO: 11, SLP: 59, SIN: 20, SON: 72, TAB: 17, TAM: 43, TLA: 60, VER: 212, YUC: 106, ZAC: 58 }
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let total = 0, flags = 0
  for (const s of list) {
    const st = s.id.slice(3)
    assert.ok(Object.values(MX_STATES).includes(st), s.id)
    assert.equal(s.k, `mx/m/${st}`, s.n)
    const munis = areasOf(checkLevel(`${s.k}.json`, { flagOf })).map(a => a.p)
    assert.equal(munis.length, want[st], `${s.n}: municipalities`)
    const ent = Object.keys(MX_STATES).find(k => MX_STATES[k] === st)
    for (const m of munis) {
      assert.match(m.id, /^mx\d{5}$/, m.id)
      assert.equal(m.id.slice(2, 4), ent, `${m.n} (${m.id}) is in ${s.n}`)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
      if (m.f) flags++
    }
    // No two of one name in a state.
    assert.equal(new Set(munis.map(m => m.n)).size, munis.length, `${s.n}: names told apart`)
    total += munis.length
  }
  assert.equal(total, 2478)
  assert.equal(flags, Object.keys(MANIFEST).filter(id => /^mx\d/.test(id)).length, 'every flag found is on the map')
  // Flags of states without one show their flagged municipalities through them (Aguascalientes: San José de Gracia).
  assert.ok(patchesOf(states).some(a => a.p.id === 'mx01008' && a.p.p === 'MX-AGU'))
  // Official Spanish names.
  const muni = (st, id) => areasOf(geo(`mx/m/${st}.json`)).find(a => a.p.id === id)?.p
  assert.equal(muni('JAL', 'mx14098').n, 'San Pedro Tlaquepaque')
  assert.equal(muni('GUA', 'mx11020').n, 'León')
  assert.equal(muni('DIF', 'mx09015').n, 'Cuauhtémoc')
  assert.equal(muni('NLE', 'mx19039').n, 'Monterrey')
  assert.equal(muni('OAX', 'mx20067').n, 'Oaxaca de Juárez')
  assert.ok(muni('OAX', 'mx20318').n !== muni('OAX', 'mx20319').n, 'the two San Pedro Mixtepecs told apart')
  // Flags checked by eye: state capitals' and big cities' own, never the arms.
  for (const [st, id, name, flag] of [
    ['JAL', 'mx14039', 'Guadalajara', 'Flag of Guadalajara, MX.svg'],
    ['JAL', 'mx14120', 'Zapopan', 'Flag of Zapopan.svg'],
    ['MIC', 'mx16053', 'Morelia', 'Flag of Morelia, Michoacán.svg'],
    ['CHH', 'mx08019', 'Chihuahua', 'Bandera del Municipio de Chihuahua 2006-Presente.png'],
    ['GUA', 'mx11020', 'León', 'Bandera de León, Guanajuato, México.svg'],
  ]) {
    const p = muni(st, id)
    assert.ok(p, `${name} in mx/m/${st}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  // Capitals with only arms have no flag.
  for (const [st, id] of [['YUC', 'mx31050'], ['PUE', 'mx21114'], ['NLE', 'mx19039'], ['CHP', 'mx07101']]) assert.equal(muni(st, id).f, undefined, id)
  // The place card credits INEGI and the edition, as its terms ask.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^mx\\d\/\.test\(card\.id\) \? \["INEGI, Marco Geoestadístico 2024"/)
})

dataTest("Austria: its 9 states, then 116 districts (Vienna's 23 Bezirke among them) and 2,077 municipalities (Statistik Austria 2026), each in the file its key names", () => {
  // Names: a Statutarstadt by its city's, a Bezirk of Vienna by its own, any other "Bezirk …", "-Land" beside its city.
  assert.equal(atDistrictName('601', 'Graz(Stadt)', 'Graz'), 'Graz')
  assert.equal(atDistrictName('201', 'Klagenfurt Stadt', 'Klagenfurt am Wörthersee'), 'Klagenfurt am Wörthersee')
  assert.equal(atDistrictName('313', 'Krems(Land)'), 'Bezirk Krems-Land')
  assert.equal(atDistrictName('207', 'Villach Land'), 'Bezirk Villach-Land')
  assert.equal(atDistrictName('410', 'Linz-Land'), 'Bezirk Linz-Land')
  assert.equal(atDistrictName('317', 'Mödling'), 'Bezirk Mödling')
  assert.equal(atDistrictName('915', 'Wien 15.,Rudolfsheim-Fünfhaus'), 'Rudolfsheim-Fünfhaus')
  assert.equal(gkzKey('6 01 01'), '60101')
  assert.equal(gkzKey('601'), '')
  assert.ok(atOwns('at317') && atOwns('at31717') && !atOwns('at') && !atOwns('AT-3'))
  const states = areasOf(checkLevel('a1/at.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  assert.equal(states.length, 9)
  // Each state's districts and their municipalities, as Statistik Austria counts them on 1 January 2026.
  const want = { 1: [9, 169], 2: [10, 130], 3: [24, 569], 4: [18, 435], 5: [6, 118], 6: [13, 284], 7: [9, 276], 8: [4, 96], 9: [23, 0] }
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let districts = 0, municipalities = 0, cities = 0, flags = 0
  const levels = []
  for (const s of states) {
    const st = s.id.slice(3)
    assert.equal(s.k, `at/b/${st}`, s.n)
    const level = checkLevel(`${s.k}.json`, { flagOf })
    levels.push([s, level])
    const list = areasOf(level).map(a => a.p)
    let munis = 0
    for (const d of list) {
      assert.match(d.id, /^at\d{3}$/, d.id)
      assert.equal(d.id[2], st, `${d.id} (${d.n}) is in ${s.n}`)
      if (d.f) flags++
      if (!d.k) { cities++; continue } // a Statutarstadt or a Bezirk of Vienna: the last level
      assert.equal(d.k, `at/g/${d.id.slice(2)}`, `${d.n}: its municipalities' file is its key's`)
      const towns = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
      assert.ok(towns.length > 1, `${d.n}: more than one municipality`)
      for (const m of towns) {
        assert.match(m.id, /^at\d{5}$/, m.id)
        assert.equal(m.id.slice(2, 5), d.id.slice(2), `${m.n} (${m.id}) is in ${d.n}`)
        assert.equal(m.k, undefined, `${m.n}: the last level`)
        if (m.f) flags++
      }
      // No two of one name in a district.
      assert.equal(new Set(towns.map(m => m.n)).size, towns.length, `${d.n}: names told apart`)
      munis += towns.length
    }
    assert.deepEqual([list.length, munis], want[st], `${s.n}: districts and municipalities`)
    districts += list.length
    municipalities += munis
  }
  assert.equal(districts, 116)
  assert.equal(cities, 37, "the 14 Statutarstädte and Vienna's 23 Bezirke")
  assert.equal(municipalities, 2077, "2,091 municipalities outside Vienna, the Statutarstädte's 14 being their districts")
  assert.equal(flags, Object.keys(MANIFEST).filter(atOwns).length, 'every flag found is on the map')
  // The states have flags; a district without one shows its flagged municipalities through it.
  const [, lower] = levels.find(([s]) => s.id === 'AT-3')
  assert.ok(patchesOf(lower).some(a => a.p.id === 'at31715' && a.p.p === 'at317'), 'Laxenburg through Bezirk Mödling')
  // Official names.
  const district = (st, id) => areasOf(geo(`at/b/${st}.json`)).find(a => a.p.id === id)?.p
  const muni = (bkz, id) => areasOf(geo(`at/g/${bkz}.json`)).find(a => a.p.id === id)?.p
  assert.equal(district(6, 'at601').n, 'Graz')
  assert.equal(district(6, 'at606').n, 'Bezirk Graz-Umgebung')
  assert.equal(district(2, 'at201').n, 'Klagenfurt am Wörthersee')
  assert.equal(district(3, 'at313').n, 'Bezirk Krems-Land')
  assert.equal(district(3, 'at301').n, 'Krems an der Donau')
  assert.equal(district(9, 'at901').n, 'Innere Stadt')
  assert.equal(district(9, 'at923').n, 'Liesing')
  assert.equal(muni('317', 'at31717').n, 'Mödling')
  assert.equal(muni('612', 'at61207').n, 'Bad Aussee')
  assert.ok(!fs.existsSync(path.join(GEO, 'at/g/601.json')), 'Graz: no level below')
  assert.ok(!fs.existsSync(path.join(GEO, 'at/g/901.json')), 'a Bezirk of Vienna: no level below')
  // Flags checked by eye: the cities' own, banners where Wikidata gives one; never a state's flag in a town's place.
  for (const [file, id, name, flag] of [
    ['at/b/6', 'at601', 'Graz', 'Flag of Graz.jpg'],
    ['at/b/7', 'at701', 'Innsbruck', 'Banner Innsbruck.svg'],
    ['at/b/5', 'at501', 'Salzburg', 'Flagge Salzburg (Stadt).svg'], // its flag (preferred), not the banner beside it
    ['at/b/1', 'at101', 'Eisenstadt', 'Flag of Eisenstadt.svg'],
    ['at/b/3', 'at304', 'Wiener Neustadt', 'Flagge der Stadt Wiener Neustadt.png'],
    ['at/g/621', 'at62140', 'Kapfenberg', 'Kapfenberg (Flagge).svg'],
    ['at/g/704', 'at70411', 'Kitzbühel', 'Banner Kitzbühel.svg'],
    ['at/g/317', 'at31715', 'Laxenburg', 'AUT Laxenburg Banner.svg'],
  ]) {
    const p = areasOf(geo(`${file}.json`)).find(a => a.p.id === id)?.p
    assert.ok(p, `${name} in ${file}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  for (const id of ['at10713', 'at10724']) assert.equal(MANIFEST[id], undefined, `${id}: its item gives Burgenland's flag`)
  // The place card credits Statistik Austria and the licence, as its terms ask.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^at\\d\/\.test\(card\.id\) \? \["Statistik Austria – data\.statistik\.gv\.at \(2026\) · CC BY 4\.0"/)
})

test("Colombia: DIVIPOLA's names as Spanish writes them, each department's key, DANE codes", () => {
  assert.equal(coName('SAN JOSÉ DE CÚCUTA'), 'San José de Cúcuta')
  assert.equal(coName('EL CARMEN DE VIBORAL'), 'El Carmen de Viboral')
  assert.equal(coName('VALLE DEL GUAMUEZ'), 'Valle del Guamuez')
  assert.equal(coName('SAN PEDRO DE LOS MILAGROS'), 'San Pedro de los Milagros')
  assert.equal(coName('LOS PALMITOS'), 'Los Palmitos')
  assert.equal(coName('MIRITÍ - PARANÁ'), 'Mirití - Paraná')
  assert.equal(coName('BOGOTÁ, D.C.'), 'Bogotá, D.C.')
  assert.equal(coDeptKey('CO-ANT'), 'co/m/05')
  assert.equal(coDeptKey('COL-1398'), 'co/m/25', 'Cundinamarca, as Natural Earth codes it')
  assert.equal(coDeptKey('COL-1399'), undefined, 'Bogotá: one municipality, the last level')
  assert.equal(coDeptKey('MX-JAL'), undefined)
  assert.equal(Object.keys(CO_DEPTS).length, 33)
  assert.equal(Object.keys(CO_ANM).length, 18)
  for (const code of Object.keys(CO_ANM)) assert.ok(['91', '94', '97'].includes(code.slice(0, 2)), code)
  assert.equal(daneKey('05001'), '05001')
  assert.equal(daneKey('5001'), '05001')
  assert.equal(daneKey('501'), '')
  assert.ok(coOwns('co05001') && !coOwns('co') && !coOwns('CO-ANT') && !coOwns('co0500'))
})

dataTest("Colombia: its 32 departments and Bogotá, then 1,121 municipalities (IGAC's, and DANE's áreas no municipalizadas), each in the file its department's key names", () => {
  const depts = areasOf(checkLevel('a1/co.json', { flagOf: p => p.f ?? null })).map(a => a.p)
  assert.equal(depts.length, 33)
  // Each department's municipalities, as DIVIPOLA counts them (its áreas no municipalizadas among them).
  const want = { '05': 125, '08': 23, 13: 46, 15: 123, 17: 27, 18: 16, 19: 42, 20: 25, 23: 30, 25: 116, 27: 31, 41: 37, 44: 15, 47: 30, 50: 29, 52: 64,
    54: 40, 63: 12, 66: 14, 68: 87, 70: 26, 73: 47, 76: 42, 81: 7, 85: 19, 86: 13, 88: 2, 91: 11, 94: 8, 95: 4, 97: 6, 99: 4 }
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let total = 0, flags = 0
  for (const d of depts) {
    const dd = Object.keys(CO_DEPTS).find(k => CO_DEPTS[k] === d.id)
    assert.ok(dd, d.id)
    if (dd === '11') { assert.equal(d.k, undefined, 'Bogotá: the last level'); continue }
    assert.equal(d.k, `co/m/${dd}`, d.n)
    const munis = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
    assert.equal(munis.length, want[dd], `${d.n}: municipalities`)
    for (const m of munis) {
      assert.match(m.id, /^co\d{5}$/, m.id)
      assert.equal(m.id.slice(2, 4), dd, `${m.n} (${m.id}) is in ${d.n}`)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
      if (m.f) flags++
    }
    // No two of one name in a department.
    assert.equal(new Set(munis.map(m => m.n)).size, munis.length, `${d.n}: names told apart`)
    total += munis.length
  }
  assert.equal(total, 1121)
  assert.equal(flags, Object.keys(MANIFEST).filter(coOwns).length, 'every flag found is on the map')
  // Official names (DIVIPOLA's).
  const muni = (dd, id) => areasOf(geo(`co/m/${dd}.json`)).find(a => a.p.id === id)?.p
  assert.equal(muni('05', 'co05001').n, 'Medellín')
  assert.equal(muni('54', 'co54001').n, 'San José de Cúcuta')
  assert.equal(muni('13', 'co13001').n, 'Cartagena de Indias')
  assert.equal(muni('05', 'co05148').n, 'El Carmen de Viboral')
  assert.equal(muni('91', 'co91460').n, 'Mirití - Paraná', 'an área no municipalizada')
  assert.equal(muni('88', 'co88001').n, 'San Andrés')
  assert.ok(!fs.existsSync(path.join(GEO, 'co/m/11.json')), 'Bogotá: no level below')
  // Flags checked by eye: the big cities' own, never the arms; never another municipality's.
  for (const [dd, id, name, flag] of [
    ['05', 'co05001', 'Medellín', 'Flag of Medellín.svg'],
    ['76', 'co76001', 'Santiago de Cali', 'Flag of Santiago de Cali.svg'],
    ['08', 'co08001', 'Barranquilla', 'Flag of Barranquilla.svg'],
    ['13', 'co13001', 'Cartagena de Indias', 'Flag of Cartagena.svg'],
    ['68', 'co68001', 'Bucaramanga', 'Flag of Bucaramanga.svg'],
    ['54', 'co54001', 'San José de Cúcuta', 'Flag of Cúcuta.svg'],
    ['50', 'co50001', 'Villavicencio', 'Flag of Villavicencio.svg'],
  ]) {
    const p = muni(dd, id)
    assert.ok(p, `${name} in co/m/${dd}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  for (const id of ['co17524', 'co17662', 'co17541']) assert.equal(MANIFEST[id], undefined, `${id}: its item gives a neighbour's flag`)
  assert.equal(MANIFEST.co54174, undefined, 'Chitagá: a logo on white')
  // The place card credits IGAC, and DANE (via geoBoundaries) for the áreas no municipalizadas.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^co\\d\/\.test\(card\.id\) \? \["IGAC – Límites de entidades territoriales \(adapted\) · CC BY 4\.0"/)
  assert.match(read('src/components/FlagMapScreen.tsx'), /"DANE – Marco Geoestadístico Nacional, via geoBoundaries \(adapted\) · CC BY 4\.0"/)
})

test("Italy: each province's key, ISTAT codes and names, a comune's flag before its gonfalone, never the arms", () => {
  assert.equal(itKey('IT-MI'), 'it/c/MI')
  assert.equal(itKey('IT-OT'), 'it/c/OT', "Sardinia's provinces, as Natural Earth and ISTAT both code them")
  assert.equal(itKey('IT-23'), 'it/c/AO', 'the Aosta Valley: one province, its region straight to its comuni')
  assert.equal(itKey('IT-AO'), undefined, 'its province is never drawn')
  assert.equal(itKey('IT-25'), undefined, 'a region: its provinces, a2/IT-25')
  assert.equal(itKey('ES-B'), undefined)
  assert.deepEqual(IT_AOSTA, { region: 'IT-23', province: 'AO' })
  assert.equal(itName('Bolzano/Bozen'), 'Bolzano/Bozen')
  assert.equal(itName('Gais/Gais'), 'Gais')
  assert.equal(itName(' Reggio  Calabria '), 'Reggio Calabria')
  assert.equal(istatKey('015146'), '015146')
  assert.equal(istatKey('15146'), '015146')
  assert.equal(istatKey('015'), '')
  assert.ok(itOwns('it015146') && !itOwns('it') && !itOwns('IT-MI') && !itOwns('it01514'))
  const item = (...files) => ({ flags: new Map(files.map(f => [f.replace(/\*$/, ''), f.endsWith('*')])) })
  assert.equal(pickItalianFlag(item('Alpignano-Gonfalone.svg*', 'Alpignano-Bandiera.svg')), 'Alpignano-Bandiera.svg', 'the flag, not the banner, even preferred')
  assert.equal(pickItalianFlag(item('Milano-Gonfalone (recto).svg*', 'Milano-Gonfalone (retro).svg', 'Flag of Milan.svg')), 'Flag of Milan.svg')
  assert.equal(pickItalianFlag(item('Milano-Gonfalone (retro).svg', 'Milano-Gonfalone (recto).svg*')), 'Milano-Gonfalone (recto).svg')
  assert.equal(pickItalianFlag(item('Corsico-Bandiera (Variante).svg', 'Corsico-Bandiera.svg')), 'Corsico-Bandiera.svg', 'the one in use before a variant')
  assert.equal(pickItalianFlag(item('Comune di X-Stemma.svg*')), null, 'never the arms')
  assert.equal(pickItalianFlag(item('Flag of Catalonia.svg', 'Alghero-Gonfalone.svg'), 'Flag of Catalonia.svg'), 'Alghero-Gonfalone.svg', "another place's flag: the next")
})

/** Italian comuni whose flags were checked by eye: [province, id, name, the Commons file]. */
const FLAG_CHECKS = [
  ['MI', 'it015146', 'Milano', 'Flag of Milan.svg'],
  ['RM', 'it058091', 'Roma', 'Flag of Rome (with Lesser Arms).svg'],
  ['NA', 'it063049', 'Napoli', 'Flag of Naples.svg'],
  ['TO', 'it001272', 'Torino', 'Torino-Bandiera.svg'],
  ['PA', 'it082053', 'Palermo', 'Flag of Palermo.svg'],
  ['GE', 'it010025', 'Genova', 'Flag of Genoa.svg'],
  ['FI', 'it048017', 'Firenze', 'Flag of Florence.svg'],
  ['BO', 'it037006', 'Bologna', 'Flag of Bologna.svg'],
  ['VE', 'it027042', 'Venezia', 'Flag of Venice.svg'],
  ['BA', 'it072006', 'Bari', 'Flag of Bari.svg'],
  ['AO', 'it007003', 'Aosta', 'Flag of Aosta.svg'],
  ['BZ', 'it021008', 'Bolzano/Bozen', 'Flag of Bozen.svg'],
]

dataTest("Italy: its 20 regions, 109 provinces (and the Aosta Valley), then 7,896 comuni (ISTAT 2026), each in the file its province's key names", () => {
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  const regions = areasOf(checkLevel('a1/it.json', { flagOf })).map(a => a.p)
  assert.equal(regions.length, 20)
  // Each province's comuni, as ISTAT counts them on 1 January 2026.
  const want = { AG: 43, AL: 187, AN: 47, AO: 74, AP: 33, AQ: 108, AR: 36, AT: 117, AV: 118, BA: 41, BG: 243, BI: 74, BL: 60, BN: 78, BO: 55, BR: 20, BS: 205, BT: 10, BZ: 116, CA: 70,
    CB: 84, CE: 104, CH: 104, CI: 24, CL: 22, CN: 247, CO: 147, CR: 113, CS: 150, CT: 58, CZ: 80, EN: 20, FC: 30, FE: 21, FG: 61, FI: 41, FM: 40, FR: 91, GE: 67, GO: 25,
    GR: 28, IM: 66, IS: 52, KR: 27, LC: 84, LE: 96, LI: 19, LO: 60, LT: 33, LU: 33, MB: 55, MC: 55, ME: 108, MI: 133, MN: 64, MO: 47, MS: 17, MT: 31, NA: 92, NO: 87,
    NU: 53, OG: 23, OR: 87, OT: 26, PA: 82, PC: 46, PD: 101, PE: 46, PG: 59, PI: 37, PN: 50, PO: 7, PR: 44, PT: 20, PU: 50, PV: 185, PZ: 100, RA: 18, RC: 97, RE: 42,
    RG: 12, RI: 73, RM: 121, RN: 27, RO: 50, SA: 158, SI: 35, SO: 77, SP: 32, SR: 21, SS: 66, SV: 69, TA: 29, TE: 47, TN: 166, TO: 312, TP: 25, TR: 33, TS: 6, TV: 94,
    UD: 134, VA: 136, VB: 74, VC: 82, VE: 44, VI: 113, VR: 98, VS: 28, VT: 60, VV: 50 }
  assert.equal(Object.keys(want).length, 110)
  const seen = new Set()
  let total = 0, flags = 0
  const comuni = sigla => {
    const list = areasOf(checkLevel(`it/c/${sigla}.json`, { flagOf })).map(a => a.p)
    assert.equal(list.length, want[sigla], `${sigla}: comuni`)
    for (const c of list) {
      assert.match(c.id, /^it\d{6}$/, c.id)
      assert.equal(c.k, undefined, `${c.n}: the last level`)
      assert.ok(!seen.has(c.id), `${c.id}: in one province`)
      seen.add(c.id)
      if (c.f) flags++
    }
    assert.equal(new Set(list.map(c => c.n)).size, list.length, `${sigla}: names told apart`)
    total += list.length
    return list
  }
  for (const r of regions) {
    if (r.id === 'IT-23') { assert.equal(r.k, 'it/c/AO'); comuni('AO'); continue }
    assert.equal(r.k, `a2/${r.id}`, r.n)
    for (const p of areasOf(checkLevel(`${r.k}.json`, { flagOf })).map(a => a.p)) {
      assert.match(p.id, /^IT-[A-Z]{2}$/, p.id)
      assert.equal(p.k, `it/c/${p.id.slice(3)}`, p.n)
      comuni(p.id.slice(3))
    }
  }
  assert.equal(total, 7896)
  assert.ok(!fs.existsSync(path.join(GEO, 'a2/IT-23.json')), 'the Aosta Valley: no provinces of its own')
  assert.equal(MANIFEST['IT-AO'], undefined, "the Aosta Valley's province is never shown: no flag for it")
  assert.equal(flags, Object.keys(MANIFEST).filter(itOwns).length, 'every flag found is on the map')
  // Official names (ISTAT's).
  const comune = (sigla, id) => areasOf(geo(`it/c/${sigla}.json`)).find(a => a.p.id === id)?.p
  for (const [sigla, id, name] of [['MI', 'it015146', 'Milano'], ['RM', 'it058091', 'Roma'], ['NA', 'it063049', 'Napoli'], ['TO', 'it001272', 'Torino'],
    ['PA', 'it082053', 'Palermo'], ['BZ', 'it021008', 'Bolzano/Bozen'], ['AO', 'it007003', 'Aosta'], ['FI', 'it048017', 'Firenze'], ['VE', 'it027042', 'Venezia']]) {
    assert.equal(comune(sigla, id)?.n, name, `${id} in it/c/${sigla}`)
  }
  // Flags checked by eye: the cities' own flags, a gonfalone cut to its cloth, never the arms; never another place's.
  for (const [sigla, id, name, flag] of FLAG_CHECKS) {
    const p = comune(sigla, id)
    assert.ok(p, `${name} in it/c/${sigla}`)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  assert.equal(MANIFEST.it112001, undefined, "Alghero: never Catalonia's flag, and its gonfalone is no flag")
  // Only flags: no gonfalone (a banner taller than it is wide), no flag lettered with its name.
  for (const id of Object.keys(MANIFEST).filter(itOwns)) assert.ok(MANIFEST[id].w >= MANIFEST[id].h, `${id} ${MANIFEST[id].name}: a flag, not a gonfalone`)
  for (const id of ['it001004', 'it009001', 'it058013', 'it082028']) assert.equal(MANIFEST[id], undefined, `${id}: a gonfalone, or lettered with its name`)
  for (const id of ['it014012', 'it014058']) assert.equal(MANIFEST[id], undefined, `${id}: the Valle San Giacomo's flag, not the comune's`)
  // The place card credits ISTAT.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^it\\d\{6\}\$\/\.test\(card\.id\) \? \["ISTAT – Limiti amministrativi 2026 \(adapted\) · CC BY 4\.0"/)
})

test("Argentina: each province's key, INDEC codes, Wikidata's names matched", () => {
  assert.equal(arProvKey('AR-B'), 'ar/d/06', "Buenos Aires Province's partidos")
  assert.equal(arProvKey('AR-C'), 'ar/d/02', "the city's comunas")
  assert.equal(arProvKey('AR-V'), 'ar/d/94')
  assert.equal(arProvKey('CO-ANT'), undefined)
  assert.equal(Object.keys(AR_PROVS).length, 24)
  assert.deepEqual(AR_LEFT_OUT, ['94021', '94028'], 'Islas del Atlántico Sur and Antártida Argentina: the map draws them as their own places')
  for (const code of Object.keys(AR_ITEM)) assert.match(code, /^\d{5}$/)
  assert.equal(arKey('Partido de La Matanza'), 'la matanza')
  assert.equal(arKey('Departamento Capital'), 'capital')
  assert.equal(arKey('Departamento Río Cuarto'), 'rio cuarto')
  assert.equal(arKey("Departamento O'Higgins"), 'o higgins')
  assert.equal(arKey('Comuna 12'), 'comuna 12')
  assert.equal(arKey('Leandro N. Alem'), 'leandro n alem')
  assert.ok(arOwns('ar06427') && !arOwns('ar') && !arOwns('AR-B') && !arOwns('ar0642'))
})

dataTest("Argentina: its 23 provinces and the city, then 527 departments, partidos and comunas (IGN's), each in the file its province's key names", () => {
  const provs = areasOf(checkLevel('a1/ar.json', { flagOf: p => p.f ?? null })).map(a => a.p)
  assert.equal(provs.length, 24)
  // Each province's departments, as IGN counts them (less the two claims the map draws as their own places).
  const want = { '02': 15, '06': 135, 10: 16, 14: 26, 18: 25, 22: 25, 26: 15, 30: 17, 34: 9, 38: 16, 42: 22, 46: 18, 50: 18, 54: 17, 58: 16, 62: 13,
    66: 23, 70: 19, 74: 9, 78: 7, 82: 19, 86: 27, 90: 17, 94: 3 }
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  let total = 0, flags = 0
  for (const pr of provs) {
    const pp = Object.keys(AR_PROVS).find(k => AR_PROVS[k][0] === pr.id)
    assert.ok(pp, pr.id)
    assert.equal(pr.k, `ar/d/${pp}`, pr.n)
    const depts = areasOf(checkLevel(`${pr.k}.json`, { flagOf })).map(a => a.p)
    assert.equal(depts.length, want[pp], `${pr.n}: departments`)
    for (const d of depts) {
      assert.match(d.id, /^ar\d{5}$/, d.id)
      assert.equal(d.id.slice(2, 4), pp, `${d.n} (${d.id}) is in ${pr.n}`)
      assert.equal(d.k, undefined, `${d.n}: the last level`)
      if (d.f) flags++
    }
    assert.equal(new Set(depts.map(d => d.n)).size, depts.length, `${pr.n}: names told apart`)
    total += depts.length
  }
  assert.equal(total, 527)
  assert.equal(flags, Object.keys(MANIFEST).filter(arOwns).length, 'every flag found is on the map')
  // Official names (IGN's).
  const dept = (pp, id) => areasOf(geo(`ar/d/${pp}.json`)).find(a => a.p.id === id)?.p
  assert.equal(dept('06', 'ar06427').n, 'La Matanza')
  assert.equal(dept('06', 'ar06182').n, 'Coronel de Marina Leonardo Rosales')
  assert.equal(dept('02', 'ar02007').n, 'Comuna 1')
  assert.equal(dept('14', 'ar14014').n, 'Capital')
  assert.equal(dept('82', 'ar82084').n, 'Rosario')
  assert.equal(dept('94', 'ar94015').n, 'Ushuaia')
  assert.equal(dept('22', 'ar22126').n, '1° de Mayo')
  for (const id of ['ar94021', 'ar94028']) assert.equal(dept('94', id), undefined, `${id}: not drawn as Tierra del Fuego's`)
  // Flags checked by eye: the partidos' and departments' own, never the arms; never a city's in a department that isn't its municipality.
  for (const [pp, id, name, flag] of AR_FLAGS) {
    const p = dept(pp, id)
    assert.ok(p, `${name} in ar/d/${pp}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  assert.equal(MANIFEST.ar82084, undefined, "Rosario (the department): not the city's flag")
  assert.equal(MANIFEST.ar06805, undefined, "Tigre: the municipality's logo")
  assert.equal(MANIFEST.ar06638, undefined, 'Pilar: the arms on white, even inside a border')
  assert.equal(Object.keys(MANIFEST).filter(arOwns).length, 35)
  assert.equal(MANIFEST.ar70035, undefined, "Caucete: its town's item gives San Juan Province's old flag")
  // The place card credits IGN Argentina.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^ar\\d\/\.test\(card\.id\) \? \["IGN Argentina – Departamentos de la República Argentina \(adapted\)"/)
})
const AR_FLAGS = [
  ['06', 'ar06427', 'La Matanza', 'Bandera del Partido de La Matanza.svg'],
  ['06', 'ar06441', 'La Plata', 'Bandera de La Plata.svg'],
  ['06', 'ar06658', 'Quilmes', 'Bandera Partido de Quilmes.png'],
  ['06', 'ar06056', 'Bahía Blanca', 'Bandera de Bahia Blanca.svg'],
  ['50', 'ar50105', 'San Rafael', 'Bandera del Departamento San Rafael.svg'],
  ['82', 'ar82042', 'General López', 'Bandera Departamento General López.jpg'],
  ['46', 'ar46035', 'Chamical', 'Bandera Municipalidad de Chamical.jpg'],
]

test("Belgium: each province's key, its ids and names", () => {
  assert.equal(beProvinceKey('BE-VAN'), 'be/a/VAN', "Antwerp's arrondissements")
  assert.equal(beProvinceKey('BE-VWV'), 'be/a/VWV')
  assert.equal(beProvinceKey('BE-WBR'), 'be/m/25000', 'Walloon Brabant is one arrondissement, Nivelles: straight to its municipalities')
  assert.equal(beProvinceKey('BE-BRU'), 'be/m/21000', 'the Brussels-Capital Region likewise')
  assert.equal(beProvinceKey('AR-B'), undefined)
  assert.equal(Object.keys(BE_PROVINCES).length, 11, 'ten provinces and the Brussels-Capital Region')
  assert.equal(BE_MERGED.length, 13, 'the municipalities the 2025 mergers formed with a new NIS code')
  assert.ok(beOwns('be11002') && beOwns('be11000') && beOwns('BE-VAN') && beOwns('BE-BRU') && !beOwns('be') && !beOwns('BE-XXX') && !beOwns('be1100'))
  // Names in the region's language: Dutch in Flanders, French in Wallonia, German in the German-speaking Community, both in Brussels.
  const places = {
    m: { 11002: ['Antwerpen', 'Anvers', 'Antwerpen', '11000'], 62063: ['Luik', 'Liège', 'Lüttich', '62000'], 63067: ['Sankt Vith', 'Saint-Vith', 'Sankt Vith', '63000'],
      63046: ['Limburg', 'Limbourg', 'Limbourg', '63000'], 21009: ['Elsene', 'Ixelles', 'Ixelles', '21000'], 21001: ['Anderlecht', 'Anderlecht', 'Anderlecht', '21000'] },
    a: { 11000: ['Arrondissement Antwerpen', 'Arrondissement d’Anvers', '10000'], 62000: ['Arrondissement Luik', 'Arrondissement de Liège', '60000'],
      63000: ['Arrondissement Verviers', 'Arrondissement de Verviers', '60000'], 21000: ['Arrondissement Brussel-Hoofdstad', 'Arrondissement de Bruxelles-Capitale', null] },
  }
  const n = beNames(places)
  assert.deepEqual(['11002', '62063', '63067', '63046', '21009', '21001', '11000', '62000'].map(k => n.get(k)),
    ['Antwerpen', 'Liège', 'Sankt Vith', 'Limbourg', 'Ixelles / Elsene', 'Anderlecht', 'Arrondissement Antwerpen', 'Arrondissement de Liège'])
  // Natural Earth's units leave Brussels a hole in Belgium: filled.
  const topo = { objects: { areas: { geometries: [{ type: 'MultiPolygon', arcs: [[[0], [1]], [[2]]], properties: { id: 'be' } }, { type: 'Polygon', arcs: [[3], [4]], properties: { id: 'nl' } }] } } }
  assert.equal(fillBelgium(topo), true)
  assert.deepEqual(topo.objects.areas.geometries[0].arcs, [[[0]], [[2]]])
  assert.deepEqual(topo.objects.areas.geometries[1].arcs, [[3], [4]], "another country's holes stay")
  assert.equal(fillBelgium(topo), false)
})

dataTest("Belgium: its 10 provinces and the Brussels-Capital Region, 43 arrondissements and 565 municipalities (Statbel's, after the 2025 mergers), by NIS code", () => {
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  const top = checkLevel('a1/be.json', { flagOf })
  const provs = areasOf(top).map(a => a.p)
  assert.deepEqual(provs.map(p => p.id).sort(), Object.values(BE_PROVINCES).map(([id]) => id).sort())
  // Arrondissements by province, municipalities by arrondissement, as Statbel counts them (1 January 2025).
  const ARRS = { VAN: 3, VBR: 2, VWV: 8, VOV: 6, WHT: 7, WLG: 4, VLI: 3, WLX: 5, WNA: 3 }
  const MUNIS = { 11000: 28, 12000: 12, 13000: 27, 21000: 19, 23000: 33, 24000: 30, 25000: 27, 31000: 10, 32000: 5, 33000: 8, 34000: 12, 35000: 7, 36000: 8,
    37000: 7, 38000: 5, 41000: 10, 42000: 10, 43000: 6, 44000: 13, 45000: 10, 46000: 6, 51000: 11, 52000: 12, 53000: 13, 55000: 6, 56000: 11, 57000: 12,
    58000: 4, 61000: 17, 62000: 24, 63000: 29, 64000: 14, 71000: 16, 72000: 12, 73000: 10, 81000: 5, 82000: 7, 83000: 9, 84000: 12, 85000: 10, 91000: 15, 92000: 16, 93000: 7 }
  const keys = new Set()
  const munis = new Map(), arrs = new Map()
  const muniLevel = (key, parent) => {
    keys.add(key)
    const list = areasOf(checkLevel(`${key}.json`, { flagOf })).map(a => a.p)
    assert.equal(list.length, MUNIS[key.slice(5)], `${parent}: its municipalities`)
    assert.equal(new Set(list.map(m => m.n)).size, list.length, `${parent}: names told apart`)
    for (const m of list) {
      assert.match(m.id, /^be\d{5}$/, m.id)
      assert.notEqual(m.id.slice(4), '000', m.id)
      assert.equal(m.k, undefined, `${m.n}: the last level`)
      assert.ok(!munis.has(m.id), m.id)
      munis.set(m.id, m)
    }
  }
  for (const p of provs) {
    assert.ok(p.f, `${p.n}: its flag`)
    assert.equal(p.k, beProvinceKey(p.id), p.n)
    if (p.k.startsWith('be/m/')) { muniLevel(p.k, p.n); continue }
    keys.add(p.k)
    const list = areasOf(checkLevel(`${p.k}.json`, { flagOf })).map(a => a.p)
    assert.equal(list.length, ARRS[p.id.slice(3)], `${p.n}: its arrondissements`)
    for (const a of list) {
      assert.match(a.id, /^be\d{2}000$/, a.id)
      assert.equal(a.k, `be/m/${a.id.slice(2)}`, a.n)
      arrs.set(a.id, a)
      muniLevel(a.k, a.n)
    }
  }
  assert.equal(arrs.size + 2, 43, '41 arrondissements drawn, and Nivelles and Brussels-Capital, each its province or region')
  assert.equal(munis.size, 565)
  // Every file below be/ is a level the map reaches, and every level it reaches is there.
  const files = ['a', 'm'].flatMap(d => fs.readdirSync(path.join(GEO, 'be', d)).map(f => `be/${d}/${f.replace(/\.json$/, '')}`))
  assert.deepEqual(files.sort(), [...keys].sort())
  // Official names, in the region's language.
  for (const [id, n] of [['be11002', 'Antwerpen'], ['be44021', 'Gent'], ['be62063', 'Liège'], ['be52011', 'Charleroi'], ['be63067', 'Sankt Vith'], ['be63023', 'Eupen'],
    ['be21004', 'Bruxelles / Brussel'], ['be21009', 'Ixelles / Elsene'], ['be21001', 'Anderlecht'], ['be23106', 'Pajottegem'], ['be46030', 'Beveren-Kruibeke-Zwijndrecht'], ['be82039', 'Bastogne']]) assert.equal(munis.get(id)?.n, n, id)
  for (const [id, n] of [['be24000', 'Arrondissement Leuven'], ['be92000', 'Arrondissement de Namur'], ['be57000', 'Arrondissement de Tournai-Mouscron']]) assert.equal(arrs.get(id)?.n, n, id)
  // The mergers: Zwijndrecht is East Flanders's now (Beveren-Kruibeke-Zwijndrecht), Brussels is drawn, on both levels.
  // (In its outline and in none of its holes: Natural Earth's Belgium had Brussels as one.)
  const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
  const inside = (rel, id, lon, lat) => { const [x, y] = equalEarth(lon, lat); return areasOf(geo(rel)).filter(a => a.p.id === id).some(a => a.polys.some(poly => inRing(poly[0], x, y) && !poly.slice(1).some(h => inRing(h, x, y)))) }
  assert.ok(inside('a1/be.json', 'BE-VOV', 4.33, 51.215), 'Zwijndrecht in East Flanders')
  assert.ok(inside('be/m/46000.json', 'be46030', 4.33, 51.215), 'in Beveren-Kruibeke-Zwijndrecht')
  assert.ok(inside('a1/be.json', 'BE-BRU', 4.36, 50.845), 'the Brussels-Capital Region')
  assert.ok(inside('countries.json', 'be', 4.36, 50.845), 'Brussels in Belgium on the first level')
  // Every Belgian flag found is on the map.
  for (const [id, m] of Object.entries(MANIFEST).filter(([id]) => /^be\d/.test(id))) assert.equal((munis.get(id) ?? arrs.get(id))?.f, m.file, `${id} on the map`)
  // The place card credits Statbel.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^\(be\\d\|BE-\)\/\.test\(card\.id\) \? \["© Statbel – statistical sectors 2026 · CC BY 4\.0"/)
})

test("Belgium's flags: each place's own, by its NIS code, checked by eye; never the arms, nor a merged municipality's predecessor's", () => {
  const be = Object.entries(MANIFEST).filter(([id]) => /^be\d/.test(id))
  assert.equal(be.length, BE_FLAG_COUNT)
  for (const [id, m] of be) {
    assert.equal(m.via, 'NIS code', id)
    assert.doesNotMatch(decodeURIComponent(m.commons), /File:[^/]*(Wapen|Blason|Armoiries|Wappen|Coat_of_arms)/i, id)
  }
  for (const [id, file] of Object.entries(BE_FLAGS)) assert.equal(decodeURIComponent(MANIFEST[id]?.commons ?? ''), 'https://commons.wikimedia.org/wiki/File:' + file.replace(/ /g, '_'), id)
  // Merged on 1 January 2025: the old municipalities' flags lapsed; only a new one counts.
  for (const id of ['be71072', 'be37021', 'be37022', 'be44087', 'be82039']) assert.equal(MANIFEST[id], undefined, `${id}: its predecessor's flag on Wikidata`)
  // Another municipality's flag, the arms on white, a logo (match.mjs → WRONG_FLAG).
  for (const id of ['be11013', 'be25023', 'be53070', 'be52011', 'be56022', 'be82037']) assert.equal(MANIFEST[id], undefined, id)
})
// 505 municipalities with a flag of their own (of 525 Wikidata gives one: 15 dropped in WRONG_FLAG, 5 merged
// municipalities' predecessors' flags left out: Hasselt, Tielt, Wingene, Lochristi, Bastogne); the arrondissements have none.
const BE_FLAG_COUNT = 505
const BE_FLAGS = {
  be11002: 'Flag of Antwerp (City).svg', be44021: 'Vlag van Gent.svg', be31005: 'Flag of Bruges.svg', be62063: 'LuikVlag.svg',
  be21004: 'Brussel vlag.svg', be12025: 'Flag of Mechlin.svg', be24062: 'Flag of Leuven.svg', be63023: 'Flagge Eupen.svg',
  // Merged in 2025, each with its own new flag.
  be46029: 'Flag of Lokeren.svg', be23106: 'Vlag van Pajottegem.svg', be73111: 'Gemeentevlag Tongeren-Borgloon.webp',
  // The provinces and the region, by their items' NIS codes.
  'BE-BRU': 'Flag of the Brussels-Capital Region.svg', 'BE-VBR': 'Flag of Flemish Brabant.svg', 'BE-WBR': 'Drapeau Province BE Brabant Wallon.svg',
  'BE-WLX': 'Flag of the Province of Luxembourg (Belgium).svg',
}

/** Czech flags checked by eye (the review sheets): [level, id, name, Commons file]. */
const CZ_FLAGS = [
  ['cz/o/JM', 'cz3702', 'Brno', 'Flag of Brno.svg'],
  ['cz/o/PR', 'cz500054', 'Praha 1', 'Flag of Prague 1.svg'],
  ['cz/g/3405', 'cz554791', 'Plzeň', 'Flag of Plzen.svg'],
  ['cz/g/3807', 'cz554821', 'Ostrava', 'Flag of Ostrava.svg'],
  ['cz/g/3805', 'cz500496', 'Olomouc', 'Flag of Olomouc.svg'],
  ['cz/g/3602', 'cz569810', 'Hradec Králové', 'Flag of Hradec Kralove.svg'],
  ['cz/g/3301', 'cz544256', 'České Budějovice', 'Flag of Ceske Budejovice.svg'],
  ['cz/g/3713', 'cz593711', 'Znojmo', 'Vlajka města Znojma.jpg'],
  ['cz/g/3201', 'cz529303', 'Benešov', 'Flag of Benesov.svg'],
]

dataTest("Czechia: its 14 kraje, then 76 okresy and Prague's 57 městské části, and 6,256 obce (ČÚZK's RÚIAN), each in the file its key names", () => {
  // Names: an okres as "Okres …", Brno-město (one obec) as its city; two obce of one name in one okres told apart by their delegated office.
  assert.equal(czOkresName('Benešov'), 'Okres Benešov')
  assert.equal(czOkresName('Brno-město', 'Brno'), 'Brno')
  assert.equal(czObecName('Mezholezy', 'Kdyně', true), 'Mezholezy (Kdyně)')
  assert.equal(czObecName('Benešov', 'Benešov'), 'Benešov')
  assert.equal(czKey('554 782'), '554782')
  assert.equal(czKey('3100'), '')
  assert.equal(czKrajKey('CZ-JC'), 'cz/o/JC')
  assert.ok(czOwns('cz3301') && czOwns('cz544256') && !czOwns('cz') && !czOwns('CZ-JC') && !czOwns('cz12345'))
  // Never the arms: a file named as arms is passed over unless it says it's a flag too.
  const item = flags => ({ flags: new Map(flags) })
  assert.equal(pickCzechFlag(item([['Lipová (okres Děčín) znak.jpg', false]])), null)
  assert.equal(pickCzechFlag(item([['Hlinsko CoA.svg', true], ['Hlinsko CZ flag.svg', false]])), 'Hlinsko CZ flag.svg')
  assert.equal(pickCzechFlag(item([['Bystřice vlajka.svg', false], ['Flag of Bystřice.svg', true]])), 'Flag of Bystřice.svg')
  const flagOf = p => MANIFEST[p.id]?.file ?? null
  const kraje = areasOf(checkLevel('a1/cz.json', { flagOf })).map(a => a.p)
  assert.equal(kraje.length, 14)
  // Each kraj's okresy (Prague's: its městské části) and their obce, as RÚIAN counts them in December 2026.
  const want = { JC: [7, 624], JM: [7, 672], KA: [3, 134], KR: [5, 448], LI: [4, 215], MO: [6, 300], OL: [5, 402], PA: [4, 451], PL: [7, 501], PR: [57, 0], ST: [12, 1144], US: [7, 354], VY: [5, 704], ZL: [4, 307] }
  let okresy = 0, momc = 0, obce = 0, flags = 0
  const levels = []
  for (const s of kraje) {
    const kraj = s.id.slice(3)
    assert.equal(s.k, `cz/o/${kraj}`, s.n)
    const level = checkLevel(`${s.k}.json`, { flagOf })
    levels.push([s, level])
    const list = areasOf(level).map(a => a.p)
    let n = 0
    for (const d of list) {
      if (d.f) flags++
      if (kraj === 'PR') { assert.match(d.id, /^cz\d{6}$/, d.id); assert.equal(d.k, undefined, `${d.n}: the last level`); momc++; continue }
      assert.match(d.id, /^cz\d{4}$/, d.id)
      okresy++
      if (!d.k) { assert.equal(d.id, 'cz3702', `${d.n}: only Brno-město is one obec`); continue }
      assert.equal(d.k, `cz/g/${d.id.slice(2)}`, `${d.n}: its obce's file is its key's`)
      const towns = areasOf(checkLevel(`${d.k}.json`, { flagOf })).map(a => a.p)
      assert.ok(towns.length > 1, `${d.n}: more than one obec`)
      for (const m of towns) {
        assert.match(m.id, /^cz\d{6}$/, m.id)
        assert.equal(m.k, undefined, `${m.n}: the last level`)
        if (m.f) flags++
      }
      // No two of one name in an okres.
      assert.equal(new Set(towns.map(m => m.n)).size, towns.length, `${d.n}: names told apart`)
      n += towns.length
    }
    assert.deepEqual([list.length, n], want[kraj], `${s.n}: okresy and obce`)
    obce += n
  }
  assert.equal(okresy, 76)
  assert.equal(momc, 57)
  assert.equal(obce, 6256, "RÚIAN's 6,258 obce but Prague and Brno, each shown as its own area above")
  assert.equal(flags, Object.keys(MANIFEST).filter(czOwns).length, 'every flag found is on the map')
  // An okres has no flag: it shows its flagged obce through it.
  const [, st] = levels.find(([s]) => s.id === 'CZ-ST')
  assert.ok(patchesOf(st).some(a => a.p.id === 'cz529303' && a.p.p === 'cz3201'), 'Benešov through Okres Benešov')
  // Official names.
  const area = (file, id) => areasOf(geo(`${file}.json`)).find(a => a.p.id === id)?.p
  assert.equal(area('cz/o/ST', 'cz3201').n, 'Okres Benešov')
  assert.equal(area('cz/o/ST', 'cz3209').n, 'Okres Praha-východ')
  assert.equal(area('cz/o/JM', 'cz3702').n, 'Brno')
  assert.equal(area('cz/o/PR', 'cz500054').n, 'Praha 1')
  assert.equal(area('cz/o/PR', 'cz538060').n, 'Praha-Běchovice')
  assert.equal(area('cz/g/3301', 'cz544256').n, 'České Budějovice')
  assert.equal(area('cz/g/3807', 'cz554821').n, 'Ostrava')
  assert.equal(area('cz/g/3401', 'cz553921').n, 'Mezholezy (Kdyně)')
  assert.equal(area('cz/g/3401', 'cz553930').n, 'Mezholezy (Horšovský Týn)')
  assert.ok(!fs.existsSync(path.join(GEO, 'cz/g/3702.json')), 'Brno: no level below')
  // Each file small enough to load quickly: a kraj's shows only as many of its obce's flags as fit.
  for (const dir of ['cz/o', 'cz/g']) for (const f of fs.readdirSync(path.join(GEO, dir))) assert.ok(fs.statSync(path.join(GEO, dir, f)).size < 300 * 1024, `${dir}/${f} under 300 KB`)
  // Flags checked by eye: the towns' own, by their RÚIAN codes; never the arms.
  for (const [file, id, name, flag] of CZ_FLAGS) {
    const p = area(file, id)
    assert.ok(p, `${name} in ${file}`)
    assert.equal(p.n, name)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  for (const id of ['cz562661', 'cz550353']) assert.ok(!/znak/i.test(decodeURIComponent(MANIFEST[id]?.commons ?? '')), `${id}: never its arms`)
  // The place card credits ČÚZK and the licence.
  assert.match(read('src/components/FlagMapScreen.tsx'), /\/\^cz\\d\/\.test\(card\.id\) \? \["ČÚZK – RÚIAN \(2026\) · CC BY 4\.0"/)
})

/** Whether a point (longitude, latitude) is inside an area's outline, or within
 *  `units` (map units, about 6.4 km each) of it: for an atoll's islets. */
function near(a, lon, lat, units = 2) {
  if (contains(a, lon, lat)) return true
  const [x, y] = equalEarth(lon, lat)
  return a.polys.some(poly => poly[0].some(([px, py]) => Math.hypot(px - x, py - y) < units))
}
/** Whether a point (longitude, latitude) is inside an area's outline. */
function contains(a, lon, lat) {
  const [x, y] = equalEarth(lon, lat)
  return a.polys.some(poly => {
    let c = false
    const r = poly[0]
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
    return c
  })
}

dataTest('Africa on the first level: all 54 UN members and the territories, each in its national flag', () => {
  const areas = areasOf(geo('countries.json'))
  const ids = new Set(areas.map(a => a.p.id))
  const UN = ['dz', 'ao', 'bj', 'bw', 'bf', 'bi', 'cv', 'cm', 'cf', 'td', 'km', 'cd', 'cg', 'ci', 'dj', 'eg', 'gq', 'er', 'sz', 'et', 'ga', 'gm', 'gh', 'gn',
    'gw', 'ke', 'ls', 'lr', 'ly', 'mg', 'mw', 'ml', 'mr', 'mu', 'ma', 'mz', 'na', 'ne', 'ng', 'rw', 'st', 'sn', 'sc', 'sl', 'so', 'za', 'ss', 'sd', 'tz', 'tg',
    'tn', 'ug', 'zm', 'zw']
  assert.equal(UN.length, 54)
  for (const id of [...UN, 'sh', 'io', 'tf', 're', 'yt', 'eh', 'xb']) assert.ok(ids.has(id), id)
  const flag = id => areas.find(a => a.p.id === id).p.f
  for (const id of [...UN, 'sh', 'io', 'tf']) assert.ok(flag(id), `${id}: its flag`)
  // Réunion and Mayotte fly only the French tricolour.
  for (const id of ['re', 'yt']) assert.equal(flag(id), flag('fr'), id)
  // Bir Tawil (claimed by no one) is plain land; Western Sahara (disputed) is in the Sahrawi Arab Democratic
  // Republic's flag, and its place card says it's disputed. Neither has divisions.
  assert.equal(flag('xb'), undefined)
  assert.equal(flag('eh'), 'flags/wm/flag-of-the-sahrawi-arab-democratic-republic.svg')
  for (const id of ['eh', 'xb']) assert.equal(areas.find(a => a.p.id === id).p.k, undefined, id)
  const at = id => areas.find(a => a.p.id === id)
  // Western Sahara is one area, all of it (Laayoune, inland of Dakhla, and the east Morocco doesn't hold); Morocco stops at 27°40'N.
  for (const [lon, lat] of [[-13.2, 27.15], [-14.6, 23.4], [-9.5, 26.5]]) {
    assert.ok(contains(at('eh'), lon, lat), `${lon}, ${lat} in Western Sahara`)
    assert.ok(!contains(at('ma'), lon, lat), `${lon}, ${lat} not in Morocco`)
  }
  assert.ok(contains(at('ma'), -11.8, 27.9), 'Tarfaya province (inland) in Morocco')
  // Somaliland (Hargeisa) and Puntland (Garowe) are Somalia's. (Zanzibar is
  // Tanzania's, but too small to keep at this level next to the mainland: its divisions show it.)
  for (const [lon, lat] of [[44.06, 9.56], [48.48, 8.4]]) assert.ok(contains(at('so'), lon, lat), `${lon}, ${lat} in Somalia`)
  // Madeira, the Canaries, Ceuta and Melilla stay Portugal's and Spain's: no African unit takes them.
  for (const u of AFRICA) for (const g of ['PMD', 'ESP', 'PRX']) assert.ok(!u.gu.includes(g), `${u.id}: ${g}`)
  const ids1 = rel => areasOf(geo(rel)).map(a => a.p.id)
  assert.ok(ids1('a1/pt.json').includes('PT-30'), 'Madeira is a division of Portugal')
  for (const id of ['ES-CN', 'ES-CE', 'ES-ML']) assert.ok(ids1('a1/es.json').includes(id), `${id} is a division of Spain`)
  // The small island states are drawn, however small.
  for (const id of ['cv', 'st', 'km', 'sc', 'mu']) assert.ok(at(id).polys.length > 1, `${id}: its islands`)
})

dataTest("Africa's divisions: today's, from Natural Earth or OCHA, a tap deeper in Morocco and Côte d'Ivoire, and geoBoundaries' ADM2 below most others", () => {
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? CONFIG_FLAGS[p.id]?.file ?? null })).map(a => a.p)
  const count = (rel, n, what) => { const l = level(rel); assert.equal(l.length, n, `${rel}: ${what}`); return l }
  count('a1/ng.json', 37, "Nigeria's 36 states and the Federal Capital Territory")
  count('a1/za.json', 9, "South Africa's provinces")
  count('a1/eg.json', 27, "Egypt's governorates")
  count('a1/gh.json', 16, "Ghana's regions since 2019")
  count('a1/cd.json', 26, "DR Congo's provinces since 2015")
  count('a1/so.json', 18, "Somalia's regions, Somaliland's among them")
  count('a1/tz.json', 31, "Tanzania's regions, Zanzibar's among them")
  assert.ok(contains(areasOf(geo('a1/tz.json')).find(a => a.p.id === 'TZ-15'), 39.25, -6.2), 'Zanzibar City in Mjini Magharibi')
  count('a1/sd.json', 19, "Sudan's 18 states and Abyei")
  count('a1/tn.json', 24, "Tunisia's governorates")
  count('a1/sh.json', 3, 'Saint Helena, Ascension and Tristan da Cunha')
  const ke = count('a1/ke.json', 47, "Kenya's counties since 2013")
  assert.equal(ke.find(p => p.id === 'KE-28').en, 'Mombasa', 'the key of its translations')
  assert.ok(ke.filter(p => p.f).length >= 40, `Kenya: ${ke.filter(p => p.f).length} counties in their flags`)
  const et = count('a1/et.json', 14, "Ethiopia's 12 regions and two chartered cities")
  for (const id of ['ET07', 'ET08', 'ET-SW', 'ET-SI']) assert.ok(et.some(p => p.id === id), id)
  // Western Tigray (Humera) is Tigray's.
  assert.ok(contains(areasOf(geo('a1/et.json')).find(a => a.p.id === 'ET-TI'), 36.6, 14.27), 'Humera in Tigray')
  // Regions dissolved from OCHA's finer level, each a tap from it.
  // (`next`: the level a config builds below them (country.mjs): the Philippines' towns, Iraq's districts.)
  const regions = (rel, n, total, below, next = null) => {
    const list = count(rel, n, 'regions')
    let kids = 0
    for (const p of list) {
      if (!p.k || (next && next.test(p.k))) continue
      assert.equal(p.k, `a2/${p.id}`)
      for (const c of level(`${p.k}.json`)) { kids++; assert.match(c.id, below, `${p.k}: ${c.id}`); assert.ok(c.k === undefined || next?.test(c.k), `${c.id}: ${c.k}`) }
    }
    assert.equal(kids, total, `${rel}: ${total} below`)
    return list
  }
  const ma = regions('a1/ma.json', 10, 69, /^MA-[A-Z]{3}$/)
  assert.equal(ma.find(p => p.id === 'MA-07').n, 'Marrakech-Safi')
  const ci = regions('a1/ci.json', 14, 31, /^CI\d\d$/)
  for (const id of ['CI-AB', 'CI-YM']) assert.equal(ci.find(p => p.id === id).k, undefined, `${id}: one autonomous district`)
  // geoBoundaries' ADM2 a tap below most others (country.mjs --batch): Nigeria's 774 local government areas, Kenya's 290
  // constituencies; never where the source didn't fit the map (Egypt's, Ethiopia's, Tunisia's, Namibia's, Congo's).
  const below = cc => level(`a1/${cc}.json`).filter(p => p.k).map(p => { assert.match(p.k, new RegExp(`^${cc}/d/`)); return level(`${p.k}.json`).length })
  assert.equal(below('ng').reduce((a, b) => a + b, 0), 774)
  assert.equal(below('ke').reduce((a, b) => a + b, 0), 290)
  for (const cc of ['eg', 'et', 'tn', 'na', 'cg', 'dz', 'ug']) assert.ok(!BUILT_FROM_CONFIG.includes(cc) && !level(`a1/${cc}.json`).some(p => p.k), `${cc}: its first level only`)
  // Every OCHA division keeps to its country: OCHA's lists in africa.mjs name every one in the file (conform.py checks), once.
  for (const u of AFRICA.filter(u => u.cod)) {
    const ids = Object.values(u.cod.divisions).map(d => d[0])
    for (const id of ids) assert.match(id, DIVISION_ID, `${u.id}: ${id}`)
    assert.ok(new Set(Object.keys(u.cod.divisions)).size === Object.keys(u.cod.divisions).length)
    assert.ok(u.cod.url.startsWith('https://data.humdata.org/dataset/') && u.cod.url.endsWith(u.cod.file), `${u.id}: pinned`)
    for (const id of ids) assert.ok(id.startsWith(u.id.toUpperCase()), `${u.id}: ${id}`)
  }
  // The app's codes named in AFRICA_APP_CODE are the app's.
  const appCodes = new Set(read('src/data/challenges.ts').match(/code: "[a-z]{2}-[a-z0-9-]+"/g).map(m => m.slice(7, -1)))
  for (const [id, code] of Object.entries(AFRICA_APP_CODE)) if (code) assert.ok(appCodes.has(code), `${id}: ${code}`)
})

test("the place card credits OCHA's boundaries, by the country, with the dataset's licence, and MLIT's", () => {
  const src = read('src/components/FlagMapScreen.tsx')
  for (const u of [...AFRICA, ...ASIA, ...OCEANIA].filter(u => u.cod)) {
    const licence = u.cod.licence ? `, "${u.cod.licence}"` : ''
    assert.match(src, new RegExp(`${u.id.toUpperCase()}: \\["${u.cod.source.replace(/[()]/g, '\\$&')}", "${u.cod.file.slice(0, 3)}"${licence}\\]`), u.id)
  }
  assert.match(src, /CC BY-IGO/)
  // Kazakhstan's are UNHCR's from OpenStreetMap: ODbL, OpenStreetMap credited.
  assert.match(src, /KZ: \["UNHCR and OpenStreetMap contributors", "kaz", "ODbL"\]/)
  // Japan's: MLIT's National Land Numerical Information, CC BY 4.0.
  assert.match(src, /\(jp\\d\|JP-\)\/\.test\(card\.id\) \? \["MLIT National Land Numerical Information · CC BY 4\.0"/)
})

test('Asia on the first level: every country and territory, each in its national flag; disputed places as they are held, plain where claimed', () => {
  const areas = areasOf(geo('countries.json'))
  const ids = new Set(areas.map(a => a.p.id))
  // The UN's Asian members Europe doesn't already have (Turkey, Cyprus, the Caucasus, Russia), Palestine and Taiwan.
  const COUNTRIES = ['sy', 'lb', 'il', 'ps', 'jo', 'iq', 'kw', 'sa', 'bh', 'qa', 'ae', 'om', 'ye', 'kz', 'uz', 'tm', 'kg', 'tj', 'ir', 'af', 'pk', 'in',
    'np', 'bt', 'bd', 'lk', 'mv', 'cn', 'mn', 'kp', 'kr', 'jp', 'mm', 'th', 'la', 'kh', 'vn', 'my', 'sg', 'bn', 'id', 'tl', 'ph', 'tw']
  assert.equal(COUNTRIES.length, 44)
  const at = id => areas.find(a => a.p.id === id)
  for (const id of [...COUNTRIES, 'hk', 'mo']) assert.ok(at(id)?.p.f, `${id}: in its flag`)
  // Hong Kong and Macau in their own flags, not China's; Taiwan in its own.
  for (const id of ['hk', 'mo', 'tw']) assert.notEqual(at(id).p.f, at('cn').p.f, id)
  // Disputed and claimed by both sides, held by one: plain land, no flag, no divisions.
  for (const id of ['xg', 'xj', 'xs']) { assert.ok(ids.has(id), id); assert.equal(at(id).p.f, undefined, id); assert.equal(at(id).p.k, undefined, id) }
  // Kashmir as it is held: Srinagar and Leh India's, Gilgit and Muzaffarabad Pakistan's, Aksai Chin China's.
  for (const [id, lon, lat, where] of [['in', 74.8, 34.08, 'Srinagar'], ['in', 77.58, 34.16, 'Leh'], ['pk', 74.3, 35.92, 'Gilgit'], ['pk', 73.47, 34.37, 'Muzaffarabad'],
    ['cn', 79.5, 35.2, 'Aksai Chin'], ['in', 93.6, 27.1, 'Itanagar'], ['xs', 77.1, 35.4, 'the Siachen Glacier'],
    ['xg', 35.69, 32.99, 'Katzrin, on the Golan Heights'], ['xj', 35.235, 31.778, "Jerusalem's Old City"], ['ps', 35.2, 31.9, 'Ramallah'], ['ps', 34.45, 31.5, 'Gaza'],
    ['il', 34.78, 32.08, 'Tel Aviv'], ['iq', 44.01, 36.19, 'Erbil, in the Kurdistan Region'], ['kz', 63.3, 45.6, 'Baikonur'], ['tw', 121.56, 25.04, 'Taipei'],
    ['hk', 114.17, 22.3, 'Kowloon'], ['ye', 53.8, 12.5, 'Socotra'], ['jp', 139.7, 35.68, 'Tokyo']]) {
    assert.ok(contains(at(id), lon, lat), `${where}: ${id}`)
  }
  for (const [id, lon, lat, where] of [['il', 35.69, 32.99, 'the Golan Heights'], ['il', 35.235, 31.778, 'East Jerusalem'], ['cn', 114.17, 22.3, 'Hong Kong'],
    ['jp', 145.9, 44.0, 'Kunashir, held by Russia']]) {
    assert.ok(!contains(at(id), lon, lat), `${where}: not ${id}`)
  }
})

dataTest("Asia's divisions: today's, from Natural Earth, OCHA and MLIT, and a tap deeper in Japan, the Philippines, Sri Lanka and the Kurdistan Region", () => {
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  const count = (rel, n, what) => { const l = level(rel); assert.equal(l.length, n, `${rel}: ${what}`); return l }
  const india = count('a1/in.json', 36, "India's 28 states and 8 union territories")
  for (const id of ['IN-LA', 'IN-JK', 'IN-DH', 'IN-TG']) assert.ok(india.some(p => p.id === id), id)
  count('a1/id.json', 38, "Indonesia's 38 provinces (four new in Papua since 2022)")
  count('a1/vn.json', 34, "Vietnam's 34 provinces and cities since 2025")
  count('a1/pk.json', 7, "Pakistan's provinces and territories (the tribal areas in Khyber Pakhtunkhwa)")
  count('a1/kz.json', 20, "Kazakhstan's 17 regions and 3 cities since 2022")
  count('a1/cn.json', 31, "China's 31 provinces, autonomous regions and municipalities (Taiwan, Hong Kong and Macau on their own)")
  count('a1/ir.json', 31, "Iran's provinces")
  count('a1/sa.json', 13, "Saudi Arabia's regions")
  count('a1/th.json', 77, "Thailand's provinces")
  count('a1/mm.json', 15, "Myanmar's regions, states and Naypyidaw")
  count('a1/kr.json', 17, "South Korea's provinces and cities")
  count('a1/bd.json', 8, "Bangladesh's divisions")
  count('a1/np.json', 7, "Nepal's provinces")
  count('a1/ye.json', 22, "Yemen's governorates")
  count('a1/ps.json', 16, "Palestine's governorates")
  count('a1/bh.json', 4, "Bahrain's governorates")
  // (`next`: the level a config builds below them (country.mjs): the Philippines' towns, Iraq's districts.)
  const regions = (rel, n, total, below, next = null) => {
    const list = count(rel, n, 'regions')
    let kids = 0
    for (const p of list) {
      if (!p.k || (next && next.test(p.k))) continue
      assert.equal(p.k, `a2/${p.id}`)
      for (const c of level(`${p.k}.json`)) { kids++; assert.match(c.id, below, `${p.k}: ${c.id}`); assert.ok(c.k === undefined || next?.test(c.k), `${c.id}: ${c.k}`) }
    }
    assert.equal(kids, total, `${rel}: ${total} below`)
    return list
  }
  regions('a1/ph.json', 18, 88, /^PH-[A-Z]{3}$|^PH\d{5}$/, /^ph\/m\/([A-Z]{3}|\d{5})$/) // 82 provinces, Metro Manila's 4 districts, Isabela City and the Special Geographic Area
  regions('a1/lk.json', 9, 25, /^LK-\d\d$/)
  const iq = regions('a1/iq.json', 16, 3, /^IQ-[A-Z]{2}$/, /^iq\/d\/[A-Z]{2}$/)
  assert.equal(iq.find(p => p.id === 'IQ-KR').n, 'Kurdistan Region')
  // The disputed places Israel holds are cut out of its districts too.
  const il = areasOf(geo('a1/il.json'))
  assert.ok(!il.some(a => contains(a, 35.69, 32.99)), 'the Golan Heights in no Israeli district')
  // Every OCHA division keeps to its country: the lists in asia.mjs name every one in the file (conform.py checks), once.
  for (const u of ASIA.filter(u => u.cod)) {
    for (const id of Object.values(u.cod.divisions).map(d => d[0])) {
      assert.match(id, DIVISION_ID, `${u.id}: ${id}`)
      assert.ok(id.startsWith(u.id.toUpperCase()), `${u.id}: ${id}`)
    }
    assert.ok(u.cod.url.startsWith('https://data.humdata.org/dataset/') && u.cod.url.endsWith(u.cod.file), `${u.id}: pinned`)
  }
  for (const [id, code] of Object.entries(ASIA_APP_CODE)) if (code) assert.ok(read('src/data/challenges.ts').includes(`code: "${code}"`), `${id}: ${code}`)
})

dataTest("Japan: 47 prefectures (MLIT's, their union), then their 1,741 municipalities, by local government code", () => {
  const prefs = areasOf(checkLevel('a1/jp.json', { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  assert.equal(prefs.length, 47)
  let municipalities = 0
  const all = new Map()
  for (const p of prefs) {
    assert.match(p.id, /^JP-\d\d$/)
    assert.equal(p.k, `jp/m/${p.id.slice(3)}`)
    for (const a of areasOf(checkLevel(`${p.k}.json`, { flagOf: q => MANIFEST[q.id]?.file ?? null }))) {
      municipalities++
      assert.match(a.p.id, new RegExp(`^jp${p.id.slice(3)}\\d{3}$`), a.p.id)
      assert.equal(a.p.k, undefined, `${a.p.n}: the last level`)
      all.set(a.p.id, a)
    }
  }
  assert.equal(municipalities, 1741, "the 1,741 municipalities, Tokyo's 23 special wards among them, a designated city's wards in their city")
  assert.equal(all.get('jp13101').p.n, 'Chiyoda')
  assert.equal(all.get('jp14100').p.n, 'Yokohama', 'a designated city is one municipality')
  assert.ok(!all.has('jp14101'), "not its wards")
  // The southern Kurils, held by Russia, are in no municipality; nor is Takeshima (Liancourt Rocks), held by South Korea.
  for (const code of ['01695', '01696', '01697', '01698', '01699', '01700']) assert.ok(!all.has('jp' + code), code)
  assert.ok(!contains(all.get('jp32528'), 131.87, 37.24), 'Takeshima is not in Okinoshima')
  assert.ok(!contains(all.get('jp01223'), 146.65, 43.5), 'the Habomai islets are not in Nemuro')
  // Most have their own flag.
  const flagged = [...all.values()].filter(a => a.p.f).length
  assert.ok(flagged > 1400, `${flagged} municipalities in their flags`)
})

test('Oceania on the first level: every country and territory, each in its national flag; Antarctica in Bartram\'s', () => {
  const areas = areasOf(geo('countries.json'))
  const at = id => areas.find(a => a.p.id === id)
  // The UN's 14 Oceanian members, the territories the app's own lists have, and the far south.
  const COUNTRIES = ['au', 'nz', 'pg', 'fj', 'sb', 'vu', 'ws', 'to', 'ki', 'tv', 'nr', 'mh', 'fm', 'pw']
  const TERRITORIES = ['nc', 'pf', 'wf', 'ck', 'nu', 'tk', 'nf', 'pn', 'as', 'gu', 'mp', 'cx', 'cc', 'hm', 'bv']
  for (const id of [...COUNTRIES, ...TERRITORIES]) assert.ok(at(id)?.p.f, `${id}: in its flag`)
  // Guam, American Samoa and the Northern Marianas in their own flags (the US's states are only the 50 and DC).
  for (const id of ['gu', 'as', 'mp']) assert.notEqual(at(id).p.f, at('us').p.f, id)
  // Wallis and Futuna flies France's; the Cocos (Keeling) Islands and Heard Island Australia's; Bouvet Island Norway's.
  assert.equal(at('wf').p.f, at('fr').p.f)
  for (const id of ['cc', 'hm']) assert.equal(at(id).p.f, at('au').p.f, id)
  assert.equal(at('bv').p.f, at('no').p.f)
  // Antarctica: one area in Graham Bartram's 1996 flag, shown whole on the flat map (fit.ts → fitOf), no divisions (no claim drawn).
  assert.equal(at('aq').p.f, 'flags/wm/proposed-flag-of-antarctica-graham-bartram.svg')
  assert.equal(fitOf(at('aq').p.f, null), 'whole')
  assert.equal(at('aq').p.k, undefined)
  assert.ok(contains(at('aq'), 123.3, -75.1), 'Concordia Station, on the plateau')
  // Every capital in its country, the Pacific's on either side of 180° where they are.
  // (An atoll's islets are a few hundred metres across: a capital on one is on, or within a few kilometres of, its outline.)
  for (const [id, lon, lat, where] of [['au', 149.13, -35.28, 'Canberra'], ['au', 151.21, -33.87, 'Sydney'], ['au', 147.33, -42.88, 'Hobart'],
    ['nz', 174.78, -41.29, 'Wellington'], ['pg', 147.18, -9.44, 'Port Moresby'], ['pg', 155.49, -6.31, 'Panguna, Bougainville'], ['fj', 178.44, -18.14, 'Suva'],
    ['sb', 159.95, -9.43, 'Honiara'], ['vu', 168.32, -17.74, 'Port Vila'], ['nc', 166.45, -22.27, 'Nouméa'], ['pw', 134.48, 7.34, 'Koror'],
    ['fm', 158.21, 6.96, 'Pohnpei'], ['gu', 144.75, 13.47, 'Hagåtña'], ['mp', 145.75, 15.19, 'Saipan'], ['mh', 171.27, 7.09, 'Majuro'],
    ['nr', 166.93, -0.53, 'Nauru'], ['ki', 172.98, 1.35, 'South Tarawa'], ['tv', 179.2, -8.52, 'Funafuti'], ['ws', -171.76, -13.83, 'Apia'],
    ['to', -175.2, -21.14, "Nuku'alofa"], ['as', -170.7, -14.28, 'Pago Pago'], ['wf', -176.18, -13.28, 'Mata-Utu'], ['nu', -169.87, -19.06, 'Alofi'],
    ['ck', -159.78, -21.23, 'Rarotonga'], ['pf', -149.43, -17.65, 'Tahiti'], ['nf', 167.95, -29.04, 'Norfolk Island'], ['cx', 105.63, -10.48, 'Christmas Island'],
    ['hm', 73.5, -53.1, 'Heard Island'], ['bv', 3.4, -54.42, 'Bouvet Island']]) {
    assert.ok(near(at(id), lon, lat), `${where}: ${id}`)
  }
  // Across 180°: Fiji, New Zealand and Kiribati each in one piece, carried east to the side their capital is
  // on; nothing of theirs at the map's far west edge.
  // (The Chatham Islands, under 1,000 km², are too small to keep at this level beside New Zealand: its divisions show them.)
  for (const [id, lon, lat, where] of [['fj', -178.82, -18.23, 'Lakeba, in the Lau Islands'],
    ['ki', -171.72, -2.8, 'Kanton, in the Phoenix Islands'], ['ki', -157.4, 1.87, 'Kiritimati, in the Line Islands']]) {
    assert.ok(near(at(id), lon + 360, lat), `${where}: ${id}, east of 180°`)
    assert.ok(!near(at(id), lon, lat), `${where}: not at the far west edge`)
  }
  for (const id of ['fj', 'nz', 'ki', 'ru']) {
    const b = boxOf(at(id))
    assert.ok(b[0] > 0, `${id}: all of it in the east`)
  }
  const fj = boxOf(at('fj')), ki = boxOf(at('ki')), nz = boxOf(at('nz'))
  assert.ok(fj[2] - fj[0] < 100, 'Fiji: one compact group, not split across the map')
  assert.ok(nz[2] - nz[0] < 400, 'New Zealand with the Chathams beside it')
  // The US is still the one carried west (the Aleutians), and Russia's Chukotka east: no one meets them.
  const us = areas.filter(a => a.p.id === 'us').map(boxOf)
  assert.ok(Math.min(...us.map(b => b[0])) < equalEarth(-180, 52)[0], "Alaska's western Aleutians past 180°W")
  // Tonga, Samoa, Wallis and Futuna and Tuvalu lie wholly on one side: where they are.
  for (const id of ['to', 'ws', 'wf', 'as', 'nu', 'tk', 'ck', 'pf', 'pn']) assert.ok(boxOf(at(id))[2] < 0, `${id}: west of 0°, in its true place`)
  assert.ok(boxOf(at('tv'))[0] > 0)
  // The whole map is the world: from the Line Islands carried east to Samoa and Tonga in the west, and down to the South Pole.
  const world = areas.map(boxOf).reduce((b, r) => [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])])
  assert.ok(world[2] >= ki[2] && world[3] > equalEarth(0, -89)[1], 'the world box takes in every island and Antarctica')
  // Every UN member: all 193, and Palestine, Taiwan, Kosovo and the Vatican.
  const UN193 = new Set(read('src/data/capitals.ts').match(/code: "[A-Z]{2}"/g).map(m => m.slice(7, 9).toLowerCase()))
  const missing = [...UN193].filter(c => !areas.some(a => a.p.id === c))
  assert.deepEqual(missing, [], 'every country in the app has its area')
})

dataTest("Oceania's divisions: today's, from Natural Earth and OCHA, and a tap deeper in the Marshall Islands", () => {
  const level = rel => areasOf(checkLevel(rel, { flagOf: p => MANIFEST[p.id]?.file ?? null })).map(a => a.p)
  const count = (rel, n, what) => { const l = level(rel); assert.equal(l.length, n, `${rel}: ${what}`); return l }
  const nz = count('a1/nz.json', 23, "New Zealand's 16 regions, the Chatham Islands and the six outlying island groups")
  for (const id of ['NZ-AUK', 'NZ-CAN', 'NZ-CIT', 'NZ-MWT']) assert.ok(nz.some(p => p.id === id), id)
  assert.equal(nz.find(p => p.id === 'NZ-MWT').n, 'Manawatū-Whanganui')
  // The Chatham Islands, across 180°, carried east beside the rest.
  const chatham = areasOf(geo('a1/nz.json')).find(a => a.p.id === 'NZ-CIT')
  assert.ok(near(chatham, -176.55 + 360, -43.95) && !near(chatham, -176.55, -43.95), 'the Chatham Islands east of 180°, not at the far west edge')
  assert.ok(chatham.p.f, 'the Chatham Islands in their flag')
  const pg = count('a1/pg.json', 22, "Papua New Guinea's 20 provinces, the capital and Bougainville (Hela and Jiwaka since 2012)")
  for (const id of ['PG-HLA', 'PG-JWK', 'PG-NSB', 'PG-NCD']) assert.ok(pg.some(p => p.id === id), id)
  count('a1/fj.json', 5, "Fiji's four divisions and Rotuma")
  count('a1/sb.json', 10, "the Solomon Islands' nine provinces and Honiara")
  count('a1/vu.json', 6, "Vanuatu's provinces")
  count('a1/ws.json', 11, "Samoa's districts")
  count('a1/to.json', 5, "Tonga's divisions")
  count('a1/nr.json', 14, "Nauru's districts")
  count('a1/pw.json', 16, "Palau's states")
  count('a1/ki.json', 3, "Kiribati's island groups")
  const fm = count('a1/fm.json', 4, "Micronesia's states")
  for (const p of fm) assert.ok(p.f, `${p.n}: in its flag`)
  // The Marshall Islands: the Ralik and Ratak chains, then their 24 municipalities (Bikini and Kili one).
  const mh = count('a1/mh.json', 2, 'the two chains')
  let atolls = 0
  for (const p of mh) {
    assert.equal(p.k, `a2/${p.id}`)
    for (const c of level(`${p.k}.json`)) { atolls++; assert.match(c.id, /^MH-[A-Z]{3}$/); assert.equal(c.k, undefined) }
  }
  assert.equal(atolls, 24)
  // Kiribati's Line Islands, across 180°, in one piece with the rest.
  const ki = areasOf(geo('a1/ki.json'))
  assert.ok(near(ki.find(a => a.p.id === 'KI-L'), -157.4 + 360, 1.87), 'Kiritimati in the Line Islands, carried east')
  assert.ok(near(ki.find(a => a.p.id === 'KI-G'), 172.98, 1.35), 'Tarawa in the Gilbert Islands')
  const ratak = areasOf(geo('a2/MH-T.json'))
  assert.ok(near(ratak.find(a => a.p.id === 'MH-MAJ'), 171.27, 7.09), 'Majuro')
  // Every OCHA division keeps to its country (conform.py checks the lists name every one in the file, once).
  for (const u of OCEANIA.filter(u => u.cod)) {
    for (const id of Object.values(u.cod.divisions).map(d => d[0])) {
      assert.match(id, DIVISION_ID, `${u.id}: ${id}`)
      assert.ok(id.startsWith(u.id.toUpperCase()), `${u.id}: ${id}`)
    }
    assert.ok(u.cod.url.startsWith('https://data.humdata.org/dataset/') && u.cod.url.endsWith(u.cod.file), `${u.id}: pinned`)
  }
  for (const [id, code] of Object.entries(OCEANIA_APP_CODE)) if (code) assert.ok(read('src/data/challenges.ts').includes(`code: "${code}"`), `${id}: ${code}`)
})

dataTest("Australia: its six states and two territories in their flags, the Jervis Bay Territory, and the islands where they belong; the states and the Northern Territory open to their local government areas", () => {
  const states = areasOf(checkLevel('a1/au.json', { flagOf: p => MANIFEST[p.id]?.file ?? null }))
  assert.deepEqual(states.map(a => a.p.id).sort(), ['AU-ACT', 'AU-NSW', 'AU-NT', 'AU-QLD', 'AU-SA', 'AU-TAS', 'AU-VIC', 'AU-WA', 'AUS-1932'])
  for (const a of states) {
    if (a.p.id !== 'AUS-1932') assert.ok(a.p.f, `${a.p.n}: in its flag`)
    // (The ACT is one unincorporated area and Jervis Bay one territory: each its own last level.)
    assert.equal(a.p.k, ['AU-ACT', 'AUS-1932'].includes(a.p.id) ? undefined : `au/d/${a.p.id.slice(3)}`, `${a.p.n}: its local government areas (countries/au.json)`)
  }
  const at = id => states.find(a => a.p.id === id)
  assert.ok(contains(at('AU-NSW'), 159.08, -31.55), 'Lord Howe Island is New South Wales\'s')
  assert.ok(contains(at('AU-TAS'), 158.86, -54.62), 'Macquarie Island is Tasmania\'s')
  assert.ok(contains(at('AU-ACT'), 149.13, -35.28), 'Canberra in the ACT')
})

dataTest('the states: all 50 and DC, each with the state flag the app already hosts', () => {
  const topo = checkLevel('a1/us.json', { flagOf: p => p.f })
  const areas = areasOf(topo)
  assert.deepEqual(areas.map(a => a.p.id).sort(), [...STATE_FIPS].sort())
  for (const { p } of areas) {
    assert.match(p.f, /^(flags\/wm|cf)\//, `${p.n}: reuses the app's state flag`)
    assert.equal(p.k, p.id === '11' ? undefined : `c/${p.id}`, `${p.n}: has counties`)
  }
  assert.equal(areas.find(a => a.p.id === '48').p.f, 'flags/wm/flag-of-texas.svg')
})

dataTest('counties: one file per state, flags from flags.json and nothing else', () => {
  for (const st of STATE_FIPS) {
    if (st === '11') { assert.ok(!fs.existsSync(path.join(GEO, 'c/11.json')), 'DC is the last level'); continue }
    const topo = checkLevel(`c/${st}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null })
    for (const { p } of areasOf(topo)) {
      assert.ok(p.id.startsWith(st) && p.id.length === 5, p.id)
      // Every county goes down to its towns and cities: New England's every one; elsewhere all
      // but a county with no incorporated place (or one that is a single city with no flag).
      if (TOWN_STATES.includes(st)) assert.equal(p.k, `t/${p.id}`, `${p.id}: towns`)
      assert.equal(p.k, fs.existsSync(path.join(GEO, `t/${p.id}.json`)) ? `t/${p.id}` : undefined, `${p.id}: towns`)
    }
  }
})

/** Every US county's level below: its towns and cities (t/<county>.json). */
const usTowns = (() => {
  let all = null
  return () => all ??= fs.readdirSync(path.join(GEO, 't')).map(f => ({ county: f.slice(0, 5), areas: areasOf(geo(`t/${f}`)) }))
})()

dataTest('towns and cities: below every county, county subdivisions or incorporated places, and the rest of the county', () => {
  const files = usTowns()
  assert.ok(files.length > 2900, `${files.length} counties go down to their towns`)
  for (const { county, areas } of files) {
    const rel = `t/${county}.json`
    checkLevel(rel, { flagOf: p => (p.r ? null : MANIFEST[p.id]?.file ?? null) })
    const towns = areas.filter(a => !a.p.r), rest = areas.filter(a => a.p.r)
    assert.ok(rest.length <= 1, `${rel}: one rest at most`)
    // (New England's every county goes down to its towns, Nantucket's one too.)
    assert.ok(towns.length > 1 || rest.length || towns[0].p.f || TOWN_STATES.includes(county.slice(0, 2)), `${rel}: a level of one area only for its flag`)
    const subs = towns.filter(a => a.p.id.length === 10), places = towns.filter(a => a.p.id.length === 7)
    assert.equal(subs.length + places.length, towns.length, `${rel}: towns are county subdivisions or places`)
    for (const a of subs) assert.ok(a.p.id.startsWith(county), `${rel}: ${a.p.id} is the county's`)
    for (const a of places) assert.ok(a.p.id.startsWith(county.slice(0, 2)), `${rel}: ${a.p.id} is the state's`)
    if (subs.length) {
      // Towns and townships tile the county: nothing left over, and a city among them only for its flag.
      assert.equal(rest.length, 0, `${rel}: towns tile the county`)
      for (const a of places) assert.ok(a.p.f, `${rel}: ${a.p.n} is cut out of its township for its flag`)
    } else {
      const name = areasOf(geo(`c/${county.slice(0, 2)}.json`)).find(c => c.p.id === county).p.n
      if (rest.length) assert.equal(rest[0].p.n, name, `${rel}: the rest is named for its county`)
    }
    for (const { p } of towns) assert.doesNotMatch(p.n, / CDP$|\(balance\)/, `${rel}: ${p.n}`)
  }
  // No census-designated place: they're not towns (The Woodlands, Texas; Paradise, Nevada; Arlington,
  // Virginia; Columbia, Maryland; Urban Honolulu; Metairie, Louisiana; Spring Valley, Nevada).
  const ids = new Set(files.flatMap(f => f.areas.map(a => a.p.id)))
  for (const cdp of ['4872656', '3254600', '5103000', '2419125', '1571550', '2250115', '3268585']) assert.ok(!ids.has(cdp), `${cdp}: a census-designated place`)
})

dataTest('towns and cities: every state, in numbers', () => {
  const per = {}
  for (const { county, areas } of usTowns()) {
    const c = per[county.slice(0, 2)] ??= { towns: 0, flags: 0, ids: new Set() }
    for (const { p } of areas) if (!p.r && !c.ids.has(p.id)) { c.ids.add(p.id); c.towns++; if (p.f) c.flags++ }
  }
  // About as many as the Census counts (incorporated places; county subdivisions where they're towns).
  const AT_LEAST = {
    '01': 448, '02': 143, '04': 88, '05': 485, '06': 467, '08': 262, '09': 164, '10': 55, '12': 398, '13': 517, '16': 194, '17': 1520, '18': 1034,
    '19': 1616, '20': 1419, '21': 405, '22': 294, '23': 513, '24': 152, '25': 340, '26': 1493, '27': 2644, '28': 291, '29': 1044, '30': 123, '31': 718,
    '32': 17, '33': 251, '34': 547, '35': 101, '36': 985, '37': 536, '38': 1673, '39': 1558, '40': 581, '41': 233, '42': 2494, '44': 37, '45': 262,
    '46': 1239, '47': 332, '48': 1191, '49': 247, '50': 248, '51': 194, '53': 272, '54': 224, '55': 1854, '56': 96,
  }
  for (const st of STATE_FIPS) {
    if (st === '11' || st === '15') continue // DC is its own last level; Hawaii has no incorporated place (Honolulu is its county)
    assert.ok(per[st], `${st}: towns`)
    assert.ok(per[st].towns >= AT_LEAST[st], `${st}: ${per[st].towns} towns and cities, at least ${AT_LEAST[st]}`)
  }
  const total = Object.values(per).reduce((a, c) => a + c.towns, 0), flags = Object.values(per).reduce((a, c) => a + c.flags, 0)
  assert.ok(total > 32000, `${total} towns and cities`)
  assert.ok(flags > 780, `${flags} of them with a flag`)
})

dataTest('towns and cities: the ones everyone knows, each in its county with its flag', () => {
  const area = (county, id) => areasOf(geo(`t/${county}.json`)).find(a => a.p.id === id)?.p
  for (const [county, id, name, flag] of [
    ['48453', '4805000', 'Austin', 'Flag of Austin, Texas.svg'],             // Texas: incorporated places
    ['53033', '5363000', 'Seattle', null],                                   // Washington (Wikidata has no image of Seattle's flag)
    ['17031', '1703114000', 'Chicago', 'Flag of Chicago, Illinois.svg'],     // Illinois: Cook County's townships, and Chicago
    ['42101', '4260000', 'Philadelphia', 'Flag of Philadelphia, Pennsylvania.svg'], // Philadelphia County is the city
    ['39035', '3903516000', 'Cleveland', 'Flag of Cleveland, Ohio.svg'],     // Ohio: Cuyahoga County's cities and townships
    ['25017', '2501711000', 'Cambridge', 'Flag of Cambridge, Massachusetts.svg'],
  ]) {
    const p = area(county, id)
    assert.ok(p, `${name} in t/${county}`)
    assert.equal(p.n, name)
    if (!flag) continue
    assert.ok(MANIFEST[id], `${name}: a flag in flags.json`)
    assert.equal(decodeURIComponent(MANIFEST[id].commons), 'https://commons.wikimedia.org/wiki/File:' + flag.replace(/ /g, '_'), `${name}'s flag`)
    assert.equal(p.f, MANIFEST[id].file, `${name}: its flag on the map`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${name}'s credit`)
  }
  // Austin is mostly Travis County's and partly Williamson's: it shows in both, cut to each; its
  // sliver of Hays County (under 2% of the city) is left to the rest of Hays.
  assert.ok(area('48491', '4805000'), 'Austin in Williamson County')
  assert.equal(area('48209', '4805000'), undefined, 'Austin\'s sliver of Hays County')
  // A Pennsylvania county is its townships and boroughs (Delaware County: Upper Darby, Haverford…), tiling it.
  const del = areasOf(geo('t/42045.json'))
  assert.ok(del.length > 45 && del.every(a => a.p.id.length === 10), 'Delaware County, Pennsylvania: its townships and boroughs')
  assert.ok(del.some(a => a.p.n === 'Upper Darby'))
  // Travis County: its cities, and the rest of it unincorporated, unflagged.
  const travis = areasOf(geo('t/48453.json'))
  const rest = travis.find(a => a.p.r)
  assert.equal(rest.p.id, '48453r')
  assert.equal(rest.p.n, 'Travis County')
  // A place's kind is left off its name, as for every other town; two of one name keep theirs.
  assert.equal(placeName('Indianapolis city (balance)'), 'Indianapolis')
  assert.equal(placeName('Athens-Clarke County unified government (balance)'), 'Athens-Clarke County')
  assert.equal(placeName('Nashville-Davidson metropolitan government (balance)'), 'Nashville-Davidson')
  assert.equal(placeName('Carson City'), 'Carson City')
})

test('a US town or city matches by GNIS id, then FIPS 55 code; a flag before a seal, never a seal alone', () => {
  const by = buildIndex([
    row('gnis', 'Q16559', '2409761', 'Flag of Austin, Texas.svg'),
    row('f55', 'Q1297', '17-14000', 'Flag of Chicago, Illinois.svg'),
    row('gnis', 'Q9', '1085963', 'Flag of Cleveland, Ohio.svg'),
    row('gnis', 'Q10', '2400001', 'Seal of Somewhere, Texas.svg'),
    row('gnis', 'Q11', '2400002', 'Seal of Elsewhere, Texas.svg'),
    row('gnis', 'Q11', '2400002', 'Flag of Elsewhere, Texas.svg'),
  ])
  assert.deepEqual(matchPlace({ GEOID: '4805000', PLACENS: '02409761' }, by), { item: 'Q16559', file: 'Flag of Austin, Texas.svg', via: 'GNIS' })
  assert.deepEqual(matchPlace({ GEOID: '1714000', PLACENS: '00428803' }, by), { item: 'Q1297', file: 'Flag of Chicago, Illinois.svg', via: 'FIPS 55' })
  // Chicago is Cook County's subdivision too: by its FIPS 55 code (the city's and the subdivision's are one).
  assert.deepEqual(matchTown({ STATEFP: '17', COUSUBFP: '14000', COUSUBNS: '00428803' }, by), { item: 'Q1297', file: 'Flag of Chicago, Illinois.svg', via: 'FIPS 55' })
  // Cleveland's subdivision, whose item carries the city's GNIS id: through the city's.
  assert.deepEqual(matchTown({ STATEFP: '39', COUSUBFP: '99999', COUSUBNS: '00000002' }, by, new Map([['3999999', '01085963']])), { item: 'Q9', file: 'Flag of Cleveland, Ohio.svg', via: 'GNIS' })
  assert.equal(matchPlace({ GEOID: '4800001', PLACENS: '02400001' }, by), null, 'a seal is not a flag')
  assert.equal(matchPlace({ GEOID: '4800002', PLACENS: '02400002' }, by).file, 'Flag of Elsewhere, Texas.svg', 'the flag, not the seal')
})

dataTest("Canada: 13 provinces and territories with their flags, then census divisions, then subdivisions", () => {
  const PR = ['10', '11', '12', '13', '24', '35', '46', '47', '48', '59', '60', '61', '62']
  const topo = checkLevel('a1/ca.json', { flagOf: p => p.f })
  const provinces = areasOf(topo).map(a => a.p)
  assert.deepEqual(provinces.map(p => p.id), PR.map(c => 'ca' + c))
  for (const p of provinces) {
    assert.match(p.f, /^flags\/wm\/flag-of-/, `${p.n}: reuses the app's province flag`)
    assert.match(p.fc[0], /^File:Flag_of_(the_)?[A-Z]/, `${p.n}: credit (the worker adds Commons' address)`)
    assert.match(p.fc[1], /^(Public domain|CC0|CC BY)/, `${p.n}: licence`)
    assert.equal(p.k, `ca/d/${p.id.slice(2)}`)
  }
  assert.equal(provinces.find(p => p.id === 'ca24').n, 'Quebec')
  let divisions = 0, subdivisions = 0
  for (const pr of PR) {
    for (const { p: d } of areasOf(checkLevel(`ca/d/${pr}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null }))) {
      divisions++
      assert.match(d.id, new RegExp(`^ca${pr}\\d{2}$`), d.id)
      assert.equal(d.k, `ca/s/${d.id.slice(2)}`, `${d.n}: its municipalities`)
      for (const { p } of areasOf(checkLevel(`${d.k}.json`, { flagOf: p => MANIFEST[p.id]?.file ?? null }))) {
        subdivisions++
        assert.ok(p.id.startsWith(d.id) && p.id.length === 9, p.id)
        assert.equal(p.k, undefined, `${p.n}: the last level`)
      }
    }
  }
  assert.ok(divisions >= 290 && divisions <= 300, `${divisions} census divisions`)
  assert.ok(subdivisions >= 5000 && subdivisions <= 5300, `${subdivisions} census subdivisions`)
})

dataTest("Canada's flags: 173 census divisions and subdivisions (110 before the Wikipedia and Commons fallbacks), each the place's own", () => {
  const ca = Object.entries(MANIFEST).filter(([id]) => /^ca\d{4}(\d{3})?$/.test(id))
  const byProvince = {}
  for (const [id] of ca) byProvince[id.slice(2, 4)] = (byProvince[id.slice(2, 4)] ?? 0) + 1
  assert.ok(ca.length >= 173, `${ca.length} Canadian places with a flag`)
  assert.ok(byProvince['24'] >= 43 && byProvince['35'] >= 50 && byProvince['59'] >= 29, JSON.stringify(byProvince))
  // Checked by eye against each place's flag.
  const want = {
    ca3520: 'Flag_of_Toronto,_Canada.svg', ca3520005: 'Flag_of_Toronto,_Canada.svg', // the division and the city, one area
    ca2466023: 'Flag_of_Montreal.svg', ca5915022: 'Flag_of_Vancouver.svg', ca4806016: 'Flag-of-Calgary.jpg',
    ca3506008: 'Flag_of_Ottawa,_Ontario.svg', ca2423027: 'Flag_of_Quebec_City.svg', ca4611040: 'Flag_of_Winnipeg.svg',
    ca3521005: 'Flag_of_Mississauga,_Ontario.svg', ca2481017: 'Flag_of_Gatineau_(2024).jpg', ca2494068: 'Villesaguenay.svg',
    // Regional municipalities and districts (census divisions).
    ca3521: 'Flag_of_the_Regional_Municipality_of_Peel.svg', ca3526: 'Flag_of_the_Regional_Municipality_of_Niagara.svg',
    ca3518: 'Flag_of_the_Regional_Municipality_of_Durham.svg', ca3524: 'Flag_of_the_Halton_Regional_Municipality.svg',
    ca5915: 'Flag_of_the_Metro_Vancouver_Regional_District.svg',
  }
  for (const [id, file] of Object.entries(want)) assert.equal(MANIFEST[id]?.commons, 'https://commons.wikimedia.org/wiki/File:' + encodeURI(file), id)
  // Every flag is on its place's map.
  for (const [id, m] of ca) {
    const level = id.length === 6 ? `ca/d/${id.slice(2, 4)}.json` : `ca/s/${id.slice(2, 6)}.json`
    assert.equal(areasOf(geo(level)).find(a => a.p.id === id)?.p.f, m.file, `${id} on ${level}`)
  }
})

test('layers: an area without a flag shows its topmost flagged descendants', () => {
  const town = (id, flag) => ({ id, flag, kids: [] })
  const county = (id, flag, kids) => ({ id, flag, kids })
  const ids = a => flagPatches(a).map(k => k.id)
  // A county with no flag: its flagged towns show through, the rest don't.
  assert.deepEqual(ids(county('c1', null, [town('t1', 'f'), town('t2', null), town('t3', 'f')])), ['t1', 't3'])
  assert.deepEqual(ids(county('c2', null, [town('t4', null)])), [])
  assert.deepEqual(ids(county('c3', null, [])), [])
  // Deeper: a state without a flag shows its flagged counties, and through
  // an unflagged county its flagged towns; a flagged county hides its towns.
  const state = { id: 's', flag: null, kids: [county('c4', 'f', [town('t5', 'f')]), county('c5', null, [town('t6', 'f'), town('t7', null)])] }
  assert.deepEqual(ids(state), ['c4', 't6'])
})

dataTest('layers in the data: each state carries the flagged towns of its unflagged counties, and nothing else', () => {
  for (const st of STATE_FIPS) {
    if (st === '11') continue
    const topo = geo(`c/${st}.json`)
    const counties = areasOf(topo).map(a => a.p)
    const want = []
    for (const c of counties) {
      if (c.f || !c.k) continue
      for (const { p } of areasOf(geo(`${c.k}.json`))) if (p.f) want.push(`${p.id}<${c.id}`)
    }
    // (A town too small to see at the state's zoom, or its sliver in a neighbouring county, is left out.)
    const got = patchesOf(topo).map(({ p }) => `${p.id}<${p.p}`)
    for (const g of got) assert.ok(want.includes(g), `c/${st}.json: ${g} should not show through`)
    assert.ok(got.length >= want.length * 0.9, `c/${st}.json: ${got.length} of ${want.length} show through`)
    if (TOWN_STATES.includes(st)) assert.deepEqual(got.sort(), want.sort(), `c/${st}.json patches`)
    for (const { p } of patchesOf(topo)) {
      assert.equal(p.f, MANIFEST[p.id].file, `${p.n}: its own flag`)
      assert.ok(p.lp && p.fa, `${p.n}: label and flag`)
      assert.equal(p.k, undefined, `${p.n}: a patch is not a level`)
    }
  }
  // Canada's census divisions likewise carry the flagged municipalities of their unflagged divisions.
  for (const f of fs.readdirSync(path.join(GEO, 'ca/d'))) {
    const topo = geo(`ca/d/${f}`)
    const want = []
    for (const { p: d } of areasOf(topo)) {
      if (d.f) continue
      for (const { p } of areasOf(geo(`${d.k}.json`))) if (p.f) want.push(`${p.id}<${d.id}`)
    }
    // A municipality too small to see at the province's zoom (Westmount, inside Montreal) is left out.
    const got = patchesOf(topo).map(({ p }) => `${p.id}<${p.p}`)
    for (const g of got) assert.ok(want.includes(g), `ca/d/${f}: ${g} should not show through`)
    assert.ok(got.length >= want.length * 0.9, `ca/d/${f}: ${got.length} of ${want.length} show through`)
  }
  // Towns, municipalities, states and provinces have nothing showing through
  // today (towns and municipalities have no level below; every state and
  // province has a flag).
  assert.equal(geo('a1/us.json').objects.patches, undefined)
  assert.equal(geo('a1/ca.json').objects.patches, undefined)
  for (const f of fs.readdirSync(path.join(GEO, 'ca/s'))) assert.equal(geo(`ca/s/${f}`).objects.patches, undefined, f)
  for (const f of fs.readdirSync(path.join(GEO, 't'))) assert.equal(geo(`t/${f}`).objects.patches, undefined, f)
  // Massachusetts: Boston, Cambridge, Worcester and Springfield show in their counties.
  const ma = Object.fromEntries(patchesOf(geo('c/25.json')).map(({ p }) => [p.n, p.p]))
  for (const [town, county] of [['Boston', '25025'], ['Cambridge', '25017'], ['Worcester', '25027'], ['Springfield', '25013']]) {
    const id = Object.keys(MANIFEST).find(k => MANIFEST[k].name === `${town}, MA`)
    if (!id) continue
    assert.equal(ma[town], county, `${town} shows through ${county}`)
  }
})

test('zooming out leaves a level below 60% of where it was entered or fits, never the first level', () => {
  assert.equal(LEAVE_AT, 0.6)
  // Entered zoomed in (at or above the fit): measured from the fit.
  assert.equal(leavesLevel(2, 0.61, 1, 3), false, 'a little past the fit stays')
  assert.equal(leavesLevel(2, 0.59, 1, 3), true)
  assert.equal(leavesLevel(3, 1.1, 2, 2), true, 'relative to the fit')
  assert.equal(leavesLevel(3, 1.3, 2, 2), false)
  assert.equal(leavesLevel(1, 0.3, 1, 1), true, 'the states go up to the nation')
  assert.equal(leavesLevel(0, 0.1, 1, 1), false, 'the nation has nowhere to go')
  // A tap no longer zooms in, so a level can be entered far below its fit:
  // measured from where it was entered, so touching the zoom doesn't throw you back up.
  assert.equal(leaveBase(0.2, 5), 0.2)
  assert.equal(leaveBase(8, 5), 5)
  assert.equal(leavesLevel(2, 0.2, 5, 0.2), false, 'entered at 0.2: still in at 0.2, though far below the fit')
  assert.equal(leavesLevel(2, 0.13, 5, 0.2), false)
  assert.equal(leavesLevel(2, 0.11, 5, 0.2), true, 'below 60% of where it was entered')
  // A zoom gesture's floor. On the first level: the camera's minimum (the whole map).
  assert.equal(zoomFloor(0, 2, 0.5, 1, 2), 0.5)
  assert.equal(zoomFloor(0, 0.5, 0.5, 1, 0.5), 0.5)
  // A gesture that began zoomed in stops at the base; one that began there may cross the line.
  assert.equal(zoomFloor(2, 3, 0.5, 1, 3), 1)
  assert.equal(zoomFloor(2, 1, 0.5, 1, 1), 0)
  assert.equal(zoomFloor(2, 1, 0.5, 1, 1.02), 0, 'a hair above the base counts as at it')
  assert.equal(zoomFloor(2, 0.8, 0.5, 1, Infinity), 0.8, 'after leaving, the rest of the gesture zooms out no further')
  // Entered at the camera's minimum: a gesture from there may pull below it, to leave.
  assert.equal(zoomFloor(1, 0.5, 0.5, 0.5, 0.5), 0)
  assert.equal(zoomFloor(1, 3, 0.5, 0.5, 3), 0.5, 'from zoomed in: stops at the minimum')
})

test('a mouse wheel zooms; a trackpad\'s two-finger scroll pans', () => {
  const w = (deltaY, deltaX = 0, deltaMode = 0) => isMouseWheel({ deltaMode, deltaX, deltaY })
  assert.equal(w(3, 0, 1), true, 'lines (Firefox)')
  assert.equal(w(1, 0, 2), true, 'pages')
  assert.equal(w(100), true, 'Chrome and Edge: 100 px a step')
  assert.equal(w(-120), true)
  assert.equal(w(53), true, 'Chrome on Linux')
  assert.equal(w(4), false, 'a trackpad: small')
  assert.equal(w(12.5), false, 'fractional')
  assert.equal(w(60.5), false, 'fractional, even when large')
  assert.equal(w(100, 3), false, 'sideways too')
  assert.equal(w(0, 30), false, 'sideways only')
})

test('Flag Map never moves the camera on its own: only the first view is fitted, and a tap moves it only to glide the globe in', () => {
  const src = read('src/flagmap/engine.ts')
  // The first view is fitted: the world's, and a deep link's (openPath: a place asked for, local flags on the test site).
  assert.equal(src.match(/this\.fitCam\(/g)?.length, 2, 'fitCam is called twice: by start() and by openPath()')
  assert.ok(src.indexOf('this.fitCam(') > src.indexOf('async start()') && src.indexOf('this.fitCam(') < src.indexOf('setMode(m: Mode)'), 'in start()')
  const second = src.indexOf('this.fitCam(', src.indexOf('this.fitCam(') + 1)
  assert.ok(second > src.indexOf('async openPath(') && second < src.indexOf('depth() {'), 'in openPath()')
  assert.equal(read('src/components/FlagMapScreen.tsx').match(/\.openPath\(/g)?.length, 1, 'openPath is called once, as the map opens')
  // The one camera move a tap makes: going down on the globe, it glides in to show the new level…
  assert.equal(src.match(/this\.flyInto\(/g)?.length, 1, 'flyInto is called once…')
  assert.match(src, /if \(this\.isGlobe\(\)\) this\.flyInto\(this\.top\(\)\)/, '…by down(), only on the globe')
  // …and going back up by the breadcrumb or Back, it glides back out (zooming out past a level keeps the camera).
  assert.equal(src.match(/this\.flyOut\(/g)?.length, 1, 'flyOut is called once…')
  assert.match(src, /if \(this\.isGlobe\(\)\) this\.flyOut\(this\.top\(\)\)/, '…by goTo(), only on the globe')
  assert.doesNotMatch(src, /placeUnder|entryCam/, 'the flat map no longer opens under the finger: the globe stays')
  const body = fn => {
    const at = src.indexOf(fn)
    assert.ok(at > 0, fn)
    return src.slice(at, src.indexOf('\n  }\n', at))
  }
  const moves = /this\.cam\s*=|this\.cam\.[xys]\s*[-+*/]?=|this\.view\s*=|this\.view\.(lon|lat|r)\s*[-+*/]?=|v\.(lon|lat|r)\s*=|glide\(|zoomAt\(|zoomAround\(|turnGlobe\(|flyGlobe\(|globeZoom\(/
  for (const fn of ['private show()', 'private async side(', 'private up(depth: number)', 'private tap(', 'private activate(', 'private targetAt(', 'private prefetchAt(', 'private stopMoving()']) {
    assert.doesNotMatch(body(fn), moves, `${fn} leaves the camera alone`)
  }
  // down() and goTo() move nothing themselves: only through flyInto / flyOut.
  for (const fn of ['private async down(', 'goTo(depth: number)']) assert.doesNotMatch(body(fn), moves, fn)
  // flyInto only ever zooms in, flyOut only ever out.
  assert.match(body('private flyInto('), /if \(!f \|\| r1 <= this\.view\.r \* 1\.05\) return/)
  assert.match(body('private flyOut('), /if \(r1 >= this\.view\.r \* 0\.95\) return/)
  // Panning is held to the whole map (the first level's box), not the current level.
  assert.doesNotMatch(src, /panLimits|rubber\(|outOfBounds/)
})

dataTest('flag lookup: Massachusetts flags land on the right areas', () => {
  const county = id => areasOf(geo('c/25.json')).find(a => a.p.id === id).p
  const town = (c, id) => areasOf(geo(`t/${c}.json`)).find(a => a.p.id === id).p
  assert.equal(county('25017').n, 'Middlesex County')
  assert.equal(town('25017', '2501711000').n, 'Cambridge')
  assert.equal(town('25025', '2502507000').n, 'Boston')
  for (const id of ['25001', '2501711000', '2502507000']) {
    if (!MANIFEST[id]) continue // the fetch may skip a file Commons wouldn't serve
    const p = id.length === 5 ? county(id) : town(id.slice(0, 5), id)
    assert.equal(p.f, MANIFEST[id].file, `${p.n}'s flag`)
    assert.deepEqual(['https://commons.wikimedia.org/wiki/' + p.fc[0], p.fc[1]], [MANIFEST[id].commons, MANIFEST[id].licence], `${p.n}'s credit`)
  }
  assert.ok(MANIFEST['2502507000'] || MANIFEST['2501711000'], 'Boston or Cambridge has its flag')
})

dataTest('the map loads small: the first level alone, each deeper one on demand', () => {
  const kb = rel => fs.statSync(path.join(GEO, rel)).size / 1024
  assert.ok(kb('countries.json') < 480, `countries.json ${kb('countries.json')} KB`)
  for (const f of fs.readdirSync(path.join(GEO, 'a1'))) assert.ok(kb(`a1/${f}`) < (['us.json', 'ca.json', 'ru.json', 'jp.json'].includes(f) ? 350 : 250), `a1/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'jp/m'))) assert.ok(kb(`jp/m/${f}`) < 310, `jp/m/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'es/m'))) assert.ok(kb(`es/m/${f}`) < 310, `es/m/${f}`)
  for (const dir of ['a2', 'nl/m', 'ch/m']) for (const f of fs.readdirSync(path.join(GEO, dir))) assert.ok(kb(`${dir}/${f}`) < 250, `${dir}/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'br/m'))) assert.ok(kb(`br/m/${f}`) < 410, `br/m/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'c'))) assert.ok(kb(`c/${f}`) < 250, `c/${f}`)
  // (A county's towns and cities: a few with intricate city limits, Birmingham's or Houston's, come out a little bigger.)
  const towns = fs.readdirSync(path.join(GEO, 't'))
  for (const f of towns) assert.ok(kb(`t/${f}`) < 85, `t/${f}`)
  assert.ok(towns.filter(f => kb(`t/${f}`) >= 60).length <= towns.length / 200, 'nearly every county\'s towns under 60 KB')
  for (const f of fs.readdirSync(path.join(GEO, 'ca/d'))) assert.ok(kb(`ca/d/${f}`) < 250, `ca/d/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'ca/s'))) assert.ok(kb(`ca/s/${f}`) < 105, `ca/s/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'de/k'))) assert.ok(kb(`de/k/${f}`) < 250, `de/k/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'de/g'))) assert.ok(kb(`de/g/${f}`) < 210, `de/g/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'mx/m'))) assert.ok(kb(`mx/m/${f}`) < 410, `mx/m/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'fr/c'))) assert.ok(kb(`fr/c/${f}`) < 300, `fr/c/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'pl/p'))) assert.ok(kb(`pl/p/${f}`) < 250, `pl/p/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'pl/g'))) assert.ok(kb(`pl/g/${f}`) < 210, `pl/g/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'co/m'))) assert.ok(kb(`co/m/${f}`) < 250, `co/m/${f}`)
  for (const f of fs.readdirSync(path.join(GEO, 'ar/d'))) assert.ok(kb(`ar/d/${f}`) < 250, `ar/d/${f}`)
  for (const d of ['be/a', 'be/m']) for (const f of fs.readdirSync(path.join(GEO, d))) assert.ok(kb(`${d}/${f}`) < 250, `${d}/${f}`)
  // The screen is its own chunk: nothing else imports it or the engine.
  assert.match(read('src/App.tsx'), /const FlagMapScreen = lazy\(\(\) => import\("\.\/components\/FlagMapScreen"\)\)/)
  for (const dir of ['src/components', 'src/ui', 'src/utils', 'src/data']) {
    for (const f of fs.readdirSync(path.join(ROOT, dir))) {
      if (f === 'FlagMapScreen.tsx' || !/\.tsx?$/.test(f)) continue
      assert.doesNotMatch(read(`${dir}/${f}`), /from ["'][./]*(components\/)?FlagMapScreen["']|flagmap\/engine/, `${dir}/${f}`)
    }
  }
})

test('Flag Map is a tool on Play, next to Flag Studio', async () => {
  const { REGISTRY, TOOLS, GAMES } = await import(path.join(ROOT, 'src/ui/registry.ts'))
  const ids = REGISTRY.map(e => e.id)
  assert.equal(ids[ids.indexOf('flagmap') + 1], 'flagstudio')
  const e = REGISTRY.find(x => x.id === 'flagmap')
  assert.equal(e.title, 'Flag Map')
  assert.equal(e.tab, 'play')
  assert.ok(TOOLS.includes(e) && !GAMES.includes(e), 'not a game: no score')
  assert.match(read('src/App.tsx'), /screen === "flagmap"/)
  assert.match(read('src/components/icons.tsx'), /flagmap: \w+/)
  assert.match(read('src/components/GamePoster.tsx'), /case "flagmap":/)
  // The tile shows the world so far, each country in its own flag, all of them files the site serves.
  const { FLAG_MAP_PARTS } = await import(path.join(ROOT, 'src/data/flagMapPoster.ts'))
  const flags = new Set(FLAG_MAP_PARTS.map(p => p.flag))
  for (const id of ['us', 'ca', 'mx', 'br', 'ar', 'gb', 'fr', 'de', 'it', 'es', 'ru', 'ng', 'za', 'eg', 'cd', 'cn', 'in', 'jp', 'id', 'sa', 'kz']) assert.ok(flags.has('/' + MANIFEST[id].file), id)
  for (const f of flags) assert.ok(fs.existsSync(path.join(ROOT, 'public', f)), f)
  assert.ok(read('src/data/flagMapPoster.ts').length < 21000, 'the tile art stays small (four continents: about 7 KB as sent)')
})

test('a deep link opens Flag Map on a place: a path of plain area ids, taken once; read only where local flags are on', async () => {
  const { parseAt, setFlagMapAt, takeFlagMapAt } = await import(path.join(ROOT, 'src/flagmap/deepLink.ts'))
  assert.deepEqual(parseAt('us/33/33001/3300128740'), ['us', '33', '33001', '3300128740'])
  assert.deepEqual(parseAt('MX-JAL'), ['MX-JAL'])
  for (const bad of [null, '', 'us//33', 'us/<b>', 'a/b/c/d/e/f/g/h/i', 'x'.repeat(130)]) assert.equal(parseAt(bad), null, String(bad))
  setFlagMapAt('us/33')
  assert.deepEqual(takeFlagMapAt(), ['us', '33'])
  assert.equal(takeFlagMapAt(), null, 'once')
  const { LOCAL_FLAGS_TEST } = await import(path.join(ROOT, 'src/features.ts'))
  assert.equal(LOCAL_FLAGS_TEST(), true, 'on everywhere, globalio.app included')
  assert.match(read('src/App.tsx'), /const FLAGMAP_AT = LOCAL_FLAGS_TEST\(\) \?/, 'App reads ?at= only where local flags are on')
  assert.match(read('src/components/CodexScreen.tsx'), /const LOCAL = LOCAL_FLAGS_TEST\(\)/, 'the Codex reads the switch once')
})

dataTest('the Codex\'s Counties & Towns: Flag Map\'s own tree, in the Codex\'s rows, between Extinct & Former States and City Flags, test site only', async () => {
  // The index and the search names are rebuilt from the geo data: stale, they fail.
  const { buildCodexIndex, deeperCounts, files, OUT } = await import(path.join(ROOT, 'scripts/flagmap/codex.mjs'))
  const built = buildCodexIndex()
  // (A US county's unincorporated rest is no place: not a row, not counted.)
  assert.ok(built.search.levels.every(l => l[3].every(r => !/^\d{5}r$/.test(r[0]))), 'no unincorporated rest in the Codex')
  for (const [name, text] of Object.entries(files(built)))
    assert.ok(fs.readFileSync(path.join(OUT, name), 'utf8') === text, `public/flagmap/codex/${name} is stale: run node scripts/flagmap/codex.mjs`)
  const { LOCAL_COUNTS } = await import(path.join(ROOT, 'src/data/codexCounts.ts'))
  assert.deepEqual(LOCAL_COUNTS, deeperCounts(built), 'update LOCAL_COUNTS in src/data/codexCounts.ts')
  // Every country where Flag Map goes below the first level, once (the United States is three areas on the map).
  const ids = built.index.countries.map(c => c.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ['us', 'ca', 'br', 'jp', 'ch', 'nl', 'de', 'mx', 'gb', 'fr', 'it', 'es', 'pl', 'ma', 'mh', 'pt']) assert.ok(ids.includes(id), id)
  // A country with no flag anywhere below it isn't listed (Côte d'Ivoire: 45 places, none with a flag), nor searched.
  for (const c of built.index.countries) assert.ok(built.index.counts[c.k][1] > 0, `${c.id}: no flag below it`)
  assert.ok(!ids.includes('ci'), "Côte d'Ivoire: no flags below the country")
  assert.ok(!built.search.levels.some(l => l[2] === 'ci'))
  assert.ok(ids.includes('at'), 'Austria, below its states')
  assert.ok(ids.includes('co'), 'Colombia, below its departments')
  assert.ok(ids.includes('ar'), 'Argentina, below its provinces')
  assert.ok(ids.includes('be'), 'Belgium, below its provinces')
  assert.ok(ids.includes('cz'), 'Czechia, below its kraje')
  assert.ok(['se', 'no', 'dk', 'fi', 'ee', 'lv'].every(id => ids.includes(id)), 'the Nordic and Baltic countries, below their counties, regions and (Latvia) old municipalities')
  // (And 17 of the 36 African countries given geoBoundaries' ADM2 (country.mjs --batch): those with a flag anywhere below them.)
  for (const id of ['ng', 'ke', 'za', 'gh', 'st']) assert.ok(ids.includes(id), id)
  assert.ok(!ids.includes('bf'), 'Burkina Faso: no flags below the country')
  // (And six South American countries built from configs: Chile, Peru, Ecuador, Venezuela, Bolivia, Paraguay.)
  for (const id of ['cl', 'pe', 'ec', 've', 'bo', 'py']) assert.ok(ids.includes(id), id)
  // (And Central America, the Caribbean, Suriname and Oceania (countries/<cc>.json): those with a flag anywhere below them, not Haiti, Fiji or Tonga.)
  assert.ok(['gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'cu', 'do', 'sr', 'au', 'nz', 'pg', 'vu', 'pw', 'fm'].every(id => ids.includes(id)), 'Central America, the Caribbean, Suriname and Oceania, below their first levels')
  // (And 16 more in Asia (configs and --batch): Georgia, Indonesia, Malaysia, the Philippines' towns, Korea, Kazakhstan…; not Vietnam, with none.)
  for (const id of ['ge', 'id', 'my', 'kr', 'kg']) assert.ok(ids.includes(id), id)
  assert.ok(!ids.includes('vn'), 'Vietnam: no flags below the country')
  // (And eastern Europe's from configs: Russia, Ukraine, Belarus, Bosnia and Herzegovina, Greece; not Cyprus or Ireland, with none.)
  for (const id of ['ru', 'ua', 'by', 'ba', 'gr']) assert.ok(ids.includes(id), id)
  assert.ok(!ids.includes('cy') && !ids.includes('ie'), 'Cyprus and Ireland: no flags below their first levels')
  // (And the countries the map drew as one area, given a first level of towns by a config ("parents": "countries"),
  // listed with `t`, their first level counted and searched: Puerto Rico's municipios, Luxembourg's communes;
  // not Guam or the French overseas departments, with no flag among theirs yet.)
  for (const id of ['pr', 'lu']) assert.equal(built.index.countries.find(c => c.id === id)?.t, 1, id)
  for (const id of ['gu', 'gp', 'mq', 'gf', 're', 'yt']) assert.ok(!ids.includes(id), `${id}: no flag in its first level`)
  assert.equal(built.index.countries.filter(c => c.t).length, 2)
  // (99 with what the region sites hold today: south-eastern Europe's, published from its branch, too.)
  assert.equal(built.index.countries.length, 99, 'with Lithuania (a live config, countries/lt.json), Czechia, 17 African countries, the Nordic and Baltic countries, 15 in the Americas and Oceania, 6 in South America, 16 more in Asia, Russia, Ukraine, Belarus, Bosnia and Greece, Puerto Rico and Luxembourg, and those the regions published since')
  // The tree is the map's: each level's parent is an area whose `k` is that level.
  const levels = built.search.levels
  for (const [key, parent, parentId] of levels) {
    if (parent < 0) { assert.equal(built.index.countries.find(c => c.id === parentId)?.k, key); continue }
    const up = areasOf(geo(levels[parent][0] + '.json')).find(a => a.p.id === parentId)
    assert.equal(up?.p.k, key, key)
  }
  assert.ok(levels.some(l => l[0] === 't/25017'), "Middlesex County's towns")
  assert.equal(levels.find(l => l[0] === 'jp/m/01')[3].length, 179, "Hokkaido's municipalities")
  // In the Codex: the section between Extinct & Former States and City Flags, only where local flags are on; the levels fetched, not bundled.
  const codex = read('src/components/CodexScreen.tsx')
  const at = s => codex.indexOf(s)
  assert.ok(at('<ExtinctStatesCodexSection />}') < at('<TownsCodexSection') && at('<TownsCodexSection') < at('<CityFlagsCodexSection />}'))
  assert.match(codex, /\{!isSearching && LOCAL && <TownsCodexSection/)
  assert.match(codex, /lazy\(\(\) => import\('\.\/CodexTowns'\)\)/)
  assert.match(codex, /useData\(TOWN_SEARCH, LOCAL && /)
  const towns = read('src/components/CodexTowns.tsx')
  assert.doesNotMatch(towns, /gridTemplateColumns|display: 'grid'/, 'the Codex\'s rows, never a grid')
  // By continent, as the Codex's other sections: its continents, order, headers and "Open all"; every bullet the Codex's own (the whole flag, never cropped).
  assert.match(codex, /t\('\{n\} flags of counties, municipalities and towns · by continent'/)
  assert.match(towns, /import \{ REGION_ORDER, REGION_ICONS, RegionHeader, OpenAllPill, FlagThumb, NoFlagThumb \} from '\.\/CodexParts'/)
  assert.match(towns, /REGION_ORDER\.map\(region => \(\{ region, rows: byFlagThenName\(/)
  assert.match(towns, /<RegionHeader label=\{region\}/)
  assert.doesNotMatch(towns, /objectFit: 'cover'|<img src=\{c\.flag\}|function Bullet/, 'the Codex\'s FlagThumb, at every level')
  assert.match(read('src/components/CodexParts.tsx'), /width: 46, height: 30, objectFit: 'contain'/)
  assert.doesNotMatch(towns, /From Flag Map: every place/, 'no footnote: the other sections have none')
  const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
  const REGION_ORDER = JSON.parse(read('src/components/CodexParts.tsx').match(/export const REGION_ORDER = (\[[^\]]+\])/)[1].replace(/'/g, '"'))
  // (A territory data/flags.ts hasn't, Puerto Rico, under the continent its config gives, in its flag on the map.)
  for (const c of built.index.countries) assert.ok(REGION_ORDER.includes(FLAGS.find(f => f.code.toLowerCase() === c.id)?.region ?? c.r), `${c.id}: no continent`)
  assert.deepEqual(built.index.countries.filter(c => c.r).map(c => [c.id, c.r, c.f]), [['pr', 'Americas', 'flags/wm/flag-of-puerto-rico.svg']])
  assert.match(towns, /flag: f\?\.flagUrl \?\? \(c\.f \? flagUrl\(c\.f, 'countries'\) : null\), region: f\?\.region \?\? c\.r/)
  for (const f of ['src/flagmap/codexIndex.ts', 'src/components/CodexTowns.tsx', 'src/components/CodexScreen.tsx'])
    assert.doesNotMatch(read(f), /import[^\n]*\.json['"]|import\(['"][^'"]*\.json/, `${f}: the levels and the index are fetched, not bundled`)
  // Flags first, A–Z; then the places without one, A–Z.
  const { byFlagThenName } = await import(path.join(ROOT, 'src/flagmap/codexIndex.ts'))
  const sorted = byFlagThenName([{ name: 'Zug', flag: null }, { name: 'Bern', flag: 'b' }, { name: 'Aarau', flag: null }, { name: 'Zürich', flag: 'z' }, { name: 'Ägerten', flag: 'a' }], p => p)
  assert.deepEqual(sorted.map(p => p.name), ['Ägerten', 'Bern', 'Zürich', 'Aarau', 'Zug'])
})

dataTest('the Mega Codex has every Counties & Towns flag, test site only, read from the section\'s own file when the wall opens', async () => {
  const { buildCodexIndex, deeperCounts } = await import(path.join(ROOT, 'scripts/flagmap/codex.mjs'))
  const built = buildCodexIndex()
  const { townTree, withTownFlags } = await import(path.join(ROOT, 'src/flagmap/codexIndex.ts'))
  const { ALL_FLAGS_AZ } = await import(path.join(ROOT, 'src/data/megaCodex.ts'))
  const tree = townTree(built.search.levels, built.index)
  const wall = withTownFlags(ALL_FLAGS_AZ, tree, '/Global/')
  assert.deepEqual(wall.slice(0, ALL_FLAGS_AZ.length), ALL_FLAGS_AZ, 'the flags it had, as they were')
  const added = wall.slice(ALL_FLAGS_AZ.length)
  // Every flag below the countries' first levels is on the wall: added, or there already by its file.
  // (Flag Map's own flags from their region's site: src/flagmap/dataUrl.ts.)
  const SITE = /^(\/(Global\/)?|https:\/\/joudrie\.github\.io\/globalio-map-(americas|europe|asia|africa-oceania)\/)/
  const onWall = new Set(wall.map(f => f.url.replace(SITE, '')))
  const flags = tree.deep.flatMap(li => tree.places[li].filter(p => p.flag).map(p => p.flag))
  assert.equal(new Set(flags).size <= deeperCounts(built).flags, true)
  for (const f of flags) assert.ok(onWall.has(f), f)
  assert.ok(added.length > 8000, `${added.length} added`)
  assert.equal(new Set(wall.map(f => f.title.toLowerCase())).size, wall.length, 'one title per flag')
  assert.ok(added.every(f => SITE.test(f.url) && f.fact.startsWith('A local flag from ')))
  assert.ok(added.some(f => f.url.startsWith('https://joudrie.github.io/globalio-map-americas/flagmap/f/')), "the region sites' flags")
  const lex = added.find(f => f.title === 'Lexington (Middlesex County)' || f.title === 'Lexington')
  assert.ok(lex, 'Lexington, Massachusetts')
  // On the test site the app's own files sit under its base (scripts/test-site.mjs): still recognised.
  const based = ALL_FLAGS_AZ.map(f => ({ ...f, url: f.url.replace(/^\/(?=flags\/|cf\/)/, '/Global/') }))
  assert.equal(withTownFlags(based, tree, '/Global/').length, wall.length)
  // Only where local flags are on: globalio.app's wall and search are unchanged; the names file is fetched, not bundled.
  const codex = read('src/components/CodexScreen.tsx')
  assert.match(codex, /const MEGA_WALL = LOCAL\n\s*\? lazyData\(/)
  assert.match(codex, /: ALL_FLAGS\n/)
  assert.match(codex, /const all = useData\(MEGA_WALL, open\)/)
  assert.match(codex, /const allFlags = useData\(ALL_FLAGS, !!q\)/, 'search keeps to the app\'s flags')
  assert.match(read('src/components/MegaCodexScreen.tsx'), /if \(!LOCAL_FLAGS_TEST\(\)\) return/)
})

test("the map's data: the first level on the app's own site, every deeper level and its flags on its region's GitHub Pages site", async () => {
  const { countryOfLevel, regionOfLevel, regionOfCountry, levelUrl, flagUrl, MAP_DATA_LOCAL, MAP_REGIONS } = await import(path.join(ROOT, 'src/flagmap/dataUrl.ts'))
  assert.equal(MAP_DATA_LOCAL, false, 'outside Vite: the region sites, as in production')
  for (const [key, country, region] of [
    ['countries', null, null], ['a1/us', 'us', 'americas'], ['c/25', 'us', 'americas'], ['t/25017', 'us', 'americas'], ['ca/d/35', 'ca', 'americas'],
    ['ca/s/3520', 'ca', 'americas'], ['br/m/35', 'br', 'americas'], ['a1/de', 'de', 'europe'], ['nl/m/NH', 'nl', 'europe'], ['ch/m/ZH', 'ch', 'europe'],
    ['a2/IT-25', 'it', 'europe'], ['a2/GB-ENG', 'gb', 'europe'], ['jp/m/13', 'jp', 'asia'], ['a2/PH18', 'ph', 'asia'], ['a2/IQ-KR', 'iq', 'asia'],
    ['a1/tr', 'tr', 'asia'], ['a2/MA-01', 'ma', 'africa-oceania'], ['a1/au', 'au', 'africa-oceania'], ['a2/MH-L', 'mh', 'africa-oceania'],
    ['de/k/09', 'de', 'europe'], ['de/g/09162', 'de', 'europe'], ['gb/d/E', 'gb', 'europe'], ['gb/c/S', 'gb', 'europe'], ['es/m/28', 'es', 'europe'],
    ['fr/c/75', 'fr', 'europe'], ['mx/m/14', 'mx', 'americas'], ['co/m/05', 'co', 'americas'], ['ar/d/06', 'ar', 'americas'],
    ['a1/be', 'be', 'europe'], ['be/a/VAN', 'be', 'europe'], ['be/m/11000', 'be', 'europe'],
  ]) {
    assert.equal(countryOfLevel(key), country, key)
    assert.equal(regionOfLevel(key), region, key)
  }
  assert.equal(levelUrl('countries', '/Global/'), '/Global/flagmap/geo/countries.json', 'the opening globe from the site itself')
  assert.equal(levelUrl('a1/us', '/'), 'https://joudrie.github.io/globalio-map-americas/flagmap/geo/a1/us.json')
  assert.equal(levelUrl('jp/m/13', '/Global/'), 'https://joudrie.github.io/globalio-map-asia/flagmap/geo/jp/m/13.json', 'the test site too')
  assert.equal(flagUrl('flagmap/f/0017e9838ec46bcc.webp', 'countries', '/'), '/flagmap/f/0017e9838ec46bcc.webp')
  assert.equal(flagUrl('flagmap/f/0017e9838ec46bcc.webp', 'a1/fr', '/'), 'https://joudrie.github.io/globalio-map-europe/flagmap/f/0017e9838ec46bcc.webp')
  assert.equal(flagUrl('cf/85882d260fbabfc3.svg', 'a1/us', '/Global/'), '/Global/cf/85882d260fbabfc3.svg', "the app's own flags from the app")
  // Every country and territory on the first level has a region, the Codex's continent's (Middle East: Asia; Africa and Oceania together).
  const first = JSON.parse(read('public/flagmap/geo/countries.json')).objects.areas.geometries.map(g => g.properties)
  for (const p of first) {
    assert.ok(regionOfCountry(p.id), `${p.id}: no region in src/flagmap/dataUrl.ts`)
    if (p.k) assert.equal(regionOfLevel(p.k), regionOfCountry(p.id), p.k)
  }
  const { FLAGS } = await import(path.join(ROOT, 'src/data/flags.ts'))
  const CONTINENT = { Americas: 'americas', Europe: 'europe', Asia: 'asia', 'Middle East': 'asia', Africa: 'africa-oceania', Oceania: 'africa-oceania' }
  for (const f of FLAGS) if (CONTINENT[f.region] && regionOfCountry(f.code)) assert.equal(regionOfCountry(f.code), CONTINENT[f.region], f.code)
  assert.deepEqual(MAP_REGIONS, ['americas', 'europe', 'asia', 'africa-oceania'])
})

test("publishing the regions: each level to its country's region with the flags it shows, a shared flag to each; nothing unplaced", async () => {
  const { planRegions, WARN_MB, FAIL_MB } = await import('./flagmap/publish-regions.mjs')
  assert.deepEqual([WARN_MB, FAIL_MB], [800, 950])
  const lvl = (...areas) => ({ objects: { areas: { geometries: areas.map(properties => ({ properties })) } } })
  const data = {
    countries: lvl({ id: 'us', k: 'a1/us', f: 'cf/us.svg' }, { id: 'fr', k: 'a1/fr', f: 'flagmap/f/a.svg' }, { id: 'jp', k: 'a1/jp' }),
    'a1/us': lvl({ id: '25', k: 'c/25', f: 'cf/ma.svg' }),
    'c/25': lvl({ id: '25017', f: 'flagmap/f/b.webp' }, { id: '25021', f: 'flagmap/f/shared.webp' }),
    'a1/fr': lvl({ id: 'FR-IDF', f: 'flagmap/f/shared.webp' }),
    'a1/jp': lvl({ id: 'JP-13', k: 'jp/m/13' }),
    'jp/m/13': { objects: { areas: { geometries: [{ properties: { id: 'jp13101', f: 'flagmap/f/c.webp' } }] }, patches: { geometries: [{ properties: { id: 'jp13102', f: 'flagmap/f/d.webp', p: 'jp13101' } }] } } },
  }
  const { share, problems } = planRegions(Object.keys(data), k => data[k])
  assert.deepEqual(problems, [])
  const list = s => [...share[s]].sort()
  assert.deepEqual(list('main'), ['flagmap/f/a.svg', 'flagmap/geo/countries.json'], "the first level and its own flags; the app's (cf/) aren't Flag Map's to move")
  assert.deepEqual(list('americas'), ['flagmap/f/b.webp', 'flagmap/f/shared.webp', 'flagmap/geo/a1/us.json', 'flagmap/geo/c/25.json'])
  assert.deepEqual(list('europe'), ['flagmap/f/shared.webp', 'flagmap/geo/a1/fr.json'])
  assert.deepEqual(list('asia'), ['flagmap/f/c.webp', 'flagmap/f/d.webp', 'flagmap/geo/a1/jp.json', 'flagmap/geo/jp/m/13.json'], 'patches too')
  assert.deepEqual(list('africa-oceania'), [])
  const bad = planRegions(['countries', 'zz/m/1'], k => (k === 'countries' ? lvl({ id: 'xx', k: 'a1/xx' }) : lvl()))
  assert.deepEqual(bad.problems, ["countries: xx's level a1/xx isn't there", 'zz/m/1: no region for this level (src/flagmap/dataUrl.ts)'])
})

test("only the first level ships with the app: git tracks no other Flag Map file, and the build leaves the rest out of dist/", async () => {
  const { mainFiles, flagmapDataPlugin } = await import('./flagmap/regions.mjs')
  const main = mainFiles(read('public/flagmap/geo/countries.json'))
  for (const f of main) assert.ok(fs.existsSync(path.join(ROOT, 'public', f)), `public/${f}`)
  const { execFileSync } = await import('node:child_process')
  let tracked = null
  try { tracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--', 'public/flagmap/geo', 'public/flagmap/f'], { encoding: 'utf8' }).split('\n').filter(Boolean) } catch { /* no git here */ }
  if (tracked) assert.deepEqual(tracked.sort(), [...main].map(f => `public/${f}`).sort(), 'run publish-regions.mjs: it keeps git tracking just these')
  // The build fails on Flag Map data committed here (a branch that wrote it the old way): check-dist-size.mjs.
  const { strayMapFiles } = await import('./check-dist-size.mjs')
  assert.deepEqual(strayMapFiles(ROOT), [])
  {
    const repo = fs.mkdtempSync(path.join((await import('node:os')).tmpdir(), 'flagmap-git-'))
    const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true }); fs.writeFileSync(path.join(repo, rel), text) }
    put('public/flagmap/geo/countries.json', JSON.stringify({ objects: { areas: { geometries: [{ properties: { id: 'fr', f: 'flagmap/f/a.svg', k: 'a1/fr' } }] } } }))
    put('public/flagmap/f/a.svg', '<svg/>')
    put('public/flagmap/geo/a1/fr.json', '{}')
    put('public/flagmap/f/b.webp', '')
    let gitOk = true
    try { execFileSync('git', ['-C', repo, 'init', '-q']); execFileSync('git', ['-C', repo, 'add', '-A']) } catch { gitOk = false }
    if (gitOk) assert.deepEqual(strayMapFiles(repo).sort(), ['public/flagmap/f/b.webp', 'public/flagmap/geo/a1/fr.json'])
    fs.rmSync(repo, { recursive: true, force: true })
  }
  assert.match(read('scripts/check-dist-size.mjs'), /if \(v === 'fail' \|\| stray\.length\) process\.exit\(1\)/)
  // The build's copy of public/ loses everything else.
  const tmp = fs.mkdtempSync(path.join((await import('node:os')).tmpdir(), 'flagmap-dist-'))
  const put = (rel, text = '') => { fs.mkdirSync(path.dirname(path.join(tmp, 'dist', rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, 'dist', rel), text) }
  put('flagmap/geo/countries.json', JSON.stringify({ objects: { areas: { geometries: [{ properties: { id: 'fr', f: 'flagmap/f/a.svg', k: 'a1/fr' } }, { properties: { id: 'us', f: 'cf/us.svg' } }] } } }))
  for (const rel of ['flagmap/geo/a1/fr.json', 'flagmap/geo/c/25.json', 'flagmap/f/a.svg', 'flagmap/f/b.webp', 'flagmap/codex/index.json', 'flagmap/globe-strip.webp', 'cf/us.svg']) put(rel)
  const plugin = flagmapDataPlugin()
  plugin.configResolved({ base: '/', root: tmp, build: { outDir: 'dist' } })
  const log = console.log
  console.log = () => {}
  try { plugin.closeBundle() } finally { console.log = log }
  const { filesUnder } = await import('./flagmap/regions.mjs')
  assert.deepEqual(filesUnder(path.join(tmp, 'dist')), ['cf/us.svg', 'flagmap/codex/index.json', 'flagmap/f/a.svg', 'flagmap/geo/countries.json', 'flagmap/globe-strip.webp'])
  fs.rmSync(tmp, { recursive: true, force: true })
  assert.match(read('vite.config.ts'), /flagmapDataPlugin\(\)/)
})

test("everything reads the map's files through one resolver; flags from the region sites are asked for with CORS, for WebGL", () => {
  const engine = read('src/flagmap/engine.ts')
  assert.match(engine, /levelUrl\(key, this\.base\)/)
  assert.match(engine, /flagUrl\(a\.flag\.url, key, this\.base\)/)
  assert.match(engine, /img\.crossOrigin = "anonymous"/)
  assert.doesNotMatch(engine, /flagmap\/geo\/\$\{/, 'no level address of its own')
  const codex = read('src/flagmap/codexIndex.ts')
  assert.match(codex, /getJson<Topo>\(levelUrl\(key\)\)/)
  assert.match(codex, /src: p\.f \? flagUrl\(p\.f, key\) : null/)
  assert.match(codex, /url: flagUrl\(p\.flag, tree\.rows\[li\]\[0\], base\)/, "the Mega Codex's town flags")
  assert.doesNotMatch(read('src/components/CodexTowns.tsx'), /BASE_URL \+ file|url\(p\.flag\)/)
  // Players' browsers fetch from the region sites: the privacy policy says so.
  assert.match(read('public/privacy.html'), /joudrie\.github\.io/)
})

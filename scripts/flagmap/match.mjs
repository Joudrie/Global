// Flag Map: pure helpers shared by the build scripts (flags.mjs, geo.mjs) and
// the tests (scripts/flagmap.test.mjs). No network, no files.
import { geoEqualEarthRaw } from 'd3-geo'
import { fitOf, flagRects } from '../../src/flagmap/fit.ts'
import { bandOf } from '../../src/flagmap/bands.ts'

// ── The map's projection ─────────────────────────────────────────────────────

/** Map units per radian of Equal Earth: about 6.4 km a unit. */
export const MAP_SCALE = 1000
const RAD = Math.PI / 180
/** Longitude and latitude (degrees) → map units: Equal Earth (an equal-area
 *  world projection), central meridian 0°, so the world is cut at the
 *  antimeridian in the Pacific; x grows east, y south (as on screen), and
 *  (0, 0) is where the equator meets the Greenwich meridian. One projection for
 *  every level of every country, so adding a country never moves another.
 *  A longitude beyond ±180° (Alaska's western Aleutians, given as −187°) carries
 *  on past the cut, so an island chain that crosses it stays in one piece. */
export function equalEarth(lon, lat) {
  const [x, y] = geoEqualEarthRaw(lon * RAD, lat * RAD)
  return [MAP_SCALE * x, -MAP_SCALE * y]
}
//
// Matching: a Census area gets a Wikidata item's flag (P41) only through an
// identifier, never a name:
//   - a county (GEOID "25017", COUNTYNS "00606935") by its FIPS code (P882),
//     else by its GNIS id (P590);
//   - a county subdivision, our "town" (GEOID "2501711000", COUSUBNS
//     "00619396"), by its GNIS id (P590), else by its FIPS 55 code (P774,
//     state + place: "25-11000" or "2511000"), else (a city that is its own
//     subdivision) by its city's GNIS id;
//   - an incorporated place, a city, town, village or borough (GEOID
//     "4805000", PLACENS "02409761"), likewise, by GNIS id, else FIPS 55
//     code; a seal or logo listed as a US town's flag is never taken;
//   - in Canada, a census division (CDUID "3520") or census subdivision
//     (CSDUID "3520005") by its Statistics Canada Geographic code (P3012),
//     the same code Statistics Canada's boundary files carry. Province codes
//     ("35") share the property; each level's code has its own length.
//   - elsewhere, a first-level division (a Mexican state, an Argentine
//     province, an Italian province) by the Wikidata item Natural Earth gives
//     it (`wikidataid`); a region dissolved from Natural Earth's divisions (an
//     Italian region, a Spanish autonomous community) by its ISO 3166-2 code
//     (P300: "IT-25");
//   - a Brazilian municipality (IBGE code "3550308") by its IBGE municipality
//     code (P1585), a Dutch one (CBS code "0363") by its CBS municipality code
//     (P382), a Swiss one (BFS number 261) by its Swiss municipality code (P771)
//     and a Japanese one (local government code "13101") by its dantai code
//     (P429: the same code and a check digit, "131016");
//   - a German district (Kreisschlüssel "09184") by its German district key
//     (P440), a kreisfreie Stadt failing that by its city's; a German
//     municipality (Amtlicher Gemeindeschlüssel "09184119") by its German
//     municipality key (P439);
//   - a Mexican municipality (INEGI's CVEGEO "14039") by its INEGI
//     municipality ID (P3801), failing that by its seat's INEGI locality ID
//     (P1976: "140390001").

/** Digits only. */
export const digits = s => String(s ?? '').replace(/\D/g, '')

/** GNIS ids compare without their leading zeros ("00619396" = "619396"). */
export function gnisKey(s) {
  const d = digits(s)
  return d ? String(Number(d)) : ''
}

/** A FIPS 55 code as 7 digits, state first ("25-11000" → "2511000"), or ''
 *  when it doesn't carry its state (a bare 5-digit code is only unique inside a state). */
export function fips55Key(s) {
  const d = digits(s)
  return d.length === 7 ? d : ''
}

/** A Statistics Canada Geographic code as Wikidata writes it (P3012: "3520005",
 *  sometimes spaced, or as a 2021 DGUID "2021A00053520005") → the bare code
 *  (2 digits: province, 4: census division, 7: census subdivision), or ''. */
export function sgcKey(s) {
  const raw = String(s ?? '').trim()
  const dguid = raw.match(/^\d{4}[A-Z]\d{4}(\d+)$/)
  const d = dguid ? dguid[1] : digits(raw)
  return [2, 4, 7].includes(d.length) ? d : ''
}

/** "http://commons.wikimedia.org/wiki/Special:FilePath/Flag%20of%20X.svg" → "Flag of X.svg". */
export function commonsFile(url) {
  const m = String(url).match(/Special:FilePath\/([^?#]+)/)
  if (!m) return ''
  try { return decodeURIComponent(m[1]).replace(/_/g, ' ') } catch { return m[1].replace(/_/g, ' ') }
}

// Wikidata's P41 is sometimes a photo of a flag on a pole, or a flag the place
// flew once. These are never used.
const NOT_A_FLAG = /^(flags? (in|at|on|of the [a-z ]+ (town|city) hall)|photo)|\b(flying|photograph|pole)\b/i
export const EXCLUDED_FILES = new Set([
  'Flags in Swansea, Massachusetts (cropped).jpg', // a photo of flags outside a building
  'Bedford Minutemen Flag (1775).svg',             // the Revolutionary War standard, not the town's flag
  'US Sons OfLiberty 9Stripes Flag.svg',           // not a place's flag
  'Flag of Acadia.svg',                            // Madawaska's P41: the Acadian people's flag, not the town's
  'TownOfVegreville.png',                          // Vegreville's French article's "drapeau": the town's wordmark
])
export const usableFile = file => !!file && !EXCLUDED_FILES.has(file) && !NOT_A_FLAG.test(file)
/** Areas whose Wikidata item gives another place's flag (two areas sharing one
 *  file showed them up): the area's id → the file it must not take. */
export const WRONG_FLAG = {
  br1300680: 'Flag of Barcelos (Amazonas).svg',  // Boa Vista do Ramos: Barcelos's
  // Belgian municipalities whose item gives another municipality's flag, the arms on white, or a logo (checked by eye on the review sheet):
  be11013: 'Flag of Binche.svg',                        // Edegem: Binche's
  be25023: 'Soignies Belgium.svg',                      // Court-Saint-Étienne: Soignies's
  be53070: 'Flag of Saint-Gilles-lez-Bruxelles.svg',    // Saint-Ghislain: Saint-Gilles's (Brussels)
  be23103: 'Wezembeek-Oppem vlag.svg',                  // Wezembeek-Oppem: the arms on white
  be24109: 'Tremelo vlag.svg',                          // Tremelo: the arms on white
  be25123: 'Flag of Rebecq.svg',                        // Rebecq: the arms on white
  be51012: 'Flag of Brugelette.svg',                    // Brugelette: the arms on white
  be52011: 'Drapeau ville be Charleroi.svg',            // Charleroi: the arms and the Walloon cockerel on white
  be52012: 'Flag of Châtelet.svg',                      // Châtelet: the arms on white
  be52074: 'Flag of Aiseau-Presles, Belgium.svg',       // Aiseau-Presles: the name written across it
  be56022: 'Flag of Erquelinnes.svg',                   // Erquelinnes: a logo
  be56088: 'Flag of Sivry-Rance.svg',                   // Sivry-Rance: the arms on white
  be62015: 'Beyne-Heusay vlag.svg',                     // Beyne-Heusay: the arms on white
  be63061: 'Flagge Raeren.svg',                         // Raeren: the arms on white
  be82037: 'Flag of Gouvy.svg',                         // Gouvy: the arms and the name on white
  br2707909: 'Bdcoru por reberth.GIF',           // Santa Luzia do Norte: Coruripe's
  br2918100: 'Bandeira de Jarinu.jpg',           // Jeremoabo (Bahia): Jarinu's (São Paulo)
  'PA-EM': 'Flag of Chocó.svg',                  // Panama's Emberá comarca: Colombia's Chocó department
  'PER-591': 'Flag of Lima.svg',                 // Lima Region: the city of Lima's
  'KG-O': 'Flag of Osh.svg',                     // Osh Region: the city of Osh's
  mx29033: 'Flag of Tlaxcala.svg',               // Tlaxcala municipality: the state's
  // Austrian municipalities whose item gives Burgenland's flag, the state's, not their own (checked by eye):
  ...Object.fromEntries(['10504', '10705', '10706', '10713', '10724', '10725', '10726'].map(g => ['at' + g, 'Flag of Burgenland (state).svg'])),
  // Colombian municipalities whose item gives another municipality's flag, a logo, or no plain flag (checked by eye):
  co17524: 'Flag of La Merced Caldas.svg',       // Palestina (Caldas): La Merced's
  co17662: 'Flag of La Merced Caldas.svg',       // Samaná: La Merced's
  co17541: 'Flag of Manzanares Caldas.svg',      // Pensilvania: Manzanares's
  co54174: 'Bandera chitaga.png',                // Chitagá: a logo on white
  co15839: 'Flag of tutaza.png',                 // Tutazá: a drawing of a flag waving, not the flag
  co23815: 'Banderatuchin.jpg',                  // Tuchín: a scan inside a stamp's border
  co76823: 'Flag of Toro (Valle del Cauca).svg', // Toro: drawn inside a grey frame
  co25086: 'Flag of Beltrán (Cundinamarca).svg', // Beltrán: draws blank, all white
  // Argentine departments and partidos whose item gives arms or a logo on white, a photo, or another place's flag (checked by eye):
  ar06266: 'Bandera de Exaltación de la Cruz.gif',  // Exaltación de la Cruz: the arms and the name on white
  ar06655: 'Bandera Partido de Punta Indio.gif',    // Punta Indio: a logo and the name on white
  ar06638: 'Bandera del Partido del Pilar.svg',    // Pilar: the arms on white, inside a border
  ar06700: 'Bandera Partido de Saavedra.JPG',       // Saavedra: the arms and the name on white
  ar06728: 'Bandera de San Andrés de Giles.png',    // San Andrés de Giles: the arms on white
  ar06805: 'Flag of Tigre District.gif',            // Tigre: the municipality's logo
  ar06819: 'TornquistFlag.png',                     // Tornquist: a logo, the name on white
  ar06861: 'Flag of Vicente López.svg',             // Vicente López: the emblem on white
  ar46014: 'Bandera Departamento Capital La Rioja Arg ar-f-ca.png', // La Rioja's Capital: the seal on white
  ar70007: 'Bandera de Albardon.JPG',               // Albardón: a photo of a flag flying
  ar70035: 'Bandera de la Provincia de San Juan (1997-2018).svg', // Caucete (its town's item): San Juan Province's old flag
  // French communes whose item gives another commune's flag, a region's or a county's of old (checked by eye):
  fr06157: 'Flag of Annemasse.svg',              // Vence: Annemasse's
  fr13098: 'Flag of Annemasse.svg',              // Saint-Mitre-les-Remparts: Annemasse's
  fr39478: 'Flag of Annemasse.svg',              // Saint-Claude: Annemasse's
  fr05061: 'Flag of Beaugency.gif',              // Gap: Beaugency's
  fr30133: 'Flag of Beaugency.gif',              // Le Grau-du-Roi: Beaugency's
  fr69044: 'Flag of Grenoble.svg',               // Charbonnières-les-Bains: Grenoble's
  fr74191: 'Flag of Grenoble.svg',               // Morzine: Grenoble's
  fr74281: 'Flag of Le Puy-en-Velay.svg',        // Thonon-les-Bains: Le Puy-en-Velay's
  // Italian comuni whose item gives another place's flag (italy.mjs: its gonfalone, if any, instead):
  it112001: 'Flag of Catalonia.svg',             // Alghero: Catalonia's
  it014012: 'San-Jacopo-Bandiera Valle Spluga.svg', // Campodolcino: the Valle San Giacomo's
  it014058: 'San-Jacopo-Bandiera Valle Spluga.svg', // San Giacomo Filippo: the Valle San Giacomo's
  it004239: 'Vernante-Bandiera.svg',              // Vernante: the Occitan cross, Occitania's flag
  it062030: 'Foglianise (BN), 2009, Festa del Grano. (15655313358).jpg', // Foglianise: a photo of a feast
  it059015: 'Monte San Biagio-Bandiera.svg',      // Monte San Biagio: draws blank, a white field in a border
  it117005: 'Bandiera di Genuri.svg',             // Genuri: draws blank, a white field in a border
  // Italian comuni whose flag or gonfalone is the arms on a white cloth (checked by eye; italy_crop.py finds most):
  it012118: 'Samarate-Gonfalone.svg', // Samarate
  it012125: 'Taino-Bandiera.svg', // Taino
  it015200: 'Santo Stefano Ticino-Gonfalone.svg', // Santo Stefano Ticino
  it015224: 'Truccazzano-Gonfalone.svg', // Truccazzano
  it015247: 'Zibido San Giacomo-Gonfalone.svg', // Zibido San Giacomo
  it018008: 'Barbianello-Gonfalone.svg', // Barbianello
  it018106: 'Ottobiano-Gonfalone.svg', // Ottobiano
  it020011: 'Casaloldo-Gonfalone.svg', // Casaloldo
  it028064: 'Piombino Dese-Gonfalone.svg', // Piombino Dese
  it037016: 'Castel Guelfo di Bologna-Bandiera.svg', // Castel Guelfo di Bologna
  it052004: "Casole d'Elsa-Gonfalone.svg", // Casole d'Elsa
  it071011: 'Carlantino-Gonfalone.svg', // Carlantino
  it071022: 'Deliceto-Gonfalone.svg', // Deliceto
  it078033: 'Castrovillari-Gonfalone.svg', // Castrovillari
  it081001: 'Alcamo-Gonfalone.svg', // Alcamo
  it083052: 'Mistretta-Gonfalone.svg', // Mistretta
  it084004: 'Bivona-Bandiera.svg', // Bivona
  it086016: 'Regalbuto-Gonfalone.svg', // Regalbuto
  it103026: 'Crodo-Gonfalone.svg', // Crodo
  // Italian comuni whose flag is lettered across with its name ("COMUNE DI …", "CITTÀ DI …"), a motto or a seal's ring, or is a logo (checked by eye):
  it001035: 'Bricherasio-Bandiera.svg', // Bricherasio
  it001090: 'Collegno-Bandiera.svg', // Collegno
  it008004: 'Armo (Italia)-Bandiera.svg', // Armo
  it008011: 'Camporosso-Bandiera.svg', // Camporosso
  it008044: 'Pompeiana-Bandiera.svg', // Pompeiana
  it008063: 'Vallecrosia al Mare-Bandiera.svg', // Vallecrosia
  it008067: 'Villa Faraldi-Bandiera.svg', // Villa Faraldi
  it009001: 'Alassio-Bandiera.svg', // Alassio
  it009021: 'Castelvecchio di Rocca Barbena-Bandiera.svg', // Castelvecchio di Rocca Barbena
  it009061: 'Toirano-Bandiera.svg', // Toirano
  it010012: 'Casella (Italia)-Bandiera.svg', // Casella
  it010016: 'Cicagna-Bandiera.svg', // Cicagna
  it012003: 'Angera-Bandiera.svg', // Angera
  it013062: 'Cavargna-Bandiera.svg', // Cavargna
  it013161: 'Nesso (Italia)-Bandiera.svg', // Nesso
  it014001: 'Albaredo per San Marco-Bandiera.svg', // Albaredo per San Marco
  it015171: 'Peschiera Borromeo-Bandiera.svg', // Peschiera Borromeo
  it019065: 'Paderno Ponchielli-Bandiera.svg', // Paderno Ponchielli
  it022007: 'Avio-Bandiera.svg', // Avio
  it022009: 'Baselga di Piné-Bandiera.svg', // Baselga di Pinè
  it022059: 'Cinte Tesino-Bandiera.svg', // Cinte Tesino
  it022176: 'Soraga di Fassa-Gonfalone.svg', // Soraga di Fassa
  it023006: 'Bardolino-Bandiera.svg', // Bardolino
  it023076: 'San Pietro in Cariano-Bandiera.svg', // San Pietro in Cariano
  it026091: 'Villorba-Bandiera.svg', // Villorba
  it027043: 'Gonfalon Vigonovo.svg', // Vigonovo
  it028057: 'Montegrotto Terme-Bandiera.svg', // Montegrotto Terme
  it028100: 'Vigonza-Bandiera.svg', // Vigonza
  it032001: 'Duino-Aurisina-Bandiera.svg', // Duino Aurisina-Devin Nabrežina
  it033005: 'Bobbio-Bandiera.svg', // Bobbio
  it035017: 'Cavriago-Bandiera.svg', // Cavriago
  it039008: 'Conselice-Bandiera.svg', // Conselice
  it041001: 'Acqualagna-Bandiera.svg', // Acqualagna
  it042033: 'Offagna-Bandiera.svg', // Offagna
  it048001: 'Bagno a Ripoli-Bandiera.svg', // Bagno a Ripoli
  it049012: 'Piombino-Bandiera.svg', // Piombino
  it051017: 'Cortona-Bandiera.svg', // Cortona
  it057002: 'Amatrice-Bandiera.svg', // Amatrice
  it057053: 'Poggio Mirteto-Bandiera.svg', // Poggio Mirteto
  it058013: 'Bracciano-Bandiera.svg', // Bracciano
  it058018: 'Capena-Bandiera.svg', // Capena
  it058019: 'Capranica Prenestina-Bandiera.svg', // Capranica Prenestina
  it058036: 'Fiano Romano-Bandiera.svg', // Fiano Romano
  it058043: 'Genzano di Roma-Bandiera.svg', // Genzano di Roma
  it058048: 'Jenne-Bandiera.svg', // Jenne
  it058059: 'Mentana-Bandiera.svg', // Mentana
  it058093: 'Sacrofano-Bandiera.svg', // Sacrofano
  it058111: 'Velletri-Bandiera.svg', // Velletri
  it059027: 'Sermoneta-Bandiera (2021-).svg', // Sermoneta
  it059028: 'Sezze-Bandiera.svg', // Sezze
  it063001: 'Acerra-Bandiera.svg', // Acerra
  it063024: 'Castellammare di Stabia-Bandiera.svg', // Castellammare di Stabia
  it063034: 'Giugliano in Campania-Bandiera.svg', // Giugliano in Campania
  it063037: 'Ischia-Bandiera.svg', // Ischia
  it065003: 'Albanella-Bandiera.svg', // Albanella
  it066032: 'Celano-Bandiera.svg', // Celano
  it067017: 'Civitella del Tronto-Bandiera.svg', // Civitella del Tronto
  it068012: "Città Sant'Angelo-Bandiera.svg", // Città Sant'Angelo
  it069033: 'Fossacesia-Bandiera.svg', // Fossacesia
  it069099: 'Flag of Vasto.svg', // Vasto
  it072002: 'Adelfia-Bandiera2.svg', // Adelfia
  it080038: 'Gioia Tauro-Bandiera.svg', // Gioia Tauro
  it080063: 'Flag of Reggio Calabria.svg', // Reggio di Calabria
  it082028: 'Cerda-Bandiera.svg', // Cerda
  it082074: 'Trappeto-Bandiera.svg', // Trappeto
  it083005: 'Barcellona Pozzo di Gotto-Bandiera.svg', // Barcellona Pozzo di Gotto
  it086006: 'Catenanuova-Bandiera (with CoA).svg', // Catenanuova
  it086014: 'Piazza Armerina-Bandiera.svg', // Piazza Armerina
  it087049: 'Scordia-Bandiera.svg', // Scordia
  it088006: 'Modica-Bandiera (var).svg', // Modica
  it089001: 'Augusta-Bandiera.svg', // Augusta
  it099002: 'Flag of Cattolica.svg', // Cattolica
  it108011: 'Briosco-Bandiera.svg', // Briosco
  it108043: 'Triuggio-Bandiera.svg', // Triuggio
  it108049: 'Villasanta-Bandiera.svg', // Villasanta
  it119009: 'Iglesias-Bandiera.svg', // Iglesias
  it010046: 'Flag of Rapallo (de jure).svg', // Rapallo: lettered "RAPALLO" across
  it066028: 'Giallo e Rosso.svg',                // Castel di Sangro: a generic yellow-and-red drawn as a bevelled button
  it094021: 'Bianco e Verde.svg',                // Fornelli: a generic white-and-green drawn as a bevelled button
  fr31555: 'Flag of Midi-Pyrénées.svg',          // Toulouse: the former region's
  fr81206: 'Flag of Midi-Pyrénées.svg',          // Penne: the former region's
  fr09122: 'Flag of the County of Foix.svg',     // Foix: the old county's
  fr15258: 'Vicomtes de Carlat.svg',             // Vic-sur-Cère: the viscounts' arms
  fr57672: 'Colours of Roscommon.svg',           // Thionville: an Irish county's colours
  // Not flags: French communes' arms on a white sheet, logos and signs (each checked by eye on the review sheet):
  fr06011: 'FRA Beaulieu-sur-Mer Flag.svg',                  // Beaulieu-sur-Mer: the arms on white
  fr06088: 'Drapèu de la Contèa de Niça.svg',                // Nice: the arms on white (the County of Nice's)
  fr08185: 'Flag of Fumay.gif',                              // Fumay: the arms on white
  fr11285: 'Couleur-peyriac.JPG',                            // Peyriac-de-Mer: a sign with its name
  fr14258: 'Nordic cross flag of Normandy (with two leopards).svg', // Falaise: Normandy's cross, not the town's
  fr15182: 'SAINT-ETIENNE-CANTALES.png',                     // Saint-Étienne-Cantalès: a logo
  fr18172: 'Flag of Orval.gif',                              // Orval: the arms on white
  fr18197: 'Flag of Saint-Amand-Montrond.gif',               // Saint-Amand-Montrond: the arms on white
  fr21183: 'Flag of Collonges-et-Premières.gif',             // Collonges-et-Premières: the arms on white
  fr22016: 'Flag of Bréhat.gif',                             // Île-de-Bréhat: the arms on white
  fr17299: 'Drapeau Arsenal Rochefort.svg',                  // Rochefort: the naval arsenal's, not the town's
  fr22054: 'Flag of Erquy.gif',                              // Erquy: the arms on white
  fr22136: 'Flag of Loudéac.gif',                            // Loudéac: the arms on white
  fr22168: 'Flag of Perros-Guirec.gif',                      // Perros-Guirec: the arms on white
  fr22180: 'Flag of Plélan-le-Petit.gif',                    // Plélan-le-Petit: the arms on white
  fr29003: 'Flag of Audierne.gif',                           // Audierne: the arms on white
  fr29024: 'Flag of Carhaix-Plouguer.gif',                   // Carhaix-Plouguer: the arms on white
  fr29040: 'Flag of Le Conquet.gif',                         // Le Conquet: the arms on white
  fr29042: 'Flag of Crozon.gif',                             // Crozon: the arms on white
  fr29091: 'Flag of Kerlouan.gif',                           // Kerlouan: the arms on white
  fr29209: 'Flag of Plouvien.gif',                           // Plouvien: the arms on white
  fr29274: 'Flag of Scaër.gif',                              // Scaër: the arms on white
  fr2B033: 'Flag of Bastia.svg',                             // Bastia: a logo
  fr33058: 'Flag of Blaye, France.svg',                      // Blaye: a logo
  fr34172: 'Flag of Montpellier.svg',                        // Montpellier: the arms on white
  fr35019: 'Flag of Bazouges-la-Pérouse.gif',                // Bazouges-la-Pérouse: the arms on white
  fr35022: 'Flag of Bécherel.gif',                           // Bécherel: the arms on white
  fr35051: 'Drapeau de Cesson-Sévigné.svg',                  // Cesson-Sévigné: the arms on white
  fr35132: 'Flag of Hirel.gif',                              // Hirel: the arms on white
  fr35173: 'Flag of Melesse.gif',                            // Melesse: the arms on white
  fr35177: 'Flag of La Mézière.gif',                         // La Mézière: the arms on white
  fr35255: 'Flag of Saint-Benoît-des-Ondes.gif',             // Saint-Benoît-des-Ondes: the arms on white
  fr35263: 'Flag of Saint-Coulomb.gif',                      // Saint-Coulomb: the arms on white
  fr35299: 'Flag of Saint-Méloir-des-Ondes.gif',             // Saint-Méloir-des-Ondes: the arms on white
  fr35360: 'Flag of Vitré.gif',                              // Vitré: the arms on white
  fr36192: 'Flag of Saint-Gaultier.gif',                     // Saint-Gaultier: the arms on white
  fr38253: 'Les Deux Alpes Commune.jpg',                     // Les Deux Alpes: a logo
  fr42207: 'Flag of Saint-Chamond.gif',                      // Saint-Chamond: the arms on white
  fr42218: 'Drapeau Saint-Étienne (Loire).svg',              // Saint-Étienne: the arms on white
  fr45270: 'Flag of Saint-Benoît-sur-Loire.gif',             // Saint-Benoît-sur-Loire: the arms on white
  fr45286: 'Flag of Saint-Jean-le-Blanc.gif',                // Saint-Jean-le-Blanc: the arms on white
  fr45315: 'Flag of Sully-sur-Loire.gif',                    // Sully-sur-Loire: the arms on white
  fr49333: 'Seiches sur le Loir3.jpg',                       // Seiches-sur-le-Loir: a logo
  fr49353: 'Villedetrélazé.gif',                             // Trélazé: a logo
  fr51548: 'Flag of Somme-Vesle.gif',                        // Somme-Vesle: the arms on white
  fr56091: 'Flag of Josselin.gif',                           // Josselin: the arms on white
  fr56124: 'Flag of Malestroit.gif',                         // Malestroit: the arms on white
  fr56248: 'Flag of Surzur.gif',                             // Surzur: the arms on white
  fr57032: 'Flag of Ars-sur-Moselle.gif',                    // Ars-sur-Moselle: the arms on white
  fr57102: 'Flag of Bousse.gif',                             // Bousse: the arms on white
  fr57160: 'Flag of Creutzwald.gif',                         // Creutzwald: the arms on white
  fr57162: 'Flag of Cuvry.gif',                              // Cuvry: the arms on white
  fr57176: 'Flag of Diebling.gif',                           // Diebling: the arms on white
  fr57227: 'Flag of Forbach.gif',                            // Forbach: the arms on white
  fr57242: 'Flag of Gandrange.gif',                          // Gandrange: the arms on white
  fr57289: 'Flag of Hambach.gif',                            // Hambach: the arms on white
  fr59159: 'Flag of Craywick.gif',                           // Craywick: the arms on white
  fr59170: 'Flag of Dechy.gif',                              // Dechy: the arms on white
  fr59278: 'Flag of Hallennes-lez-Haubourdin.gif',           // Hallennes-lez-Haubourdin: the arms on white
  fr59350: 'Flag of Lille, France.svg',                      // Lille: a logo
  fr59360: 'Loos 2015.svg',                                  // Loos: a logo
  fr59462: 'Log-phalempin-RVB.jpg',                          // Phalempin: a logo
  fr59648: 'Flag of Wattignies.gif',                         // Wattignies: the arms on white
  fr62548: 'Flag of Marck.gif',                              // Marck: the arms on white
  fr67075: 'Flag of Climbach.gif',                           // Climbach: the arms on white
  fr67128: 'Flag of Ernolsheim-Bruche.gif',                  // Ernolsheim-Bruche: the arms on white
  fr67154: 'Flag of Gerstheim.gif',                          // Gerstheim: the arms on white
  fr67194: 'Flag of Herrlisheim.gif',                        // Herrlisheim: the arms on white
  fr67350: 'Flag of Oberschaeffolsheim.gif',                 // Oberschaeffolsheim: the arms on white
  fr67365: 'Flag of Ostwald.gif',                            // Ostwald: the arms on white
  fr67429: 'Flag of Saint-Pierre (67).gif',                  // Saint-Pierre: the arms on white
  fr67462: 'Flag of Sélestat.gif',                           // Sélestat: the arms on white
  fr67463: 'Flag of Seltz.gif',                              // Seltz: the arms on white
  fr67506: 'Flag of Vendenheim.gif',                         // Vendenheim: the arms on white
  fr68069: 'Flag of Dessenheim.gif',                         // Dessenheim: the arms on white
  fr68144: 'Flag of Hombourg.gif',                           // Hombourg: the arms on white
  fr68153: 'Flag of Illhauesern.gif',                        // Illhaeusern: the arms on white
  fr68154: 'Flag of Illzach.gif',                            // Illzach: the arms on white
  fr68189: 'Flag of Logelheim.gif',                          // Logelheim: the arms on white
  fr68295: 'Flag of Sainte-Croix-en-Plaine.gif',             // Sainte-Croix-en-Plaine: the arms on white
  fr68300: 'Flag of Sausheim.gif',                           // Sausheim: the arms on white
  fr68315: 'Flag of Soultz-Haut-Rhin.gif',                   // Soultz-Haut-Rhin: the arms on white
  fr68317: 'Flag of Soultzeren.gif',                         // Soultzeren: the arms on white
  fr68318: 'Flag of Soultzmatt.gif',                         // Soultzmatt: the arms on white
  fr68377: 'Flag of Wittersdorf.gif',                        // Wittersdorf: the arms on white
  fr68384: 'Flag of Zillisheim.gif',                         // Zillisheim: the arms on white
  fr76351: 'Flag of Le Havre, France.gif',                   // Le Havre: the arms on white
  fr76540: 'Flag of Rouen.gif',                              // Rouen: a wordmark
  fr85051: 'Chantonnay.png',                                 // Chantonnay: a logo
  fr91477: 'Ville de Palaiseau.svg',                         // Palaiseau: a logo
  fr92033: 'Flag of Garches.gif',                            // Garches: the arms on white
  fr93077: 'ArmesRougeGrisOr.png',                           // Villemomble: the arms on white
  fr94019: 'Chennevieres-sur-Marne.jpg',                     // Chennevières-sur-Marne: a logo
  mx29056: 'Flag of Tlaxcala.svg',               // Santa Ana Nopalucan (Tlaxcala): the state's
  mx32056: 'Flag of Zacatecas.svg',              // Zacatecas municipality: the state's
  mx27003: 'Bandera de Frontera (Tabasco).PNG',  // Centla: its seat Frontera's, not the municipality's
  // (Reviewed: the arms on a white sheet, the arms standing in for a flag.)
  mx07101: 'Bandera de Tuxtla Gutiérrez, Chiapas.svg',
  mx30193: 'Flag of Veracruz City.svg',
  // Polish powiaty and gminy (poland.mjs): another gmina's flag; the arms on a white sheet, logos (each checked by eye on the review sheet):
  pl0219072: 'POL gmina Siekierczyn flag.svg',  // Świdnica (gmina wiejska): Siekierczyn's
  pl0407073: 'POL Pakość flag.svg',  // Pakość: the arms on white, framed
  pl0413043: 'POL Więcbork flag.svg',  // Więcbork: the arms with its name, a logo
  pl0419013: 'POL Barcin flag.svg',  // Barcin: the arms on white
  pl0618: 'Flag of Tomaszów County, Lublin Voivodeship.svg',  // Powiat tomaszowski (Lublin): the arms on white
  pl0801042: 'POL gmina Kłodawa (powiat gorzowski) flag.svg',  // Kłodawa: the arms on white
  pl0803042: 'POL gmina Pszczew flag.svg',  // Pszczew: the arms on white
  pl0807043: 'POL Sulęcin flag.svg',  // Sulęcin: the arms on white
  pl0808022: 'POL gmina Łagów flag.svg',  // Łagów: the arms on white
  pl1008011: 'POL Konstantynów Łódzki flag.svg',  // Konstantynów Łódzki: the arms on white
  pl1203053: 'POL Trzebinia flag.svg',  // Trzebinia: the arms with its name, a logo
  pl1210133: 'POL Piwniczna-Zdrój flag.svg',  // Piwniczna-Zdrój: the arms on white
  pl1211123: 'POL Rabka-Zdrój flag.svg',  // Rabka-Zdrój: a logo with its slogan
  pl1212073: 'POL Wolbrom flag.svg',  // Wolbrom: the arms with its name, a logo
  pl1403011: 'POL Garwolin flag.svg',  // Garwolin: the arms on white
  pl1417021: 'POL Otwock flag.svg',  // Otwock: the arms on white
  pl1421033: 'POL Brwinów flag.svg',  // Brwinów: the arms with its name on white
  pl1808011: 'POL Leżajsk flag.png',  // Leżajsk: the arms with its name, a logo
  pl2205032: 'POL gmina Przodkowo flag.svg',  // Przodkowo: the arms with its name, a logo
  pl2207062: 'POL gmina Sadlinki flag.svg',  // Sadlinki: the arms on white
  pl2208011: 'POL Lębork flag.svg',  // Lębork: the arms with its name, a logo
  pl2209073: 'POL Nowy Staw flag.svg',  // Nowy Staw: the arms with its name, a logo
  pl2214011: 'POL Tczew flag.svg',  // Tczew: the arms on white
  pl2263: 'POL Słupsk flag.svg',  // Słupsk: the arms on white, framed
  pl2807021: 'POL Lubawa flag.svg',  // Lubawa: the arms with its name on white
  pl2814023: 'POL Biskupiec flag.svg',  // Biskupiec: the arms on white
  pl3001011: 'POL Chodzież flag.svg',  // Chodzież: the arms with its name, a logo
  pl3003011: 'POL Gniezno flag.svg',  // Gniezno: the arms on white
  pl3003103: 'POL Witkowo flag.svg',  // Witkowo: its emblem with its name, a logo
  pl3006013: 'POL Jaraczewo flag.svg',  // Jaraczewo: the arms on white
  pl3010013: 'POL Golina flag.svg',  // Golina: the arms with its name, a logo
  pl3010052: 'POL gmina Kramsk flag.svg',  // Kramsk: the arms on white
  pl3010073: 'POL Rychwał flag.png',  // Rychwał: the arms on white
  pl3024063: 'POL Pniewy flag.svg',  // Pniewy: the arms on white
  pl3027011: 'POL Turek flag.svg',  // Turek: the arms on white
  pl3062: 'POL Konin flag.svg',  // Konin: the arms on white
  pl3064: 'POL Poznań flag.svg',  // Poznań: the arms on white
  pl3206053: 'POL Mieszkowice flag.svg',  // Mieszkowice: the arms with its name, a logo
  // Portuguese parishes whose item gives no flag of theirs (each checked by eye on the review sheet):
  pt040252: 'Pt-bgcic1.gif',                     // Izeda, Calvelhe e Paradinha Nova: the three old parishes' arms on white
  pt110508: 'Flag of Portugal.svg',              // Cascais e Estoril: the national flag
  pt310106: 'Paul do Mar Flag.gif',              // Paul do Mar: a photograph of the flag
}

/** An IBGE municipality code as 7 digits ("3550308"), or ''. */
export function ibgeKey(s) {
  const d = digits(s)
  return d.length === 7 ? d : ''
}

/** A CBS municipality code as 4 digits ("GM0363", "363" → "0363"), or ''. */
export function cbsKey(s) {
  const d = digits(s)
  return d && d.length <= 4 ? d.padStart(4, '0') : ''
}

/** A Swiss municipality code (BFS number) without leading zeros ("0261" → "261"), or ''. */
export function bfsKey(s) {
  const d = digits(s)
  return d && d.length <= 4 ? String(Number(d)) : ''
}

/** A Japanese local government code as 5 digits: Wikidata's dantai code
 *  (P429, "131016") without its check digit, or MLIT's 5-digit code as it is; or ''. */
export function dantaiKey(s) {
  const d = digits(s)
  return d.length === 6 ? d.slice(0, 5) : d.length === 5 ? d : ''
}

/** A German Amtlicher Gemeindeschlüssel (P439) as 8 digits ("09 1 62 000" → "09162000"), or ''. */
export function agsKey(s) {
  const d = digits(s)
  return d.length === 8 ? d : ''
}

/** A German district key, the Kreisschlüssel (P440), as 5 digits ("09162"), or ''. */
export function krsKey(s) {
  const d = digits(s)
  return d.length === 5 ? d : ''
}

/** A Mexican municipality's INEGI key (P3801) as 5 digits ("14039"), or ''. */
export function inegiKey(s) {
  const d = digits(s)
  return d.length === 5 ? d : ''
}

/** A Mexican locality's INEGI key (P1976) as 9 digits ("140390001": the
 *  municipality's five and the locality's four), or ''. */
export function inegiLocalityKey(s) {
  const d = digits(s)
  return d.length === 9 ? d : ''
}

/** A French commune's INSEE code (P374): five characters, digits but for
 *  Corsica's "2A" and "2B" ("29019", "2A004"), or ''. */
export function inseeKey(s) {
  const k = String(s ?? '').trim().toUpperCase()
  return /^(\d{2}|2[AB])\d{3}$/.test(k) ? k : ''
}

/** An ISO 3166-2 code, upper case ("it-25" → "IT-25"), or ''. */
export function isoKey(s) {
  const t = String(s ?? '').trim().toUpperCase()
  return /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(t) ? t : ''
}

/** A Wikidata item id ("Q175", or its URL) → "Q175", or ''. */
export function qid(s) {
  const m = String(s ?? '').match(/(Q\d+)\s*$/)
  return m ? m[1] : ''
}

/** SPARQL rows → indexes from each identifier to the items' flags.
 *  Rows: { item, id, kind: 'fips' | 'gnis' | 'f55' | 'sgc' | 'wd' | 'ibge' | 'iso' | 'cbs' | 'bfs' | 'jp' | 'ags' | 'krs' | 'inegi' | 'inegiloc' | 'insee', flag, rank }
 *  ('wd': the id is the item itself). */
export function buildIndex(rows) {
  const items = new Map() // item → { item, flags: Map(file → preferred) }
  const by = { fips: new Map(), gnis: new Map(), f55: new Map(), sgc: new Map(), wd: new Map(), ibge: new Map(), iso: new Map(), cbs: new Map(), bfs: new Map(), jp: new Map(), ags: new Map(), krs: new Map(), inegi: new Map(), inegiloc: new Map(), insee: new Map() }
  for (const r of rows) {
    const file = commonsFile(r.flag)
    if (!usableFile(file)) continue
    let it = items.get(r.item)
    if (!it) items.set(r.item, it = { item: r.item, flags: new Map() })
    const pref = /PreferredRank$/.test(r.rank ?? '')
    it.flags.set(file, (it.flags.get(file) ?? false) || pref)
    const key = r.kind === 'gnis' ? gnisKey(r.id) : r.kind === 'f55' ? fips55Key(r.id) : r.kind === 'sgc' ? sgcKey(r.id)
      : r.kind === 'wd' ? qid(r.id) : r.kind === 'ibge' ? ibgeKey(r.id) : r.kind === 'iso' ? isoKey(r.id)
      : r.kind === 'cbs' ? cbsKey(r.id) : r.kind === 'bfs' ? bfsKey(r.id) : r.kind === 'jp' ? dantaiKey(r.id)
      : r.kind === 'ags' ? agsKey(r.id) : r.kind === 'krs' ? krsKey(r.id)
      : r.kind === 'inegi' ? inegiKey(r.id) : r.kind === 'inegiloc' ? inegiLocalityKey(r.id)
      : r.kind === 'insee' ? inseeKey(r.id) : digits(r.id)
    if (!key) continue
    const m = by[r.kind]
    if (!m.has(key)) m.set(key, new Set())
    m.get(key).add(it)
  }
  return by
}

/** A file named as a seal, logo, emblem or coat of arms: Wikidata's P41
 *  (flag image) sometimes lists one beside the flag, or in its place. */
export const SEALISH = /(seal|logo|emblem|coat[ _]of[ _]arms)(?![a-z])/i // ("AmarilloTexasSeal.gif", not Sealy, Texas)
/** An item's one flag: the preferred one, else the only one, else the first
 *  by name (stable across runs); a flag before a seal or logo listed with it. */
export function pickFlag(item) {
  const all = [...item.flags.keys()].sort()
  const flags = all.filter(f => !SEALISH.test(f))
  const files = flags.length ? flags : all
  return files.find(f => item.flags.get(f)) ?? files[0] ?? null
}

/** The one item a set of candidates agrees on: all candidates must give the
 *  same flag, else nothing (two different flags for one id is a data error). */
function agree(items, pick = pickFlag) {
  if (!items?.size) return null
  const picks = new Map()
  for (const it of [...items].sort((a, b) => a.item.localeCompare(b.item))) {
    const f = pick(it)
    if (f && !picks.has(f)) picks.set(f, it)
  }
  return picks.size === 1 ? { item: [...picks.values()][0].item, file: [...picks.keys()][0] } : null
}

/** A county (Census properties) → { item, file, via } or null. */
export function matchCounty(p, by) {
  const viaFips = agree(by.fips.get(p.GEOID))
  if (viaFips) return { ...viaFips, via: 'FIPS' }
  const viaGnis = agree(by.gnis.get(gnisKey(p.COUNTYNS)))
  return viaGnis ? { ...viaGnis, via: 'GNIS' } : null
}

/** A US town's or city's flag, not a seal or logo in its place (the Census
 *  areas below a county: a file named only as a seal is never a flag). */
const usFlag = m => (m && SEALISH.test(m.file) && !/\bflag\b/i.test(m.file) ? null : m)

/** A county subdivision (Census properties) → { item, file, via } or null.
 *  `placeNs`: each incorporated place's GNIS id by its GEOID (state + place
 *  code), for a city that is its own county subdivision (Cleveland, Ohio),
 *  whose item may carry the place's GNIS id rather than the subdivision's. */
export function matchTown(p, by, placeNs = null) {
  const viaGnis = usFlag(agree(by.gnis.get(gnisKey(p.COUSUBNS))))
  if (viaGnis) return { ...viaGnis, via: 'GNIS' }
  const viaF55 = usFlag(agree(by.f55.get(p.STATEFP + p.COUSUBFP)))
  if (viaF55) return { ...viaF55, via: 'FIPS 55' }
  const ns = placeNs?.get(p.STATEFP + p.COUSUBFP)
  const viaPlace = ns ? usFlag(agree(by.gnis.get(gnisKey(ns)))) : null
  return viaPlace ? { ...viaPlace, via: 'GNIS' } : null
}

/** An incorporated place, a city, town, village or borough (Census
 *  properties: GEOID "4805000", PLACENS "02409761") → { item, file, via } or
 *  null: by its GNIS id (P590), else its FIPS 55 code (P774, state + place). */
export function matchPlace(p, by) {
  const viaGnis = usFlag(agree(by.gnis.get(gnisKey(p.PLACENS))))
  if (viaGnis) return { ...viaGnis, via: 'GNIS' }
  const viaF55 = usFlag(agree(by.f55.get(fips55Key(p.GEOID))))
  return viaF55 ? { ...viaF55, via: 'FIPS 55' } : null
}

/** An incorporated place's name as Flag Map shows it: the Census's name
 *  without its kind ("Indianapolis city (balance)" → "Indianapolis",
 *  "Athens-Clarke County unified government (balance)" → "Athens-Clarke
 *  County"), as for every other town (the Census's NAME already leaves
 *  "city", "town", "village" and "borough" off the rest). */
export function placeName(name) {
  return String(name).replace(/ \(balance\)$/, '')
    .replace(/ (city|consolidated government|unified government|metro government|metropolitan government)$/, '')
}

/** A Canadian census division or subdivision (its code: CDUID or CSDUID) →
 *  { item, file, via } or null. */
export function matchStatcan(code, by) {
  const m = agree(by.sgc.get(sgcKey(code)))
  return m ? { ...m, via: 'SGC' } : null
}

/** Canada's Wikipedia infobox flags (canada.mjs → wikipediaRows: { item, id,
 *  file, lang }) → Map(Statistics Canada code → rows). */
export function indexWikipedia(rows) {
  const out = new Map()
  for (const r of rows) {
    const key = sgcKey(r.id)
    if (!key || !usableFile(r.file)) continue
    if (!out.has(key)) out.set(key, [])
    out.get(key).push(r)
  }
  return out
}

/** A Canadian census division or subdivision with no flag on Wikidata → the
 *  flag its own item's Wikipedia article shows, or null. Only when there's no
 *  doubt: one item carries the code; and where its English and French articles
 *  show different files, both are kept (`alts`) for resolveAlts to pick the one
 *  that's on Commons under a free licence, if only one is. */
export function matchStatcanWikipedia(code, wiki) {
  const rows = wiki.get(sgcKey(code)) ?? []
  if (new Set(rows.map(r => r.item)).size !== 1) return null
  const langsOf = new Map()
  for (const r of [...rows].sort((a, b) => a.lang.localeCompare(b.lang))) langsOf.set(r.file, [...(langsOf.get(r.file) ?? []), r.lang])
  const [[file, langs], ...rest] = [...langsOf]
  const m = { item: rows[0].item, file, via: `Wikipedia (${langs.join(', ')})` }
  return rest.length ? { ...m, alts: rest.map(([f, l]) => ({ file: f, via: `Wikipedia (${l.join(', ')})` })) } : m
}

/** Wanted flags with `alts` (matchStatcanWikipedia) → each takes the one of its
 *  files that `ok` (on Commons, freely licensed) accepts, if exactly one is;
 *  else it's dropped. The rest pass as they are. */
export function resolveAlts(wanted, ok) {
  const out = []
  for (const { alts, ...w } of wanted) {
    if (!alts) { out.push(w); continue }
    const good = [{ file: w.file, via: w.via }, ...alts].filter(c => ok(c.file))
    if (good.length === 1) out.push({ ...w, ...good[0] })
  }
  return out
}

// The provinces' and territories' names and abbreviations, as file names write them.
const PROVINCE_NAMES = {
  10: ['Newfoundland and Labrador', 'Newfoundland', 'NL', 'NFLD'], 11: ['Prince Edward Island', 'PEI', 'P.E.I.', 'PE'], 12: ['Nova Scotia', 'NS', 'N.S.'],
  13: ['New Brunswick', 'Nouveau-Brunswick', 'NB', 'N.B.'], 24: ['Quebec', 'Québec', 'QC'], 35: ['Ontario', 'ON', 'Ont.'], 46: ['Manitoba', 'MB', 'Man.'],
  47: ['Saskatchewan', 'SK', 'Sask.'], 48: ['Alberta', 'AB', 'Alta.'], 59: ['British Columbia', 'BC', 'B.C.'], 60: ['Yukon', 'YT'],
  61: ['Northwest Territories', 'NT', 'NWT', 'N.W.T.'], 62: ['Nunavut', 'NU'],
}
const reEscape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** A municipal flag's file name → the place it names, or '' unless it's
 *  plainly that place's flag of today: "Flag of Whistler.svg", "Flag of
 *  Coronach, Saskatchewan.png", "Drapeau de Sainte-Agathe-des-Monts.png",
 *  "Kindersley SK Flag.svg". A former or variant flag ("(1967–2004)", "2",
 *  "version"), a photo ("flying"; any JPEG) or anything else is ''. `pr`: the province's code. */
export function flagFileName(file, pr) {
  const m = String(file).match(/^(.+)\.(svg|png|gif)$/i) // (a JPEG among them is mostly a photo of one)
  if (!m || !usableFile(file)) return ''
  const stem = m[1].trim()
  if (/\d|\(|version|variant|old|former|ancien|flying|wave|photo|logo|coat|arms|seal|crest/i.test(stem)) return ''
  const prov = `(?:,?\\s+(?:${[...PROVINCE_NAMES[pr] ?? [], 'Canada'].map(reEscape).join('|')}))*`
  const t = stem.match(new RegExp(`^(?:Flag of(?: the)?|Drapeau (?:de(?: la)?|du|d'))\\s+(.+?)${prov}$`, 'i'))
    ?? stem.match(new RegExp(`^(.+?)${prov},?\\s+(?:flag|drapeau)$`, 'i'))
  return t ? t[1].replace(/\s+/g, ' ').trim() : ''
}

// Census subdivisions that aren't municipalities (Indian reserves and
// settlements, unorganized areas, regional districts' electoral areas, Prince
// Edward Island's lots, Quebec's Cree, Naskapi and Inuit lands): never matched by name.
const NOT_MUNICIPAL = new Set(['IRI', 'S-É', 'SÉ', 'NO', 'SNO', 'RDA', 'LOT', 'TI', 'TK', 'VK', 'VN', 'NV', 'IGD', 'LGD'])
const nameKey = s => String(s ?? '').normalize('NFC').replace(/[’`]/g, "'").toLowerCase()

/** The provinces' category files ([{ file, pr }], canada.mjs → commonsCategoryFiles)
 *  → Map(CSDUID → file): each file whose name names exactly one municipality
 *  of its province (by its 2016 name), and only where no other file names it. */
export function matchStatcanNames(files, subdivisions) {
  const byName = new Map()
  for (const s of subdivisions) {
    if (NOT_MUNICIPAL.has(s.CSDTYPE)) continue
    const k = `${s.PRUID ?? s.CSDUID.slice(0, 2)}|${nameKey(s.CSDNAME)}`
    byName.set(k, [...(byName.get(k) ?? []), s.CSDUID])
  }
  const found = new Map() // CSDUID → Set of files
  for (const { file, pr } of files) {
    const name = flagFileName(file, pr)
    const ids = name ? byName.get(`${pr}|${nameKey(name)}`) : null
    if (ids?.length === 1) found.set(ids[0], (found.get(ids[0]) ?? new Set()).add(file))
  }
  return new Map([...found].filter(([, f]) => f.size === 1).map(([id, f]) => [id, [...f][0]]))
}

/** Canada's census divisions and subdivisions (Statistics Canada's fields:
 *  CDUID and CDNAME, CSDUID and CSDNAME) → the flags they take: { geoid, name,
 *  kind, item, file, via }.
 *   1. Wikidata's flag (P41) of the item with the area's code (matchStatcan);
 *   2. else the flag the article of the item with the code shows
 *      (matchStatcanWikipedia; its English and French articles' files, when
 *      they differ, both as candidates for resolveAlts), unless the same file
 *      has turned up for a differently named place (then neither is sure, and
 *      the article's goes without);
 *      Failing both, a subdivision takes the file of Commons' municipal flags
 *      that names it (`named`: matchStatcanNames), on the same terms;
 *   3. a division that is a single subdivision (Toronto, Ottawa): the two are
 *      one area, so a subdivision with no flag of its own takes its division's. */
export function canadaWanted(by, wiki, divisions, subdivisions, named = new Map()) {
  const out = [], fromWiki = []
  for (const [list, kind, code, name] of [[divisions, 'division', 'CDUID', 'CDNAME'], [subdivisions, 'subdivision', 'CSDUID', 'CSDNAME']]) {
    for (const p of [...list].sort((a, b) => a[code].localeCompare(b[code]))) {
      const m = matchStatcan(p[code], by)
      if (m) { out.push({ geoid: 'ca' + p[code], name: p[name], kind, ...m }); continue }
      const w = matchStatcanWikipedia(p[code], wiki)
      if (w) { fromWiki.push({ geoid: 'ca' + p[code], name: p[name], kind, ...w }); continue }
      const file = kind === 'subdivision' && named.get(p[code])
      if (file) fromWiki.push({ geoid: 'ca' + p[code], name: p[name], kind, file, via: 'Commons, by name' })
    }
  }
  const names = new Map()
  const filesOf = w => [w.file, ...(w.alts ?? []).map(a => a.file)]
  for (const w of [...out, ...fromWiki]) for (const f of filesOf(w)) names.set(f, (names.get(f) ?? new Set()).add(w.name))
  out.push(...fromWiki.filter(w => filesOf(w).every(f => names.get(f).size === 1)))
  const subsOf = new Map()
  for (const s of subdivisions) subsOf.set(s.CDUID ?? s.CSDUID.slice(0, 4), [...(subsOf.get(s.CDUID ?? s.CSDUID.slice(0, 4)) ?? []), s])
  for (const [cd, subs] of [...subsOf].sort(([a], [b]) => a.localeCompare(b))) {
    const d = out.find(w => w.geoid === 'ca' + cd)
    const s = subs.length === 1 ? subs[0] : null
    if (d && s && !out.some(w => w.geoid === 'ca' + s.CSDUID)) {
      const alts = d.alts?.map(a => ({ ...a, via: `${a.via}, its census division` }))
      out.push({ geoid: 'ca' + s.CSDUID, name: s.CSDNAME, kind: 'subdivision', item: d.item, file: d.file, via: `${d.via}, its census division`, ...(alts ? { alts } : {}) })
    }
  }
  return out
}

/** A first-level division by its Natural Earth `wikidataid` → { item, file, via } or null.
 *  `not`: items never to take a flag from (the division's own country: Natural
 *  Earth sometimes gives a division its country's item). */
export function matchWikidata(id, by, not = []) {
  const q = qid(id)
  if (!q || not.includes(q)) return null
  const m = agree(by.wd.get(q))
  return m ? { ...m, via: 'Wikidata' } : null
}

/** A Brazilian municipality by its IBGE code → { item, file, via } or null. */
export function matchIbge(code, by) {
  const m = agree(by.ibge.get(ibgeKey(code)))
  return m ? { ...m, via: 'IBGE' } : null
}

/** A region dissolved from Natural Earth's divisions, by its ISO 3166-2 code → { item, file, via } or null. */
export function matchIso(code, by) {
  const m = agree(by.iso.get(isoKey(code)))
  return m ? { ...m, via: 'ISO 3166-2' } : null
}

/** A Wikipedia article's infobox flag (canada.mjs): the file its first
 *  infobox gives as the place's flag (English `image_flag` or `flag_image`,
 *  French `drapeau`), or ''. Never another of the infobox's images: a file
 *  whose name says coat of arms, seal, logo or the like is refused, and so is
 *  anything not a picture file. */
export function infoboxFlag(wikitext, lang) {
  const text = String(wikitext ?? '').replace(/<!--[\s\S]*?-->/g, '')
  const start = text.search(/\{\{\s*(Infobox|Ficha|Boîte)\b/i)
  if (start < 0) return ''
  // The infobox's own parameters: split at its top-level pipes.
  const params = []
  let depth = 0, cur = ''
  for (let i = start; i < text.length; i++) {
    const two = text.slice(i, i + 2)
    if (two === '{{' || two === '[[') { depth++; cur += two; i++; continue }
    if (two === '}}' || two === ']]') {
      depth--; i++
      if (depth === 0) { params.push(cur); break }
      cur += two; continue
    }
    if (text[i] === '|' && depth === 1) { params.push(cur); cur = ''; continue }
    cur += text[i]
  }
  const names = lang === 'fr' ? ['drapeau'] : ['image_flag', 'flag_image']
  for (const p of params.slice(1)) {
    const m = p.match(/^\s*([^=]+?)\s*=([\s\S]*)$/)
    if (!m || !names.includes(m[1].trim().toLowerCase().replace(/ /g, '_'))) continue
    let v = m[2].trim()
    const link = v.match(/\[\[\s*(?:File|Image|Fichier)\s*:\s*([^|\]]+)/i)
    if (link) v = link[1]
    else if (/[[\]{}|<>]/.test(v)) continue
    v = v.replace(/^(File|Image|Fichier)\s*:\s*/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
    if (!/\.(svg|png|jpe?g|gif|tiff?)$/i.test(v)) continue
    if (/coat|arms|armoiries|blason|[ée]cu(sson)?\b|seal|sceau|logo|crest|embl[eè]me?|wordmark|badge|insignia|signature/i.test(v)) continue
    return v[0].toUpperCase() + v.slice(1)
  }
  return ''
}

/** A Dutch municipality by its CBS code → { item, file, via } or null. */
export function matchCbs(code, by) {
  const m = agree(by.cbs.get(cbsKey(code)))
  return m ? { ...m, via: 'CBS' } : null
}

/** A Swiss municipality by its BFS number → { item, file, via } or null. */
export function matchBfs(code, by) {
  const m = agree(by.bfs.get(bfsKey(code)))
  return m ? { ...m, via: 'BFS' } : null
}

/** A Japanese municipality by its local government code → { item, file, via } or null. */
export function matchDantai(code, by) {
  const m = agree(by.jp.get(dantaiKey(code)))
  return m ? { ...m, via: 'dantai code' } : null
}

/** A German flag, not a coat of arms in its place: Wikidata's P41 for a
 *  German place is sometimes its arms ("Wappen", "DEU X COA.svg"). A file named
 *  as arms, seal or logo is never taken unless it also says it's a flag
 *  ("Flagge", "Banner", "Fahne", "flag"). Hanging banners are flags. */
const GERMAN_NOT_FLAG = /wappen|\bcoa\b|siegel|\blogo|emblem|coat[ _]of[ _]arms|\bseal\b/i
const GERMAN_FLAG_WORD = /flag|banner|fahne|hissflagge/i
/** A hanging or upright form (Banner, Knatterflagge, Hochformat): a place's
 *  item often lists it beside its flag ("Banner Duesseldorf.svg", "Flagge der
 *  Landeshauptstadt Duesseldorf.svg"). */
const GERMAN_UPRIGHT = /banner|knatter|hochformat|hängeflagge|haengeflagge|hochkant|\(v\)|vertical/i
/** A German place's one flag: never a file named as arms (unless it says it's a
 *  flag too); Wikidata's preferred one first; else the flag before an upright
 *  form of it; else the first by name. A place with only a banner keeps its banner. */
export function pickGermanFlag(item) {
  const files = [...item.flags.keys()].filter(f => !GERMAN_NOT_FLAG.test(f) || GERMAN_FLAG_WORD.test(f))
  const rank = f => (item.flags.get(f) ? 0 : 2) + (GERMAN_UPRIGHT.test(f) ? 1 : 0)
  return files.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0] ?? null
}

/** A German municipality by its Amtlicher Gemeindeschlüssel → { item, file, via } or null. */
export function matchAgs(code, by) {
  const m = agree(by.ags.get(agsKey(code)), pickGermanFlag)
  return m ? { ...m, via: 'AGS' } : null
}

/** A German district by its Kreisschlüssel → { item, file, via } or null.
 *  A kreisfreie Stadt is also a municipality: failing its district key, the
 *  flag its city's item gives by its Gemeindeschlüssel (the key and "000"). */
export function matchKrs(code, by, city = false) {
  const m = agree(by.krs.get(krsKey(code)), pickGermanFlag)
  if (m) return { ...m, via: 'Kreisschlüssel' }
  return city ? matchAgs(code + '000', by) : null
}

/** A Mexican flag, not a coat of arms in its place: most Mexican
 *  municipalities have only arms (an "escudo"), and a file named as arms,
 *  seal or logo is never taken unless it also says it's a flag ("bandera",
 *  "flag"). */
const MEXICAN_NOT_FLAG = /escudo|\bcoa\b|coat[ _]of[ _]arms|\bsello\b|\bseal\b|\blogo|emblem|blas[oó]n/i
const MEXICAN_FLAG_WORD = /flag|bandera|estandarte/i
/** A Mexican place's one flag: never a file named as arms (unless it says it's
 *  a flag too); Wikidata's preferred one first; else the first by name. */
export function pickMexicanFlag(item) {
  const files = [...item.flags.keys()].filter(f => !MEXICAN_NOT_FLAG.test(f) || MEXICAN_FLAG_WORD.test(f))
  return files.sort((a, b) => (item.flags.get(a) ? 0 : 1) - (item.flags.get(b) ? 0 : 1) || a.localeCompare(b))[0] ?? null
}

/** A Mexican municipality by its INEGI key ("14039") → { item, file, via } or
 *  null: its own item's flag (P3801), else its seat's, the locality "0001"
 *  (P1976: Guadalajara, the city, flies the municipality's flag). */
export function matchInegi(code, by) {
  const m = agree(by.inegi.get(inegiKey(code)), pickMexicanFlag)
  if (m) return { ...m, via: 'INEGI municipality' }
  const s = agree(by.inegiloc.get(inegiKey(code) + '0001'), pickMexicanFlag)
  return s ? { ...s, via: 'INEGI locality (seat)' } : null
}

/** A French flag, not a coat of arms in its place: most French communes have
 *  only arms (a "blason"), and a file named as arms, seal or logo is never
 *  taken unless it also says it's a flag ("drapeau", "flag", "bannière",
 *  "banner": a banner of arms is a flag where Wikidata gives it as one). */
const FRENCH_NOT_FLAG = /blason|armoirie|\barmes?\b|\bcoa\b|coat[ _]of[ _]arms|\barms\b|[ée]cusson|\bsceau\b|\bseal\b|\blogo|embl[eè]me?|ecu[ _]/i
const FRENCH_FLAG_WORD = /flag|drapeau|banni[eè]re|banner|pavillon/i
/** A French commune's one flag: never a file named as arms (unless it says
 *  it's a flag too); Wikidata's preferred one first; else the first by name. */
export function pickFrenchFlag(item) {
  const files = [...item.flags.keys()].filter(f => !FRENCH_NOT_FLAG.test(f) || FRENCH_FLAG_WORD.test(f))
  return files.sort((a, b) => (item.flags.get(a) ? 0 : 1) - (item.flags.get(b) ? 0 : 1) || a.localeCompare(b))[0] ?? null
}

/** A French commune by its INSEE code ("29019") → { item, file, via } or null. */
export function matchInsee(code, by) {
  const m = agree(by.insee.get(inseeKey(code)), pickFrenchFlag)
  return m ? { ...m, via: 'INSEE' } : null
}

// ── Projected boundary files ─────────────────────────────────────────────────

/** A shapefile's .prj (ESRI WKT) → its Lambert conformal conic parameters,
 *  { kind: 'lv95' } for Switzerland's LV95 (CH1903+, swisstopo's files), or
 *  null when the file is in longitude and latitude already. Statistics
 *  Canada's files are Lambert conformal conic on the GRS 1980 ellipsoid
 *  (2021: Statistics Canada Lambert, EPSG:3347). */
export function parsePrj(wkt) {
  if (!/^\s*PROJCS\[/i.test(wkt)) return null
  if (/CH1903\+/.test(wkt) && /Hotine_Oblique_Mercator/i.test(wkt)) return { kind: 'lv95' }
  if (!/Lambert_Conformal_Conic/i.test(wkt)) throw new Error(`unsupported projection: ${wkt.slice(0, 120)}`)
  const par = name => {
    const m = wkt.match(new RegExp(`PARAMETER\\["${name}",\\s*([-\\d.eE]+)\\]`, 'i'))
    if (!m) throw new Error(`no ${name} in the .prj`)
    return Number(m[1])
  }
  const sph = wkt.match(/SPHEROID\["[^"]*",\s*([\d.]+),\s*([\d.]+)\]/i)
  return {
    a: sph ? Number(sph[1]) : 6378137, rf: sph ? Number(sph[2]) : 298.257222101,
    lat1: par('Standard_Parallel_1'), lat2: par('Standard_Parallel_2'), lat0: par('Latitude_Of_Origin'),
    lon0: par('Central_Meridian'), x0: par('False_Easting'), y0: par('False_Northing'),
  }
}

/** Lambert conformal conic (two standard parallels, ellipsoidal; Snyder,
 *  "Map Projections: A Working Manual", 15-1 to 15-11) → a function from
 *  projected metres [x, y] to [longitude, latitude] in degrees. */
export function lccInverse({ a, rf, lat1, lat2, lat0, lon0, x0, y0 }) {
  const rad = Math.PI / 180, f = 1 / rf, e = Math.sqrt(2 * f - f * f)
  const m = p => Math.cos(p) / Math.sqrt(1 - e * e * Math.sin(p) ** 2)
  const t = p => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)
  const p1 = lat1 * rad, p2 = lat2 * rad
  const n = p1 === p2 ? Math.sin(p1) : (Math.log(m(p1)) - Math.log(m(p2))) / (Math.log(t(p1)) - Math.log(t(p2)))
  const F = m(p1) / (n * t(p1) ** n)
  const rho0 = a * F * t(lat0 * rad) ** n
  const sn = Math.sign(n)
  return ([x, y]) => {
    const dx = x - x0, dy = rho0 - (y - y0)
    const rho = sn * Math.hypot(dx, dy)
    const theta = Math.atan2(sn * dx, sn * dy)
    const tt = (rho / (a * F)) ** (1 / n)
    let phi = Math.PI / 2 - 2 * Math.atan(tt)
    for (let i = 0; i < 15; i++) {
      const es = e * Math.sin(phi)
      const next = Math.PI / 2 - 2 * Math.atan(tt * ((1 - es) / (1 + es)) ** (e / 2))
      if (Math.abs(next - phi) < 1e-12) { phi = next; break }
      phi = next
    }
    return [theta / n / rad + lon0, phi / rad]
  }
}

/** Switzerland's LV95 (CH1903+, EPSG:2056) metres [E, N] → [longitude,
 *  latitude] in degrees: swisstopo's approximate formulas ("Approximate
 *  formulas for the transformation between Swiss projection coordinates and
 *  WGS84"), good to about a metre, far finer than the map. */
export function lv95Inverse([e, n]) {
  const y = (e - 2600000) / 1e6, x = (n - 1200000) / 1e6
  const lon = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
  const lat = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.014 * x ** 3
  return [lon * 100 / 36, lat * 100 / 36]
}

// ── Layers: which flag each piece of land shows ──────────────────────────────

/** The map is layers (nation, state, county, town) and every piece of land
 *  shows the topmost layer that has a flag. An area with a flag shows it and
 *  hides everything inside. An area without one stays plain, except where a
 *  descendant has a flag: that one shows through, in its own shape, without
 *  the borders of its unflagged siblings. Given an area ({ flag, kids }) without
 *  a flag, this is what shows through it: its topmost flagged descendants.
 *  The level's file carries them as `patches` (geo.mjs), so the view needs no
 *  extra download. */
export function flagPatches(area) {
  const out = []
  for (const k of area.kids ?? []) {
    if (k.flag) out.push(k)
    else out.push(...flagPatches(k))
  }
  return out
}

// ── Geometry: where a flag is glued ──────────────────────────────────────────

/** [minX, minY, maxX, maxY] of a polygon's outer ring. */
export function ringBox(ring) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of ring) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  return [x0, y0, x1, y1]
}
const unionBox = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]

/** Separate landmasses: an area's polygons (outer rings' boxes) clustered so
 *  that pieces whose boxes come within `gap` of each other (a chain of keys, a
 *  river island) share a flag, while a piece across open water (Michigan's
 *  Upper Peninsula, Hawaii's islands, Alaska) gets its own.
 *  `gap` is a share of the whole area's larger side.
 *  Returns the group index of each polygon. */
export function landmassGroups(boxes, gap = 0.04) {
  const all = boxes.reduce(unionBox, [Infinity, Infinity, -Infinity, -Infinity])
  const g = gap * Math.max(all[2] - all[0], all[3] - all[1])
  const parent = boxes.map((_, i) => i)
  const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]
      if (a[0] - g <= b[2] && b[0] - g <= a[2] && a[1] - g <= b[3] && b[1] - g <= a[3]) parent[find(i)] = find(j)
    }
  }
  const ids = new Map()
  return boxes.map((_, i) => {
    const r = find(i)
    if (!ids.has(r)) ids.set(r, ids.size)
    return ids.get(r)
  })
}

/** Each polygon's landmass and each landmass's flag rectangle, for an area
 *  whose polygons (outer ring, then holes) are `polys` and whose flag is
 *  `file` ("cf/….svg", relative to public/), `aspect` wide for its height.
 *  The rectangles follow the app's own rule (src/flagmap/fit.ts: a flag of
 *  stripes, src/flagmap/bands.ts, stretches to fill the landmass's main body;
 *  any other keeps its proportions and covers it, centred; the worker works
 *  them out again from the shapes it draws, so the map files carry only the landmasses). */
export function flagPlacement(polys, file, aspect, gap) {
  const groups = landmassGroups(polys.map(p => ringBox(p[0])), gap)
  return { groups, rects: flagRects(polys, groups, aspect, fitOf(file, bandOf(file))) }
}

// ── Commons file pages ───────────────────────────────────────────────────────
const decode = s => String(s ?? '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const htmlText = s => decode(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const span = (html, cls) => [...html.matchAll(new RegExp(`<span class="(?:[^"]* )?licensetpl&#95;${cls}(?: [^"]*)?"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map(m => htmlText(m[1]))

/** A Commons file page → { title, url, licences, nonFree, author }, or null. */
export function parseFilePage(html) {
  const canon = html.match(/<link rel="canonical" href="https:\/\/commons\.wikimedia\.org\/wiki\/(File:[^"]+)"/)
  const orig = html.match(/href="(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[^"?]+)/)
  if (!canon || !orig) return null
  const aut = html.match(/id="fileinfotpl&#95;aut"[^>]*>[\s\S]*?<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/)
  return {
    title: decodeURIComponent(canon[1]).replace(/_/g, ' '),
    url: orig[1],
    licences: span(html, 'short'),
    nonFree: /licensetpl&#95;nonfree/.test(html),
    author: aut ? htmlText(aut[1]) : '',
  }
}

/** The first licence that's free to reuse: public domain, CC0, Creative Commons, France's Licence Ouverte or a government's Open Government Licence. */
export function licenceOf(info) {
  if (!info) return { ok: false, why: 'not on Wikimedia Commons' }
  if (info.nonFree) return { ok: false, why: 'non-free' }
  for (const short of info.licences) {
    if (/^(public domain|pd\b|pd-|cc0|no restrictions)/i.test(short)) return { ok: true, licence: /cc0/i.test(short) ? 'CC0' : 'Public domain' }
    if (/^cc[ -]by/i.test(short)) return { ok: true, licence: short.replace(/^CC-BY/i, 'CC BY') }
    // France's Etalab Open Licence: free reuse with credit, like CC BY.
    if (/^licence ouverte|^open licen[cs]e/i.test(short)) return { ok: true, licence: 'Licence Ouverte' }
    // A government's Open Government Licence (Oman's national flag: OGL-om): free reuse with credit, like CC BY.
    if (/^OGL-[a-z]{2} [\d.]+$/i.test(short)) return { ok: true, licence: short.replace(/^ogl/i, 'OGL') }
  }
  return { ok: false, why: `licence "${info.licences.join(', ') || 'unknown'}"` }
}

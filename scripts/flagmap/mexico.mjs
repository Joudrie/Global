// Flag Map: Mexico below its states, from INEGI's Marco Geoestadístico
// (common.mjs → mgMunicipalities; the 2024 edition, Términos de Libre Uso de
// la Información del INEGI, credited "INEGI, Marco Geoestadístico 2024"):
// what flags.mjs and geo.mjs share. mexico.py fits the shapes.
//
// The level: a state (Natural Earth's, "MX-JAL") → its municipalities
// ("mx14039": "mx" + INEGI's five-digit CVEGEO, the state's two digits and
// the municipality's three; file "mx/m/JAL"). Mexico City's sixteen
// demarcaciones territoriales (alcaldías) are its municipalities in the
// Marco Geoestadístico, and here.

/** The states by INEGI's two-digit key (CVE_ENT) → their ISO 3166-2 suffix as
 *  Natural Earth (a1/mx.json) has it ("MX-JAL"; Mexico City "MX-DIF"). */
export const MX_STATES = {
  '01': 'AGU', '02': 'BCN', '03': 'BCS', '04': 'CAM', '05': 'COA', '06': 'COL', '07': 'CHP', '08': 'CHH',
  '09': 'DIF', '10': 'DUR', '11': 'GUA', '12': 'GRO', '13': 'HID', '14': 'JAL', '15': 'MEX', '16': 'MIC',
  '17': 'MOR', '18': 'NAY', '19': 'NLE', '20': 'OAX', '21': 'PUE', '22': 'QUE', '23': 'ROO', '24': 'SLP',
  '25': 'SIN', '26': 'SON', '27': 'TAB', '28': 'TAM', '29': 'TLA', '30': 'VER', '31': 'YUC', '32': 'ZAC',
}

/** Two Oaxacan names are each two municipalities: INEGI's catalogue tells
 *  them apart by their district ("Dto."), as here. */
const SAME_NAME = { '20208': 'Dto. 08', '20209': 'Dto. 26', '20318': 'Dto. 22', '20319': 'Dto. 26' }

/** A municipality's name as the Marco Geoestadístico has it (NOMGEO: the
 *  official Spanish name, "San Pedro Tlaquepaque"), told apart where two in a
 *  state share it. */
export function mexicanName(cvegeo, nomgeo) {
  return SAME_NAME[cvegeo] ? `${nomgeo} (${SAME_NAME[cvegeo]})` : nomgeo
}

/** The level below a state: "MX-JAL" → "mx/m/JAL". */
export const mxStateKey = iso => `mx/m/${iso.slice(3)}`

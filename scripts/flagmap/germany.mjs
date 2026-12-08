// Flag Map: Germany below its states, from BKG's VG250 (common.mjs →
// vg250Dir; © GeoBasis-DE / BKG (2026), dl-de/by-2-0): what flags.mjs and
// geo.mjs share. germany.py cuts the shapes.
//
// The levels: a state (Natural Earth's, "DE-BY") → its districts, the Kreise
// and kreisfreie Städte ("de09162": "de" + the 5-digit Kreisschlüssel, file
// "de/k/BY") → a Kreis's municipalities ("de09184119": "de" + the 8-digit
// Amtlicher Gemeindeschlüssel, file "de/g/09184"), the gemeindefreie Gebiete
// (forests and lakes no municipality takes) among them. A kreisfreie Stadt is
// its own only municipality, so it's the last level (as a US county that is
// one city). Berlin and Hamburg are each one district and one municipality:
// the state is their last level (VG250 has no boroughs). Bremen is two
// districts, Bremen and Bremerhaven.

/** The states by VG250's two-digit key (SN_L) → ISO 3166-2 ("DE-BY") suffix. */
export const DE_STATES = {
  '01': 'SH', '02': 'HH', '03': 'NI', '04': 'HB', '05': 'NW', '06': 'HE', '07': 'RP', '08': 'BW',
  '09': 'BY', '10': 'SL', '11': 'BE', '12': 'BB', '13': 'MV', '14': 'SN', '15': 'ST', '16': 'TH',
}

/** A district's name as it's officially called: a kreisfreie Stadt or
 *  Stadtkreis by its own name ("Frankfurt am Main", "Halle (Saale)"); a
 *  Landkreis or Kreis with its kind ("Landkreis München", beside the city
 *  "München"; "Kreis Pinneberg"), unless its name says it already
 *  ("Rhein-Sieg-Kreis", "Region Hannover", "Regionalverband Saarbrücken").
 *  VG250's properties: GEN (name), BEZ (kind). */
export function germanDistrictName(p) {
  if (/^(Landkreis|Kreis)$/.test(p.BEZ) && !/kreis|region/i.test(p.GEN)) return `${p.BEZ} ${p.GEN}`
  return p.GEN
}

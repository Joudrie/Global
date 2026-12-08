# Flag Map: Germany's districts (Kreise and kreisfreie Städte) and
# municipalities (Gemeinden) from BKG's VG250 (common.mjs → vg250Dir;
# © GeoBasis-DE / BKG (2026), dl-de/by-2-0), fitted to the states as Flag Map
# draws them (a1/de.json: Natural Earth's, fitted to the Dutch and Swiss
# borders by conform.py), as conform.py fits OCHA's divisions to Natural
# Earth's outlines: so each level fills the area it opens from exactly, with
# no sliver of sea, and never crosses into a neighbour.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python germany.py <VG250 folder> <states.geojson> <out dir>
# <states.geojson>: the states as a1/de.json draws them, in longitude and
# latitude (props: id, "DE-BY"). Reads VG250_KRS and VG250_GEM (ETRS89 / UTM
# zone 32N), their land only (GF 4: VG250 also draws the Wadden Sea, the Bay
# of Kiel and Lake Constance as water, GF 2), each district and municipality
# in one piece (VG250 gives an exclave its own record).
#
# Natural Earth's borders between the states run about a kilometre from
# VG250's (1:10 million against 1:250,000). Each state's districts are cut to
# its shape, and what's left of the state (land VG250 gives a neighbouring
# state) goes to the nearest of its districts (each point of it to the
# district whose border is closest: a Voronoi split); each district's
# municipalities likewise to the district as fitted. Islands Natural Earth
# leaves out (Helgoland, the Halligen, Memmert) are kept as VG250 draws them:
# a part of a district or municipality wholly outside Germany's outline, in
# the North Sea or the Baltic (north of 53.3°N and west of 14.1°E, clear of
# every land border but Denmark's, which runs on land), stays.
#
# Writes <out dir>/districts.geojson (props: krs, the 5-digit Kreisschlüssel;
# gen, bez) and municipalities.geojson (props: ags, the 8-digit Amtlicher
# Gemeindeschlüssel; gen, bez; vwg, its Amt or other Verwaltungsgemeinschaft,
# where it's in one), in longitude and latitude, to six decimals.
# VG250 is drawn at 1:250,000: it is written unsimplified (geo.mjs simplifies
# each level for its zoom). Berlin's and Hamburg's one district each is
# written too; geo.mjs leaves them out.
import json
import math
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped

src, states_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)

# ETRS89 / UTM 32N → longitude and latitude: the inverse transverse Mercator
# (Krüger's series to n⁴, well under a millimetre here), on GRS 1980.
A, F = 6378137.0, 1 / 298.257222101
K0, E0, LON0 = 0.9996, 500000.0, math.radians(9.0)
N = F / (2 - F)
AA = A / (1 + N) * (1 + N ** 2 / 4 + N ** 4 / 64)
BETA = [N / 2 - 2 * N ** 2 / 3 + 37 * N ** 3 / 96 - N ** 4 / 360,
        N ** 2 / 48 + N ** 3 / 15 - 437 * N ** 4 / 1440,
        17 * N ** 3 / 480 - 37 * N ** 4 / 840,
        4397 * N ** 4 / 161280]
DELTA = [2 * N - 2 * N ** 2 / 3 - 2 * N ** 3 + 116 * N ** 4 / 45,
         7 * N ** 2 / 3 - 8 * N ** 3 / 5 - 227 * N ** 4 / 45,
         56 * N ** 3 / 15 - 136 * N ** 4 / 35,
         4279 * N ** 4 / 630]


def utm_inverse(xy):
    xi = xy[:, 1] / (K0 * AA)
    eta = (xy[:, 0] - E0) / (K0 * AA)
    xi1, eta1 = xi.copy(), eta.copy()
    for j, b in enumerate(BETA, start=1):
        xi1 -= b * numpy.sin(2 * j * xi) * numpy.cosh(2 * j * eta)
        eta1 -= b * numpy.cos(2 * j * xi) * numpy.sinh(2 * j * eta)
    chi = numpy.arcsin(numpy.sin(xi1) / numpy.cosh(eta1))
    lat = chi.copy()
    for j, d in enumerate(DELTA, start=1):
        lat += d * numpy.sin(2 * j * chi)
    lon = LON0 + numpy.arctan2(numpy.sinh(eta1), numpy.cos(xi1))
    return numpy.column_stack([numpy.degrees(lon), numpy.degrees(lat)])


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


STATES = {'01': 'SH', '02': 'HH', '03': 'NI', '04': 'HB', '05': 'NW', '06': 'HE', '07': 'RP', '08': 'BW',
          '09': 'BY', '10': 'SL', '11': 'BE', '12': 'BB', '13': 'MV', '14': 'SN', '15': 'ST', '16': 'TH'}
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by

with open(states_file) as fh:
    state_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(state_shape.values()))
shapely.prepare(outline)


def offshore(part):
    """A piece wholly outside Germany's outline, out in the North Sea or the Baltic."""
    c = part.centroid
    return c.y > 53.3 and c.x < 14.1 and not shapely.intersects(part, outline)


def read(layer):
    meta, _, wkb, f = pyogrio.raw.read(os.path.join(src, f'{layer}.shp'), encoding='utf-8')
    names = list(meta['fields'])
    col = {n: f[names.index(n)] for n in names}
    areas = {}  # key → { gen, bez, parts }
    for i in range(len(wkb)):
        if int(col['GF'][i]) != 4:
            continue
        a = areas.setdefault(col['AGS'][i], {'gen': col['GEN'][i], 'bez': col['BEZ'][i], 'ars': col['ARS'][i], 'parts': []})
        a['parts'].append(shapely.transform(shapely.from_wkb(wkb[i]), utm_inverse))
    return {k: {**a, 'shape': polys(shapely.make_valid(shapely.union_all(a['parts'])))} for k, a in areas.items()}


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness; offshore islands kept. Returns key → shape."""
    shapely.prepare(frame)
    cut = {k: polys(shapely.intersection(g, frame)) for k, g in members.items()}
    left = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
    if not left.is_empty and any(not g.is_empty for g in cut.values()):
        # Border points of the members near what's left, each labelled with its member.
        near = left.buffer(STEP * 10)
        pts, owner = [], []
        for k, g in cut.items():
            if g.is_empty or not g.intersects(near):
                continue
            ring = shapely.intersection(shapely.segmentize(g.boundary, STEP), near)
            coords = shapely.get_coordinates(ring)
            pts.extend(coords)
            owner.extend([k] * len(coords))
        if pts:
            pts = numpy.array(pts)
            uniq, idx = numpy.unique(numpy.round(pts, 7), axis=0, return_index=True)
            cells = shapely.get_parts(shapely.voronoi_polygons(shapely.MultiPoint(pts[idx]), extend_to=near.envelope.buffer(1), ordered=True))
            gained = {}
            for cell, i in zip(cells, idx):
                gained.setdefault(owner[i], []).append(cell)
            for k, cs in gained.items():
                piece = shapely.intersection(left, shapely.union_all(cs))
                if not piece.is_empty:
                    cut[k] = polys(shapely.union_all([cut[k], piece]))
    # A member Natural Earth's border leaves nothing of (two Thuringian villages
    # it puts in Saxony-Anhalt) keeps its own shape, inside Germany: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if not own.is_empty:
                cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
                cut[k] = own
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if offshore(p)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


districts = read('VG250_KRS')
municipalities = read('VG250_GEM')
print(f'germany: {len(districts)} districts, {len(municipalities)} municipalities', flush=True)
fitted_districts = {}
for st, name in STATES.items():
    members = {k: d['shape'] for k, d in districts.items() if k[:2] == st}
    fitted_districts.update(fit(state_shape[name], members))
fitted_munis = {}
for krs in sorted(fitted_districts):
    members = {k: m['shape'] for k, m in municipalities.items() if k[:5] == krs}
    # (The district's own offshore islands are its municipalities' too: fit() keeps those again.)
    fitted_munis.update(fit(fitted_districts[krs], members))


# Each municipality's Verwaltungsgemeinschaft (Amt, Verbandsgemeinde…), by the
# first nine digits of its regional key: what tells two of one name apart.
meta, _, _, f = pyogrio.raw.read(os.path.join(src, 'VG250_VWG.shp'), read_geometry=False, encoding='utf-8')
names = list(meta['fields'])
vwg = {a: f'{b} {g}' for a, b, g in zip(f[names.index('ARS')], f[names.index('BEZ')], f[names.index('GEN')])}


def save(name, key, areas, fitted):
    def props(k):
        a = areas[k]
        p = {key: k, 'gen': a['gen'], 'bez': a['bez']}
        if key == 'ags' and vwg.get(a['ars'][:9], '').split(' ')[0] in ('Amt', 'Verbandsgemeinde', 'Verwaltungsgemeinschaft', 'Samtgemeinde', 'Gemeindeverwaltungsverband', 'Verwaltungsverband'):
            p['vwg'] = vwg[a['ars'][:9]]
        return p
    feats = [{'type': 'Feature', 'properties': props(k), 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'germany: {name}: {len(feats)} of {len(areas)} ({len(areas) - len(feats)} wholly outside)', flush=True)


save('districts', 'krs', districts, fitted_districts)
save('municipalities', 'ags', municipalities, fitted_munis)

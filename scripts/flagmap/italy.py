# Flag Map: Italy's comuni from ISTAT's generalised boundaries (italy.mjs →
# itFiles; the edition of 1 January 2026, CC BY 4.0), fitted to the provinces
# as Flag Map draws them (a2/IT-*.json: Natural Earth's; the Aosta Valley's,
# a1/it.json's region), as germany.py fits VG250: so each province is its
# comuni's union, with no sliver, and never crosses into a neighbour.
#
# Run by geo.mjs (italy.mjs → itLevels; common.mjs → python) with the pinned shapely:
#   python italy.py <Com.shp> <ProvCM.shp> <provinces.geojson> <out dir>
# <Com.shp>: ISTAT's comuni (PRO_COM_T: the six-digit code; COD_PROV: the
# province's ISTAT code), <ProvCM.shp>: its provinces (COD_PROV, SIGLA), both
# in WGS 84 / UTM 32N (EPSG:32632). <provinces.geojson>: the provinces as the
# map draws them, in longitude and latitude (props: id, "IT-MI").
#
# Natural Earth's borders between the provinces run up to a few kilometres
# from ISTAT's (1:10 million). Each province's comuni are cut to its shape,
# and what's left of it (land ISTAT gives a neighbouring province, or sea
# Natural Earth's coast takes in) goes to the nearest of its comuni (each
# point of it to the comune whose border is closest: a Voronoi split; a piece
# no border point reaches, whole to the nearest comune). A comune Natural
# Earth's border leaves nothing of keeps its own shape; an island or islet
# Natural Earth doesn't draw at all (Linosa, the Tremiti, Campione d'Italia's
# enclave in Switzerland) is kept as ISTAT draws it.
#
# Writes <out dir>/comuni.geojson (props: code, the six-digit PRO_COM_T;
# sigla, its province's), in longitude and latitude, to six decimals,
# unsimplified (geo.mjs simplifies each level for its zoom).
import json
import math
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by

com_file, prov_file, provinces_file, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(out, exist_ok=True)

# WGS 84 / UTM 32N → longitude and latitude: the inverse transverse Mercator
# (Krüger's series to n⁴, well under a millimetre here), on WGS 84.
A, F = 6378137.0, 1 / 298.257223563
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


def fields(path):
    meta, _, wkb, f = pyogrio.raw.read(path, encoding='utf-8')
    names = list(meta['fields'])
    return {n: f[names.index(n)] for n in names}, wkb


cols, _ = fields(prov_file)
sigla_of = {str(int(c)): str(s).strip() for c, s in zip(cols['COD_PROV'], cols['SIGLA'])}
cols, wkb = fields(com_file)
comuni = {}  # code → { sigla, shape }
for i in range(len(wkb)):
    code = str(cols['PRO_COM_T'][i]).strip()
    g = shapely.transform(shapely.from_wkb(wkb[i]), utm_inverse)
    comuni[code] = {'sigla': sigla_of[str(int(cols['COD_PROV'][i]))], 'shape': polys(shapely.make_valid(g))}

with open(provinces_file) as fh:
    province_shape = {f['properties']['id'][3:]: polys(shapely.make_valid(shape(f['geometry']))) for f in json.load(fh)['features']}
outline = shapely.union_all(list(province_shape.values()))
shapely.prepare(outline)
missing = sorted(set(c['sigla'] for c in comuni.values()) - set(province_shape))
if missing:
    raise SystemExit(f'italy: no outline on the map for the provinces {missing}')
print(f'italy: {len(comuni)} comuni in {len(province_shape)} provinces', flush=True)


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness; islands the map doesn't draw kept. Returns key → shape."""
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
        # What no border point reached goes whole to the nearest member.
        rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
        keys = [k for k, g in cut.items() if not g.is_empty]
        tree = shapely.STRtree([cut[k] for k in keys])
        gained = {}
        for part in shapely.get_parts(rest):
            if part.area >= SPECK * 100:
                gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
        for k, parts in gained.items():
            cut[k] = polys(shapely.union_all([cut[k], *parts]))
    # A member Natural Earth's border leaves nothing of keeps its own shape,
    # inside Italy: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
    # An island (or an exclave) Natural Earth doesn't draw at all: as ISTAT draws it.
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if not shapely.intersects(p, outline)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


fitted = {}
low = []
for sigla in sorted(province_shape):
    members = {k: c['shape'] for k, c in comuni.items() if c['sigla'] == sigla}
    frame = province_shape[sigla]
    for k, g in members.items():
        share = shapely.intersection(g, frame).area / g.area if g.area else 1
        if share < 0.5:
            low.append((sigla, k, round(share, 2)))
    fitted.update(fit(frame, members) if len(members) > 1 else {k: frame for k in members})
print(f'italy: {len(low)} comuni less than half inside their province as the map draws it', flush=True)
for s in low:
    print('  ', *s, flush=True)

feats = [{'type': 'Feature', 'properties': {'code': k, 'sigla': comuni[k]['sigla']}, 'geometry': mapping(g)}
         for k, g in sorted(fitted.items()) if not g.is_empty]
with open(os.path.join(out, 'comuni.geojson'), 'w') as fh:
    json.dump({'type': 'FeatureCollection', 'features': feats}, fh)
print(f'italy: comuni: {len(feats)} of {len(comuni)}', flush=True)
if len(feats) != len(comuni):
    raise SystemExit(f'italy: {len(comuni) - len(feats)} comuni lost')

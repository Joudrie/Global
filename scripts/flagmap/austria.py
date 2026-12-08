# Flag Map: Austria's districts (politische Bezirke and Statutarstädte, and
# Vienna's 23 Gemeindebezirke) and municipalities (Gemeinden) from Statistik
# Austria's generalised boundaries (austria.mjs → atFiles; the edition of
# 1 January 2026, CC BY 4.0), fitted to the states as Flag Map draws them
# (a1/at.json: Natural Earth's, fitted to its neighbours by conform.py), as
# germany.py fits VG250: so each level fills the area it opens from exactly,
# with no sliver, and never crosses into a neighbour.
#
# Run by geo.mjs (austria.mjs → atLevels; common.mjs → python) with the pinned shapely:
#   python austria.py <GEM.shp> <POLBEZ.shp> <states.geojson> <out dir>
# <GEM.shp>, <POLBEZ.shp>: Statistik Austria's municipalities (g_id: the
# five-digit Gemeindekennziffer; g_name) and districts (g_id: the three-digit
# Bezirkskennziffer; Vienna whole, "900", and its 23 Bezirke, "901" to "923"),
# in MGI / Austria Lambert (EPSG:31287). <states.geojson>: the states as
# a1/at.json draws them, in longitude and latitude (props: id, "AT-3").
#
# Natural Earth's borders between the states run up to a few kilometres from
# Statistik Austria's (1:10 million). Each state's districts are cut to its
# shape, and what's left of the state (land Statistik Austria gives a
# neighbouring state, or a neighbouring country Natural Earth draws a little
# short of) goes to the nearest of its districts (each point of it to the
# district whose border is closest: a Voronoi split; a piece no border point
# reaches, whole to the nearest district); each district's municipalities
# likewise to the district as fitted. Austria has no sea, so no islands.
#
# Writes <out dir>/districts.geojson (props: bkz, the three-digit
# Bezirkskennziffer; name, Statistik Austria's) and municipalities.geojson
# (props: gkz, the five-digit Gemeindekennziffer; name; bkz, its district's),
# in longitude and latitude, to six decimals, unsimplified (geo.mjs simplifies
# each level for its zoom). Vienna is its Bezirke ("901" to "923"), not "900";
# its Bezirke are not written again as municipalities. Each municipality's
# district is the one its land lies in, which is the one its code names
# (checked: the build stops if not).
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

gem_file, bez_file, states_file, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(out, exist_ok=True)

# MGI / Austria Lambert (EPSG:31287) → longitude and latitude on WGS 84:
# the inverse Lambert conformal conic on Bessel 1841 (Snyder, "Map
# Projections: A Working Manual", 15-1 to 15-11), then MGI to WGS 84 by the
# seven-parameter Helmert transformation the files' .prj gives (TOWGS84,
# position vector), good to a few metres: far finer than the map.
A_B, RF_B = 6377397.155, 299.1528128
A_W, RF_W = 6378137.0, 298.257223563
LAT1, LAT2, LAT0, LON0 = 49.0, 46.0, 47.5, 13.333333333333334
X0, Y0 = 400000.0, 400000.0
TOWGS84 = (601.705, 84.263, 485.227, 4.7354, 1.3145, 5.393, -2.3887)


def lcc_inverse(xy):
    rad = math.pi / 180
    f = 1 / RF_B
    e = math.sqrt(2 * f - f * f)
    m = lambda p: math.cos(p) / math.sqrt(1 - e * e * math.sin(p) ** 2)
    t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    p1, p2 = LAT1 * rad, LAT2 * rad
    n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2)))
    F = m(p1) / (n * t(p1) ** n)
    rho0 = A_B * F * t(LAT0 * rad) ** n
    dx = xy[:, 0] - X0
    dy = rho0 - (xy[:, 1] - Y0)
    rho = numpy.sign(n) * numpy.hypot(dx, dy)
    theta = numpy.arctan2(numpy.sign(n) * dx, numpy.sign(n) * dy)
    tt = (rho / (A_B * F)) ** (1 / n)
    phi = math.pi / 2 - 2 * numpy.arctan(tt)
    for _ in range(15):
        es = e * numpy.sin(phi)
        phi = math.pi / 2 - 2 * numpy.arctan(tt * ((1 - es) / (1 + es)) ** (e / 2))
    return theta / n + LON0 * rad, phi


def to_ecef(lon, lat, a, rf):
    f = 1 / rf
    e2 = 2 * f - f * f
    nu = a / numpy.sqrt(1 - e2 * numpy.sin(lat) ** 2)
    return (nu * numpy.cos(lat) * numpy.cos(lon), nu * numpy.cos(lat) * numpy.sin(lon), nu * (1 - e2) * numpy.sin(lat))


def from_ecef(x, y, z, a, rf):
    f = 1 / rf
    e2 = 2 * f - f * f
    lon = numpy.arctan2(y, x)
    p = numpy.hypot(x, y)
    lat = numpy.arctan2(z, p * (1 - e2))
    for _ in range(6):
        nu = a / numpy.sqrt(1 - e2 * numpy.sin(lat) ** 2)
        lat = numpy.arctan2(z + e2 * nu * numpy.sin(lat), p)
    return lon, lat


def mgi_to_wgs84(xy):
    lon, lat = lcc_inverse(xy)
    x, y, z = to_ecef(lon, lat, A_B, RF_B)
    tx, ty, tz, rx, ry, rz, ds = TOWGS84
    s = 1 + ds * 1e-6
    sec = math.pi / 180 / 3600
    rx, ry, rz = rx * sec, ry * sec, rz * sec
    # Position vector rotation (as WKT's TOWGS84 means it).
    x2 = tx + s * (x - rz * y + ry * z)
    y2 = ty + s * (rz * x + y - rx * z)
    z2 = tz + s * (-ry * x + rx * y + z)
    lon, lat = from_ecef(x2, y2, z2, A_W, RF_W)
    return numpy.column_stack([numpy.degrees(lon), numpy.degrees(lat)])


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def read(path):
    meta, _, wkb, f = pyogrio.raw.read(path, encoding='utf-8')
    names = list(meta['fields'])
    ids, labels = f[names.index('g_id')], f[names.index('g_name')]
    out = {}
    for i in range(len(wkb)):
        g = shapely.transform(shapely.from_wkb(wkb[i]), mgi_to_wgs84)
        out[str(ids[i])] = {'name': str(labels[i]), 'shape': polys(shapely.make_valid(g))}
    return out


with open(states_file) as fh:
    state_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(state_shape.values()))
shapely.prepare(outline)


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness. Returns key → shape."""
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
    # inside Austria: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


districts = {k: d for k, d in read(bez_file).items() if k != '900'}
municipalities = {k: m for k, m in read(gem_file).items() if not k.startswith('9')}
print(f'austria: {len(districts)} districts, {len(municipalities)} municipalities', flush=True)

# Each municipality lies in the district its code names.
tree = shapely.STRtree([d['shape'] for d in districts.values()])
dkeys = list(districts)
for k, m in municipalities.items():
    hits = [dkeys[i] for i in tree.query(shapely.point_on_surface(m['shape']), predicate='within')]
    if hits != [k[:3]]:
        raise SystemExit(f'austria: municipality {k} ({m["name"]}) lies in {hits}, not {k[:3]}')

fitted_districts = {}
for st in sorted(state_shape):
    members = {k: d['shape'] for k, d in districts.items() if k[0] == st}
    fitted_districts.update(fit(state_shape[st], members))
    print(f'austria: AT-{st} {len(members)} districts', flush=True)
fitted_munis = {}
for bkz in sorted(fitted_districts):
    members = {k: m['shape'] for k, m in municipalities.items() if k[:3] == bkz}
    if len(members) > 1:
        fitted_munis.update(fit(fitted_districts[bkz], members))
    else:
        fitted_munis.update({k: fitted_districts[bkz] for k in members})


def save(name, key, areas, fitted, extra=lambda k: {}):
    feats = [{'type': 'Feature', 'properties': {key: k, 'name': areas[k]['name'], **extra(k)}, 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'austria: {name}: {len(feats)} of {len(areas)}', flush=True)
    if len(feats) != len(areas):
        raise SystemExit(f'austria: {len(areas) - len(feats)} {name} lost')


save('districts', 'bkz', districts, fitted_districts)
save('municipalities', 'gkz', municipalities, fitted_munis, lambda k: {'bkz': k[:3]})

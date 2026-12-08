# Flag Map: Czechia's districts (okresy) and municipalities (obce), and
# Prague's 57 městské části, from ČÚZK's RÚIAN (czechia.mjs → czFiles; CC BY
# 4.0), fitted to the kraje as Flag Map draws them (a1/cz.json: Natural
# Earth's, fitted to its neighbours by conform.py), as austria.py fits
# Statistik Austria's: so each level fills the area it opens from exactly,
# with no sliver, and never crosses into a neighbour.
#
# Run by geo.mjs (czechia.mjs → czLevels; common.mjs → python) with the pinned shapely:
#   python czechia.py <OKRESY_P.shp> <OBCE_P.shp> <VO_P.shp> <okres-kraj.json> <kraje.geojson> <out dir>
# The shapefiles: RÚIAN's okresy (KOD, the four-digit okres code; Prague's
# territory, "9999", is left out), obce (KOD, the six-digit obec code;
# OKRES_KOD) and voting districts (VO_P: OBEC_KOD, MOMC_KOD), in S-JTSK /
# Krovak East North (EPSG:5514), their names in windows-1250 (the .cpg's).
# The state-wide file has no layer of Prague's městské části: each is the
# union of its voting districts, which RÚIAN draws inside it.
# <okres-kraj.json>: each okres's kraj ({"3301": "JC"}). <kraje.geojson>:
# the kraje as a1/cz.json draws them, in longitude and latitude (props: id,
# "CZ-JC").
#
# Natural Earth's borders between the kraje run up to a few kilometres from
# RÚIAN's (1:10 million). Each kraj's okresy are cut to its shape, and what's
# left of the kraj goes to the nearest of its okresy (each point of it to the
# okres whose border is closest: a Voronoi split; a piece no border point
# reaches, whole to the nearest okres); each okres's obce likewise to the okres
# as fitted. Prague is one okres: the kraj's okresy there are its městské
# části. Czechia has no sea, so no islands.
#
# Writes <out dir>/okresy.geojson (props: kod), obce.geojson (props: kod;
# okres, its okres's code) and momc.geojson (props: kod), in
# longitude and latitude, to six decimals, unsimplified (geo.mjs simplifies
# each level for its zoom). And, for a kraj's own file (where its okresy have
# no flags and their obce's flags show through), the same obce simplified as
# one coverage, ~250 m, the kraj's outline kept (obce-coarse.geojson), and
# each okres as the union of its (okresy-coarse.geojson): a thousand obce
# drawn at full detail would make a kraj's file megabytes. Each obec's okres is the one its land lies in,
# which is the one RÚIAN names (checked: the build stops if not).
import json
import math
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

COARSE = 0.003  # degrees (about 250 m): the obce as a kraj's file draws them
SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by
PRAHA_OKRES, PRAHA_OBEC = '9999', '554782'

okres_file, obec_file, vo_file, kraj_of_file, kraje_file, out = sys.argv[1:7]
os.makedirs(out, exist_ok=True)

# S-JTSK / Krovak East North (EPSG:5514) → longitude and latitude on WGS 84:
# the inverse Krovak (EPSG Guidance Note 7-2, method 9819; checked against its
# worked example) on Bessel 1841, then S-JTSK to WGS 84 by ČÚZK's
# seven-parameter Helmert transformation (position vector, as PROJ's
# +towgs84 for EPSG:5514; the files' .prj gives none), good to a metre or
# two: far finer than the map.
A_B, RF_B = 6377397.155, 299.1528128
A_W, RF_W = 6378137.0, 298.257223563
LATC, LON0, ALPHA_C, LATP, KP = 49.5, 24 + 50 / 60, 30 + 17 / 60 + 17.30311 / 3600, 78.5, 0.9999
TOWGS84 = (570.8, 85.7, 462.8, 4.998, 1.587, 5.261, 3.56)


def krovak_inverse(xy):
    rad = math.pi / 180
    f = 1 / RF_B
    e2 = 2 * f - f * f
    e = math.sqrt(e2)
    pc, ac, pp = LATC * rad, ALPHA_C * rad, LATP * rad
    A = A_B * math.sqrt(1 - e2) / (1 - e2 * math.sin(pc) ** 2)
    B = math.sqrt(1 + e2 * math.cos(pc) ** 4 / (1 - e2))
    g0 = math.asin(math.sin(pc) / B)
    t0 = math.tan(math.pi / 4 + g0 / 2) * ((1 + e * math.sin(pc)) / (1 - e * math.sin(pc))) ** (e * B / 2) / math.tan(math.pi / 4 + pc / 2) ** B
    n = math.sin(pp)
    r0 = KP * A / math.tan(pp)
    xs, ys = -xy[:, 1], -xy[:, 0]  # east, north → southing, westing
    r = numpy.hypot(xs, ys)
    D = numpy.arctan2(ys, xs) / n
    T = 2 * (numpy.arctan((r0 / r) ** (1 / n) * math.tan(math.pi / 4 + pp / 2)) - math.pi / 4)
    U = numpy.arcsin(math.cos(ac) * numpy.sin(T) - math.sin(ac) * numpy.cos(T) * numpy.cos(D))
    V = numpy.arcsin(numpy.cos(T) * numpy.sin(D) / numpy.cos(U))
    phi = U.copy()
    for _ in range(10):
        es = e * numpy.sin(phi)
        phi = 2 * (numpy.arctan(t0 ** (-1 / B) * numpy.tan(U / 2 + math.pi / 4) ** (1 / B) * ((1 + es) / (1 - es)) ** (e / 2)) - math.pi / 4)
    return LON0 * rad - V / B, phi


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


def sjtsk_to_wgs84(xy):
    tx, ty, tz, rx, ry, rz, ds = TOWGS84
    s = 1 + ds * 1e-6
    sec = math.pi / 180 / 3600
    rx, ry, rz = rx * sec, ry * sec, rz * sec
    lon, lat = krovak_inverse(xy)
    x, y, z = to_ecef(lon, lat, A_B, RF_B)
    # Position vector rotation.
    x2 = tx + s * (x - rz * y + ry * z)
    y2 = ty + s * (rz * x + y - rx * z)
    z2 = tz + s * (-ry * x + rx * y + z)
    lon, lat = from_ecef(x2, y2, z2, A_W, RF_W)
    return numpy.column_stack([numpy.degrees(lon), numpy.degrees(lat)])


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def read(path, fields, keep=lambda row: True):
    """A layer's rows that `keep` keeps: [(row, shape)], in longitude and latitude."""
    meta, _, wkb, f = pyogrio.raw.read(path, columns=list(fields))  # (the .cpg's encoding: windows-1250)
    names = list(meta['fields'])
    out = []
    for i in range(len(wkb)):
        row = {n: str(f[names.index(n)][i]).strip() for n in fields}
        if not keep(row) or wkb[i] is None:
            continue
        g = shapely.transform(shapely.from_wkb(wkb[i]), sjtsk_to_wgs84)
        out.append((row, polys(shapely.make_valid(g))))
    return out


with open(kraje_file) as fh:
    kraj_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
with open(kraj_of_file) as fh:
    kraj_of = json.load(fh)
outline = shapely.union_all(list(kraj_shape.values()))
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
    # inside Czechia: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


okresy = {r['KOD']: {'shape': g} for r, g in read(okres_file, ['KOD'], lambda r: r['KOD'] != PRAHA_OKRES)}
obce = {r['KOD']: {'shape': g, 'OKRES_KOD': r['OKRES_KOD']} for r, g in read(obec_file, ['KOD', 'OKRES_KOD'], lambda r: r['OKRES_KOD'] != PRAHA_OKRES)}
parts = {}
for r, g in read(vo_file, ['OBEC_KOD', 'MOMC_KOD'], lambda r: r['OBEC_KOD'] == PRAHA_OBEC):
    parts.setdefault(r['MOMC_KOD'], []).append(g)
momc = {k: {'shape': polys(shapely.make_valid(shapely.union_all(gs).buffer(0)))} for k, gs in parts.items()}
print(f'czechia: {len(okresy)} okresy, {len(obce)} obce, {len(momc)} městské části of Prague', flush=True)

# Each obec lies in the okres RÚIAN names.
tree = shapely.STRtree([d['shape'] for d in okresy.values()])
okeys = list(okresy)
for k, m in obce.items():
    hits = [okeys[i] for i in tree.query(shapely.point_on_surface(m['shape']), predicate='within')]
    if hits != [m['OKRES_KOD']]:
        raise SystemExit(f'czechia: obec {k} lies in {hits}, not {m["OKRES_KOD"]}')

fitted_okresy = {}
for kraj in sorted(kraj_shape):
    if kraj == 'PR':
        continue
    members = {k: d['shape'] for k, d in okresy.items() if kraj_of[k] == kraj}
    fitted_okresy.update(fit(kraj_shape[kraj], members))
    print(f'czechia: CZ-{kraj} {len(members)} okresy', flush=True)
fitted_momc = fit(kraj_shape['PR'], {k: m['shape'] for k, m in momc.items()})
fitted_obce = {}
for okres in sorted(fitted_okresy):
    members = {k: m['shape'] for k, m in obce.items() if m['OKRES_KOD'] == okres}
    if len(members) > 1:
        fitted_obce.update(fit(fitted_okresy[okres], members))
    else:
        fitted_obce.update({k: fitted_okresy[okres] for k in members})


def save(name, areas, fitted, extra=lambda k: {}):
    feats = [{'type': 'Feature', 'properties': {'kod': k, **extra(k)}, 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh)
    print(f'czechia: {name}: {len(feats)} of {len(areas)}', flush=True)
    if len(feats) != len(areas):
        raise SystemExit(f'czechia: {len(areas) - len(feats)} {name} lost')


save('okresy', okresy, fitted_okresy)
save('obce', obce, fitted_obce, lambda k: {'okres': obce[k]['OKRES_KOD']})
save('momc', momc, fitted_momc)

# The kraj's file's obce and okresy, coarse (see above): simplified together,
# so neighbours still meet, and the kraj's outline as it is. The fit leaves
# neighbours' shared borders a hair apart in places (each cut on its own), so
# the obce are first remade from the faces their borders, noded together,
# enclose: a face goes to the obec it lies in (a sliver between two, to the
# one it overlaps most). Then every border is one line, shared.
def coverage(gs):
    lines = shapely.union_all([g.boundary for g in gs])
    faces = list(shapely.get_parts(shapely.polygonize(shapely.get_parts(lines))))
    tree = shapely.STRtree(gs)
    owner = {}
    for a, b in zip(*tree.query(shapely.point_on_surface(faces), predicate='within')):
        owner.setdefault(int(a), int(b))
    parts = {}
    for i, f in enumerate(faces):
        if i not in owner:
            near = tree.query(f, predicate='intersects')
            if not len(near):
                continue
            owner[i] = int(max(near, key=lambda j: shapely.intersection(f, gs[j]).area))
        parts.setdefault(owner[i], []).append(f)
    return [shapely.coverage_union_all(parts[i]) if i in parts else gs[i] for i in range(len(gs))]


coarse_obce, coarse_okresy = {}, {}
for kraj in sorted(kraj_shape):
    if kraj == 'PR':
        continue
    keys = sorted(k for k in fitted_obce if kraj_of[obce[k]['OKRES_KOD']] == kraj)
    clean = coverage([fitted_obce[k] for k in keys])
    simple = shapely.coverage_simplify(clean, COARSE, simplify_boundary=False)
    per = {}
    for k, g in zip(keys, simple):
        g = polys(g)
        coarse_obce[k] = g if not g.is_empty else fitted_obce[k]
        per.setdefault(obce[k]['OKRES_KOD'], []).append(coarse_obce[k])
    for okres, gs in per.items():
        coarse_okresy[okres] = polys(shapely.coverage_union_all(gs))
    print(f'czechia: CZ-{kraj} coarse: {sum(len(shapely.get_coordinates(g)) for g in simple)} points', flush=True)
save('obce-coarse', obce, coarse_obce, lambda k: {'okres': obce[k]['OKRES_KOD']})
save('okresy-coarse', okresy, coarse_okresy)

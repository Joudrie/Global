# Flag Map: Belgium's provinces and the Brussels-Capital Region, its 43
# arrondissements and 565 municipalities (as of the mergers of 1 January
# 2025), from Statbel's statistical sectors (belgium.mjs → statbelDir;
# © Statbel, CC BY 4.0), each level the union of its sectors, fitted to
# Belgium as Flag Map draws it (a1/be.json's outline: Natural Earth's, fitted to
# the Dutch border by conform.py), as germany.py fits VG250's districts and
# municipalities: so each level fills the area it opens from exactly, with no
# sliver of sea, and never crosses into a neighbour.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python belgium.py <Statbel folder> <outline.geojson> <out dir>
#   python belgium.py --list <Statbel folder> <out.json>
# <outline.geojson>: Belgium as a1/be.json draws it, in longitude and latitude.
#
# Statbel's sectors are in ETRS89 / Belgian Lambert 2008 (EPSG:3812), read with
# the inverse Lambert conformal conic on GRS 1980 (no datum shift: ETRS89).
# Codes are the NIS (INS) codes: a municipality's five digits ("11002":
# Antwerpen), an arrondissement's two and "000" ("11000"), a province's
# ("10000", "20001": Flemish Brabant, "20002": Walloon Brabant); the
# Brussels-Capital Region ("04000") has no province, and is one arrondissement
# ("21000").
#
# The municipalities are cut to Belgium's outline, and what's left of it (land
# Statbel's border gives a neighbour, or sea Natural Earth draws as land) goes
# to the nearest of them (a Voronoi split of the border points); each
# arrondissement is the union of its municipalities as fitted, each province
# and the region of its arrondissements, so the levels share their borders
# point for point, and each fills the area it opens from. Belgium has no islands: a piece of a
# municipality wholly outside the outline (Baarle-Hertog's enclaves in the
# Netherlands, which Natural Earth doesn't draw) is left out.
#
# Writes <out dir>/provinces.geojson (props: nis), arrondissements.geojson
# (props: nis) and municipalities.geojson (props: nis), in longitude and
# latitude, to six decimals, unsimplified (geo.mjs simplifies each level for its zoom).
# --list writes { "m": { NIS: [nl, fr, de, arrondissement] }, "a": { NIS: [nl, fr, province] } }
# for flags.mjs and geo.mjs (a province's code is null for the Brussels-Capital Region's).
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
FILE = 'sh_statbel_statistical_sectors_3812_20260101.shp'
BRUSSELS = '04000'

# ETRS89 / Belgian Lambert 2008 (EPSG:3812) → longitude and latitude.
A, F = 6378137.0, 1 / 298.257222101
E = math.sqrt(F * (2 - F))
LAT1, LAT2, LAT0, LON0 = map(math.radians, (49 + 50 / 60, 51 + 10 / 60, 50 + 47 / 60 + 52.134 / 3600, 4 + 21 / 60 + 33.177 / 3600))
X0, Y0 = 649328.0, 665262.0


def _m(p):
    return math.cos(p) / math.sqrt(1 - (E * math.sin(p)) ** 2)


def _t(p):
    return math.tan(math.pi / 4 - p / 2) / ((1 - E * math.sin(p)) / (1 + E * math.sin(p))) ** (E / 2)


NN = (math.log(_m(LAT1)) - math.log(_m(LAT2))) / (math.log(_t(LAT1)) - math.log(_t(LAT2)))
FF = _m(LAT1) / (NN * _t(LAT1) ** NN)
RHO0 = A * FF * _t(LAT0) ** NN


def lambert_inverse(xy):
    dx, dy = xy[:, 0] - X0, RHO0 - (xy[:, 1] - Y0)
    rho = numpy.hypot(dx, dy)
    theta = numpy.arctan2(dx, dy)
    t = (rho / (A * FF)) ** (1 / NN)
    phi = math.pi / 2 - 2 * numpy.arctan(t)
    for _ in range(12):
        es = E * numpy.sin(phi)
        phi = math.pi / 2 - 2 * numpy.arctan(t * ((1 - es) / (1 + es)) ** (E / 2))
    return numpy.column_stack([numpy.degrees(theta / NN + LON0), numpy.degrees(phi)])


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def read(src, geometry=True):
    meta, _, wkb, f = pyogrio.raw.read(os.path.join(src, FILE), read_geometry=geometry, encoding='utf-8')
    names = list(meta['fields'])
    col = {n: f[names.index(n)] for n in names}
    return col, wkb


def places(col):
    m, a = {}, {}
    for i in range(len(col['CNIS5_2026'])):
        nis, arr = str(col['CNIS5_2026'][i]), str(col['CNIS_ARRD_'][i])
        m[nis] = [col['T_MUN_NL'][i], col['T_MUN_FR'][i], col['T_MUN_DE'][i], arr]
        prov = col['CNIS_PROVI'][i]
        a[arr] = [col['T_ARRD_NL'][i], col['T_ARRD_FR'][i], str(prov) if prov else None]
    return {'m': dict(sorted(m.items())), 'a': dict(sorted(a.items()))}


if sys.argv[1] == '--list':
    src, out_file = sys.argv[2], sys.argv[3]
    p = places(read(src, geometry=False)[0])
    with open(out_file, 'w') as fh:
        json.dump(p, fh, ensure_ascii=False)
    print(f'belgium: {len(p["m"])} municipalities, {len(p["a"])} arrondissements', flush=True)
    sys.exit(0)

src, outline_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
with open(outline_file) as fh:
    outline = shapely.union_all([shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']])
# (Belgium has no holes: a gap left where an area was dropped is filled.)
outline = polys(shapely.MultiPolygon([shapely.Polygon(p.exterior) for p in shapely.get_parts(polys(outline))]))
shapely.prepare(outline)


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness (portugal.py's fit, without islands). Returns key → shape."""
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
    if not left.is_empty and any(not g.is_empty for g in cut.values()):
        rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
        keys = [k for k, g in cut.items() if not g.is_empty]
        tree = shapely.STRtree([cut[k] for k in keys])
        gained = {}
        for part in shapely.get_parts(rest):
            if part.area >= SPECK * 100:
                gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
        for k, parts in gained.items():
            cut[k] = polys(shapely.union_all([cut[k], *parts]))
    # A member the frame leaves next to nothing of takes the strip of the frame
    # nearest it (portugal.py): no place is lost or left a sliver.
    want = {k: min(g.area / 2, frame.area / len(members) / 2) for k, g in members.items()}
    granted = set()
    for _ in range(2 * len(members)):
        short = sorted((k for k in members if cut[k].area < want[k] / 4 and k not in granted), key=lambda k: -members[k].area)
        if not short:
            break
        k = short[0]
        g = members[k]
        granted.add(k)
        reach = shapely.distance(g, frame) + max(STEP, math.sqrt(g.area) / 4)
        for _ in range(8):
            piece = polys(shapely.difference(shapely.intersection(frame, g.buffer(reach)), shapely.union_all([cut[j] for j in granted if j != k] or [shapely.Point()])))
            if piece.area >= want[k]:
                break
            reach *= 1.5
        if piece.is_empty:
            continue
        cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, piece))) for j, h in cut.items()}
        cut[k] = polys(shapely.union_all([cut[k], piece]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


col, wkb = read(src)
p = places(col)
# Each sector, in longitude and latitude, gathered by municipality; each
# municipality the union of its sectors, each arrondissement and province of its municipalities.
sectors = {}
for i in range(len(wkb)):
    sectors.setdefault(str(col['CNIS5_2026'][i]), []).append(shapely.transform(shapely.from_wkb(wkb[i]), lambert_inverse))
munis = {k: polys(shapely.make_valid(shapely.union_all(v))) for k, v in sectors.items()}
arrs = sorted(p['a'])
province_of = {a: v[2] or BRUSSELS for a, v in p['a'].items()}
provs = sorted(set(province_of.values()))
print(f'belgium: {len(munis)} municipalities, {len(arrs)} arrondissements, {len(provs)} provinces and the region', flush=True)

# The municipalities are fitted to Belgium's outline all at once, so two
# neighbours keep Statbel's one shared border, point for point; each
# arrondissement is then the union of its municipalities, and each province (and
# the region) of its arrondissements: every level's borders are the next one's,
# exactly (a province's file shows its flagged municipalities through its
# arrondissements without a sliver between them).
fitted_munis = fit(outline, munis)
fitted_arrs = {a: polys(shapely.set_precision(shapely.union_all([g for k, g in fitted_munis.items() if p['m'][k][3] == a]), 1e-6)) for a in arrs}
fitted_provs = {q: polys(shapely.set_precision(shapely.union_all([g for a, g in fitted_arrs.items() if province_of[a] == q]), 1e-6)) for q in provs}


def save(name, fitted, total):
    feats = [{'type': 'Feature', 'properties': {'nis': k}, 'geometry': mapping(g)} for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh)
    print(f'belgium: {name}: {len(feats)} of {total} written', flush=True)
    if len(feats) != total:
        raise SystemExit(f'belgium: {name}: {total - len(feats)} left nothing inside Belgium')


save('provinces', fitted_provs, len(provs))
save('arrondissements', fitted_arrs, len(arrs))
save('municipalities', fitted_munis, len(munis))

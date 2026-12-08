# Flag Map: Colombia's municipalities, from IGAC's limits of its territorial
# entities (colombia.mjs → igacFile; CC BY 4.0) and, for the 18 áreas no
# municipalizadas IGAC doesn't draw, DANE's as geoBoundaries' COL ADM2 has
# them (colombia.mjs → gbFile; CC BY 4.0), fitted to the departments as Flag
# Map draws them (a1/co.json: Natural Earth's, fitted to its neighbours by
# conform.py), as mexico.py fits INEGI's: so the level fills the department it
# opens from exactly, with no sliver of sea, and never crosses into a
# neighbour.
#
# Run by geo.mjs (colombia.mjs → coLevels; common.mjs → python) with the pinned shapely:
#   python colombia.py <igac.geojson> <geoBoundaries.geojson> <departments.geojson> <config.json> <out dir>
# <igac.geojson>: IGAC's municipalities (props: MpCodigo, the five-digit DANE
# code; "00000" is the area in litigation between Cauca and Huila, no
# municipality's, left out). <geoBoundaries.geojson>: COL ADM2 (props:
# shapeName). <departments.geojson>: the departments as a1/co.json draws them,
# in longitude and latitude (props: id, "CO-ANT"). <config.json>:
# { departments: DANE's department code → its id on the map, anm: an área no
# municipalizada's code → its name in geoBoundaries }.
#
# An área no municipalizada is geoBoundaries' shape less IGAC's
# municipalities (it is the land they don't cover). Natural Earth's borders
# between the departments run up to a few kilometres from IGAC's (1:10
# million against IGAC's 1:100,000). Each department's municipalities are cut
# to its shape, and what's left of the department (land IGAC gives a
# neighbouring department, or sea Natural Earth draws as land) goes to the
# nearest of its municipalities (each point of it to the municipality whose
# border is closest: a Voronoi split; what no border point reaches, whole to
# the nearest one). Islands Natural Earth leaves out are kept as IGAC draws
# them: a part of a municipality wholly outside Colombia's outline.
#
# Writes <out dir>/municipalities.geojson (props: code, the five-digit DANE
# code), in longitude and latitude, to six decimals, unsimplified (geo.mjs
# simplifies it for its zoom). Each municipality's department is the one its
# land lies in, which is the one its code names (checked: the build stops if not).
import json
import os
import sys
import unicodedata
import numpy
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.004  # degrees (about 400 m): the spacing of border points the Voronoi split goes by

igac_file, gb_file, depts_file, config_file, out = sys.argv[1:6]
os.makedirs(out, exist_ok=True)
with open(config_file) as fh:
    config = json.load(fh)
DEPTS = config['departments']
ANM = config['anm']


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


with open(depts_file) as fh:
    dept_shape = {f['properties']['id']: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(dept_shape.values()))
shapely.prepare(outline)

areas = {}
with open(igac_file) as fh:
    for f in json.load(fh)['features']:
        code = f['properties']['MpCodigo']
        if code == '00000':
            continue
        if code in areas:
            raise SystemExit(f'colombia: {code} twice in IGAC')
        areas[code] = polys(shapely.make_valid(shape(f['geometry'])))
print(f'colombia: {len(areas)} municipalities from IGAC', flush=True)
igac_all = shapely.union_all(list(areas.values()))

# Each área no municipalizada: geoBoundaries' shape (the one of its name inside
# its own department), less IGAC's municipalities.
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
with open(gb_file) as fh:
    gb = [(f['properties']['shapeName'], shapely.make_valid(shape(f['geometry']))) for f in json.load(fh)['features']]
for code, name in ANM.items():
    frame = dept_shape[DEPTS[code[:2]]]
    hits = [g for n, g in gb if fold(n) == fold(name) and shapely.intersection(g, frame).area > 0.5 * g.area]
    if len(hits) != 1:
        raise SystemExit(f'colombia: {len(hits)} shapes for {code} ({name}) in geoBoundaries')
    if code in areas:
        raise SystemExit(f'colombia: {code} is in IGAC too')
    areas[code] = polys(shapely.difference(hits[0], igac_all))
print(f'colombia: {len(ANM)} áreas no municipalizadas from geoBoundaries', flush=True)

# Each municipality lies (mostly) in the department its code names.
for code, g in areas.items():
    if shapely.intersection(g, dept_shape[DEPTS[code[:2]]]).area < 0.2 * g.area:
        best = max(dept_shape, key=lambda d: shapely.intersection(g, dept_shape[d]).area)
        raise SystemExit(f'colombia: {code} lies in {best}, not {DEPTS[code[:2]]}')


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness; islands outside the outline kept."""
    shapely.prepare(frame)
    cut = {k: polys(shapely.intersection(g, frame)) for k, g in members.items()}
    left = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
    if not left.is_empty and any(not g.is_empty for g in cut.values()):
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
        # What no border point reached goes whole to the nearest municipality.
        rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
        keys = [k for k, g in cut.items() if not g.is_empty]
        tree = shapely.STRtree([cut[k] for k in keys])
        gained = {}
        for part in shapely.get_parts(rest):
            if part.area >= SPECK * 100:
                gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
        for k, parts in gained.items():
            cut[k] = polys(shapely.union_all([cut[k], *parts]))
    # A municipality Natural Earth's border leaves nothing of keeps its own
    # shape, inside Colombia: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
            print(f'colombia: {k} kept its own shape', flush=True)
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if not shapely.intersects(p, outline)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


fitted = {}
for dd, iso in sorted(DEPTS.items()):
    members = {k: a for k, a in areas.items() if k[:2] == dd}
    if len(members) > 1:
        fitted.update(fit(dept_shape[iso], members))
    else:
        fitted.update({k: dept_shape[iso] for k in members})
    print(f'colombia: {iso} {len(members)}', flush=True)

feats = [{'type': 'Feature', 'properties': {'code': k}, 'geometry': mapping(g)} for k, g in sorted(fitted.items()) if not g.is_empty]
with open(os.path.join(out, 'municipalities.geojson'), 'w') as fh:
    json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
print(f'colombia: municipalities: {len(feats)} of {len(areas)}', flush=True)
if len(feats) != len(areas):
    raise SystemExit(f'colombia: {len(areas) - len(feats)} municipalities lost')

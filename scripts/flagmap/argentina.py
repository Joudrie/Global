# Flag Map: Argentina's departments, partidos and comunas, from IGN's
# "Departamentos de la República Argentina" (argentina.mjs → ignFile), fitted
# to the provinces as Flag Map draws them (a1/ar.json: Natural Earth's, fitted
# to its neighbours by conform.py), as colombia.py fits IGAC's: so the level
# fills the province it opens from exactly, with no sliver of sea or river,
# and never crosses into a neighbour.
#
# Run by geo.mjs (argentina.mjs → arLevels; common.mjs → python) with the pinned shapely:
#   python argentina.py <ign.geojson> <provinces.geojson> <neighbours.geojson> <config.json> <out dir>
# <ign.geojson>: IGN's departments (props: in1, the five-digit INDEC code).
# <provinces.geojson>: the provinces as a1/ar.json draws them, in longitude and
# latitude (props: id, "AR-B"). <neighbours.geojson>: the countries around
# it as countries.json draws them (Chile, Bolivia, Paraguay, Brazil, Uruguay,
# the Falklands). <config.json>: { provinces: INDEC's province
# code → its id on the map, leftOut: INDEC codes not drawn }.
#
# Natural Earth's borders between the provinces run up to a few kilometres
# from IGN's (1:10 million against IGN's detail), and its coast leaves out
# most of the Paraná delta's channels and the estuary's islands. Each
# province's departments are cut to its shape, and what's left of the
# province (land IGN gives a neighbouring province, or water Natural Earth
# draws as land) goes to the nearest of its departments (each point of it to
# the department whose border is closest: a Voronoi split; what no border
# point reaches, whole to the nearest one). An island Natural Earth leaves out
# is kept as IGN draws it (a part of a department wholly outside Argentina's
# outline) when it's big enough to see (ISLAND) and doesn't touch a
# neighbouring country as the map draws it (an island in a border river that
# Natural Earth gives to Uruguay or Paraguay stays theirs on the map).
#
# Writes <out dir>/departments.geojson (props: code, the five-digit INDEC
# code), in longitude and latitude, to six decimals, unsimplified (geo.mjs
# simplifies it for its zoom). Each department's province is the one its land
# lies in, which is the one its code names (checked: the build stops if not).
import json
import os
import sys
import numpy
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9    # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.004    # degrees (about 400 m): the spacing of border points the Voronoi split goes by
ISLAND = 2e-4   # square degrees (about 2 km²): a smaller island outside the outline isn't kept

ign_file, provs_file, neighbours_file, config_file, out = sys.argv[1:6]
os.makedirs(out, exist_ok=True)
with open(config_file) as fh:
    config = json.load(fh)
PROVS = config['provinces']
LEFT_OUT = set(config['leftOut'])


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


with open(provs_file) as fh:
    prov_shape = {f['properties']['id']: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(prov_shape.values()))
shapely.prepare(outline)
with open(neighbours_file) as fh:
    neighbours = shapely.union_all([shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']])
shapely.prepare(neighbours)

areas = {}
with open(ign_file) as fh:
    for f in json.load(fh)['features']:
        code = f['properties']['in1']
        if code in LEFT_OUT:
            continue
        if code in areas:
            raise SystemExit(f'argentina: {code} twice in IGN')
        areas[code] = polys(shapely.make_valid(shape(f['geometry'])))
print(f'argentina: {len(areas)} departments from IGN', flush=True)

# Each department lies (mostly) in the province its code names.
for code, g in areas.items():
    if shapely.intersection(g, prov_shape[PROVS[code[:2]]]).area < 0.2 * g.area:
        best = max(prov_shape, key=lambda d: shapely.intersection(g, prov_shape[d]).area)
        raise SystemExit(f'argentina: {code} lies in {best}, not {PROVS[code[:2]]}')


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
        # What no border point reached goes whole to the nearest department.
        rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
        keys = [k for k, g in cut.items() if not g.is_empty]
        tree = shapely.STRtree([cut[k] for k in keys])
        gained = {}
        for part in shapely.get_parts(rest):
            if part.area >= SPECK * 100:
                gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
        for k, parts in gained.items():
            cut[k] = polys(shapely.union_all([cut[k], *parts]))
    # A department Natural Earth's border leaves nothing of keeps its own
    # shape, inside Argentina: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
            print(f'argentina: {k} kept its own shape', flush=True)
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


fitted = {}
for pp, iso in sorted(PROVS.items()):
    members = {k: a for k, a in areas.items() if k[:2] == pp}
    if len(members) > 1:
        fitted.update(fit(prov_shape[iso], members))
    else:
        fitted.update({k: prov_shape[iso] for k in members})
    print(f'argentina: {iso} {len(members)}', flush=True)

# Islands Natural Earth leaves out, kept as IGN draws them: big enough to
# see, and touching no neighbouring country as the map draws it.
kept = 0
for k, g in areas.items():
    islands = [p for p in shapely.get_parts(g) if p.area >= ISLAND and not shapely.intersects(p, outline) and not shapely.intersects(p, neighbours)]
    if islands:
        fitted[k] = polys(shapely.union_all([fitted[k], *islands]))
        kept += len(islands)
        for p in islands:
            c = p.representative_point()
            print(f'argentina: {k} keeps an island of {p.area * 1e4:.1f} (1e-4 deg²) at {c.x:.3f}, {c.y:.3f}', flush=True)
print(f'argentina: {kept} islands kept', flush=True)

feats = [{'type': 'Feature', 'properties': {'code': k}, 'geometry': mapping(g)} for k, g in sorted(fitted.items()) if not g.is_empty]
with open(os.path.join(out, 'departments.geojson'), 'w') as fh:
    json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
print(f'argentina: departments: {len(feats)} of {len(areas)}', flush=True)
if len(feats) != len(areas):
    raise SystemExit(f'argentina: {len(areas) - len(feats)} departments lost')

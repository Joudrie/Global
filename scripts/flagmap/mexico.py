# Flag Map: Mexico's municipalities from INEGI's Marco Geoestadístico 2024
# (common.mjs → mgMunicipalities; "INEGI, Marco Geoestadístico 2024"), fitted
# to the states as Flag Map draws them (a1/mx.json: Natural Earth's), as
# germany.py fits VG250's districts: so the level fills the state it opens
# from exactly, with no sliver of sea, and never crosses into a neighbour.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python mexico.py <municipalities.geojson> <states.geojson> <out dir>
# <municipalities.geojson>: the Marco Geoestadístico's 00mun in longitude and
# latitude (geo.mjs reads it with readShapefile; props: CVEGEO, CVE_ENT,
# NOMGEO). <states.geojson>: the states as a1/mx.json draws them, in longitude
# and latitude (props: id, "MX-JAL").
#
# Natural Earth's borders between the states run up to a few kilometres from
# INEGI's (1:10 million against the Marco Geoestadístico's 1:50,000 or finer).
# Each state's municipalities are cut to its shape, and what's left of the
# state (land INEGI gives a neighbouring state, or sea Natural Earth draws as
# land) goes to the nearest of its municipalities (each point of it to the
# municipality whose border is closest: a Voronoi split; an island far
# offshore the Marco Geoestadístico leaves out, whole to the nearest one). Islands Natural
# Earth leaves out are kept as INEGI draws them: a part of a municipality
# wholly outside Mexico's outline.
#
# Writes <out dir>/municipalities.geojson (props: cvegeo, the five-digit
# key; nomgeo, the name), in longitude and latitude, to six decimals,
# unsimplified (geo.mjs simplifies it for its zoom).
import json
import os
import sys
import numpy
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.004  # degrees (about 400 m): the spacing of border points the Voronoi split goes by

STATES = {'01': 'AGU', '02': 'BCN', '03': 'BCS', '04': 'CAM', '05': 'COA', '06': 'COL', '07': 'CHP', '08': 'CHH',
          '09': 'DIF', '10': 'DUR', '11': 'GUA', '12': 'GRO', '13': 'HID', '14': 'JAL', '15': 'MEX', '16': 'MIC',
          '17': 'MOR', '18': 'NAY', '19': 'NLE', '20': 'OAX', '21': 'PUE', '22': 'QUE', '23': 'ROO', '24': 'SLP',
          '25': 'SIN', '26': 'SON', '27': 'TAB', '28': 'TAM', '29': 'TLA', '30': 'VER', '31': 'YUC', '32': 'ZAC'}

src, states_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


with open(states_file) as fh:
    state_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(state_shape.values()))
shapely.prepare(outline)

with open(src) as fh:
    feats = json.load(fh)['features']
areas = {}
for f in feats:
    p = f['properties']
    areas[p['CVEGEO']] = {'nomgeo': p['NOMGEO'], 'shape': polys(shapely.make_valid(shape(f['geometry'])))}
print(f'mexico: {len(areas)} municipalities', flush=True)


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
    # What no border point reached (an island of the state's the Marco
    # Geoestadístico leaves out, far offshore: Ángel de la Guarda, Guadalupe)
    # goes whole to the nearest municipality.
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
    # A municipality Natural Earth's border leaves nothing of keeps its own
    # shape, inside Mexico: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if not own.is_empty:
                cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
                cut[k] = own
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if not shapely.intersects(p, outline)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


fitted = {}
for ent, iso in STATES.items():
    members = {k: a['shape'] for k, a in areas.items() if k[:2] == ent}
    fitted.update(fit(state_shape[iso], members))
    print(f'mexico: {iso} {len(members)}', flush=True)

out_feats = [{'type': 'Feature', 'properties': {'cvegeo': k, 'nomgeo': areas[k]['nomgeo']}, 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
with open(os.path.join(out, 'municipalities.geojson'), 'w') as fh:
    json.dump({'type': 'FeatureCollection', 'features': out_feats}, fh, ensure_ascii=False)
print(f'mexico: municipalities: {len(out_feats)} of {len(areas)} ({len(areas) - len(out_feats)} wholly outside)', flush=True)

# Flag Map: Spain's municipalities, from the IGN's administrative units
# (spain.mjs), fitted to the provinces the map already draws so the levels meet.
#
# Run by spain.mjs (common.mjs → python) with the pinned shapely:
#   python spain.py <dir>
# Reads <dir>/municipios.geojson (the IGN's municipalities: props id, province:
# the INE's two-digit province code) and <dir>/provinces.geojson (the map's
# provinces, props province, and, when `regions` is asked for, region);
# writes <dir>/out/municipalities.geojson (props id, province) and, with a
# second argument "regions", <dir>/out/provinces.geojson and regions.geojson
# (each province made valid; each region the union of its provinces), for a
# build of Spain alone (FLAGMAP_ONLY=es).
#
# Each municipality is cut to its province's outline; land of the outline no
# municipality covers (Natural Earth's coast runs a little outside the IGN's
# here and there; a condominium, land held in common, is no municipality's)
# joins the municipality nearest it, so the municipalities fill the province
# exactly. A municipality the outline barely has (an islet, an enclave Natural
# Earth draws in its neighbour: Treviño, Llívia) is kept as the IGN draws it.
import json
import os
import sys
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees: pieces smaller than this are dropped

base = sys.argv[1]
with_regions = len(sys.argv) > 2 and sys.argv[2] == 'regions'
os.makedirs(f'{base}/out', exist_ok=True)


def polys(g):
    """Only the polygons of a geometry, without specks."""
    parts = [p for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon')]
    parts = [q for p in parts for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def load(path):
    with open(path) as f:
        return [(feat['properties'], polys(shapely.make_valid(shape(feat['geometry'])))) for feat in json.load(f)['features']]


def save(path, items):
    feats = [{'type': 'Feature', 'properties': p, 'geometry': mapping(g)} for p, g in items if not g.is_empty]
    with open(path, 'w') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f)


munis = load(f'{base}/municipios.geojson')
provinces = load(f'{base}/provinces.geojson')
out = []
for pp, outline in sorted(provinces, key=lambda x: x[0]['province']):
    mine = [(p, g) for p, g in munis if p['province'] == pp['province']]
    if not mine:
        sys.exit(f"spain.py: no municipalities in province {pp['province']}")
    cut = []
    for p, g in mine:
        c = polys(shapely.intersection(g, outline))
        if c.area < 0.2 * g.area:
            sys.stderr.write(f"spain.py: {p['id']} is mostly outside its province's outline: kept whole\n")
            c = g
        cut.append([p, c])
    rest = polys(shapely.difference(outline, shapely.union_all([g for _, g in cut])))
    tree = shapely.STRtree([g for _, g in cut])
    joined = {}
    for piece in shapely.get_parts(rest):
        i = int(tree.query_nearest(piece)[0])
        joined.setdefault(i, []).append(piece)
    for i, pieces in joined.items():
        cut[i][1] = polys(shapely.union_all([cut[i][1], *pieces]))
    out.extend((p, g) for p, g in cut)
save(f'{base}/out/municipalities.geojson', out)
if with_regions:
    save(f'{base}/out/provinces.geojson', provinces)
    regions = {}
    for p, g in provinces:
        regions.setdefault(p['region'], []).append(g)
    save(f'{base}/out/regions.geojson', [({'region': r}, polys(shapely.union_all(gs))) for r, gs in sorted(regions.items())])
print(f'spain.py: {len(out)} municipalities in {len(provinces)} provinces')

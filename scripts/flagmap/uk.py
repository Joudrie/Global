# Flag Map: the United Kingdom below its four nations, from the ONS's local
# authority districts (uk.mjs), fitted to Natural Earth's outline of each
# nation so the levels meet the map above them.
#
# Run by uk.mjs (common.mjs → python) with the pinned shapely:
#   python uk.py <dir>
# Reads <dir>/lad.geojson (the ONS's districts, December 2025, generalised and
# clipped: props LAD25CD, LAD25NM), <dir>/outline.geojson (Natural Earth's
# England, Scotland, Wales and Northern Ireland, props: nation) and
# <dir>/counties.json (England's districts' ceremonial counties: code → county);
# writes <dir>/out/districts.geojson (props: code, nation, county),
# counties.geojson (England's ceremonial counties, the union of their
# districts: props county) and nations.geojson (props nation).
#
# Each district is cut to its nation's outline; land of the outline no district
# covers (Natural Earth's coast runs a little outside the ONS's here and
# there) joins the district nearest it, so the districts fill the outline
# exactly and every level above is the union of the one below.
import json
import os
import sys
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees: pieces smaller than this are dropped
NATION = {'E': 'ENG', 'S': 'SCT', 'W': 'WLS', 'N': 'NIR'}

base = sys.argv[1]
os.makedirs(f'{base}/out', exist_ok=True)


def polys(g):
    """Only the polygons of a geometry, without specks."""
    parts = [p for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon')]
    parts = [q for p in parts for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def load(path):
    with open(path) as f:
        return [(feat['properties'], shapely.make_valid(shape(feat['geometry']))) for feat in json.load(f)['features']]


def save(path, items):
    feats = [{'type': 'Feature', 'properties': p, 'geometry': mapping(g)} for p, g in items if not g.is_empty]
    with open(path, 'w') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f)


lads = load(f'{base}/lad.geojson')
outline = {p['nation']: polys(g) for p, g in load(f'{base}/outline.geojson')}
with open(f'{base}/counties.json') as f:
    county_of = json.load(f)

districts = []
for nation, shape_ in sorted(outline.items()):
    mine = [(p, g) for p, g in lads if NATION[p['LAD25CD'][0]] == nation]
    cut = []
    for p, g in mine:
        c = polys(shapely.intersection(g, shape_))
        # (A district Natural Earth's outline barely has, a small island: kept as the ONS draws it.)
        if c.area < 0.2 * g.area:
            sys.stderr.write(f"uk.py: {p['LAD25CD']} {p['LAD25NM']} is mostly outside Natural Earth's {nation}: kept whole\n")
            c = polys(g)
        cut.append([p, c])
    # Land of the outline no district covers joins the district nearest it.
    rest = polys(shapely.difference(shape_, shapely.union_all([g for _, g in cut])))
    joined = {}
    tree = shapely.STRtree([g for _, g in cut])
    for piece in shapely.get_parts(rest):
        i = int(tree.query_nearest(piece)[0])
        joined.setdefault(i, []).append(piece)
    for i, pieces in joined.items():
        cut[i][1] = polys(shapely.union_all([cut[i][1], *pieces]))
    for p, g in cut:
        code = p['LAD25CD']
        districts.append(({'code': code, 'name': p['LAD25NM'], 'nation': nation, 'county': county_of.get(code)}, g))

missing = [p['code'] for p, _ in districts if p['nation'] == 'ENG' and not p['county']]
if missing:
    sys.exit(f'uk.py: English districts with no ceremonial county: {missing}')
save(f'{base}/out/districts.geojson', districts)

counties = {}
for p, g in districts:
    if p['county']:
        counties.setdefault(p['county'], []).append(g)
save(f'{base}/out/counties.geojson', [({'county': c}, polys(shapely.union_all(gs))) for c, gs in sorted(counties.items())])
save(f'{base}/out/nations.geojson', [({'nation': n}, polys(shapely.union_all([g for p, g in districts if p['nation'] == n]))) for n in sorted(outline)])
print(f'uk.py: {len(districts)} districts, {len(counties)} ceremonial counties')

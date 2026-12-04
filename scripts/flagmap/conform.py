# Flag Map: fits Natural Earth's outlines to the national offices' where they
# meet, so the map shows no slivers or overlaps along those borders.
#
# The US (Census Bureau) and Brazil (IBGE) are drawn from their own, finer
# boundaries; their neighbours (Mexico; French Guiana and the nine Spanish- and
# English-speaking countries around Brazil) from Natural Earth's 1:10 million
# ones, which run a little apart from them (up to a few kilometres along the
# Rio Grande and the Amazon's rivers). Here each such neighbour is grown into
# the gap along the shared border and cut back where it overlaps, so its edge
# is exactly the finer one; its first-level divisions are cut the same way and
# share out the strip it grew. Coastlines and the borders between Natural
# Earth's own countries are left as they are.
#
# Also: Brazil's states are the union of their IBGE municipalities (so the two
# levels fit exactly); the first level's US (in three parts: the lower 48,
# Alaska, Hawaii), Canada and Brazil are the union of their states and
# provinces (GEOS keeps islands that touch the mainland at a single point
# apart, so no sea becomes a hole that a simplified coast could cross); and a
# Natural Earth division with no name (a few lake-shore and island slivers) is
# merged into the neighbour it shares the most border with.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python conform.py <dir>
# Reads <dir>/units.geojson (Natural Earth's units, props: id), admin1.geojson
# (props: id, unit, name), us.geojson (the Census states, props: id), ca.geojson
# (Statistics Canada's provinces) and br/<uf>.geojson (IBGE's municipalities);
# writes <dir>/out/units.geojson, admin1.geojson, br-states.geojson (props: uf)
# and nations.geojson (props: id, part). All in longitude and latitude, the
# western Aleutians given west of 180°W (as −187°), so Alaska is one piece.
import json
import os
import sys
import shapely
from shapely.geometry import shape, mapping

D = 0.03   # degrees (about 3 km): how far apart two borders may run and still be one border
SPECK = 1e-9  # square degrees: pieces smaller than this are dropped

base = sys.argv[1]
os.makedirs(f'{base}/out', exist_ok=True)


def load(path):
    with open(path) as f:
        fc = json.load(f)
    return [(feat['properties'], polys(shapely.make_valid(shape(feat['geometry'])))) for feat in fc['features']]


def polys(g):
    """Only the polygons of a geometry (a difference can leave lines and points), without specks."""
    parts = [p for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon')]
    parts = [q for p in parts for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def save(path, items):
    feats = [{'type': 'Feature', 'properties': p, 'geometry': mapping(g)} for p, g in items if not g.is_empty]
    with open(path, 'w') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f)


# ── Brazil: states from their municipalities ────────────────────────────────
br_states = []
for name in sorted(os.listdir(f'{base}/br')):
    uf = name.split('.')[0]
    munis = load(f'{base}/br/{name}')
    state = shapely.union_all([g for _, g in munis])
    # Drop the holes the union leaves where two municipalities' edges don't
    # quite meet (under 10 km² or so). Lakes and lagoons stay.
    fixed = [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > 1e-3])
             for p in shapely.get_parts(polys(state))]
    br_states.append(({'uf': uf}, polys(shapely.MultiPolygon(fixed))))
save(f'{base}/out/br-states.geojson', br_states)

# ── the US, Canada and Brazil on the first level ────────────────────────────
def unwrap(g):
    return shapely.transform(g, lambda c: c - [[360, 0] if x > 90 else [0, 0] for x in c[:, 0]])
us_states = [(p, polys(shapely.make_valid(unwrap(g)))) for p, g in load(f'{base}/us.geojson')]
nations = [
    ({'id': 'us', 'part': 'lower48'}, shapely.union_all([g for p, g in us_states if p['id'] not in ('02', '15')])),
    ({'id': 'us', 'part': 'alaska'}, shapely.union_all([g for p, g in us_states if p['id'] == '02'])),
    ({'id': 'us', 'part': 'hawaii'}, shapely.union_all([g for p, g in us_states if p['id'] == '15'])),
    ({'id': 'ca'}, shapely.union_all([g for _, g in load(f'{base}/ca.geojson')])),
    ({'id': 'br'}, shapely.union_all([g for _, g in br_states])),
]
save(f'{base}/out/nations.geojson', [(p, polys(g)) for p, g in nations])

# ── the finer outlines Natural Earth must meet ──────────────────────────────
us = shapely.union_all([g for _, g in us_states])
fine = shapely.union_all([us] + [g for _, g in br_states])
shapely.prepare(fine)

units = load(f'{base}/units.geojson')
admin1 = load(f'{base}/admin1.geojson')

# Nameless divisions join the neighbour they share the most border with.
named = [(p, g) for p, g in admin1 if p.get('name')]
for p, g in admin1:
    if p.get('name'):
        continue
    same = [(q, h) for q, h in named if q['unit'] == p['unit']]
    if not same:
        continue
    best = max(same, key=lambda qh: (shapely.intersection(qh[1].boundary, g.buffer(1e-4)).length, -qh[1].distance(g)))
    i = next(k for k, qh in enumerate(named) if qh[0]['id'] == best[0]['id'])
    named[i] = (best[0], polys(shapely.union(best[1], g)))
    print(f'conform: {p["id"]} (no name) joins {best[0]["id"]}', flush=True)
admin1 = named

out_units, out_admin1 = [], []
orig = {p['id']: g for p, g in units}
for p, x in units:
    if x.is_empty or x.distance(fine) > D:
        out_units.append((p, x))
        out_admin1 += [(q, g) for q, g in admin1 if q['unit'] == p['id']]
        continue
    x0, y0, x1, y1 = x.bounds
    box = (x0 - 3 * D, y0 - 3 * D, x1 + 3 * D, y1 + 3 * D)
    near_fine = shapely.clip_by_rect(fine, *box)
    others = shapely.union_all([g for q, g in units if q['id'] != p['id'] and g.distance(x) < 3 * D] or [shapely.MultiPolygon()])
    # Grow into the gaps along the finer border, then give way to it (and to
    # the other Natural Earth countries, which keep their own borders).
    strip = shapely.intersection(x.buffer(D), near_fine.buffer(D))
    grown = polys(shapely.difference(shapely.difference(shapely.union(x, strip), near_fine), others))
    added = polys(shapely.difference(grown, x))
    print(f'conform: {p["id"]} {shapely.area(shapely.difference(x, grown)) * 1e4:.2f} cut, {added.area * 1e4:.2f} added (0.0001 sq degrees)', flush=True)
    out_units.append((p, grown))
    taken = shapely.MultiPolygon()
    for q, g in [(q, g) for q, g in admin1 if q['unit'] == p['id']]:
        mine = shapely.union(shapely.intersection(g, grown), shapely.intersection(g.buffer(D), added))
        mine = polys(shapely.difference(mine, taken))
        taken = shapely.union(taken, mine)
        out_admin1.append((q, mine))

# Coordinates are kept exactly (no rounding), so a border taken from the finer
# outline is the very same line in both, and the map's topology shares it.
save(f'{base}/out/units.geojson', out_units)
save(f'{base}/out/admin1.geojson', out_admin1)
print(f'conform: {len(out_units)} units, {len(out_admin1)} divisions, {len(br_states)} Brazilian states', flush=True)

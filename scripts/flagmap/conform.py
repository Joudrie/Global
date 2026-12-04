# Flag Map: fits Natural Earth's outlines to the national offices' where they
# meet, so the map shows no slivers or overlaps along those borders.
#
# The US (Census Bureau), Brazil (IBGE), the Netherlands (CBS) and
# Switzerland (swisstopo) are drawn from their own, finer boundaries; their
# neighbours (Mexico; French Guiana and the nine Spanish- and English-speaking
# countries around Brazil; Belgium, Germany, France, Italy, Austria and
# Liechtenstein) from Natural Earth's 1:10 million ones, which run a little
# apart from them (up to a few kilometres along the Rio Grande and the
# Amazon's rivers). Here each such neighbour is grown into the gap along the
# shared border and cut back where it overlaps, so its edge is exactly the
# finer one; its first-level divisions are cut the same way and share out the
# strip it grew. Coastlines and the borders between Natural Earth's own
# countries are left as they are.
#
# Also: Brazil's states, the Dutch provinces and the Swiss cantons are the
# union of their municipalities (so the two levels fit exactly); the first
# level's US (in three parts: the lower 48, Alaska, Hawaii), Canada, Brazil,
# the Netherlands and Switzerland are the union of their states, provinces
# and cantons (GEOS keeps islands that touch the mainland at a single point
# apart, so no sea becomes a hole that a simplified coast could cross); a
# Natural Earth division with no name (a few lake-shore and island slivers),
# or one marked to merge (Hungary's cities with county rights), joins the
# neighbour it shares the most border with; a unit takes in or gives up the
# divisions named in its `add` and `cut` (Crimea); land of a unit with `fill`
# that no division covers joins its neighbouring division (the UN buffer zone
# on Cyprus); and divisions with a `region` are dissolved into it (Italy's
# provinces into its regions), after fitting, so the two levels share their borders.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python conform.py <dir>
# Reads <dir>/units.geojson (Natural Earth's units, props: id, add, cut, fill),
# admin1.geojson (props: id, unit, name, region, merge), us.geojson (the
# Census states, props: id), ca.geojson (Statistics Canada's provinces),
# br/<uf>.geojson (IBGE's municipalities), nl.geojson and nl-provinces.geojson
# (CBS's municipalities, props: id, and provinces, props: id) and ch.geojson
# (swisstopo's municipalities, props: id, canton, water); writes <dir>/out/units.geojson,
# admin1.geojson, regions.geojson (props: id, unit), br-states.geojson (props:
# uf), nl-provinces.geojson (props: id), nl-members.json (each municipality's
# province), ch-cantons.geojson (props: canton) and nations.geojson (props: id,
# part). All in longitude and latitude, the western Aleutians given west of
# 180°W (as −187°), so Alaska is one piece, and Russia's far east east of
# 180°E (as 190°), so Russia is.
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


def without_specks(g, hole=1e-3):
    """Drops the holes a union leaves where neighbours' edges don't quite meet
    (under 10 km² or so). Lakes and lagoons stay."""
    return polys(shapely.MultiPolygon([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > hole])
                                       for p in shapely.get_parts(polys(g))]))


# ── the Netherlands: provinces from their municipalities ────────────────────
# Each municipality is in the province its inside point falls in (CBS's
# province layer); the province is the union of its municipalities.
nl_munis = load(f'{base}/nl.geojson')
nl_prov = load(f'{base}/nl-provinces.geojson')
members = {}
for p, g in nl_munis:
    pt = g.point_on_surface()
    best = min(nl_prov, key=lambda qh: qh[1].distance(pt))
    members[p['id']] = best[0]['id']
with open(f'{base}/out/nl-members.json', 'w') as f:
    json.dump(members, f)
nl_provinces = [({'id': q['id']}, without_specks(shapely.union_all([g for p, g in nl_munis if members[p['id']] == q['id']])))
                for q, _ in nl_prov]
save(f'{base}/out/nl-provinces.geojson', nl_provinces)

# ── Switzerland: cantons from their municipalities ──────────────────────────
# Lakes no municipality takes (parts of Lake Constance, Lake Zurich, Lake
# Neuchâtel…) stay water, and no neighbour may grow into them.
ch_all = load(f'{base}/ch.geojson')
ch_munis = [(p, g) for p, g in ch_all if not p.get('water')]
ch_lakes = [g for p, g in ch_all if p.get('water')]
ch_cantons = [({'canton': c}, without_specks(shapely.union_all([g for p, g in ch_munis if p['canton'] == c])))
              for c in sorted({p['canton'] for p, _ in ch_munis})]
save(f'{base}/out/ch-cantons.geojson', ch_cantons)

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
    ({'id': 'nl'}, shapely.union_all([g for _, g in nl_provinces])),
    ({'id': 'ch'}, shapely.union_all([g for _, g in ch_cantons])),
]
save(f'{base}/out/nations.geojson', [(p, polys(g)) for p, g in nations])

# ── the finer outlines Natural Earth must meet ──────────────────────────────
us = shapely.union_all([g for _, g in us_states])
fine = shapely.union_all([us] + [g for _, g in br_states] + [g for _, g in nl_provinces] + [g for _, g in ch_cantons] + ch_lakes)
shapely.prepare(fine)
fine_parts = [g for g in shapely.get_parts(fine)]


def near(a, b, d):
    """Whether two geometries' boxes come within d of each other (cheap, before a true distance)."""
    ax0, ay0, ax1, ay1 = a.bounds
    bx0, by0, bx1, by1 = b.bounds
    return ax0 - d <= bx1 and bx0 - d <= ax1 and ay0 - d <= by1 and by0 - d <= ay1

units = load(f'{base}/units.geojson')
admin1 = load(f'{base}/admin1.geojson')

# A unit takes in the divisions in its `add` and gives up those in its `cut`.
by_id = {p['id']: g for p, g in admin1}
units = [(p, polys(shapely.difference(shapely.union_all([g] + [by_id[i] for i in p.get('add') or []]),
                                      shapely.union_all([by_id[i] for i in p.get('cut') or []] or [shapely.MultiPolygon()]))))
         for p, g in units]

# Nameless divisions, and those marked to merge, join the neighbour they share the most border with.
def joins(p):
    return not p.get('name') or p.get('merge')
named = [(p, g) for p, g in admin1 if not joins(p)]
for p, g in admin1:
    if not joins(p):
        continue
    same = [(q, h) for q, h in named if q['unit'] == p['unit']]
    if not same:
        continue
    best = max(same, key=lambda qh: (shapely.intersection(qh[1].boundary, g.buffer(1e-4)).length, -qh[1].distance(g)))
    i = next(k for k, qh in enumerate(named) if qh[0]['id'] == best[0]['id'])
    named[i] = (best[0], polys(shapely.union(best[1], g)))
    print(f'conform: {p["id"]} ({p.get("name") or "no name"}) joins {best[0]["id"]}', flush=True)
admin1 = named

out_units, out_admin1 = [], []
orig = {p['id']: g for p, g in units}
for p, x in units:
    if x.is_empty or not any(near(x, f, D) for f in fine_parts) or x.distance(fine) > D:
        out_units.append((p, x))
        out_admin1 += [(q, g) for q, g in admin1 if q['unit'] == p['id']]
        continue
    x0, y0, x1, y1 = x.bounds
    box = (x0 - 3 * D, y0 - 3 * D, x1 + 3 * D, y1 + 3 * D)
    near_fine = shapely.clip_by_rect(fine, *box)
    others = shapely.union_all([g for q, g in units if q['id'] != p['id'] and near(g, x, 3 * D) and g.distance(x) < 3 * D] or [shapely.MultiPolygon()])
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

# Land of a unit with `fill` that none of its divisions covers joins the
# division it shares the most border with.
for p, x in out_units:
    if not p.get('fill'):
        continue
    mine = [i for i, (q, _) in enumerate(out_admin1) if q['unit'] == p['id']]
    rest = polys(shapely.difference(x, shapely.union_all([out_admin1[i][1] for i in mine])))
    for piece in shapely.get_parts(rest):
        if piece.area < SPECK:
            continue
        i = max(mine, key=lambda k: (shapely.intersection(out_admin1[k][1].boundary, piece.buffer(1e-4)).length, -out_admin1[k][1].distance(piece)))
        out_admin1[i] = (out_admin1[i][0], polys(shapely.union(out_admin1[i][1], piece)))
        print(f'conform: {piece.area * 1e4:.2f} of {p["id"]} with no division joins {out_admin1[i][0]["id"]}', flush=True)

# Divisions with a region are dissolved into it.
regions = {}
for q, g in out_admin1:
    if q.get('region'):
        regions.setdefault((q['unit'], q['region']), []).append(g)
out_regions = [({'id': r, 'unit': u}, polys(shapely.union_all(gs))) for (u, r), gs in sorted(regions.items())]

# Coordinates are kept exactly (no rounding), so a border taken from the finer
# outline is the very same line in both, and the map's topology shares it.
save(f'{base}/out/units.geojson', out_units)
save(f'{base}/out/admin1.geojson', out_admin1)
save(f'{base}/out/regions.geojson', out_regions)
print(f'conform: {len(out_units)} units, {len(out_admin1)} divisions, {len(out_regions)} regions, {len(br_states)} Brazilian states, '
      f'{len(nl_provinces)} Dutch provinces, {len(ch_cantons)} Swiss cantons', flush=True)

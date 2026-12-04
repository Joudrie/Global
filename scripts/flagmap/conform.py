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
# divisions named in its `add` and `cut` (Crimea); a unit whose divisions are
# OCHA's (africa.mjs, asia.mjs, oceania.mjs → `cod`: Ghana's, Kenya's, Vietnam's…) has them read from OCHA's file
# and clipped to its Natural Earth outline (carried past 180°E with it, for a
# unit with `wrap`: Kiribati's Phoenix and Line Islands); a unit with `take` takes land of
# another (Western Sahara's from Morocco, the Golan Heights from Israel); land of a unit with `fill` that no
# division covers joins its neighbouring division (the UN buffer zone on
# Cyprus, a coast OCHA draws a little inside Natural Earth's); and divisions
# with a `region` are dissolved into it (Italy's provinces into its regions),
# after fitting, so the two levels share their borders.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python conform.py <dir>
# Reads <dir>/units.geojson (Natural Earth's units, props: id, add, cut, fill, share, take),
# admin1.geojson (props: id, unit, name, region, merge), us.geojson (the
# Census states, props: id), ca.geojson (Statistics Canada's provinces),
# br/<uf>.geojson (IBGE's municipalities), nl.geojson and nl-provinces.geojson
# (CBS's municipalities, props: id, and provinces, props: id) and ch.geojson
# (swisstopo's municipalities, props: id, canton, water) and cod.json (OCHA's
# divisions: per unit, its file, layer (or `inner` path), level, `simplify` and
# `wrap` and `outline` (its divisions are not clipped to Natural Earth's
# outline), and its rows: id, name, region and the p-codes each is made of); writes <dir>/out/units.geojson,
# admin1.geojson, regions.geojson (props: id, unit), br-states.geojson (props:
# uf), nl-provinces.geojson (props: id), nl-members.json (each municipality's
# province), ch-cantons.geojson (props: canton) and nations.geojson (props: id,
# part). All in longitude and latitude, the western Aleutians given west of
# 180°W (as −187°), so Alaska is one piece, and Russia's far east, Fiji's
# Lau Islands, New Zealand's Chatham Islands and Kiribati's Phoenix and Line
# Islands east of 180°E (as 190°, 181°, 184°, 210°), so each is.
import json
import os
import sys
import numpy
import pyogrio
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

# A unit with `take` takes the land of another unit inside a box: Western
# Sahara, Morocco's south of 27°40'N (Natural Earth draws the part Morocco
# holds in Morocco, the rest on its own). Without a box, its own shape (from
# Natural Earth's disputed areas) is cut out of the other unit and that unit's
# divisions: the Golan Heights and East Jerusalem out of Israel.
carved = {}
for i, (p, g) in enumerate(units):
    t = p.get('take')
    if not t:
        continue
    j = next(k for k, (q, _) in enumerate(units) if q['id'] == t['from'])
    if t.get('box'):
        box = shapely.box(*t['box'])
        part = polys(shapely.intersection(units[j][1], box))
        units[i] = (p, polys(shapely.union(g, part)))
        units[j] = (units[j][0], polys(shapely.difference(units[j][1], box)))
    else:
        part = polys(shapely.intersection(g, units[j][1]))
        units[i] = (p, part)
        units[j] = (units[j][0], polys(shapely.difference(units[j][1], part)))
        carved[t['from']] = shapely.union(carved.get(t['from'], shapely.MultiPolygon()), part)
    print(f'conform: {p["id"]} takes {part.area * 1e4:.2f} (0.0001 sq degrees) of {t["from"]}', flush=True)
admin1 = [(q, polys(shapely.difference(h, carved[q['unit']])) if q['unit'] in carved else h) for q, h in admin1]

# OCHA's divisions (africa.mjs, asia.mjs, oceania.mjs → cod), from its file, clipped to the unit's outline.
def web_mercator_inverse(c):
    """Web Mercator metres (EPSG:3857) → longitude and latitude."""
    r = 6378137.0
    return numpy.column_stack([numpy.degrees(c[:, 0] / r), numpy.degrees(2 * numpy.arctan(numpy.exp(c[:, 1] / r)) - numpy.pi / 2)])


cod = []
if os.path.exists(f'{base}/cod.json'):
    with open(f'{base}/cod.json') as f:
        cod = json.load(f)
outline = {p['id']: g for p, g in units}
for spec in cod:
    # (A shapefile in a zipped folder is read in place: `inner`, its path in the zip.)
    if spec.get('inner'):
        meta, _, wkb, fields = pyogrio.raw.read(f"/vsizip/{spec['file']}/{spec['inner']}")
    else:
        meta, _, wkb, fields = pyogrio.raw.read(spec['file'], layer=spec['layer'])
    names = [n.lower() for n in meta['fields']]
    key = fields[names.index(f"adm{spec['level']}_pcode")]
    shapes = {str(key[i]): shapely.from_wkb(wkb[i]) for i in range(len(key))}
    if meta.get('crs') == 'EPSG:3857':
        # Web Mercator (Kazakhstan's): back to longitude and latitude.
        shapes = {k: shapely.transform(g, web_mercator_inverse) for k, g in shapes.items()}
    if spec.get('simplify'):
        # A file drawn much finer than the map (Asia's: the Philippines',
        # Indonesia's) is simplified first, its divisions together, so
        # neighbours keep one border.
        keys = list(shapes)
        simple = shapely.coverage_simplify([polys(shapely.make_valid(shapes[k])) for k in keys], spec['simplify'])
        shapes = {k: polys(shapely.make_valid(g)) for k, g in zip(keys, simple)}
    if spec.get('wrap'):
        # A unit carried past 180°E (geo.mjs → wrapEast: Kiribati): its
        # divisions are carried the same way, so they fit its outline.
        shapes = {k: shapely.transform(g, lambda c: c + [[360, 0] if x < -90 else [0, 0] for x in c[:, 0]]) for k, g in shapes.items()}
    x0, y0, x1, y1 = shapely.total_bounds(list(shapes.values()))
    if not (-180 <= x0 and x1 <= (360 if spec.get('wrap') else 180) and -90 <= y0 and y1 <= 90):
        sys.exit(f'conform: {spec["file"]} is not in longitude and latitude')
    # Each of the file's divisions is named once: by its p-code, or by a prefix
    # ending in "*" (Indonesia's regencies by their province's code).
    def claims(c, k):
        return k.startswith(c[:-1]) if c.endswith('*') else k == c
    owner = {}
    for row in spec['rows']:
        for c in row['pcodes']:
            hits = [k for k in shapes if claims(c, k)]
            if not hits:
                sys.exit(f'conform: {spec["unit"]}: {c} is in the unit\'s list but not in {spec["file"]}')
            for k in hits:
                if k in owner:
                    sys.exit(f'conform: {spec["unit"]}: {k} is named twice ({owner[k]}, {c})')
                owner[k] = c
    if set(shapes) != set(owner):
        sys.exit(f'conform: {spec["unit"]}: p-codes in {spec["file"]} but not in the unit\'s list: {sorted(set(shapes) - set(owner))}')
    # An atoll nation (`outline`: the Marshall Islands, Kiribati) whose Natural
    # Earth outline misses many of its atolls: its divisions are OCHA's whole,
    # not clipped to it (the first screen keeps Natural Earth's, coarse as it
    # is at that scale).
    x = polys(shapely.union_all([polys(shapely.make_valid(g)) for g in shapes.values()])) if spec.get('outline') else outline[spec['unit']]
    taken = shapely.MultiPolygon()
    for row in spec['rows']:
        g = shapely.union_all([shapely.make_valid(shapes[k]) for k in shapes if owner[k] in row['pcodes']])
        mine = polys(shapely.difference(shapely.intersection(polys(g), x), taken))
        taken = shapely.union(taken, mine)
        admin1.append(({'id': row['id'], 'unit': spec['unit'], 'name': row['name'], 'name_en': None, 'region': row.get('region'), 'merge': False}, mine))
    left = polys(shapely.difference(x, taken))
    print(f'conform: {spec["unit"]}: {len(spec["rows"])} divisions from {spec["file"]}; '
          f'{left.area * 1e4:.2f} of its land (0.0001 sq degrees) outside them', flush=True)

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

def nearest_shares(piece, cands):
    """A piece of land shared out among the divisions `cands` (index → geometry)
    that border it, each taking the part nearer to it than to any other (a lake
    between three regions, a strip along a border): the Voronoi cells of points
    along the piece's edge, each point going to its nearest division. A piece
    that only one division borders, or none (an island: the nearest), is whole."""
    keys = list(cands)
    xy = list(dict.fromkeys(map(tuple, shapely.get_coordinates(shapely.segmentize(piece.boundary, 0.02)))))
    pts = shapely.points(xy)
    tree = shapely.STRtree([cands[k] for k in keys])
    src, dst = tree.query_nearest(pts, all_matches=False)
    label = {int(a): keys[int(b)] for a, b in zip(src, dst)}
    if len(set(label.values())) < 2:
        return {next(iter(label.values())): piece}
    cells = shapely.get_parts(shapely.voronoi_polygons(shapely.multipoints(xy), extend_to=shapely.box(*piece.buffer(1).bounds), ordered=True))
    if len(cells) != len(xy):
        sys.exit(f'conform: {len(cells)} Voronoi cells for {len(xy)} points')
    out = {}
    for i, cell in enumerate(cells):
        out.setdefault(label[i], []).append(cell)
    return {k: polys(shapely.intersection(shapely.union_all(v), piece)) for k, v in out.items()}


# Land of a unit with `fill` that none of its divisions covers joins the
# division beside it; with `share` (OCHA's divisions: a lake, a coast or a
# border drawn a little inside Natural Earth's), it is shared out among the
# divisions beside it, each taking the part nearest to it.
for p, x in out_units:
    if not p.get('fill'):
        continue
    mine = [i for i, (q, _) in enumerate(out_admin1) if q['unit'] == p['id']]
    rest = polys(shapely.difference(x, shapely.union_all([out_admin1[i][1] for i in mine])))
    joined = {}
    for piece in shapely.get_parts(rest):
        if piece.area < SPECK:
            continue
        near_piece = {k: out_admin1[k][1] for k in mine if near(out_admin1[k][1], piece, 1e-3)} or {k: out_admin1[k][1] for k in mine}
        if not p.get('share'):
            # (Cyprus: the buffer zone joins the district it shares the most border with.)
            edge = piece.buffer(1e-4)
            i = max(near_piece, key=lambda k: (shapely.intersection(near_piece[k].boundary, edge).length, -near_piece[k].distance(piece)))
            joined.setdefault(i, []).append(piece)
            continue
        for i, share in nearest_shares(piece, near_piece).items():
            if not share.is_empty:
                joined.setdefault(i, []).append(share)
    for i, pieces in joined.items():
        out_admin1[i] = (out_admin1[i][0], polys(shapely.union_all([out_admin1[i][1]] + pieces)))
    if joined:
        big = max((g for pieces in joined.values() for g in pieces), key=lambda g: g.area)
        print(f'conform: {p["id"]}: {sum(len(v) for v in joined.values())} pieces of land with no division '
              f'({rest.area * 1e4:.2f}; the largest {big.area * 1e4:.2f}) join the divisions beside them', flush=True)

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

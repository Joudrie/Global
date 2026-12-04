# Flag Map: Japan's municipalities, prefectures and outline from MLIT's
# National Land Numerical Information administrative areas (N03, 1 January of
# the year: common.mjs → japanFiles; CC BY 4.0).
#
# Run by common.mjs (python()) with the pinned shapely:
#   python japan.py <n03 dir> <out dir>
# Reads <n03 dir>/N03-<date>_<01…47>_GML.zip (the shapefile inside each, read
# in place) and writes <out dir>/municipalities.geojson (props: code, the
# 5-digit local government code; pref; name, in Japanese), prefectures.geojson
# (props: pref) and nation.geojson, all in longitude and latitude (JGD2011,
# which is WGS 84 to well under a metre), and municipalities.json (code →
# [pref, name]).
#
# N03 draws each designated city's wards: they are joined into their city
# (Yokohama's 18 into 14100: its wards' lowest code, to the ten), so the
# municipalities are the 1,741 the Ministry of Internal Affairs counts, Tokyo's
# 23 special wards among them. Areas N03 leaves to no municipality
# (所属未定地: a lake or a summit two municipalities have yet to settle) are
# left out. The lines are drawn as they are held, as Natural Earth draws
# them (asia.mjs): the six villages N03 keeps for the Kuril Islands Russia
# holds (01695–01700), the Habomai islets that Nemuro's outline takes in, and
# Takeshima in Okinoshima's are left out.
#
# N03 is drawn at 1:25,000. The municipalities are simplified together
# (shapely's coverage simplification, about 40 m), so neighbours keep one
# shared border, then written to six decimals.
import glob
import json
import os
import sys
import pyogrio
import shapely
from shapely.geometry import mapping

TOLERANCE = 0.0004  # degrees (about 40 m)
SPECK = 2e-8        # square degrees (about 200 m²): islets smaller than this are dropped
HELD_ELSEWHERE = {'01695', '01696', '01697', '01698', '01699', '01700'}  # the southern Kurils' villages
# Parts of a municipality held elsewhere, by where they lie: Nemuro's Habomai
# islets (east of Cape Nosappu, 145.82°E) and Okinoshima's Takeshima (west of
# the Oki Islands, at 131.9°E).
HELD_PARTS = {'01223': lambda x: x > 145.825, '32528': lambda x: x < 132.5}

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)


def polys(g):
    parts = [p for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon')]
    parts = [q for p in parts for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


munis = {}  # code → {pref, name, parts}
for pref in range(1, 48):
    files = sorted(glob.glob(os.path.join(src, f'N03-*_{pref:02d}_GML.zip')))
    if not files:
        sys.exit(f'japan: no N03 file for prefecture {pref:02d} in {src}')
    zipname = os.path.basename(files[-1])
    meta, _, wkb, f = pyogrio.raw.read(f'/vsizip/{files[-1]}/{zipname.replace("_GML.zip", ".shp")}')
    names = list(meta['fields'])
    col = {n: f[names.index(n)] for n in names}
    wards = {}  # (designated city name) → ward codes
    for i in range(len(wkb)):
        code, city, ward = col['N03_007'][i], col['N03_004'][i], col['N03_005'][i]
        if not code or code.endswith('000') or city == '所属未定地' or code in HELD_ELSEWHERE:
            continue
        if ward:
            wards.setdefault(city, set()).add(code)
    city_code = {city: str(int(min(codes)) // 10 * 10).zfill(5) for city, codes in wards.items()}
    for i in range(len(wkb)):
        code, city, ward = col['N03_007'][i], col['N03_004'][i], col['N03_005'][i]
        if not code or code.endswith('000') or city == '所属未定地' or code in HELD_ELSEWHERE:
            continue
        if ward:
            code = city_code[city]
        g = shapely.make_valid(shapely.from_wkb(wkb[i]))
        if code in HELD_PARTS:
            g = shapely.MultiPolygon([p for p in shapely.get_parts(polys(g)) if not HELD_PARTS[code](p.representative_point().x)])
        m = munis.setdefault(code, {'pref': f'{pref:02d}', 'name': city, 'parts': []})
        m['parts'].append(g)
    print(f'japan: {pref:02d} {zipname}: {sum(1 for m in munis.values() if m["pref"] == f"{pref:02d}")} municipalities', flush=True)

codes = sorted(munis)
merged = [polys(shapely.union_all(munis[c]['parts'])) for c in codes]
print(f'japan: {len(codes)} municipalities, {sum(shapely.get_num_coordinates(g) for g in merged)} points; simplifying', flush=True)
simple = shapely.coverage_simplify(merged, TOLERANCE)
simple = [polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for g in simple]
print(f'japan: {sum(shapely.get_num_coordinates(g) for g in simple)} points after', flush=True)


def save(path, items):
    feats = [{'type': 'Feature', 'properties': p, 'geometry': mapping(g)} for p, g in items if not g.is_empty]
    with open(path, 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh)


def without_specks(g, hole=1e-4):
    return polys(shapely.MultiPolygon([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > hole])
                                       for p in shapely.get_parts(polys(g))]))


save(f'{out}/municipalities.geojson', [({'code': c, 'pref': munis[c]['pref'], 'name': munis[c]['name']}, g) for c, g in zip(codes, simple)])
prefs = sorted({m['pref'] for m in munis.values()})
pref_geoms = {p: without_specks(shapely.union_all([g for c, g in zip(codes, simple) if munis[c]['pref'] == p])) for p in prefs}
save(f'{out}/prefectures.geojson', [({'pref': p}, g) for p, g in pref_geoms.items()])
save(f'{out}/nation.geojson', [({'id': 'jp'}, polys(shapely.union_all(list(pref_geoms.values()))))])
with open(f'{out}/municipalities.json', 'w') as fh:
    json.dump({c: [munis[c]['pref'], munis[c]['name']] for c in codes}, fh, ensure_ascii=False)
print(f'japan: {len(codes)} municipalities in {len(prefs)} prefectures', flush=True)

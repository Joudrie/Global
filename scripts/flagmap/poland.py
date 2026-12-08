# Flag Map: Poland's gminy and powiaty from GUGiK's Państwowy Rejestr Granic
# (poland.mjs → prgFiles), fitted to the voivodeships as Flag Map draws them
# (a1/pl.json: Natural Earth's), as germany.py fits VG250 to Germany's states:
# so each level fills the area it opens from exactly, with no sliver of sea,
# and never crosses into a neighbour.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python poland.py <A03_Granice_gmin.shp> <voivodeships.geojson> <out dir>
# <voivodeships.geojson>: the voivodeships as a1/pl.json draws them, in
# longitude and latitude (props: id, "PL-MA"). PRG's gminy are in longitude
# and latitude (ETRS89), surveyed to the centimetre: they are first simplified
# as one coverage (about 10 m: shared borders stay shared), which is still far
# finer than any zoom Flag Map shows them at.
#
# PRG's voivodeship borders are where Natural Earth's run, to a kilometre or so
# (1:10 million). Each voivodeship's gminy are cut to its shape, and what's left
# of it (land PRG gives a neighbouring voivodeship, or sea Natural Earth draws
# as land) goes to the nearest of its gminy (each point of it to the gmina
# whose border is closest: a Voronoi split; a piece no border point reaches,
# whole to the nearest one). A gmina Natural Earth's border leaves nothing of
# (Bełżec, which it puts in Subcarpathia) keeps its own shape, taken out of
# its neighbours'. A crumb the cut leaves apart from the rest of its gmina
# goes to the neighbour it shares the most border with. Nothing outside Poland's outline is kept: PRG's coastal
# gminy take in their internal waters (the Bay of Puck, the Gulf of Gdańsk's
# inner part, the Szczecin and Vistula Lagoons), which Flag Map draws as sea.
# Each powiat is then the union of its gminy, so the two levels meet exactly.
#
# Writes <out dir>/gminy.geojson (props: teryt, the seven-digit TERYT code;
# name, PRG's) and powiaty.geojson (props: teryt, the four-digit code), in
# longitude and latitude, to six decimals.
import json
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by
SIMPLIFY = 1e-4  # degrees (about 10 m): PRG's centimetre borders, simplified as one coverage

src, voiv_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)

VOIVODESHIPS = {'02': 'DS', '04': 'KP', '06': 'LU', '08': 'LB', '10': 'LD', '12': 'MA', '14': 'MZ', '16': 'OP',
                '18': 'PK', '20': 'PD', '22': 'PM', '24': 'SL', '26': 'SK', '28': 'WN', '30': 'WP', '32': 'ZP'}


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


with open(voiv_file) as fh:
    voiv_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(voiv_shape.values()))
shapely.prepare(outline)


meta, _, wkb, f = pyogrio.raw.read(src, columns=['JPT_KOD_JE', 'JPT_NAZWA_'], encoding='utf-8')
names = list(meta['fields'])
codes, labels = f[names.index('JPT_KOD_JE')], f[names.index('JPT_NAZWA_')]
geoms = shapely.make_valid(shapely.from_wkb(wkb))
geoms = shapely.coverage_simplify(geoms, SIMPLIFY)
areas = {str(codes[i]).strip(): {'name': str(labels[i]).strip(), 'shape': polys(shapely.make_valid(geoms[i]))} for i in range(len(codes))}
print(f'poland: {len(areas)} gminy', flush=True)


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness. Returns key → shape, and the keys of those
    that kept their own shape."""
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
        # What no border point reached goes whole to the nearest gmina.
        rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
        keys = [k for k, g in cut.items() if not g.is_empty]
        tree = shapely.STRtree([cut[k] for k in keys])
        gained = {}
        for part in shapely.get_parts(rest):
            if part.area >= SPECK * 100:
                gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
        for k, parts in gained.items():
            cut[k] = polys(shapely.union_all([cut[k], *parts]))
    # A gmina Natural Earth's border leaves nothing of keeps its own shape,
    # inside Poland: no place is lost.
    own = {}
    for k, g in members.items():
        if cut[k].is_empty:
            o = polys(shapely.intersection(g, outline))
            if not o.is_empty:
                own[k] = cut[k] = o
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}, own


fitted, owns = {}, {}
for w, iso in VOIVODESHIPS.items():
    members = {k: a['shape'] for k, a in areas.items() if k[:2] == w}
    got, own = fit(voiv_shape[iso], members)
    fitted.update(got)
    owns.update(own)
    print(f'poland: {iso} {len(members)} gminy', flush=True)
# (A gmina that kept its own shape is taken out of its neighbours, in whichever voivodeship they are.)
for k, o in owns.items():
    print(f'poland: {k} ({areas[k]["name"]}) keeps its own shape', flush=True)
    for j, h in fitted.items():
        if j != k and not h.is_empty and h.intersects(o):
            fitted[j] = polys(shapely.make_valid(shapely.set_precision(shapely.difference(h, o), 1e-6)))

# Slivers: where Natural Earth's border crosses PRG's back and forth, a gmina
# can be left a crumb apart from the rest of it. A detached piece under
# CRUMB (about half a square kilometre) and a twentieth of the gmina's main
# piece goes to the gmina of its voivodeship it shares the most border with.
CRUMB = 7e-5
moved = 0
for k in sorted(fitted):
    parts = sorted(shapely.get_parts(fitted[k]), key=lambda p: -p.area)
    keep = parts[:1]
    for p in parts[1:]:
        best, length = None, 0.0
        if p.area < CRUMB and p.area < parts[0].area / 20:
            for j, h in fitted.items():
                if j != k and j[:2] == k[:2] and h.intersects(p):
                    shared = shapely.intersection(p.boundary, h.boundary).length
                    if shared > length:
                        best, length = j, shared
        if best:
            fitted[best] = polys(shapely.make_valid(shapely.set_precision(shapely.union_all([fitted[best], p]), 1e-6)))
            moved += 1
        else:
            keep.append(p)
    if len(keep) < len(parts):
        fitted[k] = polys(shapely.MultiPolygon(keep))
print(f'poland: {moved} crumbs given to their neighbours', flush=True)

powiaty = {}
for k, g in fitted.items():
    powiaty.setdefault(k[:4], []).append(g)
powiaty = {p: polys(shapely.make_valid(shapely.set_precision(shapely.union_all(gs), 1e-6))) for p, gs in powiaty.items()}


def save(name, feats):
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'poland: {name}: {len(feats)}', flush=True)


save('gminy', [{'type': 'Feature', 'properties': {'teryt': k, 'name': areas[k]['name']}, 'geometry': mapping(g)}
               for k, g in sorted(fitted.items()) if not g.is_empty])
save('powiaty', [{'type': 'Feature', 'properties': {'teryt': k}, 'geometry': mapping(g)}
                 for k, g in sorted(powiaty.items()) if not g.is_empty])

# Flag Map: France's communes from IGN's ADMIN EXPRESS COG CARTO (common.mjs →
# aeCommunes; the edition of 1 January 2026, Licence Ouverte / Etalab 2.0),
# fitted to the départements as Flag Map draws them (a2/FR-*.json: Natural
# Earth's), as mexico.py fits INEGI's municipalities to Mexico's states: so the
# level fills the département it opens from exactly, with no sliver of sea, and
# never crosses into a neighbour.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python france.py <commune.fgb> <departements.geojson> <out dir>
#   python france.py --list <commune.fgb> <out.json>
# <commune.fgb>: ADMIN EXPRESS COG CARTO's communes, in longitude and latitude
# (WGS84G). <departements.geojson>: the départements as a2/FR-*.json draw them,
# in longitude and latitude (props: id, "FR-29"). Only metropolitan France's
# communes (INSEE codes not starting "97") are read.
#
# Natural Earth's borders between the départements run up to a few kilometres
# from IGN's (1:10 million against ADMIN EXPRESS COG CARTO's 1:50,000 or so).
# Each département's communes are cut to its shape, and what's left of the
# département (land IGN gives a neighbouring one, or sea Natural Earth draws as
# land) goes to the nearest of its communes (each point of it to the commune
# whose border is closest: a Voronoi split; an island IGN leaves out, whole to
# the nearest one). Islands Natural Earth leaves out (Sein, Molène, the Îles
# d'Hyères…) are kept as IGN draws them: a part of a commune wholly outside
# France's outline.
#
# Writes <out dir>/communes.geojson (props: insee, the five-character INSEE
# code; nom, the official name), in longitude and latitude, to six decimals,
# unsimplified (geo.mjs simplifies it for its zoom). --list writes only
# { insee: name } for every metropolitan commune (flags.mjs matches flags by it).
import json
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by


def read(src, geometry=True):
    meta, _, wkb, f = pyogrio.raw.read(src, columns=['code_insee', 'nom_officiel'], read_geometry=geometry)
    names = list(meta['fields'])
    col = {n: f[names.index(n)] for n in names}
    out = {}
    for i in range(len(col['code_insee'])):
        code = col['code_insee'][i]
        if code.startswith('97'):
            continue
        out[code] = {'nom': col['nom_officiel'][i], 'wkb': wkb[i] if geometry else None}
    return out


if sys.argv[1] == '--list':
    communes = read(sys.argv[2], geometry=False)
    with open(sys.argv[3], 'w') as fh:
        json.dump({k: c['nom'] for k, c in sorted(communes.items())}, fh, ensure_ascii=False)
    print(f'france: {len(communes)} communes listed', flush=True)
    sys.exit(0)

src, depts_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


with open(depts_file) as fh:
    dept_shape = {f['properties']['id'][3:]: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(dept_shape.values()))
shapely.prepare(outline)

areas = {k: {'nom': c['nom'], 'shape': polys(shapely.make_valid(shapely.from_wkb(c['wkb'])))} for k, c in read(src).items()}
print(f'france: {len(areas)} communes', flush=True)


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
    # What no border point reached (an island of the département's IGN draws
    # apart, or not at all) goes whole to the nearest commune.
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
    # A commune Natural Earth's border leaves nothing of keeps its own shape,
    # inside France: no place is lost.
    for k, g in members.items():
        if cut[k].is_empty:
            own = polys(shapely.intersection(g, outline))
            if own.is_empty:
                own = g  # (wholly outside the outline: an island, kept below)
            cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
            cut[k] = own
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if not shapely.intersects(p, outline)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


fitted = {}
for dep in sorted(dept_shape):
    members = {k: a['shape'] for k, a in areas.items() if k[:2] == dep}
    if not members:
        continue
    fitted.update(fit(dept_shape[dep], members))
    print(f'france: {dep} {len(members)}', flush=True)

out_feats = [{'type': 'Feature', 'properties': {'insee': k, 'nom': areas[k]['nom']}, 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
with open(os.path.join(out, 'communes.geojson'), 'w') as fh:
    json.dump({'type': 'FeatureCollection', 'features': out_feats}, fh, ensure_ascii=False)
print(f'france: communes: {len(out_feats)} of {len(areas)} ({len(areas) - len(out_feats)} wholly outside)', flush=True)

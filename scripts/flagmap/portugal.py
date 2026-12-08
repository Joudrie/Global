# Flag Map: Portugal's municipalities (concelhos) and parishes (freguesias)
# from DGT's Carta Administrativa Oficial de Portugal, CAOP2025 (portugal.mjs
# → caopDir; © Direção-Geral do Território, CC BY 4.0), fitted to the
# districts and autonomous regions as Flag Map draws them (a1/pt.json: Natural
# Earth's), as germany.py fits VG250's districts and municipalities: so each
# level fills the area it opens from exactly, with no sliver of sea, and never
# crosses into Spain.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python portugal.py <CAOP folder> <districts.geojson> <neighbours.geojson> <out dir>
#   python portugal.py --list <CAOP folder> <out.json>
# <districts.geojson>: the districts and the Azores and Madeira as a1/pt.json
# draws them, in longitude and latitude (props: id, "PT-01", "PT-20").
# <neighbours.geojson>: Spain as a1/es.json draws it, likewise: a piece of a
# municipality outside Portugal's outline is kept as an island only when it
# touches neither (Natural Earth's border with Spain runs up to a kilometre
# from the CAOP's).
#
# The CAOP comes in four GeoPackages: the mainland (ETRS89 / Portugal TM06),
# Madeira (PTRA08 / UTM zone 28N) and the Azores' western and central-eastern
# groups (PTRA08 / UTM zones 25N and 26N). Each is read with its own inverse
# transverse Mercator (PTRA08 and ETRS89 agree to the centimetre).
#
# A municipality's code (DICO, "1106": Lisboa) is its district's two digits
# and its own two; the Madeiran islands' are 31 and 32, the Azorean 41 to 49.
# A parish's (DICOFRE, "110658") is its municipality's four and its own two.
# Each district's (or region's) municipalities are cut to its shape, and what's
# left of it (land the CAOP gives a neighbouring district, or sea Natural Earth
# draws as land) goes to the nearest of them (a Voronoi split of the border
# points; a piece no border point reaches, whole to the nearest); each
# municipality's parishes likewise to the municipality as fitted. Islands
# Natural Earth leaves out (the Berlengas, the Desertas, the Selvagens, the
# Azores' islets) are kept as the CAOP draws them.
#
# Writes <out dir>/municipalities.geojson (props: dico; name, the CAOP's
# official name) and parishes.geojson (props: dicofre; name), in longitude and
# latitude, to six decimals, unsimplified (geo.mjs simplifies each level for
# its zoom). A municipality that is one parish (São João da Madeira, Barrancos,
# Corvo…) is the last level: its parish isn't written.
# --list writes { "m": { DICO: [name, district or island] }, "f": { DICOFRE: name } }
# for flags.mjs.
import json
import math
import os
import sys
import numpy
import pyogrio
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.002  # degrees (about 200 m): the spacing of border points the Voronoi split goes by

# The four GeoPackages: file, layer prefix.
FILES = [('Continente_CAOP2025.gpkg', 'cont'), ('ArqMadeira_CAOP2025.gpkg', 'ram'),
         ('ArqAcores_GOcidental_CAOP2025.gpkg', 'raa_oci'), ('ArqAcores_GCentral_GOriental_CAOP2025.gpkg', 'raa_cen_ori')]
# Their projections: latitude and longitude of origin, scale, false easting and northing.
TM = {'EPSG:3763': (39.668258333333, -8.133108333333, 1.0, 0.0, 0.0),   # ETRS89 / Portugal TM06
      'EPSG:5014': (0.0, -33.0, 0.9996, 500000.0, 0.0),                    # PTRA08 / UTM zone 25N
      'EPSG:5015': (0.0, -27.0, 0.9996, 500000.0, 0.0),                    # PTRA08 / UTM zone 26N
      'EPSG:5016': (0.0, -15.0, 0.9996, 500000.0, 0.0)}                    # PTRA08 / UTM zone 28N

# The inverse transverse Mercator (Krüger's series to n⁴, well under a
# millimetre here), on GRS 1980, with a latitude of origin.
A, F = 6378137.0, 1 / 298.257222101
N = F / (2 - F)
E = math.sqrt(F * (2 - F))
AA = A / (1 + N) * (1 + N ** 2 / 4 + N ** 4 / 64)
ALPHA = [N / 2 - 2 * N ** 2 / 3 + 5 * N ** 3 / 16 + 41 * N ** 4 / 180,
         13 * N ** 2 / 48 - 3 * N ** 3 / 5 + 557 * N ** 4 / 1440,
         61 * N ** 3 / 240 - 103 * N ** 4 / 140,
         49561 * N ** 4 / 161280]
BETA = [N / 2 - 2 * N ** 2 / 3 + 37 * N ** 3 / 96 - N ** 4 / 360,
        N ** 2 / 48 + N ** 3 / 15 - 437 * N ** 4 / 1440,
        17 * N ** 3 / 480 - 37 * N ** 4 / 840,
        4397 * N ** 4 / 161280]
DELTA = [2 * N - 2 * N ** 2 / 3 - 2 * N ** 3 + 116 * N ** 4 / 45,
         7 * N ** 2 / 3 - 8 * N ** 3 / 5 - 227 * N ** 4 / 45,
         56 * N ** 3 / 15 - 136 * N ** 4 / 35,
         4279 * N ** 4 / 630]


def tm_inverse(lat0, lon0, k0, fe, fn):
    phi = math.radians(lat0)
    chi0 = math.asin(math.tanh(math.atanh(math.sin(phi)) - E * math.atanh(E * math.sin(phi))))
    xi0 = chi0 + sum(a * math.sin(2 * j * chi0) for j, a in enumerate(ALPHA, start=1))
    lam0 = math.radians(lon0)

    def inv(xy):
        xi = (xy[:, 1] - fn) / (k0 * AA) + xi0
        eta = (xy[:, 0] - fe) / (k0 * AA)
        xi1, eta1 = xi.copy(), eta.copy()
        for j, b in enumerate(BETA, start=1):
            xi1 -= b * numpy.sin(2 * j * xi) * numpy.cosh(2 * j * eta)
            eta1 -= b * numpy.cos(2 * j * xi) * numpy.sinh(2 * j * eta)
        chi = numpy.arcsin(numpy.sin(xi1) / numpy.cosh(eta1))
        lat = chi.copy()
        for j, d in enumerate(DELTA, start=1):
            lat += d * numpy.sin(2 * j * chi)
        lon = lam0 + numpy.arctan2(numpy.sinh(eta1), numpy.cos(xi1))
        return numpy.column_stack([numpy.degrees(lon), numpy.degrees(lat)])
    return inv


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def read(src, level, code, geometry=True):
    """Every GeoPackage's municipalities or parishes: code → { name, district, shape }."""
    out = {}
    for file, prefix in FILES:
        meta, _, wkb, f = pyogrio.raw.read(os.path.join(src, file), layer=f'{prefix}_{level}', read_geometry=geometry)
        names = list(meta['fields'])
        col = {n: f[names.index(n)] for n in names}
        inv = tm_inverse(*TM[meta['crs']]) if geometry else None
        for i in range(len(col[code])):
            a = {'name': col['freguesia' if level == 'freguesias' else 'municipio'][i], 'district': col['distrito_ilha'][i]}
            if geometry:
                a['shape'] = polys(shapely.make_valid(shapely.transform(shapely.from_wkb(wkb[i]), inv)))
            if col[code][i] in out:
                raise SystemExit(f'portugal: {col[code][i]} twice')
            out[col[code][i]] = a
    return out


def region_of(dico):
    """A municipality's district or autonomous region, as a1/pt.json has it."""
    d = dico[:2]
    return 'PT-30' if d[0] == '3' else 'PT-20' if d[0] == '4' else f'PT-{d}'


if sys.argv[1] == '--list':
    src, out_file = sys.argv[2], sys.argv[3]
    m = read(src, 'municipios', 'dtmn', geometry=False)
    f = read(src, 'freguesias', 'dtmnfr', geometry=False)
    with open(out_file, 'w') as fh:
        json.dump({'m': {k: [v['name'], v['district']] for k, v in sorted(m.items())}, 'f': {k: v['name'] for k, v in sorted(f.items())}}, fh, ensure_ascii=False)
    print(f'portugal: {len(m)} municipalities, {len(f)} parishes', flush=True)
    sys.exit(0)

src, districts_file, neighbours_file, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(out, exist_ok=True)

with open(districts_file) as fh:
    district_shape = {f['properties']['id']: shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']}
outline = shapely.union_all(list(district_shape.values()))
shapely.prepare(outline)
with open(neighbours_file) as fh:
    spain = shapely.union_all([shapely.make_valid(shape(f['geometry'])) for f in json.load(fh)['features']])
shapely.prepare(spain)


def offshore(part):
    """A piece wholly outside Portugal's outline, and not in Spain: an island Natural Earth leaves out."""
    return not shapely.intersects(part, outline) and not shapely.intersects(part, spain)


def fit(frame, members):
    """Members (key → shape) fitted to `frame`: each cut to it, and what's left
    of it shared out by nearness; offshore islands kept. Returns key → shape."""
    shapely.prepare(frame)
    cut = {k: polys(shapely.intersection(g, frame)) for k, g in members.items()}
    left = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
    if not left.is_empty and any(not g.is_empty for g in cut.values()):
        # Border points of the members near what's left, each labelled with its member.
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
    # What no border point reached (an island Natural Earth draws that the
    # CAOP's coast leaves a gap around) goes whole to the nearest member.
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
    # A member the frame leaves nothing of, or next to nothing (parishes of
    # Mesão Frio and Vizela, which Natural Earth's district border cuts their
    # municipalities down to a third; a fajã on Madeira's coast that its
    # coarse coast misses), takes the strip of the frame nearest it, wide
    # enough for half its own size or an even share of the frame, whichever is
    # less, from whoever had it: no place is lost or left a sliver, and none
    # reaches past its frame into a neighbour's. (Biggest first; one left short
    # by that takes its own strip in turn.)
    want = {k: min(g.area / 2, frame.area / len(members) / 2) for k, g in members.items()}
    granted = set()
    for _ in range(2 * len(members)):
        short = sorted((k for k in members if cut[k].area < want[k] / 4 and k not in granted), key=lambda k: -members[k].area)
        if not short:
            break
        k = short[0]
        g = members[k]
        granted.add(k)
        reach = shapely.distance(g, frame) + max(STEP, math.sqrt(g.area) / 4)
        for _ in range(8):
            piece = polys(shapely.difference(shapely.intersection(frame, g.buffer(reach)), shapely.union_all([cut[j] for j in granted if j != k] or [shapely.Point()])))
            if piece.area >= want[k]:
                break
            reach *= 1.5
        if piece.is_empty:
            continue
        cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, piece))) for j, h in cut.items()}
        cut[k] = polys(shapely.union_all([cut[k], piece]))
    for k, g in members.items():
        islands = [p for p in shapely.get_parts(g) if offshore(p)]
        if islands:
            cut[k] = polys(shapely.union_all([cut[k], *islands]))
    return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}


municipalities = read(src, 'municipios', 'dtmn')
parishes = read(src, 'freguesias', 'dtmnfr')
print(f'portugal: {len(municipalities)} municipalities, {len(parishes)} parishes', flush=True)
fitted_munis = {}
for rid in sorted(district_shape):
    members = {k: m['shape'] for k, m in municipalities.items() if region_of(k) == rid}
    if not members:
        raise SystemExit(f'portugal: no municipalities in {rid}')
    fitted_munis.update(fit(district_shape[rid], members))
    print(f'portugal: {rid} {len(members)} municipalities', flush=True)
fitted_parishes = {}
for dico in sorted(fitted_munis):
    members = {k: p['shape'] for k, p in parishes.items() if k[:4] == dico}
    if len(members) > 1:
        fitted_parishes.update(fit(fitted_munis[dico], members))


def save(name, key, areas, fitted):
    feats = [{'type': 'Feature', 'properties': {key: k, 'name': areas[k]['name']}, 'geometry': mapping(g)}
             for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(os.path.join(out, f'{name}.geojson'), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'portugal: {name}: {len(feats)} written', flush=True)


save('municipalities', 'dico', municipalities, fitted_munis)
save('parishes', 'dicofre', parishes, fitted_parishes)

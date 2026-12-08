# Flag Map: a country's level below its first, from its config (country.mjs):
# the boundaries fitted to the parents as the map already draws them, and the
# numbered sheet of the flags found, to review by eye.
#
# Run by country.mjs through common.mjs's python(), with the pinned shapely and Pillow:
#   python country.py fit <members.geojson> <parents.geojson> <options.json> <out.geojson>
#   python country.py sheet <flags.json> <out.png>
#   python country.py layer <file> <layer> <code field> <name field> <simplify> <out.geojson> [<where>]
#
# fit: <members.geojson>: the source's areas (props: code; parent, the parent's
# code, or null to place it by where its land lies). <parents.geojson>: the
# parents as the map draws them, in longitude and latitude (props: id, code).
# <options.json>: { islands: { minArea, neighbours: <a geojson file or null> },
# extra: <geojson or null> (areas the source doesn't draw, props code, name,
# parent: each the shape of its name inside its parent, less the source's land:
# Colombia's áreas no municipalizadas), place: <geojson or null> (where
# `parent` is null: the parent each area's land mostly lies in) }.
#
# The same fit as colombia.py and argentina.py (and germany.py, mexico.py):
# each parent's areas are cut to its shape, and what's left of it (land the
# source gives a neighbouring parent, or sea the map's coarser outline draws
# as land) goes to the nearest of its areas (each point of it to the area
# whose border is closest: a Voronoi split; what no border point reaches,
# whole to the nearest one). An area the map's border leaves nothing of keeps
# its own shape. Islands the map's outline leaves out are kept as the source
# draws them, when at least `minArea` square degrees and touching no
# neighbouring country as the map draws it. A parent with one area is that
# area. So the level fills the parent it opens from exactly, with no sliver of
# sea, and never crosses into a neighbour.
#
# Writes <out.geojson> (props: code, parent), in longitude and latitude, to
# six decimals, unsimplified (country.mjs simplifies it for its zoom).
import json
import sys
import unicodedata

import numpy
import shapely
from shapely.geometry import shape, mapping

SPECK = 1e-9  # square degrees (about 10 m²): crumbs the cut leaves are dropped
STEP = 0.004  # degrees (about 400 m): the spacing of border points the Voronoi split goes by
NEAR = 0.25  # degrees (about 25 km): how far off the map's coast an island area may lie and still go to the nearest parent


def polys(g):
    parts = [q for p in shapely.get_parts(g) if p.geom_type in ('Polygon', 'MultiPolygon') for q in shapely.get_parts(p) if q.area > SPECK]
    return shapely.MultiPolygon(parts) if parts else shapely.MultiPolygon()


def union(gs):
    """union_all, or where GEOS trips on near-degenerate Voronoi cells (a TopologyException), the same snapped to 1e-7 degrees."""
    try:
        return shapely.union_all(gs)
    except shapely.errors.GEOSException:
        return shapely.union_all([shapely.make_valid(g) for g in gs], grid_size=1e-7)


def read(file):
    with open(file) as fh:
        return json.load(fh)['features']


def fold(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()


def fit_level(members_file, parents_file, options_file, out_file):
    with open(options_file) as fh:
        opts = json.load(fh)
    parents = {f['properties']['code']: shapely.make_valid(shape(f['geometry'])) for f in read(parents_file)}
    ids = {f['properties']['code']: f['properties']['id'] for f in read(parents_file)}
    outline = shapely.union_all(list(parents.values()))
    shapely.prepare(outline)
    isl = opts.get('islands') or {}
    min_island = isl.get('minArea') or 0
    neighbours = shapely.union_all([shapely.make_valid(shape(f['geometry'])) for f in read(isl['neighbours'])]) if isl.get('neighbours') else None
    if neighbours is not None:
        shapely.prepare(neighbours)

    areas, parent_of = {}, {}
    for f in read(members_file):
        code = f['properties']['code']
        g = polys(shapely.make_valid(shape(f['geometry'])))
        # (A source in pieces, one feature each: one area.)
        areas[code] = polys(shapely.union_all([areas[code], g])) if code in areas else g
        parent_of[code] = f['properties'].get('parent')
    print(f'country: {len(areas)} areas from the source', flush=True)

    # Where the source gives no parent: the parent most of its land lies in, or,
    # for an island off a coast the map draws coarsely (Mombasa Island, Corisco),
    # the nearest one within NEAR degrees.
    placed_near, placed = set(), set()
    for code, g in areas.items():
        if parent_of[code] is None:
            placed.add(code)
            best = max(parents, key=lambda p: shapely.intersection(g, parents[p]).area)
            if shapely.intersection(g, parents[best]).area <= 0:
                best = min(parents, key=lambda p: g.distance(parents[p]))
                if g.distance(parents[best]) > NEAR:
                    raise SystemExit(f'country: {code} lies in none of the parents')
                placed_near.add(code)
            parent_of[code] = best
        elif parent_of[code] not in parents:
            raise SystemExit(f'country: {code}: no parent {parent_of[code]} on the map')

    # Areas the source doesn't draw: the shape of each one's name inside its parent, less the source's land.
    if opts.get('extra'):
        land = shapely.union_all(list(areas.values()))
        extra = [(f['properties'].get('name') or '', shapely.make_valid(shape(f['geometry']))) for f in read(opts['extra']['file'])]
        for code, (name, parent) in opts['extra']['areas'].items():
            frame = parents[parent]
            hits = [g for n, g in extra if fold(n) == fold(name) and shapely.intersection(g, frame).area > 0.5 * g.area]
            if len(hits) != 1:
                raise SystemExit(f'country: {len(hits)} shapes for {code} ({name}) in the extra source')
            if code in areas:
                raise SystemExit(f'country: {code} is in the source too')
            areas[code] = polys(shapely.difference(hits[0], land))
            parent_of[code] = parent
        print(f'country: {len(opts["extra"]["areas"])} areas from the extra source', flush=True)

    # Each area lies (mostly) in the parent its code names, measured on the land
    # the map draws of it (a source that counts its sea, as Sweden's RegSO does,
    # would fail a coastal area otherwise); an area the map draws no land of (an
    # island its outline leaves out: Öckerö) is taken at its code's word.
    # (Not for one placed by its land or nearness above: a coastal area mostly off
    # the map's coarse coast is still in the parent it lies most in.)
    # (`lenient`: the parent the source names wins wherever the map's coarser outline of
    # it holds any of the area, or lies within NEAR of it: Seoul's gu on Natural Earth's
    # Seoul; only an area clear of it goes where its land lies.)
    lenient = bool(opts.get('lenient'))
    for code, g in areas.items():
        if code in placed_near:
            continue
        if lenient:
            given = parents[parent_of[code]]
            if shapely.intersection(g, given).area > 0 or g.distance(given) <= NEAR:
                continue
            best = max(parents, key=lambda d: shapely.intersection(g, parents[d]).area)
            if shapely.intersection(g, parents[best]).area > 0:
                print(f'country: {code} lies clear of {ids[parent_of[code]]}: in {ids[best]}', flush=True)
                parent_of[code] = best
            continue
        land = shapely.intersection(g, outline).area
        if land > 0 and shapely.intersection(g, parents[parent_of[code]]).area < 0.2 * land:
            best = max(parents, key=lambda d: shapely.intersection(g, parents[d]).area)
            # (An area off every parent's outline, given its parent (`overrides`: an island group the map's outline leaves out): as given.)
            if code in placed or best == parent_of[code] or shapely.intersection(g, parents[best]).area <= 0:
                continue
            raise SystemExit(f'country: {code} lies in {ids[best]}, not {ids[parent_of[code]]}')

    def island(p):
        return not shapely.intersects(p, outline) and p.area >= min_island and (neighbours is None or not shapely.intersects(p, neighbours))

    def fit(frame, members):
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
                try:
                    cells = shapely.get_parts(shapely.voronoi_polygons(shapely.MultiPoint(pts[idx]), extend_to=near.envelope.buffer(1), ordered=True))
                except shapely.errors.GEOSException:
                    # (Points GEOS can't triangulate as they are: snapped to about 10 cm, and each cell
                    # matched to the point it holds, as GEOS can't keep their order then.)
                    uniq, idx = numpy.unique(numpy.round(pts, 6), axis=0, return_index=True)
                    try:
                        raw = shapely.get_parts(shapely.voronoi_polygons(shapely.MultiPoint(pts[idx]), tolerance=1e-6, extend_to=near.envelope.buffer(1)))
                    except shapely.errors.GEOSException:  # (still not: the rest goes whole to the nearest area, below)
                        raw = numpy.array([])
                    seeds = shapely.points(pts[idx])
                    hold = shapely.STRtree(raw)
                    pairs = hold.query(seeds, predicate='intersects') if len(raw) else ([], [])
                    first = {}
                    for s_i, c_i in zip(*pairs):
                        first.setdefault(int(s_i), int(c_i))
                    keep = [k for k in range(len(idx)) if k in first]
                    cells, idx = [raw[first[k]] for k in keep], idx[keep]
                gained = {}
                for cell, i in zip(cells, idx):
                    gained.setdefault(owner[i], []).append(cell)
                for k, cs in gained.items():
                    piece = shapely.intersection(left, union(cs))
                    if not piece.is_empty:
                        cut[k] = polys(shapely.union_all([cut[k], piece]))
            # What no border point reached goes whole to the nearest area.
            rest = polys(shapely.difference(frame, shapely.union_all([g for g in cut.values() if not g.is_empty])))
            keys = [k for k, g in cut.items() if not g.is_empty]
            tree = shapely.STRtree([cut[k] for k in keys])
            gained = {}
            for part in shapely.get_parts(rest):
                if part.area >= SPECK * 100:
                    gained.setdefault(keys[int(tree.query_nearest(part)[0])], []).append(part)
            for k, parts in gained.items():
                cut[k] = polys(shapely.union_all([cut[k], *parts]))
        # An area the map's border leaves nothing of keeps its own shape, inside the country: no place is lost.
        for k, g in members.items():
            if cut[k].is_empty:
                own = polys(shapely.intersection(g, outline))
                if own.is_empty:
                    own = g
                cut = {j: (h if j == k or h.is_empty else polys(shapely.difference(h, own))) for j, h in cut.items()}
                cut[k] = own
                print(f'country: {k} kept its own shape', flush=True)
        for k, g in members.items():
            islands = [p for p in shapely.get_parts(g) if island(p)]
            if islands:
                cut[k] = polys(shapely.union_all([cut[k], *islands]))
        return {k: polys(shapely.make_valid(shapely.set_precision(g, 1e-6))) for k, g in cut.items()}

    fitted = {}
    for code in sorted(parents):
        members = {k: a for k, a in areas.items() if parent_of[k] == code}
        if len(members) > 1:
            fitted.update(fit(parents[code], members))
        else:
            fitted.update({k: parents[code] for k in members})
        print(f'country: {ids[code]} {len(members)}', flush=True)

    feats = [{'type': 'Feature', 'properties': {'code': k, 'parent': parent_of[k]}, 'geometry': mapping(g)} for k, g in sorted(fitted.items()) if not g.is_empty]
    with open(out_file, 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'country: {len(feats)} of {len(areas)} areas', flush=True)
    if len(feats) != len(areas):
        raise SystemExit(f'country: {len(areas) - len(feats)} areas lost')


def layer(file, name, code_field, name_field, simplify, out_file, where=''):
    """One layer of a file GDAL reads (an HDX COD-AB geodatabase, zipped: its
    admin2, admin3; ADMIN EXPRESS's communes), as GeoJSON in longitude and latitude, props: code, name;
    only the features `where` (an OGR SQL filter) picks, where given;
    simplified to `simplify` degrees first where that's above 0 (the COD-ABs
    are drawn far finer than the map, as conform.py simplifies Asia's first levels)."""
    import pyogrio
    meta, _, wkb, fields = pyogrio.raw.read(file, layer=name, columns=[code_field, name_field], where=where or None)
    cols = list(meta['fields'])
    codes, names = fields[cols.index(code_field)], fields[cols.index(name_field)]
    tol = float(simplify)
    feats = []
    for c, n, w in zip(codes, names, wkb):
        if w is None:
            continue
        g = shapely.make_valid(shapely.from_wkb(w))
        if tol > 0:
            g = shapely.make_valid(shapely.simplify(g, tol, preserve_topology=True))
        feats.append({'type': 'Feature', 'properties': {'code': '' if c is None else str(c), 'name': '' if n is None else str(n)},
                      'geometry': mapping(shapely.set_precision(g, 1e-6))})
    with open(out_file, 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False)
    print(f'country: {len(feats)} features from {name}', flush=True)


def sheet(flags_file, out_file):
    """A numbered sheet of the flags found, each with its place's name and
    parent, to check by eye before publishing (never published itself)."""
    import re
    from io import BytesIO
    from PIL import Image, ImageDraw, ImageFont
    import resvg_py
    with open(flags_file) as fh:
        rows = json.load(fh)
    W, H, PAD, TEXT = 150, 100, 10, 44
    cols = 8
    n = max(1, len(rows))
    out = Image.new('RGB', (cols * (W + PAD) + PAD, ((n + cols - 1) // cols) * (H + TEXT + PAD) + PAD), 'white')
    draw = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    except OSError:
        font = ImageFont.load_default()
    for i, r in enumerate(rows):
        x, y = PAD + (i % cols) * (W + PAD), PAD + (i // cols) * (H + TEXT + PAD)
        try:
            if r['path'].lower().endswith('.svg'):
                with open(r['path'], encoding='utf-8', errors='replace') as fh:
                    text = fh.read()
                tag = re.search(r'<svg\b[^>]*>', text, re.I)
                vb = tag and re.search(r'viewBox\s*=\s*["\']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)', tag.group(0), re.I)
                if vb:
                    fixed = re.sub(r'\s(width|height)\s*=\s*["\'][^"\']*["\']', '', tag.group(0))
                    text = text.replace(tag.group(0), re.sub(r'^<svg\b', f'<svg width="{vb.group(1)}" height="{vb.group(2)}"', fixed, flags=re.I), 1)
                im = Image.open(BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=text, width=W * 2, skip_system_fonts=True))))
            else:
                im = Image.open(r['path'])
                im.seek(0)
            im = im.convert('RGBA')
            im.thumbnail((W, H))
            out.paste(im, (x + (W - im.width) // 2, y + (H - im.height) // 2), im)
            draw.rectangle([x + (W - im.width) // 2 - 1, y + (H - im.height) // 2 - 1, x + (W + im.width) // 2, y + (H + im.height) // 2], outline='#999')
        except Exception as e:  # a flag that won't draw is itself worth a look
            draw.text((x + 4, y + H // 2), f'cannot draw: {e}'[:40], fill='red', font=font)
        label = f"{i + 1}. {r['name']}"
        draw.text((x, y + H + 4), label[:26], fill='black', font=font)
        draw.text((x, y + H + 18), (label[26:52] if len(label) > 26 else r.get('note', ''))[:26], fill='black', font=font)
        draw.text((x, y + H + 32), r.get('id', '')[:26], fill='#666', font=font)
    out.save(out_file)
    print(f'country: review sheet of {len(rows)} flags: {out_file}', flush=True)


if __name__ == '__main__':
    if sys.argv[1] == 'fit':
        fit_level(*sys.argv[2:6])
    elif sys.argv[1] == 'sheet':
        sheet(*sys.argv[2:4])
    elif sys.argv[1] == 'layer':
        layer(*sys.argv[2:9])
    else:
        raise SystemExit(f'country.py: no command {sys.argv[1]}')

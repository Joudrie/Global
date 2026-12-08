# Flag Map: each US county's towns and cities, the level below a county.
#
# Run by geo.mjs (common.mjs → python) with the pinned shapely:
#   python us_towns.py <dir>
# Reads <dir>/in.json: { "cache": the Census downloads' folder, "states":
# [state FIPS…], "mcd": [county GEOIDs whose county subdivisions are towns and
# townships], "flagged": [ids with a flag in flags.json], "cousubs": [state
# FIPS with cousub files] }, and the Census cartographic boundary files
# (cb_2023_us_county_500k, cb_2023_<SS>_place_500k, cb_2023_<SS>_cousub_500k).
# Writes <dir>/out/<SS>.json per state: { county GEOID: [area…] }, each area
# { "id", "n", "kind": "cousub" | "place" | "rest", "geometry" } in longitude
# and latitude.
#
# What a county's level holds (common.mjs → usTownCounties decides which kind
# of county it is, from the Census's functional status of its subdivisions):
#   - where the county subdivisions are working towns and townships (New
#     England, New York, Pennsylvania, the Midwest): every subdivision (they
#     tile the county), as for New England, with each flagged incorporated
#     place that isn't itself one of them (a city inside its township, an
#     Illinois city, a New York village) cut out of them and shown on its own
#     (and a subdivision that is a flagged place but has no flag itself shown
#     as that place: Hartford, New York City's boroughs);
#   - everywhere else: the incorporated places (cities, towns, villages,
#     boroughs; never census-designated places), and the rest of the county,
#     its unincorporated land, as one area with no flag ("rest").
# A place in several counties is cut along their borders and shows in each,
# except for a sliver (where two Census layers' lines don't quite meet).
import json
import math
import os
import sys

import pyogrio
import shapely
from shapely.geometry import mapping
from shapely.strtree import STRtree

KM2_PER_DEG2 = 111.32 * 111.32


def read(cache, name, keep):
    base = os.path.join(cache, name, name + '.shp')
    # The Census's files are UTF-8 ("Doña Ana County", "Española"), as their .cpg says.
    cpg = os.path.join(cache, name, name + '.cpg')
    enc = open(cpg).read().strip() if os.path.exists(cpg) else 'UTF-8'
    meta, _, wkb, fields = pyogrio.raw.read(base, encoding=enc)
    cols = list(meta['fields'])
    rows = []
    for i, g in enumerate(wkb):
        props = {c: fields[cols.index(c)][i] for c in keep}
        rows.append((props, shapely.make_valid(shapely.from_wkb(g)) if g is not None else None))
    return rows


def polygonal(g):
    """Only the polygons of a geometry (an intersection can leave lines and points)."""
    if g is None or g.is_empty:
        return None
    if g.geom_type in ('Polygon', 'MultiPolygon'):
        return g
    parts = [p for p in getattr(g, 'geoms', []) if p.geom_type in ('Polygon', 'MultiPolygon')]
    if not parts:
        return None
    return shapely.union_all(parts)


def km2(g):
    """A shape's area in km² (degrees scaled at its latitude: near enough to weigh pieces)."""
    if g is None or g.is_empty:
        return 0.0
    lat = g.centroid.y
    return g.area * KM2_PER_DEG2 * math.cos(math.radians(lat))


# A sliver: about 30 m wide at most, or under 0.02 km² (where two Census
# layers' lines run a little apart). Nothing real is lost: a place's biggest
# piece is always kept, and the smallest incorporated places are ~0.05 km².
SLIVER_M = 30
def sliver(g):
    if g is None or g.is_empty or km2(g) < 0.02:
        return True
    d = SLIVER_M / 111320
    return g.buffer(-d, join_style='mitre').is_empty


def cleaned(g):
    """g without its slivers (each polygon weighed on its own)."""
    g = polygonal(g)
    if g is None:
        return None
    parts = [p for p in getattr(g, 'geoms', [g]) if not sliver(p)]
    return shapely.union_all(parts) if parts else None


def main(work):
    cfg = json.load(open(os.path.join(work, 'in.json')))
    cache, mcd, flagged = cfg['cache'], set(cfg['mcd']), set(cfg['flagged'])
    os.makedirs(os.path.join(work, 'out'), exist_ok=True)
    counties = read(cache, 'cb_2023_us_county_500k', ['STATEFP', 'GEOID', 'NAMELSAD'])
    for st in cfg['states']:
        cs = [(p, g) for p, g in counties if p['STATEFP'] == st]
        places = [(p, polygonal(g)) for p, g in read(cache, f'cb_2023_{st}_place_500k', ['GEOID', 'NAME', 'NAMELSAD', 'LSAD'])
                  if p['LSAD'] != '57' and g is not None]  # never a census-designated place
        subs = []
        if st in cfg['cousubs']:
            subs = [(p, polygonal(g)) for p, g in read(cache, f'cb_2023_{st}_cousub_500k', ['GEOID', 'NAME', 'NAMELSAD'])
                    if not p['GEOID'].endswith('00000') and g is not None]
        tree = STRtree([g for _, g in places])
        # Each place's piece in each county it touches; the biggest is always kept.
        pieces = {}  # county GEOID → [(place props, piece)]
        for cp, cg in cs:
            for i in tree.query(cg, predicate='intersects'):
                pp, pg = places[i]
                piece = polygonal(shapely.intersection(pg, cg))
                if piece is not None:
                    pieces.setdefault(pp['GEOID'], []).append((cp['GEOID'], piece))
        place_props = {p['GEOID']: p for p, _ in places}
        by_county = {}
        for pid, lst in pieces.items():
            props = place_props[pid]
            total = sum(km2(g) for _, g in lst)
            best = max(range(len(lst)), key=lambda k: km2(lst[k][1]))
            for k, (cid, g) in enumerate(lst):
                if k != best and (km2(g) < 0.02 * total or sliver(g)):
                    continue
                g = g if k == best else cleaned(g)
                if g is not None:
                    by_county.setdefault(cid, []).append((props, g))
        out = {}
        for cp, cg in cs:
            cid = cp['GEOID']
            here = sorted(by_county.get(cid, []), key=lambda x: x[0]['GEOID'])
            areas = []
            if cid in mcd:
                own = [(p, g) for p, g in subs if p['GEOID'][:5] == cid]  # (they tile the county)
                carve = []
                as_place = {}  # subdivision GEOID → the flagged place it is
                for pp, pg in here:
                    # A place that is one of the subdivisions (an Ohio or Michigan city, a
                    # Pennsylvania borough) is shown as that subdivision; as the place, in the
                    # subdivision's shape, when only the place has a flag (Hartford's city, not
                    # its town; New York City in each of its boroughs; Springfield, Illinois,
                    # not Capital township).
                    a = pg.area
                    same = [sp for sp, sg in own if sg.area <= a / 0.85 and a <= sg.area / 0.85 and shapely.intersection(pg, sg).area >= 0.85 * min(a, sg.area)]
                    if same:
                        if pp['GEOID'] in flagged and same[0]['GEOID'] not in flagged:
                            as_place[same[0]['GEOID']] = pp
                    elif pp['GEOID'] in flagged:
                        carve.append((pp, pg))
                cut = shapely.union_all([g for _, g in carve]) if carve else None
                for sp, sg in own:
                    g = cleaned(shapely.difference(sg, cut)) if cut is not None else sg
                    if g is None:
                        continue
                    pp = as_place.get(sp['GEOID'])
                    if pp:
                        areas.append({'id': pp['GEOID'], 'n': pp['NAME'], 'lsad': pp['NAMELSAD'], 'kind': 'place', 'geometry': g})
                    else:
                        areas.append({'id': sp['GEOID'], 'n': sp['NAME'], 'lsad': sp['NAMELSAD'], 'kind': 'cousub', 'geometry': g})
                for pp, pg in carve:
                    areas.append({'id': pp['GEOID'], 'n': pp['NAME'], 'lsad': pp['NAMELSAD'], 'kind': 'place', 'geometry': pg})
            else:
                for pp, pg in here:
                    areas.append({'id': pp['GEOID'], 'n': pp['NAME'], 'lsad': pp['NAMELSAD'], 'kind': 'place', 'geometry': pg})
                if areas:
                    rest = cleaned(shapely.difference(cg, shapely.union_all([a['geometry'] for a in areas])))
                    if rest is not None:
                        areas.append({'id': cid + 'r', 'n': cp['NAMELSAD'], 'kind': 'rest', 'geometry': rest})
            if areas:
                for a in areas:
                    a['geometry'] = mapping(a['geometry'])
                out[cid] = areas
        with open(os.path.join(work, 'out', f'{st}.json'), 'w') as f:
            json.dump(out, f)
        sys.stderr.write(f'us_towns {st}: {len(out)} counties, {sum(len(v) for v in out.values())} areas\n')


if __name__ == '__main__':
    main(sys.argv[1])

# Flag Map: Canada's boundaries, from Statistics Canada's 2016 Census boundary
# files as Natural Resources Canada mirrors them (ftp.maps.canada.ca, file
# geodatabases), clipped to the Atlas of Canada 1:1,000,000 landmass so they
# follow the shore (the 2016 files are digital boundaries: they run out into
# the sea and over Hudson Bay). Both Open Government Licence – Canada.
#
# Run by scripts/flagmap/common.mjs (statcan2016), with pinned pyogrio and
# shapely in a virtual environment in the cache, so every machine gets the
# same shapes:  python statcan2016.py <cache dir>
# Reads <cache>/statcan2016/src/, writes <cache>/statcan2016/<level>.shp
# (provinces, divisions, subdivisions) in Canada Atlas Lambert (EPSG:3978).
import sys
import numpy as np
import shapely
from pyogrio import raw
from shapely import from_wkb, to_wkb, STRtree

cache = sys.argv[1]
src, out = f'{cache}/statcan2016/src', f'{cache}/statcan2016'
LEVELS = {
    'provinces': ('province_territory_2016_en.gdb', 'Province_Territory', ['PRUID', 'PRNAME', 'PRENAME', 'PRFNAME']),
    'divisions': ('census_division_2016_en.gdb', 'census_division', ['CDUID', 'CDNAME', 'CDTYPE', 'PRUID']),
    'subdivisions': ('census_subdivisions_2016_en.gdb', 'Census_subdivisions', ['CSDUID', 'CSDNAME', 'CSDTYPE', 'PRUID', 'CDUID']),
}

def write(path, meta, geom, fields):
    raw.write(path, geom, fields, list(meta['fields']), crs=meta['crs'], driver='ESRI Shapefile',
              geometry_type='MultiPolygon', encoding='UTF-8', promote_to_multi=True)

# 1. Each level's fields and shapes, as a shapefile.
for level, (gdb, layer, keep) in LEVELS.items():
    meta, _, geom, fields = raw.read(f'{src}/{gdb}', layer=layer, columns=keep)
    write(f'{out}/raw-{level}.shp', meta, geom, fields)

# 2. Clipped to Canada's land.
_, _, g, f = raw.read(f'{src}/AC_1M_Landmass_shp/AC_1M_Landmass.shp', columns=['COUNTRY'])
land = shapely.make_valid(from_wkb(g)[np.array([c == 'Canada' for c in f[0]])])
tree = STRtree(land)
for level in LEVELS:
    meta, _, g, fields = raw.read(f'{out}/raw-{level}.shp')
    clipped = []
    for geom in shapely.make_valid(from_wkb(g)):
        idx = tree.query(geom, predicate='intersects')
        if len(idx) == 0:
            clipped.append(None)
            continue
        part = shapely.make_valid(shapely.intersection(geom, shapely.union_all(land[idx])))
        polys = [p for p in shapely.get_parts(part) if p.geom_type == 'Polygon' and p.area > 0]
        clipped.append(shapely.MultiPolygon(polys) if polys else None)
    keep = [i for i, x in enumerate(clipped) if x is not None]
    raw.write(f'{out}/{level}.shp', np.array([to_wkb(clipped[i]) for i in keep], dtype=object), [a[keep] for a in fields],
              list(meta['fields']), crs=meta['crs'], driver='ESRI Shapefile', geometry_type='MultiPolygon', encoding='UTF-8')
    print(f'statcan 2016 {level}: {len(keep)} of {len(clipped)} on land', flush=True)

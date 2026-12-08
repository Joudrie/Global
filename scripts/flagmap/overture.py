# Flag Map: one country's divisions from Overture Maps (its "divisions" theme,
# OpenStreetMap's boundaries, ODbL), as GeoJSON: country.mjs's "overture" source.
#
# Run by country.mjs through common.mjs's python(), with the pinned duckdb and shapely:
#   python overture.py <options.json> <out.geojson>
#
# <options.json>: { release ("2026-11-18.0"), country ("HU"), subtypes
# (["locality"]), classes (["city", "town", "village"], or null for any),
# bbox ([xmin, ymin, xmax, ymax]: only areas inside it, which also lets duckdb
# skip most of the files), lang (a name in this language where the place has
# one, else its primary name), more (other divisions to add, each { subtypes,
# classes, name (a pattern its primary name matches), bbox }: Bucharest's
# sectors, which Overture has as localities among Romania's communes), code
# ("id": Overture's own id, where an item can name two places: Romania's) }.
#
# Reads only the parts of Overture's public GeoParquet files it needs (over
# HTTPS, no account). Writes features with props { code: the division's
# Wikidata item (else Overture's id), name, wikidata, subtype, class }: each
# division once, its land area (is_land) only.
import json
import re
import sys
import urllib.request

import duckdb
import shapely
from shapely.geometry import mapping

BASE = 'https://overturemaps-us-west-2.s3.amazonaws.com/'


def keys(release, kind):
    url = f'{BASE}?list-type=2&prefix=release/{release}/theme=divisions/type={kind}/'
    req = urllib.request.Request(url, headers={'User-Agent': 'GlobalioBuild/1.0'})
    found = re.findall(r'<Key>([^<]+\.parquet)</Key>', urllib.request.urlopen(req, timeout=120).read().decode())
    if not found:
        raise SystemExit(f'overture.py: no files for release {release} ({kind})')
    return [BASE + k for k in found]


def main(opts_file, out):
    o = json.load(open(opts_file))
    release, country = o['release'], o['country']
    subtypes, classes, lang = o['subtypes'], o.get('classes'), o.get('lang')
    con = duckdb.connect()
    con.execute('INSTALL httpfs; LOAD httpfs;')
    # (No credentials: the bucket is public, and any in the environment would only be refused.)
    con.execute("CREATE SECRET overture (TYPE s3, PROVIDER config, KEY_ID '', SECRET '', REGION 'us-west-2')")

    def box(b, t):
        return f'{t}.bbox.xmin >= {b[0]} AND {t}.bbox.xmax <= {b[2]} AND {t}.bbox.ymin >= {b[1]} AND {t}.bbox.ymax <= {b[3]}'

    def group(g):
        q = f"d.subtype IN ({', '.join(repr(x) for x in g['subtypes'])})"
        if g.get('classes'):
            q += f" AND d.class IN ({', '.join(repr(c) for c in g['classes'])})"
        if g.get('name'):
            q += f" AND regexp_matches(d.names.primary, {g['name']!r})"
        if g.get('bbox'):
            q += ' AND ' + box(g['bbox'], 'd')
        return f'({q})'

    groups = [{'subtypes': subtypes, 'classes': classes}] + o.get('more', [])
    every = sorted({s for g in groups for s in g['subtypes']})
    within = f"country = '{country}' AND subtype IN ({', '.join(repr(s) for s in every)}) AND {box(o['bbox'], 'x')}"
    name = f"coalesce(d.names.common['{lang}'], d.names.primary)" if lang else 'd.names.primary'
    rows = con.execute(f"""
      WITH d AS (SELECT id, wikidata, names, subtype, class, bbox FROM read_parquet({keys(release, 'division')}) x WHERE {within}),
           a AS (SELECT division_id, geometry FROM read_parquet({keys(release, 'division_area')}) x WHERE {within} AND is_land)
      SELECT d.id, d.wikidata, {name}, d.subtype, d.class, a.geometry
      FROM a JOIN d ON a.division_id = d.id
      WHERE {' OR '.join(group(g) for g in groups)}
      ORDER BY d.id""").fetchall()
    features, seen = [], set()
    for oid, wd, nm, subtype, klass, wkb in rows:
        if oid in seen:
            continue
        seen.add(oid)
        g = shapely.from_wkb(bytes(wkb))
        if g.is_empty:
            continue
        features.append({'type': 'Feature', 'properties': {'code': oid if o.get('code') == 'id' else (wd or oid), 'name': nm or '', 'wikidata': wd, 'subtype': subtype, 'class': klass},
                         'geometry': mapping(g)})
    json.dump({'type': 'FeatureCollection', 'features': features}, open(out, 'w'))
    print(f'overture.py: {len(features)} {"/".join(subtypes)} areas of {country} ({release})', file=sys.stderr)


if __name__ == '__main__':
    main(*sys.argv[1:3])

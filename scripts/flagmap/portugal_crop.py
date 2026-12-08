# Flag Map: Portugal's municipal and parish flags cut down to their cloth.
#
# Most of them on Commons (the "Pt-xxx1.png" series and its parishes') are
# drawn as carried: the square cloth on its staff, with the finial, the cords
# and their tassels round it, on a transparent (or plain grey) ground. Glued to
# the land, the staff and cords would look like a broken flag, so each is cut to
# its cloth: the largest rectangle with nothing but the flag in it. (A crop is
# a fine adaptation under the files' CC BY-SA licences; flags.mjs keeps their
# credits and adds "cropped" to them.)
#
# Run by flags.mjs (portugal.mjs → ptCrop) through common.mjs's python(), with
# the pinned Pillow and NumPy, after the downloads and webp.py:
#   python portugal_crop.py <in.json> <crops.json> <out.json>
# <in.json>: [{ id, file }]: each place's flag as flags.json has it, a path
# under public/ ("flagmap/f/….webp", or one of the app's own, "cf/….png").
# <crops.json>: scripts/flagmap/pt-crops.json, kept in the repo: per source
# file, the box it was cut to and its size before ({ box: [x0, y0, x1, y1],
# size: [w, h] }): a rebuild cuts each file the same way (a box can be set by
# hand there), from the picture as downloaded, kept in the cache. One of Flag Map's own files (flagmap/f/) is cut in place; one of the
# app's (cf/, flags/) is left alone, its cloth written to flagmap/f/ under a
# name of its own.
# Writes <out.json>: { id: { file, w, h } } for every flag that is (or was) cut.
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

QUALITY, METHOD = 82, 6  # as webp.py
PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public')
KEEP = 0.92  # a cloth smaller than this share of the picture is cut out of it
RINGS = 0.05  # the rings that tie the cloth to its staff, along its hoist: this share of its width
EDGE = 0.05  # the cord along its head and foot, looped at the hoist, and the fly's edging: this share of its size


def largest_rect(m):
    """The largest axis-aligned rectangle of True in a 2-D mask: (x0, y0, x1, y1), ends exclusive."""
    h_, w_ = m.shape
    h = np.zeros(w_, int)
    best = (0, None)
    for y in range(h_):
        h = np.where(m[y], h + 1, 0)
        st = []
        for x in range(w_ + 1):
            cur = int(h[x]) if x < w_ else 0
            start = x
            while st and st[-1][1] >= cur:
                s, hh = st.pop()
                if hh * (x - s) > best[0]:
                    best = (hh * (x - s), (s, y - hh + 1, x, y + 1))
                start = s
            st.append((start, cur))
    return best[1]


def fill_holes(mask):
    """The mask with every hole in it filled: what isn't ground reachable from the edge
    (a letter of the motto, the gap inside a ring)."""
    m = Image.fromarray(np.where(mask, 255, 0).astype(np.uint8)).copy()  # (its own pixels: fromarray shares, read-only)
    h, w = mask.shape
    for x, y in [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]:
        if m.getpixel((x, y)) == 0:
            ImageDraw.floodfill(m, (x, y), 128)
    return np.asarray(m) != 128


def staff(rgb):
    """Whether a gilt staff stands up the picture's left side: a column, in its left eighth,
    gold or bronze (red over green over blue) for more than half its height."""
    left = rgb[:, : max(1, rgb.shape[1] // 8)]
    r, g, b = left[..., 0], left[..., 1], left[..., 2]
    gold = (r > g) & (g > b) & (r - b > 60)
    return bool((gold.mean(0) > 0.5).any())


def cloth(im):
    """The cloth's box, where the picture has a staff, cords or a ground round it; else None."""
    a = np.asarray(im.convert('RGBA'))
    if (a[..., 3] < 128).mean() > 0.02:
        mask = a[..., 3] >= 128  # a transparent ground
    else:
        rgb = a[..., :3].astype(int)
        corners = np.array([rgb[0, 0], rgb[0, -1], rgb[-1, 0], rgb[-1, -1]])
        if np.ptp(corners, axis=0).max() >= 30 or np.ptp(corners.mean(0)) >= 25:
            return None
        if 150 < corners.mean() < 235:
            mask = np.abs(rgb - corners.mean(0)).max(-1) > 24  # a plain grey ground, the same in every corner
        elif corners.mean() >= 235:
            mask = rgb.min(-1) < 230  # a white ground: only where the staff is drawn (below)
            box = largest_rect(fill_holes(mask))
            if not box:
                return None
            x0, y0, x1, y1 = box
            # (A white cloth's corners are white too: a white ground is taken for one only with
            # a staff up its left side, or the cloth standing alone between bare head and foot.)
            bare = np.concatenate([mask[:y0].ravel(), mask[y1:].ravel()]).mean() if y0 or y1 < mask.shape[0] else 1
            if not (staff(rgb) or (mask[y0:y1, :x0].any() and bare < 0.15 and x1 - x0 > 0.75 * mask.shape[1])):
                return None
        else:
            return None
    box = largest_rect(fill_holes(mask))
    if not box:
        return None
    x0, y0, x1, y1 = box
    if (x1 - x0) * (y1 - y0) >= KEEP * im.size[0] * im.size[1]:
        return None
    # Drawn on its staff (on the left), the cloth carries the rings along its hoist and
    # the cord along its head and foot, looped at the hoist: they go too.
    if mask[y0:y1, :x0].any():
        w, h = x1 - x0, y1 - y0
        x0, x1 = x0 + round(RINGS * w), x1 - round(EDGE / 2 * w)
        y0, y1 = y0 + round(EDGE * h), y1 - round(EDGE * h)
    return (x0, y0, x1, y1)


def save(im, path):
    with open(path + '.part', 'wb') as f:
        im.save(f, 'WEBP', quality=QUALITY, method=METHOD)
    os.replace(path + '.part', path)


def main():
    todo = json.load(open(sys.argv[1]))
    crops_file = sys.argv[2]
    crops = json.load(open(crops_file)) if os.path.exists(crops_file) else {}
    # Each picture as downloaded, kept from its first cut (it's cut in place), so it can be cut again.
    keep = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache', 'pt-originals')
    os.makedirs(keep, exist_ok=True)
    out = {}
    for item in todo:
        src = item['file']
        key = os.path.basename(src)
        own = src.startswith('flagmap/f/')
        dst_rel = src if own else 'flagmap/f/' + hashlib.sha1((src + '#cloth').encode()).hexdigest()[:16] + '.webp'
        dst = os.path.join(PUBLIC, dst_rel)
        kept = os.path.join(keep, key)
        orig = kept if own and os.path.exists(kept) else os.path.join(PUBLIC, src)
        with Image.open(orig) as im:
            im.load()
            size = list(im.size)
            rec = crops.get(key)
            if rec and size == rec['size']:
                box = tuple(rec['box'])
            elif rec and own and size == [rec['box'][2] - rec['box'][0], rec['box'][3] - rec['box'][1]]:
                out[item['id']] = {'file': dst_rel, 'w': size[0], 'h': size[1]}  # cut already (its original not kept here)
                continue
            else:
                box = cloth(im)
                if not box:
                    continue
                crops[key] = {'box': [int(v) for v in box], 'size': size}
            if own and orig != kept:
                im.save(kept, 'WEBP', lossless=True)
            cut = im.convert('RGBA').crop(box)
        save(cut, dst)
        out[item['id']] = {'file': dst_rel, 'w': cut.size[0], 'h': cut.size[1]}
    with open(crops_file, 'w') as f:
        json.dump(dict(sorted(crops.items())), f, indent=1)
        f.write('\n')
    with open(sys.argv[3], 'w') as f:
        json.dump(out, f)
    print(f'portugal_crop: {len(out)} of {len(todo)} flags cut to their cloth', file=sys.stderr)


if __name__ == '__main__':
    main()

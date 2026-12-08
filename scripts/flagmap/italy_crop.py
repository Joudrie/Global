# Flag Map: Italy's comuni's gonfaloni cut down to their cloth, and the arms
# on a plain white cloth dropped.
#
# A gonfalone is drawn as it hangs in procession: the cloth from a gilt
# crossbar, with the spear-headed pole above, the Republic's tricolour cockade
# and ribbons tied over its head, the cords and tassels down its sides and the
# fringed tails below. Glued to the land, all that would look like a broken
# flag, so each is cut to its cloth: the largest rectangle with nothing but
# the cloth in it, below the cockade (a crop is a fine adaptation under the
# files' CC BY-SA licences; flags.mjs keeps their credits and adds "cropped").
# A flag (a "bandiera") drawn on a ground of its own is cut the same way, less
# the cockade. One whose cloth can't be found (no transparent or plain ground)
# is dropped, as is any whose cloth is the arms on plain white (a coat of arms,
# not a flag), and any whose cloth is taller than it is wide: a gonfalone is a
# ceremonial banner, its lettering, wreath and scrollwork drawn on it, and
# looks nothing like a flag on the map. Only flags (bandiere) are kept.
#
# Run by flags.mjs (italy.mjs → itCrop) through common.mjs's python(), with the
# pinned Pillow and NumPy, after the downloads and webp.py (portugal_crop.py
# finds the cloth's rectangle):
#   python italy_crop.py <in.json> <crops.json> <out.json>
# <in.json>: [{ id, file, gonfalone }]: each comune's flag as flags.json has it,
# a path under public/ ("flagmap/f/….webp"); `gonfalone`: its Commons file is
# named as one. <crops.json>: scripts/flagmap/it-crops.json, kept in the repo:
# per file, what was done to it and its size before: { box: [x0, y0, x1, y1],
# size: [w, h] } or { drop: why, size: [w, h] }, so a rebuild does each the same
# way (from the picture as downloaded, kept in the cache; a box can be set by
# hand there). Files are cut in place.
# Writes <out.json>: { id: { file, w, h } | { drop: why } } for every flag cut or dropped.
import json
import os
import sys

import numpy as np
from PIL import Image

# The largest rectangle of cloth, and the mask with its holes filled: Portugal's, the same cut.
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portugal_crop import largest_rect, fill_holes  # noqa: E402

QUALITY, METHOD = 82, 6  # as webp.py
PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public')
KEEP = 0.92     # a cloth smaller than this share of the picture is cut out of it
COCKADE = 0.2  # the cockade and its ribbons hang over the head of a gonfalone's cloth: this share of its height
INSET = 0.02    # the cloth's shaded edges and the cords' shadows: this share of its size, all round
# A cloth taller than it's wide is a gonfalone, a ceremonial banner (its lettering, wreath,
# scrollwork and fringe drawn on it), not a flag to glue onto the land: dropped.
PORTRAIT = 'a gonfalone: a banner taller than it is wide, not a flag'
WHITE = 0.7     # a cloth this much plain white round its middle, with arms in it, is the arms on white


def ground(a, gonfalone):
    """What isn't the picture's ground: transparent, or a plain grey the same in
    every corner (a gonfalone's, white too). None if it has no such ground (a
    flag drawn edge to edge: its corners are its own, a border's or a white
    field's, never a ground)."""
    if (a[..., 3] < 128).mean() > 0.02:
        return a[..., 3] >= 128
    rgb = a[..., :3].astype(int)
    corners = np.array([rgb[0, 0], rgb[0, -1], rgb[-1, 0], rgb[-1, -1]])
    tone = corners.mean(0)
    grey = np.ptp(corners, axis=0).max() < 30 and np.ptp(tone) < 15
    if not grey or tone.mean() < 150 or (tone.mean() >= 235 and not gonfalone):
        return None
    return np.abs(rgb - tone).max(-1) > 24


def cloth(a, gonfalone):
    """The cloth's box (x0, y0, x1, y1) in RGBA pixels `a`; None to keep the
    whole picture; or a string, why it's dropped."""
    h, w = a.shape[:2]
    mask = ground(a, gonfalone)
    if mask is None:
        return "a gonfalone drawn edge to edge: its cloth can't be found" if gonfalone else None
    box = largest_rect(fill_holes(mask))
    if not box:
        return 'no cloth found'
    x0, y0, x1, y1 = box
    if (x1 - x0) * (y1 - y0) >= KEEP * w * h and not gonfalone:
        return None
    if gonfalone:
        y0 += round(COCKADE * (y1 - y0))
    dx, dy = round(INSET * (x1 - x0)), round(INSET * (y1 - y0))
    x0, y0, x1, y1 = x0 + dx, y0 + dy, x1 - dx, y1 - dy
    if (x1 - x0) < 0.3 * w or (y1 - y0) < 0.2 * h:
        return 'its cloth is too small a part of the picture to cut out'
    return (x0, y0, x1, y1)


def on_white(a):
    """Whether a cloth (RGBA pixels) is the arms on plain white: white (or
    nothing, or the pale grey of a gonfalone's folds and silver scrollwork)
    all round the middle, a border aside, and in the middle something of many
    colours, as arms are (a red cross on white, or three, is a flag)."""
    h, w = a.shape[:2]
    rgba = a.reshape(-1, 4)
    rgb = a[..., :3].astype(int)
    white = (a[..., 3] < 128) | ((rgb.min(-1) >= 190) & (np.ptp(rgb, axis=-1) <= 30))
    # (Round the middle, inside any border the white field has: a blue frame round arms on white is still that.)
    field = np.zeros((h, w), bool)
    e = round(0.15 * min(h, w))
    field[e:h - e, e:w - e] = True
    field[round(0.2 * h):round(0.8 * h), round(0.25 * w):round(0.75 * w)] = False
    if white[field].mean() < WHITE:
        return False
    inked = rgba[(~white).reshape(-1)]
    if not len(inked):
        return False
    bins = np.unique(inked[:, :3] // 64, axis=0, return_counts=True)[1]
    return int((bins >= 0.02 * len(inked)).sum()) >= 4


def save(im, path):
    with open(path + '.part', 'wb') as f:
        im.save(f, 'WEBP', quality=QUALITY, method=METHOD)
    os.replace(path + '.part', path)


def main():
    todo = json.load(open(sys.argv[1]))
    crops_file = sys.argv[2]
    crops = json.load(open(crops_file)) if os.path.exists(crops_file) else {}
    # Each picture as downloaded, kept from its first cut (it's cut in place), so it can be cut again.
    keep = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache', 'it-originals')
    os.makedirs(keep, exist_ok=True)
    out = {}
    for item in todo:
        src = item['file']
        key = os.path.basename(src)
        dst = os.path.join(PUBLIC, src)
        kept = os.path.join(keep, key)
        orig = kept if os.path.exists(kept) else dst
        if not key.endswith('.webp'):
            if item['gonfalone']:
                out[item['id']] = {'drop': 'a gonfalone not drawn as a picture: its cloth can\'t be cut out'}
            continue
        with Image.open(orig) as im:
            im.load()
            size = list(im.size)
            rec = crops.get(key)
            if rec and size == rec['size']:
                box = rec.get('box')
                why = rec.get('drop')
                # (The cloth a box gives is checked again: the test for arms on white may have changed.)
                if box and on_white(np.asarray(im.convert('RGBA'))[box[1]:box[3], box[0]:box[2]]):
                    why = crops[key]['drop'] = 'the arms on a plain white cloth'
                    del crops[key]['box']
            elif rec and rec.get('box') and size == [rec['box'][2] - rec['box'][0], rec['box'][3] - rec['box'][1]]:
                # (Cut already, its original not kept here.)
                if size[1] > size[0]:
                    crops[key] = {'drop': PORTRAIT, 'size': rec['size']}
                    out[item['id']] = {'drop': PORTRAIT}
                else:
                    out[item['id']] = {'file': src, 'w': size[0], 'h': size[1]}
                continue
            else:
                a = np.asarray(im.convert('RGBA'))
                found = cloth(a, item['gonfalone'])
                box, why = (found, None) if isinstance(found, tuple) else (None, found)
                part = a if not box else a[box[1]:box[3], box[0]:box[2]]
                if not why and on_white(part):
                    why = 'the arms on a plain white cloth'
                if box or why:
                    crops[key] = {'drop': why, 'size': size} if why else {'box': [int(v) for v in box], 'size': size}
            if why:
                out[item['id']] = {'drop': why}
                continue
            w, h = (box[2] - box[0], box[3] - box[1]) if box else size
            if h > w:
                crops[key] = {'drop': PORTRAIT, 'size': size}
                out[item['id']] = {'drop': PORTRAIT}
                continue
            if not box:
                # (Cut before, kept whole now: the picture as downloaded goes back.)
                if orig == kept:
                    save(im, dst)
                    out[item['id']] = {'file': src, 'w': size[0], 'h': size[1], 'whole': True}
                continue
            if orig != kept:
                im.save(kept, 'WEBP', lossless=True)
            cut = im.convert('RGBA').crop(tuple(box))
        save(cut, dst)
        out[item['id']] = {'file': src, 'w': cut.size[0], 'h': cut.size[1]}
    with open(crops_file, 'w') as f:
        f.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v, separators=(",", ":"))}' for k, v in sorted(crops.items())) + '\n}\n')
    with open(sys.argv[3], 'w') as f:
        json.dump(out, f)
    cut = sum(1 for v in out.values() if 'file' in v and not v.get('whole'))
    print(f'italy_crop: {cut} of {len(todo)} flags cut to their cloth, {len(out) - cut} dropped', file=sys.stderr)


if __name__ == '__main__':
    main()

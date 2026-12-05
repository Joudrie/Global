# Flag Map: which flags are pure stripes, and may be stretched to fill their
# land (src/flagmap/fit.ts). Every other flag keeps its own proportions.
#
# Run by scripts/flagmap/bands.mjs (and at the end of flags.mjs), through
# common.mjs's python(), with the Pillow, NumPy and resvg pinned in
# requirements.txt, so every machine finds the same flags:
#   python bands.py <public dir> <list of files> <out.json>
# The list is one file per line, relative to <public dir> ("cf/….svg",
# "flagmap/f/….webp"). Writes {"h": [...], "v": [...]}: the flags made only
# of horizontal stripes ("h": Russia, Germany, Colombia) and those made only
# of vertical stripes ("v": France, Italy, Nigeria). A flag of one colour is
# "h". Anything else (a star, a disc, a cross, a canton, a triangle, a
# diagonal, arms, a seal, text) is in neither.
#
# How: the flag is drawn about 256 px wide (an SVG by resvg, a raster
# averaged down by Pillow) over the map's land colour (a transparent part
# shows the land). A flag is horizontal stripes when every row is one colour:
# in each row, at most ALLOW of its pixels differ from the row's median colour
# by more than TOL in any channel (the outermost pixel at each end aside,
# which can be antialiased). Likewise columns for vertical stripes. A stripe's
# own antialiased edge is one colour along its length, so it passes, and so
# does an edge drawn a little off the pixel grid (SEAM rows at most, each
# pixel a blend of the stripes either side); an emblem crosses rows (or
# columns) and fails them, down to about 1% of the flag's width, and so does a
# serrated or wavy edge (Qatar's), which spans more rows than a seam. An SVG with text (which depends on the fonts installed) or a
# linked picture (not drawn) is never stripes.
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO

import numpy as np
from PIL import Image
import resvg_py

WIDTH = 256
TOL = 40          # 0-255, in any of R, G, B: past WebP's noise, well short of any emblem's contrast
ALLOW = 0.01      # the share of a row's (or column's) pixels that may differ
SEAM = 2          # rows (or columns) a stripe's edge may be blurred over
LAND = np.array([200, 168, 120], dtype=np.float32)  # src/flagmap/engine.ts → LAND


def sized(text):
    """The SVG with its viewBox's width and height (resvg won't size one in mm or pt)."""
    tag = re.search(r'<svg\b[^>]*>', text, re.I)
    vb = tag and re.search(r'viewBox\s*=\s*["\']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)', tag.group(0), re.I)
    if not vb:
        return text
    fixed = re.sub(r'\s(width|height)\s*=\s*["\'][^"\']*["\']', '', tag.group(0))
    fixed = re.sub(r'^<svg\b', f'<svg width="{vb.group(1)}" height="{vb.group(2)}"', fixed, flags=re.I)
    return text.replace(tag.group(0), fixed, 1)


def pixels(path):
    """The flag about WIDTH px wide as an H × W × 3 float array over the land colour, or None."""
    if path.lower().endswith('.svg'):
        with open(path, encoding='utf-8', errors='replace') as f:
            text = f.read()
        if re.search(r'<text\b', text) or re.search(r'<image\b[^>]*href\s*=\s*["\'](?!data:)', text):
            return None
        try:
            png = resvg_py.svg_to_bytes(svg_string=sized(text), width=WIDTH, skip_system_fonts=True)
        except Exception:
            return None
        im = Image.open(BytesIO(bytes(png)))
    else:
        im = Image.open(path)
        im.seek(0)
    im = im.convert('RGBA')
    if im.width != WIDTH:
        im = im.resize((WIDTH, max(8, round(im.height * WIDTH / im.width))), Image.Resampling.BOX)
    a = np.asarray(im, dtype=np.float32)
    alpha = a[..., 3:4] / 255
    return a[..., :3] * alpha + LAND * (1 - alpha)


def uniform_lines(px):
    """Whether every row of `px` (H × W × 3) is one colour, but for a seam
    between two stripes: up to SEAM rows whose every pixel is a blend of the
    rows on either side (a stripe's edge drawn slightly off the pixel grid)."""
    inner = px[:, 1:-1]
    ref = np.median(inner, axis=1)
    off = (np.abs(inner - ref[:, None]).max(axis=2) > TOL).sum(axis=1)
    ok = off <= ALLOW * inner.shape[1]
    r = 0
    while r < len(ok):
        if ok[r]:
            r += 1
            continue
        end = r
        while end < len(ok) and not ok[end]:
            end += 1
        if r == 0 or end == len(ok) or end - r > SEAM:
            return False
        a, b = ref[r - 1], ref[end]
        seg = b - a
        t = np.clip(((inner[r:end] - a) * seg).sum(axis=2) / max(float((seg * seg).sum()), 1e-6), 0, 1)
        if (np.abs(inner[r:end] - (a + t[..., None] * seg)).max(axis=2) > TOL).any():
            return False
        r = end
    return True


def classify(args):
    public, rel = args
    try:
        px = pixels(os.path.join(public, rel))
    except Exception:
        return rel, None
    if px is None or px.shape[0] < 4 or px.shape[1] < 4:
        return rel, None
    if uniform_lines(px):
        return rel, 'h'
    if uniform_lines(px.transpose(1, 0, 2)):
        return rel, 'v'
    return rel, None


def main():
    public, listing, out = sys.argv[1:4]
    with open(listing, encoding='utf-8') as f:
        files = sorted({l.strip() for l in f if l.strip()})
    found = {'h': [], 'v': []}
    with ProcessPoolExecutor() as pool:
        for rel, kind in pool.map(classify, [(public, r) for r in files], chunksize=16):
            if kind:
                found[kind].append(rel)
    with open(out + '.part', 'w', encoding='utf-8') as f:
        json.dump(found, f, indent=0)
        f.write('\n')
    os.replace(out + '.part', out)
    print(f'bands: {len(found["h"])} horizontal, {len(found["v"])} vertical of {len(files)} flags', file=sys.stderr)


if __name__ == '__main__':
    main()

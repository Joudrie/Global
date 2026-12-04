# Flag Map: re-encodes the downloaded flags as WebP, so they take about a
# quarter of the space (GitHub Pages caps the published site at 1 GB).
#
# Run by scripts/flagmap/flags.mjs after its downloads, through common.mjs's
# python(), with the Pillow pinned in requirements.txt in a virtual
# environment, so every machine writes the same bytes for the same flag:
#   python webp.py <dir>
# Every PNG, JPEG and GIF in <dir> becomes <same name>.webp at the same pixel
# size: lossy, quality 82, method 6 (the slowest, smallest), transparency
# kept, an animated GIF's first frame, the colour profile kept (a CMYK JPEG is
# turned into sRGB through its own). The original is then removed. SVGs and
# WebPs are left alone. Safe to re-run: a WebP is written whole, then the
# original removed, so an interrupted run leaves either to be finished.
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO

from PIL import Image, ImageCms

QUALITY, METHOD = 82, 6
RASTER = ('.png', '.jpg', '.jpeg', '.gif')


def has_alpha(im):
    return im.mode in ('RGBA', 'LA', 'PA', 'RGBa', 'La') or 'transparency' in im.info


def to_webp(src):
    with Image.open(src) as im:
        im.seek(0)  # an animated GIF: its first frame
        im.load()
        icc = im.info.get('icc_profile')
        if im.mode == 'CMYK':
            if icc:
                # As a browser shows it: through its own profile, into sRGB.
                cmyk = ImageCms.ImageCmsProfile(BytesIO(icc))
                im = ImageCms.profileToProfile(im, cmyk, ImageCms.createProfile('sRGB'), outputMode='RGB')
            else:
                im = im.convert('RGB')
            icc = None
        else:
            im = im.convert('RGBA' if has_alpha(im) else 'RGB')
        out = BytesIO()
        opts = {'quality': QUALITY, 'method': METHOD}
        if icc:
            opts['icc_profile'] = icc
        im.save(out, 'WEBP', **opts)
    dst = os.path.splitext(src)[0] + '.webp'
    with open(dst + '.part', 'wb') as f:
        f.write(out.getvalue())
    os.replace(dst + '.part', dst)
    os.remove(src)
    return dst


def main():
    folder = sys.argv[1]
    todo = sorted(os.path.join(folder, f) for f in os.listdir(folder) if f.lower().endswith(RASTER))
    if not todo:
        return
    with ProcessPoolExecutor() as pool:
        for k, _ in enumerate(pool.map(to_webp, todo, chunksize=8), 1):
            if k % 500 == 0:
                print(f'  webp {k} of {len(todo)}', file=sys.stderr)
    print(f'webp: {len(todo)} flags re-encoded', file=sys.stderr)


if __name__ == '__main__':
    main()

"""The hall guards' sheet (4 x 3): the strike frame reached past its cell, so a sliver of it stood beside the frame before it.
Every figure is taken out whole (by its own connected pieces) and put into a wider cell."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
R = Path(__file__).resolve().parent
OUT = R.parent / 'src/assets/generated/enemy-motion.webp'
im = np.array(Image.open(R / 'art-source/motion/enemy-motion-v1.webp').convert('RGBA'))
W, OFF, DOWN = 339, 28, (0, 8, 16)
out = np.zeros((900, W * 4, 4), np.uint8)
lab, n = ndimage.label(ndimage.binary_dilation(im[..., 3] > 10, iterations=2))
for k, (sy, sx) in enumerate(ndimage.find_objects(lab), 1):
    midx, midy = (sx.start + sx.stop) / 2, (sy.start + sy.stop) / 2
    # rows: the third one begins at y 588; the strike frame at x 572
    r = 0 if midy < 290 else 1 if midy < 588 else 2
    f = 2 if 572 <= midx < 899 else min(3, int(midx // 300))
    yy, xx = np.where((lab[sy, sx] == k) & (im[sy, sx, 3] > 0))
    yy, xx = yy + sy.start, xx + sx.start
    tx, ty = xx + f * (W - 300) + OFF, yy + DOWN[r]
    assert (tx >= f * W).all() and (tx < f * W + W).all() and (ty >= r * 300).all() and (ty < r * 300 + 300).all(), (r, f, sx, sy)
    out[ty, tx] = im[yy, xx]
Image.fromarray(out).save(OUT, quality=95, method=6)
Image.fromarray(out).save(R / 'hosting-art/enemy-motion.avif', quality=60)
print(out.shape, OUT.stat().st_size)

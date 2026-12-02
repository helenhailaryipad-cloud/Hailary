#!/usr/bin/env python3
"""Starlight Grace art (image model, sources in art-source/grace/) -> assets/generated/:
  grace-bg       1024 x 1536 q93 (night sky, constellation guardian, campfire glade with Reina and her pets)
  grace-emblems  atlas 4 x 2 of 320 px cells (order of Grace.list: faith valor insight patience resolve kindness radiance)
  grace-sigils   atlas 4 x 2 of 256 px cells (same order: the sigil items)
  grace-seal     384 px (the gold star-seal of the Bag tile)
Each emblem / sigil is found as the box of solid pixels in its cell of the sheet's 4 x 2 grid, cut as a square around it and
its soft glow is faded to nothing at the square's edge, so no glow of a neighbour shows and no hard edge either."""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/grace', ROOT / 'src/assets/generated'


def blobs(im, n, cols=4, rows=2):
    """bounding boxes of the solid pixels (alpha > 220) inside each cell of the sheet's cols x rows grid, row by row"""
    a = np.array(im.getchannel('A')) > 220
    cw, ch, out = im.width / cols, im.height / rows, []
    for r in range(rows):
        for c in range(cols):
            x0, y0 = int(c * cw), int(r * ch)
            sub = a[y0:int(y0 + ch), x0:int(x0 + cw)]
            ys, xs = np.nonzero(sub)
            if len(xs) < 500: continue
            out.append((x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1))
    return out[:n]


def cut(im, box, cell, pad=1.18):
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    side = int(max(box[2] - box[0], box[3] - box[1]) * pad)
    sq = Image.new('RGBA', (side, side))
    sq.alpha_composite(im.crop((int(cx - side / 2), int(cy - side / 2), int(cx - side / 2) + side, int(cy - side / 2) + side)))
    sq = sq.resize((cell, cell), Image.LANCZOS)
    arr = np.array(sq).astype(np.float32)
    yy, xx = np.mgrid[0:cell, 0:cell]
    r = np.hypot(xx - cell / 2 + .5, yy - cell / 2 + .5) / (cell / 2)
    fade = np.clip((.95 - r) / .1, 0, 1)           # glow fades out between 85% and 95% of the radius
    arr[..., 3] *= fade
    arr[arr[..., 3] < 1] = 0
    return Image.fromarray(arr.astype(np.uint8))


def atlas(name, cell, count=7, cols=4, rows=2):
    im = Image.open(SRC / f'{name}.webp').convert('RGBA')
    bs = blobs(im, count)
    out = Image.new('RGBA', (cols * cell, rows * cell))
    for i, b in enumerate(bs):
        out.alpha_composite(cut(im, b, cell), ((i % cols) * cell, (i // cols) * cell))
    out.save(OUT / f'grace-{name}.webp', quality=95, method=6)
    print(f'grace-{name}', out.size, (OUT / f'grace-{name}.webp').stat().st_size)


bg = Image.open(SRC / 'bg.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS)
bg.save(OUT / 'grace-bg.webp', quality=93, method=6)
print('grace-bg', bg.size, (OUT / 'grace-bg.webp').stat().st_size)
atlas('emblems', 320)
atlas('sigils', 256)
seal = Image.open(SRC / 'seal.webp').convert('RGBA')
b = blobs(seal, 1, 1, 1)[0]
seal = cut(seal, b, 384, pad=1.12)
seal.save(OUT / 'grace-seal.webp', quality=95, method=6)
print('grace-seal', seal.size, (OUT / 'grace-seal.webp').stat().st_size)

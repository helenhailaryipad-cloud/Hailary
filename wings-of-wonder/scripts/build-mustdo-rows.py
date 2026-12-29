#!/usr/bin/env python3
"""Day Plan row pictures: three painted sheets (art-source/mustdo/rows-a|b|c.png, white gutters) -> one atlas mustdo-rows.webp,
7 x 4 cells of 480 x 416 in the order of MU_CELLS (src/mustdo.js). One subject per cell, whole."""
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent
OUT = R.parent / 'src/assets/generated/mustdo-rows.webp'
W, H = 480, 416

def runs(line):                      # stretches of picture between the white gutters
    on, out, a = line < .97, [], None
    for i, v in enumerate(list(on) + [False]):
        if v and a is None: a = i
        if not v and a is not None:
            if i - a > 200: out.append((a, i))
            a = None
    return out

cells = []
for name, cols, rows in (('a', 4, 3), ('b', 4, 3), ('c', 2, 2)):
    im = Image.open(R / f'art-source/mustdo/rows-{name}.png').convert('RGB'); a = np.asarray(im).min(2) > 246
    xs, ys = runs(a.mean(0)), runs(a.mean(1))
    assert len(xs) == cols and len(ys) == rows, (name, xs, ys)
    for y0, y1 in ys:
        for x0, x1 in xs:
            x0b, x1b, y0b, y1b = x0 + 3, x1 - 3, y0 + 3, y1 - 3
            w, h = x1b - x0b, y1b - y0b
            if w / h > W / H: d = w - h * W / H; box = (x0b + d / 2, y0b, x1b - d / 2, y1b)
            else: box = (x0b, y0b, x1b, y0b + w * H / W)          # what is too tall loses only ground
            cells.append(im.crop(tuple(round(v) for v in box)).resize((W, H), Image.LANCZOS))
o = Image.new('RGB', (W * 7, H * 4))
for i, c in enumerate(cells): o.paste(c, (i % 7 * W, i // 7 * H))
o.save(OUT, quality=92, method=6); print(len(cells), o.size, OUT.stat().st_size)

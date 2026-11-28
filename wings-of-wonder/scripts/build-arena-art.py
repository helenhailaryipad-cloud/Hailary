#!/usr/bin/env python3
"""Sky Arena art (ladder.js), all from the image model in art-source/arena/:
bg.webp -> arena-bg (1536 x 1024 q92), shop.webp -> arena-shop (Honor Shop banner, 1536 x 1024 q92),
fig-1..8.webp (original AI fighters, transparent) -> arena-fig-<n>: trimmed to the figure, feet on the bottom edge,
at most 1100 px tall, q92, colour under transparent pixels blanked."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/arena', ROOT / 'src/assets/generated'
for name in ('bg', 'shop'):
    Image.open(SRC / f'{name}.webp').convert('RGB').save(OUT / f'arena-{name}.webp', quality=92, method=6)
for n in range(1, 9):
    im = Image.open(SRC / f'fig-{n}.webp').convert('RGBA')
    a = im.split()[3].point(lambda v: 0 if v < 12 else v)
    im.putalpha(a)
    im = im.crop(a.getbbox())
    if im.height > 1100: im = im.resize((round(im.width * 1100 / im.height), 1100), Image.LANCZOS)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    im.save(OUT / f'arena-fig-{n}.webp', quality=92, method=6)
    print(f'arena-fig-{n}', im.size)

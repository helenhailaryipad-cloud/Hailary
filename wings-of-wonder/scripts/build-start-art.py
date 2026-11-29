#!/usr/bin/env python3
"""Title and hero select art (heroes.js): art-source/start/{title,select}.webp (image model, Reina from
leaflight/master.png as the reference) -> title-bg, title-select (1024 x 1536 q92); the Archer class figure title-archer
is the Leaflight painting itself (leaflight/master.png), trimmed to the figure."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source', ROOT / 'src/assets/generated'
for name, out in (('title', 'title-bg'), ('select', 'title-select')):
    Image.open(SRC / 'start' / f'{name}.webp').convert('RGB').save(OUT / f'{out}.webp', quality=92, method=6)
im = Image.open(SRC / 'leaflight/master.png').convert('RGBA')
im = im.crop(im.split()[3].getbbox())
px = im.load()
for y in range(im.height):
    for x in range(im.width):
        if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
im.save(OUT / 'title-archer.webp', quality=93, method=6)
for n in ('title-bg', 'title-select', 'title-archer'): print(n, (OUT / f'{n}.webp').stat().st_size)

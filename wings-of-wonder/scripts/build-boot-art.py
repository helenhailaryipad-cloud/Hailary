#!/usr/bin/env python3
"""Loading screen art (index.html #boot): art-source/start/boot-sky-{portrait,landscape}.png (image model, the app icon's sky
appicon/sky.png continued) and boot-emblem.png (the icon's emblem without its sky) -> boot-sky, boot-sky-wide, boot-emblem."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/start', ROOT / 'src/assets/generated'
for name, out in (('portrait', 'boot-sky'), ('landscape', 'boot-sky-wide')):
    Image.open(SRC / f'boot-sky-{name}.png').convert('RGB').save(OUT / f'{out}.webp', quality=90, method=6)
im = Image.open(SRC / 'boot-emblem.png').convert('RGBA')
r, g, b, a = im.split()
a = a.point(lambda v: 0 if v < 24 else v)                      # faint haze left of the old sky
im = Image.merge('RGBA', (r, g, b, a))
solid = a.point(lambda v: 255 if v > 200 else 0).getbbox()
im = im.crop((max(0, solid[0] - 6), max(0, solid[1] - 6), min(im.width, solid[2] + 6), min(im.height, solid[3] + 6)))
im.save(OUT / 'boot-emblem.webp', quality=95, method=6)
for n in ('boot-sky', 'boot-sky-wide', 'boot-emblem'): p = OUT / f'{n}.webp'; print(n, Image.open(p).size, p.stat().st_size)

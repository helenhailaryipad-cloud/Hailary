#!/usr/bin/env python3
"""Our own hud-* icons: art-source/ui/hud/<name>.webp (image model, 1024 px, transparent)
-> src/assets/generated/hud-<name>.webp (trimmed, centred in 256 x 256, WebP q95).
Usage: build-hud-icons.py [names]"""
import os, sys
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'scripts/art-source/ui/hud')
OUT = os.path.join(R, 'src/assets/generated')
names = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.webp'))
for n in names:
    im = Image.open(os.path.join(SRC, n + '.webp')).convert('RGBA')
    a = im.split()[3].point(lambda v: 255 if v > 12 else 0)
    im = im.crop(a.getbbox())
    s = 256 / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    c = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
    c.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2), im)
    c.save(os.path.join(OUT, 'hud-' + n + '.webp'), quality=95, method=6)
    print('hud-' + n)

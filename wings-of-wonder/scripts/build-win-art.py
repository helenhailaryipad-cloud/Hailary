#!/usr/bin/env python3
"""Outfits of the best three pairs of Two Wings (2026-12-28, parade.js): art-source/win/<art>-<1|2|3>.webp (image model, a class's own person in the clothes of a place, 1024 x 1536)
-> <art>-look-win<n>.webp, trimmed, 900 high. Reina's three are wardrobe layers: fitting-control/painted/win<n>.png through build-fitting-v2.py win1 win2 win3."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent; SRC, OUT = R / 'art-source/win', R.parent / 'src/assets/generated'
import sys
for f in sorted(SRC.glob(f'*{sys.argv[1] if len(sys.argv) > 1 else ""}.webp')):   # optional: 1 | 2 | 3 = only this place
    im = Image.open(f).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()); h = 900
    a, n = f.stem.split('-'); o = OUT / f'{a}-look-win{n}.webp'; im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(o, quality=90, method=6); print(o.name, o.stat().st_size)

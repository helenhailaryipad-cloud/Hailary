#!/usr/bin/env python3
"""Rank Advance art (image model): scripts/art-source/advance/{bg,sigil,title-r1..r20}.webp ->
src/assets/generated/advance-bg.webp (1024 x 1536 q93), advance-titles.webp (atlas 4 x 5 of 720 x 432, rank order,
read by advTitle in src/advance.js), forge-advSigil.webp (384 q95).

    python3 scripts/build-advance-art.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT/'scripts/art-source/advance'; OUT = ROOT/'src/assets/generated'
bg = Image.open(SRC/'bg.webp').convert('RGB').resize((1024, 1536), Image.Resampling.LANCZOS)
bg.save(OUT/'advance-bg.webp', quality=93, method=4)
def clean(im):
    a = np.array(im.convert('RGBA')); a[a[..., 3] < 24] = 0; a[a[..., 3] == 0, :3] = 0
    im = Image.fromarray(a); return im.crop(im.getbbox())
s = clean(Image.open(SRC/'sigil.webp')); s.thumbnail((372, 372), Image.Resampling.LANCZOS)
c = Image.new('RGBA', (384, 384)); c.alpha_composite(s, ((384 - s.width)//2, (384 - s.height)//2)); c.save(OUT/'forge-advSigil.webp', quality=95, method=4)
CW, CH = 720, 432
atlas = Image.new('RGBA', (CW*4, CH*5))
for i in range(20):
    im = clean(Image.open(SRC/f'title-r{i + 1}.webp')); im.thumbnail((CW - 8, CH - 8), Image.Resampling.LANCZOS)
    atlas.alpha_composite(im, ((i % 4)*CW + (CW - im.width)//2, (i//4)*CH + (CH - im.height)//2))
atlas.save(OUT/'advance-titles.webp', quality=95, method=4)
for n in ['advance-bg', 'advance-titles', 'forge-advSigil']: print(n, (OUT/f'{n}.webp').stat().st_size)

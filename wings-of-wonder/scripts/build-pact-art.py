#!/usr/bin/env python3
"""Star Pact art (image model, 2026-12-15): scripts/art-source/pact/bg.png -> pact-bg (1024 x 1536, q93),
icons.png (union coin, union chest, anniversary gift side by side) -> atlas pact-icons (3 x 1 cells of 256).

    python3 scripts/build-pact-art.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT/'scripts/art-source/pact'; OUT = ROOT/'src/assets/generated'
Image.open(SRC/'bg.png').convert('RGB').resize((1024, 1536), Image.Resampling.LANCZOS).save(OUT/'pact-bg.webp', quality=93, method=6)
im = Image.open(SRC/'icons.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 16] = 0
cols = np.where(a[..., 3].max(0) > 40)[0]
runs, start = [], cols[0]
for p, q in zip(cols, cols[1:]):
    if q - p > 12: runs.append((start, p)); start = q
runs.append((start, cols[-1])); runs = sorted(runs, key=lambda r: r[1] - r[0], reverse=True)[:3]; runs.sort()
atlas = Image.new('RGBA', (256*3, 256)); img = Image.fromarray(a)
for i, (x0, x1) in enumerate(runs):
    c = img.crop((x0, 0, x1 + 1, img.height)); c = c.crop(c.getbbox()); c.thumbnail((236, 236), Image.Resampling.LANCZOS)
    atlas.alpha_composite(c, (i*256 + (256 - c.width)//2, (256 - c.height)//2))
atlas.save(OUT/'pact-icons.webp', quality=95, method=6)
print('pact-bg, pact-icons', runs)
# home drawer icon: the union coin with its two lanterns
atlas.crop((0, 0, 256, 256)).save(OUT/'drawer-pact.webp', quality=95, method=6)

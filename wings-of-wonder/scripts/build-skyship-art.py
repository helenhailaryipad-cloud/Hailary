#!/usr/bin/env python3
"""Skyship Voyage art (2026-12-18, image model, sources in art-source/skyship/):
- bg.png (sky harbour at sunrise, empty sky over the dock, 1024 x 1536) -> assets/generated/skyship-bg.webp (q93),
- chart.png (empty pastel sky chart, 1024 x 1536) -> assets/generated/skyship-chart.webp (q93),
- harbor.png (Cloudreach Harbor dungeon banner, 1536 x 1024) -> assets/generated/skyship-harbor.webp (q93),
- ship.png (the cloud ship, transparent) -> assets/generated/skyship-ship.webp (cropped to the ship, full size, q94),
- isles1..3.png (four islands in a row each: Breezeway, Sunset Shoals, Starlit Reach) -> atlas skyship-isles
  (4 x 3 cells of 384, order of Skyship.islands; each island centred in its cell),
- parts.png (sails, hull, figurehead, lantern, compass in a row) -> atlas skyship-parts (5 x 1 cells of 256),
- items.png (Sky Timber, Cloud Silk, Compass Shard) -> art-source/forge/sv*.webp, then build-forge-art.py.
    python3 scripts/build-skyship-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/skyship', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'

def clean(im, lo=30, hi=120):
    """the model leaves a faint haze in the alpha: cut it, keep the soft edge"""
    a = np.array(im).astype(np.float32); al = a[..., 3]
    k = np.clip((al - lo) / (hi - lo), 0, 1); al2 = np.where(al >= hi, al, al * k)
    a[..., 3] = al2; a[al2 < 1] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def bbox(im, t=20):
    return im.getchannel('A').point(lambda v: 255 if v > t else 0).getbbox()

def columns(im, n):
    """split a row of n objects at the widest empty column gaps"""
    a = np.array(im)[..., 3] > 20; xs = np.where(a.any(0))[0]; runs = []; start = xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i-1] + 1: runs.append((start, xs[i-1] + 1)); start = xs[i]
    runs.append((start, xs[-1] + 1))
    while len(runs) > n:
        g = min(range(len(runs) - 1), key=lambda i: runs[i+1][0] - runs[i][1]); runs[g:g+2] = [(runs[g][0], runs[g+1][1])]
    cnt = a.sum(0)
    while len(runs) < n:   # two objects touch: split the widest run at its thinnest column in the middle 60%
        g = max(range(len(runs)), key=lambda i: runs[i][1] - runs[i][0]); x0, x1 = runs[g]; w = x1 - x0
        m = x0 + int(w * .2) + int(np.argmin(cnt[x0 + int(w * .2):x0 + int(w * .8)])); runs[g:g+1] = [(x0, m), (m, x1)]
    out = []
    for x0, x1 in runs:
        c = im.crop((x0, 0, x1, im.height)); out.append(c.crop(bbox(c)))
    return out

def atlas(pieces, cols, cell, pad):
    rows = (len(pieces) + cols - 1) // cols; out = Image.new('RGBA', (cols*cell, rows*cell))
    for i, c in enumerate(pieces):
        f = min((cell - 2*pad) / c.width, (cell - 2*pad) / c.height)
        c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
        out.alpha_composite(c, ((i % cols)*cell + (cell - c.width)//2, (i // cols)*cell + (cell - c.height)//2))
    return out

for n in ['bg', 'chart']:
    Image.open(SRC/f'{n}.png').convert('RGB').save(OUT/f'skyship-{n}.webp', quality=93, method=6); print('skyship-' + n)
Image.open(SRC/'harbor.png').convert('RGB').save(OUT/'skyship-harbor.webp', quality=93, method=6); print('skyship-harbor')
ship = clean(Image.open(SRC/'ship.png').convert('RGBA')); x0, y0, x1, y1 = bbox(ship, 10)
ship = ship.crop((max(0, x0 - 8), max(0, y0 - 8), min(ship.width, x1 + 8), min(ship.height, y1 + 8)))
ship.save(OUT/'skyship-ship.webp', quality=94, method=6); print('skyship-ship', ship.size)
isles = []
for k in (1, 2, 3): isles += columns(clean(Image.open(SRC/f'isles{k}.png').convert('RGBA')), 4)
atlas(isles, 4, 384, 8).save(OUT/'skyship-isles.webp', quality=94, method=6); print('skyship-isles', [c.size for c in isles])
parts = columns(clean(Image.open(SRC/'parts.png').convert('RGBA')), 5)
atlas(parts, 5, 256, 8).save(OUT/'skyship-parts.webp', quality=95, method=6); print('skyship-parts', [c.size for c in parts])
IDS = ['svTimber', 'svSilk', 'svShard']
for name, im in zip(IDS, columns(clean(Image.open(SRC/'items.png').convert('RGBA')), 3)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *IDS], check=True)

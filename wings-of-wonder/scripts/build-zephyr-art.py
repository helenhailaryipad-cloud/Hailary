#!/usr/bin/env python3
"""Zephyr Choir art (2026-12-18, image model, sources in art-source/zephyr/):
- bg.png (dawn sky over a cloud stage, 1024 x 1536) -> assets/generated/zephyr-bg.webp (q93),
- sylph / falcon / whale / moth / fox .png (the five wind spirits, transparent 1024) -> assets/generated/zephyr-<id>.webp
  (cropped to the figure, full size, q94; the faint grey haze the model leaves around a figure is cleared),
- songs.png (five round song discs in a row) -> assets/generated/zephyr-songs.webp (5 x 1 of 256 px),
- ridge.png (Gale Ridge banner, 1536 x 1024) -> assets/generated/zephyr-ridge.webp (q93),
- essence.png / crystal.png -> art-source/forge/zphEssence|zphCrystal.webp, then build-forge-art.py for the bag icons.
    python3 scripts/build-zephyr-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/zephyr', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
# alpha below LO is haze (cleared), LO..HI fades in, above HI stays as painted
HAZE = {'sylph': (26, 90), 'falcon': (26, 90), 'whale': (26, 90), 'fox': (26, 90), 'moth': (84, 170), 'essence': (40, 120), 'crystal': (40, 120), 'songs': (70, 160)}

def clean(im, lo, hi):
    a = np.array(im).astype(np.float32); al = a[..., 3]
    k = np.clip((al - lo) / (hi - lo), 0, 1); al2 = np.where(al >= hi, al, al * k)
    a[..., 3] = al2; a[al2 < 1] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def crop(im, pad=12):
    box = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    x0, y0, x1, y1 = box; x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(im.width, x1 + pad), min(im.height, y1 + pad)
    return im.crop((x0, y0, x1, y1))

for sid in ['sylph', 'falcon', 'whale', 'moth', 'fox']:
    im = crop(clean(Image.open(SRC/f'{sid}.png').convert('RGBA'), *HAZE[sid]))
    im.save(OUT/f'zephyr-{sid}.webp', quality=94, method=6); print('zephyr-' + sid, im.size)

# five discs: split at the gaps of the cleaned alpha
s = clean(Image.open(SRC/'songs.png').convert('RGBA'), *HAZE['songs']); a = np.array(s)[..., 3] > 60
cols = a.any(0); xs = np.where(cols)[0]; runs = []; st = xs[0]
for i in range(1, len(xs)):
    if xs[i] != xs[i-1] + 1: runs.append((st, xs[i-1] + 1)); st = xs[i]
runs.append((st, xs[-1] + 1)); runs = sorted(runs, key=lambda r: r[1] - r[0], reverse=True)[:5]; runs.sort()
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, (x0, x1) in enumerate(runs):
    c = s.crop((x0, 0, x1, s.height)); c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
    f = (T - 6) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'zephyr-songs.webp', quality=95, method=6); print('zephyr-songs', atlas.size, len(runs))

Image.open(SRC/'bg.png').convert('RGB').save(OUT/'zephyr-bg.webp', quality=93, method=6); print('zephyr-bg')
Image.open(SRC/'ridge.png').convert('RGB').save(OUT/'zephyr-ridge.webp', quality=93, method=6); print('zephyr-ridge')
for sid, fid in [('essence', 'zphEssence'), ('crystal', 'zphCrystal')]:
    clean(Image.open(SRC/f'{sid}.png').convert('RGBA'), *HAZE[sid]).save(FORGE/f'{fid}.webp', quality=95); print(fid)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'zphEssence', 'zphCrystal'], check=True)

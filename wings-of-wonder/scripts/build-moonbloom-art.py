#!/usr/bin/env python3
"""Moonbloom Terrace art (2026-12-18, image model, sources in art-source/moonbloom/):
- bg.png (moonlit crystal terrace with six empty beds, 1024 x 1536) -> assets/generated/moonbloom-bg.webp (q93),
- grove.png (the Moonlit Grove dungeon banner, 1536 x 1024) -> assets/generated/moonbloom-grove.webp (q93),
- flowers-<silver|azure|gold|rose>.png (three flowers in a row each) -> atlas moonbloom-flowers (4 x 3 cells of 512, order of
  Moonbloom.flowers: silver 0-2, azure 3-5, gold 6-8, rose 9-11; every flower stands on the bottom of its cell),
- sprouts.png / buds.png (four colours in a row) -> atlas moonbloom-stages (4 x 2 cells of 384: row 0 sprouts, row 1 buds),
- items.png (Silver / Azure / Golden / Prism Star Seed, Moon Dew) -> art-source/forge/mb*.webp, then build-forge-art.py.
    python3 scripts/build-moonbloom-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/moonbloom', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'

def clean(im, lo=40, hi=170):
    """the model leaves a soft glow haze in the alpha (the rose sheet most): cut it, keep the soft edge of the object"""
    a = np.array(im).astype(np.float32); al = np.clip((a[..., 3] - lo) / (hi - lo), 0, 1); a[..., 3] = al * 255
    a[a[..., 3] == 0] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def columns(im, n):
    """split a row of n objects at the widest empty column gaps"""
    a = np.array(im)[..., 3] > 20; cols = a.any(0); xs = np.where(cols)[0]; runs = []; start = xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i-1] + 1: runs.append((start, xs[i-1] + 1)); start = xs[i]
    runs.append((start, xs[-1] + 1))
    while len(runs) > n:
        g = min(range(len(runs) - 1), key=lambda i: runs[i+1][0] - runs[i][1]); runs[g:g+2] = [(runs[g][0], runs[g+1][1])]
    out = []
    for x0, x1 in runs:
        c = im.crop((x0, 0, x1, im.height)); out.append(c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()))
    return out

def atlas(pieces, cols, cell, pad, bottom=True):
    rows = (len(pieces) + cols - 1) // cols; out = Image.new('RGBA', (cols*cell, rows*cell))
    for i, c in enumerate(pieces):
        f = min((cell - 2*pad) / c.width, (cell - 2*pad) / c.height)
        c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
        x = (i % cols)*cell + (cell - c.width)//2; y = (i // cols)*cell + ((cell - pad - c.height) if bottom else (cell - c.height)//2)
        out.alpha_composite(c, (x, y))
    return out

Image.open(SRC/'bg.png').convert('RGB').save(OUT/'moonbloom-bg.webp', quality=93, method=6); print('moonbloom-bg')
Image.open(SRC/'grove.png').convert('RGB').save(OUT/'moonbloom-grove.webp', quality=93, method=6); print('moonbloom-grove')
flowers = []
for c in ['silver', 'azure', 'gold', 'rose']:
    flowers += columns(clean(Image.open(SRC/f'flowers-{c}.png').convert('RGBA')), 3)
atlas(flowers, 4, 512, 10).save(OUT/'moonbloom-flowers.webp', quality=94, method=6); print('moonbloom-flowers', [f.size for f in flowers])
stages = columns(clean(Image.open(SRC/'sprouts.png').convert('RGBA')), 4) + columns(clean(Image.open(SRC/'buds.png').convert('RGBA')), 4)
atlas(stages, 4, 384, 8).save(OUT/'moonbloom-stages.webp', quality=94, method=6); print('moonbloom-stages')
IDS = ['mbSilver', 'mbAzure', 'mbGolden', 'mbPrism', 'mbDew']
for name, im in zip(IDS, columns(clean(Image.open(SRC/'items.png').convert('RGBA')), 5)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *IDS], check=True)

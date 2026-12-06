#!/usr/bin/env python3
"""Wings room art (2026-12-06, image model, sources in art-source/wingroom/):
- feathers.webp (three feathers in a row) -> art-source/forge/featherHawk|featherFinch|featherSun.webp,
- the dungeon wings art-source/wings/wing-37|38.webp -> art-source/forge/wsDuskmoth|wsPolar.webp (bag icons),
  then run build-forge-art.py for those ids (384 px icons) and build-rites-art.py wings 37 38 (the wings themselves),
- skills.webp (five round skills in a row) -> assets/generated/wingroom-skills.webp, atlas 5 x 1 of 256 px.
    python3 scripts/build-wingroom-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/wingroom', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
def columns(im, n):
    """split a row of n objects at the widest empty column gaps"""
    a = np.array(im)[..., 3] > 20; cols = a.any(0); xs = np.where(cols)[0]; runs = []; start = xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i-1] + 1: runs.append((start, xs[i-1] + 1)); start = xs[i]
    runs.append((start, xs[-1] + 1))
    while len(runs) > n:   # merge the pair with the smallest gap
        g = min(range(len(runs) - 1), key=lambda i: runs[i+1][0] - runs[i][1]); runs[g:g+2] = [(runs[g][0], runs[g+1][1])]
    out = []
    for x0, x1 in runs:
        c = im.crop((x0, 0, x1, im.height)); out.append(c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()))
    return out
for name, im in zip(['featherHawk', 'featherFinch', 'featherSun'], columns(Image.open(SRC/'feathers.webp').convert('RGBA'), 3)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
for name, n in [('wsDuskmoth', 37), ('wsPolar', 38)]:
    Image.open(ROOT/f'scripts/art-source/wings/wing-{n}.webp').convert('RGBA').save(FORGE/f'{name}.webp', quality=95); print(name)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'wingroom-skills.webp', quality=95, method=6); print('wingroom-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'featherHawk', 'featherFinch', 'featherSun', 'wsDuskmoth', 'wsPolar'], check=True)
subprocess.run([sys.executable, str(ROOT/'scripts/build-rites-art.py'), 'wings', '37', '38'], check=True)

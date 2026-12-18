#!/usr/bin/env python3
"""Rainbow Bridge art (2026-12-18, image model, sources in art-source/rainbow/):
- bg.png (Reina's flower island at the bottom, a sky castle at the top, open sky between, 1024 x 1536) -> rbw-bg.webp (q93),
- falls.png (the Prism Falls dungeon banner, 1536 x 1024) -> rbw-falls.webp (q93),
- arch.png (one pearl-white crystal arch span) -> rbw-arch-<colour>.webp, seven tinted copies + rbw-arch-pale (unlit), cropped to
  the span (its pillar feet sit on the bottom edge: the room lays each copy between two points of the path),
- emblems.png (seven gem medallions in a row) -> atlas rbw-emblems (7 x 1 cells of 256),
- items.png (Rainbow Shard, Prism Dew) -> art-source/forge/rbw*.webp, then build-forge-art.py.
    python3 scripts/build-rainbow-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/rainbow', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
COLS = {'red': (240, 70, 95), 'orange': (250, 150, 50), 'yellow': (250, 210, 60), 'green': (80, 200, 110),
        'blue': (70, 160, 245), 'indigo': (95, 95, 225), 'violet': (180, 100, 235)}

def clean(im, lo=40, hi=170):
    """the model leaves a soft glow haze in the alpha: cut it, keep the soft edge of the object"""
    a = np.array(im).astype(np.float32); al = np.clip((a[..., 3] - lo) / (hi - lo), 0, 1); a[..., 3] = al * 255
    a[a[..., 3] == 0] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def columns(im, n):
    """split a row of n objects at the widest empty column gaps"""
    a = np.array(im)[..., 3] > 20; xs = np.where(a.any(0))[0]; runs = []; start = xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i-1] + 1: runs.append((start, xs[i-1] + 1)); start = xs[i]
    runs.append((start, xs[-1] + 1))
    while len(runs) > n:
        g = min(range(len(runs) - 1), key=lambda i: runs[i+1][0] - runs[i][1]); runs[g:g+2] = [(runs[g][0], runs[g+1][1])]
    out = []
    for x0, x1 in runs:
        c = im.crop((x0, 0, x1, im.height)); out.append(c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()))
    return out

def tint(im, rgb, pale=False):
    """colour a white arch: shadows take the colour, highlights stay near white (light inside the crystal)"""
    a = np.array(im).astype(np.float32); L = (a[..., :3].mean(-1) / 255)[..., None]
    c = np.array((205, 210, 230) if pale else rgb, np.float32)[None, None, :]
    body = c * (.55 + .5 * L); hi = np.clip((L - .72) / .28, 0, 1) ** 1.5 * (.35 if pale else .7)
    a[..., :3] = np.clip(body * (1 - hi) + 255 * hi, 0, 255)
    if pale: a[..., 3] *= .78
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

Image.open(SRC/'bg.png').convert('RGB').save(OUT/'rbw-bg.webp', quality=93, method=6); print('rbw-bg')
Image.open(SRC/'falls.png').convert('RGB').save(OUT/'rbw-falls.webp', quality=93, method=6); print('rbw-falls')
arch = clean(Image.open(SRC/'arch.png').convert('RGBA'), 70, 200)
arch = arch.crop(arch.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
print('arch', arch.size)
for k, rgb in COLS.items(): tint(arch, rgb).save(OUT/f'rbw-arch-{k}.webp', quality=94, method=6)
tint(arch, None, True).save(OUT/'rbw-arch-pale.webp', quality=94, method=6); print('rbw-arch-*')
em = columns(clean(Image.open(SRC/'emblems.png').convert('RGBA')), 7)
at = Image.new('RGBA', (7*256, 256))
for i, c in enumerate(em):
    f = 236 / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    at.alpha_composite(c, (i*256 + (256 - c.width)//2, (256 - c.height)//2))
at.save(OUT/'rbw-emblems.webp', quality=95, method=6); print('rbw-emblems', [c.size for c in em])
IDS = ['rbwShard', 'rbwDew']
for name, im in zip(IDS, columns(clean(Image.open(SRC/'items.png').convert('RGBA')), 2)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *IDS], check=True)

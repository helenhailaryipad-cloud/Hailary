#!/usr/bin/env python3
"""Starmask room art (2026-12-08, image model, sources in art-source/starmask/):
- g1..g4.png (four masks each in a 2 x 2 grid, transparent) -> assets/generated/starmask-g<n>.webp (4 x 1 cells of 768, order: top-left,
  top-right, bottom-left, bottom-right = `Starmask.masks` of the grade), and the 16 bag icons art-source/forge/mk<g><i>.webp,
- stones.png (four soul stones in a row) -> art-source/forge/mkStone1..4.webp,
then build-forge-art.py makes forge-<id>.webp.
    python3 scripts/build-starmask-art.py"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/starmask', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
T = 768; ids = []
for g in range(1, 5):
    im = Image.open(SRC/f'g{g}.png').convert('RGBA'); w, h = im.size; atlas = Image.new('RGBA', (T*4, T))
    for i, (x, y) in enumerate([(0, 0), (1, 0), (0, 1), (1, 1)]):
        c = trim(im.crop((x*w//2, y*h//2, (x+1)*w//2, (y+1)*h//2)))
        c.save(FORGE/f'mk{g}{i+1}.webp', quality=95); ids.append(f'mk{g}{i+1}')
        f = (T - 10) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
        atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
    atlas.save(OUT/f'starmask-g{g}.webp', quality=95, method=6); print('starmask-g%d' % g, atlas.size)
for i, c in enumerate(columns(Image.open(SRC/'stones.png').convert('RGBA'), 4)):
    c.save(FORGE/f'mkStone{i+1}.webp', quality=95); ids.append(f'mkStone{i+1}'); print('mkStone%d' % (i+1), c.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *ids], check=True)

# Cultivation page (2026-12-08): cult-bg.png -> starmask-cult-bg (1024 x 1536 q93); cult-items.png 3 x 2 (testament, duality crystal, divinity
# stone / dark emblem, light emblem, lock disc) -> forge icons mkTest, mkFlip and the atlas starmask-cult (4 x 1 of 384: stone, dark, light, lock)
import numpy as np
Image.open(SRC/'cult-bg.png').convert('RGB').save(OUT/'starmask-cult-bg.webp', quality=93, method=6); print('starmask-cult-bg')
im = Image.open(SRC/'cult-items.png').convert('RGBA'); w, h = im.size; cells = []
for y in range(2):
    for x in range(3):
        c = im.crop((x*w//3, y*h//2, (x+1)*w//3, (y+1)*h//2)); a = np.array(c); al = a[..., 3].astype(float)
        a[..., 3] = np.clip((al - 70) * 2.2, 0, 255).astype('uint8'); c = Image.fromarray(a)
        cells.append(c.crop(c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
for name, c in zip(['mkTest', 'mkFlip'], cells[:2]): c.save(FORGE/f'{name}.webp', quality=95); print(name, c.size)
T = 384; atlas = Image.new('RGBA', (T*4, T))
for i, c in enumerate([cells[2], cells[3], cells[4], cells[5]]):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS); atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'starmask-cult.webp', quality=95, method=6); print('starmask-cult', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'mkTest', 'mkFlip'], check=True)

# Testaments of the other grades: the Sovereign scroll with its violet / magenta glow and seal turned to the grade colour (purple, orange, red)
import colorsys
base = Image.open(FORGE/'mkTest.webp').convert('RGBA'); hs = np.array(base.convert('RGB').convert('HSV')).astype(float)
h = hs[..., 0] * 360 / 255; sel = (h > 235) & (h < 345) & (hs[..., 1] > 40)
for name, to in [('mkTest1', 268), ('mkTest2', 28), ('mkTest3', 355)]:
    d = hs.copy(); d[..., 0] = np.where(sel, ((to + (h - 295) * .25) % 360) * 255 / 360, hs[..., 0])
    rgb = Image.fromarray(d.astype('uint8'), 'HSV').convert('RGB'); out = rgb.convert('RGBA'); out.putalpha(base.getchannel('A'))
    out.save(FORGE/f'{name}.webp', quality=95); print(name)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'mkTest1', 'mkTest2', 'mkTest3'], check=True)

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

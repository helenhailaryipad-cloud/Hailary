#!/usr/bin/env python3
"""Radiance room art (2026-12-07, image model, sources in art-source/radiance/):
- eight radiance discs seen from above (1024 px, transparent) -> assets/generated/radiance-<id>.webp (trimmed, full resolution,
  q95) and bag icons art-source/forge/rx<Id>.webp for the seven copy items,
- items.webp (essence + three inscriptions in a row) -> art-source/forge/rxEssence|rxFallen|rxHoly|rxWaken.webp,
- skills.webp (five round skills) -> assets/generated/radiance-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-radiance-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/radiance', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ITEM = {k: 'rx' + k.capitalize() for k in ['lotus', 'azure', 'aurora', 'ember', 'moonveil', 'seraph', 'eclipse']}
for k in ['dawn', *ITEM]:
    im = trim(Image.open(SRC/f'{k}.webp').convert('RGBA'))
    im.save(OUT/f'radiance-{k}.webp', quality=95, method=6); print('radiance-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
for name, im in zip(['rxEssence', 'rxFallen', 'rxHoly', 'rxWaken'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'radiance-skills.webp', quality=95, method=6); print('radiance-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'rxEssence', 'rxFallen', 'rxHoly', 'rxWaken', *ITEM.values()], check=True)

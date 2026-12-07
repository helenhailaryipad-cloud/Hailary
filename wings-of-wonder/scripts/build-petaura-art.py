#!/usr/bin/env python3
"""Pet Aura room art (2026-12-07, image model, sources in art-source/petaura/):
- nine aura circles seen from above (1024 px, transparent) -> assets/generated/petaura-<id>.webp (trimmed, full resolution,
  q95) and bag icons art-source/forge/pa<Id>.webp for the eight copy items,
- items.webp (essence + three ring spirits in a row) -> art-source/forge/paEssence|paOcean|paHoly|paMeteor.webp,
- skills.webp (five round skills) -> assets/generated/petaura-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-petaura-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/petaura', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ITEM = {k: 'pa' + k.capitalize() for k in ['starglint', 'rosebloom', 'chrono', 'sunflare', 'astral', 'tide', 'phoenix', 'abyss']}
for k in ['dew', *ITEM]:
    im = trim(Image.open(SRC/f'{k}.webp').convert('RGBA'))
    im.save(OUT/f'petaura-{k}.webp', quality=95, method=6); print('petaura-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
for name, im in zip(['paEssence', 'paOcean', 'paHoly', 'paMeteor'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'petaura-skills.webp', quality=95, method=6); print('petaura-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'paEssence', 'paOcean', 'paHoly', 'paMeteor', *ITEM.values()], check=True)

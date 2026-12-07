#!/usr/bin/env python3
"""Spirit Dragon room art (2026-12-07, image model, sources in art-source/dragon/):
- five dragons mist / amethyst / dawn / jade / night (1024 px, transparent) -> assets/generated/sdragon-<id>.webp (trimmed, full
  resolution, q95) and bag icons art-source/forge/sd<Id>.webp for the four copy items,
- items.webp (stone + three crystals in a row) -> art-source/forge/sdStone|sdVirid|sdOcean|sdLotus.webp,
- skills.webp (five round skills) -> assets/generated/sdragon-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-sdragon-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/dragon', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ITEM = {'amethyst': 'sdAmethyst', 'dawn': 'sdDawn', 'jade': 'sdJade', 'night': 'sdNight'}
for k in ['mist', *ITEM]:
    im = trim(Image.open(SRC/f'{k}.webp').convert('RGBA'))
    im.save(OUT/f'sdragon-{k}.webp', quality=95, method=6); print('sdragon-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
for name, im in zip(['sdStone', 'sdVirid', 'sdOcean', 'sdLotus'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'sdragon-skills.webp', quality=95, method=6); print('sdragon-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'sdStone', 'sdVirid', 'sdOcean', 'sdLotus', *ITEM.values()], check=True)

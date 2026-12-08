#!/usr/bin/env python3
"""Starform room art (2026-12-08, image model, sources in art-source/starform/):
- items.png (three draughts + three crystals in a row, transparent) -> art-source/forge/frmDawn|frmMoon|frmStar|frmVein|frmEmber|frmSun.webp,
- skills.png (five round skills) -> assets/generated/starform-skills.webp (5 x 1 of 256 px),
- bg.png (constellation night sky) -> assets/generated/starform-bg.webp (1024 x 1536 q93),
then build-forge-art.py for the bag icons.
    python3 scripts/build-starform-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/starform', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
IDS = ['frmDawn', 'frmMoon', 'frmStar', 'frmVein', 'frmEmber', 'frmSun']
for name, im in zip(IDS, columns(Image.open(SRC/'items.png').convert('RGBA'), 6)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(Image.open(SRC/'skills.png').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'starform-skills.webp', quality=95, method=6); print('starform-skills', atlas.size)
Image.open(SRC/'bg.png').convert('RGB').save(OUT/'starform-bg.webp', quality=93, method=6); print('starform-bg')
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *IDS], check=True)

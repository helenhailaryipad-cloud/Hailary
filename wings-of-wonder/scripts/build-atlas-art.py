#!/usr/bin/env python3
"""Celestial Atlas art (2026-12-18, image model, sources in art-source/atlas/):
- bg.png (the sky dome over a garden observatory, 1024 x 1536) -> assets/generated/atlas-bg.webp (q93),
- observatory.png (the Starwatch Observatory dungeon banner, 1536 x 1024) -> assets/generated/atlas-observatory.webp (q93),
- fig-<swan|lantern|hart|lily|harp|fox>.png (faint luminous constellation spirits, 1024 x 1024, transparent) -> atlas-<id>.webp at
  full size and full frame (the star positions in Atlas.cons are % of this square, so never crop it),
- icon-dust.png / icon-lens.png -> art-source/forge/caDust|caLens.webp (cropped), then build-forge-art.py.
    python3 scripts/build-atlas-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/atlas', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
Image.open(SRC/'bg.png').convert('RGB').save(OUT/'atlas-bg.webp', quality=93, method=6); print('atlas-bg')
Image.open(SRC/'observatory.png').convert('RGB').save(OUT/'atlas-observatory.webp', quality=93, method=6); print('atlas-observatory')
for n in ['swan', 'lantern', 'hart', 'lily', 'harp', 'fox']:
    im = Image.open(SRC/f'fig-{n}.png').convert('RGBA')
    im.save(OUT/f'atlas-{n}.webp', quality=95, method=6); print('atlas-' + n, im.size)
for src, name in [('icon-dust', 'caDust'), ('icon-lens', 'caLens')]:
    im = Image.open(SRC/f'{src}.png').convert('RGBA'); box = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
    im = im.crop(box); s = max(im.size) + 24; sq = Image.new('RGBA', (s, s)); sq.alpha_composite(im, ((s - im.width)//2, (s - im.height)//2))
    sq.save(FORGE/f'{name}.webp', quality=95); print(name, sq.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'caDust', 'caLens'], check=True)

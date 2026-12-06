#!/usr/bin/env python3
"""Companion gear icons (image model, art-source/compup/gear-<slot>.webp, 3 x 2 sheets in the order of CompUp.pieces)
-> atlas assets/generated/compup-gear.webp: 6 x 6 cells of 256 px (row = slot in CompUp.keys, column = piece), q95.
The charm / tierstone / dust icons are forge-<id> (build-forge-art.py)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/compup', ROOT / 'src/assets/generated'
KEYS = ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail']
C = 256
atlas = Image.new('RGBA', (6 * C, 6 * C))
for r, k in enumerate(KEYS):
    sheet = Image.open(SRC / f'gear-{k}.webp').convert('RGBA')
    cw, ch = sheet.width // 3, sheet.height // 2
    for i in range(6):
        cell = sheet.crop(((i % 3) * cw, (i // 3) * ch, (i % 3 + 1) * cw, (i // 3 + 1) * ch))
        box = cell.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox() or (0, 0, cw, ch)
        cell = cell.crop(box); side = int(max(cell.size) * 1.1)
        sq = Image.new('RGBA', (side, side)); sq.alpha_composite(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
        atlas.alpha_composite(sq.resize((C, C), Image.LANCZOS), (i * C, r * C))
px = atlas.load()
for y in range(atlas.height):
    for x in range(atlas.width):
        if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
atlas.save(OUT / 'compup-gear.webp', quality=95, method=6)
print('compup-gear', atlas.size)
# Offer banners (image model): Companion Privilege, Companion Gear Packs -> compup-priv / compup-packs 1536 x 1024 q93.
for n in ('priv', 'packs'):
    Image.open(SRC / f'{n}.webp').convert('RGB').resize((1536, 1024), Image.LANCZOS).save(OUT / f'compup-{n}.webp', quality=93, method=6)
    print('compup-' + n)

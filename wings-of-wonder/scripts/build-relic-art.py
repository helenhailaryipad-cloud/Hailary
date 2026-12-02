#!/usr/bin/env python3
"""Relic art (image model, sources in art-source/relics/) -> assets/generated/relic-<id>.webp 512 px q95 for the twelve
relics, and forge-relicDust / forge-relicChest 384 px q95 for the two bag items (read by bagIcon like other `art` items).
Usage: build-relic-art.py [id ...] (no ids = all)."""
import sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/relics', ROOT / 'src/assets/generated'
ITEMS = {'relicDust', 'relicChest'}
only = set(sys.argv[1:])  # optional ids: rebuild only these
for src in sorted(SRC.glob('*.webp')):
    if only and src.stem not in only: continue
    im = Image.open(src).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box); side = int(max(im.size) * 1.08)
    sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    size = 384 if src.stem in ITEMS else 512
    sq = sq.resize((size, size), Image.LANCZOS)
    px = sq.load()
    for y in range(size):
        for x in range(size):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    name = ('forge-' if src.stem in ITEMS else 'relic-') + src.stem
    sq.save(OUT / f'{name}.webp', quality=95, method=6)
    print(name, (OUT / f'{name}.webp').stat().st_size)

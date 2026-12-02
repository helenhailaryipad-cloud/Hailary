#!/usr/bin/env python3
"""Treasure Hunt art (image model, sources in art-source/treasure/) -> assets/generated/:
treasure-map   1024 x 1536 q93 (the painted island; the board trail is drawn by the game on top of it)
treasure-icons atlas 4 x 3 of 256 px cells q95, order ICONS (read by `thIcon(name)` in src/treasure.js)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/treasure', ROOT / 'src/assets/generated'
ICONS = ['gold', 'item', 'prism', 'pearl', 'dice', 'dig', 'storm', 'shop', 'start', 'grand', 'sand', 'scroll']
CELL, COLS = 256, 4

m = Image.open(SRC / 'map.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS)
m.save(OUT / 'treasure-map.webp', quality=93, method=6)
print('treasure-map', (OUT / 'treasure-map.webp').stat().st_size)

sheet = Image.new('RGBA', (COLS * CELL, (len(ICONS) + COLS - 1) // COLS * CELL))
for k, name in enumerate(ICONS):
    im = Image.open(SRC / f'icon-{name}.webp').convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box)
    side = int(max(im.size) * 1.1)  # even margin so nothing touches its neighbour
    sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    sheet.alpha_composite(sq.resize((CELL, CELL), Image.LANCZOS), ((k % COLS) * CELL, (k // COLS) * CELL))
px = sheet.load()
for y in range(sheet.height):
    for x in range(sheet.width):
        if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
sheet.save(OUT / 'treasure-icons.webp', quality=95, method=6)
print('treasure-icons', sheet.size, (OUT / 'treasure-icons.webp').stat().st_size)

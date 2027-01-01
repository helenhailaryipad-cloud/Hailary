#!/usr/bin/env python3
"""Dreamlight art (image model, sources in art-source/mind/): bg.webp (1920 x 2400, the goddess of dreams on a quiet dusk sky) -> mind-bg
1728 x 2160; pieces.webp (3 x 3 sheet, 1920) -> atlas mind-pieces 3 x 3 of 480 px in the order of Mind.cell; items.webp (2 x 2, cells 0 and
3) -> forge-mindEssence / mindChest 384 px. Faint glow haze (alpha < 48) is cleared. The Ram's Cloud: build-shops-art.py dream."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/mind', ROOT / 'src/assets/generated'

def clean(im, cut=48):
    a = im.getchannel('A').point(lambda v: 0 if v < cut else v)
    im.putalpha(a); return im

def keep_middle(im):
    # drop slivers of neighbouring icons: keep only 4-connected blobs (alpha > 8) that reach the middle 60% of the cell
    a = im.getchannel('A'); w, h = a.size; px = a.load(); seen = bytearray(w * h); keep = bytearray(w * h)
    for sy in range(h):
        for sx in range(w):
            if seen[sy * w + sx] or px[sx, sy] <= 8: continue
            stack = [(sx, sy)]; seen[sy * w + sx] = 1; blob = []; x0 = x1 = sx; y0 = y1 = sy
            while stack:
                x, y = stack.pop(); blob.append(y * w + x); x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny] > 8: seen[ny * w + nx] = 1; stack.append((nx, ny))
            if y1 > h * .2 and y0 < h * .8 and x1 > w * .2 and x0 < w * .8:
                for i in blob: keep[i] = 1
    for i in range(w * h):
        if not keep[i]: px[i % w, i // w] = 0
    im.putalpha(a); return im

def square(im, size, pad=1.06):
    im = keep_middle(im)
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box); side = int(max(im.size) * pad)
    sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq = sq.resize((size, size), Image.LANCZOS)
    px = sq.load()
    for y in range(size):
        for x in range(size):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    return sq

Image.open(SRC / 'bg.webp').convert('RGB').resize((1728, 2160), Image.LANCZOS).save(OUT / 'mind-bg.webp', quality=88, method=6)
sheet = clean(Image.open(SRC / 'pieces.webp').convert('RGBA')); w = sheet.width / 3; C = 480
atlas = Image.new('RGBA', (C * 3, C * 3))
for k in range(9):
    x, y = k % 3, k // 3
    cell = sheet.crop((int(x * w), int(y * w), int((x + 1) * w), int((y + 1) * w)))
    atlas.alpha_composite(square(cell, C), (x * C, y * C))
atlas.save(OUT / 'mind-pieces.webp', quality=82, method=6)
items = clean(Image.open(SRC / 'items.webp').convert('RGBA')); h = items.width / 2
for k, name in ((0, 'mindEssence'), (3, 'mindChest')):
    x, y = k % 2, k // 2
    square(items.crop((int(x * h), int(y * h), int((x + 1) * h), int((y + 1) * h))), 384).save(OUT / f'forge-{name}.webp', quality=95, method=6)
for f in ['mind-bg', 'mind-pieces'] + ['forge-' + n for n in ['mindEssence', 'mindChest']]:
    print(f, (OUT / f'{f}.webp').stat().st_size)

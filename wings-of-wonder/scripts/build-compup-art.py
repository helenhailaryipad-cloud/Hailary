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
# Companion skill icons (image model): art-source/compup/skills-<slot>.webp = five round badges in a row on transparency
# -> atlas compup-skills 5 x 6 cells of 256 px (row = slot in KEYS, column = skill in CompUp.skills[slot]).
import numpy as np
sk = Image.new('RGBA', (5 * C, 6 * C))
for r, k in enumerate(KEYS):
    im = Image.open(SRC / f'skills-{k}.webp').convert('RGBA'); a = np.array(im.getchannel('A')) > 235
    cols = a.any(0); runs = []; x = 0
    while x < len(cols):
        if cols[x]:
            s0 = x
            while x < len(cols) and cols[x]: x += 1
            runs.append((s0, x))
        x += 1
    runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:5])
    assert len(runs) == 5, (k, runs)
    for i, (x0, x1) in enumerate(runs):
        rows = a[:, x0:x1].any(1).nonzero()[0]; cell = im.crop((x0, rows[0], x1, rows[-1] + 1))
        from PIL import ImageDraw   # round badge: drop the glow around it
        m = Image.new('L', (cell.width * 4, cell.height * 4)); ImageDraw.Draw(m).ellipse((0, 0, m.width - 1, m.height - 1), fill=255)
        cell.putalpha(Image.fromarray(np.minimum(np.array(cell.getchannel('A')), np.array(m.resize(cell.size, Image.LANCZOS)))))
        side = int(max(cell.size) * 1.04)
        sq = Image.new('RGBA', (side, side)); sq.alpha_composite(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
        sk.alpha_composite(sq.resize((C, C), Image.LANCZOS), (i * C, r * C))
# Elf skills 3-5 (Comet Might, Stormspirit, Emberbody; image model, art-source/compup/skills-elf-new.png = three round badges on black):
# cut as circles and put over the elf row's cells 2-4 of the atlas.
import numpy as np
from PIL import ImageDraw
_e = Image.open(SRC / 'skills-elf-new.png').convert('RGBA'); _w = _e.width
for i, cx in enumerate((270, 768, 1266)):
    cx = cx * _w // 1536; cy = 513 * _w // 1536; R = 238 * _w // 1536
    cell = _e.crop((cx - R, cy - R, cx + R, cy + R)); m = Image.new('L', (cell.width * 4, cell.height * 4)); ImageDraw.Draw(m).ellipse((0, 0, m.width - 1, m.height - 1), fill=255)
    cell.putalpha(m.resize(cell.size, Image.LANCZOS))
    box = ((2 + i) * C, 0, (3 + i) * C, C); sk.paste(Image.new('RGBA', (C, C)), box[:2]); sk.alpha_composite(cell.resize((C, C), Image.LANCZOS), box[:2])
# Mount / Cloak / Footprint skills (image model, art-source/compup/skills-<name>-new.png = five round badges on black, centres measured):
# cut as circles over that slot's row of the atlas (row = index in KEYS).
for _name, _row, _cy in (('mount', 1, 490), ('cloak', 2, 499), ('foot', 4, 495)):
    _m = Image.open(SRC / f'skills-{_name}-new.png').convert('RGBA'); _w = _m.width
    for i, cx in enumerate((162, 464, 766, 1067, 1370)):
        cx = cx * _w // 1536; cy = _cy * _w // 1536; R = 146 * _w // 1536
        cell = _m.crop((cx - R, cy - R, cx + R, cy + R)); m = Image.new('L', (cell.width * 4, cell.height * 4)); ImageDraw.Draw(m).ellipse((0, 0, m.width - 1, m.height - 1), fill=255)
        cell.putalpha(m.resize(cell.size, Image.LANCZOS))
        sk.paste(Image.new('RGBA', (C, C)), (i * C, _row * C)); sk.alpha_composite(cell.resize((C, C), Image.LANCZOS), (i * C, _row * C))
# Back Accessory tier skills (four badges on white, row 3 cells 0-3: Lifespring, Wildblade, Starforged Vigor, Dawnlit Fury)
_m = Image.open(SRC / 'skills-back-new.png').convert('RGBA'); _w = _m.width
for i, cx in enumerate((204, 576, 948, 1320)):
    cx = cx * _w // 1536; cy = 494 * _w // 1536; R = 172 * _w // 1536
    cell = _m.crop((cx - R, cy - R, cx + R, cy + R)); m = Image.new('L', (cell.width * 4, cell.height * 4)); ImageDraw.Draw(m).ellipse((0, 0, m.width - 1, m.height - 1), fill=255)
    cell.putalpha(m.resize(cell.size, Image.LANCZOS))
    sk.paste(Image.new('RGBA', (C, C)), (i * C, 3 * C)); sk.alpha_composite(cell.resize((C, C), Image.LANCZOS), (i * C, 3 * C))
sk.save(OUT / 'compup-skills.webp', quality=95, method=6)
print('compup-skills', sk.size)
# Back Accessory look skills (image model): art-source/compup/bskills.webp = nine round badges of 512 px in a row
# (Flourishing Vitality, Tough Body, Keen Strap, Lucky Charm, Tempering, Iron Wall, Metal Breaker, Everlasting Life,
# Unstoppable Slash = CompUp.back.skillArt) -> compup-bskills 9 x 1 cells of 256 px, q95.
bs = Image.open(SRC / 'bskills.webp').convert('RGBA')
bs.resize((9 * C, C), Image.LANCZOS).save(OUT / 'compup-bskills.webp', quality=95, method=6)
print('compup-bskills')

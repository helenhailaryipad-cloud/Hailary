#!/usr/bin/env python3
"""Dragon Hoard art (image model, sources in art-source/rites/dragon/):
icons.webp (Dragon Pearl left, Dragon Scale right) -> forge-dragonPearl (bag item icon) and rite-dragon-scale, 384 px q95;
resonance.webp (stone dragon statue with seven sockets) -> rite-dragon-resonance 1024 x 1536 q93.
The grand prize pet Hoardflame Dragon is familiar-54 (build-familiars.py 54).
Socket centres of the statue, % of the picture (RES_SOCKETS in rites.js): head 51.8/7.8, chest 50/31, belly 50/47.9,
left wing 15.6/24.5 and 16.6/37.4, right wing 85/24.5 and 83.6/37.4; socket diameter about 12.7% of the width."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/rites/dragon', ROOT / 'src/assets/generated'

def square(im, size):
    a = im.getchannel('A').point(lambda v: 255 if v > 10 else 0)
    im = im.crop(a.getbbox()); side = int(max(im.size) * 1.08)
    sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq = sq.resize((size, size), Image.LANCZOS)
    px = sq.load()
    for y in range(size):
        for x in range(size):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    return sq

icons = Image.open(SRC / 'icons.webp').convert('RGBA'); w, h = icons.size
for name, box in (('forge-dragonPearl', (0, 0, w // 2, h)), ('rite-dragon-scale', (w // 2, 0, w, h))):
    square(icons.crop(box), 384).save(OUT / f'{name}.webp', quality=95, method=6); print(name)
Image.open(SRC / 'resonance.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS).save(OUT / 'rite-dragon-resonance.webp', quality=93, method=6)
print('rite-dragon-resonance')

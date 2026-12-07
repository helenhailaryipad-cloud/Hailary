#!/usr/bin/env python3
"""Skyward Sprint art (image model, art-source/race/) -> race-bg 1024 x 1536 q93 and the left-race promo icon (the size of the
other left-* icons)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/race', ROOT / 'src/assets/generated'
Image.open(SRC / 'bg.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS).save(OUT / 'race-bg.webp', quality=93, method=6)
ref = Image.open(OUT / 'left-rush.webp').size
im = Image.open(SRC / 'left-race.webp').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
side = int(max(im.size) * 1.06); sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
sq.resize(ref, Image.LANCZOS).save(OUT / 'left-race.webp', quality=95, method=6)
print('race-bg, left-race', ref)

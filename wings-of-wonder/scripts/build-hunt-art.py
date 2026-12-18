#!/usr/bin/env python3
"""Hunt Hall art (image model, art-source/hunt/) -> hunt-bg 1024 x 1536 q93, left-hunt promo icon (same size as the other
left-* icons). Key icons are forge-huntKey / supremeKey / keyPack (build-forge-art.py)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/hunt', ROOT / 'src/assets/generated'
Image.open(SRC / 'bg.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS).save(OUT / 'hunt-bg.webp', quality=93, method=6)
ref = Image.open(OUT / 'left-rush.webp').size
# Promo icons in the size of the other left-* icons: left-hunt, and left-elite (Elite Sale, art-source/ui/left-elite.webp).
for name, src in (('left-hunt', SRC / 'left-hunt.webp'), ('left-elite', ROOT / 'scripts/art-source/ui/left-elite.webp'), ('left-vow', ROOT / 'scripts/art-source/ui/left-vow.webp'), ('left-rites', ROOT / 'scripts/art-source/ui/left-rites.webp')):
    im = Image.open(src).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    side = int(max(im.size) * 1.06); sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq.resize(ref, Image.LANCZOS).save(OUT / (name + '.webp'), quality=95, method=6)
print('hunt-bg, left-hunt, left-elite, left-vow, left-rites', ref)

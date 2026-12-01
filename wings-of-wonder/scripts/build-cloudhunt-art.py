#!/usr/bin/env python3
"""Cloud Hunt art (image model, 2026-12-01).
art-source/cloudhunt/icon.webp (hunter's emblem: bow over a sky-blue cloud shield with a gold paw) -> chunt-icon (tool bar,
pop-up heads); art-source/cloudhunt/stamina.webp (ivory hunting horn, green leaf spark) -> chunt-stamina. Transparent,
512 px (several times their on-screen size), WebP q95. Beasts are the existing guardian paintings / cloud-foe sheets.
First run: pass the image-model PNGs (icon.png stamina.png) to store them as the WebP q95 sources."""
import sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'cloudhunt', ROOT.parent / 'src' / 'assets' / 'generated'
SRC.mkdir(parents=True, exist_ok=True)
for png in sys.argv[1:]:
    Image.open(png).save(SRC / (Path(png).stem + '.webp'), 'WEBP', quality=95, method=6)
for name, out in [('icon', 'chunt-icon'), ('stamina', 'chunt-stamina')]:
    im = Image.open(SRC / (name + '.webp')).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if box:
        im = im.crop(box)
    side = max(im.size)
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq = sq.resize((512, 512), Image.LANCZOS)
    sq.save(OUT / (out + '.webp'), 'WEBP', quality=95, method=6)
    print(out, sq.size, (OUT / (out + '.webp')).stat().st_size)

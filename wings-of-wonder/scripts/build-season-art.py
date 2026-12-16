#!/usr/bin/env python3
"""Holiday Shop art (season.js): banner `season-<id>` (1536 x 1024) and home icon `left-<id>` for every holiday
whose sources are in art-source/season/<id>-banner.webp / <id>-icon.webp (image model)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT/'scripts/art-source/season'; OUT = ROOT/'src/assets/generated'
for b in sorted(SRC.glob('*-banner.webp')):
    k = b.name[:-len('-banner.webp')]
    Image.open(b).convert('RGB').resize((1536, 1024), Image.Resampling.LANCZOS).save(OUT/f'season-{k}.webp', quality=93, method=6)
    ic = SRC/f'{k}-icon.webp'
    if ic.exists():
        im = Image.open(ic).convert('RGBA'); a = im.split()[3].point(lambda v: 0 if v < 20 else v); im.putalpha(a)
        im = im.crop(im.getbbox()); im.thumbnail((504, 504), Image.Resampling.LANCZOS)
        t = Image.new('RGBA', (512, 512)); t.alpha_composite(im, ((512-im.width)//2, (512-im.height)//2)); t.save(OUT/f'left-{k}.webp', quality=95, method=6)
    print('built', k)

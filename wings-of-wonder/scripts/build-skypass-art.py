#!/usr/bin/env python3
"""Sky Pass art (skypass.js): Sky Feather token `skypass-token` and the Skyhoard Chest `skypass-chest`, 512 px, from
art-source/skypass/{token,chest}.webp (image model, transparent)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT/'scripts/art-source/skypass'; OUT = ROOT/'src/assets/generated'
for n in ['token', 'chest']:
    im = Image.open(SRC/f'{n}.webp').convert('RGBA'); a = im.split()[3].point(lambda v: 0 if v < 12 else v); im.putalpha(a)
    im = im.crop(im.getbbox()); im.thumbnail((504, 504), Image.Resampling.LANCZOS)
    t = Image.new('RGBA', (512, 512)); t.alpha_composite(im, ((512-im.width)//2, (512-im.height)//2)); t.save(OUT/f'skypass-{n}.webp', quality=95, method=6)
    print('built', n)

#!/usr/bin/env python3
"""Sky Pass art (skypass.js): Sky Feather token `skypass-token` and the Skyhoard Chest `skypass-chest` (1000 px, it stands big on its page), from
art-source/skypass/{token,chest}.webp (image model, transparent), and the terrace above the clouds `skypass-bg` (bg.webp)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT/'scripts/art-source/skypass'; OUT = ROOT/'src/assets/generated'
for n in ['token', 'chest']:
    im = Image.open(SRC/f'{n}.webp').convert('RGBA'); a = im.split()[3].point(lambda v: 0 if v < 12 else v); im.putalpha(a)
    im = im.crop(im.getbbox()); z = 1000 if n == 'chest' else 512; im.thumbnail((z-8, z-8), Image.Resampling.LANCZOS)
    t = Image.new('RGBA', (z, z)); t.alpha_composite(im, ((z-im.width)//2, (z-im.height)//2)); t.save(OUT/f'skypass-{n}.webp', quality=95, method=6)
    print('built', n)

im = Image.open(SRC/'bg.webp').convert('RGB'); im.resize((1600, 2400), Image.Resampling.LANCZOS).save(OUT/'skypass-bg.webp', quality=90, method=6); print('built bg')

#!/usr/bin/env python3
"""Pictures of Sky Flight (skyflight.js) from art-source/skyflight: the sky, twelve islands (two sheets 3 x 2), the finds (4 x 3), clouds (2 x 2), the card (a part of the concept)."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent; I = R / 'art-source/skyflight'; O = R.parent / 'src/assets/generated'
def put(src, name, size, q=92, box=None):
    im = Image.open(I / f'{src}.webp'); im = im.convert('RGBA' if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250 else 'RGB')
    if box: im = im.crop(box)
    if src == 'isles-a': g = im.crop((1855, 960, 2855, 1920)); im.paste((0, 0, 0, 0), (1855, 960, 2880, 1920)); im.paste(g, (1880, 960))  # the gate was painted across the seam of its cell
    if size and size[0] < im.width: im = im.resize(size, Image.LANCZOS)
    im.save(O / f'{name}.webp', quality=q, method=6); print(name, im.size, (O / f'{name}.webp').stat().st_size // 1024, 'KB')
put('sky', 'skf-sky', None, 88); put('isles-a', 'skf-isles-a', None, 90); put('isles-b', 'skf-isles-b', None, 90); put('finds', 'skf-finds', (1440, 960), 93); put('clouds', 'skf-clouds', (1920, 1280), 90)
put('concept', 'skf-card', (1200, 800), 92, (1400, 120, 2840, 1080))
g = Image.open(I / 'guard.webp').convert('RGBA').resize((1920, 1280), Image.LANCZOS); g.save(O / 'skf-guard.webp', quality=86, method=6); print('skf-guard', g.size, (O / 'skf-guard.webp').stat().st_size // 1024, 'KB')

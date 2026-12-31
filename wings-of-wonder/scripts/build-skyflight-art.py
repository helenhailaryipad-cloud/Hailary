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
import numpy as np
def clean(im): a = np.array(im); a[a[..., 3] < 22] = 0; return Image.fromarray(a)
# the terrace of the hidden gate, and Bellwing on his four paws: one row of four square cells (standing, a breath, gathering, leaping), all paws on one line; prints his box for CRW_SHEET (crowdfight.js)
g = clean(Image.open(I / 'gate.webp').convert('RGBA')); g = g.crop(g.getbbox()); g = g.resize((2400, round(2400 * g.height / g.width)), Image.LANCZOS); g.save(O / 'skf-gate.webp', quality=90, method=6); print('skf-gate', g.size, (O / 'skf-gate.webp').stat().st_size // 1024, 'KB')
L, C = clean(Image.open(I / 'lion.webp').convert('RGBA')), 1200; sheet = Image.new('RGBA', (C * 4, C))
for n in range(4):
    c = L.crop((n % 2 * 1440, n // 2 * 960, n % 2 * 1440 + 1440, n // 2 * 960 + 960)); b = c.getbbox(); k = C / 1440; p = c.crop((0, 0, 1440, b[3])).resize((C, round(b[3] * k)), Image.LANCZOS); sheet.alpha_composite(p, (n * C, C - 10 - p.height))
    if n == 0: q = p.getbbox(); print('CRW_SHEET', [q[0], q[1] + C - 10 - p.height, q[2] - q[0], q[3] - q[1]])
sheet.save(O / 'skf-lion.webp', quality=90, method=6); print('skf-lion', (O / 'skf-lion.webp').stat().st_size // 1024, 'KB')

#!/usr/bin/env python3
"""Pet Merge pet sets: art-source/party/pets-<set>.png (image model, 11 pets on a 4 x 3 sheet, transparent)
-> src/assets/generated/party-<set>-<1..11>.webp (each pet trimmed, centred in a 512 x 512 square, WebP q95).
Pets are found as the 11 biggest shapes (small bits such as sparkles join the nearest pet), read row by row.
Usage: build-party-pets.py [sets]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'scripts/art-source/party')
OUT = os.path.join(R, 'src/assets/generated')
SETS = sys.argv[1:] or ['animals', 'dragons', 'birds']
N, SIZE = 11, 512

for name in SETS:
    im = Image.open(os.path.join(SRC, 'pets-' + name + '.png')).convert('RGBA')
    a = np.array(im)
    alpha = a[:, :, 3]
    # the 11 biggest solid shapes are the pets; every other visible pixel (sparkles, haze) goes to the nearest pet
    lab, n = ndimage.label(alpha > 128)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    big = [int(i) + 1 for i in np.argsort(sizes)[::-1][:N]]
    seeds = np.where(np.isin(lab, big), lab, 0)
    dist, (iy, ix) = ndimage.distance_transform_edt(seeds == 0, return_indices=True)
    full = np.where(dist <= 40, seeds[iy, ix], 0)  # far haze belongs to nobody
    cent = ndimage.center_of_mass(np.ones_like(lab), lab, big)
    # reading order: rows by centre y (3 rows), then x
    rows = sorted(zip(big, cent), key=lambda t: t[1][0])
    seq = []
    for r in (rows[:4], rows[4:8], rows[8:]):
        seq += [b for b, _ in sorted(r, key=lambda t: t[1][1])]
    for k, b in enumerate(seq, 1):
        m = (full == b) & (alpha > 0)
        ys, xs = np.nonzero(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        part = a[y0:y1, x0:x1].copy()
        part[:, :, 3] = np.where(m[y0:y1, x0:x1], part[:, :, 3], 0)
        p = Image.fromarray(part)
        s = (SIZE - 24) / max(p.size)
        p = p.resize((max(1, round(p.width * s)), max(1, round(p.height * s))), Image.LANCZOS)
        c = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
        c.paste(p, ((SIZE - p.width) // 2, SIZE - 12 - p.height), p)
        c.save(os.path.join(OUT, f'party-{name}-{k}.webp'), quality=95, method=6)
    print(name, 'ok')

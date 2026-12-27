#!/usr/bin/env python3
"""The guild journey (2026-12-27): art-source/caravan/ road-<lantern|bell|shell|star> -> cvn-<id> (the four roads, full size), things.png (3 x 2) -> cvn-wagon,
cvn-fire and the four souvenirs, which are furniture for her home: yard-f-trip<lamp|bell|shell|star>. Prints the shape of each thing."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/caravan'; OUT = HERE.parent / 'src/assets/generated'
for k in ('lantern', 'bell', 'shell', 'star'): Image.open(SRC / f'road-{k}.png').convert('RGB').save(OUT / f'cvn-{k}.webp', quality=92, method=6)
im = np.array(Image.open(SRC / 'things.png').convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 60) / 180, 0, 1) * 255; im[..., 3] = a; im[a < 1] = 0
lab, n = ndimage.label(ndimage.binary_dilation(a > 40, iterations=3)); H, W = lab.shape; own = np.full(n + 1, -1); size = ndimage.sum(lab > 0, lab, range(n + 1))
for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1):
    if size[k] > 400: own[k] = int(cy / H * 2) * 3 + int(cx / W * 3)
who = own[lab]
for i, x in enumerate(('cvn-wagon', 'cvn-fire', 'yard-f-triplamp', 'yard-f-tripbell', 'yard-f-tripshell', 'yard-f-tripstar')):
    c = im.copy(); c[who != i] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox()); p.save(OUT / f'{x}.webp', quality=95, method=5); print(x, p.size)

#!/usr/bin/env python3
"""The guild castle (2026-12-26, the owner chose painting 2, "but brighter"): art-source/guildyard/ -> gyard-day, gyard-eve (the same courtyard by day and at
sunset, 1024 x 1536 and sharper copies at full size), gyard-b-<build> (what the guild builds together). Prints width / height of each build."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/guildyard'; OUT = HERE.parent / 'src/assets/generated'
for a, b in (('v2-day', 'day'), ('v2-sunset', 'eve')): Image.open(SRC / f'{a}.png').convert('RGB').save(OUT / f'gyard-{b}.webp', quality=93, method=6)
im = np.array(Image.open(SRC / 'builds.png').convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 120) / 115, 0, 1) * 255; im[..., 3] = a; im[a < 1] = 0
lab, n = ndimage.label(ndimage.binary_dilation(a > 40, iterations=3)); H, W = lab.shape; own = np.full(n + 1, -1); size = ndimage.sum(lab > 0, lab, range(n + 1))
for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1):
    if size[k] > 400: own[k] = int(cy / H * 2) * 3 + int(cx / W * 3)
who = own[lab]
for i, x in enumerate(('bell', 'range', 'lion', 'balloon', 'carousel', 'ship')):
    c = im.copy(); c[who != i] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox()); p.save(OUT / f'gyard-b-{x}.webp', quality=95, method=5); print(x, p.size, round(p.width / p.height, 3))

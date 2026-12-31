#!/usr/bin/env python3
"""The guild castle (2026-12-26, the owner chose painting 2; the first bright version was "an eyesore, one cannot see the hero", so it was repainted calm, in
the colours of the Home painting): art-source/guildyard/ calm-* -> gyard-day, gyard-eve (the same courtyard by day and in the evening, full size), gyard-b-<build> (what the guild builds together). Prints width / height of each build."""
from pathlib import Path
from PIL import Image, ImageEnhance
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/guildyard'; OUT = HERE.parent / 'src/assets/generated'
def clear(im): return ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.07)   # neither pale nor loud
for b in ('day', 'eve'): clear(Image.open(SRC / f'calm-{b}.png').convert('RGB')).save(OUT / f'gyard-{b}.webp', quality=93, method=6)
im = np.array(Image.open(SRC / 'calm-builds.png').convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 120) / 115, 0, 1) * 255; im[..., 3] = a; im[a < 1] = 0
lab, n = ndimage.label(ndimage.binary_dilation(a > 40, iterations=3)); H, W = lab.shape; own = np.full(n + 1, -1); size = ndimage.sum(lab > 0, lab, range(n + 1))
for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1):
    if size[k] > 400: own[k] = int(cy / H * 2) * 3 + int(cx / W * 3)
who = own[lab]
for i, x in enumerate(('bell', 'range', 'lion', 'balloon', 'carousel', 'ship')):
    c = im.copy(); c[who != i] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox()); p.save(OUT / f'gyard-b-{x}.webp', quality=95, method=5); print(x, p.size, round(p.width / p.height, 3))
# the masters at their work (2026-12-26): smith, tailor, cook, each with the workplace
for k in ('smith', 'tailor', 'cook'):
    c = Image.open(SRC / f'master-{k}.png').convert('RGBA'); a = np.array(c); v = np.clip((a[..., 3].astype(float) - 24) / 231, 0, 1) * 255; a[..., 3] = v; a[v < 1] = 0
    c = Image.fromarray(a); c = c.crop(c.getchannel('A').getbbox()); c.thumbnail((960, 960), Image.LANCZOS); c.save(OUT / f'gyard-m-{k}.webp', quality=94, method=6); print(k, c.size)

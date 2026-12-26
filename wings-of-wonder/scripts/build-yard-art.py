#!/usr/bin/env python3
"""The Yard of five houses (2026-12-26, the owner chose painting 3 "evening, with the pond"): art-source/yard/ -> yard-bg, yard-room (1024 x 1536),
yard-b-<build> (things built together), yard-f-<furniture>, drawer-yard. Every cell is cut to its own shape; prints width / height of each."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/yard'; OUT = HERE.parent / 'src/assets/generated'
for a, b in (('yard-v3-evening', 'yard-bg'), ('room', 'yard-room')): Image.open(SRC / f'{a}.png').convert('RGB').save(OUT / f'{b}.webp', quality=94, method=6)
def cells(name, cols, rows, ids, pre):
    im = np.array(Image.open(SRC / f'{name}.png').convert('RGBA')); im[im[..., 3] < 20] = 0
    lab, n = ndimage.label(ndimage.binary_dilation(im[..., 3] > 40, iterations=3)); H, W = lab.shape; own = {}
    for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1): own[k] = int(cy / H * rows) * cols + int(cx / W * cols)
    who = np.vectorize(lambda v: own.get(v, -1))(lab)
    for i, x in enumerate(ids):
        c = im.copy(); c[(who != i) & (who >= 0)] = 0; c[who < 0] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox())
        if x == 'icon':
            s = max(p.size); q = Image.new('RGBA', (s, s)); q.paste(p, ((s - p.width) // 2, (s - p.height) // 2)); q.resize((256, 256), Image.LANCZOS).save(OUT / 'drawer-yard.webp', quality=95, method=6); continue
        p.save(OUT / f'yard-{pre}-{x}.webp', quality=95, method=6); print(x, p.size)
cells('builds', 3, 2, ['fountain', 'tree', 'table', 'swing', 'pavilion', 'arch'], 'b')
cells('furn1', 4, 3, ['bed', 'wardrobe', 'books', 'tea', 'armchair', 'lamp', 'rug', 'plant', 'harp', 'mirror', 'basket', 'aquarium'], 'f')
cells('furn2', 4, 3, ['clock', 'painting', 'shelf', 'garland', 'shell', 'boat', 'lantern', 'mushroom', 'toys', 'bath', 'bench', 'icon'], 'f')

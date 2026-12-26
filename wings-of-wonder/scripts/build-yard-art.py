#!/usr/bin/env python3
"""The Yard of five houses (2026-12-26, the owner chose painting 3 "evening, with the pond"): art-source/yard/ -> yard-bg, yard-room (1024 x 1536),
yard-b-<build> (things built together), yard-f-<furniture>, drawer-yard. Every cell is cut to its own shape; prints width / height of each."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/yard'; OUT = HERE.parent / 'src/assets/generated'
import sys
ONLY = sys.argv[1:]   # sheet names to rebuild; none = all
def cells(name, cols, rows, ids, pre, clean=0):
    if ONLY and name not in ONLY: return
    im = np.array(Image.open(SRC / f'{name}.png').convert('RGBA')); a = im[..., 3].astype(float)
    if clean: a = np.clip((a - clean) / (max(225, clean + 26) - clean), 0, 1) * 255   # the model's white haze round the pieces
    a[a < 20] = 0; im[..., 3] = a; im[a < 1] = 0
    lab, n = ndimage.label(ndimage.binary_dilation(a > 40, iterations=3)); H, W = lab.shape; own = np.full(n + 1, -1)
    for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1): own[k] = int(cy / H * rows) * cols + int(cx / W * cols)
    who = own[lab]
    for i, x in enumerate(ids):
        c = im.copy(); c[who != i] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox())
        if x == 'icon':
            s = max(p.size); q = Image.new('RGBA', (s, s)); q.paste(p, ((s - p.width) // 2, (s - p.height) // 2)); q.resize((256, 256), Image.LANCZOS).save(OUT / 'drawer-yard.webp', quality=95, method=6); continue
        p.save(OUT / f'yard-{pre}-{x}.webp', quality=95, method=4); print(x, p.size, end='  ')
    print()
for a, b in [('yard-v3-evening', 'yard-bg'), ('room', 'yard-room')] + [(f'room-{x}', f'yard-room-{x}') for x in ('shell', 'lamp', 'pier', 'moss', 'star', 'rose')]:
    if not ONLY or a in ONLY: Image.open(SRC / f'{a}.png').convert('RGB').save(OUT / f'{b}.webp', quality=94, method=6)
cells('builds', 3, 2, ['fountain', 'tree', 'table', 'swing', 'pavilion', 'arch'], 'b')
cells('furn1', 4, 3, ['bed', 'wardrobe', 'books', 'tea', 'armchair', 'lamp', 'rug', 'plant', 'harp', 'mirror', 'basket', 'aquarium'], 'f')
cells('furn2', 4, 3, ['clock', 'painting', 'shelf', 'garland', 'shell', 'boat', 'lantern', 'mushroom', 'toys', 'bath', 'bench', 'icon'], 'f')
# the shop's sets (user: "draw many pictures, all of it for sale"); the ids are read by Yard.sets in yard.js: <set letters><1-12> in reading order
for s, clean in (('sea', 214), ('amber', 60), ('wood', 212), ('star', 60), ('rose', 60), ('flora', 150)): cells('set-' + s, 4, 3, [f'{s}{chr(97 + i)}' for i in range(12)], 'f', clean)

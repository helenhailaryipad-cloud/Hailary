#!/usr/bin/env python3
"""The Yard of five houses (2026-12-26, the owner chose painting 3 "evening, with the pond"): art-source/yard/ -> yard-bg, yard-room (1024 x 1536),
yard-b-<build> (things built together), yard-f-<furniture>, drawer-yard. Every cell is cut to its own shape; prints width / height of each."""
from pathlib import Path
from PIL import Image, ImageEnhance
import numpy as np
from scipy import ndimage
HERE = Path(__file__).parent; SRC = HERE / 'art-source/yard'; OUT = HERE.parent / 'src/assets/generated'
import sys
ONLY = sys.argv[1:]   # sheet names to rebuild; none = all
def cells(name, cols, rows, ids, pre, clean=0, nook='', soft=0):
    if ONLY and name not in ONLY: return
    im = np.array(Image.open(SRC / f'{name}.png').convert('RGBA')); a = im[..., 3].astype(float)
    if clean: a = np.clip((a - clean) / (max(225, clean + 26) - clean), 0, 1) * 255   # the model's white haze round the pieces
    if nook:   # the haze that stayed between leaves and in the wickerwork of these pieces (letters): whitish and not quite solid, while painted whites are solid
        c = im[..., :3].astype(int); raw = im[..., 3]; h0, w0 = raw.shape; low = c.min(2); sat = c.max(2) - low; hz = (low > 178) & (sat < 52) & (raw < 244) & (raw > 0)
        hl, hn = ndimage.label(hz); hz = ndimage.sum(hz, hl, range(hn + 1))[hl] > 14; hz = hz | ndimage.binary_dilation(hz) & (low > 150) & (sat < 70)
        for i in range(cols * rows):
            if chr(97 + i) not in nook: hz[i // cols * h0 // rows:(i // cols + 1) * h0 // rows, i % cols * w0 // cols:(i % cols + 1) * w0 // cols] = False
        a[hz] = 0
    if soft:   # repainted sheets came back darker and louder than the holiday ones: calmer colours, lighter shadows (user: calm but clear)
        c = im[..., :3].astype(float); g = c @ [.3, .59, .11]; c = g[..., None] + (c - g[..., None]) * (1 - soft); c += (255 - c) * soft * .75; im[..., :3] = np.clip(c, 0, 255)
    a[a < 20] = 0; im[..., 3] = a; im[a < 1] = 0
    lab, n = ndimage.label(ndimage.binary_dilation(a > 40, iterations=3)); H, W = lab.shape; own = np.full(n + 1, -1)
    for k, (cy, cx) in enumerate(ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)), 1): own[k] = int(cy / H * rows) * cols + int(cx / W * cols)
    who = own[lab]
    for i, x in enumerate(ids):
        if not x: continue
        c = im.copy(); c[who != i] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox())
        if x == 'icon':
            s = max(p.size); q = Image.new('RGBA', (s, s)); q.paste(p, ((s - p.width) // 2, (s - p.height) // 2)); q.resize((256, 256), Image.LANCZOS).save(OUT / 'drawer-yard.webp', quality=95, method=6); continue
        p.save(OUT / f'yard-{pre}-{x}.webp', quality=95, method=4); print(x, p.size, end='  ')
    print()
for a, b in [('yard-v3-evening', 'yard-bg'), ('room', 'yard-room')] + [(f'room-{x}', f'yard-room-{x}') for x in ('shell', 'lamp', 'pier', 'moss', 'star', 'rose', 'swan')]:
    if not ONLY or a in ONLY: (ImageEnhance.Color(Image.open(SRC / f'{a}.png').convert('RGB')).enhance(.8).resize((1440, 2160), Image.LANCZOS) if a == 'room-swan' else Image.open(SRC / f'{a}.png').convert('RGB')).save(OUT / f'{b}.webp', quality=94, method=6)
cells('builds', 3, 2, ['fountain', 'tree', 'table', 'swing', 'pavilion', 'arch'], 'b')
# the first eight sheets, repainted at 2880 x 1920 (`-hd`, 2026-12-26, "repaint the old furniture just as crisp"; the first small ones stay beside them)
cells('furn1-hd', 4, 3, ['bed', 'wardrobe', 'books', 'tea', 'armchair', 'lamp', 'rug', 'plant', 'harp', 'mirror', 'basket', 'aquarium'], 'f', 30, soft=.12)
cells('furn2-hd', 4, 3, ['clock', 'painting', 'shelf', 'garland', 'shell', 'boat', 'lantern', 'mushroom', 'toys', 'bath', 'bench', ''], 'f', 30, soft=.12)
# the shop's sets (user: "draw many pictures, all of it for sale"); the ids are read by Yard.sets in yard.js: <set letters><a-l> in reading order
for s in ('sea', 'amber', 'wood', 'star', 'rose', 'flora'): cells(f'set-{s}-hd', 4, 3, [f'{s}{chr(97 + i)}' for i in range(12)], 'f', 30, soft=.12)
cells('set-neo', 4, 3, [f'neo{chr(97 + i)}' for i in range(12)], 'f', 30)   # the high-tech home (2027-01-01)
cells('set-tech', 4, 3, [f'tech{chr(97 + i)}' for i in range(12)], 'f', 30)   # the high-tech kitchen, same family as set-neo (2027-01-01)
cells('set-cook', 4, 3, [f'cook{chr(97 + i)}' for i in range(12)], 'f', 30)   # the kitchen (2027-01-01)
if not ONLY or 'set-cook' in ONLY: p = Image.open(OUT / 'yard-f-cookh.webp'); p.resize((p.width, p.width * 52 // 100), Image.LANCZOS).save(OUT / 'yard-f-cookh.webp', quality=95, method=4)   # the rug was painted upright round: it lies on the floor
cells('set-swan', 4, 3, [f'swan{chr(97 + i)}' for i in range(12)], 'f', 30, soft=.06)   # the set of the packs
for s in ('xmas', 'lunar', 'heart', 'frost', 'ice', 'mask', 'luck', 'egg', 'petal', 'sunny', 'maple', 'hallow'): cells('set-' + s, 4, 3, [f'{s}{chr(97 + i)}' for i in range(12)], 'f', 30)   # holiday furniture, painted at 2880 x 1920
# the heroine at home: sitting, asleep, at the piano (cut to her own shape; the numbers of Yard.seats in yard.js count on this)
for x in ('sit', 'lie', 'play'):
    if ONLY and 'rest' not in ONLY: break
    im = np.array(Image.open(SRC / f'rest-{x}.png').convert('RGBA')); a = im[..., 3].astype(float); a = np.clip((a - 40) / 185, 0, 1) * 255
    lab, n = ndimage.label(a > 40); a[lab != 1 + np.argmax(ndimage.sum(a > 40, lab, range(1, n + 1)))] = 0; im[..., 3] = a; p = Image.fromarray(im); p = p.crop(p.getchannel('A').getbbox()); p.save(OUT / f'yard-r-{x}.webp', quality=95, method=6); print('rest', x, p.size)
# the five painted classes: one sheet each (sitting top left, playing top right, asleep below); prints width / height for Yard.restAsp
for h in ('male', 'mage', 'rogue', 'summ', 'pal'):
    if ONLY and 'rest' not in ONLY: break
    im = np.array(Image.open(SRC / f'rest-{h}.png').convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 40) / 185, 0, 1) * 255; lab, n = ndimage.label(a > 40); big = np.argsort(ndimage.sum(a > 40, lab, range(1, n + 1)))[-3:] + 1
    c = {k: ndimage.center_of_mass(lab == k) for k in big}; lie = max(c, key=lambda k: c[k][0]); sit, play = sorted((k for k in c if k != lie), key=lambda k: c[k][1]); out = {}
    for x, k in (('sit', sit), ('lie', lie), ('play', play)):
        q = im.copy(); q[..., 3] = np.where(lab == k, a, 0); p = Image.fromarray(q); p = p.crop(p.getchannel('A').getbbox()); p.save(OUT / f'yard-r-{h}-{x}.webp', quality=95, method=5); out[x] = round(p.width / p.height, 3)
    print(h, out)

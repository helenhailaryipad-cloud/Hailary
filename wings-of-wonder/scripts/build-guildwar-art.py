#!/usr/bin/env python3
"""Guild War art. The land itself is art-source/places-wide/gwar-land.webp (build-places-wide.py): nine castles painted once, stood a little smaller in a wider sky (2027-01-01); places of the castles: GW_LAND in guildwar.js.
art-source/guildwar/keep.webp (1024 x 1024, transparent) -> gwar-keep (pictures of the War in Guide, rules, Day Plan): the rocks under the grass fade out.
art-source/guildwar/pouch.webp (1536 x 1024: the gift pouch closed | open) -> gwar-pouch, 2 x 1 cells of 512: the soft haze around it is cut."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
import numpy as np
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'guildwar', ROOT.parent / 'src' / 'assets' / 'generated'
FADE_FROM, FADE_TO, ANCHOR = 720, 790, (512, 640)

k = np.asarray(Image.open(SRC / 'keep.webp').convert('RGBA')).astype(np.float32)
y = np.arange(k.shape[0], dtype=np.float32)[:, None]
k[..., 3] *= np.clip((FADE_TO - y) / (FADE_TO - FADE_FROM), 0, 1)
k[..., 3][k[..., 3] < 6] = 0
k[k[..., 3] == 0, :3] = 0
keep = Image.fromarray(k.round().astype(np.uint8), 'RGBA')
box = keep.getbbox()
keep = keep.crop(box)
keep.save(OUT / 'gwar-keep.webp', 'WEBP', quality=95, method=6)
ax, ay = (ANCHOR[0] - box[0]) / keep.width * 100, (ANCHOR[1] - box[1]) / keep.height * 100
print('gwar-keep', keep.size, (OUT / 'gwar-keep.webp').stat().st_size, 'anchor %.1f%% %.1f%%' % (ax, ay))

a = np.asarray(Image.open(SRC / 'pouch.webp').convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3] - 165) / 75, 0, 1) * 255
out = Image.new('RGBA', (1024, 512))
for i in range(2):
    p = a[:, i * 768:(i + 1) * 768].copy(); l, n = nd.label(p[..., 3] > 120); sz = nd.sum(np.ones_like(l), l, range(1, n + 1))
    p[..., 3] *= nd.binary_dilation(l == 1 + int(np.argmax(sz)), iterations=3); p[p[..., 3] < 2] = 0
    im = Image.fromarray(p.round().astype(np.uint8), 'RGBA'); im = im.crop(im.getbbox()); k = 496 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out.paste(im, (i * 512 + (512 - im.width) // 2, (512 - im.height) // 2))
out.save(OUT / 'gwar-pouch.webp', quality=93, method=6)

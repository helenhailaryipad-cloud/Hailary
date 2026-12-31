#!/usr/bin/env python3
"""World Map places (gear-ui.js, `PLACES`): art-source/places/place-<id>.png (image model, edits of sunny-garden.webp) ->
place-grove / fortress / bay / spire (1024 x 1536 q93) and place-map (the island painted on navy; the navy is cut away to
alpha by a flood fill from the corners, 1024 px q95)."""
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/places', ROOT / 'src/assets/generated'
for n in ('grove', 'fortress', 'bay', 'spire'):
    Image.open(SRC / f'place-{n}.png').convert('RGB').save(OUT / f'place-{n}.webp', quality=93, method=6)
im = Image.open(SRC / 'place-map.png').convert('RGB')
a = np.asarray(im).astype(int)
bg = np.median(np.concatenate([a[:6, :6].reshape(-1, 3), a[:6, -6:].reshape(-1, 3), a[-6:, :6].reshape(-1, 3), a[-6:, -6:].reshape(-1, 3)]), axis=0)
d = np.abs(a - bg).sum(axis=2)
near = d < 70
# flood fill from the border through "near background" pixels
from collections import deque
h, w = near.shape
seen = np.zeros_like(near)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        yy, xx = y + dy, x + dx
        if 0 <= yy < h and 0 <= xx < w and near[yy, xx] and not seen[yy, xx]:
            seen[yy, xx] = True; q.append((yy, xx))
alpha = Image.fromarray(np.where(seen, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
out = im.convert('RGBA'); out.putalpha(alpha)
bbox = alpha.point(lambda v: 255 if v > 20 else 0).getbbox()
out = out.crop(bbox)
out.save(OUT / 'place-map.webp', quality=95, method=6)
print('map', out.size, 'bg', bg)
for n in ('grove', 'fortress', 'bay', 'spire', 'map'): print(n, (OUT / f'place-{n}.webp').stat().st_size)
# Home dais (2026-12-12): the hero and her pets stand on it in every place but the Sky Garden (painted circle there).
d = Image.open(SRC / 'dais.webp').convert('RGBA'); d = d.crop(d.split()[3].getbbox())
d.save(OUT / 'home-dais.webp', quality=95, method=6); print('dais', d.size, (OUT / 'home-dais.webp').stat().st_size)

# The map with ten places (2026-12-31, image model) replaces the old island above.
m = Image.open(SRC / 'place-map10.webp').convert('RGBA').resize((1800, 2160), Image.LANCZOS); m.putalpha(m.getchannel('A').point(lambda v: 0 if v < 10 else v)); m.save(OUT / 'place-map.webp', quality=90, method=4)

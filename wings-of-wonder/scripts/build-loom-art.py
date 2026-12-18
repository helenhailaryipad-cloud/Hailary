#!/usr/bin/env python3
"""Starlit Loom art (2026-12-18, image model, sources in art-source/loom/):
- bg.webp (sunlit sky atelier, 1024 x 1536)            -> assets/generated/sl-bg.webp (q93)
- frame.webp (the loom, transparent, front view)        -> assets/generated/sl-loom.webp (trimmed, full size, q95)
  and prints LOOM_CELLS: the nine round hollows as [x %, y %, diameter %] of the trimmed picture (paste into src/loom.js)
- threads-<colour>.webp (five spools in a row, grade I .. V) -> assets/generated/sl-th-<c><g>.webp (320 px squares, q95)
  colours: g gold, s sky, r rose, l leaf, m moon
- spool.webp (Stardust Spool)                           -> assets/generated/forge-slSpool.webp (384, q95)
- spire.webp (Weaver's Spire banner, 1536 x 1024)        -> assets/generated/sl-spire.webp (q93)
    python3 scripts/build-loom-art.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT/'scripts/art-source/loom', ROOT/'src/assets/generated'

def haze(im, lo=24, hi=90):
    """soft glow haze left in the alpha by the model: fade it out, keep the object's own soft edge"""
    a = np.array(im.convert('RGBA')).astype(np.float32)
    al = a[..., 3]; a[..., 3] = np.where(al < lo, 0, np.where(al < hi, (al - lo) / (hi - lo) * hi, al))
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def trim(im, pad=6):
    a = np.array(im)[..., 3]; ys, xs = np.nonzero(a > 8)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), min(im.height, ys.max() + pad + 1)))

Image.open(SRC/'bg.webp').convert('RGB').save(OUT/'sl-bg.webp', quality=93, method=6); print('sl-bg')
Image.open(SRC/'spire.webp').convert('RGB').save(OUT/'sl-spire.webp', quality=93, method=6); print('sl-spire')

# the loom and its nine hollows (bright, low-saturation round discs inside the frame)
loom = trim(haze(Image.open(SRC/'frame.webp')))
loom.save(OUT/'sl-loom.webp', quality=95, method=6)
a = np.array(loom).astype(np.int32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
bright = (al > 200) & (mn > 225) & (mx - mn < 30)
bright = ndimage.binary_opening(bright, iterations=3)
lab, n = ndimage.label(bright)
sizes = ndimage.sum(bright, lab, range(1, n + 1))
big = sorted(np.argsort(sizes)[::-1][:9] + 1)
cells = []
for k in big:
    ys, xs = np.nonzero(lab == k)
    d = max(xs.max() - xs.min(), ys.max() - ys.min())
    cells.append(((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, d))
cells.sort(key=lambda c: (round(c[1] / (loom.height / 6)), c[0]))
W, H = loom.size
print('sl-loom', loom.size)
print('LOOM_CELLS = [' + ', '.join(f'[{c[0] / W * 100:.1f}, {c[1] / H * 100:.1f}, {c[2] / W * 100:.1f}]' for c in cells) + ']')

# thread spools: split each row into five objects by the empty columns between them
CELL = 320
for key, name in zip('gsrlm', ['gold', 'sky', 'rose', 'leaf', 'moon']):
    im = haze(Image.open(SRC/f'threads-{name}.webp'))
    al = np.array(im)[..., 3]
    col = (al > 60).sum(0); gaps, i = [], 0
    while i < len(col):
        if col[i] == 0:
            j = i
            while j < len(col) and col[j] == 0: j += 1
            if i > 0 and j < len(col): gaps.append((j - i, (i + j) // 2))
            i = j
        else: i += 1
    cuts = [0] + sorted(c for _, c in sorted(gaps, reverse=True)[:4]) + [im.width]
    assert len(cuts) == 6, name
    objs = []
    for x0, x1 in zip(cuts, cuts[1:]):
        ys, xs = np.nonzero(al[:, x0:x1] > 40)
        objs.append((x0 + xs.min(), ys.min(), x0 + xs.max(), ys.max(), 0))
    for gi, (x0, y0, x1, y1, _) in enumerate(objs):
        part = im.crop((max(0, x0 - 4), max(0, y0 - 4), x1 + 5, y1 + 5))
        sc = (CELL * .94) / max(part.width, part.height) * [.80, .86, .92, .97, 1][gi]
        part = part.resize((max(1, round(part.width * sc)), max(1, round(part.height * sc))), Image.LANCZOS)
        cell = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
        cell.alpha_composite(part, ((CELL - part.width) // 2, (CELL - part.height) // 2))
        cell.save(OUT/f'sl-th-{key}{gi + 1}.webp', quality=95, method=6)
    print('threads', name)

sp = trim(haze(Image.open(SRC/'spool.webp')), 10); s = 384 / max(sp.size)
sp = sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)
c = Image.new('RGBA', (384, 384), (0, 0, 0, 0)); c.alpha_composite(sp, ((384 - sp.width) // 2, (384 - sp.height) // 2))
c.save(OUT/'forge-slSpool.webp', quality=95, method=6); print('forge-slSpool')

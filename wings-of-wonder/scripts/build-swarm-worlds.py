#!/usr/bin/env python3
"""Skyling Rush worlds (2026-12-29, image model at 1920 x 2880, sources art-source/swarm/worlds/). Run after build-swarm-art.py (it rewrites
swarm-path.webp, the garden road, at more than twice the old size):
- path-<w>.webp -> swarm-path (garden) / swarm-<w>-path: cropped to the strip, made endless top to bottom (`endless`: the overlap where the two
  ends agree best, then a cut along the best seam), road brightened where the blue skylings would drown (LIFT),
- sky-<w>.webp -> swarm-<w>-sky (endless too), castle-<w> / won-<w> -> swarm-<w>-castle / -won (one crop box),
- props.webp (jelly, crab x2, mushroom, snowball, vent, flame, dragon) -> swarm-props (4 x 2 of 512), tree.webp -> swarm-tree, wave.webp -> swarm-wave,
- swarm-cards.webp: six lobby cards 3 x 2 of 420 x 420 (the castle over its road and sky).
    python3 scripts/build-swarm-worlds.py [paths|skies|castles|props|cards]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent; SRC, OUT = ROOT/'scripts/art-source/swarm/worlds', ROOT/'src/assets/generated'
W = ['sweet', 'sea', 'night', 'frost', 'ember']; LIFT = {'night': (1.32, 14), 'ember': (1.22, 12), 'frost': (1.03, 6)}
what = sys.argv[1:] or ['paths', 'skies', 'castles', 'props', 'cards']
def op(n): return Image.open(SRC/f'{n}.webp')
def clean(im, lo, hi):
    a = np.array(im.convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3] - lo) / (hi - lo), 0, 1) * 255; a[a[..., 3] == 0] = 0; return Image.fromarray(a.astype(np.uint8))
def save(im, n, q=93): im.save(OUT/f'{n}.webp', quality=q, method=5); print(n, im.size, (OUT/f'{n}.webp').stat().st_size // 1024, 'KB', flush=True)
def endless(im, lo, hi, feather=6, whole=False):   # whole = the full overlap must agree (rows of biscuits), not only its best part
    a = np.array(im).astype(np.float32); h, w = a.shape[:2]; s = a[::4, ::4]; H = s.shape[0]; best = None
    for b in range(lo // 4, hi // 4):   # how far the two ends overlap: where the pictures agree best
        d = np.abs(s[H - b:] - s[:b]).mean(-1); m = d.mean() if whole else np.sort(d.mean(1))[:max(8, b // 3)].mean()
        if best is None or m < best[0]: best = (m, b)
    band = best[1] * 4; A, B = a[h - band:], a[:band]; cost = np.abs(A - B).sum(-1); cost[:10] += 1e5; cost[-10:] += 1e5
    acc = cost.copy(); back = np.zeros((band, w), np.int64)
    for x in range(1, w):
        p = acc[:, x-1]; st = np.stack([np.r_[np.inf, p[:-1]], p, np.r_[p[1:], np.inf]]); k = st.argmin(0); back[:, x] = np.arange(band) + k - 1; acc[:, x] += st[k, np.arange(band)]
    seam = np.zeros(w, np.int64); seam[-1] = acc[:, -1].argmin()
    for x in range(w-1, 0, -1): seam[x-1] = back[seam[x], x]
    t = np.clip((np.arange(band)[:, None] - seam[None]) / feather + .5, 0, 1)[..., None]
    print('  overlap', band, 'difference', round(float(best[0]), 1)); return Image.fromarray(np.clip(np.concatenate([A*(1-t) + B*t, a[band:h-band]]), 0, 255).round().astype(np.uint8), im.mode)
if 'paths' in what:
    for w in ['garden'] + W:
        p = clean(op('path-' + w), 40, 150); bb = p.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); p = p.crop((bb[0], 0, bb[2], p.height))
        if w in LIFT:   # the walkable middle a little lighter, faded towards the rims
            g, add = LIFT[w]; a = np.array(p).astype(np.float32); x = np.abs(np.linspace(-1, 1, p.width)); m = np.clip((.82 - x) / .12, 0, 1)[None, :, None]; a[..., :3] = np.clip(a[..., :3] * (1 + (g-1)*m) + add*m, 0, 255); p = Image.fromarray(a.astype(np.uint8))
        p = endless(p, 200, 900, whole=w == 'sweet'); save(p, 'swarm-path' if w == 'garden' else f'swarm-{w}-path')
if 'skies' in what:
    for w in W: save(endless(op('sky-' + w).convert('RGB'), 240, 800, 24), f'swarm-{w}-sky', 90)
if 'castles' in what:
    for w in W:
        a, b = clean(op('castle-' + w), 40, 150), clean(op('won-' + w), 40, 150); f = lambda i: i.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); x, y = f(a), f(b)
        box = (min(x[0], y[0]), min(x[1], y[1]), max(x[2], y[2]), max(x[3], y[3])); print(w, x, y); save(a.crop(box), f'swarm-{w}-castle'); save(b.crop(box), f'swarm-{w}-won')
if 'props' in what:
    p = op('props').convert('RGBA'); cw, ch = p.width // 4, p.height // 2; sh = Image.new('RGBA', (2048, 1024))
    for i in range(8):
        c = p.crop((i % 4 * cw, i // 4 * ch, (i % 4 + 1) * cw, (i // 4 + 1) * ch)); al = np.array(c)[..., 3]; lab, n = ndimage.label(al > 225); big = 1 + np.argmax(ndimage.sum(al > 225, lab, range(1, n + 1))); keep = ndimage.binary_dilation(lab == big, iterations=3)   # the figure alone, without the haze of the sheet
        a = np.array(clean(c, 170, 245)); a[~keep] = 0; c = Image.fromarray(a); c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 120 else 0).getbbox()); s = 496 / max(c.size); c = c.resize((round(c.width*s), round(c.height*s)), Image.LANCZOS)
        sh.alpha_composite(c, (i % 4 * 512 + (512 - c.width) // 2, i // 4 * 512 + (512 - c.height) // 2))
    save(sh, 'swarm-props', 95)
    for n in ('tree', 'wave'):
        c = clean(op(n), 40, 160); c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()); c.thumbnail((1500, 1800)); save(c, 'swarm-' + n)
if 'cards' in what:
    C = 420; sh = Image.new('RGB', (3*C, 2*C))
    for i, w in enumerate(['garden'] + W):
        q = lambda k: Image.open(OUT/(f'swarm-{k}.webp' if w == 'garden' else f'swarm-{w}-{k}.webp')).convert('RGBA'); cell = Image.new('RGBA', (C, C)); s = q('sky'); s = s.resize((C, s.height*C//s.width), Image.LANCZOS); cell.paste(s.crop((0, 0, C, C)))
        r = q('path'); r = r.resize((190, r.height*190//r.width), Image.LANCZOS); cell.alpha_composite(r.crop((0, 0, 190, 170)), (115, 250)); k = q('castle'); k = k.resize((380, k.height*380//k.width), Image.LANCZOS); cell.alpha_composite(k, (20, max(0, 14)))
        sh.paste(cell.convert('RGB'), (i % 3 * C, i // 3 * C))
    save(sh, 'swarm-cards', 92)

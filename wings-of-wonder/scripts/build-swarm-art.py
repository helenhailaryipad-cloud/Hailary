#!/usr/bin/env python3
"""Skyling Rush art (2026-12-18, image model, sources in art-source/swarm/):
- swarm-skyling.png (4 x 2 grid: row 0 a 4-frame run seen from behind, row 1 front idle / wings up / cheer / jump)
  -> swarm-run.webp (4 x 2 cells of 320, every figure at ONE scale, feet on the cell bottom),
- swarm-rivals.png (row 0 gloomling march x4, row 1 lost skyling idle / wave / sit / wave) -> swarm-foes.webp (same layout),
- swarm-hazards.png (beam, saw, spikes down, spikes up, axe, log, barrel, hammer) -> swarm-hazards.webp (4 x 2 of 384, centred),
- swarm-hats.png (flower crown, knight helmet, wizard hat, pirate hat, bunny ears, frost crown, gold crown, scarf) -> swarm-hats.webp
  (4 x 2 of 256, centred),
- swarm-icons.png (crowd, shield, attack, shot power, range, fire rate, coin bonus, coin) -> swarm-icons.webp (4 x 2 of 256),
- swarm-castle.png / swarm-castle-won.png -> swarm-castle.webp / swarm-castle-won.webp (one crop box, so they line up),
- swarm-path.png (the causeway strip) -> swarm-path.webp (cropped to the strip; prints where grass and stone are),
- swarm-sky.png -> swarm-sky.webp (1024 x 1536 q93), swarm-cover.png -> swarm-cover.webp (1536 x 1024 q93).
- the path and the sky repeat up the screen: both are made seamless top to bottom (`seamless`: the last rows fade into the first),
  so the game no longer mirrors every second copy (mirrored stones were lit from below and read as upside down).
    python3 scripts/build-swarm-art.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT/'scripts/art-source/swarm', ROOT/'src/assets/generated'

def clean(im, lo=48, hi=170):
    """the model leaves a soft glow haze around every figure: cut it, keep the soft edge"""
    a = np.array(im.convert('RGBA')).astype(np.float32); al = np.clip((a[..., 3] - lo) / (hi - lo), 0, 1); a[..., 3] = al * 255
    a[a[..., 3] == 0] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def cells(im, cols=4, rows=2, min_px=400):
    """split a grid sheet: every piece (connected part of the alpha) goes to the cell its centre lies in; tiny specks are dropped"""
    a = np.array(im); m = a[..., 3] > 30; lab, n = ndimage.label(m)
    cw, ch = im.width / cols, im.height / rows; groups = [[] for _ in range(cols*rows)]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        size = (lab[sl] == i).sum()
        if size < min_px: continue
        cy, cx = ndimage.center_of_mass(lab == i)
        groups[min(rows-1, int(cy // ch))*cols + min(cols-1, int(cx // cw))].append(i)
    out = []
    for g in groups:
        keep = np.isin(lab, g); b = a.copy(); b[~keep] = 0
        ys, xs = np.where(keep); out.append(Image.fromarray(b).crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1)))
    return out

def atlas(pieces, cell, pad, bottom, common):
    rows = (len(pieces) + 3) // 4; out = Image.new('RGBA', (4*cell, rows*cell))
    fit = lambda c: min((cell - 2*pad) / c.width, (cell - 2*pad) / c.height)
    for r in range(rows):
        row = pieces[r*4:(r+1)*4]; f0 = min(fit(c) for c in row)
        for j, c in enumerate(row):
            f = f0 if common else fit(c); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
            x = j*cell + (cell - c.width)//2; y = r*cell + ((cell - pad - c.height) if bottom else (cell - c.height)//2)
            out.alpha_composite(c, (x, y))
    return out

def seamless(im, band, feather=5):
    """a picture that tiles top to bottom (image quilting): its last `band` rows and its first rows overlap, and a cut runs across
    where the two agree best (along the mortar between stones, through the clouds), softened over a few rows; `band` rows shorter"""
    a = np.array(im).astype(np.float32); h, w = a.shape[:2]; A, B = a[h - band:], a[:band]
    cost = np.abs(A[..., :3] - B[..., :3]).sum(-1); cost[:12] += 1e5; cost[-12:] += 1e5   # never cut at the very ends
    acc = cost.copy(); back = np.zeros((band, w), np.int64)
    for x in range(1, w):
        prev = acc[:, x - 1]; up = np.r_[np.inf, prev[:-1]]; dn = np.r_[prev[1:], np.inf]; st = np.stack([up, prev, dn])
        k = st.argmin(0); back[:, x] = np.arange(band) + k - 1; acc[:, x] += st[k, np.arange(band)]
    seam = np.zeros(w, np.int64); seam[-1] = acc[:, -1].argmin()
    for x in range(w - 1, 0, -1): seam[x - 1] = back[seam[x], x]
    r = np.arange(band)[:, None]; t = np.clip((r - seam[None, :]) / feather + .5, 0, 1)[..., None]   # 0 = the bottom rows (A), 1 = the top rows (B)
    head = A * (1 - t) + B * t
    return Image.fromarray(np.clip(np.concatenate([head, a[band:h - band]]), 0, 255).round().astype(np.uint8), im.mode)

def save(im, name, q=94):
    im.save(OUT/f'{name}.webp', quality=q, method=6); print(name, im.size)

save(atlas(cells(clean(Image.open(SRC/'swarm-skyling.png'))), 320, 10, True, True), 'swarm-run')
save(atlas(cells(clean(Image.open(SRC/'swarm-rivals.png'))), 320, 10, True, True), 'swarm-foes')
save(atlas(cells(clean(Image.open(SRC/'swarm-hazards.png'))), 384, 8, False, False), 'swarm-hazards', 95)
save(atlas(cells(clean(Image.open(SRC/'swarm-hats.png'))), 256, 8, False, False), 'swarm-hats', 95)
save(atlas(cells(clean(Image.open(SRC/'swarm-icons.png'))), 256, 8, False, False), 'swarm-icons', 95)
c1, c2 = clean(Image.open(SRC/'swarm-castle.png')), clean(Image.open(SRC/'swarm-castle-won.png'))
b1, b2 = c1.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox(), c2.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()
box = (min(b1[0], b2[0]), min(b1[1], b2[1]), max(b1[2], b2[2]), max(b1[3], b2[3]))
save(c1.crop(box), 'swarm-castle'); save(c2.crop(box), 'swarm-castle-won')
p = clean(Image.open(SRC/'swarm-path.png'), 30, 120); pb = p.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()
p = seamless(p.crop((pb[0], 0, pb[2], p.height)), 220); save(p, 'swarm-path')
row = np.array(p)[p.height//2]; g = (row[:, 1].astype(int) - row[:, 0] > 25) & (row[:, 3] > 100)
gx = np.where(g)[0]; mid = p.width//2
print('path width', p.width, 'grass left ends', gx[gx < mid].max() if (gx < mid).any() else '-', 'grass right starts', gx[gx > mid].min() if (gx > mid).any() else '-')
seamless(Image.open(SRC/'swarm-sky.png').convert('RGB'), 300).save(OUT/'swarm-sky.webp', quality=93, method=6); print('swarm-sky')
Image.open(SRC/'swarm-cover.png').convert('RGB').save(OUT/'swarm-cover.webp', quality=93, method=6); print('swarm-cover')

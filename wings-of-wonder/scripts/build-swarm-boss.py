#!/usr/bin/env python3
"""Skyling Rush, 2026-12-30 (image model at 2880 x 1920, sources art-source/swarm/boss/). Run after build-swarm-art.py / build-swarm-worlds.py:
- b1..b3.webp (two bosses each, three poses: stands, swings, beaten) -> swarm-boss-<world>: 3 cells of 760 x 760, all poses at one scale, feet on y 740,
- coins.webp -> swarm-coins (4 x 2 of 256: a coin turning in four steps, below it the ruby coin); its front also replaces the coin of swarm-icons (cell 7),
- cracks.webp (first two cells) -> swarm-cracks (2 x 512), abyss.webp -> swarm-abyss (1024)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
R = Path(__file__).resolve().parent.parent; SRC, OUT = R/'scripts/art-source/swarm/boss', R/'src/assets/generated'
def clean(im, lo=40, hi=150):
    a = np.array(im.convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3]-lo)/(hi-lo), 0, 1)*255; a[a[..., 3] == 0] = 0; return Image.fromarray(a.astype(np.uint8))
def save(im, n, q=94): im.save(OUT/f'{n}.webp', quality=q, method=5); print(n, im.size, (OUT/f'{n}.webp').stat().st_size//1024, 'KB')
def pieces(im, cols, rows):   # the figure of every cell with everything that belongs to it, also where it reaches past its cell
    a = np.array(im); lab, n = ndimage.label(a[..., 3] > 60); cw, ch = im.width/cols, im.height/rows; cm = ndimage.center_of_mass(a[..., 3] > 60, lab, range(1, n+1)); ar = ndimage.sum(a[..., 3] > 60, lab, range(1, n+1)); out = []
    for i in range(cols*rows):
        ids = [j+1 for j in range(n) if ar[j] > 60 and int(cm[j][1]//cw) == i % cols and int(cm[j][0]//ch) == i//cols]; m = ndimage.binary_dilation(np.isin(lab, ids), iterations=2); b = a.copy(); b[~m] = 0; p = Image.fromarray(b); out.append(p.crop(p.getbbox()))
    return out
for f, (u, d) in {'b1': ('garden', 'sweet'), 'b2': ('sea', 'night'), 'b3': ('frost', 'ember')}.items():
    P = pieces(clean(Image.open(SRC/f'{f}.webp')), 3, 2)
    for k, w in enumerate((u, d)):
        q = P[k*3:k*3+3]; s = min(740/max(p.width for p in q), 730/max(p.height for p in q)); sh = Image.new('RGBA', (2280, 760))
        for i, p in enumerate(q): p = p.resize((round(p.width*s), round(p.height*s)), Image.LANCZOS); sh.alpha_composite(p, (i*760+(760-p.width)//2, 740-p.height))
        save(sh, 'swarm-boss-'+w)
P = pieces(clean(Image.open(SRC/'coins.webp')), 4, 2); sh = Image.new('RGBA', (1024, 512))
for i, p in enumerate(P): s = 244/p.height; p = p.resize((round(p.width*s), 244), Image.LANCZOS); sh.alpha_composite(p, (i % 4*256+(256-p.width)//2, i//4*256+6))
save(sh, 'swarm-coins', 96)
ic = Image.open(OUT/'swarm-icons.webp').convert('RGBA'); c = ic.width//4; ic.paste(Image.new('RGBA', (c, c)), (3*c, c)); k = sh.crop((0, 0, 256, 256)).resize((c-20, c-20), Image.LANCZOS); ic.alpha_composite(k, (3*c+10, c+10)); save(ic, 'swarm-icons', 95)
P = pieces(clean(Image.open(SRC/'cracks.webp').crop((0, 0, 1440, 960)), 20, 120), 2, 1); sh = Image.new('RGBA', (1024, 512))
for i, p in enumerate(P): p.thumbnail((508, 508)); sh.alpha_composite(p, (i*512+(512-p.width)//2, (512-p.height)//2))
save(sh, 'swarm-cracks', 95); save(Image.open(SRC/'abyss.webp').convert('RGB').resize((1024, 1024), Image.LANCZOS), 'swarm-abyss', 90)

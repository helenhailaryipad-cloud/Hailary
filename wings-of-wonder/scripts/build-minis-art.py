#!/usr/bin/env python3
"""Art of the three easy mini games (2026-12-17, image model; sources in scripts/art-source/{blocks,petal,glide}):
  blocks-tiles / petal-tiles / glide-sprites  4 x 2 atlases of 256 px cells (each piece trimmed and centred)
  blocks-bg / petal-bg   1024 x 1536 backgrounds,  glide-bg  1536 x 1024 sky that repeats sideways (drawn mirrored)
  blocks-cover / petal-cover / glide-cover  1536 x 1024 Mini Games covers
Hosting AVIF copies go to scripts/hosting-art.

    python3 scripts/build-minis-art.py
"""
from pathlib import Path
from PIL import Image
import numpy as np

SRC = Path('scripts/art-source'); OUT = Path('src/assets/generated'); HOST = Path('scripts/hosting-art')

def trimmed(img):
    a = np.array(img.convert('RGBA')); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3]); a[a[..., 3] == 0] = 0
    im = Image.fromarray(a); return im.crop(im.getbbox())

def save(im, name, q=95):
    im.save(OUT/f'{name}.webp', quality=q, method=6); im.save(HOST/f'{name}.avif', quality=45)
    print(name, im.size, (OUT/f'{name}.webp').stat().st_size)

def atlas(src, T=256, pad=10, square=False):
    sh = Image.open(src).convert('RGBA'); cw, ch = sh.width//4, sh.height//2; at = Image.new('RGBA', (4*T, 2*T))
    for n in range(8):
        g = trimmed(sh.crop(((n % 4)*cw, (n//4)*ch, (n % 4+1)*cw, (n//4+1)*ch)))
        if square: g = g.resize((T-pad, T-pad), Image.Resampling.LANCZOS)
        else: g.thumbnail((T-pad, T-pad), Image.Resampling.LANCZOS)
        at.alpha_composite(g, ((n % 4)*T+(T-g.width)//2, (n//4)*T+(T-g.height)//2))
    return at

save(atlas(SRC/'blocks/tiles.webp', square=True, pad=4), 'blocks-tiles')
save(atlas(SRC/'petal/tiles.webp'), 'petal-tiles')
save(atlas(SRC/'glide/sprites.webp'), 'glide-sprites')
for g in ('blocks', 'petal'):
    save(Image.open(SRC/f'{g}/bg.webp').convert('RGB').resize((1024, 1536), Image.Resampling.LANCZOS), f'{g}-bg', 93)
save(Image.open(SRC/'glide/bg.webp').convert('RGB').resize((1536, 1024), Image.Resampling.LANCZOS), 'glide-bg', 93)
for g in ('blocks', 'petal', 'glide'):
    save(Image.open(SRC/f'{g}/cover.webp').convert('RGB').resize((1536, 1024), Image.Resampling.LANCZOS), f'{g}-cover', 93)

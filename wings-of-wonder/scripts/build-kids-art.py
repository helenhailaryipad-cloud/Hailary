#!/usr/bin/env python3
"""Art of the two children's mini games (2026-12-17, image model; sources in scripts/art-source/kids):
  bake-items 4 x 2 of 384 (ingredients), bake-bowls 4 x 2 of 512 (bowl stages, raw tins), bake-cakes 4 x 2 of 512 (cakes,
  oven, spoon, steam), bake-tops 4 x 2 of 256 (toppings); race-cars 4 x 2 of 384, every car at ONE scale with its wheels on
  the cell's bottom edge (the game puts that edge on the track); bake-bg 1024 x 1536, bake-cover / race-cover 1536 x 1024.
  Hosting AVIF copies go to scripts/hosting-art.

    python3 scripts/build-kids-art.py
"""
from pathlib import Path
from PIL import Image
import numpy as np

SRC = Path('scripts/art-source/kids'); OUT = Path('src/assets/generated'); HOST = Path('scripts/hosting-art')

def trimmed(img):
    a = np.array(img.convert('RGBA')); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3]); a[a[..., 3] == 0] = 0
    im = Image.fromarray(a); return im.crop(im.getbbox())

def save(im, name, q=95):
    im.save(OUT/f'{name}.webp', quality=q, method=6); im.save(HOST/f'{name}.avif', quality=45)
    print(name, im.size, (OUT/f'{name}.webp').stat().st_size)

def cells(src):
    sh = Image.open(src).convert('RGBA'); cw, ch = sh.width//4, sh.height//2
    return [trimmed(sh.crop(((n % 4)*cw, (n//4)*ch, (n % 4+1)*cw, (n//4+1)*ch))) for n in range(8)]

def solo(g):
    """Only the biggest piece (the spoon painting had a stray red sliver beside it, user 2026-12-18)."""
    from scipy import ndimage
    a = np.array(g); lab, k = ndimage.label(a[..., 3] > 0)
    if k > 1: big = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, k+1)))); a[lab != big] = 0
    im = Image.fromarray(a); return im.crop(im.getbbox())

def atlas(src, T, pad=12, only=()):
    at = Image.new('RGBA', (4*T, 2*T))
    for n, g in enumerate(cells(src)):
        if n in only: g = solo(g)
        g.thumbnail((T-pad, T-pad), Image.Resampling.LANCZOS)
        at.alpha_composite(g, ((n % 4)*T+(T-g.width)//2, (n//4)*T+(T-g.height)//2))
    return at

def cars(src, T=384, pad=10):
    cs = cells(src); k = (T-pad) / max(max(g.width for g in cs), max(g.height for g in cs)); at = Image.new('RGBA', (4*T, 2*T))
    for n, g in enumerate(cs):
        g = g.resize((round(g.width*k), round(g.height*k)), Image.Resampling.LANCZOS)
        at.alpha_composite(g, ((n % 4)*T+(T-g.width)//2, (n//4)*T+T-g.height))
    return at

save(atlas(SRC/'bake-items.webp', 384), 'bake-items')
save(atlas(SRC/'bake-bowls.webp', 512), 'bake-bowls')
save(atlas(SRC/'bake-cakes.webp', 512, only=(6,)), 'bake-cakes')
save(atlas(SRC/'bake-tops.webp', 256), 'bake-tops')
save(cars(SRC/'race-cars.webp'), 'race-cars')
save(Image.open(SRC/'bake-bg.webp').convert('RGB').resize((1024, 1536), Image.Resampling.LANCZOS), 'bake-bg', 93)
for g in ('bake-cover', 'race-cover'):
    save(Image.open(SRC/f'{g}.webp').convert('RGB').resize((1536, 1024), Image.Resampling.LANCZOS), g, 93)

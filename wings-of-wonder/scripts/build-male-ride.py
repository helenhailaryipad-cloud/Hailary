#!/usr/bin/env python3
"""Saber riding (2026-11-29): the male hero on every mount without new art per mount x look.
Sources in art-source/fitting-control/male/ride/ (image model, 1024 x 1024, same frame as art-source/mounted/):
  empty-<mount>.webp   the mount painting with the rider erased (empty saddle); silver-tabby = mounted/base.webp
  <look>.webp          the Saber in one look riding the EMPTY Silver Tabby (an edit of empty-silver-tabby)
Outputs (src/assets/generated, 1024 x 936 = rows TOP..BOTTOM like build-mounted.py):
  male-mount-<mount>   the empty creature
  male-ride-<look>     the rider alone: every pixel of <look> that differs from the empty tabby
The game draws male-mount-<mount> + male-ride-<look> (composeSaberRide in heroes.js).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/fitting-control/male/ride', ROOT / 'src/assets/generated'
TOP, BOTTOM = 44, 980
def arr(p): return np.array(Image.open(p).convert('RGBA').resize((1024, 1024), Image.LANCZOS)).astype(np.float32)
def dil(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 127
def ero(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * r + 1))) > 127
def big(m, area):
    from PIL import ImageDraw
    work = Image.fromarray((m * 255).astype(np.uint8)); out = np.zeros_like(m); seen = np.zeros_like(m)
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        ImageDraw.floodfill(work, (int(x), int(y)), 128); c = np.array(work) == 128; seen |= c
        if c.sum() >= area: out |= c
        work.paste(0, mask=Image.fromarray((c * 255).astype(np.uint8)))
    return out
def save(name, a):
    a = a.copy(); a[a[..., 3] == 0, :3] = 0
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).crop((0, TOP, 1024, BOTTOM)).save(OUT / f'{name}.webp', quality=93, method=6)
comp = lambda a: a[..., :3] * (a[..., 3:4] / 255) + 128 * (1 - a[..., 3:4] / 255)
# `--hero mage`: the Caster's riders (art-source/fitting-control/mage/ride/<look>.webp -> mage-ride-<look>), measured against
# the same empty tabby; the empty mounts are shared (male-mount-<mount>).
HERO = sys.argv[sys.argv.index('--hero') + 1] if '--hero' in sys.argv else None   # mage | rogue
MAGE = bool(HERO)
args = [a for a in sys.argv[1:] if a not in ('--hero', HERO)]
only = set(args); want = lambda n: not only or n in only
E = arr(SRC / 'empty-silver-tabby.webp')
RIDERS, PREFIX = (ROOT / 'scripts/art-source/fitting-control' / HERO / 'ride', HERO) if HERO else (SRC, 'male')
for p in ([] if MAGE else sorted(SRC.glob('empty-*.webp'))):
    k = p.stem[6:]
    if want(k): save('male-mount-' + k, arr(p)); print('mount', k)
for p in sorted(RIDERS.glob('*.webp')):
    if p.stem.startswith('empty-') or not want(p.stem): continue
    P = arr(p); d = np.maximum(np.abs(comp(P) - comp(E)).max(-1), np.where(E[..., 3] < 40, P[..., 3] - E[..., 3], 0))   # alpha too: a silver blade over the empty background is close to grey
    yy, xx = np.mgrid[0:1024, 0:1024]; HEAD = (xx >= 690) & (yy <= 520) & (E[..., 3] > 40)   # only where the cat is: a long blade over empty sky stays   # the tabby's head: the model redraws it a little; the rider never reaches it
    d = np.where(HEAD, 0, d)
    core = big(dil(ero(d > 34, 2), 2), 3000)
    m = core.copy()
    for _ in range(14): m |= dil(m, 1) & (d > 10)
    m = dil(ero(m, 1), 1) | core
    soft = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255
    out = P.copy(); out[..., 3] = P[..., 3] * soft; out[..., 3] = np.where(out[..., 3] < 16, 0, out[..., 3])
    save(PREFIX + '-ride-' + p.stem, out); print('rider', p.stem, int(m.sum()))

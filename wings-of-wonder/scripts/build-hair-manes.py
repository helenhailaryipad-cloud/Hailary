#!/usr/bin/env python3
"""Long hair whole behind her back (2026-12-30, user circled the gap between arm and waist: no hair in it): the paintings showed only what her body left free, so the back layer had a hole in the shape of her arm.
art-source/fitting-control/hair/mane-<n>.webp (1024 x 1536, image model: the hair alone, complete, at the same place) becomes fit-control-hair-<n>-back; the front layer fades into it above the split, so no line shows.
Run it AFTER build-fitting-v2.py, then scripts/render-hair-icons.mjs for the cards."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parent; G = R.parent / 'src/assets/generated'; H = R / 'art-source/fitting-control/hair'
SPLIT, FADE = 246, 56   # frame rows: beside her head the front hair hands over to the mane before the raised arm of the shooting pose begins
def rgba(f): return np.array(Image.open(f).convert('RGBA')).astype(np.float32)
def save(a, f):
    a[a[..., 3] < 8] = 0; Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f, quality=95, method=6); print(f.name, f.stat().st_size)
body = Image.new('L', (1000, 1600)); body.paste(Image.open(G / 'fit-control-body.webp').convert('RGBA').getchannel('A').resize((1000, 1500)), (0, 80))
near = np.array(body.filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255   # hair lying ON her stays in front
# Specks around the brows, skin showing through the parting: these heads come whole from their painting.
WHOLE = (13, 15, 19, 25)
def head(F, n):
    P = Image.new('RGBA', (1000, 1600)); P.paste(Image.open(H / f'hair-{n}.webp').convert('RGBA').resize((1000, 1500), Image.LANCZOS), (0, 80)); P = np.array(P).astype(np.float32)
    yy, xx = np.mgrid[0:1600, 0:1000]; w = (np.clip((305 - yy) / 14, 0, 1) * ((xx > 371) & (xx < 625)) * (near > .5) * (P[..., 3] > 250))[..., None]; return P * w + F * (1 - w)
def scalp(F):
    """A strip of the bald head above the hair takes the colour of the hair below it."""
    cols = []
    for x in range(371, 626):
        hair = np.nonzero(F[:250, x, 3] > 200)[0]; top = np.nonzero(near[:250, x] > .5)[0]
        if not len(hair) or not len(top) or hair[0] - top[0] < 2 or hair[0] > 200: continue
        y1 = hair[0] + 5; cols.append((x, top[0], y1, np.median(F[y1:y1 + 24, x, :3], 0)))
    c = 0
    for k, (x, y0, y1, _) in enumerate(cols):
        tone = np.median([q[3] for q in cols[max(0, k - 25):k + 26]], 0) * .86
        F[y0:y1, x, :3] = tone; F[y0:y1, x, 3] = 255; F[y0:y0 + 2, x, :3] = tone * .6; c += y1 - y0
    return c
MANES = (12, 13, 19, 20, 22)
for n in range(1, 27):
    if n in MANES or n == 11: continue
    f = G / f'fit-control-hair-{n}.webp'; F = rgba(f)
    if n in WHOLE: F = head(F, n)
    c = scalp(F); print(n, 'scalp', c)
    if c > 30 or n in WHOLE: save(F, f)
for n in MANES:
    m = Image.open(H / f'mane-{n}.webp').convert('RGBA').resize((1000, 1500), Image.LANCZOS); M = Image.new('RGBA', (1000, 1600)); M.paste(m, (0, 80)); M = np.array(M).astype(np.float32)
    M[..., 3] = np.where(M[..., 3] < 30, 0, M[..., 3]); save(M, G / f'fit-control-hair-{n}-back.webp')
    F = rgba(G / f'fit-control-hair-{n}.webp'); t = np.clip((SPLIT + 6 - np.arange(1600)) / FADE, 0, 1)[:, None]
    if n in WHOLE: F = head(F, n)
    under = M[..., 3] / 255 * (1 - near); F[..., 3] *= 1 - under * (1 - t); print(n, 'scalp', scalp(F)); save(F, G / f'fit-control-hair-{n}.webp')

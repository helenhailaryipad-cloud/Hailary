#!/usr/bin/env python3
"""The ten home places in clean, full colours (2026-12-31, chosen by the user from pictures; replaces the pale watercolours of build-home-aqua.py): neither bleached nor loud,
no orange glow, so icons and figures stand out. Source per place: art-source/places/day/ (repainted), else clear/ (finely drawn), else aqua/ (the five newer places).
Shadows are lifted a little, the finest detail is softened, orange tones are calmed. Usage: build-home-places.py [names]. Run LAST, after any builder that writes one of these names."""
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT/'scripts/art-source/places'
NAMES = ['sunny-garden', 'place-grove', 'place-fortress', 'place-snow', 'place-bay', 'place-oasis', 'place-spire', 'place-crystal', 'place-roost', 'place-star']
def build(n):
    kind = next(k for k in ('day', 'clear', 'aqua') if (SRC/k/f'{n}.webp').exists()); garden = n == 'sunny-garden'
    a = np.asarray(Image.open(SRC/kind/f'{n}.webp').convert('RGB').resize((2160, 1216) if garden else (1440, 2160), Image.LANCZOS))
    if kind != 'aqua':
        for _ in range(2): a = cv2.bilateralFilter(a, 9, 38, 7)
    f = a.astype(np.float32)/255; L = (f*[.2126, .7152, .0722]).sum(-1, keepdims=True)
    if kind == 'aqua': lo, hi = np.percentile(L, 1), np.percentile(L, 99.5); y = .32 + .66*np.clip((L-lo)/(hi-lo), 0, 1); c = 1.02
    else: y = .24 + .74*L; c = .80
    r, g, b = f[..., 0], f[..., 1], f[..., 2]; warm = np.clip((r-b-.12)/.3, 0, 1)*np.clip((r-g)/.10, 0, 1)*np.clip((g-b)/np.maximum(r-b, .02)/.3, 0, 1)   # orange and rust only: greens, true reds and pinks stay
    o = np.clip(y + (f-L)*(c*(1-.38*warm))[..., None], 0, 1)
    out = ROOT/'src/assets'/('' if garden else 'generated')/f'{n}.webp'; Image.fromarray((o*255+.5).astype('uint8')).save(out, quality=93, method=6); return f'{n} {kind} {out.stat().st_size}'
if __name__ == '__main__':
    with ProcessPoolExecutor(5) as ex:
        for s in ex.map(build, sys.argv[1:] or NAMES): print(s)

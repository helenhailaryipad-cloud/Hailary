#!/usr/bin/env python3
"""The ten home places (2026-12-31, the user: half way between the pale watercolour and the full painting, "mix them"): the watercolours of art-source/places/aqua/ with real depth.
The big shapes get deeper tones and clear colours, the small detail stays soft (a guided filter parts the two), so nothing is pale and nothing is motley; the middle is a little lighter where the
figures stand, the sides a little deeper where the icons are; orange tones are calmed. Usage: build-home-places.py [names]. Run LAST, after any builder that writes one of these names, then build-softgarden.py."""
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT/'scripts/art-source/places/aqua'
NAMES = ['sunny-garden', 'place-grove', 'place-fortress', 'place-snow', 'place-bay', 'place-oasis', 'place-spire', 'place-crystal', 'place-roost', 'place-star']
LOW, HIGH, COLOUR, DETAIL, SIDES = .50, .955, 1.06, .62, .14
def build(n):
    garden = n == 'sunny-garden'; f = np.asarray(Image.open(SRC/f'{n}.webp').convert('RGB').resize((2160, 1216) if garden else (1440, 2160), Image.LANCZOS)).astype(np.float32)/255
    H, W = f.shape[:2]; L = (f*np.float32([.2126, .7152, .0722])).sum(-1); s = max(1, W//360); q = cv2.resize(L, (W//s, H//s), interpolation=cv2.INTER_AREA); m = lambda a: cv2.blur(a, (17, 17))
    mu = m(q); va = m(q*q)-mu*mu; k = va/(va+.0025); base = cv2.resize(m(k), (W, H))*L + cv2.resize(m(mu*(1-k)), (W, H))
    p, r = np.percentile(base, 1), np.percentile(base, 99.5); y = LOW + (HIGH-LOW)*np.clip((base-p)/(r-p), 0, 1)**1.05 + (L-base)*DETAIL
    X, Y = np.meshgrid(np.linspace(-1, 1, W, dtype=np.float32), np.linspace(-1, 1, H, dtype=np.float32)); y = y*(1-SIDES*np.clip(np.abs(X)*1.1-.25, 0, 1)**1.5-SIDES*.5*np.clip(Y-.3, 0, 1)**1.5); y = y + .10*np.exp(-(X/.55)**2-((Y+.35)/.5)**2)*(1-y)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]; warm = np.clip((R-B-.12)/.3, 0, 1)*np.clip((R-G)/.1, 0, 1)*np.clip((G-B)/np.maximum(R-B, .02)/.3, 0, 1)   # orange and rust only
    o = np.clip(y[..., None] + (f-L[..., None])*(COLOUR*(1-.38*warm))[..., None], 0, 1)
    out = ROOT/'src/assets'/('' if garden else 'generated')/f'{n}.webp'; Image.fromarray((o*255+.5).astype('uint8')).save(out, quality=93, method=6); return f'{n} {out.stat().st_size}'
if __name__ == '__main__':
    with ProcessPoolExecutor(5) as ex:
        for s in ex.map(build, sys.argv[1:] or NAMES): print(s)

#!/usr/bin/env python3
"""Big lands (2026-12-31): `garden-land` from art-source/garden, `yard-land` from art-source/yard (its lowest clouds cut off: CROP). land.webp (the whole painting, 2880 x 1920) was painted once more in four overlapping quarters at full detail
(land-q00 / q01 / q10 / q11 = crops of 1600 x 1067 at (0 | 1280, 0 | 853), each 2880 x 1920). Here they are laid over each other with soft seams: 4320 x 2880.
Places: GFL_* in src/farmland.js, YL_* in src/yard.js.    python3 scripts/build-land.py garden | yard"""
from pathlib import Path
import sys
import cv2, numpy as np
R = Path(__file__).resolve().parents[1]; NAME = sys.argv[1] if len(sys.argv) > 1 else 'garden'; SRC = R/'scripts/art-source'/NAME; CROP = {'yard': 2640}.get(NAME, 2880); K = 1.5; W, H = 4320, 2880
base = cv2.resize(cv2.imread(str(SRC/'land.webp')), (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
acc = np.zeros((H, W, 3), np.float32); ws = np.zeros((H, W, 1), np.float32)
for j, y in enumerate((0, 853)):
    for i, x in enumerate((0, 1280)):
        x0, y0, w, h = round(x*K), round(y*K), round(1600*K), min(round(1067*K), H - round(y*K))
        q = cv2.resize(cv2.imread(str(SRC/f'land-q{j}{i}.webp')), (w, round(1067*K)), interpolation=cv2.INTER_AREA)[:h]
        b = base[y0:y0+h, x0:x0+w]
        g = lambda a: cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
        fl = cv2.calcOpticalFlowFarneback(cv2.resize(g(b), None, fx=.25, fy=.25), cv2.resize(g(q), None, fx=.25, fy=.25), None, .5, 4, 41, 4, 7, 1.5, 0)   # tiny shifts of the repainting are taken back
        fl = cv2.resize(cv2.GaussianBlur(fl, (0, 0), 12), (w, h))*4; print(j, i, 'shift', np.abs(fl).mean().round(2), np.abs(fl).max().round(1))
        gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); q = cv2.remap(q, gx + fl[..., 0], gy + fl[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        q += cv2.GaussianBlur(b, (0, 0), 60) - cv2.GaussianBlur(q, (0, 0), 60)   # the broad colours stay those of the whole painting
        ox, oy = round(320*K), round(1067*K) - round(853*K); a = np.ones((h, w), np.float32); rx, ry = np.linspace(0, 1, ox), np.linspace(0, 1, oy); s = lambda t: t*t*(3 - 2*t)
        if i: a[:, :ox] *= s(rx)
        else: a[:, -ox:] *= s(rx[::-1])
        if j: a[:oy] *= s(ry)[:, None]
        else: a[-oy:] *= s(ry[::-1])[:, None]
        acc[y0:y0+h, x0:x0+w] += q*a[..., None]; ws[y0:y0+h, x0:x0+w] += a[..., None]
out = np.where(ws > .01, acc/np.maximum(ws, .01), base).clip(0, 255).astype(np.uint8)
cv2.imwrite(str(R/f'src/assets/generated/{NAME}-land.webp'), out[:CROP], [cv2.IMWRITE_WEBP_QUALITY, 86]); print(out.shape)

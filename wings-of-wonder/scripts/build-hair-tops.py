#!/usr/bin/env python3
"""Hairstyles 1, 2, 4, 5, 7, 8, 9 (2026-12-30, user: "the hair must be seen whole, not a cut head"): their paintings ran off the canvas top and the strip that continued them did not meet the hair below it (a seam across the crown).
art-source/fitting-control/hair/hair-<n>-fix.webp = the head painted whole (image model), already registered on the 1000 x 1600 frame at x 180, y 0; its upper rows replace those of fit-control-hair-<n>.
Run it AFTER build-fitting-v2.py whenever that rebuilds one of these hairs, then scripts/render-hair-icons.mjs for the cards."""
import numpy as np
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
JOIN = {1: 120, 2: 130, 4: 120, 5: 130, 7: 120, 8: 130, 9: 125}   # frame row where the new top passes into the old hair (28 rows of blending)
for n, y in JOIN.items():
    f = R.parent / f'src/assets/generated/fit-control-hair-{n}.webp'
    a = np.array(Image.open(f).convert('RGBA')).astype(np.float32); w = np.array(Image.open(R / f'art-source/fitting-control/hair/hair-{n}-fix.webp').convert('RGBA')).astype(np.float32)
    assert a.shape[:2] == (1600, 1000), (n, a.shape)
    for x in (a, w): x[..., :3] *= x[..., 3:] / 255
    t = np.clip((np.arange(640) - (y - 14)) / 28, 0, 1)[:, None, None]
    a[:640, 180:820] = w * (1 - t) + a[:640, 180:820] * t
    for part in (a[:y - 14, :180], a[:y - 14, 820:]): part[:] = 0
    al = a[..., 3:]; al[al < 6] = 0; rgb = np.where(al > 0, a[..., :3] / np.maximum(al, 1) * 255, 0)
    Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype(np.uint8)).save(f, quality=95, method=6); print(f.name, f.stat().st_size)

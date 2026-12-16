#!/usr/bin/env python3
"""Drawer icons painted on white. `build-guide-art.py [guide|cards]`.
Guide handbook icon (2026-12-14): art-source/guide/icon.png (image model, painted on plain white) -> drawer-guide.webp.
The white background is flood-filled from the border (near-white pixels), the edge feathered, saved 384 px WebP q95."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import sys
ROOT = Path(__file__).resolve().parent
NAME = sys.argv[1] if len(sys.argv) > 1 else 'guide'
src = Image.open(ROOT / f'art-source/{NAME}/icon.png').convert('RGB')
a = np.asarray(src).astype(int)
dark = (a.min(axis=2) > 236) & ((a.max(axis=2) - a.min(axis=2)) < 14)
lab, _ = ndimage.label(dark)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# drop small islands left in the background (stray glow bits), keep the main object
obj, n = ndimage.label(~bg)
sizes = ndimage.sum(np.ones_like(obj), obj, range(1, n + 1))
keep = np.isin(obj, [i + 1 for i, s in enumerate(sizes) if s > 2500])
mask = Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
im = src.convert('RGBA'); im.putalpha(mask)
im = im.crop(im.getbbox())
w, h = im.size; side = int(max(w, h) * 1.06)
sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.alpha_composite(im, ((side - w) // 2, (side - h) // 2))
sq.resize((384, 384), Image.LANCZOS).save(ROOT.parent / f'src/assets/generated/drawer-{NAME}.webp', quality=95, method=6)
print(f'drawer-{NAME}.webp', sq.size)

#!/usr/bin/env python3
"""The one close button of the game (owner, 2026-12-27: "a cross, top right, in every window"): a dusk violet shield with two crossed wings.
Cell 3 of art-source/ui/close-sheet.png (2 x 2) -> ui-close.webp, 384 px high, a thin ivory edge baked in so that it stands out on every painting."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as N
R = Path(__file__).resolve().parent.parent; a = np.array(Image.open(R / 'scripts/art-source/ui/close-sheet.png').convert('RGBA')); h = a.shape[0] // 2
c = a[h:, :h].copy(); l, n = N.label(c[..., 3] > 200); s = N.sum(l > 0, l, range(1, n + 1)); big = N.binary_fill_holes(l == 1 + int(np.argmax(s)))
c[..., 3] = np.minimum(c[..., 3], np.clip(N.gaussian_filter(big.astype(float), 1) * 1.3 - .15, 0, 1) * 255).astype('uint8')
E = round(np.ptp(np.where(big)[0]) * .021); d = N.distance_transform_edt(~np.pad(big, E + 4)); rim = np.zeros((*d.shape, 4), 'uint8'); rim[..., :3] = (255, 250, 232); rim[..., 3] = np.clip(E - d + .5, 0, 1) * 255
o = Image.fromarray(rim); o.alpha_composite(Image.fromarray(np.pad(c, ((E + 4,) * 2, (E + 4,) * 2, (0, 0))))); o = o.crop(o.getbbox()); o = o.resize((round(o.width * 384 / o.height), 384), Image.LANCZOS)
o.save(R / 'src/assets/generated/ui-close.webp', quality=95, method=6); print(o.size)

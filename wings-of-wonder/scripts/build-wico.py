#!/usr/bin/env python3
"""Our own small icons instead of emoji (`wico('gift')` in generated-art.js): one 5 x 4 sheet -> atlas ui-wico, cells of 320. Order = WICO in generated-art.js."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
R = Path(__file__).resolve().parent.parent; C, N = 320, (5, 4)
im = np.array(Image.open(R / 'scripts/art-source/ui/wico.png').convert('RGBA')); im[im[..., 3] < 16] = 0
lab, n = ndimage.label(im[..., 3] > 30, np.ones((3, 3))); out = Image.new('RGBA', (N[0] * C, N[1] * C)); h, w = im.shape[0] / N[1], im.shape[1] / N[0]
cen = ndimage.center_of_mass(im[..., 3] > 30, lab, range(1, n + 1)); size = ndimage.sum(im[..., 3] > 30, lab, range(1, n + 1))
for k in range(N[0] * N[1]):   # every bit belongs to the cell its own middle lies in
    keep = [i + 1 for i, (y, x) in enumerate(cen) if int(x // w) == k % N[0] and int(y // h) == k // N[0] and size[i] > 200]
    c = im.copy(); c[~ndimage.binary_dilation(np.isin(lab, keep), iterations=2)] = 0; p = Image.fromarray(c); p = p.crop(p.getchannel('A').getbbox())
    s = (C - 12) / max(p.size); p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS); out.paste(p, (k % N[0] * C + (C - p.width) // 2, k // N[0] * C + (C - p.height) // 2))
out.save(R / 'src/assets/generated/ui-wico.webp', quality=95, method=6); print(out.size)

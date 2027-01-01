#!/usr/bin/env python3
"""The moment after a press in the Forge (forge.js, .frg-fx): art-source/forge/strike.webp = the winged hammer | the burst of light -> forge-strike.webp, 2 cells of 560."""
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent
a = np.asarray(Image.open(R / 'art-source/forge/strike.webp').convert('RGBA')).astype(float)
W = a.shape[1] // 2; out = Image.new('RGBA', (1120, 560))
for n, lo, hi in ((0, 120, 205), (1, 60, 190)):   # the model's faint haze goes, the painted edges stay
    c = a[:, n * W:(n + 1) * W].copy(); c[..., 3] = np.clip((c[..., 3] - lo) / (hi - lo), 0, 1) * 255; c[c[..., 3] == 0] = 0
    im = Image.fromarray(c.astype('uint8')); b = im.getbbox(); im = im.crop(b); s = 540 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out.paste(im, (n * 560 + (560 - im.width) // 2, (560 - im.height) // 2)); print(n, b, im.size)
out.save(R.parent / 'src/assets/generated/forge-strike.webp', quality=92, method=6)

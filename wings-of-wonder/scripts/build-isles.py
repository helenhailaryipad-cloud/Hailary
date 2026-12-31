#!/usr/bin/env python3
"""Floating islands of the home sky (2026-12-25): one per World Map place, the other players stand on them.
art-source/places/isles.png (image model, 3 x 2) -> place-isles.webp, 3 x 2 cells of 500 x 364, the gold rosette of every island at (250, 158) of its cell."""
from pathlib import Path
from PIL import Image
from PIL import ImageFilter
import numpy as np


def bright(n):   # grove and fortress: their first islands had the colours of the scene behind them (user 2026-12-29: "they melt into the background"): repainted so that they stand out, with a soft light around
    im = Image.open(HERE / f'art-source/places/isle-{n}.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 24] = 0; im = Image.fromarray(a)
    k = 116 / 648; w, h = 500, 364; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)   # ring as wide as the others'
    c = Image.new('RGBA', (w, h)); c.paste(im, (250 - round(1445 * k), 158 - round(943 * k))); m = c.getchannel('A'); y, x = np.mgrid[:h, :w]
    g = np.maximum(np.array(m.filter(ImageFilter.GaussianBlur(2.5))) * .9, np.array(m.filter(ImageFilter.GaussianBlur(8))) * .75)
    fade = np.clip(np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / 14, 0, 1)
    o = Image.fromarray(np.dstack([np.full((h, w), 255), np.full((h, w), 250), np.full((h, w), 230), g * fade]).astype('uint8'), 'RGBA'); o.alpha_composite(c); return o


HERE = Path(__file__).parent; im = Image.open(HERE / 'art-source/places/isles.png').convert('RGBA'); a = np.array(im)
a[a[..., 3] < 24] = 0   # the model's faint haze
im = Image.fromarray(a); W, H = 500, 364; out = Image.new('RGBA', (W * 3, H * 2))
for i, (x, y) in enumerate([(265, 245), (770, 245), (1275, 245), (265, 715), (770, 715), (1275, 715)]):
    c = im.crop((x - 250, y - 158, x + 250, y + 206)); c = bright({1: 'grove', 2: 'fortress'}[i]) if i in (1, 2) else c; out.paste(c, (W * (i % 3), H * (i // 3))); b = c.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); print(i, b)
out.save(HERE.parent / 'src/assets/generated/place-isles.webp', quality=95, method=6); print(out.size)

# Second sheet (2026-12-31): winter, oasis, crystals, dragon plateau, stars, winter again -> place-isles2.webp, 3 x 2 cells of 500 x 420 (tall trees need more room), the rosette at (250, 214).
im = Image.open(HERE / 'art-source/places/isles2.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 24] = 0; im = Image.fromarray(a); k = 242 / 466
im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); W, H = 500, 420; out = Image.new('RGBA', (W * 3, H * 2))
for i, (x, y) in enumerate([(494, 452), (1440, 452), (2390, 452), (494, 1356), (1440, 1356), (2400, 1356)]):
    x, y = round(x * k), round(y * k); c = im.crop((x - 250, y - 214, x + 250, y + 206)); out.paste(c, (W * (i % 3), H * (i // 3))); print(i, c.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
out.save(HERE.parent / 'src/assets/generated/place-isles2.webp', quality=95, method=6); print(out.size)

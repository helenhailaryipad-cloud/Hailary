#!/usr/bin/env python3
"""Floating islands of the home sky (2026-12-25): one per World Map place, the other players stand on them.
art-source/places/isles.png (image model, 3 x 2) -> place-isles.webp, 3 x 2 cells of 500 x 364, the gold rosette of every island at (250, 158) of its cell."""
from pathlib import Path
from PIL import Image
import numpy as np
HERE = Path(__file__).parent; im = Image.open(HERE / 'art-source/places/isles.png').convert('RGBA'); a = np.array(im)
a[a[..., 3] < 24] = 0   # the model's faint haze
im = Image.fromarray(a); W, H = 500, 364; out = Image.new('RGBA', (W * 3, H * 2))
for i, (x, y) in enumerate([(265, 245), (770, 245), (1275, 245), (265, 715), (770, 715), (1275, 715)]):
    c = im.crop((x - 250, y - 158, x + 250, y + 206)); out.paste(c, (W * (i % 3), H * (i // 3))); b = c.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); print(i, b)
out.save(HERE.parent / 'src/assets/generated/place-isles.webp', quality=95, method=6); print(out.size)

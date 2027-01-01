#!/usr/bin/env python3
"""The magic of all fights: art-source/arenafx/sheet.png and sheet2.png, 3 x 2 cells each of pearl grey, dyed in the game (arfPic) -> arena-fx.webp, 3 x 4 cells:
0 spirit fox, 1 star comet, 2 winged arrow / 3 burst, 4 slash, 5 shockwave / 6 sunburst, 7 feather whirl, 8 falling stars / 9 spirit hawk, 10 rose vines, 11 column of light."""
from pathlib import Path
from PIL import Image
import numpy as np
R = Path(__file__).parent; out = Image.new('RGBA', (2160, 2880))
for n, f in enumerate(['sheet.png', 'sheet2.png']):
    a = np.array(Image.open(R / 'art-source/arenafx' / f).convert('RGBA')); al = a[..., 3].astype(int); al = np.clip((al - 14) * 255 // 241, 0, 255)
    if n:   # the column of light runs out softly at the top of its cell, it is drawn on upwards in the game
        H, W = al.shape; c = H // 2; al[c:c + 150, 2 * W // 3:] = (al[c:c + 150, 2 * W // 3:] * np.linspace(0, 1, 150)[:, None]).astype(int)
        for y in (0, c): al[y:y + 10] = (al[y:y + 10] * np.linspace(0, 1, 10)[:, None]).astype(int)
    a[..., 3] = al; a[a[..., 3] == 0] = 0; out.paste(Image.fromarray(a).resize((2160, 1440), Image.LANCZOS), (0, 1440 * n))
out.save(R.parent / 'src/assets/generated/arena-fx.webp', quality=92, method=6)

#!/usr/bin/env python3
"""The magic of the Sky Arena (arenafight.js): art-source/arenafx/sheet.png, 3 x 2 cells of pearl grey (spirit fox, star comet, winged arrow / burst, slash, shockwave), dyed in the game (arfTint) -> arena-fx.webp."""
from pathlib import Path
from PIL import Image
import numpy as np
R = Path(__file__).parent; a = np.array(Image.open(R / 'art-source/arenafx/sheet.png').convert('RGBA')); al = a[..., 3].astype(int); a[..., 3] = np.clip((al - 14) * 255 // 241, 0, 255); a[a[..., 3] == 0] = 0
Image.fromarray(a).resize((2160, 1440), Image.LANCZOS).save(R.parent / 'src/assets/generated/arena-fx.webp', quality=93, method=6)

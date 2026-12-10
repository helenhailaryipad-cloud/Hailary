#!/usr/bin/env python3
"""Gameplay bottom-bar icons (2026-12-10; they all showed the same stock scroll): image model, tool-auto as style reference,
art-source/ui/gp-<tab>.webp -> gp-tab-<tab> 256 px (Material, Challenge, Team Dungeon, Arena, Sky Contest)."""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
for k in ('material', 'challenge', 'team', 'arena', 'contest'):
    a = np.array(Image.open(ROOT/f'scripts/art-source/ui/gp-{k}.webp').convert('RGBA')); a[a[..., 3] < 16] = 0
    im = Image.fromarray(a); im = im.crop(im.getbbox()); f = 256/max(im.size)
    im.resize((round(im.width*f), round(im.height*f)), Image.Resampling.LANCZOS).save(ROOT/f'src/assets/generated/gp-tab-{k}.webp', quality=95, method=6)
    print(k)

#!/usr/bin/env python3
"""Sky Rally art (2026-12-20): the shared server boss Aurora Leviathan and its home icon.

Sources (image model, transparent): scripts/art-source/rally/boss.png (1536 x 1024) and icon.png (1024). Writes
src/assets/generated/rally-boss.webp (faint alpha haze cleared, cropped to the figure, full size, q95) and left-rally.webp (512, q95)."""
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'art-source/rally'
OUT = ROOT.parent / 'src/assets/generated'

def clean(name, cut=48):
    a = np.array(Image.open(SRC / name).convert('RGBA'))
    al = a[..., 3].astype(int)
    al[al < cut] = 0
    al = np.clip((al - cut) * 255 // (255 - cut), 0, 255)
    a[..., 3] = al.astype(np.uint8)
    a[al == 0, :3] = 0
    im = Image.fromarray(a)
    box = im.getbbox(); pad = 8
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad)))

boss = clean('boss.png')
boss.save(OUT / 'rally-boss.webp', quality=95, method=6); print('boss', boss.size)
icon = clean('icon.png')
s = max(icon.size); sq = Image.new('RGBA', (s, s)); sq.paste(icon, ((s - icon.width) // 2, (s - icon.height) // 2))
sq.resize((512, 512), Image.LANCZOS).save(OUT / 'left-rally.webp', quality=95, method=6); print('icon', sq.size)

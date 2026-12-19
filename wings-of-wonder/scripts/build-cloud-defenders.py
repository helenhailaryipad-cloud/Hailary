#!/usr/bin/env python3
"""Cloud War defenders and their battle hall (2026-12-19, user: "fights in Cloud War like in the dungeons, with entering").

Sources (image model): scripts/art-source/cloud/defenders/{guard1,guard2,elite1,elite2,boss}.png (transparent) and hall.png
(1024 x 1536). Writes src/assets/generated/cloud-def-<id>.webp (faint alpha haze cleared, cropped to the figure, full size,
WebP q95) and cloud-hall-tall.webp (q93)."""
import sys
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'art-source/cloud/defenders'
OUT = ROOT.parent / 'src/assets/generated'
IDS = ['guard1', 'guard2', 'elite1', 'elite2', 'boss']

def figure(name):
    im = Image.open(SRC / f'{name}.png').convert('RGBA')
    a = np.array(im)
    al = a[..., 3].astype(int)
    al[al < 48] = 0
    al = np.clip((al - 48) * 255 // (255 - 48), 0, 255)
    a[..., 3] = al.astype(np.uint8)
    a[al == 0, :3] = 0
    im = Image.fromarray(a)
    box = im.getbbox()
    pad = 8
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
    im = im.crop(box)
    im.save(OUT / f'cloud-def-{name}.webp', quality=95, method=6)
    print(name, im.size)

def hall():
    im = Image.open(SRC / 'hall.png').convert('RGB').resize((1024, 1536), Image.LANCZOS)
    im.save(OUT / 'cloud-hall-tall.webp', quality=93, method=6)
    print('hall', im.size)

if __name__ == '__main__':
    names = sys.argv[1:] or IDS + ['hall']
    for n in names:
        hall() if n == 'hall' else figure(n)

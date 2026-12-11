#!/usr/bin/env python3
"""Cloud War sky paintings for the 2- and 3-faction wars (image model, art-source/cloud/map-<id>.webp).
Cropped to the 3:4 board at full resolution: cloud-war-<id>.webp, 1024 x 1365 q93."""
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent
for key in ['dawn', 'aurora']:
    im = Image.open(root / 'art-source/cloud' / f'map-{key}.webp').convert('RGB')
    w, h = im.size
    th = round(w * 4 / 3)
    top = (h - th) // 2
    im = im.crop((0, top, w, top + th))
    out = root.parent / 'src/assets/generated' / f'cloud-war-{key}.webp'
    im.save(out, quality=93, method=6)
    print(out.name, im.size, out.stat().st_size)

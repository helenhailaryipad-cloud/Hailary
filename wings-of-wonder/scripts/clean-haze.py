"""Takes the faint haze off the edges of a picture, so that no straight edge shows on a dark ground (the blue room of the spirit rooms).
What is solid stays; see-through light fades out towards the edge. Usage: clean-haze.py name [name ...]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
G = Path(__file__).resolve().parent.parent / 'src/assets/generated'
for name in sys.argv[1:]:
    f = G / (name + '.webp')
    a = np.array(Image.open(f).convert('RGBA')).astype(np.float32)
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (min(w, h) * .16)
    d = np.clip(d, 0, 1); d = d * d * (3 - 2 * d)
    al = a[..., 3]
    solid = np.clip((al - 90) / 110, 0, 1)
    k = solid + (1 - solid) * d
    low = np.clip((al - 6) / 30, 0, 1)   # the last breath of haze goes everywhere
    a[..., 3] = al * k * low
    a[a[..., 3] < 1] = 0
    Image.fromarray(a.round().astype(np.uint8), 'RGBA').save(f, quality=95, method=6)
    print(name, f.stat().st_size // 1024, 'KB')

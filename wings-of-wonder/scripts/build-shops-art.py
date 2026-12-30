#!/usr/bin/env python3
"""The sellers of the shops (store.js, SHOPS[].art): scripts/art-source/shops/<name>.webp (2880 x 1920) -> shop-<name>.webp 1920 x 1280.
The other shops keep their own banners (store-banner, arena-shop, help-shop, patron-banner, comp-secret-shop)."""
import sys, glob, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
def one(p):
    n = os.path.basename(p)[:-5]; o = f'{HERE}/../src/assets/generated/shop-{n}.webp'
    Image.open(p).convert('RGB').resize((1920, 1280), Image.LANCZOS).save(o, quality=84, method=4); return f'shop-{n} {os.path.getsize(o) // 1024} KB'
if __name__ == '__main__':
    want = sys.argv[1:]; files = [p for p in sorted(glob.glob(HERE + '/art-source/shops/*.webp')) if not want or os.path.basename(p)[:-5] in want]
    with ProcessPoolExecutor() as ex: print('\n'.join(ex.map(one, files)))

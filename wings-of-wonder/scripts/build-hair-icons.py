#!/usr/bin/env python3
"""fit-icon-hair-<n>.webp from the PNGs of render-hair-icons.mjs: square, the hairstyle whole and in the middle."""
import sys
from pathlib import Path
from PIL import Image
G = Path(__file__).resolve().parent.parent / 'src/assets/generated'
for n in range(1, 27):
    im = Image.open(f'{sys.argv[1]}/{n}.png').convert('RGBA'); im.thumbnail((440, 440), Image.LANCZOS)
    o = Image.new('RGBA', (440, 440)); o.paste(im, ((440 - im.width) // 2, 440 - im.height)); o.save(G / f'fit-icon-hair-{n}.webp', quality=95, method=6)

#!/usr/bin/env python3
"""The ground of the Sky Garden (farmland.js) and the dresser of its houses, from art-source/farmland."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent; I = R / 'art-source/farmland'; O = R.parent / 'src/assets/generated'
Image.open(I / 'ground2.webp').convert('RGB').save(O / 'garden-land.webp', quality=90, method=6)
Image.open(I / 'shelf.webp').convert('RGBA').save(O / 'garden-shelf.webp', quality=93, method=6)

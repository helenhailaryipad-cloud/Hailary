#!/usr/bin/env python3
"""Pet Merge pet sets: art-source/party/<set>/<1..11>.webp (image model, one pet a picture, transparent, in the style of
our familiars) -> src/assets/generated/party-<set>-<1..11>.webp (trimmed, feet on the bottom of a 512 x 512 square, WebP q95).
Usage: build-party-pets.py [sets]"""
import os, sys
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'scripts/art-source/party')
OUT = os.path.join(R, 'src/assets/generated')
SIZE = 512
for name in sys.argv[1:] or ['beasts', 'dragons', 'spirits', 'dinos', 'sea']:
    for k in range(1, 12):
        p = Image.open(os.path.join(SRC, name, f'{k}.webp')).convert('RGBA')
        a = p.getchannel('A').point(lambda v: 255 if v > 12 else 0)
        p = p.crop(a.getbbox())
        s = (SIZE - 24) / max(p.size)
        p = p.resize((max(1, round(p.width * s)), max(1, round(p.height * s))), Image.LANCZOS)
        c = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
        c.paste(p, ((SIZE - p.width) // 2, SIZE - 12 - p.height), p)
        c.save(os.path.join(OUT, f'party-{name}-{k}.webp'), quality=95, method=6)
    print(name, 'ok')

#!/usr/bin/env python3
"""Moonwater Lake (src/lake.js): eight dishes for the Cookhouse (garden-d-*), the basket, the fish food (the sheet also has a cup and worms, not used), and the tank of the winter guests.
Sources: art-source/lake/*.png (image model, 2 x 2 sheets) and art-source/museum/winter-tank.png. The fish themselves: build-museum-art.py fish."""
import os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/scripts/art-source/'; O = R + '/src/assets/generated/'
def cut(sheet, names, side):
    t = Image.open(A + 'lake/' + sheet + '.png').convert('RGBA'); w, h = t.width // 2, t.height // 2
    for i, n in enumerate(names):
        if not n: continue
        im = t.crop((i % 2 * w, i // 2 * h, i % 2 * w + w, i // 2 * h + h)); im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 16 else v)); im = im.crop(im.getbbox()); im.thumbnail((side, side), Image.LANCZOS)
        im.save(O + n + '.webp', quality=95, method=6); print(n, im.size)
cut('dishes1', ['garden-d-fingers', 'garden-d-grill', 'garden-d-fishsoup', 'garden-d-fishpie'], 512)
cut('dishes2', ['garden-d-burger', 'garden-d-salad', 'garden-d-tea', 'garden-d-herring'], 512)
cut('things', ['lake-basket', '', '', 'lake-food'], 512)
Image.open(A + 'museum/winter-tank.png').convert('RGB').resize((1680, 1120), Image.LANCZOS).save(O + 'mz-tank-winter.webp', quality=92, method=6)

#!/usr/bin/env python3
"""Round faces of the game (2026-12-31, user: "half of the head cut off ... cut all of them again from the start"):
the WHOLE head with hair, ears and headwear, some air above, the face in the middle.
  classes: <art>-face-<look>.webp 384 px, cut from the look paintings (1024 x 1536, the face stands at the same place in every look of a class)
  AI friends: portraits.webp (4 x 3: reina nyra kael pip / vesper briar orin wren / juno lumi thane guest); arena fighters: arena-face-1..8
Run it after build-male.py (that one still writes its own tight faces)."""
import sys
from pathlib import Path
from PIL import Image
import numpy as np
R = Path(__file__).parent; A = R / 'art-source'; OUT = R.parent / 'src/assets/generated'
# middle of the face in the painting, side of the square, top of the square
BOX = {'male': (490, 330), 'mage': (490, 330), 'rogue': (500, 330), 'summ': (490, 340), 'pal': (490, 330)}
BIG = {}
def classes(only=()):
    for art, (cx, side) in BOX.items():
        for p in sorted((A / 'fitting-control' / art / 'looks').glob('*.webp')):
            if only and p.stem not in only and art not in only: continue
            x, s = BIG.get((art, p.stem), (cx, side)); L = Image.open(p).convert('RGBA'); a = np.array(L)[..., 3]
            # top of the hair above the face (not staffs or blades beside it)
            col = a[:, x - 70:x + 70] > 90; top = int(np.argmax(col.any(1)))
            y = top - round(s * .095); q = Image.new('RGBA', (s, s)); q.paste(L.crop((x - s // 2, max(0, y), x - s // 2 + s, y + s)), (0, max(0, -y)))
            q.resize((320, 320), Image.LANCZOS).save(OUT / f'{art}-face-{p.stem}.webp', quality=82, method=6)
def people():
    # the model's rows are not exact thirds: middles of the heads (x, y) and the side of the square, measured on the paintings
    im = Image.open(A / 'avatars/friends.webp').convert('RGB'); o = Image.new('RGB', (4 * 512, 3 * 512))
    for r, y0 in enumerate((2, 604, 1210)):
        for c in range(4): o.paste(im.crop((c * 720 + 62, y0, c * 720 + 658, y0 + 596)).resize((512, 512), Image.LANCZOS), (c * 512, r * 512))
    o.save(OUT / 'portraits.webp', quality=92)
    im = Image.open(A / 'avatars/arena.webp').convert('RGB')
    for i in range(8):
        x, y = i % 4 * 720 + 372, i // 4 * 720 + 40; im.crop((x - 285, y, x + 285, y + 570)).resize((320, 320), Image.LANCZOS).save(OUT / f'arena-face-{i + 1}.webp', quality=84, method=6)
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] != 'people': classes(a)
    if not a or a[0] == 'people': people()

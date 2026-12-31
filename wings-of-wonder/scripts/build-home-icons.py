#!/usr/bin/env python3
"""The doors of the home screen: sheets art-source/home-icons/ribbon-{a..f}.webp -> hi-<name>.webp (256 px, the whole thing in the middle). A new door: one more cell in a sheet, its name here,
its old art id in HOME_ART (app.js)."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
R = Path(__file__).resolve().parent; O = R.parent / 'src/assets/generated'
SHEETS = {'a': (4, 3, 'topup starter mythic day-xmas limited shop blessings summon hunt fest treasure sprint'), 'b': (4, 3, 'rally rites siege wings boutique wishwell ball pool pass fishing games war'),
          'c': (4, 3, 'more garden home challenge daily gameplay bounty hunting claim auto mount parade'), 'd': (3, 2, 'pet companion skin bag fashion forge'),
          'e': (4, 3, 'day-icefest day-lunar day-carnival day-valentine day-clover day-easter day-sakura day-summer day-harvest day-halloween day-friday day-thanks'),
          'f': (4, 3, 'm-guild m-synth m-rank m-gallery m-cards m-titles m-assist m-pact m-isle m-schedule m-guide m-tips'),
          # brighter ones painted later (2026-12-31); run these last, they replace the same names of a-f
          'bright': (3, 2, 'wings boutique mythic blessings war mount'), 'cup-path': (2, 1, 'cup path'), 'todo': (1, 1, 'todo'), 'flight': (1, 1, 'flight')}
LATE = set('wings boutique mythic blessings war mount'.split())
def deep(q):   # the older sheets are a little pale: deeper middle tones, fuller colour (2026-12-31, the user: "clearer, brighter")
    a = np.asarray(q).astype(float); c = a[..., :3] / 255; l = (c * [.2126, .7152, .0722]).sum(-1, keepdims=True); y = l ** 1.32 * .97; a[..., :3] = np.clip(y + (c - l) * 1.28, 0, 1) * 255; return Image.fromarray(a.astype('uint8'))
for k in sys.argv[1:] or SHEETS:
    c, r, names = SHEETS[k]; im = np.array(Image.open(R / f'art-source/home-icons/' / (f'ribbon-{k}.webp' if len(k) == 1 else k + '.webp')).convert('RGBA')); h, w = im.shape[:2]; al = im[..., 3] > 40
    lab, n = N.label(N.binary_dilation(al, iterations=3)); ids = range(1, n + 1); cell = {}
    for i, ((y, x), z) in enumerate(zip(N.center_of_mass(al, lab, ids), N.sum(al, lab, ids))):
        if z > 150: cell.setdefault(int(y * r / h) * c + int(x * c / w), []).append(i + 1)
    for j, name in enumerate(names.split()):
        if len(k) == 1 and name in LATE: continue
        m = np.isin(lab, cell[j]); ys, xs = np.where(m); o = im.copy(); o[~m] = 0; p = Image.fromarray(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); f = 248 / max(p.size)
        p = p.resize((round(p.width * f), round(p.height * f)), Image.LANCZOS); q = Image.new('RGBA', (256, 256)); q.paste(p, ((256 - p.width) // 2, 256 - 4 - p.height if p.height < 200 else (256 - p.height) // 2)); q = deep(q) if len(k) == 1 else q; q.save(O / f'hi-{name}.webp', quality=92, method=4)
    print(k, len(names.split()))

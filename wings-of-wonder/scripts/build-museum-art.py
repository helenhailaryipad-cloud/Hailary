#!/usr/bin/env python3
"""The museum (src/museum.js): halls, tanks, the island over Home, frames, three pieces of furniture and the swimming fish.
Sources: art-source/museum/*.png (image model, yard-bg as the style) and art-source/museum/fish/<id>.webp = the Moonwater Fish
paintings cut out of their water (BiRefNet, once); every tank has a second sheet with the same fish turned golden (lake.js). Writes MZ_FISH into src/museum.js. Usage: build-museum-art.py [rooms|things|fish]"""
import os, re, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, label, center_of_mass, distance_transform_edt
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/scripts/art-source/museum/'; O = R + '/src/assets/generated/'
want = set(sys.argv[1:]) or {'rooms', 'things', 'fish'}
def save(im, n, q=92): im.save(O + n + '.webp', quality=q, method=6); print(n, im.size, os.path.getsize(O + n + '.webp') // 1024, 'KB')
def trim(im, t=10): return im.crop(im.getchannel('A').point(lambda v: 255 if v > t else 0).getbbox())
if 'rooms' in want:
    for n in ['lobby', 'water', 'gallery', 'shelves']: save(Image.open(A + n + '.png').convert('RGB').resize((1440, 2160), Image.LANCZOS), 'mz-' + n)
    for n in ['pond', 'reef', 'tide', 'open', 'deep', 'winter']: save(Image.open(A + ('winter-tank' if n == 'winter' else n) + '.png').convert('RGB').resize((1680, 1120), Image.LANCZOS), 'mz-tank-' + n)
if 'things' in want:
    im = trim(Image.open(A + 'islet.png').convert('RGBA')); im.thumbnail((1000, 1200), Image.LANCZOS); save(im, 'mz-isle')
    t = Image.open(A + 'things.png').convert('RGBA'); w, h = t.width / 3, t.height / 2
    lab, k = label(np.asarray(t.getchannel('A')) > 60); size = np.bincount(lab.ravel()); mid = center_of_mass(lab > 0, lab, range(1, k + 1))   # a telescope reaches into its neighbour's cell: sort whole shapes, not cells
    cell = np.zeros(k + 1, int) - 1
    for a, (y, x) in enumerate(mid, 1):
        if size[a] > 150: cell[a] = int(y // h) * 3 + int(x // w)
    own = cell[lab]; near = distance_transform_edt(own < 0, return_distances=False, return_indices=True); own = own[near[0], near[1]]; c = []
    for i in range(6): im = t.copy(); im.putalpha(Image.fromarray(np.where(own == i, np.asarray(t.getchannel('A')), 0).astype('u1'))); c.append(trim(im, 60))
    c[1] = c[1].resize(c[0].size, Image.LANCZOS)
    for n, im in zip(['mz-frame', 'mz-curtain', 'yard-f-musglobe', 'yard-f-musship', 'yard-f-musscope', 'mz-pedestal'], c):
        im.thumbnail((640, 640), Image.LANCZOS); save(im, n)
def golden(im):
    # the fish keeps its own light, shade and markings, gilded; a thin bright rim and a soft light round it (small, so that it stays inside its cell)
    a = np.asarray(im).astype('f4') / 255; al = a[..., 3]; c = a[..., :3]; on = al > .5; l = c @ np.array([.3, .59, .11]); lo, hi = np.percentile(l[on], [4, 97]); l = np.clip((l - lo) / (hi - lo + 1e-3), 0, 1) ** .85
    ramp = np.array([[.47, .27, .06], [.77, .51, .13], [.95, .74, .27], [1, .89, .53], [1, .98, .84]]); x = l * 4; i = np.minimum(x.astype(int), 3); f = (x - i)[..., None]; g = ramp[i] * (1 - f) + ramp[i + 1] * f
    out = np.zeros_like(a); body = g * .86 + c * .14
    near = lambda s: gaussian_filter(al, s); rim = np.clip(near(2.2) * 1.9, 0, 1); glow = np.clip(near(7) * .85, 0, .55); u = np.maximum(rim * .85, glow)
    out[..., :3] = body * al[..., None] + np.array([1, .88, .52]) * (1 - al[..., None]); out[..., 3] = al + (1 - al) * u
    return Image.fromarray((np.clip(out, 0, 1) * 255).round().astype('u1'))
if 'fish' in want:
    src = open(R + '/src/fish-catalog.js').read(); rows = [l.split('|') for k in ('rows', 'visit') for l in src.split('const ' + k + '=`')[1].split('`')[0].strip().split('\n')]
    js = open(R + '/src/museum.js').read(); tanks = re.findall(r"\{ id: '(\w+)', name: '[^']+', forms: \[([^\]]+)\]", js); LEFT = set(open(A + 'looks-left.txt').read().split()) if os.path.exists(A + 'looks-left.txt') else set()
    from concurrent.futures import ThreadPoolExecutor
    pool = ThreadPoolExecutor(6); meta = []; W, H, P = 480, 384, 12
    tanks += [(a, [int(x) for x in b.split(',')]) for a, b in re.findall(r"\{ id: '(\w+)', name: '[^']+', months: \[([^\]]+)\]", js)]   # a tank of guests: by the month they come in
    for tid, forms in tanks:
        ids = [r[0].lower().replace(' ', '-') for r in rows if (len(r) > 5 and int(r[5]) in forms if type(forms) is list else len(r) == 5 and r[1] in re.findall(r"\w+", forms))]; n = -(-len(ids) // 5); at = Image.new('RGBA', (5 * W, n * H))
        for i, d in enumerate(ids):
            im = Image.open(f'{A}fish/{d}.webp').convert('RGBA'); a = im.getchannel('A').point(lambda v: 0 if v < 14 else v); im.putalpha(a); im = trim(im, 40)
            k = min((W - 2 * P) / im.width, (H - 2 * P) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            at.paste(im, (i % 5 * W + (W - im.width) // 2, i // 5 * H + (H - im.height) // 2)); meta.append(f"'{d}': ['{tid}', {i}, {im.width / W:.2f}, {im.height / H:.2f}, {-1 if d in LEFT else 1}, {n}]")
        pool.submit(save, at, 'mz-fish-' + tid, 90); g = Image.new('RGBA', at.size)
        for i in range(len(ids)): b = (i % 5 * W, i // 5 * H, i % 5 * W + W, i // 5 * H + H); g.paste(golden(at.crop(b)), b)
        pool.submit(save, g, 'mz-fish-' + tid + '-g', 90)
    pool.shutdown(); js = re.sub(r'const MZ_FISH = \{.*?\};', 'const MZ_FISH = { ' + ', '.join(meta) + ' };', js, flags=re.S); open(R + '/src/museum.js', 'w').write(js)

#!/usr/bin/env python3
"""Art of Starwing Dash (2026-12-20, image model; sources in scripts/art-source/dash):
  dash-sky        1536 wide sky that tiles sideways (seam cut by image quilting)
  dash-far/-mid/-near  transparent parallax bands (cropped to their content, tile sideways); far is a little soft (depth)
  dash-front      2 x 2 atlas of out-of-focus foreground objects (tree, boulder, ferns, vines), pre-blurred
  dash-items      4 x 1 atlas of 256: gold star, prism star, crystal shard, feather
  dash-up-<c> / dash-down-<c>  crystal pillars (rising / hanging) in amethyst, aqua, rose
  dash-cover      1536 x 1024 Mini Games cover
Hosting AVIF copies go to scripts/hosting-art.

    python3 scripts/build-dash-art.py
"""
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

SRC = Path('scripts/art-source/dash'); OUT = Path('src/assets/generated'); HOST = Path('scripts/hosting-art')

def save(im, name, q=94):
    im.save(OUT/f'{name}.webp', quality=q, method=6); im.save(HOST/f'{name}.avif', quality=45)
    print(name, im.size, (OUT/f'{name}.webp').stat().st_size)

def clean(im):
    a = np.array(im.convert('RGBA')); a[..., 3] = np.where(a[..., 3] < 20, 0, a[..., 3]); a[a[..., 3] == 0] = 0
    return Image.fromarray(a)

def trimmed(im):
    im = clean(im); return im.crop(im.getbbox())

def seamless_x(im, band=170, feather=6):
    """tiles left to right: the last `band` columns and the first ones overlap, cut where they agree best (image quilting)"""
    a = np.array(im.convert('RGBA')).astype(np.float32).transpose(1, 0, 2); h, w = a.shape[:2]; A, B = a[h - band:], a[:band]
    pa, pb = A[..., :3] * A[..., 3:] / 255, B[..., :3] * B[..., 3:] / 255
    cost = np.abs(pa - pb).sum(-1) + np.abs(A[..., 3] - B[..., 3]) * 2; cost[:12] += 1e5; cost[-12:] += 1e5
    acc = cost.copy(); back = np.zeros((band, w), np.int64)
    for x in range(1, w):
        prev = acc[:, x - 1]; up = np.r_[np.inf, prev[:-1]]; dn = np.r_[prev[1:], np.inf]; st = np.stack([up, prev, dn])
        k = st.argmin(0); back[:, x] = np.arange(band) + k - 1; acc[:, x] += st[k, np.arange(band)]
    seam = np.zeros(w, np.int64); seam[-1] = acc[:, -1].argmin()
    for x in range(w - 1, 0, -1): seam[x - 1] = back[seam[x], x]
    r = np.arange(band)[:, None]; t = np.clip((r - seam[None, :]) / feather + .5, 0, 1)[..., None]
    head = A * (1 - t) + B * t
    out = np.concatenate([head, a[band:h - band]]).transpose(1, 0, 2)
    return Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8), 'RGBA')

def band(name, blur=0):
    im = clean(Image.open(SRC/f'{name}.png')); box = im.getbbox(); im = im.crop((0, box[1], im.width, im.height))
    im = seamless_x(im)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    if name == 'far':   # the painted dark rim along the ridge read as a cut-out: shave it and soften the edge into the sky
        r, g, b, al = im.split(); al = al.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(3)); im = Image.merge('RGBA', (r, g, b, al))
    save(im, f'dash-{name}', 92)

save(seamless_x(Image.open(SRC/'sky.png').convert('RGBA'), 220, 10).convert('RGB'), 'dash-sky', 92)
band('far', 1.4); band('mid', .6); band('near')

def quads(src):
    sh = Image.open(src).convert('RGBA'); cw, ch = sh.width // 2, sh.height // 2
    return [trimmed(sh.crop(((n % 2) * cw, (n // 2) * ch, (n % 2 + 1) * cw, (n // 2 + 1) * ch))) for n in range(4)]

# out-of-focus foreground: each object blurred on a padded canvas so its soft edge is not cut
CW, CH = 560, 800; fr = Image.new('RGBA', (2 * CW, 2 * CH))
for n, g in enumerate(quads(SRC/'front.png')):
    g.thumbnail((CW - 70, CH - 70), Image.Resampling.LANCZOS)
    pad = Image.new('RGBA', (CW, CH)); pad.alpha_composite(g, ((CW - g.width) // 2, CH - 35 - g.height if n != 3 else 35))
    pad = pad.filter(ImageFilter.GaussianBlur(7)); fr.alpha_composite(pad, ((n % 2) * CW, (n // 2) * CH))
save(fr, 'dash-front', 90)

T = 256; it = Image.new('RGBA', (4 * T, T))
for n, g in enumerate(quads(SRC/'items.png')):
    g.thumbnail((T - 12, T - 12), Image.Resampling.LANCZOS); it.alpha_composite(g, (n * T + (T - g.width) // 2, (T - g.height) // 2))
save(it, 'dash-items', 95)

for c in ('amethyst', 'aqua', 'rose'):
    for k in ('up', 'down'):
        g = trimmed(Image.open(SRC/f'{k}-{c}.png')); g = g.resize((round(g.width * 1300 / g.height), 1300), Image.Resampling.LANCZOS)
        save(g, f'dash-{k}-{c}', 93)

save(Image.open(SRC/'cover.png').convert('RGB').resize((1536, 1024), Image.Resampling.LANCZOS), 'dash-cover', 93)

# collision outlines of the pillars: 40 slices top to bottom, opaque extent of each as fractions of the width; written into src/dash.js
import json, re
meta = {}
for c in ('amethyst', 'aqua', 'rose'):
    for k in ('up', 'down'):
        a = np.array(Image.open(OUT/f'dash-{k}-{c}.webp').convert('RGBA'))[..., 3] > 140; h, w = a.shape; rows = []
        for i in range(40):
            cols = np.where(a[i * h // 40:(i + 1) * h // 40].any(0))[0]
            rows.append([round(cols[0] / w, 3), round((cols[-1] + 1) / w, 3)] if len(cols) else [.5, .5])
        meta[f'{k}-{c}'] = {'w': w, 'h': h, 's': rows}
js = Path('src/dash.js'); t = js.read_text()
js.write_text(re.sub(r'const DASH_META = .*', 'const DASH_META = ' + json.dumps(meta, separators=(',', ':')) + ';', t, count=1)); print('meta written')

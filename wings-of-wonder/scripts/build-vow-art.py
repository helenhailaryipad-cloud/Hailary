#!/usr/bin/env python3
"""Two Wings art (image model, sources in scripts/art-source/vow/; the treats and keepsakes are the user's idea, repainted in our style):
  comp-vow-bg      the terrace under the wisteria tree with floating islands (1440 x 2160)
  comp-vow-icons   atlas 4 x 2 of 256 px in the order of Vow.icons (src/vow.js): Star Candy, Moon Tea, Festival Basket, Aether Globe, an empty cell, Wing Point, the pair's wings, an empty cell
  comp-vow-nav     atlas 3 x 2 of 256 px: wings, compass, balloon, basket, lantern of the parade, acorn present
  comp-vow-badges  the token in gold, silver and bronze for places 1-3 (3 x 256)
  comp-vow-icon, left-vow (home icon)  the pair's wings;  comp-vow-shrine  the balloon (640)
  yard-f-pairpearl / pairjar / pairbox  the keepsakes for her home
signs.webp = 4 x 3 cells, treats.webp = 3 x 1, keepsakes.webp = 3 x 2 (its pearl and crystal are not used: they look like our currencies), chime.webp = the Wing Chime.
    python3 scripts/build-vow-art.py"""
from pathlib import Path
from PIL import Image, ImageEnhance
import numpy as np
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT / 'scripts/art-source/vow'; OUT = ROOT / 'src/assets/generated'
def cells(name, c, r):
    a = np.array(Image.open(SRC / name).convert('RGBA')); a[a[..., 3] < 40] = 0; im = Image.fromarray(a); w, h = im.width // c, im.height // r; out = []
    for i in range(c * r):
        a = np.array(im.crop((i % c * w, i // c * h, (i % c + 1) * w, (i // c + 1) * h))); l, n = nd.label(a[..., 3] > 60); s = nd.sum(l > 0, l, range(n + 1)); ys = nd.find_objects(l)
        for j in range(1, n + 1):   # the tip of a neighbour that reaches over the edge of its cell
            if s[j] < s.max() * .06 and (ys[j - 1][0].start < 3 or ys[j - 1][0].stop > h - 3): a[l == j] = 0
        a[l == 0] = np.where((nd.binary_dilation(l > 0, iterations=3) & (a[..., 3] > 0))[l == 0][:, None], a[l == 0], 0); q = Image.fromarray(a); out.append(q.crop(q.getbbox()))
    return out
def fit(im, w, h=0, k=.9):
    h = h or w; s = min(w * k / im.width, h * k / im.height); q = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); o = Image.new('RGBA', (w, h)); o.paste(q, ((w - q.width) // 2, (h - q.height) // 2)); return o
def atlas(l, cols, n=256):
    o = Image.new('RGBA', (cols * n, (len(l) + cols - 1) // cols * n))
    for i, im in enumerate(l): o.paste(fit(im, n), (i % cols * n, i // cols * n))
    return o
def save(im, name): im.save(OUT / (name + '.webp'), quality=94, method=4); print(name, im.size, (OUT / (name + '.webp')).stat().st_size)
sign, treat, keep = cells('signs.webp', 4, 3), cells('treats.webp', 3, 1), cells('keepsakes.webp', 3, 2)
lantern = cells('../parade/lanterns.webp', 2, 2)[0]
bg = Image.open(SRC / 'bg.webp').convert('RGB'); save(ImageEnhance.Color(bg.resize((1440, 2160), Image.LANCZOS)).enhance(.94), 'comp-vow-bg')
save(atlas([*treat, keep[5], Image.new('RGBA', (256, 256)), sign[5], sign[6], Image.new('RGBA', (256, 256))], 4), 'comp-vow-icons')
save(atlas([sign[6], keep[4], sign[8], treat[2], lantern, sign[11]], 3), 'comp-vow-nav')
def tint(im, hue, sat, lum): a = np.array(im.convert('RGBA')).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = np.clip((g + (a[..., :3] - g) * sat) * np.array(hue) * lum, 0, 255); return Image.fromarray(a.astype('uint8'))
save(atlas([sign[5], tint(sign[5], (.95, 1, 1.12), .35, 1.05), tint(sign[5], (1.1, .86, .74), .8, .92)], 3), 'comp-vow-badges')
save(fit(sign[6], 256), 'comp-vow-icon'); save(fit(sign[6], 320, k=.98), 'left-vow'); save(fit(sign[8], 640, k=.98), 'comp-vow-shrine')
keep[0] = cells('chime.webp', 1, 1)[0]
for k, i in (('pearl', 0), ('jar', 1), ('box', 2)): save(keep[i], 'yard-f-pair' + k)

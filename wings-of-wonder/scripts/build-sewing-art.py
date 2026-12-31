#!/usr/bin/env python3
"""Sewing (src/sewing.js), image model, scripts/art-source/sewing: the room sew-room, the eight things sew-items (4 x 2 of 384: cloth, lace, Dawn Thread, scissors, needle, hoop, pattern, piece; cloth and lace also as
garden goods) and for every gown the dress form in its four stages sew-<gown>, sew-<gown>-m (men): 4 columns of 720 x 1707, every form on the same middle line, foot and height. Usage: build-sewing-art.py [names]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parents[1]; A = R/'scripts/art-source/sewing'; O = R/'src/assets/generated'; ONLY = set(sys.argv[1:]); L = Image.Resampling.LANCZOS
def clean(im): a = np.array(im.convert('RGBA')); a[a[..., 3] < 16] = 0; return Image.fromarray(a)
if not ONLY or 'room' in ONLY: Image.open(A/'room.webp').convert('RGB').save(O/'sew-room.webp', quality=91, method=4)
if not ONLY or 'items' in ONLY:
    sh = clean(Image.open(A/'items.webp')); w, h = sh.width//4, sh.height//2; out = Image.new('RGBA', (4*384, 2*384))
    for i in range(8):
        c = sh.crop((i % 4*w, i//4*h, i % 4*w + w, i//4*h + h)); c = c.crop(c.getbbox()); f = 364/max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), L); out.alpha_composite(c, (i % 4*384 + (384 - c.width)//2, i//4*384 + (384 - c.height)//2))
        if i < 2: c.save(O/f'garden-{("cloth", "lace")[i]}.webp', quality=95, method=4)
    out.save(O/'sew-items.webp', quality=95, method=4)
for p in sorted(A.glob('*.webp')):
    if p.stem in ('room', 'items') or ONLY and p.stem not in ONLY: continue
    sh = clean(Image.open(p)); a = np.array(sh)[..., 3] > 40; w = sh.width//4; cells = []
    for i in range(4):
        m = a[:, i*w:(i + 1)*w]; ys = np.where(m.any(1))[0]; foot = m[ys[-1] - 30:ys[-1] + 1].any(0); xs = np.where(foot)[0]; cells.append((i*w + (xs[0] + xs[-1])/2, ys[0], ys[-1]))
    H = max(b - t for _, t, b in cells); f = 1660/H; out = Image.new('RGBA', (4*720, 1707))
    for i, (x, t, b) in enumerate(cells):
        g = 1660/(b - t) if abs((b - t)/H - 1) < .04 else f; c = sh.crop((i*w, 0, (i + 1)*w, sh.height)); c = c.resize((round(c.width*g), round(c.height*g)), L); X = round(360 - (x - i*w)*g); Y = round(1690 - b*g); cell = Image.new('RGBA', (720, 1707)); cell.paste(c, (X, Y)); out.alpha_composite(cell, (i*720, 0))
    out.save(O/f'sew-{p.stem}.webp', quality=92, method=4); print(p.stem, cells)

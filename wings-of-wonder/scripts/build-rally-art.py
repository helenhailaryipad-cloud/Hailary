#!/usr/bin/env python3
"""Sky Rally art (2026-12-20): the shared server boss Aurora Leviathan and its home icon.

Sources (image model, transparent): scripts/art-source/rally/boss.png (1536 x 1024) and icon.png (1024). Writes
src/assets/generated/rally-boss.webp (faint alpha haze cleared, cropped to the figure, full size, q95) and left-rally.webp (512, q95)."""
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'art-source/rally'
OUT = ROOT.parent / 'src/assets/generated'

def clean(name, cut=48):
    a = np.array(Image.open(SRC / name).convert('RGBA'))
    al = a[..., 3].astype(int)
    al[al < cut] = 0
    al = np.clip((al - cut) * 255 // (255 - cut), 0, 255)
    a[..., 3] = al.astype(np.uint8)
    a[al == 0, :3] = 0
    im = Image.fromarray(a)
    box = im.getbbox(); pad = 8
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad)))

boss = clean('boss.png')
boss.save(OUT / 'rally-boss.webp', quality=95, method=6); print('boss', boss.size)
icon = clean('icon.png')
s = max(icon.size); sq = Image.new('RGBA', (s, s)); sq.paste(icon, ((s - icon.width) // 2, (s - icon.height) // 2))
sq.resize((512, 512), Image.LANCZOS).save(OUT / 'left-rally.webp', quality=95, method=6); print('icon', sq.size)
# the page and the fight (2027-01-01): the sky terrace, and the Leviathan in his clouds in three square cells (rest, gathering strength, the strike), clouds on one line; prints his box for CRW_SHEET (crowdfight.js)
t = Image.open(SRC / 'terrace.webp').convert('RGB'); t.save(OUT / 'rally-terrace.webp', quality=88, method=6); print('terrace', t.size, (OUT / 'rally-terrace.webp').stat().st_size // 1024, 'KB')
L = Image.open(SRC / 'levi.webp').convert('RGBA'); a = np.array(L); a[a[..., 3] < 24] = 0; L = Image.fromarray(a); C = 1200; sheet = Image.new('RGBA', (C * 3, C))
for n, (x0, x1, y0, ox) in enumerate([(0, 1400, 0, 0), (0, 1385, 960, 0), (1386, 2880, 960, 1440)]):   # the breath of the strike reaches a little over the seam of its cell
    p = Image.new('RGBA', (1500, 960)); q = L.crop((x0, y0, x1, y0 + 960)); p.alpha_composite(q, (x0 - ox + 60, 0)); b = p.getbbox(); p = p.crop((0, 0, 1500, b[3])); p = p.resize((C, round(p.height * .8)), Image.LANCZOS); sheet.alpha_composite(p, (n * C, C - 10 - p.height))
    if n == 0: q = p.getbbox(); print('CRW_SHEET', [q[0], q[1] + C - 10 - p.height, q[2] - q[0], q[3] - q[1]])
sheet.save(OUT / 'rally-levi.webp', quality=90, method=6); print('levi', (OUT / 'rally-levi.webp').stat().st_size // 1024, 'KB')

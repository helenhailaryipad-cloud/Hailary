"""Pinatas of the Evening Parade (src/pinata.js): art-source/pinata/<set>.webp (3 x 2 sheet of small ones) + <set>-big.webp (the last, big one) -> pinata-<set> (atlas 3 x 2 of 640, hung from the top middle of a cell),
pinata-<set>-big (1100), pinata-sweets (4 x 2 of 180: what flies out). A new holiday set: two pictures in the style of these, its name in SETS, a row in Pinata.sets. Run: python3 scripts/build-pinata-art.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; SRC = R / 'scripts/art-source/pinata'; OUT = R / 'src/assets/generated'; SETS = ['party', 'winter']
def cut(im):   # the pale halo some paintings carry goes, holes inside the toy stay closed
    a = np.array(im.convert('RGBA')).astype(int); al = a[..., 3]; pale = (a[..., :3].min(-1) > 205) & (al < 254); solid = (al >= 200) & ~pale
    lab, n = nd.label(solid); size = nd.sum(solid, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.where(size > 150)[0]); keep = keep | (nd.binary_fill_holes(keep) & (al > 249))
    im = im.convert('RGBA'); im.putalpha(Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))); return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
def put(at, c, x, y, w, h, top):
    k = min(w / c.width, h / c.height); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS); at.paste(c, (x + (w - c.width) // 2, y if top else y + (h - c.height) // 2))
for n in SETS:
    s = Image.open(SRC / f'{n}.webp').convert('RGBA'); w, h = s.width // 3, s.height // 2; at = Image.new('RGBA', (1920, 1280))
    for i in range(6): put(at, cut(s.crop((i % 3 * w, i // 3 * h, i % 3 * w + w, i // 3 * h + h))), i % 3 * 640 + 4, i // 3 * 640 + 2, 632, 636, True)
    at.save(OUT / f'pinata-{n}.webp', quality=90, method=6)
    b = Image.new('RGBA', (1100, 1100)); put(b, cut(Image.open(SRC / f'{n}-big.webp')), 0, 0, 1100, 1100, True); b.save(OUT / f'pinata-{n}-big.webp', quality=90, method=6)
s = Image.open(SRC / 'sweets.webp').convert('RGBA'); w, h = s.width // 4, s.height // 2; at = Image.new('RGBA', (720, 360))
for i in range(8): put(at, cut(s.crop((i % 4 * w, i // 4 * h, i % 4 * w + w, i // 4 * h + h))), i % 4 * 180 + 6, i // 4 * 180 + 6, 168, 168, False)
at.save(OUT / 'pinata-sweets.webp', quality=90, method=6)
for f in sorted(OUT.glob('pinata-*.webp')): print(f.name, Image.open(f).size, f.stat().st_size)

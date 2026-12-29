"""Pinatas of the Evening Parade (src/pinata.js): art-source/pinata/<set>.webp (3 x 2 sheet of small ones) + <set>-torn.webp (the same sheet torn open, exactly in place) + <set>-big.webp (the last, big one, whole) + <set>-broken.webp (the same picture torn open, exactly in place) -> pinata-<set>, -torn (atlas 3 x 2 of 640, hung from the top middle of a cell),
pinata-<set>-big and -broken (1100), pinata-sweets (4 x 2 of 180: what flies out). A new holiday set: four pictures in the style of these, its name in SETS, a row in Pinata.sets. Run: python3 scripts/build-pinata-art.py [set]"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; SRC = R / 'scripts/art-source/pinata'; OUT = R / 'src/assets/generated'; SETS = ['party', 'winter']
def cut(im, solo=False, box=None):   # solo = one toy only, no bits of the neighbours in the sheet; the pale halo some paintings carry goes, holes inside the toy stay closed
    a = np.array(im.convert('RGBA')).astype(int); al = a[..., 3]; pale = (a[..., :3].min(-1) > 205) & (al < 254); solid = (al >= 200) & ~pale
    lab, n = nd.label(solid); size = np.bincount(lab.ravel()); size[0] = 0; keep = lab == size.argmax() if solo else (size > 150)[lab]; keep = keep | (nd.binary_fill_holes(keep) & (al > 249))
    im = im.convert('RGBA'); im.putalpha(Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))); box = box or im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); return im.crop(box), box   # box = where it lies in its cell: the torn one is cut the same way
HOME = {'party': 'abcde', 'winter': 'ghijk'}   # the same toys as decorations for her home (Yard.sets.paper): yard-f-paper<a-l>; f, l = the two big ones; the little deer hangs only at the parade
def home(c, k): c = c.copy(); c.thumbnail((620, 620), Image.LANCZOS); c.save(OUT / f'yard-f-paper{k}.webp', quality=90, method=6)
def put(at, c, x, y, w, h, top):
    k = min(w / c.width, h / c.height); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS); at.paste(c, (x + (w - c.width) // 2, y if top else y + (h - c.height) // 2))
for n in sys.argv[1:] or SETS:
    s, tn = (Image.open(SRC / f'{n}{q}.webp').convert('RGBA') for q in ('', '-torn')); w, h = s.width // 3, s.height // 2; at, bt = Image.new('RGBA', (1920, 1280)), Image.new('RGBA', (1920, 1280))
    for i in range(6):
        cell = (i % 3 * w, i // 3 * h, i % 3 * w + w, i // 3 * h + h); one = i < 5 or n != 'party'; c, box = cut(s.crop(cell), one)
        for A, C in ((at, c), (bt, cut(tn.crop(cell), one, box)[0])): put(A, C, i % 3 * 640 + 4, i // 3 * 640 + 2, 632, 636, True)
        if i < 5: home(c, HOME[n][i])
    at.save(OUT / f'pinata-{n}.webp', quality=90, method=6); bt.save(OUT / f'pinata-{n}-torn.webp', quality=90, method=6)
    im = Image.open(SRC / f'{n}-big.webp').convert('RGBA'); home(cut(im)[0], 'fl'[SETS.index(n)]); box = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()   # one box for both, so that the torn one lies exactly over the whole one
    for q in ('big', 'broken'): b = Image.new('RGBA', (1100, 1100)); put(b, Image.open(SRC / f'{n}-{q}.webp').convert('RGBA').crop(box), 0, 0, 1100, 1100, True); b.save(OUT / f'pinata-{n}-{q}.webp', quality=90, method=6)
s = Image.open(SRC / 'sweets.webp').convert('RGBA'); w, h = s.width // 4, s.height // 2; at = Image.new('RGBA', (720, 360))
for i in range(8): put(at, cut(s.crop((i % 4 * w, i // 4 * h, i % 4 * w + w, i // 4 * h + h)))[0], i % 4 * 180 + 6, i // 4 * 180 + 6, 168, 168, False)
at.save(OUT / 'pinata-sweets.webp', quality=90, method=6)
for f in sorted(OUT.glob('pinata-*.webp')): print(f.name, Image.open(f).size, f.stat().st_size)

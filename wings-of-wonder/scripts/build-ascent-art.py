#!/usr/bin/env python3
"""Ascent rooms art (2026-12-07, image model, sources in art-source/ascent/): Starcrown, Primal Heart, Spirit Lantern,
Astral Grimoire, Zodiac Wheel (src/ascent.js).
- <room>-<look>.webp (1024 px, transparent) -> assets/generated/ascent-<room>-<look>.webp (trimmed, full size, q95) and bag
  icons art-source/forge/<prefix><Look>.webp for the copy items (every look but the basic one),
- <room>-items.webp (essence + three feeds in a row, order ITEMS) -> art-source/forge/<prefix><Item>.webp,
- <room>-skills.webp (five round skills) -> assets/generated/ascent-<room>-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-ascent-art.py
"""
import subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/ascent', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def split(im, n):
    cs = columns(im, n)
    while len(cs) < n:   # two objects touch: cut the widest at its thinnest column near the middle
        i = max(range(len(cs)), key=lambda k: cs[k].width); c = cs[i]; a = c.getchannel('A'); w = c.width
        x = min(range(w // 3, 2 * w // 3), key=lambda x: sum(1 for y in range(c.height) if a.getpixel((x, y)) > 20))
        cs[i:i+1] = [trim(c.crop((0, 0, x, c.height))), trim(c.crop((x, 0, w, c.height)))]
    return cs
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ROOMS = {   # prefix, basic look, copy looks, item order in <room>-items (left to right)
    'crown': ('cr', 'gilded', ['thornrose', 'frostspire', 'phoenix', 'abyssal', 'tenstars'], ['Essence', 'Sun', 'Moon', 'Royal']),
    'heart': ('ph', 'pebble', ['ember', 'tide', 'thunder', 'verdant', 'fourwinds'], ['Essence', 'Ember', 'Tide', 'Prism']),
    'lantern': ('ln', 'paper', ['lotus', 'frost', 'sunbird', 'ghostfire', 'thousand'], ['Essence', 'Wisp', 'Wick', 'Soul']),
    'tome': ('gm', 'primer', ['verdant', 'tidebound', 'ember', 'void', 'stars'], ['Essence', 'Page', 'Seal', 'Chapter']),
    'zodiac': ('zd', 'bronze', ['aries', 'pisces', 'leo', 'scorpio', 'twelve'], ['Essence', 'Star', 'Moon', 'Sun']),
}
icons = []
for room, (p, basic, looks, items) in ROOMS.items():
    for k in [basic, *looks]:
        im = trim(Image.open(SRC/f'{room}-{k}.webp').convert('RGBA'))
        im.save(OUT/f'ascent-{room}-{k}.webp', quality=95, method=6); print(f'ascent-{room}-{k}', im.size)
        if k != basic: im.save(FORGE/f'{p}{k.capitalize()}.webp', quality=95); icons.append(p + k.capitalize())
    for name, im in zip(items, split(Image.open(SRC/f'{room}-items.webp').convert('RGBA'), 4)):
        im.save(FORGE/f'{p}{name}.webp', quality=95); icons.append(p + name); print(p + name, im.size)
    T = 256; atlas = Image.new('RGBA', (T*5, T))
    sk = Image.open(SRC/f'{room}-skills.webp').convert('RGBA'); cols = columns(sk, 5)
    if len(cols) < 5:   # discs touch (crown, zodiac): five equal discs in a row, cut the row in five (2026-12-15: they came out as one big disc + a tiny strip)
        b = sk.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox(); w = (b[2] - b[0]) / 5
        cols = [trim(sk.crop((round(b[0] + k*w), b[1], round(b[0] + (k+1)*w), b[3]))) for k in range(5)]
    for i, c in enumerate(cols):
        f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
        atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
    atlas.save(OUT/f'ascent-{room}-skills.webp', quality=95, method=6); print(f'ascent-{room}-skills', atlas.size)
only = sys.argv[1:]   # optional: rebuild only these bag icons
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *(only or icons)], check=True)

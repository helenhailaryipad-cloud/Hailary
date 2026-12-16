#!/usr/bin/env python3
"""Hallowed Bow room art (2026-12-06, image model, sources in art-source/holyweapon/):
- six bows grove / verdant / lily / magma / void / cinder (1024 px, transparent) -> assets/generated/holyweapon-<id>.webp
  (trimmed, full resolution, q95) and bag icons art-source/forge/hw<Id>.webp for the five copy items,
- items.webp (essence + three emblems in a row) -> art-source/forge/hwEssence|hwSilver|hwSeraph|hwMoon.webp,
- skills.webp (five round skills) -> assets/generated/holyweapon-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-holyweapon-art.py
"""
import importlib.util, subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/holyweapon', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
def dehaze(im):   # the image model sometimes leaves a faint whitish square haze: fade weak, colourless alpha, and drop weak alpha far from the weapon
    import numpy as np
    from PIL import ImageFilter
    a = np.array(im).astype(np.float32); al = a[..., 3]; mx = a[..., :3].max(2); mn = a[..., :3].min(2); sat = (mx - mn) / np.maximum(mx, 1)
    weak = al < 130; al = np.where(weak, al * np.clip(sat / .18, 0, 1), al)
    small = Image.fromarray(((al > 180) * 255).astype('uint8')).resize((im.width // 4, im.height // 4)).filter(ImageFilter.MaxFilter(19)).resize(im.size)
    al = np.where((np.array(small) == 0) & (al < 120), 0, al); out = im.copy(); out.putalpha(Image.fromarray(al.clip(0, 255).astype('uint8'))); return out
ITEM = {'verdant': 'hwVerdant', 'lily': 'hwLily', 'magma': 'hwMagma', 'void': 'hwVoid', 'cinder': 'hwCinder', 'bloom': 'hwBloom', 'dawn': 'hwDawn', 'tide': 'hwTide', 'sunpetal': 'hwSunpetal', 'starlace': 'hwStarlace', 'comet': 'hwComet', 'wyrm': 'hwWyrm', 'prism': 'hwPrism'}
# 2026-12-16: every look also in each painted class's form (<look>-<male|mage|rogue|summ|pal>.webp -> holyweapon-<look>-<art>)
CLASSES = ['male', 'mage', 'rogue', 'summ', 'pal']
for k in ['grove', *ITEM]:
    im = trim(dehaze(Image.open(SRC/f'{k}.webp').convert('RGBA')))
    im.save(OUT/f'holyweapon-{k}.webp', quality=95, method=6); print('holyweapon-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
    for h in CLASSES:
        if (SRC/f'{k}-{h}.webp').exists():
            c = trim(dehaze(Image.open(SRC/f'{k}-{h}.webp').convert('RGBA'))); c.save(OUT/f'holyweapon-{k}-{h}.webp', quality=95, method=6)
for name, im in zip(['hwEssence', 'hwSilver', 'hwSeraph', 'hwMoon'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
def discs(sk, n):   # the round discs nearly touch: centres from the columns that are solid over half the height, a circle each
    import numpy as np
    from PIL import ImageDraw
    al = np.array(sk)[..., 3] > 128; ys = np.where(al.any(1))[0]; h = ys[-1] - ys[0] + 1; cy = (ys[0] + ys[-1]) / 2
    cols = np.where(al.sum(0) > .5 * h)[0]; runs = []; st = cols[0]
    for i in range(1, len(cols)):
        if cols[i] != cols[i-1] + 1: runs.append((st, cols[i-1] + 1)); st = cols[i]
    runs.append((st, cols[-1] + 1)); runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:n])
    out = []; cs = [(x0 + x1) / 2 for x0, x1 in runs]
    for k, cx in enumerate(cs):
        r = min([h / 2] + [abs(cx - o) / 2 - 3 for j, o in enumerate(cs) if j != k])
        m = Image.new('L', sk.size, 0); ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
        c = sk.copy(); c.putalpha(Image.fromarray(np.minimum(np.array(sk.getchannel('A')), np.array(m)))); out.append(trim(c))
    return out
for i, c in enumerate(columns(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'holyweapon-skills.webp', quality=95, method=6); print('holyweapon-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'hwEssence', 'hwSilver', 'hwSeraph', 'hwMoon', *ITEM.values()], check=True)

#!/usr/bin/env python3
"""Soulforge room art (2026-12-06, image model, sources in art-source/soulforge/):
- six relics dawn / key / tome / scepter / lantern / orrery (1024 px, transparent) -> assets/generated/soulforge-<id>.webp
  (trimmed, full resolution, q95) and bag icons art-source/forge/sf<Id>.webp for the five copy items,
- items.webp (essence + three souls in a row) -> art-source/forge/sfEssence|soulKnight|soulShade|soulHoly.webp,
- skills.webp (five round skills) -> assets/generated/soulforge-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-soulforge-art.py
"""
import importlib.util, subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/soulforge', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ITEM = {'key': 'sfKey', 'tome': 'sfTome', 'scepter': 'sfScepter', 'lantern': 'sfLantern', 'orrery': 'sfOrrery', 'twinblade': 'sfTwinblade', 'runewheel': 'sfRunewheel', 'harp': 'sfHarp', 'talon': 'sfTalon', 'helm': 'sfHelm', 'scales': 'sfScales', 'scythe': 'sfScythe'}
for k in ['dawn', *ITEM]:
    im = trim(Image.open(SRC/f'{k}.webp').convert('RGBA'))
    im.save(OUT/f'soulforge-{k}.webp', quality=95, method=6); print('soulforge-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
for name, im in zip(['sfEssence', 'soulKnight', 'soulShade', 'soulHoly'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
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
for i, c in enumerate(discs(Image.open(SRC/'skills.webp').convert('RGBA'), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'soulforge-skills.webp', quality=95, method=6); print('soulforge-skills', atlas.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'sfEssence', 'soulKnight', 'soulShade', 'soulHoly', *ITEM.values()], check=True)

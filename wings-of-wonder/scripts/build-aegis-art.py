#!/usr/bin/env python3
"""Aegis room art (2026-12-06, image model, sources in art-source/aegis/):
- five shields oak / glacier / rose / sunlion / abyss (1024 px, transparent) -> assets/generated/aegis-<id>.webp
  (trimmed, full resolution, q95) and bag icons art-source/forge/ag<Id>.webp for the four copy items,
- items.webp (essence + three elixirs in a row) -> art-source/forge/agEssence|agSun|agDual|agMoon.webp,
- skills.webp (five round skills) -> assets/generated/aegis-skills.webp (5 x 1 of 256 px),
then build-forge-art.py for the bag icons.
    python3 scripts/build-aegis-art.py
"""
import importlib.util, subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/aegis', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]   # reuse columns() only
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
ITEM = {'glacier': 'agGlacier', 'rose': 'agRose', 'sunlion': 'agSunlion', 'abyss': 'agAbyss', 'wildhorn': 'agWildhorn', 'arcforge': 'agArcforge', 'seraph': 'agSeraph', 'dragon': 'agDragon'}
for k in ['oak', *ITEM]:
    im = trim(Image.open(SRC/f'{k}.webp').convert('RGBA'))
    im.save(OUT/f'aegis-{k}.webp', quality=95, method=6); print('aegis-' + k, im.size)
    if k in ITEM: im.save(FORGE/f'{ITEM[k]}.webp', quality=95)
for name, im in zip(['agEssence', 'agSun', 'agDual', 'agMoon'], columns(Image.open(SRC/'items.webp').convert('RGBA'), 4)):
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
atlas.save(OUT/'aegis-skills.webp', quality=95, method=6); print('aegis-skills', atlas.size)
# Shield Skills (2026-12-06, 12 book skills): bskills1/2.webp are 3 x 2 grids of round discs -> aegis-bskills (12 x 1 of 256 px)
bs = Image.new('RGBA', (T*12, T))
for j, nm in enumerate(['bskills1', 'bskills2']):
    sh = Image.open(SRC/f'{nm}.webp').convert('RGBA'); cw, ch = sh.width // 3, sh.height // 2
    for r in range(2):
        for c3 in range(3):
            c = trim(sh.crop((c3*cw, r*ch, (c3+1)*cw, (r+1)*ch))); f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
            i = j*6 + r*3 + c3; bs.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
bs.save(OUT/'aegis-bskills.webp', quality=95, method=6); print('aegis-bskills', bs.size)
for name, im in zip(['agTome1', 'agTome2', 'agTome3', 'agTome4'], columns(Image.open(SRC/'tomes.webp').convert('RGBA'), 4)):
    im.save(FORGE/f'{name}.webp', quality=95); print(name, im.size)
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), 'agEssence', 'agSun', 'agDual', 'agMoon', 'agTome1', 'agTome2', 'agTome3', 'agTome4', *ITEM.values()], check=True)
# Ranking Rush event background (rankrush.js): arena painting 1024 x 1536
Image.open(SRC/'rush-bg.webp').convert('RGB').save(OUT/'rush-bg.webp', quality=93, method=6); print('rush-bg')

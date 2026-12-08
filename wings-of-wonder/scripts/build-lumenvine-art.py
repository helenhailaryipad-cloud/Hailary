#!/usr/bin/env python3
"""Lumenvine room art (2026-12-08, image model, sources in art-source/lumenvine/):
- items.png (three nectars + three blossoms in a row, transparent; the glow haze is cut) -> art-source/forge/vnDew|vnBloom|vnSun|vnThorn|vnRose|vnLight.webp,
- skills.png (five round skills) -> assets/generated/lumenvine-skills.webp (5 x 1 of 256 px),
- bud.png (the Dawn Bud icon), bg.png (bright sky meadow with floating islands) -> assets/generated/lumenvine-bg.webp (1024 x 1536 q93),
then build-forge-art.py for the bag icons.
    python3 scripts/build-lumenvine-art.py
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, FORGE = ROOT/'scripts/art-source/lumenvine', ROOT/'src/assets/generated', ROOT/'scripts/art-source/forge'
src = (ROOT/'scripts/build-wingroom-art.py').read_text().split('for name, im in zip')[0]
ns = {'__file__': str(ROOT/'scripts/build-wingroom-art.py')}; exec(src, ns); columns = ns['columns']
def clean(im, lo=70, hi=200):
    """the model leaves a soft glow haze in the alpha: cut it, keep the soft edge of the object itself"""
    a = np.array(im).astype(np.float32); al = np.clip((a[..., 3] - lo) / (hi - lo), 0, 1); a[..., 3] = al * 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
IDS = ['vnDew', 'vnBloom', 'vnSun', 'vnThorn', 'vnRose', 'vnLight']
items = clean(Image.open(SRC/'items.png').convert('RGBA'))
CUTS = [0, 175, 395, 690, 930, 1210, 1536]   # the glows of the three blossoms touch: split by fixed columns
for name, x0, x1 in zip(IDS, CUTS, CUTS[1:]):
    c = items.crop((x0, 0, x1, items.height)); c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    c.save(FORGE/f'{name}.webp', quality=95); print(name, c.size)
# the fourth item (a thorny vine bud) was replaced by a smooth glowing bud: no thorns, no vines in our style
bud = clean(Image.open(SRC/'bud.png').convert('RGBA')); bud = bud.crop(bud.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
bud.save(FORGE/'vnThorn.webp', quality=95); print('vnThorn (bud)', bud.size)
T = 256; atlas = Image.new('RGBA', (T*5, T))
for i, c in enumerate(columns(clean(Image.open(SRC/'skills.png').convert('RGBA')), 5)):
    f = (T - 8) / max(c.size); c = c.resize((round(c.width*f), round(c.height*f)), Image.LANCZOS)
    atlas.alpha_composite(c, (i*T + (T - c.width)//2, (T - c.height)//2))
atlas.save(OUT/'lumenvine-skills.webp', quality=95, method=6); print('lumenvine-skills', atlas.size)
Image.open(SRC/'bg.png').convert('RGB').save(OUT/'lumenvine-bg.webp', quality=93, method=6); print('lumenvine-bg')
subprocess.run([sys.executable, str(ROOT/'scripts/build-forge-art.py'), *IDS], check=True)

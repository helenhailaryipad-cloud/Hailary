#!/usr/bin/env python3
"""The home dock (2026-12-26, owner: "the bottom icons stand as in the other game, not like that"): two open wings with the hero's portrait ring in the middle. dock-tip (wing end) + dock-band (runs on, repeat-x) share one height, dock-ring."""
from pathlib import Path
from PIL import Image
import numpy as np
R = Path(__file__).resolve().parent.parent; O = R / 'src/assets/generated'
im = np.array(Image.open(R / 'scripts/art-source/ui/dock-wing.png').convert('RGBA')); im[im[..., 3] < 24] = 0
top = im[:430].copy(); c = top[..., :3].astype(float); pale = (c.min(-1) > 150)[..., None]; top[..., :3] = np.where(pale, c + (255 - c) * .45, c)   # quiet, lighter feathers: icons stand on them
def low(a):   # the wing end rises less: the 104 rows above the band become 62
    a = Image.fromarray(a); w = a.width; o = Image.new('RGBA', (w, 298)); o.paste(a.crop((0, 0, w, 104)).resize((w, 62), Image.LANCZOS), (0, 0)); o.paste(a.crop((0, 104, w, 340)), (0, 62)); return o
low(top[80:420, 24:480]).resize((240, 298), Image.LANCZOS).save(O / 'dock-tip.webp', quality=95, method=6); low(top[80:420, 480:2300]).save(O / 'dock-band.webp', quality=95, method=6)
ring = Image.fromarray(im[440:]); ring = ring.crop(ring.getchannel('A').getbbox()); print(ring.size); ring.save(O / 'dock-ring.webp', quality=95, method=6)
heart = Image.open(R / 'scripts/art-source/ui/dock-heart.png').convert('RGB'); w = heart.width; m = int(w * .035); d = int(w * .012)   # our winged emerald: the Upgrade Hall in the middle of the wings
heart.crop((m, m - d, w - m, w - m - d)).resize((512, 512), Image.LANCZOS).save(O / 'dock-heart.webp', quality=95, method=6)

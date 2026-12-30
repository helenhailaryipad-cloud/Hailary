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
# The same wings with a plain ivory field (2026-12-29, owner about the feathers: "too much moulding, the words read badly; simply a white field inside"): bottom bar of the rooms (wing-bar)
from scipy import ndimage as nd
for n in ('tip', 'band'):
    a = np.array(Image.open(O / f'dock-{n}.webp').convert('RGBA')).astype(float); c = a[..., :3]; sat = c.max(-1) - c.min(-1)
    gold = nd.binary_opening(sat > 92, iterations=2); lab, k = nd.label(gold); size = nd.sum(gold, lab, range(1, k + 1)); gold = np.isin(lab, 1 + np.flatnonzero(size > 1500))
    gold = nd.binary_closing(np.pad(gold, 12), iterations=8)[12:-12, 12:-12]; yy = np.arange(a.shape[0])[:, None]; flat = np.broadcast_to((yy < 88) | (yy > 261), gold.shape)   # highlights belong to the rim; along the straight part the edge is a straight line
    gold = np.where(np.arange(a.shape[1])[None] > (205 if n == 'tip' else -1), flat, gold)
    keep = np.clip(nd.gaussian_filter(gold.astype(float), 1), 0, 1)[..., None]; y = np.linspace(0, 1, a.shape[0])[:, None, None]
    field = np.array([255, 254, 249.]) * (1 - y) + np.array([252, 245, 228.]) * y; a[..., :3] = c * keep + field * (1 - keep)
    Image.fromarray(a.round().astype('uint8')).save(O / f'dock-{n}-plain.webp', quality=95, method=6)
# The bar's straight piece repeats and is cut anywhere: it is one even column, the tip's own edge, so no seam shows where a wing begins (2026-12-30)
t = np.array(Image.open(O / 'dock-tip-plain.webp').convert('RGBA')).astype(float)[:, -8:-2].mean(1, keepdims=True)
Image.fromarray(np.repeat(t, 1820, 1).round().clip(0, 255).astype('uint8')).save(O / 'dock-band-plain.webp', lossless=True, method=6)

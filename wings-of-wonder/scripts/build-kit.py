#!/usr/bin/env python3
"""The kit of plates (2026-12-29, owner: "a beautiful ground, not white rectangles or ovals; do not paint many different ones, use the same few, fitted in size"): kit-frame (nine-slice, corners KIT_SLICE px), kit-bar (three-slice: the wings of the dock with a plain field). CSS: --kit-frame, --kit-bar, .kit-plate, .kit-tag. Also the three dock pictures in deep colours."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; A = R / 'scripts/art-source/ui'; O = R / 'src/assets/generated'
im = Image.open(A / 'kit-frame.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 16] = 0
h = a[:, :960].astype(float); a = np.concatenate([h, h[:, ::-1]], 1)   # both halves alike
s = a[..., :3].max(-1) - a[..., :3].min(-1); inner = np.zeros(s.shape, bool); inner[165:1755, 165:1755] = True
rim = nd.binary_dilation((s > 60) | (a[..., 3] < 250), iterations=5); lab, k = nd.label(inner & ~rim); big = lab == (1 + np.argmax(nd.sum(np.ones(s.shape), lab, range(1, k + 1))))
f = nd.gaussian_filter(nd.binary_dilation(big, iterations=2).astype(float), 2)[..., None]; a[..., :3] = a[..., :3] * (1 - f) + np.array([254, 250, 240.]) * f
b = Image.fromarray(a.round().astype('uint8')); box = b.getchannel('A').getbbox(); print('box', box); b = b.crop(box).resize((960, 960), Image.LANCZOS); b.save(O / 'kit-frame.webp', quality=95, method=6)
t = Image.open(O / 'dock-tip-plain.webp').convert('RGBA'); m = Image.open(O / 'dock-band-plain.webp').convert('RGBA').crop((0, 0, 400, 298)); o = Image.new('RGBA', (880, 298)); o.paste(t, (0, 0)); o.paste(m, (240, 0)); o.paste(t.transpose(0), (640, 0)); o.save(O / 'kit-bar.webp', quality=95, method=6)
for n in ('pet', 'companion', 'skin'):
    i = Image.open(A / f'dock-{n}.png').convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); w = max(i.size); q = Image.new('RGBA', (int(w * 1.04),) * 2); q.paste(i, ((q.width - i.width) // 2, (q.height - i.height) // 2)); q.resize((384, 384), Image.LANCZOS).save(O / f'hud-{n}.webp', quality=95, method=6)

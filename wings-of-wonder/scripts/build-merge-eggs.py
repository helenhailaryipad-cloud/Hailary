#!/usr/bin/env python3
"""Dragon Merge atlas, 12 steps (2026-12-29: 11 = young dragon, 12 = grown dragon, art-source/merge/dragons.webp).
Eggs 1-7 and the hatching dragon come from the old 4 x 2 sheet (art-source/merge/eggs-v1.webp); Starfire and Rainbow crystal
(art-source/merge/eggs-89.webp, clean edges) are eggs 8 and 9, the hatching dragon is step 10.
Writes merge-eggs.webp (4 x 3 cells of 512), its frames in art-meta.js and prints MERGE_EGG_BODY (generated-art.js)."""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / 'scripts/art-source/merge'; OUT = ROOT / 'src/assets/generated/merge-eggs.webp'
C = 512

old = Image.open(SRC / 'eggs-v1.webp').convert('RGBA'); ow, oh = old.width // 4, old.height // 2
cells = [old.crop(((i % 4) * ow, (i // 4) * oh, (i % 4 + 1) * ow, (i // 4 + 1) * oh)) for i in range(8)]
def pair(name):
    im = Image.open(SRC / name).convert('RGBA'); a = np.array(im); a[a[..., 3] < 20] = 0; im = Image.fromarray(a)
    mid = im.width // 3; w = mid + int((a[:, mid:2 * mid, 3] > 40).sum(0).argmin())  # the empty column between the two
    return [im.crop((0, 0, w, im.height)), im.crop((w, 0, im.width, im.height))]
eggs = cells[:7] + pair('eggs-89.webp') + [cells[7]] + pair('dragons.webp')
sheet = Image.new('RGBA', (C * 4, C * 3), (0, 0, 0, 0)); frames = []
for i, e in enumerate(eggs):
    al = e.getchannel('A'); bb = (al.point(lambda v: 255 if v > 90 else 0) if i in (7, 8, 10, 11) else al).getbbox(); e = e.crop(bb);  # new ones: without their faint light
    s = (C - 16) / max(e.size); e = e.resize((max(1, round(e.width * s)), max(1, round(e.height * s))), Image.LANCZOS)
    x0, y0 = (i % 4) * C + (C - e.width) // 2, (i // 4) * C + (C - e.height) // 2
    sheet.alpha_composite(e, (x0, y0)); frames.append([x0, y0, e.width, e.height])
sheet.save(OUT, 'WEBP', quality=95, method=6)
meta = ROOT / 'src/art-meta.js'; t = meta.read_text()
xs = [f[0] for f in frames]; ys = [f[1] for f in frames]
entry = {'bounds': [min(xs), min(ys), max(f[0] + f[2] for f in frames), max(f[1] + f[3] for f in frames)], 'frames': frames, 'maxFrameHeight': max(f[3] for f in frames)}
t2 = re.sub(r'"merge-eggs": \{.*?"maxFrameHeight": \d+\}', '"merge-eggs": ' + json.dumps(entry), t, count=1, flags=re.S)
assert t2 != t; meta.write_text(t2); print('merge-eggs', sheet.size, frames)
A = np.array(sheet)[..., 3] > 128; body = []
for i in range(len(eggs)):
    x, y = (i % 4) * C, (i // 4) * C; ys2, xs2 = np.nonzero(A[y:y + C, x:x + C]); body.append([round(x + xs2.mean()), round(y + ys2.mean()), round(2 * (len(xs2) / np.pi) ** .5)])
print('MERGE_EGG_BODY=' + json.dumps(body, separators=(',', ':')))

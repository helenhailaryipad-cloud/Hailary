#!/usr/bin/env python3
"""Dragon Merge egg atlas, 10 eggs (2026-12-12, user: "8 eggs is too easy for Emilio, add levels up to 9-10").
Eggs 1-7 and the hatching dragon come from the old 4 x 2 sheet (art-source/merge/eggs-v1.webp); Starfire and Rainbow crystal
(image model, art-source/merge/eggs-new.png, white background) go in as eggs 8 and 9, the hatching dragon becomes egg 10.
Writes merge-eggs.webp (4 x 3 cells of 512) and its frames in art-meta.js."""
import json, re
from collections import deque
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / 'scripts/art-source/merge'; OUT = ROOT / 'src/assets/generated/merge-eggs.webp'
C = 512

def cut_white(im):
    im = im.convert('RGBA'); w, h = im.size; px = im.load(); seen = bytearray(w * h); q = deque()
    for x in range(w): q.extend([(x, 0), (x, h - 1)])
    for y in range(h): q.extend([(0, y), (w - 1, y)])
    while q:
        x, y = q.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[y * w + x]: continue
        r, g, b, a = px[x, y]
        if min(r, g, b) < 225: continue
        seen[y * w + x] = 1; px[x, y] = (r, g, b, 0)
        q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    # soften the edge: pixels next to cleared ones fade by their whiteness
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if seen[y * w + x]: continue
            if seen[y * w + x - 1] or seen[y * w + x + 1] or seen[(y - 1) * w + x] or seen[(y + 1) * w + x]:
                r, g, b, a = px[x, y]; k = (min(r, g, b) - 180) / 75
                if k > 0: px[x, y] = (r, g, b, int(a * max(0, 1 - k)))
    return im

old = Image.open(SRC / 'eggs-v1.webp').convert('RGBA'); ow, oh = old.width // 4, old.height // 2
cells = [old.crop(((i % 4) * ow, (i // 4) * oh, (i % 4 + 1) * ow, (i // 4 + 1) * oh)) for i in range(8)]
new = cut_white(Image.open(SRC / 'eggs-new.png')); nw = new.width // 2
twins = [new.crop((0, 0, nw, new.height)), new.crop((nw, 0, new.width, new.height))]
eggs = cells[:7] + twins + [cells[7]]
sheet = Image.new('RGBA', (C * 4, C * 3), (0, 0, 0, 0)); frames = []
for i, e in enumerate(eggs):
    bb = e.getbbox(); e = e.crop(bb); s = (C - 16) / max(e.size); e = e.resize((max(1, round(e.width * s)), max(1, round(e.height * s))), Image.LANCZOS)
    x0, y0 = (i % 4) * C + (C - e.width) // 2, (i // 4) * C + (C - e.height) // 2
    sheet.alpha_composite(e, (x0, y0)); frames.append([x0, y0, e.width, e.height])
sheet.save(OUT, 'WEBP', quality=95, method=6)
meta = ROOT / 'src/art-meta.js'; t = meta.read_text()
xs = [f[0] for f in frames]; ys = [f[1] for f in frames]
entry = {'bounds': [min(xs), min(ys), max(f[0] + f[2] for f in frames), max(f[1] + f[3] for f in frames)], 'frames': frames, 'maxFrameHeight': max(f[3] for f in frames)}
t2 = re.sub(r'"merge-eggs": \{.*?"maxFrameHeight": \d+\}', '"merge-eggs": ' + json.dumps(entry), t, count=1, flags=re.S)
assert t2 != t; meta.write_text(t2); print('merge-eggs', sheet.size, frames)

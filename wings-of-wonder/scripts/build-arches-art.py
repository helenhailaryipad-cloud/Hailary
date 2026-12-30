#!/usr/bin/env python3
"""The hall of portals (arches.js): the floor chh-arches.webp and, below it in the SAME file (the artifact has no free file place), the round gates that look at the middle.
art-source/realms/arc-side-open / -shut.webp (right half = the gate strongly turned), arc-mid-open / -shut.webp (half turned), portal alight / door closed; arc-galaxy.webp = the light in it.
Cells under the painting: s | S = side frame with a hole, its door; m | M = the half turned one; g = galaxy 512. Writes ARC_ART into src/arches.js: place and size of the cells, the outline of the hole."""
import json, re
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np, cv2
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT / 'scripts/art-source/realms'; OUT = ROOT / 'src/assets/generated/chh-arches.webp'
floor = ImageEnhance.Color(Image.open(SRC / 'chh-arches.webp').convert('RGB')).enhance(1); W, H = floor.size; art = {}   # a watercolour since 2026-12-30 (the finely drawn floor = chh-arches-fine.webp)
def gate(name, box, Z):
    op, sh = (Image.open(SRC / f'arc-{name}-{k}.webp').convert('RGBA').crop(box) for k in ('open', 'shut')); A, B = np.array(op).astype(int), np.array(sh).astype(int)
    A[A[..., 3] < 70, 3] = 0; l, n = nd.label(A[..., 3] > 0); s = nd.sum(A[..., 3] > 0, l, range(n + 1)); A[s[l] < 400] = 0   # the model's haze around the gate
    # the hole: where the open gate is blue light and the closed one is wood
    d = np.abs(A[..., :3] - B[..., :3]).max(2); m = (d > 55) & (A[..., 3] > 200) & (A[..., 2] - A[..., 1] > 12); m = nd.binary_opening(nd.binary_closing(m, iterations=6), iterations=10)
    l, n = nd.label(m); q = nd.binary_fill_holes(l == 1 + int(np.argmax(nd.sum(m, l, range(1, n + 1)))))
    ys, xs = np.where(A[..., 3] > 0); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), xs.max() + 3, ys.max() + 3
    blur = lambda a, r: np.array(Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255
    fr = A.copy(); fr[..., 3] = (fr[..., 3] * np.clip(1.15 - 1.3 * blur(q, 2.5), 0, 1)).astype(int)
    dr = B.copy(); dr[..., 3] = (dr[..., 3] * blur(nd.binary_dilation(q, iterations=9), 3)).astype(int)   # a little wider than the hole: laid over the frame it covers the lit rim
    size = (round((x1 - x0) * Z), round((y1 - y0) * Z)); c = max(cv2.findContours(q.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]; c = c[::max(1, len(c) // 72)]; mid = c.mean(0); c = mid + (c - mid) * 1.02
    art[name[0]] = {'w': size[0], 'h': size[1], 'hole': [[round(float((p[0] - x0) / (x1 - x0)), 3), round(float((p[1] - y0) / (y1 - y0)), 3)] for p in c]}
    return [Image.fromarray(k.astype('uint8')).crop((x0, y0, x1, y1)).resize(size, Image.LANCZOS) for k in (fr, dr)]
s, S = gate('side', (1600, 0, 2880, 1920), .5); m, M = gate('mid', (0, 0, 1536, 1536), .46); gal = Image.open(SRC / 'arc-galaxy.webp').convert('RGBA').resize((512, 512), Image.LANCZOS)
rows = [[('m', m), ('M', M)], [('s', s), ('S', S), ('g', gal)]]; full = Image.new('RGBA', (W, H + 8 + sum(8 + max(c.height for _, c in r) for r in rows))); full.paste(floor, (0, 0)); y = H + 8
for r in rows:
    x = 8
    for k, c in r: full.paste(c, (x, y)); art.setdefault('at', {})[k] = [x, y]; x += c.width + 8
    assert x <= W + 8, x; y += max(c.height for _, c in r) + 8
art['tall'] = round(full.height / H, 5); full.save(OUT, quality=90, method=6); print(full.size, OUT.stat().st_size, art['at'], [(art[k]['w'], art[k]['h']) for k in 'sm'])
f = ROOT / 'src/arches.js'; t = f.read_text(); f.write_text(re.sub(r"const ARC_ART = .*?;", lambda _: 'const ARC_ART = ' + json.dumps(art, separators=(',', ':')) + ';', t, count=1))

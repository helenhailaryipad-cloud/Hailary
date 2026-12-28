#!/usr/bin/env python3
"""The hall of arches (arches.js): the floor chh-arches.webp and, below it in the SAME file (the artifact has no free file place), the gates.
art-source/realms/arc<A|B>-open.webp / -shut.webp = one gate from the front (left half) and turned (right half), portal alight / door closed; arc-galaxy.webp = the light in it.
Cells under the painting (y from 2880): frame with a hole, front | turned; door, front | turned; galaxy 512. Writes ARC_ART into src/arches.js: [x, y, w, h] of the cells, the point where one steps out, the outline of the hole."""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np, cv2
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT / 'scripts/art-source/realms'; V = sys.argv[1] if len(sys.argv) > 1 else 'B'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'src/assets/generated/chh-arches.webp'
floor = ImageEnhance.Color(Image.open(SRC / 'chh-arches.webp').convert('RGB')).enhance(.74); W, H = floor.size
op, sh = (Image.open(SRC / f'arc{V}-{k}.webp').convert('RGBA') for k in ('open', 'shut')); A, B = np.array(op).astype(int), np.array(sh).astype(int)
A[A[..., 3] < 70, 3] = 0   # the model's haze around the gates
def tidy(a):
    l, n = nd.label(a[..., 3] > 0); s = nd.sum(a[..., 3] > 0, l, range(n + 1)); a[s[l] < 400] = 0; return a
A = tidy(A)
# the hole: where the open gate is blue light and the closed one is wood
d = np.abs(A[..., :3] - B[..., :3]).max(2); m = (d > 55) & (A[..., 3] > 200) & (A[..., 2] - A[..., 1] > 12); m = nd.binary_opening(nd.binary_closing(m, iterations=6), iterations=10)
l, n = nd.label(m); s = nd.sum(m, l, range(1, n + 1)); holes = sorted((nd.binary_fill_holes(l == i + 1) for i in np.argsort(s)[-2:]), key=lambda q: np.where(q)[1].mean())
cells, art, x, tall = [], {'v': V}, 8, 0; Z = .5; cut = 1600 if V == 'A' else 1650
for i, q in enumerate(holes):
    al = np.zeros(q.shape, bool); al[:, (0 if i == 0 else cut):(cut if i == 0 else None)] = True; al &= A[..., 3] > 0; ys, xs = np.where(al); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3; x0, y0 = max(0, x0), max(0, y0)
    soft = np.array(Image.fromarray((q * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.5))) / 255
    fr = A.copy(); fr[..., 3] = (fr[..., 3] * np.clip(1.15 - 1.3 * soft, 0, 1)).astype(int); dr = B.copy(); big = np.array(Image.fromarray((nd.binary_dilation(q, iterations=9) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))) / 255; dr[..., 3] = (dr[..., 3] * big).astype(int)   # a little wider than the hole: laid over the frame it covers the lit rim
    size = (round((x1 - x0) * Z), round((y1 - y0) * Z)); c = max(cv2.findContours(q.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]; c = c[::max(1, len(c) // 72)]; mid = c.mean(0); c = mid + (c - mid) * 1.02
    pts = [[round(float((p[0] - x0) / (x1 - x0)), 3), round(float((p[1] - y0) / (y1 - y0)), 3)] for p in c]
    cells += [(Image.fromarray(k.astype('uint8')).crop((x0, y0, x1, y1)).resize(size, Image.LANCZOS)) for k in (fr, dr)]; art['fs'[i]] = {'w': size[0], 'h': size[1], 'hole': pts}
gal = Image.open(SRC / 'arc-galaxy.webp').convert('RGBA').resize((512, 512), Image.LANCZOS)
row1 = [('f', cells[0]), ('F', cells[1])]; row2 = [('s', cells[2]), ('S', cells[3]), ('g', gal)]; y = H + 8; full = Image.new('RGBA', (W, H + 16 + 8 + max(c.height for _, c in row1) + max(c.height for _, c in row2))); full.paste(floor, (0, 0))
for row in (row1, row2):
    x = 8
    for k, c in row: full.paste(c, (x, y)); art.setdefault('at', {})[k] = [x, y]; x += c.width + 8
    assert x <= W + 8, x; y += max(c.height for _, c in row) + 8
art['tall'] = round(full.height / H, 5); full.save(OUT, quality=90, method=6); print(full.size, OUT.stat().st_size, art['at'], [(art[k]['w'], art[k]['h']) for k in 'fs'])
js = json.dumps(art, separators=(',', ':'))
if len(sys.argv) > 3: Path(sys.argv[3]).write_text(js)
else: f = ROOT / 'src/arches.js'; t = f.read_text(); f.write_text(re.sub(r"const ARC_ART = .*?;", lambda _: 'const ARC_ART = ' + js + ';', t, count=1))

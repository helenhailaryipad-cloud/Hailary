#!/usr/bin/env python3
"""Moving hero on the home screen (2026-12-24). Painted animation sheets -> atlases of 4 x 4 frames.

Sources scripts/art-source/move/<look>-{run,run-mid,fly}.png: 2880 x 1920, 4 x 2 frames on flat light grey, facing right, no wings, no weapon
(image model, reference = the composed look; run-mid = the frames halfway between those of run).
  run: the 8 frames and their 8 in-betweens in turn = 16 frames; fly: 8 frames + 8 in-betweens by optical flow (small changes only).
Every frame is shifted so her face stays on one spot sideways; ups and downs stay as painted. Output src/assets/generated/move-<look>-{run,fly}.webp and the
table MOVE_META in src/live.js: look -> {run|fly: [cell w, cell h, face x, ground y, [head dy per frame]]} in pixels of the atlas.
Needs opencv-python-headless and scipy.     python3 scripts/build-move.py grove [...]
"""
import importlib.util, json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

SRC, OUT, JS, K = Path('scripts/art-source/move'), Path('src/assets/generated'), Path('src/live.js'), .8
sp = importlib.util.spec_from_file_location('d2', 'scripts/build-defense-v2.py'); d2 = importlib.util.module_from_spec(sp); sp.loader.exec_module(d2)
CW, CH, FACE = 720, 960, {'run': (450, 75, 120, 140), 'fly': (450, 165, 120, 140)}


def cells(path):
    a = d2.matte(np.array(Image.open(path).convert('RGB')), pocket=120).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    out = []
    for i in range(8):
        c = a[CH * (i // 4):CH * (i // 4 + 1), CW * (i % 4):CW * (i % 4 + 1)].copy(); lab, n = d2.nd.label(c[..., 3] > 25)   # only her: no slivers of a neighbour cell
        if n > 1: s = d2.nd.sum(np.ones_like(lab), lab, range(1, n + 1)); c[np.isin(lab, np.where(s < s.max() * .004)[0] + 1)] = 0
        out.append(c)
    return out


def gray(c): return cv2.cvtColor(np.clip(c[..., :3] + (255 - c[..., 3:]) * .5, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)


def align(fr, kind):
    x, y, w, h = FACE[kind]; t = gray(fr[0])[y:y + h, x:x + w]; out, dys = [], []
    for c in fr:
        _, v, _, (lx, ly) = cv2.minMaxLoc(cv2.matchTemplate(gray(c)[:480], t, cv2.TM_CCOEFF_NORMED)); print(kind, len(out), round(v, 2), lx - x, ly - y)
        out.append(cv2.warpAffine(c, np.float32([[1, 0, x - lx], [0, 1, 0]]), (CW, CH))); dys.append(ly - y)
    return out, dys


def between(a, b, t=.5):
    D = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(1); D.setPatchSize(12); ga, gb = gray(a), gray(b); f, r = D.calc(ga, gb, None), D.calc(gb, ga, None)
    gx, gy = np.meshgrid(np.arange(CW, dtype=np.float32), np.arange(CH, dtype=np.float32)); p, q = -(1 - t) * t * f + t * t * r, (1 - t) ** 2 * f - t * (1 - t) * r
    return cv2.remap(a, gx + p[..., 0], gy + p[..., 1], cv2.INTER_LINEAR) * (1 - t) + cv2.remap(b, gx + q[..., 0], gy + q[..., 1], cv2.INTER_LINEAR) * t


def build(look):
    meta = {}
    for kind in ('run', 'fly'):
        fr = cells(SRC / f'{look}-{kind}.png')
        if kind == 'run': mid = cells(SRC / f'{look}-run-mid.png'); fr, dys = align([x for p in zip(fr, mid) for x in p], kind)
        else: fr, dys = align(fr, kind); fr = [x for i in range(8) for x in (fr[i], between(fr[i], fr[(i + 1) % 8]))]; dys = [v for i in range(8) for v in (dys[i], (dys[i] + dys[(i + 1) % 8]) / 2)]
        al = np.max([c[..., 3] for c in fr], 0) > 20; ys, xs = np.where(al); x0, x1, y0, y1 = max(0, xs.min() - 6), min(CW, xs.max() + 7), max(0, ys.min() - 6), min(CH, ys.max() + 7)
        w, h = round((x1 - x0) * K), round((y1 - y0) * K); sheet = np.zeros((h * 4, w * 4, 4), np.float32)
        for i, c in enumerate(fr): sheet[h * (i // 4):h * (i // 4 + 1), w * (i % 4):w * (i % 4 + 1)] = cv2.resize(c[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA)
        k = np.maximum(sheet[..., 3:], 1) / 255; sheet[..., :3] = np.where(sheet[..., 3:] > 0, sheet[..., :3] / k, 0); Image.fromarray(sheet.clip(0, 255).astype(np.uint8)).save(OUT / f'move-{look}-{kind}.webp', quality=95, method=6)
        fx, fy, fw, fh = FACE[kind]; meta[kind] = [w, h, round((fx + fw / 2 - x0) * K), round(((ys.max() if kind == 'run' else fy + fh / 2) - y0) * K), [round(v * K) for v in dys], round((fy + fh / 2 - y0) * K)]
        print(look, kind, w, h, meta[kind])
    s = JS.read_text(); m = re.search(r'const MOVE_META = (\{.*?\});', s); old = json.loads(m[1]); old[look] = meta; JS.write_text(s[:m.start(1)] + json.dumps(old, separators=(',', ':')) + s[m.end(1):])


for look in sys.argv[1:] or ['grove']: build(look)

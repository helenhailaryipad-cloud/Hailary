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


def cells_wide(path):
    """A mount fills its cell to the edge and beyond: every connected bit goes to the cell holding its middle."""
    a = d2.matte(np.array(Image.open(path).convert('RGB')), pocket=120).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; P = 120; lab, n = d2.nd.label(a[..., 3] > 25, structure=np.ones((3, 3)))
    size = d2.nd.sum(np.ones_like(lab), lab, range(1, n + 1)); mid = d2.nd.center_of_mass(np.ones_like(lab), lab, range(1, n + 1)); big = np.pad(a, ((P, P), (P, P), (0, 0))); bl = np.pad(lab, P); out = []
    for i in range(8):
        x, y = CW * (i % 4), CH * (i // 4); mine = [k + 1 for k in range(n) if size[k] > 60 and x <= mid[k][1] < x + CW and y <= mid[k][0] < y + CH]; c = big[y:y + CH + 2 * P, x:x + CW + 2 * P].copy(); m = np.isin(bl[y:y + CH + 2 * P, x:x + CW + 2 * P], mine)
        c[~cv2.dilate(m.astype(np.uint8), np.ones((3, 3))).astype(bool)] = 0; out.append(c)
    return out


def mount(name):
    """A mount's run: 16 frames + how the saddle of the standing picture (1024 x 936, male/ride/empty-<mount>) lies in each frame: [a, b, x, y] = the picture is scaled
    and turned by (a, b; -b, a) and moved to x, y (pixels of the atlas cell), so any rider painted on the standing mount sits in the running saddle."""
    fr = [x for p in zip(cells_wide(SRC / f'{name}-run.png'), cells_wide(SRC / f'{name}-run-mid.png')) for x in p]
    im = Image.open(f'scripts/art-source/fitting-control/male/ride/empty-{MOUNTS[name]}.webp').convert('RGBA'); print(im.size); b = np.array(im).astype(np.float32); b[..., :3] *= b[..., 3:] / 255
    sift = cv2.SIFT_create(4000, contrastThreshold=.01); gb = gray(b); mask = np.zeros(gb.shape, np.uint8); x0, y0, x1, y1 = SADDLE[name]; mask[y0:y1, x0:x1] = 255; kb, db = sift.detectAndCompute(gb, mask); at = []
    for i, c in enumerate(fr):
        kf, df = sift.detectAndCompute(gray(c), None); ms = [m for m, o in cv2.BFMatcher().knnMatch(db, df, k=2) if m.distance < .8 * o.distance]
        A, ok = cv2.estimateAffinePartial2D(np.float32([kb[m.queryIdx].pt for m in ms]), np.float32([kf[m.trainIdx].pt for m in ms]), ransacReprojThreshold=9); s = np.hypot(A[0, 0], A[1, 0]); print(name, i, len(ms), int(ok.sum()), 'scale %.3f turn %.1f at %.0f %.0f' % (s, np.degrees(np.arctan2(A[1, 0], A[0, 0])), A[0, 2], A[1, 2])); at.append(A)
    return fr, at


MOUNTS, SADDLE, SEAT, KM = {'tabby': 'silver-tabby'}, {'tabby': (180, 330, 760, 800)}, {'tabby': (440, 560)}, .8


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


def build_mount(name):
    """Cut the common box, scale by KM, and store per frame [turn (deg), x, y] of the seat (SEAT in the standing picture, 1024 x 1024) + one scale; the turn is smoothed over the loop."""
    fr, at = mount(name); sx, sy = SEAT[name]; sc = float(np.median([np.hypot(A[0, 0], A[1, 0]) for A in at])); turn = [np.degrees(np.arctan2(A[1, 0], A[0, 0])) for A in at]; pt = [A @ np.float32([sx, sy, 1]) for A in at]
    turn = [(turn[i - 1] + 2 * turn[i] + turn[(i + 1) % 16]) / 4 for i in range(16)]; X = float(np.mean([p[0] for p in pt])); fr = [cv2.warpAffine(c, np.float32([[1, 0, X - q[0]], [0, 1, 0]]), (c.shape[1], c.shape[0])) for c, q in zip(fr, pt)]   # the seat stays on one line sideways
    al = np.max([c[..., 3] for c in fr], 0) > 20; ys, xs = np.where(al); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 7, ys.min() - 6, ys.max() + 7; x0 = max(x0, 0); y0 = max(y0, 0); w, h = round((x1 - x0) * KM), round((y1 - y0) * KM); sheet = np.zeros((h * 4, w * 4, 4), np.float32)
    for i, c in enumerate(fr): q = cv2.resize(c[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_LINEAR); sheet[h * (i // 4):h * (i // 4 + 1), w * (i % 4):w * (i % 4 + 1)] = q
    k = np.maximum(sheet[..., 3:], 1) / 255; sheet[..., :3] = np.where(sheet[..., 3:] > 0, sheet[..., :3] / k, 0); Image.fromarray(sheet.clip(0, 255).astype(np.uint8)).save(OUT / f'move-{MOUNTS[name]}-run.webp', quality=95, method=6)
    meta = {'run': [w, h, round((X - x0) * KM), round((ys.max() - y0) * KM), round(sc * KM, 4), [sx, sy], [[round(float(a), 1), round(float((q[1] - y0) * KM), 1)] for a, q in zip(turn, pt)]]}; print(meta)
    s = JS.read_text(); m = re.search(r'const MOVE_STEEDS = (\{.*?\});', s); old = json.loads(m[1]); old[MOUNTS[name]] = meta; JS.write_text(s[:m.start(1)] + json.dumps(old, separators=(',', ':')) + s[m.end(1):])


if __name__ == '__main__':
    for look in sys.argv[1:] or ['grove']: (build_mount if look in MOUNTS else build)(look)

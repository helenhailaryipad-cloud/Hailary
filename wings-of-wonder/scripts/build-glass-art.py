#!/usr/bin/env python3
"""Glass Friends (mini game, src/glassfriends.js). Sources: scripts/art-source/pour/.
glass-<n>.webp six glass animals on flat grey -> `glass-f<i>`: two cells side by side, 1 = the glass as light and shade
               (white / dark with alpha, so any colour shines through it), 2 = the silhouette the colours are cut with
alive-<n>.webp  the same six alive (transparent) -> `glass-a<i>`, laid over the glass one by its outline
vases.webp      three vases -> `glass-vases`: 3 x 2 cells, top = glass, bottom = the room inside
props.webp -> glass-shelf, glass-pedestal, glass-rope, glass-signs (3 x 1); bg-wide / bg-tall; cover.
Prints GFR_META (sizes, the vases' lip and inside) which stands in glassfriends.js."""
import json, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; A = R/'scripts/art-source/pour'; O = R/'src/assets/generated'
only = sys.argv[1:]
want = lambda k: not only or k in only
def save(im, name, q=93): im.save(O/f'{name}.webp', quality=q, method=6); print(name, im.size, (O/f'{name}.webp').stat().st_size//1024, 'KB')
def glass(rgb):
    """painting on flat grey -> (RGBA light and shade, filled silhouette)"""
    a = rgb.astype(float); edge = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3)]); g = np.median(edge, 0)
    d = a - g; lum = d.mean(2); sat = a.max(2) - a.min(2)
    hot = np.abs(d).max(2) > 9
    lab, n = nd.label(hot); 
    size = nd.sum(hot, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = size > 60; hot = keep[lab]
    solid = nd.binary_fill_holes(nd.binary_closing(np.pad(hot, 12), iterations=5))[12:-12, 12:-12]
    solid = nd.binary_opening(solid, iterations=2)
    lab, n = nd.label(solid)
    if n > 1: size = nd.sum(solid, lab, range(1, n + 1)); solid = lab == 1 + int(np.argmax(size))
    up = np.clip(lum / (255 - g.mean()), 0, 1); dn = np.clip(-lum / g.mean(), 0, 1)
    al = np.clip(np.maximum(up * 1.12, dn * 1.05) - .02, 0, 1)
    out = np.zeros(a.shape[:2] + (4,)); out[..., :3] = np.where((lum > 0)[..., None], np.clip(a + (255 - a) * .75, 0, 255), a * .35)
    soft = nd.gaussian_filter(solid.astype(float), .8)
    out[..., 3] = al * 255 * np.clip(soft * 1.6, 0, 1)
    return out, soft, sat, g
def box(m, pad=6):
    y, x = np.where(m > .4); return max(0, x.min() - pad), max(0, y.min() - pad), min(m.shape[1], x.max() + pad), min(m.shape[0], y.max() + pad)
meta = {}
CW, CH = 960, 960
def friends(s):
    fm = []; G = np.array(Image.open(A/f'glass-{s+1}.webp').convert('RGB')); L = np.array(Image.open(A/f'alive-{s+1}.webp').convert('RGBA'))
    lab, n = nd.label(nd.binary_dilation(L[..., 3] > 40, iterations=3)); com = nd.center_of_mass(np.ones_like(lab), lab, range(1, n + 1))
    for c in range(6):
        x0, y0 = (c % 3) * CW, (c // 3) * CH; o, m, _, _ = glass(G[y0:y0+CH, x0:x0+CW]); b = box(m)
        o, m = o[b[1]:b[3], b[0]:b[2]], m[b[1]:b[3], b[0]:b[2]]; h, w = m.shape
        sheet = np.zeros((h, w * 2, 4), np.uint8); sheet[:, :w] = np.clip(o, 0, 255); sheet[:, w:, :3] = 255; sheet[:, w:, 3] = np.clip(nd.binary_erosion(m > .5, iterations=3).astype(float) * 255, 0, 255)
        i = s * 6 + c; save(Image.fromarray(sheet, 'RGBA'), f'glass-f{i+1}')
        ids = [k + 1 for k in range(n) if x0 <= com[k][1] < x0 + CW and y0 <= com[k][0] < y0 + CH]
        al = np.isin(lab, ids) & (L[..., 3] > 0); ay = np.where(al.any(1))[0]; ax = np.where(al.any(0))[0]
        cut = L.copy(); cut[~al] = 0; cut = cut[ay[0]:ay[-1]+1, ax[0]:ax[-1]+1]; save(Image.fromarray(cut, 'RGBA'), f'glass-a{i+1}')
        # where the living one lies over the glass one, in shares of the glass box
        gx, gy = x0 + b[0], y0 + b[1]; fm.append([w, h, *[round(float(v), 3) for v in ((ax[0]-gx)/w, (ay[0]-gy)/h, cut.shape[1]/w, cut.shape[0]/h)]])
    return fm
if want('friends'):
    with Pool(4) as p: fm = sum(p.map(friends, range(4)), [])
    meta['f'] = fm
if want('vases'):
    V = np.array(Image.open(A/'vases.webp').convert('RGB')); V = np.pad(V, ((0, 0), (300, 300), (0, 0)), mode='edge'); vm = []
    lab, n = nd.label(nd.binary_closing(np.abs(V.astype(float) - np.median(V[:8].reshape(-1, 3), 0)).max(2) > 9, iterations=5))
    big = sorted([k + 1 for k in range(n) if (lab == k + 1).sum() > 40000], key=lambda k: np.where(lab == k)[1].min())[:3]
    boxes = [(np.where(lab == k)[1].min()-6, np.where(lab == k)[0].min()-6, np.where(lab == k)[1].max()+6, np.where(lab == k)[0].max()+6) for k in big]
    top = min(b[1] for b in boxes); bot = max(b[3] for b in boxes); VH = bot - top; VW = max(b[2]-b[0] for b in boxes)
    sheet = np.zeros((VH * 2, VW * 3, 4), np.uint8)
    for k, b in enumerate(boxes):
        cx = (b[0] + b[2]) // 2; x0 = cx - VW // 2; x1 = x0 + VW; pad = V[top:bot, x0:x1]
        # only this vase
        mask = np.zeros(VW, bool); mask[max(0, b[0]-x0):b[2]-x0] = True; pad = pad.copy(); pad[:, ~mask] = np.median(V[:8].reshape(-1, 3), 0)
        o, m, sat, g = glass(pad)
        gold = nd.gaussian_filter((sat > 62).astype(float), 1); gold = np.clip((gold - .3) * 2.5, 0, 1) * (m > .4)
        o[..., :3] = o[..., :3] * (1 - gold[..., None]) + pad * gold[..., None]; o[..., 3] = np.maximum(o[..., 3], gold * 255)
        # less white over the colours: the thick glass at the bottom hid the lowest one
        yy0 = np.where((m > .5).any(1))[0]; low = np.clip((np.arange(VH) - (yy0[-1] - VH * .26)) / (VH * .1), 0, 1); o[..., 3] = np.where(gold > .3, o[..., 3], o[..., 3] * (.86 - .4 * low)[:, None])
        solid = m > .5; wid = solid.sum(1); rows = np.where(wid > 0)[0]
        goldrow = (sat > 62).sum(1) / np.maximum(1, wid); foot = [y for y in rows if y > rows[-1] - VH * .2 and goldrow[y] > .5]
        base = min(foot) if foot else rows[-1] - int(VH * .035)
        inn = nd.binary_erosion(solid, iterations=9); inn[base - 8:] = False
        # round the inside's bottom a little
        yy, xx = np.where(inn); by = yy.max(); 
        sheet[:VH, k*VW:(k+1)*VW] = np.clip(o, 0, 255); sheet[VH:, k*VW:(k+1)*VW, :3] = 255; sheet[VH:, k*VW:(k+1)*VW, 3] = np.clip(nd.gaussian_filter(inn.astype(float), 1) * 255, 0, 255)
        lipy = rows[0] + int(VH * .045); xs = np.where(solid[lipy])[0]
        vm.append([round(float(v), 3) for v in ((xs.max()+1)/VW, lipy/VH, yy.min()/VH, by/VH, wid.max()/VW)])
    im = Image.fromarray(sheet, 'RGBA'); save(im.resize((VW * 3 // 2, VH), Image.LANCZOS), 'glass-vases', 95); meta['v'] = dict(w=VW, h=VH, k=vm)
if want('props'):
    P = np.array(Image.open(A/'props.webp').convert('RGBA')); lab, n = nd.label(nd.binary_dilation(P[..., 3] > 30, iterations=6)); big = [k + 1 for k in range(n) if (lab == k + 1).sum() > 9000]
    parts = []
    for k in big:
        m = lab == k; y, x = np.where(m & (P[..., 3] > 8)); c = P.copy(); c[~m] = 0; parts.append((x.min(), y.min(), Image.fromarray(c[y.min():y.max()+1, x.min():x.max()+1], 'RGBA')))
    print([(p[0], p[1], p[2].size) for p in parts])
    shelf = max(parts, key=lambda p: p[2].size[0]); rest = sorted([p for p in parts if p is not shelf], key=lambda p: p[0])
    for p, nme in ((shelf, 'glass-shelf'), (rest[0], 'glass-pedestal'), (rest[1], 'glass-rope')): save(p[2], nme); meta[nme[6:]] = list(p[2].size)
    sg = rest[2:5]; w = max(p[2].size[0] for p in sg); h = max(p[2].size[1] for p in sg); a = Image.new('RGBA', (w * 3, h))
    for i, p in enumerate(sg): a.alpha_composite(p[2], (i * w + (w - p[2].size[0]) // 2, (h - p[2].size[1]) // 2))
    save(a, 'glass-signs')
if want('bg'):
    save(Image.open(A/'bg-wide.webp').convert('RGB'), 'glass-bg-wide', 90); save(Image.open(A/'bg-tall.webp').convert('RGB'), 'glass-bg-tall', 90); save(Image.open(A/'cover.webp').convert('RGB'), 'glass-cover', 92)
print('GFR_META', json.dumps(meta, separators=(',', ':'), default=int))

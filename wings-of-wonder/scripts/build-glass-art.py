#!/usr/bin/env python3
"""Glass Friends (mini game, src/glassfriends.js). Sources: scripts/art-source/pour/.
glass-<n>.webp six glass animals on flat grey -> `glass-f<i>`: two cells side by side, 1 = the glass as light and shade
               (white / dark with alpha, so any colour shines through it), 2 = the silhouette the colours are cut with
alive-<n>.webp  the same six alive (transparent) -> `glass-a<i>`, laid over the glass one by its outline
flowers.webp    three flower cups -> `glass-flowers`: 3 x 2 cells, top = glass, bottom = the room inside
bird.webp       the hummingbird, four wing beats -> `glass-bird`: 4 x 1 cells, laid over each other by the tip of the beak
flies-1/2.webp  nine fireflies resting / flying -> `glass-flies`: 9 x 2 cells of 2 x 1.8 body widths, the body in the middle (55% down)
lanterns.webp   -> `glass-lanterns` (3 x 1 cells) and the fourth sign
wings.webp      three golden wing frames, each with four feathers of plain colours -> `glass-wings`: 3 columns (the kinds) x 5 rows: frame, then the feathers from the lowest up in grey
               (128 = the pure colour; the game dyes them), all in one cell with the ring in the middle of its top edge; sign-wing.webp = the fifth sign
garden.webp -> glass-box (window box), glass-leaves, the third sign; props.webp -> glass-pedestal, glass-rope, glass-shelf (the beam of the lanterns), glass-signs (5 x 1); bg-wide / bg-tall; cover.
Prints GFR_META (sizes, the cups' lip and inside, the beak) which stands in glassfriends.js."""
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
if want('flowers'):
    V = np.array(Image.open(A/'flowers.webp').convert('RGB')); V = np.pad(V, ((0, 0), (300, 300), (0, 0)), mode='edge'); vm = []; grey = np.median(V[:8].reshape(-1, 3), 0)
    lab, n = nd.label(nd.binary_closing(np.abs(V.astype(float) - grey).max(2) > 9, iterations=5))
    big = sorted([k + 1 for k in range(n) if (lab == k + 1).sum() > 40000], key=lambda k: np.where(lab == k)[1].min())[:3]
    boxes = [(np.where(lab == k)[1].min()-6, np.where(lab == k)[0].min()-6, np.where(lab == k)[1].max()+6, np.where(lab == k)[0].max()+6) for k in big]
    top = min(b[1] for b in boxes); bot = max(b[3] for b in boxes); VH = bot - top; VW = max(b[2]-b[0] for b in boxes)
    sheet = np.zeros((VH * 2, VW * 3, 4), np.uint8)
    for k, b in enumerate(boxes):
        cx = (b[0] + b[2]) // 2; x0 = cx - VW // 2; x1 = x0 + VW; pad = V[top:bot, x0:x1]
        # only this flower
        mask = np.zeros(VW, bool); mask[max(0, b[0]-x0):b[2]-x0] = True; pad = pad.copy(); pad[:, ~mask] = grey
        o, m, sat, g = glass(pad)
        # gold edge and green calyx stay solid
        gold = nd.gaussian_filter((sat > 62).astype(float), 1); gold = np.clip((gold - .3) * 2.5, 0, 1) * (m > .4)
        o[..., :3] = o[..., :3] * (1 - gold[..., None]) + pad * gold[..., None]; o[..., 3] = np.maximum(o[..., 3], gold * 255)
        solid = m > .5; wid = solid.sum(1); rows = np.where(wid > 0)[0]
        green = ((pad[..., 1].astype(int) - pad[..., 2] > 60) & (pad[..., 1] >= pad[..., 0]) & solid); gy = np.where(green.sum(1) > VW * .06)[0]; gy = gy[gy > rows[-1] - VH * .3]; base = gy.min() + int(VH * .012)
        # less white over the colours: the thick glass at the bottom hid the lowest one
        low = np.clip((np.arange(VH) - (base - VH * .2)) / (VH * .1), 0, 1); o[..., 3] = np.where(gold > .3, o[..., 3], o[..., 3] * (.86 - .4 * low)[:, None])
        inn = nd.binary_erosion(solid, iterations=9); inn[base - 14:] = False; yy, xx = np.where(inn); by = yy.max()
        sheet[:VH, k*VW:(k+1)*VW] = np.clip(o, 0, 255); sheet[VH:, k*VW:(k+1)*VW, :3] = 255; sheet[VH:, k*VW:(k+1)*VW, 3] = np.clip(nd.gaussian_filter(inn.astype(float), 1) * 255, 0, 255)
        # the lip = the outermost point of the rim
        rim = [(np.where(solid[y])[0].max(), y) for y in range(rows[0], rows[0] + int(VH * .22)) if solid[y].any()]; lx, ly = max(rim, key=lambda q: (q[0], -q[1]))
        vm.append([round(float(v), 3) for v in ((lx+1)/VW, ly/VH, yy.min()/VH, by/VH, wid.max()/VW)])
    im = Image.fromarray(sheet, 'RGBA'); save(im, 'glass-flowers', 95); meta['v'] = dict(w=VW, h=VH, k=vm)
def pieces(P, least=9000, grow=6):
    lab, n = nd.label(nd.binary_dilation(P[..., 3] > 30, iterations=grow)); parts = []
    for k in [k + 1 for k in range(n) if (lab == k + 1).sum() > least]:
        m = lab == k; y, x = np.where(m & (P[..., 3] > 8)); c = P.copy(); c[~m] = 0; parts.append((x.min(), y.min(), Image.fromarray(c[y.min():y.max()+1, x.min():x.max()+1], 'RGBA')))
    return parts
if want('bird'):
    P = np.array(Image.open(A/'bird.webp').convert('RGBA')); parts = sorted(pieces(P, 30000), key=lambda p: (p[1] > P.shape[0] / 2 - 200, p[0])); print([(p[0], p[1], p[2].size) for p in parts])
    tips = []
    for p in parts:
        a = np.array(p[2]); dark = (a[..., 3] > 120) & (a[..., :3].max(2) < 130); y, x = np.where(dark); i = int(np.argmax(x * .75 + y * .66 - (np.abs(x - a.shape[1] * .8) > a.shape[1] * .4) * 1e4)); tips.append((x[i], y[i]))
    l = max(t[0] for t in tips); u = max(t[1] for t in tips); r = max(p[2].size[0] - t[0] for p, t in zip(parts, tips)); d = max(p[2].size[1] - t[1] for p, t in zip(parts, tips))
    w, h = l + r + 8, u + d + 8; im = Image.new('RGBA', (w * 4, h))
    for i, (p, t) in enumerate(zip(parts, tips)): im.alpha_composite(p[2], (int(i * w + 4 + l - t[0]), int(4 + u - t[1])))
    save(im.resize((w * 4 // 2, h // 2), Image.LANCZOS), 'glass-bird', 94); meta['bird'] = [w, h, round((l + 4) / w, 3), round((u + 4) / h, 3)]
if want('flies'):
    F = [Image.open(A/f'flies-{k}.webp').convert('RGBA') for k in (1, 2)]; a = np.array(F[0])[..., 3]; D0 = 160; im = Image.new('RGBA', (D0 * 2 * 9, round(D0 * 1.8) * 2))
    for i in range(9):
        x0, y0 = (i % 3) * 960, (i // 3) * 640; y, x = np.where(a[y0:y0+640, x0:x0+960] > 128); bot = y.max(); t = 44; row = x[y == bot - t]; c = row.max() - row.min() + 1; D = (c * c / 4 + t * t) / t; cx, cy = x0 + (row.max() + row.min()) / 2, y0 + bot - D / 2
        for k in (0, 1): im.paste(F[k].crop((round(cx - D), round(cy - D * .99), round(cx + D), round(cy + D * .81))).resize((D0 * 2, round(D0 * 1.8)), Image.LANCZOS), (i * D0 * 2, k * round(D0 * 1.8)))
    save(im, 'glass-flies', 94)
if want('wings'):
    import colorsys
    N = sorted(pieces(np.array(Image.open(A/'wings.webp').convert('RGBA')), 60000), key=lambda p: p[0]); K = .52; out = []; assert len(N) == 3
    for p in N:
        a = np.array(p[2]).astype(float); H, W = a.shape[:2]; mx, mn = a[..., :3].max(2), a[..., :3].min(2); d = np.maximum(mx - mn, 1); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; on = a[..., 3] > 110; clear = on & (mx - mn > 60)
        gold = clear & (hue > 14) & (hue < 56) & (mx > 128) & (r > g * 1.12); gold = nd.binary_closing(gold | on & (mn > 120) & (r > b) & nd.binary_dilation(gold, iterations=18), iterations=3); green = clear & (hue > 68) & (hue < 150); blue = clear & (hue > 185) & (hue < 250); pink = clear & (hue > 290) & (hue < 352)
        yb = np.where(blue)[0].mean(); yy = np.arange(H)[:, None]; seeds = [gold, pink & (yy > yb), blue, green, pink & (yy <= yb)]; lab = np.zeros((H, W), int)
        for i, m in enumerate(seeds):
            m = nd.binary_opening(m, iterations=4 if i == 0 else 2); l, n = nd.label(m); z = nd.sum(m, l, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = z > (400 if i == 0 else 4000); lab[keep[l]] = i + 1
        # thin gold seams between two feathers belong to them, only the outline is the frame
        far = nd.distance_transform_edt(lab != 1) > 5; fl = np.where(lab > 1, lab, 0); fx = nd.distance_transform_edt(fl == 0, return_distances=False, return_indices=True); inner = nd.binary_fill_holes(lab == 1); lab = np.where((lab == 0) & (far | (mx < 120) & (g > r * .8)) & inner, fl[fx[0], fx[1]], lab)
        ix = nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); lab = np.where(a[..., 3] > 6, lab[ix[0], ix[1]], 0)
        top = np.where(on[:int(H * .04)])[1]; ring = (top.min() + top.max()) / 2; out.append((a, lab, ring))
    half = max(max(r, a.shape[1] - r) for a, _, r in out) + 6; H = max(a.shape[0] for a, _, _ in out) + 6; cw, ch = round(half * 2 * K), round(H * K); sheet = Image.new('RGBA', (cw * 3, ch * 5)); wm = []
    for k, (a, lab, ring) in enumerate(out):
        spots = []
        for i in range(5):
            m = nd.gaussian_filter((lab == i + 1).astype(float), .7); c = a.copy(); c[..., 3] *= np.clip(m * 1.5, 0, 1)
            if i:
                lum = a[..., :3] @ np.array([.3, .59, .11]); base = np.median(lum[(lab == i + 1) & (a[..., 3] > 200)]); v = np.where(lum < base, lum / base * 128, 128 + (lum - base) / (255 - base) * 127); c[..., :3] = np.clip(v, 0, 255)[..., None]
                y, x = np.where(lab == i + 1); spots.append([round(float((x.mean() - ring + half) / (half * 2)), 3), round(float(y.mean() / H), 3)])
            full = Image.new('RGBA', (round(half * 2), H)); full.paste(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8), 'RGBA'), (round(half - ring), 0)); sheet.paste(full.resize((cw, ch), Image.LANCZOS), (k * cw, i * ch))
        wm.append(spots)
    save(sheet, 'glass-wings', 95); meta['wing'] = [cw, ch, wm]
if want('props'):
    N = sorted(pieces(np.array(Image.open(A/'lanterns.webp').convert('RGBA'))), key=lambda p: p[0]); lw, lh = max(p[2].size[0] for p in N[:3]), max(p[2].size[1] for p in N[:3]); a = Image.new('RGBA', (lw * 3, lh))
    for i, p in enumerate(N[:3]): a.alpha_composite(p[2], (i * lw + (lw - p[2].size[0]) // 2, 0))
    save(a.resize((lw * 3 * 3 // 4, lh * 3 // 4), Image.LANCZOS), 'glass-lanterns'); meta['lamp'] = [lw, lh]; sign4 = N[3][2]
    parts = sorted(pieces(np.array(Image.open(A/'props.webp').convert('RGBA'))), key=lambda p: p[0]); wide = max(parts, key=lambda p: p[2].size[0]); rest = [p for p in parts if p is not wide]
    G = sorted(pieces(np.array(Image.open(A/'garden.webp').convert('RGBA'))), key=lambda p: -p[2].size[0]); boxp = G[0]; low = sorted([p for p in G[1:] if p[2].size[0] > 300], key=lambda p: p[0]); leaves, sign = low[0], low[1]
    print([(p[0], p[1], p[2].size) for p in G])
    for p, nme in ((boxp, 'glass-box'), (leaves, 'glass-leaves'), (wide, 'glass-shelf'), (rest[0], 'glass-pedestal'), (rest[1], 'glass-rope')): save(p[2], nme); meta[nme[6:]] = list(p[2].size)
    sg = [rest[2][2], rest[3][2]]; w, h, k = 600, 440, 440 / sign[2].size[1]; sg.append(sign[2].resize((round(sign[2].size[0] * k), round(sign[2].size[1] * k)), Image.LANCZOS)); k = 440 / sign4.size[1]; sg.append(sign4.resize((round(sign4.size[0] * k), 440), Image.LANCZOS)); sg.append(max(pieces(np.array(Image.open(A/'sign-wing.webp').convert('RGBA'))), key=lambda p: p[2].size[0])[2]); sg[-1] = sg[-1].resize((round(sg[-1].size[0] * h / sg[-1].size[1]), h), Image.LANCZOS); a = Image.new('RGBA', (w * 5, h))
    for i, p in enumerate(sg): a.alpha_composite(p, (i * w + (w - p.size[0]) // 2, (h - p.size[1]) // 2))
    save(a, 'glass-signs')
if want('bg'):
    save(Image.open(A/'bg-wide.webp').convert('RGB'), 'glass-bg-wide', 90); save(Image.open(A/'bg-tall.webp').convert('RGB'), 'glass-bg-tall', 90); save(Image.open(A/'cover.webp').convert('RGB'), 'glass-cover', 92)
print('GFR_META', json.dumps(meta, separators=(',', ':'), default=int))

#!/usr/bin/env python3
"""The cloth colour of every gown (2026-12-26, dyes): the hue most of the garment layer has, without gold, skin and grey. Printed as DYE_TONES for src/dye.js:
{id: hue} or {id: -1} for a pale / dark / grey gown (it is coloured instead of turned). `sheet(ids, dyes, file)` shows how the same rules as in dye.js look."""
import sys, json
from pathlib import Path
from PIL import Image
import numpy as np, cv2
G = Path(__file__).parent.parent / 'src/assets/generated'
def hd(a, b): return np.abs((a - b + 180) % 360 - 180)
def st(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
def hsv(im):
    a = np.array(im); h = cv2.cvtColor((a[..., :3] / 255).astype('float32'), cv2.COLOR_RGB2HSV); return a, h[..., 0], h[..., 1], h[..., 2]
def tone(im):
    a, H, Sa, V = hsv(im); op = a[..., 3] > 120; n = op.sum(); m = op & (Sa > .2) & (V > .12) & ~((H > 28) & (H < 58) & (Sa > .3)) & ~((H > 6) & (H < 28) & (V > .72) & (Sa < .6))
    w = np.histogram(H[m], 72, (0, 360))[0].astype(float); w = w + np.roll(w, 1) + np.roll(w, -1) + .5 * (np.roll(w, 2) + np.roll(w, -2)); k = w.argmax() * 5 + 2.5
    share = (m & (hd(H, k) < 40)).sum() / max(1, n); gold = (op & (H > 28) & (H < 58) & (Sa > .3)).sum() / max(1, n)
    k2 = -1 if share < .16 else round(float(k)); cl = (m & (hd(H, k) < 40)) if k2 >= 0 else (op & (Sa < .3))
    return k2, round(float(V[cl].mean()), 2), round(float(share), 2)
OWN = dict(sewlinen=(-1, .79), thteaparty=(-1, .62), thoasis=(36, .7), thharvest=(36, .7))   # by eye: grey-green cloth, gold cloth
DIM = dict(night=.58, copper=.86, plum=.94, sapphire=.9, violet=.95, leaf=.9)
AIM = dict(night=.5, copper=.5, plum=.55, sapphire=.56, violet=.6, leaf=.56, snow=.9, sun=.78)   # how light the cloth should become on average (others .66)
DYES = dict(rose=(342, .62, 1.02), coral=(12, .75, 1.05), sun=(42, .85, 1.12), leaf=(105, .6, 1), mint=(162, .6, 1.05), sky=(200, .65, 1.05), sapphire=(222, .8, 1), violet=(268, .62, 1.02), plum=(310, .6, .98), snow=(215, .12, 1.25), night=(236, .55, .55), copper=(22, .75, .9))
def dye(im, mh, d, mv=.6):
    th, ts, tv = DYES[d]; a, H, Sa, V = hsv(im)
    if mh >= 0:
        x = hd(H, mh); w = (1 - st(x, 55, 90)) * st(Sa, .06, .18)
        if hd(mh, 43) > 22: w = w * np.where(Sa > .28, st(hd(H, 43), 13, 24), 1)     # gold thread and lace stay
        if hd(mh, 18) > 30: w = w * (1 - (1 - st(hd(H, 18), 10, 18)) * st(V, .55, .75) * (1 - st(Sa, .6, .75)))   # skin stays
        nh = th + ((H - mh + 180) % 360 - 180) * .3; ns = np.clip(Sa * .4 + ts * st(Sa, .05, .5) * .55, 0, {'sun': .9, 'leaf': .6}.get(d, .7))
        if d == 'snow': ns = Sa * .16
    else:
        w = (1 - st(Sa, .22, .42)) * st(V, .03, .12); nh = np.full_like(H, th); ns = ts * (.45 + .5 * (1 - V)); 
    g = np.clip(np.log(AIM.get(d, .66)) / np.log(np.clip(mv, .12, .95)), .5, 2.2); nv = np.clip(V, 1e-4, 1) ** g * DIM.get(d, 1)     # dark cloth is lifted, pale cloth deepened
    if d not in ('sun', 'snow', 'coral'): nv = nv * (1 - .12 * st(ns, .45, .7) * st(nv, .7, 1))
    o = cv2.cvtColor(np.stack([np.mod(nh, 360), ns, nv], -1).astype('float32'), cv2.COLOR_HSV2RGB) * 255; w = w[..., None]
    a = a.copy(); a[..., :3] = np.clip(a[..., :3] * (1 - w) + o * w, 0, 255).astype('uint8'); return Image.fromarray(a)
def sheet(ids, dyes, file, pre='fit-control-', h=230):
    rows = []
    for i in ids:
        im = Image.open(G / f'{pre}{i}.webp').convert('RGBA'); im = im.crop(im.getbbox()); im = im.resize((max(1, int(im.width * h / im.height)), h)); t = OWN.get(i) or tone(Image.open(G / f'{pre}{i}.webp').convert('RGBA'))
        c = [im] + [dye(im, t[0], d, t[1]) for d in dyes]; r = Image.new('RGB', (150 * len(c), h + 6), (226, 232, 242))
        for k, x in enumerate(c): r.paste(x, (150 * k + 75 - x.width // 2, 3), x)
        rows.append(r)
    o = Image.new('RGB', (rows[0].width, sum(r.height for r in rows))); y = 0
    for r in rows: o.paste(r, (0, y)); y += r.height
    o.save(file)
if __name__ == '__main__':
    ids = json.loads(Path(sys.argv[1]).read_text()); print(json.dumps({i: OWN.get(i) or tone(Image.open(G / f'fit-control-{i}.webp').convert('RGBA').resize((250, 400))) for i in ids}))

#!/usr/bin/env python3
"""Castle Defense, second roster (2026-12-09). Image-model sheets (scripts/art-source/defense/v2/) -> game atlases.

Every source sheet is 3 x 2 frames on a flat light-grey background:
  heroes   <hero>-<level>-shoot   (dwarf octopus goblin mole hedgehog pig, levels 1-5): attack loop, facing right
  enemies  <foe>-walk, <foe>-death (slug snail dog fat bird boss): walk loop / death sequence, facing left
The grey is cut away (flood fill from the border, soft unmixed edge, the ground shadow kept as see-through black),
every bit of the sheet goes to the frame whose cell holds its centre, loop frames are aligned on frame 1 (alpha
correlation) so nothing jumps, all six frames share one cell box and the figure of frame 1 is scaled to TARGET px.
Output src/assets/generated/td2-<sheet>.webp (3 x 2 cells) and the meta block TD2_META in src/minigame-engine.js
({sheet: [cell w, cell h, foot x, foot y, figure height]}). The board td2-board.webp comes from board.webp, the cover td2-cover.webp (Mini Games, lobby) from cover.webp.

    python3 scripts/build-defense-v2.py [sheet names]
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = Path('scripts/art-source/defense/v2'); OUT = Path('src/assets/generated'); ENGINE = Path('src/minigame-engine.js')
HEROES = ['dwarf', 'octopus', 'goblin', 'mole', 'hedgehog', 'pig']; FOES = ['slug', 'snail', 'dog', 'fat', 'bird', 'boss']
TARGET = {'hero': 240, 'foe': 210, 'boss': 300}


POCKET = {'mole': 60}  # sheets with small enclosed gaps (ladder rungs): smaller grey pockets go too


def matte(rgb, pocket=350):
    a = rgb.astype(np.float32); h, w, _ = a.shape
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, 0); bl = bg.mean()
    d = np.abs(a - bg).max(2); lum = a.mean(2); chroma = a.max(2) - a.min(2)
    lab, n = nd.label(d < 11)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]
    bgm = np.isin(lab, edge)
    # grey pockets the figure encloses (between legs, inside a chain): large, flat and very close to the grey
    lab3, n3 = nd.label(d < 8)
    if n3:
        area = nd.sum(np.ones_like(d), lab3, range(1, n3 + 1))
        big = np.where(area > pocket)[0] + 1
        bgm |= np.isin(lab3, big)
    alpha = np.ones((h, w), np.float32); alpha[bgm] = 0
    # soft edge next to the background: unmix the grey
    ring = nd.binary_dilation(bgm, iterations=3) & ~bgm
    soft = ring & (d < 48)
    alpha[soft] = np.clip((d[soft] - 11) / 37, 0, 1)
    col = a.copy()
    k = soft & (alpha > .02)
    col[k] = np.clip((a[k] - bg * (1 - alpha[k, None])) / alpha[k, None], 0, 255)
    # ground shadows: neutral, darker than the grey, joined to the background, in the band under each figure
    solid = (alpha > .9) & (chroma > 22) & (d > 30)
    cand = (chroma < 13) & (lum < bl - 3) & (lum > bl * .35) & ~bgm
    band = np.zeros((h, w), bool)
    for cx in range(3):
        for cy in range(2):
            x0, x1, y0, y1 = cx * w // 3, (cx + 1) * w // 3, cy * h // 2, (cy + 1) * h // 2
            rows = np.where(solid[y0:y1, x0:x1].any(1))[0]
            if len(rows):
                b = y0 + rows[-1]; band[max(y0, b - 70):min(y1, b + 60), x0:x1] = True
    cand &= band
    lab2, _ = nd.label(cand | bgm)
    keep = np.isin(lab2, np.unique(lab2[bgm]))
    sh = cand & keep
    alpha[sh] = np.clip(1 - lum[sh] / bl, 0, 1) * 1.15
    col[sh] = 0
    return np.dstack([col, np.clip(alpha, 0, 1) * 255]).astype(np.uint8)


def frames_of(rgba):
    """Six frames, each an RGBA array in its (padded) cell's coordinates. A connected bit goes to the cell holding its
    centre; a bit that reaches far into two cells (two figures joined by an aura) is cut at the cell line."""
    h, w, _ = rgba.shape; cw, ch = w // 3, h // 2
    al = rgba[..., 3] > 25
    lab, n = nd.label(al, structure=np.ones((3, 3)))
    cell = (np.minimum(2, np.arange(w) // cw)[None, :] + 3 * np.minimum(1, np.arange(h) // ch)[:, None])
    owner = np.full((h, w), -1, int)
    objs = nd.find_objects(lab)
    for i, sl in enumerate(objs):
        m = lab[sl] == i + 1; cs = cell[sl][m]
        cnt = np.bincount(cs, minlength=6); tot = cnt.sum()
        big = cnt > tot * .15
        if big.sum() > 1:
            o = np.where(m, cell[sl], -1)
        else:
            ys, xs = np.where(m); cy, cx = ys.mean() + sl[0].start, xs.mean() + sl[1].start
            f = min(1, int(cy // ch)) * 3 + min(2, int(cx // cw)); o = np.where(m, f, -1)
        owner[sl] = np.where(m, o, owner[sl])
    py, px = ch // 2, cw // 2
    out = []
    for f in range(6):
        fx, fy = f % 3, f // 3
        fr = np.zeros((ch + 2 * py, cw + 2 * px, 4), np.uint8)
        ys, xs = np.where(owner == f)
        ty, tx = ys - fy * ch + py, xs - fx * cw + px
        ok = (ty >= 0) & (ty < fr.shape[0]) & (tx >= 0) & (tx < fr.shape[1])
        fr[ty[ok], tx[ok]] = rgba[ys[ok], xs[ok]]
        out.append(fr)
    return out


def shift(a, dx, dy):
    o = np.zeros_like(a); h, w = a.shape[:2]
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    o[yd, xd] = a[ys, xs]; return o


def body(fr):
    a = fr[..., 3].astype(np.float32) / 255
    c = fr[..., :3].astype(np.float32); chroma = c.max(2) - c.min(2)
    return (a > .85) & (chroma > 14)


def align(frames, loop):
    if not loop:
        return [(0, 0)] * 6
    k = 4; ref = body(frames[0])[::k, ::k].astype(np.float32); offs = [(0, 0)]
    for fr in frames[1:]:
        m = body(fr)[::k, ::k].astype(np.float32); best = (-1, 0, 0)
        for dy in range(-10, 11):
            for dx in range(-14, 15):
                s = (shift(m, dx, dy) * ref).sum()
                if s > best[0]:
                    best = (s, dx, dy)
        offs.append((best[1] * k, best[2] * k))
    return offs


def build(name):
    kind = 'boss' if name.startswith('boss') else 'foe' if name.split('-')[0] in FOES else 'hero'
    rgba = matte(np.array(Image.open(SRC / f'{name}.webp').convert('RGB')), POCKET.get(name.split('-')[0], 350))
    frames = frames_of(rgba)
    loop = not name.endswith('death')
    offs = align(frames, loop)
    sh = [shift(f, ox, oy) for f, (ox, oy) in zip(frames, offs)]
    al = np.stack([f[..., 3] > 12 for f in sh]).any(0)
    ys, xs = np.where(al); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    b0 = body(sh[0]); by, bx = np.where(b0)
    fy = by.max(); low = by > fy - (fy - by.min()) * .3
    fx = int(np.median(bx[low])); fh = fy - by.min()
    s = TARGET[kind] / fh
    cw, ch = round((x1 - x0) * s), round((y1 - y0) * s)
    atlas = Image.new('RGBA', (cw * 3, ch * 2))
    for i, f in enumerate(sh):
        im = Image.fromarray(f[y0:y1, x0:x1]).resize((cw, ch), Image.LANCZOS)
        atlas.paste(im, ((i % 3) * cw, (i // 3) * ch))
    a = np.array(atlas); a[a[..., 3] == 0] = 0
    Image.fromarray(a).save(OUT / f'td2-{name}.webp', quality=93, method=6)
    meta = [cw, ch, round((fx - x0) * s), round((fy - y0) * s), TARGET[kind]]
    print(name, atlas.size, meta, (OUT / f'td2-{name}.webp').stat().st_size, flush=True)
    return meta



def main():
    names = sys.argv[1:] or [f'{h}-{l}-shoot' for h in HEROES for l in range(1, 6)] + [f'{f}-{k}' for f in FOES for k in ('walk', 'death')]
    names = [n for n in names if n not in ('board', 'cover')]
    txt = ENGINE.read_text(); m = re.search(r'const TD2_META=(\{.*?\});', txt)
    meta = json.loads(m.group(1)) if m else {}
    for n in names:
        meta[n] = build(n)
    if not sys.argv[1:] or 'board' in sys.argv[1:]:
        Image.open(SRC / 'board.webp').convert('RGB').save(OUT / 'td2-board.webp', quality=93, method=6)
    if not sys.argv[1:] or 'cover' in sys.argv[1:]:
        Image.open(SRC / 'cover.webp').convert('RGB').save(OUT / 'td2-cover.webp', quality=93, method=6)
    line = 'const TD2_META=' + json.dumps(meta, separators=(',', ':')) + ';'
    if m:
        txt = txt.replace(m.group(0), line)
    else:
        txt = txt.replace("const TD_ART=", line + '\nconst TD_ART=', 1)
    ENGINE.write_text(txt)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Elder Glyphs art (image model, sources in art-source/glyphs/): emblems.webp (4 x 3: dew frost bloom storm / ember gale moon star /
sky dawnwyrm prism oak) + emblems2.webp (2 x 1: wisp halo) -> atlas glyph-emblems 4 x 4 of 256 (cells 12, 13); slots.webp (2 x 2: crown ring codex talisman) -> glyph-slots 2 x 2 of 320;
items.webp (2 x 2) -> forge-glShard, glyph-essence, glyph-orb-dew, glyph-orb-sun 384; backgrounds altar / oak / isles -> glyph-<name>
1024 x 1536 q93; essence bag icons forge-glEss<Kind> = the essence flask with the kind's emblem. Faint haze (alpha < 48) cleared."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/glyphs', ROOT / 'src/assets/generated'
# helpers copied (build-mind-art.py runs its build on import)
def clean(im, cut=48):
    a = im.getchannel('A').point(lambda v: 0 if v < cut else v); im.putalpha(a); return im
def keep_middle(im):
    a = im.getchannel('A'); w, h = a.size; px = a.load(); seen = bytearray(w * h); keep = bytearray(w * h)
    for sy in range(h):
        for sx in range(w):
            if seen[sy * w + sx] or px[sx, sy] <= 8: continue
            stack = [(sx, sy)]; seen[sy * w + sx] = 1; blob = []; x0 = x1 = sx; y0 = y1 = sy
            while stack:
                x, y = stack.pop(); blob.append(y * w + x); x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny] > 8: seen[ny * w + nx] = 1; stack.append((nx, ny))
            if y1 > h * .2 and y0 < h * .8 and x1 > w * .2 and x0 < w * .8:
                for i in blob: keep[i] = 1
    for i in range(w * h):
        if not keep[i]: px[i % w, i // w] = 0
    im.putalpha(a); return im
def square(im, size, pad=1.06):
    im = keep_middle(im)
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box); side = int(max(im.size) * pad)
    sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq = sq.resize((size, size), Image.LANCZOS); px = sq.load()
    for y in range(size):
        for x in range(size):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    return sq
def sheet(name, cols, rows, C):
    s = clean(Image.open(SRC / f'{name}.webp').convert('RGBA')); w, h = s.width / cols, s.height / rows
    return [square(s.crop((int(x * w), int(y * h), int((x + 1) * w), int((y + 1) * h))), C) for y in range(rows) for x in range(cols)]
em = sheet('emblems', 4, 3, 256) + sheet('emblems2', 2, 1, 256); atlas = Image.new('RGBA', (256 * 4, 256 * 4))
for k, c in enumerate(em): atlas.alpha_composite(c, ((k % 4) * 256, (k // 4) * 256))
atlas.save(OUT / 'glyph-emblems.webp', quality=95, method=6)
sl = sheet('slots', 2, 2, 320); a2 = Image.new('RGBA', (640, 640))
for k, c in enumerate(sl): a2.alpha_composite(c, ((k % 2) * 320, (k // 2) * 320))
a2.save(OUT / 'glyph-slots.webp', quality=95, method=6)
it = sheet('items', 2, 2, 384)
for c, n in zip(it, ['forge-glShard', 'glyph-essence', 'glyph-orb-dew', 'glyph-orb-sun']): c.save(OUT / f'{n}.webp', quality=95, method=6)
KINDS = {'Dew': 0, 'Frost': 1, 'Bloom': 2, 'Storm': 3, 'Ember': 4, 'Gale': 5, 'Moon': 6, 'Star': 7, 'Sky': 8, 'Wyrm': 9, 'Wisp': 12, 'Halo': 13}
for name, k in KINDS.items():
    flask = it[1].copy(); e = em[k].resize((196, 196), Image.LANCZOS); flask.alpha_composite(e, (384 - 196 - 6, 384 - 196 - 6))
    flask.save(OUT / f'forge-glEss{name}.webp', quality=95, method=6)
for n in ['altar', 'oak', 'isles']:
    Image.open(SRC / f'{n}.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS).save(OUT / f'glyph-{n}.webp', quality=93, method=6)
print('ok')

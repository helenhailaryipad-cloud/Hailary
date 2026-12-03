#!/usr/bin/env python3
"""Ancient Titans art (image model, sources in art-source/titans/) -> assets/generated/:
- titan-<id>.webp       the awakened titan, 1024 x 1536 q93 (transparent), fitted to the 5 : 8 tablet frame
- titan-carve-<id>.webp the stone carving made from the same painting (grey relief + alpha, 640 x 1024 q93), laid over
                        the tablet with mix-blend-mode soft-light / multiply
- titan-pieces.webp     rune stone atlas: 8 kinds (columns, order of Titans.kinds) x 12 qualities (rows, Titans.quals),
                        256 px cells q95. The violet gem of the painted sheet is hue-shifted per quality, the dark stone
                        tile is lightened (visual rule: no dark boxes)
- titan-passives.webp   12 round skill emblems 4 x 3, 256 px cells
- titan-tools.webp      8 side buttons 4 x 2, 256 px cells (preview, enhance, synthesize, smelt, restore, unequip, summon, rotate)
- titan-items.webp      6 items 3 x 2, 256 px cells (dust, essence scroll, rose shard, Seeker's Compass, sealed casket,
                        Ember Torch); cell 3 is the compass painting (compass.webp, it replaced the old key);
                        forge-titanKey (compass) / -titanSeal / -titanTorch / -titanCard 384 px for the bag
- titan-tomb.webp       the first temple map (Forgotten Realm background), 1024 x 1536 q93
- titan-boss-<id>.webp  Forgotten Realm bosses f1 f2 f3 w1 w2 w3 (realm/boss-<id>.webp, image model), 1024 x 1024 q95
- titan-bosshead-<id>.webp  round head card of the same painting (HEADS box: centre x, y, side in the 1024 source), 256 q95
- titan-tomb2.webp      the Tomb Searching map (tomb-map-2.webp: ruins on water, five chambers + entry plate), 1024 x 1536 q93
Usage: build-titans-art.py [part ...]   parts: titans carve pieces passives tools items tomb bosses (none = all)."""
import sys, colorsys
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops, ImageOps
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/titans', ROOT / 'src/assets/generated'
TITANS = ['tortoise', 'eagle', 'stag', 'bear', 'lion', 'wolf', 'serpent', 'ram', 'owl', 'tiger', 'mammoth', 'golem',
          'phoenix', 'moth', 'behemoth', 'kirin', 'griffin', 'whale', 'unicorn', 'steed', 'hydra', 'scarab', 'drake',
          'fox', 'dragon']
# quality tints of the rune gems: (hue degrees, saturation scale, value scale); None = keep the painted violet
QUALS = [(215, .12, 1.12), (212, 1.0, 1.0), None, (30, 1.05, 1.08), (355, 1.0, 1.0), (325, .85, 1.1),
         (265, .75, 1.08), (255, .8, 1.06), (245, .85, 1.04), (42, 1.0, 1.1), (36, 1.05, 1.08), (28, 1.1, 1.06)]
parts = set(sys.argv[1:]) or {'titans', 'carve', 'pieces', 'passives', 'tools', 'items', 'tomb', 'bosses'}
# Forgotten Realm boss head cards: (centre x, centre y, side) of the square cut from the 1024 x 1024 painting
HEADS = {'f1': (650, 170, 320), 'f2': (380, 170, 330), 'f3': (460, 205, 300), 'w1': (300, 240, 440), 'w2': (235, 480, 380), 'w3': (470, 190, 320)}


def clean(im):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    return im


def fit(im, w, h, margin=.04):
    box = im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box)
    k = min(w * (1 - 2 * margin) / im.width, h * (1 - 2 * margin) / im.height)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (w, h))
    out.alpha_composite(im, ((w - im.width) // 2, (h - im.height) // 2))
    return out


def carve(im):
    """A shallow relief: grey 128 = flat stone, darker grooves along the painting's edges and the silhouette, a light rim
    on the upper left (light from the top left)."""
    a = im.getchannel('A')
    g = ImageOps.grayscale(im.convert('RGB'))
    g = Image.composite(g, Image.new('L', g.size, 160), a)
    detail = g.filter(ImageFilter.GaussianBlur(1.2)).filter(ImageFilter.FIND_EDGES).point(lambda v: min(255, v * 3))
    sil = a.point(lambda v: 255 if v > 80 else 0).filter(ImageFilter.GaussianBlur(2))
    edge = ImageChops.subtract(sil.filter(ImageFilter.MaxFilter(5)), sil.filter(ImageFilter.MinFilter(5)))
    groove = ImageChops.lighter(detail.filter(ImageFilter.GaussianBlur(.8)), edge)
    groove = Image.composite(groove, Image.new('L', g.size, 0), sil.filter(ImageFilter.MaxFilter(5)))
    lit = ImageChops.offset(groove, -3, -3)
    base = Image.new('L', g.size, 128)
    # inside the body a little darker so the figure reads as a recessed carving
    base = ImageChops.subtract(base, sil.point(lambda v: v * 18 // 255))
    val = ImageChops.subtract(base, groove.point(lambda v: v * 70 // 255))
    val = ImageChops.add(val, ImageChops.subtract(lit, groove).point(lambda v: v * 60 // 255))
    alpha = ImageChops.lighter(sil.point(lambda v: v * 150 // 255), groove.point(lambda v: min(255, v)))
    alpha = alpha.filter(ImageFilter.GaussianBlur(.6))
    rgb = Image.merge('RGB', (val, val, val))
    out = rgb.convert('RGBA'); out.putalpha(alpha)
    return out


def cells(sheet, cols, rows, size=256, pad=.06):
    """Cut a grid sheet into equal cells: each painted icon is the alpha region inside its grid slot, trimmed and
    centred on a square cell."""
    W, H = sheet.size; out = Image.new('RGBA', (cols * size, rows * size))
    for r in range(rows):
        for c in range(cols):
            slot = sheet.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))
            box = slot.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
            if not box: continue
            ic = slot.crop(box); side = int(max(ic.size) * (1 + pad * 2))
            sq = Image.new('RGBA', (side, side)); sq.alpha_composite(ic, ((side - ic.width) // 2, (side - ic.height) // 2))
            out.alpha_composite(sq.resize((size, size), Image.LANCZOS), (c * size, r * size))
    return out


def tint(tile, q):
    """Lighten the dark stone (low saturation) and move the violet gem to the quality's colour; gold stays gold."""
    t = tile.copy(); px = t.load(); spec = QUALS[q]
    for y in range(t.height):
        for x in range(t.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            hd = h * 360
            if s < .32 and not (25 <= hd <= 60 and s > .2):
                v = .78 + .2 * v; s = s * .35; h = .6   # dark stone -> pale cool stone
            elif 240 <= hd <= 330 and spec:
                nh, ks, kv = spec
                h = ((nh + (hd - 285) * .4) % 360) / 360; s = min(1, s * ks); v = min(1, v * kv)
            rr, gg, bb = colorsys.hsv_to_rgb(h, s, v)
            px[x, y] = (round(rr * 255), round(gg * 255), round(bb * 255), a)
    return t


if 'titans' in parts or 'carve' in parts:
    for tid in TITANS:
        im = Image.open(SRC / f'{tid}.webp').convert('RGBA')
        big = fit(im, 1024, 1536, .03)   # 1024 x 1536 is 2 : 3; the tablet is 5 : 8, CSS centres it
        if 'titans' in parts:
            clean(big).save(OUT / f'titan-{tid}.webp', quality=93, method=4)
        if 'carve' in parts:
            frame = fit(im, 640, 1024, .05)
            carve(frame).save(OUT / f'titan-carve-{tid}.webp', quality=93, method=4)
        print(tid)
if 'pieces' in parts:
    base = cells(Image.open(SRC / 'pieces.webp').convert('RGBA'), 4, 2, 256, .02)
    atlas = Image.new('RGBA', (8 * 256, len(QUALS) * 256))
    tiles = [base.crop(((k % 4) * 256, (k // 4) * 256, (k % 4 + 1) * 256, (k // 4 + 1) * 256)) for k in range(8)]
    for q in range(len(QUALS)):
        for k, tl in enumerate(tiles): atlas.alpha_composite(tint(tl, q), (k * 256, q * 256))
    clean(atlas).save(OUT / 'titan-pieces.webp', quality=95, method=4); print('pieces')
for name, cols, rows in (('passives', 4, 3), ('tools', 4, 2), ('items', 3, 2)):
    if name in parts:
        at = cells(Image.open(SRC / f'{name}.webp').convert('RGBA'), cols, rows)
        if name == 'items':   # the compass painting replaces the key cell
            at.paste(Image.new('RGBA', (256, 256)), (0, 256))
            at.alpha_composite(cells(Image.open(SRC / 'compass.webp').convert('RGBA'), 1, 1, 256, .04), (0, 256))
        clean(at).save(OUT / f'titan-{name}.webp', quality=95, method=4)
        print(name)
if 'items' in parts:   # bag item icons read by bagIcon (art:true): casket (cell 4), torch (cell 5), compass, card; 384 px
    it = cells(Image.open(SRC / 'items.webp').convert('RGBA'), 3, 2, 384)
    for name, k in (('titanSeal', 4), ('titanTorch', 5), ('rosePouch', 2)):
        clean(it.crop(((k % 3) * 384, (k // 3) * 384, (k % 3 + 1) * 384, (k // 3 + 1) * 384))).save(OUT / f'forge-{name}.webp', quality=95, method=4)
    clean(cells(Image.open(SRC / 'compass.webp').convert('RGBA'), 1, 1, 384, .04)).save(OUT / 'forge-titanKey.webp', quality=95, method=4)
    # the Titan Summon Card (its own painting, art-source/titans/card.webp)
    card = cells(Image.open(SRC / 'card.webp').convert('RGBA'), 1, 1, 384, .03)
    clean(card).save(OUT / 'forge-titanCard.webp', quality=95, method=4)
if 'tomb' in parts:
    Image.open(SRC / 'tomb-map.webp').convert('RGB').save(OUT / 'titan-tomb.webp', quality=93, method=4)
    Image.open(SRC / 'tomb-map-2.webp').convert('RGB').save(OUT / 'titan-tomb2.webp', quality=93, method=4); print('tomb')
if 'bosses' in parts:
    for bid, (cx, cy, side) in HEADS.items():
        im = Image.open(SRC / 'realm' / f'boss-{bid}.webp').convert('RGBA')
        clean(fit(im, 1024, 1024, .02)).save(OUT / f'titan-boss-{bid}.webp', quality=95, method=4)
        h = side // 2
        head = im.crop((cx - h, cy - h, cx + h, cy + h)).resize((256, 256), Image.LANCZOS)
        m = Image.new('L', (1024, 1024), 0)
        from PIL import ImageDraw
        ImageDraw.Draw(m).ellipse((12, 12, 1012, 1012), fill=255)
        m = m.resize((256, 256), Image.LANCZOS)
        head.putalpha(ImageChops.multiply(head.getchannel('A'), m))
        clean(head).save(OUT / f'titan-bosshead-{bid}.webp', quality=95, method=4)
        print(bid)

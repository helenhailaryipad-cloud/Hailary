#!/usr/bin/env python3
"""Guild Gathering and Ally Help art (image model, 2026-12-05).
- art-source/gathering/ball.webp (1024 x 1536: Starlight Ball, an ivory ballroom terrace under the stars, empty dance floor)
  -> assets/generated/gather-ball.webp, full size q93 (+ an AVIF copy in hosting-art).
- art-source/gathering/pool.webp (1024 x 1536: Moonpool Springs, a warm turquoise lagoon pool, open water)
  -> assets/generated/gather-pool.webp, full size q93 (+ an AVIF copy in hosting-art).
- art-source/allyhelp/point.webp (1024 x 1024 transparent: gold handshake medallion = Help Badge) -> forge-helpBadge, trimmed,
  384 px q95 (the Help Badge bag item, allyhelp.js).
- art-source/allyhelp/shop.webp (1536 x 1024: Helper's Exchange banner, an original otter quartermaster at a medal stall)
  -> help-shop, full size q93."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC, OUT, HOST = ROOT / 'art-source', ROOT.parent / 'src' / 'assets' / 'generated', ROOT / 'hosting-art'
for name in ('ball', 'pool'):
    im = Image.open(SRC / 'gathering' / (name + '.webp')).convert('RGB')
    out = OUT / ('gather-' + name + '.webp')
    im.save(out, 'WEBP', quality=93, method=6)
    print(out.name, im.size, out.stat().st_size)
    av = HOST / ('gather-' + name + '.avif')
    try:
        im.save(av, 'AVIF', quality=60)
        print(av.name, av.stat().st_size)
    except Exception as e:  # Pillow without AVIF support
        print('no avif:', e)
p = Image.open(SRC / 'allyhelp' / 'point.webp').convert('RGBA')
p = p.crop(p.getbbox())
side = max(p.size)
sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
sq.paste(p, ((side - p.width) // 2, (side - p.height) // 2))
sq = sq.resize((384, 384), Image.LANCZOS)
out = OUT / 'forge-helpBadge.webp'
sq.save(out, 'WEBP', quality=95, method=6)
print(out.name, sq.size, out.stat().st_size)
im = Image.open(SRC / 'allyhelp' / 'shop.webp').convert('RGB')
out = OUT / 'help-shop.webp'
im.save(out, 'WEBP', quality=93, method=6)
print(out.name, im.size, out.stat().st_size)
# Home icon of the evening Gathering (2026-12-12, image model, hud-isle-skyship as style reference): a moonlit spring pool
# with lanterns, transparent -> gather-icon 384 px q95 (home right column, gathering.js gatherHomeIcon).
g = Image.open(SRC / 'gathering' / 'icon.webp').convert('RGBA')
a = g.getchannel('A').point(lambda v: 0 if v < 24 else v); g.putalpha(a)
g = g.crop(g.getbbox()); side = max(g.size)
sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(g, ((side - g.width) // 2, (side - g.height) // 2))
sq = sq.resize((384, 384), Image.LANCZOS)
out = OUT / 'gather-icon.webp'
sq.save(out, 'WEBP', quality=95, method=6)
print(out.name, sq.size, out.stat().st_size)
# Moonpool Springs in swimsuits (2026-12-12, user: "why are they dressed in the pool"): image-model edits of the eight Sky Arena
# fighters (art-source/arena/fig-<n>) and of each painted class's free look -> art-source/gathering/swim/<name>.webp ->
# gather-swim-<name>: trimmed to the figure, feet on the bottom edge, at most 1100 px tall, q92 (as build-arena-art.py).
# Reina's swimsuit is a wardrobe layer (fitting-control/painted/swim.png -> fit-control-swim by build-fitting-v2.py swim).
import sys
for f in sorted((SRC / 'gathering' / 'swim').glob('*.webp')):
    im = Image.open(f).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 0 if v < 12 else v); im.putalpha(a)
    im = im.crop(a.getbbox())
    if im.height > 1100: im = im.resize((round(im.width * 1100 / im.height), 1100), Image.LANCZOS)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] == 0: px[x, y] = (0, 0, 0, 0)
    out = OUT / ('gather-swim-' + f.stem + '.webp')
    im.save(out, 'WEBP', quality=92, method=6)
    print(out.name, im.size)

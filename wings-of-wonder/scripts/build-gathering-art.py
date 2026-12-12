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

#!/usr/bin/env python3
"""Daily Must-Do art (mustdo.js).
- banner: art-source/mustdo/banner.webp (image model, Reina from leaflight/master.png as the reference)
  -> assets/generated/mustdo-banner.webp, 1536 x 1024 q92.
- Weekly Lucky Bags: art-source/mustdo/bag-1..4.webp (image model, transparent, rising rarity: sky silk, jade brocade,
  jeweled violet velvet, radiant winged gold) -> assets/generated/mustdo-bag-1..4.webp, trimmed to the bag, centred on a
  square at full source resolution, WebP q95."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/mustdo', ROOT / 'src/assets/generated'
out = OUT / 'mustdo-banner.webp'
Image.open(SRC / 'banner.webp').convert('RGB').save(out, quality=92, method=6)
print(out.name, out.stat().st_size)
for i in range(1, 5):
    im = Image.open(SRC / f'bag-{i}.webp').convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
    im = im.crop(box); side = int(max(im.size) * 1.04)
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    out = OUT / f'mustdo-bag-{i}.webp'; sq.save(out, quality=95, method=6)
    print(out.name, sq.size, out.stat().st_size)

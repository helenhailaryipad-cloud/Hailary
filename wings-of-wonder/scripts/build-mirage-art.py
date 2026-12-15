#!/usr/bin/env python3
"""Twin Mirage art (image model, 2026-12-15).
- art-source/mirage/bg.png (1024 x 1536: floating ivory ruins with a crescent-moon arch and a blossom tree, pastel sky)
  -> assets/generated/mirage-bg.webp, full size q93.
- art-source/mirage/shard.png (1024 x 1024 transparent: pink half-heart crystal shard) -> forge-mirShard, trimmed, 384 px q95."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'mirage', ROOT.parent / 'src' / 'assets' / 'generated'
im = Image.open(SRC / 'bg.png').convert('RGB'); im.save(OUT / 'mirage-bg.webp', 'WEBP', quality=93, method=6); print('mirage-bg', im.size)
s = Image.open(SRC / 'shard.png').convert('RGBA'); s = s.crop(s.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
side = max(s.size); sq = Image.new('RGBA', (side, side)); sq.alpha_composite(s, ((side - s.width) // 2, (side - s.height) // 2))
sq.resize((384, 384), Image.LANCZOS).save(OUT / 'forge-mirShard.webp', 'WEBP', quality=95, method=6); print('forge-mirShard', 384)

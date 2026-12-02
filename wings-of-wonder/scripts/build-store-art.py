#!/usr/bin/env python3
"""General Store art (store.js).
- banner: art-source/store/banner.webp (image model: an original red panda shopkeeper at a sky-market stall)
  -> assets/generated/store-banner.webp, 1536 x 1024 q93 (full source resolution)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/store', ROOT / 'src/assets/generated'
out = OUT / 'store-banner.webp'
Image.open(SRC / 'banner.webp').convert('RGB').save(out, quality=93, method=6)
print(out.name, out.stat().st_size)

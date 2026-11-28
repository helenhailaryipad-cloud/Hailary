#!/usr/bin/env python3
"""Sky Arena art (ladder.js): art-source/arena/bg.webp (image model) -> assets/generated/arena-bg.webp, 1536 x 1024 q92."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
src = ROOT / 'scripts/art-source/arena/bg.webp'
out = ROOT / 'src/assets/generated/arena-bg.webp'
Image.open(src).convert('RGB').save(out, quality=92, method=6)
print(out.name, out.stat().st_size)

#!/usr/bin/env python3
"""Daily Must-Do banner (mustdo.js): art-source/mustdo/banner.webp (image model, Reina from leaflight/master.png as the
reference) -> assets/generated/mustdo-banner.webp, 1536 x 1024 q92."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
out = ROOT / 'src/assets/generated/mustdo-banner.webp'
Image.open(ROOT / 'scripts/art-source/mustdo/banner.webp').convert('RGB').save(out, quality=92, method=6)
print(out.name, out.stat().st_size)

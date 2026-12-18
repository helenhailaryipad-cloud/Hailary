#!/usr/bin/env python3
"""Dragon Merge nest background: a calm dark dusk sky (image model) -> src/assets/generated/merge-sky.webp (full size, q93)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
src = ROOT / 'scripts/art-source/merge/sky.png'
out = ROOT / 'src/assets/generated/merge-sky.webp'
Image.open(src).convert('RGB').save(out, 'WEBP', quality=93, method=6)
print(out, out.stat().st_size)

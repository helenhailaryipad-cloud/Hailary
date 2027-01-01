#!/usr/bin/env python3
"""The mentor's garden (2027-01-01): art-source/mentor/garden.webp (2880 x 1920, image model, style of yard-bg) -> mentor-garden.webp (2400 x 1600)."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/mentor/garden.webp').convert('RGB').resize((2400, 1600), Image.LANCZOS)
out = R.parent / 'src/assets/generated/mentor-garden.webp'; im.save(out, quality=88, method=6); print(im.size, out.stat().st_size // 1024, 'KB')

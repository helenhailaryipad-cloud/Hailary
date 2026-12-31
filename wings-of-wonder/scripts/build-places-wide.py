#!/usr/bin/env python3
"""My house (all rooms), the museum and the guild castle as wide places (2026-12-31, the owner: "Home is smaller than the plate below it, the Garden three times bigger; bring it to one standard"):
art-source/places-wide/<name>.webp (2880 x 1920; the old 1024 x 1536 painting stands in the middle, 1280 x 1920 px from x 800) -> src/assets/generated/<name>.webp.
Run it AFTER build-yard-art.py, build-museum-art.py and build-guildyard-art.py: they write the narrow ones under the same names. A new room: paint it 2880 x 1920 at once, door and fireplace where the others have them."""
import sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).parent; SRC = HERE / 'art-source/places-wide'; OUT = HERE.parent / 'src/assets/generated'
for p in sorted(SRC.glob('*.webp')):
    if sys.argv[1:] and p.stem not in sys.argv[1:]: continue
    im = Image.open(p).convert('RGB'); im.save(OUT / p.name, quality=88, method=6); print(p.stem, im.size, (OUT / p.name).stat().st_size // 1024, 'KB')

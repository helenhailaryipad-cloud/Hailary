#!/usr/bin/env python3
"""The five home places as watercolours (2026-12-30, chosen by the user from pictures): art-source/places/aqua/*.webp (image model, repainted from the
soft paintings, everything at the same place) -> src/assets. The older, finely drawn paintings stay in art-source/places/clear/. Run LAST, after
build-onestyle.py / build-places-art.py wrote one of these names."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
for p in sorted((ROOT/'scripts/art-source/places/aqua').glob('*.webp')):
    im = Image.open(p).convert('RGB'); garden = p.stem == 'sunny-garden'
    out = ROOT/'src/assets'/('' if garden else 'generated')/p.name
    im.resize((2160, 1216) if garden else (1440, 2160), Image.LANCZOS).save(out, quality=93, method=6); print(p.stem, im.size, out.stat().st_size)

#!/usr/bin/env python3
"""Home nameplate (2026-12-10): winged lilac-and-gold plaque under which nothing else is drawn; the title and the hero's name are
written on its band by CSS (`.city-np`). Source art-source/ui/nameplate.webp (image model, logo-v2 as style reference) -> hud-nameplate."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
im = Image.open(ROOT/'scripts/art-source/ui/nameplate.webp').convert('RGBA')
im = im.resize((1024, round(im.height*1024/im.width)), Image.Resampling.LANCZOS)
im.save(ROOT/'src/assets/generated/hud-nameplate.webp', quality=95, method=6); print(im.size)

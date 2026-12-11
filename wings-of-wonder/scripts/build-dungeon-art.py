#!/usr/bin/env python3
"""Dungeon battle art: the tall hall behind full-screen dungeon fights (image model, art-source/dungeon/hall-tall.webp)
-> src/assets/generated/battle-hall-tall.webp (1024 x 1536, WebP q93)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
im = Image.open(ROOT / 'art-source/dungeon/hall-tall.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS)
out = ROOT.parent / 'src/assets/generated/battle-hall-tall.webp'
im.save(out, quality=93, method=6)
print(out, im.size)

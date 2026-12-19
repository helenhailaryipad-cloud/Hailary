#!/usr/bin/env python3
"""Beginner tips pointer (2026-12-19): art-source/tutorial/hand.png (image model, transparent, a white glove pointing up-left,
fingertip at about 22% / 22% of the square) -> src/assets/generated/tut-hand.webp 320 px q95 (the frame is kept so the CSS knows the tip)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
im = Image.open(ROOT / 'art-source/tutorial/hand.png').convert('RGBA')
im.resize((320, 320), Image.LANCZOS).save(ROOT.parent / 'src/assets/generated/tut-hand.webp', quality=95, method=6)
print('tut-hand.webp')

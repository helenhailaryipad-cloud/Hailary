#!/usr/bin/env python3
"""The five home paintings in soft colours (2026-12-30, measured from the user's own edit of Sky Garden): dark parts lighter, a fifth less
colour, fine detail a little softer, the hues stay. art-source/places/clear/*.webp (as painted) -> src/assets. Run LAST, after
build-onestyle.py / build-places-art.py wrote one of these names (copy their result into clear/ first)."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT/'scripts/art-source/places/clear'
AT = np.linspace(0, 1, 11)
LIGHT = [.135, .236, .334, .424, .516, .603, .691, .773, .854, .924, .985]   # light of the painting -> light on home
COLOUR = .8
for p in sorted(SRC.glob('*.webp')):
    im = np.asarray(Image.open(p).convert('RGB')); garden = p.stem == 'sunny-garden'
    x = cv2.GaussianBlur(im, (0, 0), 1.1 if garden else .6).astype(np.float32)/255
    l = (x@np.array([.299, .587, .114], np.float32))[..., None]
    y = np.interp(l, AT, LIGHT).astype(np.float32)+(x-l)*COLOUR
    out = ROOT/'src/assets'/p.name if garden else ROOT/'src/assets/generated'/p.name
    Image.fromarray((np.clip(y, 0, 1)*255+.5).astype(np.uint8)).save(out, quality=94, method=6); print(p.stem, im.shape, out.stat().st_size)

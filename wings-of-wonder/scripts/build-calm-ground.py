#!/usr/bin/env python3
"""A loud painting a little calmer and lighter, never pale (user, 2026-12-30, Basic Summon: "this ground is too much, but it need not be white: about by half, a little lighter; it is a game, it has to be merry"):
the shadows are lifted, the colours keep their hue. The painting as painted comes from git / its own builder, so run this once after it. NAMES = [picture, strength].
    python3 scripts/build-calm-ground.py <source.webp> <name> <strength> [how much colour stays, 1 = as before]
    Boutique's hall: scripts/art-source/fashion/elite-hall-loud.webp elite-hall 2 .65"""
import sys, numpy as np
from pathlib import Path
from PIL import Image
def tone(im, k=1.0, sat=None):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255; L = (a * [.299, .587, .114]).sum(2, keepdims=True)
    L2 = L + k * (.17 * (1 - L) ** 2.2 + .05 * (1 - L)); c = (a - L) * (sat if sat else (1 - .16 * k) * np.clip(L2 / np.maximum(L, .06), 1, 1.25) ** .5)
    return Image.fromarray((np.clip(L2 + c, 0, 1) * 255 + .5).astype('uint8'))
if __name__ == '__main__':
    src, name, k = sys.argv[1], sys.argv[2], float(sys.argv[3])
    tone(Image.open(src), k, float(sys.argv[4]) if len(sys.argv) > 4 else None).save(Path(__file__).resolve().parent.parent / 'src/assets/generated' / (name + '.webp'), quality=92, method=6)

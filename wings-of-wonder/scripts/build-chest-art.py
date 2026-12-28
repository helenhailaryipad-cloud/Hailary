#!/usr/bin/env python3
"""The gate of the chest halls (chesthall.js), asleep | awake: art-source/realms/chh-gate.webp -> assets/generated/chh-gate.webp (two equal cells, foot on the lower edge)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
im = Image.open(ROOT / 'scripts/art-source/realms/chh-gate.webp').convert('RGBA'); W, H = im.size
box = (24, 160, 1417, 1692)   # the same place in both halves
out = Image.new('RGBA', (1600, 880))
for i in (0, 1):
    c = im.crop((box[0] + i * W // 2, box[1], box[2] + i * W // 2, box[3])).resize((800, 880), Image.LANCZOS); out.paste(c, (i * 800, 0))
px = out.load()
for y in range(out.height):
    for x in range(out.width):
        if px[x, y][3] < 6: px[x, y] = (0, 0, 0, 0)
out.save(ROOT / 'src/assets/generated/chh-gate.webp', quality=95, method=6)

#!/usr/bin/env python3
"""The lily of light that holds a prize on the floor after a won fight (image model, art-source/loot/lily.png; tinted by quality in the game) -> loot-lily.webp."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/loot/lily.png').convert('RGBA'); a = im.split()[3].point(lambda v: 0 if v < 10 else v); im.putalpha(a)
b = im.getbbox(); s = max(b[2] - b[0], b[3] - b[1]) + 12; cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
im = im.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)).resize((360, 360), Image.LANCZOS)
out = R.parent / 'src/assets/generated/loot-lily.webp'; im.save(out, quality=92, method=6); print(out, im.size, out.stat().st_size)

#!/usr/bin/env python3
"""Wonder Album card paintings (2026-12-16): art-source/album/<set>.png = one 3 x 3 sheet of nine card illustrations from the
image model (each cell has its own coloured background) -> album-<set>-<0..8>.webp (the cell, cut a little inside, WebP q93).
`build-album-art.py [sets]`."""
import sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'src/assets/generated'
SETS = sys.argv[1:] or [p.stem for p in sorted((ROOT / 'art-source/album').glob('*.png'))]
for k in SETS:
    im = Image.open(ROOT / f'art-source/album/{k}.png').convert('RGB')
    W, H = im.size; cw, ch = W / 3, H / 3; pad = .015
    for r in range(3):
        for c in range(3):
            box = (int((c + pad) * cw), int((r + pad) * ch), int((c + 1 - pad) * cw), int((r + 1 - pad) * ch))
            cell = im.crop(box)
            cell.save(OUT / f'album-{k}-{r * 3 + c}.webp', quality=93, method=6)
    print(k, 'cells', cell.size)

#!/usr/bin/env python3
"""Wonder Album card paintings (+ the Wonder Card bag icon `forge-wonderCard` from art-source/album/wondercard.png, painted on white) (2026-12-16): art-source/album/<set>.png = one 3 x 3 sheet of nine card illustrations from the
image model (each cell has its own coloured background) -> album-<set>-<0..8>.webp (the cell, cut a little inside, WebP q93).
`build-album-art.py [sets]`."""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'src/assets/generated'
SETS = sys.argv[1:] or [p.stem for p in sorted((ROOT / 'art-source/album').glob('*.png')) if p.stem != 'wondercard']
for k in [k for k in SETS if k != 'wondercard']:
    im = Image.open(ROOT / f'art-source/album/{k}.png').convert('RGB')
    W, H = im.size; g = np.median(np.abs(np.diff(np.asarray(im).astype(int), axis=0)).sum(axis=2), axis=1)   # the rows are not exact thirds: the real seam is the line where the whole width changes at once
    ys = [0]
    for q in (1, 2):
        a = int(H * (q / 3 - .09)); y = a + int(g[a:int(H * (q / 3 + .09))].argmax()); ys.append(y + 1 if g[y] > 30 else H * q // 3)
    ys.append(H)
    for r in range(3):
        for c in range(3):
            w = W / 3; x0, x1, y0, y1 = c * w + 9, (c + 1) * w - 9, ys[r] + 7, ys[r + 1] - 7; s = min(x1 - x0, y1 - y0); x0 = (x0 + x1 - s) / 2   # square: the top (heads), the middle
            cell = im.crop((int(x0), int(y0), int(x0 + s), int(y0 + s)))
            cell.save(OUT / f'album-{k}-{r * 3 + c}.webp', quality=93, method=6)
    print(k, 'cells', cell.size, ys)

# Wonder Card bag icon: white background flood-filled away, 384 px
if not sys.argv[1:] or 'wondercard' in sys.argv[1:]:
    import numpy as np
    from scipy import ndimage
    from PIL import ImageFilter
    src = Image.open(ROOT / 'art-source/album/wondercard.png').convert('RGB'); a = np.asarray(src).astype(int)
    white = (a.min(axis=2) > 236) & ((a.max(axis=2) - a.min(axis=2)) < 14); lab, _ = ndimage.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = Image.fromarray(((~np.isin(lab, list(border))) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    im = src.convert('RGBA'); im.putalpha(mask); im = im.crop(im.getbbox()); w, h = im.size; side = int(max(w, h) * 1.08)
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.alpha_composite(im, ((side - w) // 2, (side - h) // 2))
    sq.resize((384, 384), Image.LANCZOS).save(OUT / 'forge-wonderCard.webp', quality=95, method=6); print('forge-wonderCard')

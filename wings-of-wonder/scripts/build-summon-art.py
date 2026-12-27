#!/usr/bin/env python3
"""Art of the Summon room (citySummon): two well backgrounds, the Mark Shop banner and six small icons.

Sources are paintings in scripts/art-source/summon. Output in src/assets/generated, with build-time AVIF copies in
scripts/hosting-art; the comp- prefix puts everything into pack-comp.js in the chat preview:
  comp-summon-oracle.webp  720 x 1080  Advanced Summon (the Star Oracle)
  comp-summon-glade.webp   720 x 1080  Basic Summon and the Festival
  comp-summon-stall.webp   900 x 600   Mark Shop banner
  comp-summon-icons.webp   3 x 2 atlas of 144 px tiles: Star Orb, Rare / Epic / Royal Mark, Festival token, level card

    python3 scripts/build-summon-art.py
"""
from pathlib import Path
from PIL import Image
import numpy as np

SRC = Path('scripts/art-source/summon'); OUT = Path('src/assets/generated'); HOST = Path('scripts/hosting-art'); TILE = 256
for name, size in (('oracle', (1024, 1536)), ('glade', (1024, 1536)), ('stall', (1536, 1024))):
    im = Image.open(SRC/f'{name}.webp').convert('RGB').resize(size, Image.Resampling.LANCZOS)
    im.save(OUT/f'comp-summon-{name}.webp', quality=93, method=6); im.save(HOST/f'comp-summon-{name}.avif', quality=42)
    print(name, (OUT/f'comp-summon-{name}.webp').stat().st_size, (HOST/f'comp-summon-{name}.avif').stat().st_size)
sheet = Image.open(SRC/'icons.webp').convert('RGBA'); cw, ch = sheet.width//3, sheet.height//2; atlas = Image.new('RGBA', (3*TILE, 2*TILE))
for n in range(6):
    a = np.array(sheet.crop(((n % 3)*cw, (n//3)*ch, (n % 3+1)*cw, (n//3+1)*ch))); a[..., 3] = np.where(a[..., 3] < 70, 0, a[..., 3]); a[a[..., 3] == 0] = 0
    cut = Image.fromarray(a); cut = cut.crop(cut.getbbox()); cut.thumbnail((TILE-6, TILE-6), Image.Resampling.LANCZOS)
    atlas.alpha_composite(cut, ((n % 3)*TILE+(TILE-cut.width)//2, (n//3)*TILE+(TILE-cut.height)//2))
atlas.save(OUT/'comp-summon-icons.webp', quality=95, method=6); atlas.save(HOST/'comp-summon-icons.avif', quality=55); print('icons', atlas.size, (OUT/'comp-summon-icons.webp').stat().st_size)

# The winged console with the two draw buttons (owner's choice 2026-12-27): wood and ivy for Basic, gold wings and violet enamel for Advanced and Featured;
# console-wide = iPad, console-narrow = phone (bigger faces). Each picture is cut to its own outline; sumConsole in src/gear-ui.js places the words on the faces.
from scipy import ndimage
for shape, split in (('wide', .46), ('narrow', .47)):
    im = np.array(Image.open(SRC/f'console-{shape}.webp').convert('RGBA')); al = im[..., 3]; h = im.shape[0]
    lab, n = ndimage.label(ndimage.binary_dilation(al > 40, iterations=4)); big = ndimage.find_objects(lab)
    for name, lo, hi in (('wood', 0, split), ('wing', split, 1)):
        ids = [i for i, (sy, sx) in enumerate(big, 1) if lo <= (sy.start+sy.stop)/2/h < hi]; m = np.isin(lab, ids) & (al > 8)
        o = im.copy(); o[~m] = 0; p = Image.fromarray(o).crop(Image.fromarray((m*255).astype('uint8')).getbbox()); p.thumbnail((2000, 2000), Image.Resampling.LANCZOS)
        p.save(OUT/f'comp-summon-{name}-{shape}.webp', quality=94, method=6); print(name, shape, p.size, (OUT/f'comp-summon-{name}-{shape}.webp').stat().st_size)
        if name == 'wing' and shape == 'wide':   # its star gem = one step of the Summon Level
            w, hh = p.size; g = p.crop((int(w*.458), int(hh*.07), int(w*.542), int(hh*.42))); g.save(OUT/'comp-summon-star.webp', quality=94, method=6); print('star', g.size)

# Advanced Summon (owner's choice 2026-12-27): the winged pedestal (right third of the sheet) and familiar 43 without its painted star frame
im = Image.open(SRC/'pet-stands.webp').convert('RGBA'); w, h = im.size
for name, cut, side in (('pedestal', im.crop((int(w*.664), 0, w, h)), 930), ('pet43', Image.open(SRC/'pet43-free.webp').convert('RGBA'), 1100)):
    a = np.array(cut); a[a[..., 3] < 8] = 0; lab, n = ndimage.label(a[..., 3] > 0)
    keep = 1+int(np.argmax(ndimage.sum(a[..., 3] > 0, lab, range(1, n+1)))); a[lab != keep] = 0
    p = Image.fromarray(a); p = p.crop(p.getbbox()); p.thumbnail((side, 1200), Image.Resampling.LANCZOS)
    p.save(OUT/f'comp-summon-{name}.webp', quality=94, method=6); print(name, p.size, (OUT/f'comp-summon-{name}.webp').stat().st_size)

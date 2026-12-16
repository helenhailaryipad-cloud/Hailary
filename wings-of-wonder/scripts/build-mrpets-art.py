"""Mythic top-up pets (2026-12-16): Lunaveil Oracle (familiar-64) and Twin Nightshade (familiar-65), two forms each
(image model, `art-source/mrpets/<name>-<adult|ultimate>.webp`). Writes the game picture `familiar-<n>[u].webp`
(bbox square, 3% margin, 720 px, as build-familiars.py) and the fight / home sheet `pet-anim-familiar-<n>[u].webp`
(3 cells of 1280 like build-pet-anim.py; all three cells the same picture: pets are drawn from cell 0 only).

    python3 scripts/build-mrpets-art.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT/'scripts/art-source/mrpets', ROOT/'src/assets/generated'
CELL, PAD, MARGIN = 1280, .15, .03
SQ = round(CELL/(1+2*PAD)); PADPX = (CELL-SQ)//2
PETS = {64: 'oracle', 65: 'nightshade'}

def clean(im):
    a = np.array(im.convert('RGBA')); a[..., 3] = np.where(a[..., 3] < 20, 0, a[..., 3]); a[a[..., 3] == 0] = 0
    return Image.fromarray(a)

for n, name in PETS.items():
    for form, suf in (('adult', ''), ('ultimate', 'u')):
        im = clean(Image.open(SRC/f'{name}-{form}.webp'))
        b = im.getbbox(); w, h = b[2]-b[0], b[3]-b[1]; side = round(max(w, h)*(1+2*MARGIN))
        sq = Image.new('RGBA', (side, side)); sq.alpha_composite(im.crop(b), ((side-w)//2, (side-h)//2))
        sq.resize((720, 720), Image.Resampling.LANCZOS).save(OUT/f'familiar-{n}{suf}.webp', quality=95, alpha_quality=100, method=6)
        cell = Image.new('RGBA', (CELL, CELL)); cell.alpha_composite(sq.resize((SQ, SQ), Image.Resampling.LANCZOS), (PADPX, PADPX))
        sheet = Image.new('RGBA', (CELL*3, CELL))
        for i in range(3): sheet.alpha_composite(cell, (i*CELL, 0))
        sheet.save(OUT/f'pet-anim-familiar-{n}{suf}.webp', quality=92, alpha_quality=100, method=6)
        print(n, form)

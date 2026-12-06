#!/usr/bin/env python3
"""UR footprint trails from Star Rites (image model, sources in art-source/steps-ur/<id>.webp, 1024 px).
comp-step-<id>.webp = the whole trail (card, Morphing stage), trimmed, at most 768 px, WebP q95.
comp-step-<id>-mark.webp = the big close mark only (home track): the lower-left part of the trail, where the
ribbon of light that joins the marks would otherwise make the whole trail one piece.
Run from wings-of-wonder: python3 scripts/build-step-ur.py [id ...]"""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/steps-ur', ROOT / 'src/assets/generated'
only = set(sys.argv[1:])
def trim(im):
    box = im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox(); return im.crop(box) if box else im
def clean(im):
    a = np.array(im); a[a[..., 3] == 0] = 0; return Image.fromarray(a)
def fade(im, part=.2):
    # the crop cuts through the ribbon at the top and right: fade those edges out instead of a hard line
    a = np.array(im).astype(np.float32); h, w = a.shape[:2]
    ry = np.clip(np.arange(h) / (h * part), 0, 1)[:, None]; rx = np.clip((w - 1 - np.arange(w)) / (w * part), 0, 1)[None, :]
    a[..., 3] *= ry * rx; return Image.fromarray(a.round().astype(np.uint8))
for src in sorted(SRC.glob('*.webp')):
    if only and src.stem not in only: continue
    im = trim(Image.open(src).convert('RGBA'))
    t = im.copy(); t.thumbnail((768, 768), Image.LANCZOS)
    clean(t).save(OUT / f'comp-step-{src.stem}.webp', quality=95, method=6)
    w, h = im.size; m = trim(fade(trim(im.crop((0, int(h * .38), int(w * .6), h)))))
    m.thumbnail((512, 512), Image.LANCZOS)
    clean(m).save(OUT / f'comp-step-{src.stem}-mark.webp', quality=95, method=6)
    print(src.stem, t.size, m.size)

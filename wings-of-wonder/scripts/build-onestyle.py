#!/usr/bin/env python3
"""One style for every background of the game (user, 2026-12-26: "everything in one style: not one cartoonish, one with neon colours, one too pale; the pond
between the houses is painted very beautifully"). The sample is `yard-bg`. Sources: art-source/onestyle/<name>.webp, painted from the old background (layout) with
`yard-bg` as the style reference, so every platform, path and circle is where it was. This script writes them over the old pictures with the same shape
(aspect) and brings the colours of each into one band (`even`). Run it AFTER an older builder that writes the same name.
    python3 scripts/build-onestyle.py [names...]
"""
import sys, os
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageEnhance
ROOT = Path(__file__).resolve().parent.parent
SRC, GEN = ROOT/'scripts/art-source/onestyle', ROOT/'src/assets/generated'
LONG = 2160                      # the long side of what is written
SAT = (72, 112)                  # mean saturation (0-255) every picture is brought into
OUT = {'sunny-garden': ROOT/'src/assets/sunny-garden.webp'}
# the places of the home screen are painted quiet on purpose (icons and people stand on them): their colours stay as painted; a little more contrast
CALM = {'home-garden': 1.0, 'place-grove': 1.12, 'place-fortress': 1.0, 'place-bay': 1.0, 'place-spire': 1.0}
ASPECT = {'sunny-garden': 1672/941}

def aspect(name, im):
    """the shape the game knows this picture by"""
    if name in ASPECT: return ASPECT[name]
    p = GEN/(name + '.webp')
    if p.exists():
        w, h = Image.open(p).size
        return w / h
    return im.width / im.height

def fresh(im):
    """grass and leaves: the repainted lawns came out olive; turn yellow-green a little to green and a touch lighter"""
    a = np.array(im.convert('HSV')).astype(np.float32); h = a[..., 0] * 360 / 255
    m = np.clip((h - 48) / 10, 0, 1) * np.clip((112 - h) / 20, 0, 1) * np.clip((a[..., 1] - 50) / 50, 0, 1)
    a[..., 0] = (h + 13 * m) * 255 / 360; a[..., 2] = np.clip(a[..., 2] * (1 + .09 * m), 0, 255); a[..., 1] *= 1 - .06 * m
    return Image.fromarray(a.astype(np.uint8), 'HSV').convert('RGB')

def even(im, sat=SAT):
    """too loud: calmer; too pale: a little more colour and contrast. Never more than a third either way"""
    s = np.array(im.resize((96, 96)).convert('HSV'))[..., 1].mean()
    k = 1.0
    if s > sat[1]: k = max(.7, sat[1] / s)
    elif s < sat[0]: k = min(1.35, sat[0] / s)
    im = ImageEnhance.Color(im).enhance(k)
    return ImageEnhance.Contrast(im).enhance(1.05) if k > 1.05 else im

def build(name):
    im = Image.open(SRC/(name + '.webp')).convert('RGB'); a = aspect(name, im)
    w, h = (LONG, round(LONG / a)) if a >= 1 else (round(LONG * a), LONG)
    im = im.resize((w, h), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(CALM[name]) if name in CALM else even(fresh(im))
    im.save(OUT.get(name, GEN/(name + '.webp')), quality=90, method=5)
    return f'{name} {w}x{h}'

if __name__ == '__main__':
    names = sys.argv[1:] or sorted(p.stem for p in SRC.glob('*.webp'))
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for r in ex.map(build, names): print(r, flush=True)

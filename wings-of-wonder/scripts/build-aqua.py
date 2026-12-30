#!/usr/bin/env python3
"""Every background of the game as a watercolour (user, 2026-12-30: "replace all of them that have a high contrast, completely, with watercolour"): art-source/aqua/<name>.webp
(image model, repainted from the finely drawn painting with aqua/places Sky Garden as the sample, everything at the same place) -> src/assets/generated/<name>.webp in the size the game
knows. Run it LAST, after build-onestyle.py or any builder that writes the same name. The five home places have their own script, build-home-aqua.py.
    python3 scripts/build-aqua.py [names...]
"""
import sys, os
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, GEN = ROOT/'scripts/art-source/aqua', ROOT/'src/assets/generated'
def build(n):
    im = Image.open(SRC/(n + '.webp')).convert('RGB'); out = GEN/(n + '.webp'); s = Image.open(out).size
    if max(s) < 2000: k = 2160/max(s); s = (round(s[0]*k), round(s[1]*k))
    im.resize(s, Image.LANCZOS).save(out, quality=90, method=6); return f'{n} {s} {out.stat().st_size//1024}k'
if __name__ == '__main__':
    names = sys.argv[1:] or sorted(p.stem for p in SRC.glob('*.webp'))
    with ProcessPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
        for r in ex.map(build, names): print(r, flush=True)

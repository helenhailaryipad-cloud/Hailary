#!/usr/bin/env python3
"""The backgrounds that ARE watercolours (user, 2026-12-30: only the pages she names; now Summon): art-source/aqua/<name>.webp -> src/assets/generated/<name>.webp in the size the game knows.
Sources that are not used lie in aqua/parked/ and are never built. The five home places have their own script, build-home-aqua.py.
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

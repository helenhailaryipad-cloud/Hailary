#!/usr/bin/env python3
"""Sky Contest Storm Brawl / Shadow Hunt art (image model, 2026-12-01).
art-source/brawl/arena.webp (1024 x 1024: round floating sky arena; floor = ellipse centre 50.3% / 44.1%, half-axes
43% x 31% of the picture, used by BRAWL_UI) -> brawl-arena; art-source/brawl/lair.webp (1024 x 1536 twilight clearing)
-> hunt-lair. Full size, WebP q95 / q93."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'brawl', ROOT.parent / 'src' / 'assets' / 'generated'
for name, out, q in [('arena', 'brawl-arena', 95), ('lair', 'hunt-lair', 93)]:
    src = SRC / (name + '.webp')
    if not src.exists():
        Image.open(SRC / (name + '.png')).convert('RGB').save(src, 'WEBP', quality=95, method=6)
    im = Image.open(src).convert('RGB')
    im.save(OUT / (out + '.webp'), 'WEBP', quality=q, method=6)
    print(out, im.size, (OUT / (out + '.webp')).stat().st_size)

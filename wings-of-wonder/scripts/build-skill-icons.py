#!/usr/bin/env python3
"""Battle skill discs (image model, art-source/skills/<id>.webp: volley, rain; normal, burst, falcon, thorn, comet since 2026-12-13) -> src/assets/generated/skill-<id>.webp.
Trimmed to the disc, 512 px, WebP q95 (at least 2x the on-screen 88 px button)."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
import sys
for n in sys.argv[1:] or ['volley', 'rain', 'normal', 'burst', 'falcon', 'thorn', 'comet']:
    im = Image.open(ROOT / 'art-source/skills' / f'{n}.webp').convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 24 else 0)
    im = im.crop(a.getbbox())
    s = max(im.size); sq = Image.new('RGBA', (s, s)); sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    sq.resize((512, 512), Image.LANCZOS).save(ROOT.parent / 'src/assets/generated' / f'skill-{n}.webp', quality=95, method=6)
    print('skill-' + n)

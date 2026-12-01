#!/usr/bin/env python3
"""Guild Quests art (image model, 2026-12-01; style reference art-source/guild/hall.webp).
art-source/guildquests/board.webp (1536 x 1024: guild quest notice board in a sunny guild hall, no text, no people)
-> assets/generated/gquest-board.webp at full size, WebP q93."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'guildquests', ROOT.parent / 'src' / 'assets' / 'generated'
for name, out, q in [('board', 'gquest-board', 93)]:
    im = Image.open(SRC / (name + '.webp')).convert('RGB')
    im.save(OUT / (out + '.webp'), 'WEBP', quality=q, method=6)
    print(out, im.size, (OUT / (out + '.webp')).stat().st_size)

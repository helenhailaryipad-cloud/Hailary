"""Gem / sigil icons (2026-12-07): art-source/gems/sheet.webp (image model, 4 x 2: Ruby, Sapphire, Emberwyrm Sigil, Galeray
Sigil; top row rough = Lv.1-3, bottom row cut = Lv.4+) -> assets/generated/gem-<R|S|W|G><a|b>.webp, 384 px squares, q95."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'art-source/gems/sheet.webp'
OUT = ROOT.parent / 'src/assets/generated'
KINDS = 'RSWG'
im = Image.open(SRC).convert('RGBA')
cw, ch = im.width // 4, im.height // 2
for row, tag in enumerate('ab'):
    for col, k in enumerate(KINDS):
        cell = im.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
        a = cell.getchannel('A').point(lambda v: 0 if v < 24 else v)   # clear the faint glow haze
        cell.putalpha(a)
        box = a.point(lambda v: 255 if v > 60 else 0).getbbox()
        cell = cell.crop(box)
        side = int(max(cell.size) * 1.12)
        sq = Image.new('RGBA', (side, side))
        sq.paste(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
        sq = sq.resize((384, 384), Image.LANCZOS)
        sq.save(OUT / f'gem-{k}{tag}.webp', quality=95, method=6)
        print(f'gem-{k}{tag}', box)

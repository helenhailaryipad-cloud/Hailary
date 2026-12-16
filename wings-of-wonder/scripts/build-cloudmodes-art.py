"""Cloud War mode codex art (2026-12-16, image model): mode emblems, sanctum backgrounds and the sanctum island.
art-source/cloudmodes/{e-<mode>,bg-<mode>,sanctum}.webp -> src/assets/generated/cwm-*.webp"""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT/'scripts/art-source/cloudmodes', ROOT/'src/assets/generated'
def trim(im, pad=6):
    b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if not b: return im
    im = im.crop(b); w, h = im.size; s = max(w, h)+2*pad
    c = Image.new('RGBA', (s, s), (0, 0, 0, 0)); c.paste(im, ((s-w)//2, (s-h)//2)); return c
for f in sorted(SRC.glob('*.webp')):
    im = Image.open(f).convert('RGBA'); n = f.stem
    if n.startswith('bg-'): im.convert('RGB').resize((1024, 1536), Image.LANCZOS).save(OUT/f'cwm-{n}.webp', quality=93, method=6)
    else: trim(im).resize((384, 384) if n.startswith('e-') else (512, 512), Image.LANCZOS).save(OUT/f'cwm-{n}.webp', quality=95, method=6)
    print('cwm-'+n)

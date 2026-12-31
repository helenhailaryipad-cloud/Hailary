#!/usr/bin/env python3
"""The three places of the material dungeons above the Meadow (Clouds, Storm, Starlight; the Meadow is challenge-arena-blossom) and the four small views on the
cards, written into stage.css as data URIs (--mdv0..3): the chat version has no room for more files."""
import base64, io, re
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent; SRC = R/'art-source/matdun'; OUT = R.parent/'src/assets/generated'; CSS = R.parent/'src/stage.css'
views = []
for n in ('meadow', 'clouds', 'storm', 'starlight'):
    im = Image.open(R/'art-source/challenge/arena-blossom.webp' if n == 'meadow' else SRC/f'{n}.webp').convert('RGB')
    if n != 'meadow': im.save(OUT/f'mat-arena-{n}.webp', quality=90, method=6)
    w = im.width; v = im.crop((int(w*.12), int(w*.02), int(w*.94), int(w*.02) + int(w*.82*.575))).resize((320, 184), Image.LANCZOS); b = io.BytesIO(); v.save(b, 'WEBP', quality=86, method=6); views.append(base64.b64encode(b.getvalue()).decode())
Image.open(R/'art-source/exp/forest-1.webp').convert('RGB').save(OUT/'mat-arena-forest.webp', quality=90, method=6)   # the EXP Forest (page and fight)
line = ':root{' + ';'.join(f"--mdv{i}:url(data:image/webp;base64,{v})" for i, v in enumerate(views)) + '}/* mdv: build-matdun-art.py */'
s = CSS.read_text(); s = re.sub(r':root\{--mdv0.*?build-matdun-art\.py \*/', lambda m: line, s) if '--mdv0:' in s else s.rstrip() + '\n' + line + '\n'
CSS.write_text(s); print([len(v) for v in views])

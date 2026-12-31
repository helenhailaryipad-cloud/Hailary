#!/usr/bin/env python3
"""The blurred garden beside and below HOME (--soft-garden in stage.css; every other page keeps the deep one): Sky Garden as home shows it (run build-home-places.py first), tiny and out of focus, under a little lilac light."""
import base64, io, re
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance
R = Path(__file__).resolve().parent.parent; css = R / 'src/stage.css'
im = Image.open(R / 'src/assets/sunny-garden.webp').convert('RGB'); w, h = im.size
im = im.crop((0, int(h * .12), w, int(h * .92))).resize((192, 108), Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)).resize((96, 54), Image.LANCZOS)
im = Image.blend(ImageEnhance.Color(im).enhance(1.15), Image.new('RGB', im.size, (238, 226, 244)), .3); b = io.BytesIO(); im.save(b, 'JPEG', quality=92, subsampling=0)
t = css.read_text(); t, n = re.subn(r'(:root:has\(body\[data-screen=home\]\)\{--soft-garden:url\()data:image/jpeg;base64,[^)]+\)', lambda m: m[1] + 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + ')', t); assert n == 1
c = im.resize((1, 1), Image.BOX).getpixel((0, 0)); t = re.sub(r'(html:has\(body\[data-screen=home\]\)\{background:)#[0-9a-f]{6}', lambda m: m[1] + '#%02x%02x%02x' % c, t); css.write_text(t); print('soft garden', c, len(b.getvalue()))

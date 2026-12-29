#!/usr/bin/env python3
"""Pictures of the chest dungeons (chesthall.js, gallop.js).
art-source/realms/chh-chests.webp (4 x 3: small closed | open, big closed | open; blue, gold, violet) and chh-gate.webp (gate asleep | awake) -> one file
assets/generated/chh-chests.webp: 1440 x 1782, three rows of four cells 360 x 330 (feet on the lower edge of a cell), below them the two gates 720 x 792.
art-source/realms/chh-meadow.webp -> assets/generated/chh-meadow.webp (the meadow of Treasure Gallop, 1920 x 2880, a little calmer).
art-source/realms/chh-open.webp -> the golden star of the opening ring, written into src/gallop.js as TGL_STAR (the artifact has no free file place)."""
from pathlib import Path
from PIL import Image, ImageEnhance
import numpy as np
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent; SRC = ROOT / 'scripts/art-source/realms'; OUT = ROOT / 'src/assets/generated'
def clean(im):
    a = np.array(im); a[a[..., 3] < 8] = 0; return Image.fromarray(a)
sheet = clean(Image.open(SRC / 'chh-chests.webp').convert('RGBA')); W, H = sheet.size
al = np.array(sheet)[..., 3] > 40
out = Image.new('RGBA', (1440, 1782)); cuts = [0, int(H * .322), int(H * .645), H]
lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=3)); size = np.bincount(lab.ravel()); size[0] = 0; mids = ndimage.center_of_mass(al, lab, range(n + 1))
arr = np.array(sheet)
for r in range(3):
    for c in range(4):
        # the whole chest that has its middle in this cell (the wings of the big ones reach over the edge of their cell)
        big = max((k for k in range(1, n + 1) if cuts[r] <= mids[k][0] < cuts[r + 1] and W * c // 4 <= mids[k][1] < W * (c + 1) // 4), key=lambda k: size[k]); m = lab == big
        ys = np.where((m & al).sum(1) > 6)[0]; xs = np.where((m & al).sum(0) > 1)[0]
        box = (max(0, xs[0] - 3), ys[0] - 3, min(W, xs[-1] + 4), ys[-1] + 4); one = arr.copy(); one[~m] = 0
        k = min(.49, 356 / (box[2] - box[0])); p = Image.fromarray(one).crop(box); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        assert p.width <= 360 and p.height <= 330, p.size
        out.paste(p, (c * 360 + (360 - p.width) // 2, r * 330 + 330 - p.height))
gate = clean(Image.open(SRC / 'chh-gate.webp').convert('RGBA')); GW = gate.width; box = (24, 160, 1417, 1692)   # the same place in both halves
for i in (0, 1): out.paste(gate.crop((box[0] + i * GW // 2, box[1], box[2] + i * GW // 2, box[3])).resize((720, 792), Image.LANCZOS), (i * 720, 990))
clean(out).save(OUT / 'chh-chests.webp', quality=95, method=6)
Image.open(SRC / 'gallop-hub.webp').convert('RGB').save(OUT / 'gallop-hub.webp', quality=92, method=6)   # the entrance picture (lobby)
f = ImageEnhance.Color(Image.open(SRC / 'chh-meadow.webp').convert('RGB')).enhance(.78); f.save(OUT / 'chh-meadow.webp', quality=90, method=6)
# the hall of six arches (chh-arches.webp: floor and gates in one file) is built by build-arches-art.py

import base64, io, re   # the star: centred square, 132 px
st = Image.open(SRC / 'chh-open.webp').convert('RGBA').crop((1985, 555, 2777, 1377)); a = np.array(st); a[a[..., 3] < 10] = 0; st = Image.fromarray(a); st = st.crop(st.getbbox())
n = max(st.size); q = Image.new('RGBA', (n, n)); q.paste(st, ((n - st.width) // 2, (n - st.height) // 2)); m = io.BytesIO(); q.resize((132, 132), Image.LANCZOS).save(m, 'WEBP', quality=92, method=6)
g = ROOT / 'src/gallop.js'; t = g.read_text(); g.write_text(re.sub(r"const TGL_STAR = '[^']*';", lambda _: "const TGL_STAR = 'data:image/webp;base64," + base64.b64encode(m.getvalue()).decode() + "';", t))

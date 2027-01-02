"""The back accessories alone and big for the Companions page (comp-big-back-<id>, 720 px): on her back they are hardly seen.
Sources: art-source/icons/back-*.webp."""
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent; total = 0
for f in sorted((R / 'art-source/icons').glob('back-*.webp')):
    a = np.array(Image.open(f).convert('RGBA')); a[a[..., 3] < 10] = 0
    im = Image.fromarray(a); im = im.crop(im.getbbox()); im.thumbnail((720, 720), Image.LANCZOS)
    o = R.parent / 'src/assets/generated' / f'comp-big-{f.stem}.webp'; im.save(o, quality=90, alpha_quality=92, method=6); total += o.stat().st_size
    print(o.name, im.size, o.stat().st_size // 1024)
print(total // 1024, 'KB')

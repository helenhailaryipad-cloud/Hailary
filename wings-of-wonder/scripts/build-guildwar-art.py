#!/usr/bin/env python3
"""Guild War art (image model, 2026-12-01).
art-source/guildwar/map.webp (1024 x 1536: light sky realm, nine empty floating islands in three rows; island tops at
the `GW_SPOTS` of guildwar.js) -> gwar-map, full size q93.
art-source/guildwar/keep.webp (1024 x 1024, transparent: white keep on a little floating island) -> gwar-keep: the
rocks and roots under the grass are faded out (rows FADE_FROM..FADE_TO) so the keep stands on the painted islands;
trimmed, full resolution, q95. Prints the trimmed size and the courtyard anchor (GW_KEEP in guildwar.js)."""
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT / 'art-source' / 'guildwar', ROOT.parent / 'src' / 'assets' / 'generated'
FADE_FROM, FADE_TO, ANCHOR = 720, 790, (512, 640)

im = Image.open(SRC / 'map.webp').convert('RGB')
im.save(OUT / 'gwar-map.webp', 'WEBP', quality=93, method=6)
print('gwar-map', im.size, (OUT / 'gwar-map.webp').stat().st_size)

k = np.asarray(Image.open(SRC / 'keep.webp').convert('RGBA')).astype(np.float32)
y = np.arange(k.shape[0], dtype=np.float32)[:, None]
k[..., 3] *= np.clip((FADE_TO - y) / (FADE_TO - FADE_FROM), 0, 1)
k[..., 3][k[..., 3] < 6] = 0
k[k[..., 3] == 0, :3] = 0
keep = Image.fromarray(k.round().astype(np.uint8), 'RGBA')
box = keep.getbbox()
keep = keep.crop(box)
keep.save(OUT / 'gwar-keep.webp', 'WEBP', quality=95, method=6)
ax, ay = (ANCHOR[0] - box[0]) / keep.width * 100, (ANCHOR[1] - box[1]) / keep.height * 100
print('gwar-keep', keep.size, (OUT / 'gwar-keep.webp').stat().st_size, 'anchor %.1f%% %.1f%%' % (ax, ay))

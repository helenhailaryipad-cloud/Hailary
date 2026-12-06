"""Star Rites skins (src/rites.js skinsBy): elf companions and mount cards of every rite.

    art-source/rites/skins/elf-<key>.webp  ->  comp-elf-<key>        (Moonwell, Starfall Vault, Celestial Bloom)

    art-source/rites/hoard/elf-<key>.webp  ->  comp-elf-hoard<key>   (image model, transparent, 1024)
    art-source/icons/mount-<id>.webp       ->  mount-icon-<id>       (the whole creature, no rider or saddle)
The riding pictures are built by build-mounted.py (`mounts hoard-wyrm ember-salamander`) and, for the painted heroes,
build-male-ride.py (art-source/fitting-control/male/ride/empty-<id>.webp).

    python3 scripts/build-hoard-art.py
"""
from pathlib import Path
import importlib.util
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('comp', ROOT/'scripts/build-companions.py'); comp = importlib.util.module_from_spec(spec); spec.loader.exec_module(comp)
SRC = ROOT/'scripts/art-source/rites/hoard'; OUT = ROOT/'src/assets/generated'; HOST = ROOT/'scripts/hosting-art'

def save(name, im):
    im.save(OUT/(name+'.webp'), quality=95, method=6); im.save(HOST/(name+'.avif'), quality=55, speed=4); print(name, im.size)

import sys
ONLY = set(sys.argv[1:])   # optional ids (e.g. hoarddrake): rebuild only those elves, skip the rest
for p in sorted(SRC.glob('elf-*.webp')):
    if ONLY and 'hoard' + p.stem[4:] not in ONLY: continue
    a = comp.arr(Image.open(p)); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    keep = comp.keep_big(a[..., 3] > 0, 60); a[..., 3] = np.where(comp.dilate(keep, 3), a[..., 3], 0)
    cut = comp.img(comp.fit.clean_rgb(a)); cut = cut.crop(cut.getbbox())
    save('comp-elf-hoard' + p.stem[4:], cut)          # full size (image rule: never shrink)
if ONLY: raise SystemExit
for p in sorted((ROOT/'scripts/art-source/rites/skins').glob('elf-*.webp')):
    a = comp.arr(Image.open(p)); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    keep = comp.keep_big(a[..., 3] > 0, 60); a[..., 3] = np.where(comp.dilate(keep, 3), a[..., 3], 0)
    cut = comp.img(comp.fit.clean_rgb(a)); cut = cut.crop(cut.getbbox())
    save('comp-elf-' + p.stem[4:], cut)
for mid in ('hoard-wyrm', 'ember-salamander', 'moon-swan', 'crescent-lynx', 'star-whale', 'meteor-hound', 'petal-qilin', 'bloom-capy'):
    save('mount-icon-' + mid, comp.icon(comp.whole_item(ROOT/f'scripts/art-source/icons/mount-{mid}.webp'), 512))

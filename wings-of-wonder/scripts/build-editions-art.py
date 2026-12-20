"""Limited Editions art (src/editions.js): numbered elves, mount cards and the shop banner (image model).

    art-source/editions/elf-<tier>.webp   ->  comp-elf-ed<tier>        (onyx, crimson, prism)
    art-source/icons/mount-drake-<tier>   ->  mount-icon-drake-<tier>  (the whole creature with its empty saddle)
    art-source/editions/banner.webp       ->  edition-banner           (1536 x 1024)
Wings: build-rites-art.py wings 48 49 50. Riding: build-mounted.py mounts drake-onyx drake-crimson drake-prism,
build-male-ride.py (and --hero for each painted class).
"""
from pathlib import Path
import importlib.util
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('comp', ROOT/'scripts/build-companions.py'); comp = importlib.util.module_from_spec(spec); spec.loader.exec_module(comp)
SRC = ROOT/'scripts/art-source/editions'; OUT = ROOT/'src/assets/generated'; HOST = ROOT/'scripts/hosting-art'

def save(name, im, q=95):
    im.save(OUT/(name+'.webp'), quality=q, method=6); im.save(HOST/(name+'.avif'), quality=55, speed=4); print(name, im.size)

for t in ('onyx', 'crimson', 'prism'):
    a = comp.arr(Image.open(SRC/f'elf-{t}.webp')); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    keep = comp.keep_big(a[..., 3] > 0, 60); a[..., 3] = np.where(comp.dilate(keep, 3), a[..., 3], 0)
    cut = comp.img(comp.fit.clean_rgb(a)); cut = cut.crop(cut.getbbox()); save('comp-elf-ed' + t, cut)
    save('mount-icon-drake-' + t, comp.icon(comp.whole_item(ROOT/f'scripts/art-source/icons/mount-drake-{t}.webp'), 512))
save('edition-banner', Image.open(SRC/'banner.webp').convert('RGB'), 93)

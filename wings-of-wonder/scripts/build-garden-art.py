#!/usr/bin/env python3
"""Sky Garden art (image model, scripts/art-source/garden): background garden-bg (1024 x 1536), the bed garden-plot,
growth stages garden-sprout / garden-young (old shared one) / garden-sprout-<seed id> / garden-young-<seed id> (2026-12-10, both stages per crop), the eight ripe plants garden-<seed id> (ids of Garden.seeds), the watering
can garden-can, the home icon garden-icon, and the farm: garden-farm-bg (three terraces), garden-hen / cow / sheep,
their goods garden-egg / milk / wool and the fence garden-farm-fence. Full resolution, high quality (user rule 2026-11-27).
Second pass (2026-12-05): crops beet / berry / apple / pumpkin (plant + i-<id> item), new products, the Cookhouse building
(garden-cookhouse), ten dishes garden-d-<id> and six garden pets garden-pet-<id> (512 px).

    python3 scripts/build-garden-art.py [names...]     # no names = everything
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT/'scripts/art-source/garden'; OUT = ROOT/'src/assets/generated'
ONLY = set(sys.argv[1:])
for b in ('bg', 'farm-bg', 'work-bg'):
    if ONLY and b not in ONLY: continue
    Image.open(SRC/f'{b}.webp').convert('RGB').save(OUT/f'garden-{b}.webp', quality=92, method=6)
for n in ['plot', 'sprout', 'young', 'sunpetal', 'moonbell', 'dewleaf', 'starberry', 'emberroot', 'lotus', 'wishblossom', 'goldmelon', 'can', 'icon', 'hen', 'cow', 'sheep', 'egg', 'milk', 'wool', 'farm-fence', 'wheat', 'carrot', 'potato', 'i-wheat', 'i-carrot', 'i-potato', 'pig', 'truffle', 'corn', 'i-corn', 'mill', 'bakery', 'dairy', 'loom', 'kitchen', 'flour', 'cornmeal', 'bread', 'cake', 'butter', 'cheese', 'yarn', 'scarf', 'pie', 'soup', 'board',
          'beet', 'berry', 'apple', 'pumpkin', 'i-beet', 'i-berry', 'i-apple', 'i-pumpkin', 'sugar', 'malt', 'bun', 'tart', 'puff', 'cream',
          'yogurt', 'icecream', 'mittens', 'blanket', 'berryjam', 'applejam', 'pumpsoup', 'cookhouse',
          'd-omelette', 'd-stew', 'd-toast', 'd-pancakes', 'd-chowder', 'd-porridge', 'd-roast', 'd-crumble', 'd-risotto', 'd-feast',
          'pet-dog', 'pet-cat', 'pet-bunny', 'pet-duck', 'pet-hedgehog', 'pet-fox', 'pet-pupl', 'pet-pupc'] + [k + '-' + c for k in ('sprout', 'young') for c in ('wheat', 'carrot', 'potato', 'corn', 'beet', 'berry', 'apple', 'pumpkin', 'sunpetal', 'moonbell', 'dewleaf', 'starberry', 'emberroot', 'lotus', 'wishblossom', 'goldmelon')]:
    if ONLY and n not in ONLY: continue
    a = np.array(Image.open(SRC/f'{n}.webp').convert('RGBA')); a[a[..., 3] < 16] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox())
    side = 1024 if n == 'farm-fence' else 512 if n in ('plot', 'mill', 'bakery', 'dairy', 'loom', 'kitchen', 'cookhouse') or n.startswith('pet-') else 384; f = side/max(im.size); im = im.resize((round(im.width*f), round(im.height*f)), Image.Resampling.LANCZOS)
    im.save(OUT/f'garden-{n}.webp', quality=95, method=6); print(n, im.size)
# bees, tomatoes, juices (2026-12-31): sheets bees-a / b / c, 3 x 2 cells of 960
BEES = {'a': ['tomato', 'young-tomato', 'sprout-tomato', 'i-tomato', 'hive', 'juice'], 'b': ['jcarrot', 'jtomato', 'jberry', 'japple', 'honey', 'bee'], 'c': ['honeycake', 'd-pizza', 'd-honeyfish', 'd-tomsoup', 'ginger', 'nectar']}
for k, names in BEES.items():
    if ONLY and not ONLY & set(names): continue
    sh = Image.open(SRC/f'bees-{k}.webp').convert('RGBA')
    for i, n in enumerate(names):
        if ONLY and n not in ONLY: continue
        x0 = i % 3*960 - (36 if n == 'juice' else 0); x1 = i % 3*960 + 960 - (36 if n == 'hive' else 0)   # the ivy of the stand reaches into the hive's cell
        a = np.array(sh.crop((x0, i//3*960, x1, i//3*960 + 960))); a[a[..., 3] < 16] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox())
        side = 512 if n in ('hive', 'juice') else 256 if n == 'bee' else 384; f = side/max(im.size); im.resize((round(im.width*f), round(im.height*f)), Image.Resampling.LANCZOS).save(OUT/f'garden-{n}.webp', quality=95, method=4); print(n, im.size)
# dishes from the plants of the Walk (2026-12-31): one sheet, 2 x 2 cells of 960
if not ONLY or ONLY & {'d-starpie', 'd-mooncake', 'd-curry', 'd-parfait'}:
    sh = Image.open(SRC/'plants-dishes.webp').convert('RGBA')
    for i, n in enumerate(['d-starpie', 'd-mooncake', 'd-curry', 'd-parfait']):
        cy = 900 if i < 2 else 1920   # the steam of the curry begins a little above the middle
        a = np.array(sh.crop((i % 2*960, i//2*900, i % 2*960 + 960, cy))); a[a[..., 3] < 24] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox()); im.thumbnail((512, 512), Image.Resampling.LANCZOS); im.save(OUT/f'garden-{n}.webp', quality=95, method=5); print(n, im.size)

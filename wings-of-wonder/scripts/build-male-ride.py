#!/usr/bin/env python3
"""Saber riding (2026-11-29): the male hero on every mount without new art per mount x look.
Sources in art-source/fitting-control/male/ride/ (image model, 1024 x 1024, same frame as art-source/mounted/):
  empty-<mount>.webp   the mount painting with the rider erased (empty saddle); silver-tabby = mounted/base.webp
  <look>.webp          the Saber in one look riding the EMPTY Silver Tabby (an edit of empty-silver-tabby)
Outputs (src/assets/generated, 1024 x 936 = rows TOP..BOTTOM like build-mounted.py):
  male-mount-<mount>   the empty creature
  male-ride-<look>     the rider alone: every pixel of <look> that differs from the empty tabby
The game draws male-mount-<mount> + male-ride-<look> (composeSaberRide in heroes.js).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'scripts/art-source/fitting-control/male/ride', ROOT / 'src/assets/generated'
TOP, BOTTOM = 44, 980
def arr(p): return np.array(Image.open(p).convert('RGBA').resize((1024, 1024), Image.LANCZOS)).astype(np.float32)
def dil(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 127
def ero(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * r + 1))) > 127
def big(m, area):
    from PIL import ImageDraw
    work = Image.fromarray((m * 255).astype(np.uint8)); out = np.zeros_like(m); seen = np.zeros_like(m)
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        ImageDraw.floodfill(work, (int(x), int(y)), 128); c = np.array(work) == 128; seen |= c
        if c.sum() >= area: out |= c
        work.paste(0, mask=Image.fromarray((c * 255).astype(np.uint8)))
    return out
# Every rider / empty mount is first kept as its own picture in a build cache (untracked), then packed into atlases of
# 4 x 2 cells of 1024 x 936 (`<prefix>-riders-<n>`, `male-mounts-<n>`): the chat artifact allows only 511 files.
CACHE = ROOT / 'scripts/.build-cache/ride'; CACHE.mkdir(parents=True, exist_ok=True)
def save(name, a):
    a = a.copy(); a[a[..., 3] == 0, :3] = 0
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).crop((0, TOP, 1024, BOTTOM)).save(CACHE / f'{name}.png')
def atlas(names, base, first=0, clear=True):
    at = {}
    if clear:
        for old in OUT.glob(base + '-*.webp'): old.unlink()
    for n in range(0, len(names), 8):
        group = names[n:n + 8]; sheet = Image.new('RGBA', (1024 * min(4, len(group)), 936 * ((len(group) + 3) // 4)))
        for i, (key, file) in enumerate(group):
            sheet.alpha_composite(Image.open(file).convert('RGBA'), (1024 * (i % 4), 936 * (i // 4))); at[key] = [first + n // 8, i]
        sheet.save(OUT / f'{base}-{first + n // 8}.webp', quality=93, method=6); print(base, first + n // 8, [k for k, _ in group])
    return at
comp = lambda a: a[..., :3] * (a[..., 3:4] / 255) + 128 * (1 - a[..., 3:4] / 255)
# `--hero mage`: the Caster's riders (art-source/fitting-control/mage/ride/<look>.webp -> mage-ride-<look>), measured against
# the same empty tabby; the empty mounts are shared (male-mount-<mount>).
HERO = sys.argv[sys.argv.index('--hero') + 1] if '--hero' in sys.argv else None   # mage | rogue
MAGE = bool(HERO)
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''   # `--only sew`: just this group of looks
args = [a for a in sys.argv[1:] if a not in ('--hero', HERO, '--only', ONLY)]
only = set(args); want = lambda n: not only or n in only
# Without names only items missing from the cache (or older than their source) are built.
fresh = lambda name, src: not only and (CACHE / f'{name}.png').exists() and (CACHE / f'{name}.png').stat().st_mtime >= src.stat().st_mtime
E = arr(SRC / 'empty-silver-tabby.webp')
RIDERS, PREFIX = (ROOT / 'scripts/art-source/fitting-control' / HERO / 'ride', HERO) if HERO else (SRC, 'male')
for p in ([] if MAGE or ONLY else sorted(SRC.glob('empty-*.webp'))):
    k = p.stem[6:]
    if want(k) and not fresh('male-mount-' + k, p): save('male-mount-' + k, arr(p)); print('mount', k)
for p in sorted(RIDERS.glob(ONLY + '*.webp')):
    if p.stem.startswith('empty-') or not want(p.stem) or fresh(PREFIX + '-ride-' + p.stem, p): continue
    P = arr(p); d = np.maximum(np.abs(comp(P) - comp(E)).max(-1), np.where(E[..., 3] < 40, P[..., 3] - E[..., 3], 0))   # alpha too: a silver blade over the empty background is close to grey
    yy, xx = np.mgrid[0:1024, 0:1024]; HEAD = (xx >= 690) & (yy <= 520) & (E[..., 3] > 40)   # only where the cat is: a long blade over empty sky stays   # the tabby's head: the model redraws it a little; the rider never reaches it
    d = np.where(HEAD, 0, d)
    # The image model redrew the tabby's chest, front legs and breast strap in these paintings (fur and strap stuck to the rider
    # on every other mount, 2026-12-17): nothing of the rider lies right of x 575 below y 400 there, so that part is the cat.
    if (PREFIX, p.stem) in {('rogue', 'supmermaid'), ('rogue', 'supfrost'), ('rogue', 'supstar')}: d = np.where(((xx >= 575) & (yy >= 400)) | ((xx >= 690) & (yy <= 520)), 0, d)   # + the redrawn ear
    if (PREFIX, p.stem) == ('rogue', 'supmermaid'): d = np.where((xx >= 505) & (yy >= 650), 0, d)   # fur under her boot
    core = big(dil(ero(d > 34, 2), 2), 3000)
    m = core.copy()
    for _ in range(14): m |= dil(m, 1) & (d > 10)
    m = dil(ero(m, 1), 1) | core
    soft = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255
    out = P.copy(); out[..., 3] = P[..., 3] * soft; out[..., 3] = np.where(out[..., 3] < 16, 0, out[..., 3])
    save(PREFIX + '-ride-' + p.stem, out); print('rider', p.stem, int(m.sum()))

# Atlases from the whole cache (also items built in earlier runs), and their places in heroes.js (RIDE_AT.<prefix>).
import json, re
def write_at(key, at):
    H = ROOT / 'src/heroes.js'; t = H.read_text()
    line = 'RIDE_AT.' + key + ' = ' + json.dumps(at, separators=(', ', ': ')) + ';'   # keys keep quotes: mount ids have dashes
    t = re.sub(r'RIDE_AT\.' + key + r' = \{[^\n]*\};', line, t) if ('RIDE_AT.' + key + ' = ') in t else t.replace('const RIDE_AT = {};', 'const RIDE_AT = {};\n' + line, 1)
    H.write_text(t)
riders = sorted((f.stem[len(PREFIX) + 6:], f) for f in CACHE.glob(PREFIX + '-ride-*.png'))
if ONLY:
    at = json.loads(re.search(r'RIDE_AT\.' + PREFIX + r' = (\{[^\n]*\});', (ROOT / 'src/heroes.js').read_text()).group(1)); at.update(atlas([r for r in riders if r[0].startswith(ONLY)], PREFIX + '-riders', {'sup': 100, 'pact': 200, 'xm': 300, 'hd': 400, 'jn': 500, 'sew': 600}[ONLY], False))
else:
    # Supreme looks' riders (`sup<set>`) go into their own atlases from number 100 (chat asset store).
    at = atlas([r for r in riders if not r[0].startswith(('sup', 'pact', 'xm', 'hd', 'jn', 'sew'))], PREFIX + '-riders')
    at.update(atlas([r for r in riders if r[0].startswith('sup')], PREFIX + '-riders', 100, False))
    at.update(atlas([r for r in riders if r[0].startswith('pact')], PREFIX + '-riders', 200, False))   # Star Pact looks (2026-12-15)
    at.update(atlas([r for r in riders if r[0].startswith('xm')], PREFIX + '-riders', 300, False))   # Holiday Shop looks (2026-12-16)
    at.update(atlas([r for r in riders if r[0].startswith('hd')], PREFIX + '-riders', 400, False))   # Jan-Feb holidays (2026-12-20)
    at.update(atlas([r for r in riders if r[0].startswith('jn')], PREFIX + '-riders', 500, False)); at.update(atlas([r for r in riders if r[0].startswith('sew')], PREFIX + '-riders', 600, False))   # Ice Lantern Festival (2026-12-20)
write_at(PREFIX, at)
if not HERO and not ONLY:
    # Star Rites mounts go last so the places of the older mounts stay the same.
    LAST = ['hoard-wyrm', 'ember-salamander', 'moon-swan', 'crescent-lynx', 'star-whale', 'meteor-hound', 'petal-qilin', 'bloom-capy', 'frostbell-reindeer', 'frostpaw-bear', 'fortune-lion', 'rose-fawn', 'aurora-owl', 'drake-onyx', 'drake-crimson', 'drake-prism']
    mounts = sorted(((f.stem[11:], f) for f in CACHE.glob('male-mount-*.png')), key=lambda m: (m[0] in LAST, LAST.index(m[0]) if m[0] in LAST else 0, m[0]))
    write_at('mounts', atlas(mounts, 'male-mounts'))

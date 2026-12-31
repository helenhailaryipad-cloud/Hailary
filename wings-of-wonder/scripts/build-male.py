#!/usr/bin/env python3
"""Male hero (Saber) art, first slice (user 2026-11-29: "the more muscular the more interesting", "a sword for the
muscular one"). Same idea as Reina's wardrobe: paintings made on ONE bald base body are split into layers.

Sources in art-source/fitting-control/male/ (image model, 1024 x 1536):
  base.webp          bald muscular elf in plain shorts (candidate "2++")
  dress-<id>.webp    the base wearing an outfit (bald, empty hands)
  hair-<n>.webp      the base with a hairstyle only
  sword-<n>.webp     a greatsword alone, vertical, tip down
Outputs (src/assets/generated):
  male-body, male-dress-<id> (+ -erase), male-hair-<n>, male-sword-<n> (trimmed)  -> layers for his later wardrobe
  male-look-<id>     the composed default look (sword planted in his right fist, behind the body; 1024 x 1536)
Prints SWORD grip metadata.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

import sys
ROOT = Path(__file__).resolve().parent.parent
# `--hero mage` builds the Caster from art-source/fitting-control/mage (looks + fight frames only; CASTER_FIGHT).
# `--hero rogue` builds the Assassin the same way (ROGUE_FIGHT, third frame 'strike').
HERO = sys.argv[sys.argv.index('--hero') + 1] if '--hero' in sys.argv else 'male'
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''   # `--only sew`: just the looks whose id starts so; everything else and its places stay untouched
MAGE = HERO == 'mage'
PREFIX, CONST, LAST = {'male': ('male', 'SABER_FIGHT', 'slash'), 'mage': ('mage', 'CASTER_FIGHT', 'cast'), 'rogue': ('rogue', 'ROGUE_FIGHT', 'strike'), 'summ': ('summ', 'SUMMON_FIGHT', 'cast'), 'pal': ('pal', 'PALADIN_FIGHT', 'smash')}[HERO]
# Face boxes for heroes whose weapon or spell rises above the head (every look keeps the base framing).
FACE_BOX = {'mage': (375, 50, 605, 280), 'summ': (365, 60, 595, 290)}.get(HERO)
SRC, OUT = ROOT / 'scripts/art-source/fitting-control' / PREFIX, ROOT / 'src/assets/generated'
FIST = (785, 690)      # centre of his right fist in the dressed paintings (measured; the base fist sits a bit lower)
GROUND = 1492          # where the sword's tip rests
HEAD_Y = 178           # above this line nothing of an outfit is taken (the head is never repainted)

def arr(p): return np.array(Image.open(p).convert('RGBA')).astype(np.float32)
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def dil(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 127
def ero(m, r): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * r + 1))) > 127
def big(m, area):
    # connected parts of at least `area` pixels (labels with PIL's flood fill, no scipy needed)
    lab = Image.fromarray((m * 255).astype(np.uint8)); out = np.zeros_like(m); seen = np.zeros_like(m)
    from PIL import ImageDraw
    work = lab.copy()
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        ImageDraw.floodfill(work, (int(x), int(y)), 128)
        c = np.array(work) == 128; seen |= c
        if c.sum() >= area: out |= c
        work.paste(0, mask=Image.fromarray((c * 255).astype(np.uint8)))
    return out
def diff(p, b):
    comp = lambda a: a[..., :3] * (a[..., 3:4] / 255) + 128 * (1 - a[..., 3:4] / 255)
    return np.abs(comp(p) - comp(b)).max(-1)
def clean(a):
    a = a.copy(); a[a[..., 3] == 0, :3] = 0; return a
def save(name, a, q=93):
    im = img(clean(a)); im.save(OUT / f'{name}.webp', quality=q, method=6); return im

if HERO == 'male' and not ONLY:
    B = arr(SRC / 'base.webp')
    H, W = B.shape[:2]; yy = np.mgrid[0:H, 0:W][0]
    save('male-body', B)

    def layer(P, allow):
        d = diff(P, B)
        core = big(dil(ero((d > 22) & allow, 1), 1), 300)
        grown = core.copy()
        for _ in range(10): grown |= dil(grown, 1) & (d > 8) & allow
        m = core | grown
        m |= dil(m, 4) & (B[..., 3] < 8) & (P[..., 3] > 0) & allow
        return m

    for p in sorted(SRC.glob('dress-*.webp')):
        P = arr(p); m = layer(P, yy >= HEAD_Y)
        raw = (B[..., 3] > 0) & (P[..., 3] < 60) & dil(m, 12) & (yy >= HEAD_Y)
        erase = dil(big(raw, 40), 1) & raw
        out = P.copy(); out[..., 3] = np.where(m, P[..., 3], 0); save('male-' + p.stem, out)
        e = np.zeros_like(P); e[..., 3] = np.where(erase, 255, 0); save('male-' + p.stem + '-erase', e, 80)
        print(p.stem, 'garment px', int(m.sum()), 'erase px', int(erase.sum()))

    for p in sorted(SRC.glob('hair-*.webp')):
        P = arr(p); m = layer(P, yy < 560)
        out = P.copy(); out[..., 3] = np.where(m, P[..., 3], 0); save('male-' + p.stem, out)
        print(p.stem, 'hair px', int(m.sum()))

    swords = {}
    for p in sorted(SRC.glob('sword-*.webp')):
        S = Image.open(p).convert('RGBA'); S = S.crop(S.split()[3].point(lambda v: 255 if v > 12 else 0).getbbox())
        a = np.array(S)[..., 3] > 40
        # grip = the narrowest dark band between the guard and the pommel in the top quarter
        rows = range(int(S.height * .03), int(S.height * .3)); w = {y: a[y].sum() for y in rows}; narrow = min(w.values())
        grip = [y for y in rows if w[y] <= narrow * 1.3]   # the wrapped grip: the long narrow band between pommel and guard
        grip_y = (grip[0] + grip[-1]) // 2
        S.save(OUT / f'male-{p.stem}.webp', quality=93, method=6)
        swords[p.stem] = (S.width, S.height, grip_y)
        print(p.stem, S.size, 'grip y', grip_y)

    def compose(dress, hair, sword):
        canvas = Image.new('RGBA', (W, H))
        sw, sh, gy = swords[sword]; scale = (GROUND - FIST[1]) / (sh - gy)
        S = Image.open(OUT / f'male-{sword}.webp').resize((round(sw * scale), round(sh * scale)), Image.LANCZOS)
        canvas.alpha_composite(S, (FIST[0] - S.width // 2, FIST[1] - round(gy * scale)))
        body = arr(OUT / 'male-body.webp'); er = arr(OUT / f'male-{dress}-erase.webp')[..., 3] > 127
        body[..., 3] = np.where(er, 0, body[..., 3]); canvas.alpha_composite(img(body))
        canvas.alpha_composite(Image.open(OUT / f'male-{dress}.webp').convert('RGBA'))
        canvas.alpha_composite(Image.open(OUT / f'male-{hair}.webp').convert('RGBA'))
        return canvas

    look = compose('dress-ranger', 'hair-1', 'sword-1')
    look = look.crop(look.split()[3].getbbox())
    look.save(OUT / 'male-look-ranger.webp', quality=93, method=6)
    print('male-look-ranger', look.size)


# The looks shown in the game: one full painting per outfit set (outfit + hairstyle + sword), image-model edits of the
# composed first look so his right fist really grips the sword: male/looks/<id>.webp -> male-look-<id>, face male-face-<id>.
for lp in sorted((SRC / 'looks').glob(ONLY + '*.webp')):
    L = Image.open(lp).convert('RGBA')
    if FACE_BOX:   # the staff / rune circle rises above the head, so the face box is fixed
        L.crop(FACE_BOX).resize((256, 256), Image.LANCZOS).save(OUT / f'{PREFIX}-face-{lp.stem}.webp', quality=93, method=6)
    L = L.crop(L.split()[3].point(lambda v: 255 if v > 12 else 0).getbbox())
    # Full size (2026-11-30): the chat artifact keeps the big pictures in its asset store; its version carries 0.75
    # copies made by build-chat-preview.py as a fallback (they were the stored size before, to fit 256 MiB).
    L.save(OUT / f'{PREFIX}-look-{lp.stem}.webp', quality=93, method=6)
    a = np.array(L)[..., 3] > 40; top = int(np.argmax(a.any(1))); xs = np.where(a[top + 60])[0]; cx = int(xs.mean())
    side = int(L.height * .16); F = L.crop((cx - side // 2, top + 10, cx + side // 2, top + 10 + side)).resize((256, 256), Image.LANCZOS)
    if not FACE_BOX: F.save(OUT / f'{PREFIX}-face-{lp.stem}.webp', quality=93, method=6)
    print(f'{PREFIX}-look-{lp.stem}', L.size, 'face', (cx, top))

# Battle frames of the Saber (image-model paintings of the dressed look facing right): ready stance, wind-up overhead,
# the slash done. One sheet `male-fight-<dress>` of three 1536 x 1024 rows; FIGHT meta = feet centre x and ground y per
# frame (the game anchors every frame on his feet), printed for app code (SABER_FIGHT in heroes.js).
FIGHT = {}; SHEETS = {}
for dress in sorted({p.name.split('-')[0] for p in (SRC / 'fight').glob(ONLY + '*-ready.webp')}):
    sheet = Image.new('RGBA', (1536, 3072)); meta = []
    for k, f in enumerate(('ready', 'windup', LAST)):
        F = Image.open(SRC / 'fight' / f'{dress}-{f}.webp').convert('RGBA').resize((1536, 1024), Image.LANCZOS)
        a = np.array(F)[..., 3] > 60; ys = np.where(a.any(1))[0]; ground = int(ys.max())
        band = a[max(0, ground - 40):ground + 1]; xs = np.where(band.any(0))[0]
        meta.append([int((xs.min() + xs.max()) / 2), ground, int(ys.min())])
        F = Image.fromarray(clean(np.array(F).astype(np.float32)).astype(np.uint8)); sheet.alpha_composite(F, (0, 1024 * k))
    # FIGHT meta is in 1536 x 1024 row units; saberDraw scales by the sheet's real height (full or 0.75 copy).
    SHEETS[dress] = sheet   # full size (1536 x 3072 a look); the chat version gets 0.75 copies (build-chat-preview.py)
    print(f'{PREFIX} fight {dress}', meta); FIGHT[dress] = meta
# Two looks per file (`<prefix>-fights-<n>`, 2304 x 2304): the chat artifact allows only 511 files. AT = look -> [file, column].
AT = {}
for old in OUT.glob(f'{PREFIX}-fight-*.webp') if not ONLY else []: old.unlink()
for old in OUT.glob(f'{PREFIX}-fights-*.webp') if not ONLY else []: old.unlink()
# Supreme looks pair up in their own files from number 100 (full size, asset store); the others stay as they were.
# Star Pact looks (2026-12-15) pair up from number 200 the same way.
# Holiday Shop looks (`xm...`, 2026-12-16, season.js) from number 300; the Jan-Feb holidays (`hd...`, 2026-12-20) from 400, the Ice Lantern Festival (`jn...`) from 500.
for group, first in (([d for d in sorted(SHEETS) if not d.startswith(('sup', 'pact', 'xm', 'hd', 'jn', 'sew'))], 0), ([d for d in sorted(SHEETS) if d.startswith('sup')], 100), ([d for d in sorted(SHEETS) if d.startswith('pact')], 200), ([d for d in sorted(SHEETS) if d.startswith('xm')], 300), ([d for d in sorted(SHEETS) if d.startswith('hd')], 400), ([d for d in sorted(SHEETS) if d.startswith('jn')], 500), ([d for d in sorted(SHEETS) if d.startswith('sew')], 600)):
    for n in range(0, len(group), 2):
        pair = group[n:n + 2]; W = SHEETS[pair[0]].width; num = first + n // 2
        atlas = Image.new('RGBA', (W * len(pair), SHEETS[pair[0]].height))
        for col, d in enumerate(pair): atlas.alpha_composite(SHEETS[d], (W * col, 0)); AT[d] = [num, col]
        atlas.save(OUT / f'{PREFIX}-fights-{num}.webp', quality=92, method=6)
        print(f'{PREFIX}-fights-{num}', pair)

# Write the anchors and the atlas places into heroes.js (e.g. SABER_FIGHT, SABER_FIGHT_AT).
import json, re
H = ROOT / 'src/heroes.js'; t = H.read_text()
if ONLY:   # keep what stands there, add the new ones
    par = lambda name: json.loads(re.sub(r'(\w+):', r'"\1":', re.search(r'const ' + name + r' = (\{[^\n]*\});', t).group(1)))
    FIGHT = {**par(CONST), **FIGHT}; AT = {**par(CONST + '_AT'), **AT}
js = lambda o: json.dumps(o, separators=(', ', ': ')).replace('"', '')
t = re.sub(r'const ' + CONST + r' = \{[^\n]*\};', 'const ' + CONST + ' = ' + js(FIGHT) + ';', t)
line = 'const ' + CONST + '_AT = ' + js(AT) + ';'
t = re.sub(r'const ' + CONST + r'_AT = \{[^\n]*\};', line, t) if ('const ' + CONST + '_AT = ') in t else t.replace('const ' + CONST + ' = ', line + '\nconst ' + CONST + ' = ', 1)
H.write_text(t)

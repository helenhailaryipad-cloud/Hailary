"""Pixel-accurate wardrobe layers (v2).

The older fitting layers were cut with hand-traced polygons, which left hard
edges, slivers of the base bodysuit and a pasted polygonal hand. This builder
derives each layer per pixel instead:

* Dresses painted on the fixed base body (Emerald Leaves, Leaflight) are
  extracted as "every pixel that differs from the base body". Compositing the
  layer over the unchanged body reproduces the original painting exactly, so
  the neck, shoulders and the hand on the hip need no masks at all.
* The hand that rests on the hip is matted from the base body by colour
  (skin vs. bodysuit) for garment-only art that covers the hip.
* Hair layers cut from head portraits get their polygon gaps next to the
  ear/temple filled with hair colour and stray remnants removed.

Requires Pillow (with WebP + AVIF) and NumPy. Run from the project root:
    python3 scripts/build-fitting-v2.py
Review the contact sheets it writes to /tmp before committing changed assets.
"""
from pathlib import Path
from collections import deque
import re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'scripts/art-source'
OUT = ROOT / 'src/assets/generated'
HOST = ROOT / 'scripts/hosting-art'
FRAME = (500, 800)
BODY_SIZE = (500, 750)
BODY_Y = 40
# Layers made from the 1024 x 1536 paintings are saved at twice the frame (1000 x 1600, user 2026-12-01: "do not
# save on size"); the compositor always draws a layer into the 500 x 800 frame, whatever its pixel size.
HI = 2

# ---------- helpers ----------
def arr(im): return np.array(im.convert('RGBA')).astype(np.float32)
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def to_frame(im, s=1):
    im = im.convert('RGBA'); frame = (FRAME[0]*s, FRAME[1]*s); size = (BODY_SIZE[0]*s, BODY_SIZE[1]*s)
    if im.size == frame: return im
    if im.size == FRAME: return im.resize(frame, Image.Resampling.LANCZOS)
    if im.size != size: im = im.resize(size, Image.Resampling.LANCZOS)
    fr = Image.new('RGBA', frame); fr.alpha_composite(im, (0, BODY_Y*s)); return fr
def build_body():
    """The fixed body at twice the frame (1000 x 1500); the compositor draws it at (0, 40), 500 x 750."""
    im = Image.open(SRC/'fitting-control/base-v2.png').convert('RGBA').resize((BODY_SIZE[0]*HI, BODY_SIZE[1]*HI), Image.Resampling.LANCZOS)
    im = img(clean_rgb(arr(im))); im.save(OUT/'fit-control-body.webp', lossless=True); im.save(HOST/'fit-control-body.avif', quality=80, speed=4)
def dilate(m, r=1): return np.array(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2*r+1))) > 127
def erode(m, r=1): return np.array(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MinFilter(2*r+1))) > 127
def flood(mask, seeds):
    h, w = mask.shape; out = np.zeros_like(mask, bool); q = deque()
    for x, y in seeds:
        if 0 <= x < w and 0 <= y < h and mask[y, x] and not out[y, x]: out[y, x] = True; q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x+dx, y+dy
            if 0 <= nx < w and 0 <= ny < h and mask[ny, nx] and not out[ny, nx]: out[ny, nx] = True; q.append((nx, ny))
    return out
def components(mask):
    seen = np.zeros_like(mask, bool)
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        c = flood(mask & ~seen, [(x, y)]); seen |= c; yield c
def keep_big(mask, minarea):
    out = np.zeros_like(mask)
    for c in components(mask):
        if c.sum() >= minarea: out |= c
    return out
def fill_holes(mask, maxarea):
    out = mask.copy()
    for c in components(~mask):
        if c.sum() <= maxarea and not (c[0].any() or c[-1].any() or c[:, 0].any() or c[:, -1].any()): out |= c
    return out
def path_points(d):
    toks = re.findall(r'[MLQHVZ]|-?\d+\.?\d*', d); subs = []; pts = []; i = 0; cur = (0, 0); cmd = None
    while i < len(toks):
        if toks[i] in 'MLQHVZ': cmd = toks[i]; i += 1
        if cmd == 'Z':
            if pts: subs.append(pts); pts = []
            continue
        if cmd == 'M':
            if pts: subs.append(pts); pts = []
            cur = (float(toks[i]), float(toks[i+1])); i += 2; pts.append(cur); cmd = 'L'
        elif cmd == 'L': cur = (float(toks[i]), float(toks[i+1])); i += 2; pts.append(cur)
        elif cmd == 'H': cur = (float(toks[i]), cur[1]); i += 1; pts.append(cur)
        elif cmd == 'V': cur = (cur[0], float(toks[i])); i += 1; pts.append(cur)
        elif cmd == 'Q':
            c = (float(toks[i]), float(toks[i+1])); e = (float(toks[i+2]), float(toks[i+3])); i += 4
            for t in np.linspace(0, 1, 13)[1:]:
                pts.append(((1-t)**2*cur[0]+2*(1-t)*t*c[0]+t*t*e[0], (1-t)**2*cur[1]+2*(1-t)*t*c[1]+t*t*e[1]))
            cur = e
    if pts: subs.append(pts)
    return subs
def path_mask(d, size):
    m = Image.new('L', size, 0); dr = ImageDraw.Draw(m)
    for s in path_points(d): dr.polygon(s, fill=255)
    return np.array(m) > 127
def poly_mask(points, size=FRAME):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(points, fill=255); return np.array(m) > 127
def diff(p, b):
    """Largest channel difference with both images composited on mid grey."""
    def comp(a): al = a[..., 3:4]/255; return a[..., :3]*al + 128*(1-al)
    return np.abs(comp(p)-comp(b)).max(-1)
def clean_rgb(a, bleed=6):
    """Blank the colour hidden under transparent pixels (it would still be
    compressed and shipped), keeping a few pixels of edge colour so lossy
    compression cannot darken the outline."""
    a = a.copy(); known = a[..., 3] > 0; col = a[..., :3].copy(); col[~known] = 0
    for _ in range(bleed):
        acc = np.zeros_like(col); cnt = np.zeros(known.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            k = np.roll(np.roll(known, dy, 0), dx, 1); acc += np.roll(np.roll(col, dy, 0), dx, 1)*k[..., None]; cnt += k
        todo = ~known & (cnt > 0)
        col[todo] = acc[todo]/cnt[todo][:, None]; known |= todo
    a[..., :3] = col; return a
def save(name, im, quality=80):
    im = img(clean_rgb(arr(im)))
    im.save(OUT/(name+'.webp'), lossless=True)
    im.save(HOST/(name+'.avif'), quality=quality, speed=4)   # compact copy for the hosted bundle
    return im
def suit_mask(a):
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    return (A > 128) & (R-G < 40) & (R > 150) & (R-B > 20) & (R-B < 75)
def bodysuit(a):
    """The torso bodysuit only: the largest cream region (not eye whites or highlights)."""
    best = None
    for c in components(dilate(erode(suit_mask(a), 1), 1)):
        if best is None or c.sum() > best.sum(): best = c
    return best
def skin_like(a):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    return (a[..., 3] > 128) & (R-G > 42) & (R > 170) & (G-B > 10) & (G > 120)

body_hi = Image.open(SRC/'fitting-control/base-v2.png').convert('RGBA')
body = to_frame(Image.open(OUT/'fit-control-body.webp'))
B = arr(body)

# ---------- hand resting on the hip ----------
def build_hand():
    suit = suit_mask(B); yy, xx = np.mgrid[0:800, 0:500]
    roi = (xx >= 186) & (xx <= 252) & (yy >= 274) & (yy <= 328)
    R, G = B[..., 0], B[..., 1]
    # pale anti-aliased pixels touching the bodysuit are suit, not hand
    pale = dilate(suit, 1) & (R-G < 52) & (R > 190)
    hand = flood((B[..., 3] > 40) & ~dilate(erode(suit, 1), 1) & ~pale & roi, [(215, 300)])
    wrist = 204-(yy-280)*0.28                      # soft start inside any cuff
    fade = np.clip((xx-(wrist-7))/7, 0, 1)
    out = B.copy(); out[..., 3] = np.where(hand, B[..., 3], 0)*fade
    return save('fit-control-hand', img(out))

# ---------- outfits painted on the fixed base body ----------
def painted_layer(P, Bb, allow=None, free=None):
    """Split a full-figure painting made on the base body into the garment
    layer and the body pixels it hides.

    Garment = every pixel that differs from the base body, followed outwards
    through faint differences (sheer cloth over skin). The head is never
    repainted. Wherever the painting is empty but the base body is not (a calf
    wider than its boot, bare toes), the body must be hidden: that is `erase`.
    Compositing body-minus-erase plus the garment reproduces the painting.
    """
    H, W = P.shape[:2]; k = W/500; r = lambda v: max(1, round(v*k))
    yy = np.mgrid[0:H, 0:W][0]
    head = (Bb[..., 3] > 40) & (yy < (148-BODY_Y)*H/750 + (BODY_Y if H == 800 else 0))
    if free is not None: head &= ~free     # shooting pose: the raised forearm lies as high as the chin, its sleeve is cloth, not head
    ok = ~head if allow is None else (allow & ~head)
    d = diff(P, Bb)
    core = keep_big(dilate(erode((d > 20) & ok, 1), 1), int(150*k*k))
    grown = core.copy()
    # Faint differences on bare skin are repaint noise, not cloth: only follow
    # them when they are clear (a shadow the garment casts) or not skin at all.
    faint = (d > 5) & ((d > 12) | ~(skin_like(P) & skin_like(Bb)))
    for _ in range(r(12)): grown |= dilate(grown, 1) & faint & ok
    m = core | (dilate(erode(grown, r(1.5)), r(1.5)) & grown)     # no hairline tendrils
    m |= dilate(bodysuit(Bb), r(5)) & (P[..., 3] > 0) & ok          # the bodysuit never shows
    m |= dilate(m, r(5)) & (Bb[..., 3] < 8) & (P[..., 3] > 0) & ok  # soft outer edges stay soft
    m = fill_holes(m, int(150*k*k))
    # The hand resting on her hip: re-shaded skin there is not cloth (it left light streaks on the fingers).
    xx = np.mgrid[0:H, 0:W][1]
    if H == 800: hand = (xx > 181) & (xx < 259) & (yy > 262) & (yy < 338)          # 500 x 800 frame
    else: hand = (xx > 370*W/1024) & (xx < 530*W/1024) & (yy > 455*H/1536) & (yy < 610*H/1536)   # 1024 x 1536 painting
    m &= ~(hand & skin_like(P) & skin_like(Bb) & (d < 60))
    # Real hidden areas are several pixels wide; one-pixel rims where the two
    # silhouettes merely anti-alias differently are left alone.
    raw = (Bb[..., 3] > 0) & (P[..., 3] < 60) & dilate(m, r(10)) & ok
    solid = keep_big(dilate(erode(raw, r(1)), r(1)) & raw, int(12*k*k))
    erase = dilate(solid, r(1)) & raw
    # Around boots and shoes the body's own soft outline would glow beside the leather.
    low = yy > (H*0.55)
    erase |= raw & low & dilate(m, r(3))
    return m, erase
def save_painted(name, P, m, erase, s=1):
    out = P.copy(); out[..., 3] = np.where(m, P[..., 3], 0)
    layer = save('fit-control-'+name, to_frame(img(out), s), 72)
    icon = layer.crop(layer.getbbox()); icon.thumbnail((128*s, 146*s), Image.Resampling.LANCZOS)
    tile = Image.new('RGBA', (144*s, 160*s)); tile.alpha_composite(icon, ((144*s-icon.width)//2, (160*s-icon.height)//2))
    if name != 'leaflight': save('fit-icon-'+name, tile)     # wardrobe card picture
    e = np.zeros_like(P); e[..., 3] = np.where(erase, 255, 0)
    save('fit-control-'+name+'-erase', to_frame(img(e), s), 50)
    return layer

# Emerald Leaves and Amethyst Lace were the last two at 500 x 750 (blurred beside the others, the gold rim of the collar cut off; user, 2026-12-30): repainted at 1024 x 1536 like the rest.
def build_grove(): return build_painted('grove')
def build_frostlace(): return build_painted('frostlace')

PAINTED = ['emberveil', 'dawnpetal', 'nightbloom', 'sunweave', 'tidal', 'willow', 'stardust', 'pearl', 'sapphire',
           'aurora', 'rosethorn', 'seafoam', 'ravenwing', 'sunflower', 'frostqueen', 'autumn', 'starlit', 'coral', 'jade',
           'phoenix', 'snowqueen', 'peacock', 'galaxy', 'mermaid', 'icequeen', 'sweetheart', 'dragonempress',   # Supreme Set exclusives
           *['throse', 'thdragonling', 'thpumpkin', 'thharvest', 'thpirate', 'thclockwork', 'thholly', 'thlantern', 'thseaside', 'thidol', 'thocean', 'thhourglass', 'tharcade', 'thinferno', 'thfairy', 'thstarmoon',
            'thsakura', 'thmeadow', 'thcandy', 'thteaparty', 'thbunny', 'thcarnival', 'thlibrary', 'thmelody', 'thsnowfall', 'thnorthlight', 'thoasis', 'thtropic', 'thpapillon', 'thkitty', 'thfoxwood', 'throyal', 'thknight', 'thowl', 'thstorm', 'thgem', 'thhoney', 'thrainbow', 'thgothic', 'thlotus'],   # fashion themes (frame + bubble + gown + bow)
           'swim',   # swimsuit for Moonpool Springs (2026-12-12, gathering.js; not sold)
           'win1', 'win2', 'win3',   # the best three pairs of Two Wings (2026-12-28, parade.js; not sold)
           'pactlantern', 'pactmoon', 'pactpicnic', 'pactcomet',   # Star Pact union outfits (2026-12-15, pact.js; not sold)
           'xmsnow', 'xmtree', 'xmpenguin', 'xmelf', 'xmfairy', 'xmangel', 'hdqipao', 'hdlion', 'hdharlequin', 'hdvenice', 'hdcupid', 'hdrose', 'jnicelan', 'jnaurora', 'sewlinen', 'sewdawn']   # Holiday Shop costumes (2026-12-16, season.js)
def build_painted(name):  # repainted on the base body at 1024 x 1536
    P = arr(Image.open(SRC/'fitting-control/painted'/(name+'.png')))
    free = None
    if name == 'grove':       # its collar stands as high as the chin: left of the jaw it is cloth, not head
        yy, xx = np.mgrid[0:P.shape[0], 0:P.shape[1]]; free = (yy > 204) & (xx < 468)
    m, erase = painted_layer(P, arr(body_hi), free=free)
    if name == 'grove': m &= ~(skin_like(P) & (yy > 212) & (yy < 236) & (xx > 474) & (xx < 514) & (P[..., 2] > 125))   # re-shaded skin under the chin
    if name == 'frostlace': m &= ~(skin_like(P) & skin_like(arr(body_hi)) & (diff(P, arr(body_hi)) < 60))   # re-shaded skin above the corset
    return save_painted(name, P, m, erase, s=HI)

# ---------- Leaflight: painted on the base body at 1024 x 1536, with hair and bow ----------
LEAF = {
 'dress': 'M351 270 Q369 268 391 287 Q413 323 450 338 Q493 354 542 358 Q577 357 598 338 L592 297 L603 299 Q624 329 625 362 L616 414 L594 476 L612 530 L623 583 Q640 616 647 655 L672 730 L688 798 L703 868 L708 944 L707 1010 L700 1078 L690 1108 L699 1248 L700 1536 H70 V1130 L123 1004 L166 908 L185 836 L215 778 L270 750 L285 700 L310 627 L363 583 L408 542 L435 490 L426 445 L408 412 L395 389 Q397 355 384 318 L369 290 Z',
 'bow': 'M766 93 H897 V1173 H675 V1058 L694 1035 L733 979 L769 912 L787 848 L788 812 L774 789 L749 771 L757 742 L782 729 L788 589 L778 578 L764 552 L777 515 L801 481 L822 438 L831 387 L830 337 L803 265 L781 215 L763 181 Z',
 'hairBack': 'M350 100 L430 140 L444 218 L419 290 L405 358 L401 416 L369 470 L337 509 L305 541 L310 579 L291 613 L286 665 L290 736 L177 742 L171 627 L216 592 L230 549 L264 499 L306 432 L322 365 L337 293 L348 238 L340 182 Z',
 'hairFront': 'M315 0 H640 V260 H540 L548 231 Q558 234 568 234 Q552 216 565 192 Q579 165 564 137 Q541 124 517 91 Q499 66 478 69 Q455 70 442 94 Q426 119 413 124 L370 106 Q364 109 374 119 L399 143 L404 170 L377 162 L337 134 Z',
}
def build_leaflight():
    master = Image.open(SRC/'leaflight/master.png').convert('RGBA')
    M, Bh = arr(master), arr(body_hi); d = diff(M, Bh); H, W = d.shape
    R, G, Bl = M[..., 0], M[..., 1], M[..., 2]
    purple = (Bl > G+6) & (R > G-5) & (d > 30)
    hair_seed = dilate(erode(purple, 2), 4)
    lilac = dilate((Bl > G+6) & (R > G-5) & (d > 12), 2)
    bow = dilate(path_mask(LEAF['bow'], (W, H)), 2)
    # The bowstring crosses the skirt edge; keep a band around it out of the dress.
    yy, xx = np.mgrid[0:H, 0:W]
    sx0, sy0, sx1, sy1 = 375.49*W/500, (123.5-BODY_Y)*H/750, 336.43*W/500, (567.83-BODY_Y)*H/750
    string = (np.abs(xx-(sx0+(yy-sy0)*(sx1-sx0)/(sy1-sy0))) < 7) & (yy > sy0) & (yy < sy1)
    zone = dilate(path_mask(LEAF['dress'], (W, H)), 5) & ~bow & ~string
    dress, erase = painted_layer(M, Bh, zone & ~hair_seed & ~lilac)
    save_painted('leaflight', M, dress, erase, s=HI)
    # Lavender Braid: every hair pixel of the same painting, drawn in front.
    hzone = dilate(path_mask(LEAF['hairBack'], (W, H)) | path_mask(LEAF['hairFront'], (W, H)), 8) & ~bow
    # Hair is everything painted there except skin (the braid shades the arm)
    # and the gold dress straps it crosses.
    skinish = (R-G > 35) & (G-Bl > 8) & (G-Bl < 58) & (R > 120)
    strap = dilate(zone, 14) & (((R-Bl > 60) & (R > 150)) | ((G > R+5) & (G > Bl+5)))
    cand = dilate(erode((d > 14) & hzone & ~dress & ~skinish & ~strap, 1), 1)
    hair = np.zeros_like(cand)
    for c in components(cand):
        if c.sum() >= 300 and (c & purple).sum() > 0.2*c.sum(): hair |= c
    hair = fill_holes(hair, 200) & ~dress & ~dilate(strap, 1)
    hair |= dilate(hair, 1) & (d > 8) & hzone & ~dress & ~skinish & ~strap
    ho = M.copy(); ho[..., 3] = np.where(hair, M[..., 3], 0)
    layer = save('fit-control-hair-11', braid_fill(to_frame(img(ho), HI)))


def braid_fill(frame):
    """The braid had gaps where the hand on the hip covered it in the painting; the shooting pose lifts
    that arm and showed them (2026-12-16). Below y 330 of the 1000 x 1600 frame (x < 430) the braid is the
    image model's continuous repaint `leaflight/braid-fill.webp` (512 x 768 at 100, 40); 40 px blend above."""
    src = SRC/'leaflight/braid-fill.webp'
    if not src.exists() or frame.size != (1000, 1600): return frame
    g = Image.open(src).convert('RGBA').resize((512, 768), Image.LANCZOS)
    G = Image.new('RGBA', frame.size, (0, 0, 0, 0)); G.paste(g, (100, 40))
    return G   # the whole hairstyle since 2026-12-30: the cut-out had holes between the golden leaves and a step in the braid


# ---------- hairstyles painted on the bald base body (1024 x 1536) ----------
# number -> True when the hair hangs down her back (that part is drawn behind body and clothes)
PAINTED_HAIR = {1: False, 2: False, 3: False, 4: False, 5: False, 6: False, 7: False, 8: False, 9: False, 10: False,   # repainted at 1024 (2026-12-01)
                12: True, 13: True, 14: False, 15: False, 16: False, 17: False, 18: False, 19: True, 20: True, 21: False,
                22: True, 23: False, 24: False, 25: False, 26: False}   # set hairs (2026-12-17): Mermaid Tresses, Evergreen Crown, Snowflake Sylph, Angel Curls, Holly Pigtails
def build_painted_hair(i):
    P = arr(Image.open(SRC/'fitting-control/hair'/f'hair-{i}.webp')); Bh = arr(body_hi); H, W = P.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]; solid = Bh[..., 3] > 128
    head = solid & (yy < 262) & (xx > 380) & (xx < 640)
    d = diff(P, Bh)
    same_skin = skin_like(P) & skin_like(Bh) & (d < 45)        # her skin, merely re-shaded
    allow = (yy < 1150) & ~same_skin
    core = keep_big(dilate(erode((d > 26) & allow, 1), 1), 60)
    faint = (d > 6) & ((d > 12) | ~(skin_like(P) & skin_like(Bh)))
    grown = core.copy()
    for _ in range(12): grown |= dilate(grown, 1) & faint & allow
    m = core | (dilate(erode(grown, 2), 2) & grown)
    m = flood(m, [(x, y) for y, x in zip(*np.nonzero(m & dilate(head, 10)))])   # only hair that hangs from the head
    m = fill_holes(m, 200) & (P[..., 3] > 100)
    if i <= 10:
        # Pale blonde hair on the forehead reads as skin to the filter above and came out in patches: inside the
        # head everything the painting changed is taken (the face there is the painting's own anyway).
        m |= head & (d > 10) & (P[..., 3] > 100)
        m = fill_holes(m, 400) & (P[..., 3] > 100)
    # On her skin, hairline-thin specks are re-drawn outlines, not hair.
    on = m & solid; thick = dilate(erode(on, 2), 2) & on; hairbody = (m & ~solid) | thick
    for c in components(on & ~thick & ~(dilate(head, 2) if i <= 10 else np.zeros_like(head))):
        if c.sum() < 500 and not (dilate(c, 1) & hairbody).any(): m &= ~c
    # Inner face from the painting through a soft ellipse, so a fringe is never cut.
    face = np.clip((1-np.sqrt(((xx-508)/76.0)**2+((yy-186)/80.0)**2))*5.5, 0, 1)*head
    back = np.zeros_like(m)
    if PAINTED_HAIR[i]:
        # Below the jaw, hair outside her silhouette hangs behind her: it goes behind body and clothes.
        back = m & (yy > 266) & ~solid
        back = (back | (dilate(back, 3) & m & (yy > 266))) & ~head
        # The back layer also carries a strip above the split, hidden under the front layer,
        # so no hairline seam shows where the two meet.
        bo = P.copy(); bo[..., 3] = np.where(back | (dilate(back, 8) & m & ~head), 255, 0)
        save(f'fit-control-hair-{i}-back', to_frame(img(bo), HI), 70)
    out = P.copy(); out[..., 3] = np.maximum(np.where(m & ~back, 255, 0), face*255*(P[..., 3] > 100))
    fr = to_frame(img(out), HI)
    # Hairs 1-10 were painted with the top of the hair cut off by the canvas edge (user 2026-12-17: "many hairs are cut at the
    # top"): hair-<i>-top.webp is the image model's continuation above the canvas (82 painting rows = the 80 frame rows above
    # the body, + 14 joining rows), laid into the frame's top rows; its own transparent background is the mask.
    top = SRC/'fitting-control/hair'/f'hair-{i}-top.webp'
    if top.exists():
        # The strip is 82 rows above the canvas + 14 rows over its top (the model redrew them to join), the last 8 fading out.
        T = Image.open(top).convert('RGBA'); h = round(T.height*BODY_SIZE[0]*HI/T.width)
        ta = arr(T.resize((BODY_SIZE[0]*HI, h), Image.Resampling.LANCZOS)); ta[..., 3] = np.where(ta[..., 3] < 40, 0, ta[..., 3])
        fade = np.clip((h-np.arange(h))/8.0, 0, 1)[:, None]; ta[..., 3] = ta[..., 3]*fade
        fr.alpha_composite(img(ta), (0, BODY_Y*HI-round(82*BODY_SIZE[0]*HI/1024)))
    layer = save(f'fit-control-hair-{i}', fr, 72)

def build_hair_cards():
    """Wardrobe cards for every hairstyle: the same head, at the same size and place, wearing it."""
    rows = np.arange(800*HI)[:, None]
    hi = lambda f: to_frame(Image.open(f), HI)
    body2 = hi(OUT/'fit-control-body.webp')
    for i in range(1, 27):
        card = Image.new('RGBA', (FRAME[0]*HI, FRAME[1]*HI))
        back = OUT/f'fit-control-hair-{i}-back.webp'
        if back.exists(): card.alpha_composite(hi(back))
        card.alpha_composite(body2); card.alpha_composite(hi(OUT/f'fit-control-hair-{i}.webp'))
        # Cards are wide: crop to the head so it fills the card, fading out at the neck.
        c = arr(card); c[..., 3] *= np.clip((184*HI-rows)/(16*HI), 0, 1)
        if not (OUT/f'fit-icon-hair-{i}.webp').exists(): save(f'fit-icon-hair-{i}', img(c).crop((136*HI, 2*HI, 360*HI, 184*HI)))   # from the frame top: tall hair (buns) is not cut (2026-12-17)

LEAF['grip'] = 'M746 639 Q767 633 784 644 Q798 638 813 647 Q839 655 837 680 Q840 701 820 718 Q800 733 781 721 Q761 712 752 692 Q741 675 746 639 Z'
def build_leaf_bow():
    """Leafwind bow and the fingers gripping it; the renderer clips them by path."""
    master = Image.open(SRC/'leaflight/master.png').convert('RGBA'); M = arr(master); H, W = M.shape[:2]
    keep = dilate(path_mask(LEAF['bow'], (W, H)) | path_mask(LEAF['grip'], (W, H)), 4)
    M[..., 3] = np.where(keep, M[..., 3], 0)
    save('fit-control-bow-11', to_frame(img(M), HI))

# ---------- portrait hair: fill polygon gaps, drop remnants ----------
OPENINGS = {
 3: [(21,53),(53,63),(58,57),(75,54),(96,52),(104,24),(116,45),(121,59),(135,64),(136,91),(128,110),(109,122),(89,122),(72,111),(59,97),(49,103),(38,98),(43,86),(32,75)],
 9: [(12,59),(43,68),(57,68),(75,56),(89,39),(103,34),(117,41),(128,53),(129,67),(128,91),(119,113),(104,126),(88,123),(74,115),(60,104),(56,94),(51,108),(44,113),(36,109),(39,97),(37,88),(27,80)],
 10: [(1,92),(29,98),(43,88),(55,71),(65,62),(78,60),(98,63),(113,71),(123,85),(124,105),(116,129),(102,145),(86,153),(67,149),(50,139),(40,127),(35,137),(26,145),(22,136),(28,126),(27,118),(13,109)],
}
EYES = {3: (82.34, 75.35, 122.06, 83.72), 9: (79.89, 82.76, 118.39, 90.38), 10: (68.34, 109.98, 105.61, 117.6)}
REMNANTS = {10: [(200, 115)]}          # seeds of stray hair fragments to delete
def build_hair(i):
    src = Image.open(OUT/f'hair-style-{i}.webp').convert('RGBA')
    eye = EYES[i]; scale = 30.5/(eye[2]-eye[0]); ox, oy = round(239-eye[0]*scale), round(104-eye[1]*scale)
    opening = poly_mask([(x*scale+ox, y*scale+oy) for x, y in OPENINGS[i]])
    # Rebuild the traced layer from the portrait exactly as build-fitting-control.py
    # does, so this step never depends on its own earlier output.
    def soft_poly(points, size):
        m = Image.new('L', (size[0]*4, size[1]*4)); ImageDraw.Draw(m).polygon([(x*4, y*4) for x, y in points], fill=255)
        return m.resize(size, Image.Resampling.LANCZOS)
    from PIL import ImageChops
    src.putalpha(ImageChops.multiply(src.getchannel('A'), ImageChops.invert(soft_poly(OPENINGS[i], src.size))))
    scaled = src.resize((round(src.width*scale), round(src.height*scale)), Image.Resampling.LANCZOS)
    hair = Image.new('RGBA', FRAME); hair.alpha_composite(scaled, (ox, oy))
    face = [(224,103),(238,96),(253,99),(270,104),(278,110),(278,120),(265,141),(250,153),(247,167),(226,164),(222,145),(218,132)]
    hair.putalpha(ImageChops.multiply(hair.getchannel('A'), ImageChops.invert(soft_poly(face, FRAME))))
    A = arr(hair); alpha = A[..., 3] > 60
    for seed in REMNANTS.get(i, []):
        near = [(seed[0]+dx, seed[1]+dy) for dx in range(-3, 4) for dy in range(-3, 4)]
        A[flood(alpha, near)] = 0
    alpha = A[..., 3] > 60
    yy = np.mgrid[0:800, 0:500][0]
    # Where the old portrait face was cut away but the fixed head does not
    # reach, the background showed through: that is hair behind the ear/temple.
    # stray specks left by the soft polygon edge (earrings are far larger)
    for c in components(A[..., 3] > 20):
        if c.sum() < 30: A[c] = 0
    alpha = A[..., 3] > 60
    # Only gaps that sit between hair and the head/ear are hair; anything
    # open to the background outside the hairstyle's silhouette stays empty.
    solid = B[..., 3] >= 128
    def look(mask, dx, dy, reach=10):
        out = np.zeros_like(mask)
        for k in range(1, reach+1): out |= np.roll(np.roll(mask, dy*k, 0), dx*k, 1)
        return out
    up, down, left, right = look(alpha, 0, 1), look(alpha, 0, -1), look(alpha, 1, 0), look(alpha, -1, 0)
    bup, bdown, bleft, bright = look(solid, 0, 1), look(solid, 0, -1), look(solid, 1, 0), look(solid, -1, 0)
    between = (up & (down | bdown)) | (down & bup) | (left & (right | bright)) | (right & bleft)
    gap = dilate(opening, 3) & ~alpha & ~solid & between & (yy < 124)
    known = alpha.copy(); col = A.copy()
    for _ in range(40):
        todo = gap & ~known & dilate(known, 1)
        if not todo.any(): break
        acc = np.zeros_like(col); cnt = np.zeros(col.shape[:2], np.float32)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                k = np.roll(np.roll(known, dy, 0), dx, 1); c = np.roll(np.roll(col, dy, 0), dx, 1)
                acc += c*k[..., None]; cnt += k
        col[todo] = acc[todo]/cnt[todo][:, None]; known |= todo
    filled = gap & known
    col[filled, :3] *= 0.86; col[filled, 3] = 255
    A[filled] = col[filled]
    rim = dilate(filled, 2) & (A[..., 3] > 60) & (B[..., 3] < 128)  # no dotted seam around the fill
    A[rim, 3] = 255
    return save(f'fit-control-hair-{i}', img(A))

if __name__ == '__main__':
    import sys
    only = set(sys.argv[1:])
    want = lambda n: not only or n in only
    if want('body'): build_body()
    if want('grove'): build_grove()
    if want('frostlace'): build_frostlace()
    if want('leaflight'): build_leaflight(); build_leaf_bow()
    for name in PAINTED:
        if want(name): build_painted(name)
    # Hairs 3, 9, 10 were cut from small portraits (build_hair); since 2026-12-01 every hairstyle is a 1024 painting.
    for i in PAINTED_HAIR:
        if want('newhair') or want(str(i)): build_painted_hair(i)
    build_hair_cards()
    names = ['leaflight', 'grove', 'frostlace'] + PAINTED
    hair_ids = [11] + list(PAINTED_HAIR)
    sheet = Image.new('RGB', (500*6, 800*((len(names)+5)//6)), '#dfe9ef')
    for i, name in enumerate(names):
        lo = lambda f: Image.open(f).convert('RGBA').resize(FRAME, Image.Resampling.LANCZOS)
        er = np.array(lo(OUT/f'fit-control-{name}-erase.webp'))[..., 3] > 127
        bb = B.copy(); bb[er, 3] = 0
        h = hair_ids[i % len(hair_ids)]; look = Image.new('RGBA', (500, 800))
        if (OUT/f'fit-control-hair-{h}-back.webp').exists(): look.alpha_composite(lo(OUT/f'fit-control-hair-{h}-back.webp'))
        look.alpha_composite(img(bb)); look.alpha_composite(lo(OUT/f'fit-control-{name}.webp'))
        look.alpha_composite(lo(OUT/f'fit-control-hair-{h}.webp'))
        sheet.paste(look, ((i % 6)*500, (i//6)*800), look)
    sheet.save('/tmp/fitting-v2.png')
    print('Built pixel-accurate layers; review /tmp/fitting-v2.png')

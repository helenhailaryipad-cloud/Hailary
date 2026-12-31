"""The lock beside her cheek, whole and with a clean edge (user, 2026-12-30/31: circles at the ear, the cheek and the fist). Run it after build-hair-necks.py; needs fresh layers from there.
22 and 19: the lock down to its tip comes in one piece from the painting (it ends above every collar). 13: the hair beside the head takes the painting's own soft edge (the body's own ear,
which looked out above the painted one, is cut away: `HAIR_COVER` in app.js). 10: the tip of the lock. Corners in quarter-ish pixels (3.84 a pixel) from (390, 180) of the 1000 x 1600 frame."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
R = Path(__file__).resolve().parent; G = R.parent / 'src/assets/generated'; H = R / 'art-source/fitting-control'
def frame(p):
    w = Image.new('RGBA', (1000, 1600)); w.paste(Image.open(p).convert('RGBA').resize((1000, 1500), Image.LANCZOS), (0, 80)); return np.array(w).astype(np.float32)
def poly(pts, soft=1.1):
    z = Image.new('L', (4000, 6400)); ImageDraw.Draw(z).polygon([((390 + x / 3.84) * 4, (180 + y / 3.84) * 4) for x, y in pts], fill=255)
    return N.gaussian_filter(np.array(z.resize((1000, 1600), Image.LANCZOS)).astype(np.float32) / 255, soft)
body = frame(H / 'base-v2.png')[..., 3] > 128
def over(F, P, w):   # the painting's pixels laid over the layer with weight w
    o = F.copy(); a = P[..., 3:4] / 255 * w[..., None]; fa = F[..., 3:4] / 255 * (1 - w[..., None]); t = a + fa
    o[..., :3] = np.where(t > 0, (P[..., :3] * a + F[..., :3] * fa) / np.maximum(t, 1e-6), 0); o[..., 3:4] = t * 255; return o
LOCK = {22: [(150, 250), (245, 235), (244, 300), (215, 335), (190, 362), (182, 392), (206, 436), (196, 448), (165, 436), (143, 405), (134, 360), (145, 325), (190, 290)],
        19: [(140, 95), (216, 95), (216, 185), (176, 245), (146, 300), (146, 345), (158, 385), (180, 408), (172, 420), (140, 414), (108, 382), (92, 335), (98, 295), (140, 250)]}
WIPE = {22: [(118, 296), (190, 296), (184, 372), (214, 460), (120, 460)], 19: [(84, 240), (168, 240), (160, 330), (190, 425), (186, 470), (100, 470), (84, 400)]}
def one(n):
    f = G / f'fit-control-hair-{n}.webp'; F = np.array(Image.open(f).convert('RGBA')).astype(np.float32); P = frame(H / f'hair/hair-{n}.webp')
    if n in LOCK:
        F[..., 3] *= 1 - poly(WIPE[n], .8); F = over(F, P, np.clip(poly(LOCK[n]) * 1.15, 0, 1))
    if n == 13:
        yy, xx = np.mgrid[0:1600, 0:1000]; off = ~N.binary_dilation(body, iterations=2) & (xx > np.where(yy > 285, 512, 535)) & (xx < 640) & (yy > 170) & (yy < 350); w = N.gaussian_filter(off.astype(np.float32), .7) * off
        F = np.where(w[..., None] > .5, P, F)
        core = (P[..., 0] > 150) & (P[..., 2] < 112) & (P[..., 0] - P[..., 2] > 85); core = N.binary_opening(core, iterations=1)   # the lock alone: thin lines of the neck beside it go
        lab, k = N.label(core); core = lab == lab[316, 419]; assert lab[316, 419]; keep = N.gaussian_filter(N.binary_dilation(core, iterations=2).astype(np.float32), .7)
        z = poly([(40, 330), (170, 330), (226, 375), (226, 640), (40, 640)], .6); F[..., 3] *= 1 - z * (1 - np.clip(keep * 1.2, 0, 1))
    if n == 10:
        z = poly([(130, 560), (240, 560), (240, 700), (130, 700)], .5); dark = np.clip((150 - P[..., 0]) / 45, 0, 1); F[..., 3] = F[..., 3] * (1 - z) + z * dark * 255; k = z > .5; F[k, :3] = P[k, :3]
        F[..., 3] *= 1 - poly([(150, 345), (186, 330), (186, 420), (150, 420)], .6) * np.clip((P[..., 0] - 170) / 40, 0, 1)   # skin under the earring
    F[F[..., 3] < 2] = 0; Image.fromarray(np.clip(F, 0, 255).astype(np.uint8)).save(f, quality=95, method=6); print(n, 'ok')
for n in (22, 13, 19, 10): one(n)
# 18, 23, 26 (and 22, a pale line across the chin): ears, brows and cheeks were scraps of the painting with pale dots at every edge: the whole head down to the jaw comes in one piece now.
def head(n):
    f = G / f'fit-control-hair-{n}.webp'; F = np.array(Image.open(f).convert('RGBA')).astype(np.float32); P = frame(H / f'hair/hair-{n}.webp')
    z = Image.new('L', (1000, 1600)); ImageDraw.Draw(z).polygon([(404, 238), (424, 238), (431, 258), (446, 281), (470, 301), (489, 313), (501, 314), (518, 305), (560, 330), (660, 420), (660, 460), (330, 460), (330, 330)], fill=255)
    yy = np.mgrid[0:1600, 0:1000][0]; w = N.binary_erosion(body, iterations=1) & (yy > 100) & (yy < 316) & ~(np.array(z) > 0) & (P[..., 3] > 250)
    F = over(F, P, np.clip(N.gaussian_filter(w.astype(np.float32), .8) * 1.1, 0, 1) * N.binary_dilation(w, iterations=1)); Image.fromarray(np.clip(F, 0, 255).astype(np.uint8)).save(f, quality=95, method=6); print(n, 'head')
for n in (18, 23, 26, 22): head(n)

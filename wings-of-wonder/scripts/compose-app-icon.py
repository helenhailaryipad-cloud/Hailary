"""Puts the logo of 7-logo-clouds.png on the clean sky (sky.png) at a chosen width -> appicon/app-store-1024.png.
python3 scripts/compose-app-icon.py [width share of the square, default .90] [centre y share, default .515]"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
A = Path(__file__).resolve().parent/'art-source/appicon'
W = float(sys.argv[1]) if len(sys.argv) > 1 else .90; CY = float(sys.argv[2]) if len(sys.argv) > 2 else .515
logo = Image.open(A/'7-logo-clouds.png').convert('RGB'); sky = Image.open(A/'sky.png').convert('RGB')
a, b = np.asarray(logo).astype(float), np.asarray(sky).astype(float)
d = N.gaussian_filter(np.abs(a-b).max(2), 1.5) > 60
d = N.binary_opening(d, iterations=2); lab, n = N.label(N.binary_dilation(d, iterations=6)); big = 1+np.argmax(N.sum(d, lab, range(1, n+1)))
core = d & (lab == big); ys, xs = np.where(core); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
m = N.binary_fill_holes(N.binary_closing(core, iterations=8))
al = np.clip(N.gaussian_filter(N.binary_dilation(m, iterations=5).astype(float), 3)*1.15, 0, 1)
# the star's glow fades out softly instead of ending at the matte's edge
yy, xx = np.mgrid[0:1024, 0:1024]; top = ys < y0+60; r = np.hypot(xx-xs[top & (abs(xs-512) < 90)].mean(), yy-(y0+75))
t = np.clip((250-r)/170, 0, 1); al = np.maximum(al, t*t*(3-2*t))
k = 1024*W/(x1-x0); print('logo box', x0, y0, x1, y1, 'was', round((x1-x0)/1024, 3), 'scale', round(k, 3))
s = round(1024*k); L = logo.resize((s, s), Image.LANCZOS); M = Image.fromarray((al*255).astype('uint8')).resize((s, s), Image.LANCZOS)
px, py = round(512-k*(x0+x1)/2), round(1024*CY-k*(y0+y1)/2)
sky.paste(L, (px, py), M); print('margins top/bottom/left', round(py+k*y0), round(1024-py-k*y1), round(px+k*x0))
sky.save(A/'app-store-1024.png', optimize=True)

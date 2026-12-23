"""App icon (chosen 2026-12-23: the game's own logo, candidate 7; it suits every hero, male or female). Opaque squares, iOS rounds them.
scripts/art-source/appicon/7-logo-full.png -> src/assets/icon/app-{512,192,180}.png (App Store file: appicon/app-store-1024.png),
app-mask-512.png (Android cuts a circle: 7-logo-round, the logo smaller on a wider sky), app-32.png (browser tab: the golden W, 5-logo-w-dusk; three words are unreadable there)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).resolve().parents[1]; A = R/'scripts/art-source/appicon'; out = R/'src/assets/icon'; out.mkdir(parents=True, exist_ok=True)
im = Image.open(A/'7-logo-full.png').convert('RGB'); w = Image.open(A/'5-logo-w-dusk.png').convert('RGB')
assert im.size == w.size == (1024, 1024)
# The painting sits a little high (user: "a tiny bit lower"): move it down, carry the sky on at the top.
DOWN = 26
a = np.asarray(im); lo = Image.fromarray(np.concatenate([a[1:DOWN+1][::-1], a[:-DOWN]])); so = lo.filter(ImageFilter.GaussianBlur(9))
t = Image.new('L', im.size, 0); ImageDraw.Draw(t).rectangle((0, 0, 1024, DOWN-4), fill=255); lo.paste(so, (0, 0), t.filter(ImageFilter.GaussianBlur(4)))
im = lo; im.save(A/'app-store-1024.png', optimize=True)
def save(src, s, name):
    i = src.resize((s, s), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60 if s < 200 else 25, 0))
    i.save(out/name, optimize=True); print(name, (out/name).stat().st_size)
for s in (512, 192, 180): save(im, s, f'app-{s}.png')
save(w.crop((60, 60, 964, 964)), 32, 'app-32.png')
# Android's round cut: the same logo smaller on a wider sky (own painting)
save(Image.open(A/'7-logo-round.png').convert('RGB'), 512, 'app-mask-512.png')

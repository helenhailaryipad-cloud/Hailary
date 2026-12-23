"""App icon (chosen 2026-12-23: the game's own logo, candidate 7; it suits every hero, male or female). Opaque squares, iOS rounds them.
scripts/art-source/appicon/7-logo-full.png -> src/assets/icon/app-{512,192,180}.png (the 1024 source itself is the App Store file),
app-mask-512.png (Android cuts a circle: the logo at 78% on its own sky), app-32.png (browser tab: the golden W, 5-logo-w-dusk; three words are unreadable there)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).resolve().parents[1]; A = R/'scripts/art-source/appicon'; out = R/'src/assets/icon'; out.mkdir(parents=True, exist_ok=True)
im = Image.open(A/'7-logo-full.png').convert('RGB'); w = Image.open(A/'5-logo-w-dusk.png').convert('RGB')
assert im.size == w.size == (1024, 1024)
def save(src, s, name):
    i = src.resize((s, s), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60 if s < 200 else 25, 0))
    i.save(out/name, optimize=True); print(name, (out/name).stat().st_size)
for s in (512, 192, 180): save(im, s, f'app-{s}.png')
save(w.crop((60, 60, 964, 964)), 32, 'app-32.png')
# the logo at 78%, its own sky carried on from the picture's edges, softened outwards
import numpy as np
n = 800; g = 112; small = im.resize((n, n), Image.LANCZOS)
big = Image.fromarray(np.pad(np.asarray(small), ((g, g), (g, g), (0, 0)), 'edge')); soft = big.filter(ImageFilter.GaussianBlur(28))
m = Image.new('L', big.size, 0); ImageDraw.Draw(m).rectangle((g+6, g+6, g+n-6, g+n-6), fill=255)
soft.paste(big, (0, 0), m.filter(ImageFilter.GaussianBlur(5))); save(soft, 512, 'app-mask-512.png')

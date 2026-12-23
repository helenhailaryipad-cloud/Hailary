"""App icon (chosen 2026-12-23: the game's own logo; it suits every hero, male or female). Opaque squares, iOS rounds them.
scripts/art-source/appicon/app-store-1024.png (also the App Store file) -> src/assets/icon/app-{512,192,180}.png,
7-logo-round.png -> app-mask-512.png (Android cuts a circle: the logo smaller on the same sky),
5-logo-w-dusk.png -> app-32.png (browser tab: the golden W; three words are unreadable there)."""
from pathlib import Path
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parents[1]; A = R/'scripts/art-source/appicon'; out = R/'src/assets/icon'; out.mkdir(parents=True, exist_ok=True)
def load(n):
    i = Image.open(A/n).convert('RGB'); assert i.size == (1024, 1024); return i
def save(src, s, name):
    i = src.resize((s, s), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60 if s < 200 else 25, 0))
    i.save(out/name, optimize=True); print(name, (out/name).stat().st_size)
for s in (512, 192, 180): save(load('app-store-1024.png'), s, f'app-{s}.png')
save(load('7-logo-round.png'), 512, 'app-mask-512.png')
save(load('5-logo-w-dusk.png').crop((60, 60, 964, 964)), 32, 'app-32.png')

"""App icon (chosen 2026-12-23: Reina and the dragonling, candidate 1): opaque squares, iOS and Android round them.
scripts/art-source/appicon/1-friends.png -> src/assets/icon/app-{512,192,180,32}.png (the 1024 source itself is the App Store file)."""
from pathlib import Path
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parents[1]; out = R/'src/assets/icon'; out.mkdir(parents=True, exist_ok=True)
im = Image.open(R/'scripts/art-source/appicon/1-friends.png').convert('RGB'); assert im.size == (1024, 1024)
for s in (512, 192, 180, 32):
    i = im.resize((s, s), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60 if s < 200 else 25, 0))
    i.save(out/f'app-{s}.png', optimize=True); print(s, (out/f'app-{s}.png').stat().st_size)

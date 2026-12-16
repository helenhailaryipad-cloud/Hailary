"""Star rows past ten (stars 11-20 on room looks) show little golden wings instead of moons (2026-12-16, user).
art-source/ui/wingpip.webp (image model) -> src/assets/generated/ui-wingpip.webp, trimmed, 256 wide."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
im = Image.open(ROOT/'scripts/art-source/ui/wingpip.webp').convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
im = im.resize((256, round(256*im.height/im.width)), Image.LANCZOS)
im.save(ROOT/'src/assets/generated/ui-wingpip.webp', quality=95, method=6); print('ui-wingpip', im.size)

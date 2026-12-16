"""Our own star symbols (2026-12-16, user: "three of our own instead of stars, moons and suns"): a feather grows into wings,
wings into a crown. Look star rows show stars 1-10 as golden feathers, 11-20 as golden wings, 21-30 as winged crowns.
art-source/ui/pip-{feather,wing,crown}.webp (image model) -> src/assets/generated/ui-pip-<kind>.webp, trimmed, 256 px on the long side."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
for k in ('feather', 'wing', 'crown'):
    im = Image.open(ROOT/f'scripts/art-source/ui/pip-{k}.webp').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
    s = 256/max(im.size); im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS)
    im.save(ROOT/f'src/assets/generated/ui-pip-{k}.webp', quality=95, method=6); print('ui-pip-'+k, im.size)

"""Four faction emblems (2 x 2 sheet, order of `cloudFactions`) -> cloud-em-0..3.webp, 256 px, each cut to its own bounds."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/cloud/emblems.png').convert('RGBA'); w = im.width // 2
im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 24 else a))
for k in range(4):
    c = im.crop((k % 2 * w, k // 2 * w, k % 2 * w + w, k // 2 * w + w)); c = c.crop(c.getbbox()); s = max(c.size) + 8
    q = Image.new('RGBA', (s, s)); q.alpha_composite(c, ((s - c.width) // 2, (s - c.height) // 2))
    q.resize((256, 256), Image.LANCZOS).save(R.parent / f'src/assets/generated/cloud-em-{k}.webp', quality=95, method=6)

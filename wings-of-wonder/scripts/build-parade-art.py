"""Evening Parade of Two Wings (src/parade.js): art-source/parade/ -> parade-wide / -tall (evening terrace, lying and upright), parade-ship (the flying ship, cut to its outline; prints
the points of its three platforms as shares of the picture), parade-lanterns (atlas 4 x 1 of 384: cream, blue, golden, opened). Run: python3 scripts/build-parade-art.py"""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent; SRC = R / 'scripts/art-source/parade'; OUT = R / 'src/assets/generated'
def clean(im):   # faint haze around a cut-out goes
    a = im.getchannel('A').point(lambda v: 0 if v < 26 else v); im.putalpha(a); return im
def box(im): return im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox()
for n, w in (('wide', 2400), ('tall', 1600)):
    im = Image.open(SRC / f'{n}.webp').convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(OUT / f'parade-{n}.webp', quality=88, method=6)
ship = clean(Image.open(SRC / 'ship.webp').convert('RGBA')); W, H = ship.size; b = box(ship); ship = ship.crop(b); print('ship', b, ship.size)
ship.save(OUT / 'parade-ship.webp', quality=90, method=6)
up = Image.open(SRC / 'ship-tall.webp').convert('RGBA'); b = up.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); up = up.crop(b); print('ship-tall', b, up.size, up.width / up.height)   # the short ship of an upright screen: seen whole (PRD_SHIP in parade.js)
up.resize((1640, round(up.height * 1640 / up.width)), Image.LANCZOS).save(OUT / 'parade-shiptall.webp', quality=88, method=6)
sheet = clean(Image.open(SRC / 'lanterns.webp').convert('RGBA')); C = 384; out = Image.new('RGBA', (C * 4, C)); h = sheet.width // 2
for i in range(4):
    c = sheet.crop((i % 2 * h, i // 2 * h, i % 2 * h + h, i // 2 * h + h)); c = c.crop(box(c)); k = min(368 / c.width, 372 / c.height); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    out.paste(c, (i * C + (C - c.width) // 2, (C - c.height) // 2))
out.save(OUT / 'parade-lanterns.webp', quality=92, method=6)
# Festival Quiz (festquiz.js): the silk banner on its chains, and the three answer boards one under the other (atlas 1 x 3)
ban = clean(Image.open(SRC / 'quiz-banner.webp').convert('RGBA')); ban = ban.crop(box(ban)); print('banner', ban.size, ban.height / ban.width); ban.resize((1700, round(ban.height * 1700 / ban.width)), Image.LANCZOS).save(OUT / 'parade-quizban.webp', quality=88, method=6)
bs = clean(Image.open(SRC / 'quiz-boards.webp').convert('RGBA')); rows = [(117, 640), (704, 1228), (1294, 1816)]; bw, bh = 2300, 524; at = Image.new('RGBA', (1100, 250 * 3))
for i, (a, b) in enumerate(rows): at.paste(bs.crop((56, a, 56 + bw, a + bh)).resize((1100, 250), Image.LANCZOS), (0, i * 250))
at.save(OUT / 'parade-quizboards.webp', quality=90, method=6)
# The buttons of the festival: two winged signs one under the other (wood, plum), and a slim one
sg = clean(Image.open(SRC / 'signs.webp').convert('RGBA')); at = Image.new('RGBA', (1200, 560))
for i, y in enumerate((0, 720)): c = sg.crop((0, y, 2880, y + 690)); c = c.crop(box(c)); at.paste(c.resize((1200, round(c.height * 1200 / c.width)), Image.LANCZOS).crop((0, 0, 1200, 280)), (0, i * 280)); print('sign', c.size, round(c.height * 1200 / c.width))
at.save(OUT / 'parade-signs.webp', quality=90, method=6)
c = sg.crop((0, 1440, 2880, 1920)); c = c.crop(box(c)); c.resize((720, round(c.height * 720 / c.width)), Image.LANCZOS).save(OUT / 'parade-plaque.webp', quality=90, method=6); print('plaque', c.size)
for f in sorted(OUT.glob('parade-*.webp')): print(f.name, Image.open(f).size, f.stat().st_size)

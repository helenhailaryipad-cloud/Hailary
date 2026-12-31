"""The AI fighters of the crowd battles (Storm Brawl, Totem War): fourteen looks of the five painted classes, three poses each
(ready, wind-up, strike), cut small from the big fight sheets into ONE file `crowd-fighters` (3 columns x 14 rows). Prints CRW_CREW for
src/crowdfight.js: [class, look, sex, foot x, foot y of the three poses in cell pixels]. A figure stands BODY px high.  python3 scripts/build-crowd-art.py"""
import json, subprocess, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[1]; G = R / 'src/assets/generated'
CREW = [('saber', 'storm', 1), ('assassin', 'viper', 1), ('paladin', 'frost', 1), ('saber', 'dragon', 1), ('assassin', 'crimson', 1), ('paladin', 'celestial', 1),
        ('caster', 'frost', 0), ('summoner', 'phoenix', 0), ('caster', 'ember', 0), ('summoner', 'koi', 0), ('caster', 'tide', 0), ('summoner', 'star', 0), ('caster', 'cosmos', 0), ('summoner', 'owl', 0)]
NAME = {'saber': ('male', 'SABER'), 'assassin': ('rogue', 'ROGUE'), 'paladin': ('pal', 'PALADIN'), 'caster': ('mage', 'CASTER'), 'summoner': ('summ', 'SUMMON')}
BODY, SB, W, H = 320, .92, 480, 330
src = (R / 'src/heroes.js').read_text()
js = 'const out={};' + ''.join(l + '\n' for l in src.split('\n') if l.startswith('const ') and '_FIGHT' in l) + ''.join(f"out.{k}=[{v[1]}_FIGHT,{v[1]}_FIGHT_AT];" for k, v in NAME.items()) + 'console.log(JSON.stringify(out))'
META = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
sheet, rows = Image.new('RGBA', (W * 3, H * len(CREW))), []
for n, (cls, look, sex) in enumerate(CREW):
    fm, at = META[cls][0][look], META[cls][1][look]; im = Image.open(G / f'{NAME[cls][0]}-fights-{at[0]}.webp').convert('RGBA'); u = im.height / 3072
    k = BODY * SB / (fm[0][1] - fm[0][2]); feet = []
    for f in range(3):
        box = [round(v * u) for v in (1536 * at[1], 1024 * f, 1536 * at[1] + 1536, 1024 * f + 1024)]
        p = im.crop(box); p = p.resize((round(1536 * k), round(1024 * k)), Image.LANCZOS); b = p.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
        fx, fy = fm[f][0] * k, fm[f][1] * k; dx = max(4 - b[0], min((W - (b[2] - b[0])) // 2 - b[0], W - 4 - b[2])); dy = max(H - 6 - b[3], 3 - b[1])
        if b[2] - b[0] > W - 8 or b[3] - b[1] > H - 8: print('big', cls, look, f, b)
        sheet.paste(p.crop(b), (W * f + max(0, b[0] + dx), H * n + max(0, b[1] + dy)))
        feet += [round(fx + dx), round(fy + dy)]
    rows.append(f"['{cls}', '{look}', {sex}, {feet}]")
sheet.save(G / 'crowd-fighters.webp', quality=92, method=6)
print('const CRW_CREW = [' + ', '.join(rows) + '];'); print((G / 'crowd-fighters.webp').stat().st_size, sheet.size)

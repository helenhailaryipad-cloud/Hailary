"""Build the playable in-chat preview (a claude.ai Artifact) from src/.

An artifact version holds at most 511 files, so this copy drops art the game
no longer loads and packs four big icon families (gear, familiars, guardians,
fish) into pack-*.js as data URIs. Game source in src/ is not modified; the
four path expressions below are patched in the copy only.

    python3 scripts/build-chat-preview.py <output-dir>

Writes the page as <output-dir>/wings-of-wonder.html, its files under
<output-dir>/files/, and <output-dir>/files-1.json, files-2.json ... : maps of
published path -> source path, at most 250 entries each (publish limit 255).
"""
from pathlib import Path
import base64, hashlib, json, re, shutil, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT/'src'
out = Path(sys.argv[1]).resolve(); files = out/'files'
shutil.rmtree(out, ignore_errors=True); files.mkdir(parents=True)

UNUSED = re.compile(r'^assets/generated/(?:male-(?:body|dress-|hair-|sword-)|fitting-|atelier-(?!icon-)|parts-|fit-mask-|skin2-|leaflight-(?:master|riding)|fit-control-hand\.)')
# Art no screen reaches (2026-11-30, to make room): Cloud War has only the four-faction map (cloudCount is 4), and the
# intro 3D pictures other than the soft world are never referenced. The files stay in the repository.
UNUSED_MORE = re.compile(r'^assets/(?:generated/(?:cloud-war-(?:realms-[23]|twin-islands|three|four)|cloud-duel-terrain|cover-castle-v2)\.|reina-3d-(?:intro|world)\.)')
PACKS = {'gear': re.compile(r'^assets/generated/(?:gear-|weapon-style-|fit-control-[a-z]+-erase\.)'), 'familiar': re.compile(r'^assets/generated/familiar-'),
         'guardian': re.compile(r'^assets/generated/guardian-t'), 'fish': re.compile(r'^assets/moonwater/'),
         'icons': re.compile(r'^assets/generated/(?:fit-icon-|atelier-icon-|mount-icon-|fashion-cards\.|fashion-bows\.)'), 'wings': re.compile(r'^assets/generated/fashion-wing-'), 'rites': re.compile(r'^assets/generated/comp-(?:rites-|secret-|trail-)'), 'garden': re.compile(r'^assets/generated/garden-'), 'realms': re.compile(r'^assets/generated/(?:realm-|topup-|patron-|arena-|mustdo-(?!bag-))'), 'comp': re.compile(r'^assets/generated/(?:comp-|explore-marker-)'),
         'male': re.compile(r'^assets/generated/(?:male|pal)-(?:look|face)-'), 'minis': re.compile(r'^assets/generated/(?:trek-pickup-|pairs-tile-|pairs-sprout\.|pairs-lobby\.|cascade-fx\.|cascade-pad\.|cascade-cover\.|td-|burrow-|talent-|wishwell-|blessings-|scene-ranking\.|tool-|drawer-|title-|challenge-|vow-couple-)'),
         'hairs': re.compile(r'^assets/generated/(?:fit-control-(?:mount)?hair-|mage-look-|mage-face-|rogue-look-|rogue-face-|summ-look-|summ-face-)'),
         'small': re.compile(r'^assets/generated/(?:forge-|hud-(?!bag\.|isle-skyship\.)|left-(?!fold\.|explore\.)|hair-style-|party-|cloud-sky-|cloud-(?:galewing|embercrest|moonveil|thornhart)-)')}
packed = {k: {} for k in PACKS}
# Asset store (2026-11-30): art too big for the version's 256 MiB lives in the artifact's own asset store (1 GiB). The
# Supreme looks of the painted classes (look / face / fight and rider atlases from number 100) go there. chat-assets.json
# (next to chat-published.json) maps each path to the sha256 and /_blob/ url of its upload; anything new or changed is
# listed in assets-todo.json for upload (Artifact publish with asset: true), then recorded there and the build re-run.
INSIDE = re.compile(r'/(titan-pieces|title-marks|advance-titles|summ-fights-101|challenge-arena-|mat-arena-|comp-summon-pet43|arena-fx|chh-|forge-stam|(?:male|mage|rogue|summ|pal)-fights-600|sew-(?:room|linen|dawn)|(?:garden|yard)-land|gyard-(?:day|eve)|yard-room(?!-neo)|place-map-wide|mz-(?:gallery|lobby|shelves|water))')   # the asset store is full: these pictures travel in the version itself
STORE = re.compile(r'^assets/generated/(?:ui-wico|skf-[a-z-]+|shop-[a-z]+|gallop-hub|glass-[a-z0-9-]+|fit-control-win\d(?:-erase)?|parade-[a-z]+|pinata-[a-z-]+|gyard-[a-z-]+|cvn-[a-z]+|mz-[a-z-]+|lake-[a-z]+|dock-[a-z]+|move-[a-z-]+-(?:run|fly)|fit-control-mount-rider|edition-banner|comp-elf-ed(?:onyx|crimson|prism)|rally-boss|cover-jungle-(?:male|mage|rogue|summ|pal)|swarm-[a-z-]+|(?:blocks|petal)-(?:tiles|bg|cover)|(?:bake|race|skypass)-[a-z]+|glide-(?:sprites|bg|cover)|dash-[a-z-]+|(?:male|mage|rogue|summ|pal)-(?:(?:look|face)-(?:sup|pact|xm|hd|jn)[a-z]+|(?:fights|riders)-[12345]\d\d)|pact-[a-z]+|drawer-pact|yard-[a-z-]+|drawer-yard|album-[a-z]+-\d|fit-control-(?:mount-)?(?:pact|xm|hd|jn)[a-z]+(?:-erase)?|fit-icon-(?:pact|xm|hd|jn)[a-z]+|shoot-(?:xm|hd|jn)[a-z]+|season-[a-z]+|ui-pip-[a-z]+|vale-[a-z0-9-]+|cwm-[a-z-]+|fit-control-ride-(?:frostbell-reindeer|frostpaw-bear|fortune-lion|rose-fawn|aurora-owl|drake-onyx|drake-crimson|drake-prism)|mount-icon-(?:frostbell-reindeer|frostpaw-bear|fortune-lion|rose-fawn|aurora-owl|drake-onyx|drake-crimson|drake-prism)|fashion-wing-(?:4[012678]|49|50)(?:-fire)?|brawl-[a-z]+|skill-(?:normal|burst|falcon|thorn|comet)|gp-tab-[a-z]+|gem-[RSWG][ab]|compup-[a-z]+|forge-(?:comp|charm)[A-Za-z]+|hunt-[a-z]+|gquest-[a-z]+|gwar-[a-z]+|gather-[a-z0-9-]+|fit-control-swim(?:-erase)?|fit-icon-swim|help-shop|td-loop-bg|td2-[a-z0-9-]+|forge-td[A-Za-z]+|forge-helpBadge|mustdo-(?:bag-\d|rows)|dock-(?:tip|band)-plain|kit-(?:frame|bar)|relic-[a-z0-9]+|mind-[a-z]+|glyph-[a-z-]+|forge-gl(?:Shard|Ess[A-Za-z]+)|advance-[a-z]+|forge-advSigil|forge-mind[A-Za-z]+|store-[a-z]+|treasure-[a-z]+|race-bg|battle-hall-tall|skill-(?:volley|rain)|cloud-war-(?:dawn|aurora)|realm-[a-z]+|arena-[a-z0-9-]+|titan-[a-z0-9-]+|grace-[a-z]+|garden-[a-z0-9-]+|challenge-[a-z0-9-]+|forge-titan[A-Za-z]+|forge-dragon[A-Za-z]+|rite-dragon-[a-z]+|fit-control-ride-(?:hoard-wyrm|ember-salamander|moon-swan|crescent-lynx|star-whale|meteor-hound|petal-qilin|bloom-capy)|comp-elf-(?:hoarddrake|lunamoth|moonbun|moonwisp|starcomet|starkey|starnova|bloomsakura|bloomlotus|bloomhoney)|mount-icon-(?:moon-swan|crescent-lynx|star-whale|meteor-hound|petal-qilin|bloom-capy)|male-mounts-[234]|comp-(?:icon-)?cloak-(?:moonhalo|starregalia|bloomcrown|hoardflame|dreamweave)|forge-cloakDream|forge-cape[A-Za-z]+|comp-(?:icon-)?back-(?:sunwatch|rosereliquary)|forge-backEss[A-Za-z]+|forge-back(?:Sunwatch|Rose|Tome[A-Za-z]*)|comp-step-(?:comet|storm|lullaby|aurora|verdant|papillon|cinder)(?:-mark)?|forge-claw[A-Za-z]+|fashion-wing-3[3-9]|weapon-style-64|fit-control-(?:mount-)?dragonempress(?:-erase)?|fit-icon-dragonempress|shoot-dragonempress|forge-(?:feather[A-Za-z]+|ws[A-Za-z]+)|wingroom-[a-z]+|soulforge-[a-z]+|holyweapon-[a-z]+(?:-[a-z]+)?|aegis-[a-z]+|rush-[a-z]+|hunt-bg|home-dais|place-[a-z0-9]+|sdragon-[a-z]+|petaura-[a-z]+|radiance-[a-z]+|starform-[a-z]+|moonbloom-[a-z]+|rbw-[a-z-]+|atlas-[a-z]+|forge-ca(?:Dust|Lens)|skyship-[a-z]+|sl-[a-z0-9-]+|forge-slSpool|zephyr-[a-z]+|cloud-def-[a-z0-9]+|cloud-hall-tall|lumenvine-[a-z]+|starmask-(?:g[1-4]|cult(?:-bg)?)|ascent-[a-z]+-[a-z]+|forge-(?:sf|soul|hw|ag|sd|pa|rx|cr|ph|ln|gm|zd|mk)[A-Za-z0-9]+)\.webp$')
# every background repainted in the one style (build-onestyle.py)
_ONE = '|'.join(sorted(re.escape(p.stem) for p in (Path(__file__).resolve().parent/'art-source/onestyle').glob('*.webp') if p.stem != 'sunny-garden'))
STORE = re.compile(STORE.pattern.replace('(?:ui-wico|', '(?:ui-wico|emerald-(?:tab|selected|health)|ivory-gear-socket|comp-big-[a-z-]+|hud-bag|room-forge|mentor-garden|rally-terrace|rally-levi|elite-hall-eve|arena-fx|crowd-fighters|comp-fish-water-tall|treasure-map-wide|left-(?:fold|explore)|trek-(?:elec|barrel|shot|chest(?:-open)?)|wing-menu-[a-z]+|cloud-war-citadel|silver-tabby-icon|hud-isle-skyship|lancer-(?:ruby|jade)|keep-(?:ruby|jade)|cloud-arena-\\d|trek-(?:rocket|bomb)|sew-[a-z-]+|(?:male|mage|rogue|summ|pal)-(?:(?:look|face)-sew[a-z]+|(?:fights|riders)-6\\d\\d)|fit-control-(?:mount-)?sew[a-z]+(?:-erase)?|fit-icon-sew[a-z]+|shoot-sew[a-z]+|hi-[a-z-]+|loot-[a-z]+|cloud-em-[0-3]|' + _ONE + '|', 1))
ASSETS = out.parent / "chat-assets.json"
stored = json.loads(ASSETS.read_text()) if ASSETS.exists() else {}
store_map, store_todo = {}, []
# Upgraded art (2026-11-30, user: "do not save on size"): scripts/.build-cache/lowres holds a snapshot of every generated
# picture as it was when the version had to fit 256 MiB. Any picture that now differs from its snapshot (rebuilt at full
# size / quality) and the full-size painted-hero looks and fight sheets (build-male.py): the full pictures go to the asset store and
# replace the version's 0.75 copies only once a probe image from the store has loaded (pack-store.js), so a store that
# does not answer leaves the game as it was. The 0.75 copies come from scripts/.build-cache/lowres (the files as they
# were stored before) or are made here.
UPGRADE = re.compile(r'^assets/generated/(?:male|mage|rogue|summ|pal)-(?:look-(?!sup)[a-z]+|fights-\d)\.webp$')
LOWRES = ROOT / 'scripts/.build-cache/lowres'
store_up = {}
lazy = {}
tracked = subprocess.run(['git', 'ls-files', 'src'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
for f in filter(None, tracked):
    rel = f[4:]
    if rel == 'server.js' or 'intro3d' in rel or rel.endswith('.glb') or UNUSED.match(rel) or UNUSED_MORE.match(rel) or rel == 'index.html' or rel.startswith('assets/icon/') or rel.endswith('.webmanifest'): continue   # .glb is not a served type
    data = (SRC/rel).read_bytes()
    # Lazy art (2026-12-14, iPad reloads under memory pressure): the PACKS families used to be ~105 MB of data URIs in
    # pack-*.js that every start loaded at once. They live in the asset store now, one file each, so a picture is fetched
    # only when a screen shows it; WOW_PACK maps each path to its /_blob/ url (pack-store.js).
    if not INSIDE.search(rel) and (STORE.match(rel) or any(rx.match(rel) for k, rx in PACKS.items() if k != 'fish')):   # the asset store is full (1 GB), so what INSIDE names travels in the version itself; fish are AVIF, which the store refuses: pack-fish.js stays
        rec = stored.get(rel); sha = hashlib.sha256(data).hexdigest()
        if rec and rec.get('sha') == sha: store_map[rel] = rec['url']
        else: store_todo.append(str(SRC/rel))
        continue
    low = LOWRES / Path(rel).name
    if UPGRADE.match(rel) or (rel.startswith('assets/generated/') and low.exists() and low.read_bytes() != data):
        rec = stored.get(rel); sha = hashlib.sha256(data).hexdigest()
        if rec and rec.get('sha') == sha: store_up[rel] = rec['url']
        else: store_todo.append(str(SRC/rel))
        if low.exists(): data = low.read_bytes()
        else:
            from PIL import Image as _I
            import io as _io
            im = _I.open(_io.BytesIO(data)); buf = _io.BytesIO()
            im.resize((round(im.width * .75), round(im.height * .75)), _I.LANCZOS).save(buf, 'WEBP', quality=93, method=6); data = buf.getvalue()
    group = None if INSIDE.search(rel) else next((k for k, rx in PACKS.items() if rx.match(rel)), None)
    shoot = re.match(r'^assets/generated/fit-shoot-([a-z]+)', rel)
    if shoot:
        lazy.setdefault(shoot.group(1), {})[rel] = data
        continue
    if group:
        mime = 'image/avif' if rel.endswith('.avif') else 'image/webp'
        packed[group][rel] = f'data:{mime};base64,' + base64.b64encode(data).decode()
        continue
    (files/rel).parent.mkdir(parents=True, exist_ok=True); (files/rel).write_bytes(data)
(files/'pack-store.js').write_text('(globalThis.WOW_PACK??={});Object.assign(WOW_PACK,' + json.dumps(store_map, separators=(',', ':')) + ');'
  + '(()=>{const up=' + json.dumps(store_up, separators=(',', ':')) + ',k=Object.keys(up);if(!k.length||typeof Image==="undefined")return;'
  + 'const im=new Image();im.onload=()=>{Object.assign(WOW_PACK,up);globalThis.WOW_STORE_OK=true;wowCssUp(up)};im.src=up[k[0]]})();'
  # Pictures named in stage.css (backgrounds, masks, CSS variables) do not go through WOW_PACK: once the store answers,
  # every rule that names an upgraded picture is pointed at its full-size copy (rules with a background-size, a mask or a
  # custom property only, so a picture drawn at its natural size does not grow).
  + 'function wowCssUp(up){const one=(st,p)=>{const v=st.getPropertyValue(p);if(!v||v.indexOf("assets/generated/")<0)return;'
  + 'const n=v.replace(/assets\\/generated\\/[^"\')\\s?]+/g,m=>up[m]||m);if(n!==v)st.setProperty(p,n,st.getPropertyPriority(p))};'
  + 'const walk=rules=>{for(const r of rules){try{if(r.cssRules)walk(r.cssRules)}catch(e){}const st=r.style;if(!st)continue;'
  + 'const sized=(st.getPropertyValue("background-size")||"auto")!=="auto";for(let i=0;i<st.length;i++){const p=st[i];'
  + 'if(p.startsWith("--")||/mask/.test(p)||(sized&&p==="background-image"))one(st,p)}}};'
  + 'for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}}')
# Pictures that stage.css names itself and that live only in the asset store: point the rules at the store, else the
# background never loads (2026-12-30: Crown Boutique's hall was a flat violet for weeks).
css = files/'stage.css'
css.write_text(re.sub(r'assets/generated/[\w-]+\.(?:webp|avif|png)', lambda x: store_map.get(x.group(0), x.group(0)), css.read_text()))
lost = sorted(x for x in set(re.findall(r'url\([\'"]?(assets/[\w/.-]+)', css.read_text())) if not (files/x).exists())
if lost: print('MISSING IN CSS:', lost)
(out/'assets-todo.json').write_text(json.dumps(store_todo, indent=0))
if store_todo: print(f'ASSET STORE: {len(store_todo)} files to upload (assets-todo.json); their art is missing until then')
for k, m in packed.items():
    if not m: continue
    (files/f'pack-{k}.js').write_text('(globalThis.WOW_PACK??={});Object.assign(WOW_PACK,' + json.dumps(m, separators=(',', ':')) + ');')
# Shooting pose (fit-shoot-<dress>, -hands, -erase): one atlas picture per dress, 3000 x 1600 (garment | hands |
# erase), loaded as an ordinary image only when that dress fights and cut apart by wowArtLazy (generated-art.js).
# Dynamically added <script> packs did not load in the artifact, pictures always do.
from PIL import Image
import io
for d, parts in sorted(lazy.items()):
    if d == 'body': continue
    sheet = Image.new('RGBA', (3000, 1600))
    for k, suffix in enumerate(['', '-hands', '-erase']):
        sheet.alpha_composite(Image.open(io.BytesIO(parts[f'assets/generated/fit-shoot-{d}{suffix}.webp'])).convert('RGBA'), (k*1000, 0))
    (files/'assets/generated').mkdir(parents=True, exist_ok=True)
    sheet.save(files/f'assets/generated/shoot-{d}.webp', quality=93, alpha_quality=100, method=4)
(files/'assets/generated/fit-shoot-body.webp').write_bytes(lazy['body']['assets/generated/fit-shoot-body.webp'])

def patch(rel, old, new):
    p = files/rel; s = p.read_text()
    assert old in s, (rel, old); p.write_text(s.replace(old, new))
(files/'generated-art.js').write_text((files/'generated-art.js').read_text() + r'''
const wowShootDone={};
globalThis.wowArtLazy=ids=>Promise.all([].concat(ids).map(id=>/^fit-shoot-([a-z]+)$/.exec(id)?.[1]).filter(d=>d&&d!=='body').map(d=>wowShootDone[d]??=new Promise((ok,no)=>{
 const im=new Image();im.onload=()=>{const P=globalThis.WOW_PACK??={};['','-hands','-erase'].forEach((suffix,k)=>{const c=document.createElement('canvas');c.width=1000;c.height=1600;c.getContext('2d').drawImage(im,k*1000,0,1000,1600,0,0,1000,1600);P['assets/generated/fit-shoot-'+d+suffix+'.webp']=c.toDataURL('image/png')});ok()};
 im.onerror=()=>{delete wowShootDone[d];no()};im.src='assets/generated/shoot-'+d+'.webp'})));
''')
# Canvas art cropped by WonderArtMeta (pixel bounds of the full picture): the meta learns the full width, and a picture
# that loads at another width (the version's 0.75 copy before the store answers) scales its bounds to match.
from PIL import Image as _Im
_meta = {}
for _k in re.findall(r'"([a-z0-9-]+)": \{"bounds"', (SRC/'art-meta.js').read_text()):
    _f = SRC/'assets/generated'/(_k+'.webp')
    if _f.exists(): _meta[_k] = _Im.open(_f).size[0]
(files/'art-meta.js').write_text((files/'art-meta.js').read_text() + '\nfor(const [k,w] of Object.entries(' + json.dumps(_meta, separators=(',', ':')) + '))if(globalThis.WonderArtMeta?.[k])WonderArtMeta[k].w=w;\n')
(files/'generated-art.js').write_text((files/'generated-art.js').read_text() + '\nfunction wowMetaFit(id,im){const m=globalThis.WonderArtMeta?.[id];if(!m?.w||!im.naturalWidth||im.naturalWidth===m.w)return;const r=im.naturalWidth/m.w,sc=a=>a.map(v=>v*r);if(m.bounds)m.bounds=sc(m.bounds);if(m.frames)m.frames=m.frames.map(sc);if(m.maxFrameHeight)m.maxFrameHeight*=r;m.w=im.naturalWidth;}\n')
patch('generated-art.js', 'image.onload=()=>{if(typeof game', 'image.onload=()=>{wowMetaFit(id,image);if(typeof game')
patch('generated-art.js', 'function artPath(id){', "function artPath(id){const packedArt=globalThis.WOW_PACK?.['assets/generated/'+id+'.webp'];if(packedArt)return packedArt;")
patch('gear-ui.js', 'src="assets/generated/gear-${template.slot}-t${eqRules().artTier(template.tier)}.webp?v=4">', 'src="${artPath(\'gear-\'+template.slot+\'-t\'+eqRules().artTier(template.tier))}">')
patch('gear-data.js', "portrait:'assets/generated/familiar-'+index+'.webp?v=sharp3'", "portrait:globalThis.WOW_PACK?.['assets/generated/familiar-'+index+'.webp']||'assets/generated/familiar-'+index+'.webp?v=fullbody2'")
patch('fish-catalog.js', "const artUrl=fish=>'assets/moonwater/'+fish.id+'.avif';", "const artUrl=fish=>globalThis.WOW_PACK?.['assets/moonwater/'+fish.id+'.avif']||'assets/moonwater/'+fish.id+'.avif';")
# Compare with the previous build so a republish sends only what changed and removes what is gone.
import hashlib
state = out.parent/(out.name+'-published.json')
prev = json.loads(state.read_text()) if state.exists() else {}
for page in ('fishing.html', 'fish-journal.html'):
    patch(page, '<script src="fish-catalog.js"></script>', '<script src="pack-fish.js"></script><script src="fish-catalog.js"></script>')

# File limit (511 per artifact version): runs of scripts that sit next to each other in index.html are served as one
# file each, in the same order. Every bundle STARTS with a non-strict script, so strict scripts inside it run sloppy
# (harmless for this code); a strict file at the head would have turned sloppy files strict. fish-catalog.js stays a
# file of its own (fishing.html and fish-journal.html load it).
BUNDLES = {
  'bundle-core.js': ['art-meta.js', 'generated-art.js', 'profanity.js', 'online.js', 'progression-data.js', 'pvp.js'],
  'bundle-gear.js': ['gear-data.js', 'gear-ui.js', 'adventure-data.js', 'adventure-ui.js', 'boss-art.js', 'dungeon-crawl.js',
                     'exp-dungeon.js', 'world.js', 'arena.js', 'game-polish.js', 'minigame-engine.js'],
  'bundle-events.js': ['jungle.js', 'pairs.js', 'cascade.js', 'party.js', 'burrow.js', 'family.js', 'blocks.js', 'petal.js', 'glide.js', 'dash.js', 'bakery.js', 'racers.js', 'swarm.js', 'glassfriends.js', 'talents.js', 'skills.js', 'petstats.js', 'siege.js', 'vow.js', 'parade.js', 'festquiz.js', 'pinata.js', 'rites.js',
                       'wishwell.js', 'checkin.js', 'titles.js', 'forge.js', 'gems.js', 'patron.js', 'challenge.js', 'garden.js', 'farmland.js', 'realms.js',
                       'materials.js', 'compup.js', 'ladder.js', 'arenafight.js', 'crowdfight.js', 'brawl.js', 'guildquests.js', 'guildwar.js', 'guildhall.js', 'guildauction.js', 'guildvault.js', 'gathering.js', 'allyhelp.js', 'quiz.js', 'guildlife.js', 'mentor.js', 'lake.js', 'holiday.js', 'yard.js', 'guildyard.js', 'caravan.js', 'forage.js', 'museum.js', 'gowns.js', 'sewing.js', 'mirage.js', 'pact.js', 'tierup.js', 'cloudhunt.js', 'cloudmodes.js', 'cloudfight.js', 'bgfight.js', 'chesthall.js', 'stagefight.js', 'gallop.js', 'skyflight.js', 'arches.js', 'petevo.js', 'wingup.js', 'wingroom.js', 'soulforge.js', 'holyweapon.js', 'aegis.js', 'dragon.js', 'petaura.js', 'radiance.js', 'ascent.js', 'starform.js', 'zephyr.js', 'lumenvine.js', 'loom.js', 'starmask.js', 'moonbloom.js', 'skyship.js', 'atlas.js', 'rainbow.js', 'rankrush.js', 'hunthall.js', 'mrpets.js', 'season.js', 'editions.js', 'wingshop.js', 'relics.js', 'album.js', 'mind.js', 'glyphs.js', 'advance.js', 'unlocks.js', 'titans.js', 'grace.js', 'apparel.js', 'store.js', 'powerhall.js', 'upall.js', 'synthhub.js', 'treasure.js', 'levelrace.js', 'defenselobby.js', 'topup.js'],
  'bundle-app.js': ['achieve.js', 'trail.js', 'skypass.js', 'mustdo.js', 'nexttask.js', 'marks.js', 'warm.js', 'kit.js', 'heroes.js', 'tutorial.js', 'guide.js', 'settings.js', 'testlog.js', 'bots.js', 'neighbors.js', 'stroll.js', 'place.js', 'live.js', 'skyrally.js', 'schedule.js', 'audio.js', 'crownfall.js', 'wardrobe-engine.js', 'app.js'],
}
for out_name, names in BUNDLES.items():
    (files/out_name).write_text(''.join((files/n).read_text() + '\n;\n' for n in names))
    for n in names: (files/n).unlink()

# The artifact host wraps the page in its own skeleton: keep only head links and body content.
html = (SRC/'index.html').read_text()
body = html[html.index('<body>')+6:]
body = body.replace('<script src="art-meta.js"></script>', ''.join(f'<script src="pack-{k}.js"></script>' for k in [*(k for k in PACKS if packed[k]), 'store']) + '<script src="art-meta.js"></script>')
for out_name, names in BUNDLES.items():
    tags = ''.join(f'<script src="{n}"></script>' for n in names)
    assert tags in body, 'index.html script order changed: update BUNDLES (' + out_name + ')'
    body = body.replace(tags, f'<script src="{out_name}"></script>')
body = re.sub(r'</body>|</html>', '', body)
page_html = '<title>Wings of Wonder</title>\n<meta name="theme-color" content="#172d36">\n<script>window.WOW_LEVEL_TOOL=true;window.WOW_TEST_PAY=true</script>\n' + body

names = sorted(str(p.relative_to(files)) for p in files.rglob('*') if p.is_file())
now = {n: hashlib.md5((files/n).read_bytes()).hexdigest() for n in names}
# Cache-busting (2026-12-10: the iPad kept an old bundle after a publish): every script / stylesheet the page loads carries
# ?v=<its hash>, so a changed file is always fetched fresh and an unchanged one stays cached.
page_html = re.sub(r'(src|href)="([^"?#]+\.(?:js|css))"', lambda m: f'{m.group(1)}="{m.group(2)}?v={now[m.group(2)][:10]}"' if m.group(2) in now else m.group(0), page_html)
(out/'wings-of-wonder.html').write_text(page_html)
delta = {n: n for n in names if prev.get(n) != now[n]}; delta.update({n: None for n in prev if n not in now})
(out/'files-delta.json').write_text(json.dumps(delta)); (out/'files-now.json').write_text(json.dumps(now))
print(f'delta vs last published build: {sum(v is not None for v in delta.values())} to send, {sum(v is None for v in delta.values())} to remove (after publishing, copy files-now.json to {state.name})')
for i in range(0, len(names), 250):
    (out/f'files-{i//250+1}.json').write_text(json.dumps({n: n for n in names[i:i+250]}))
total = sum((files/n).stat().st_size for n in names)
print(f'{len(names)} files, {total/1e6:.1f} MB, biggest pack {max([0]+[(files/f"pack-{k}.js").stat().st_size for k in PACKS if packed[k]])/1e6:.1f} MB')

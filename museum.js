'use strict';
// The museum (2026-12-27, user: "yes, a museum in the yard; we need a museum; fish, cards, relics on shelves"): a small house on its own floating island over
// Home. Nothing is given away: whatever she has caught, won or lit simply stands there too, and new things come by themselves.
// - The aquarium: her own fish swim in five big tanks (the same paintings, cut out of their water), the bigger the fish the bigger it swims.
// - The gallery: every album set is a wall of nine frames; a card she does not have yet is behind a curtain that says where it comes from.
// - The treasury: twelve niches for the relics.
// - She chooses the star of the museum: one piece on the pedestal of the entrance hall. A visitor of the day walks about and has something to say.
// Gifts for the whole number of treasures (`miles`), three of them furniture for her home. No power, no daily duty.
// Optional save `S.museum {m gifts taken, st star, sn {f, c{set: bits}, r}}` (sn = what she has already seen here). Rules first, UI below MUSEUM_UI. Placeholders.
const Museum = {
  tanks: [
    { id: 'pond', name: 'Lily Pond', forms: ['minnow', 'trout', 'carp'] }, { id: 'reef', name: 'Coral Reef', forms: ['butterfly', 'puffer', 'horse', 'slug', 'anemone'] },
    { id: 'tide', name: 'Tide Pool', forms: ['crab', 'lobster', 'shrimp', 'star', 'urchin', 'shell'] }, { id: 'open', name: 'Open Sea', forms: ['sailfish', 'turtle', 'ray', 'manta', 'jelly', 'squid'] },
    { id: 'deep', name: 'The Deep', forms: ['shark', 'whale', 'eel', 'angler', 'octopus'] },
    { id: 'winter', name: 'Winter Guests', months: [12, 1, 2] }],   // the guests of the month (lake.js), a tank for a season; they do not count for the hundred
  floor: new Set(['crab', 'lobster', 'star', 'urchin', 'shell', 'slug', 'anemone']),   // these live on the ground
  miles: [[10, { pearls: 1000 }], [25, { furn: 'musglobe' }], [50, { items: { ascendShard: 2 } }], [80, { furn: 'musship' }], [120, { pearls: 4000 }], [160, { furn: 'musscope' }], [200, { items: { ascendShard: 5 } }], [0, { items: { ascendShard: 15 } }]],
  F() { return globalThis.MoonwaterFish; }, A() { return globalThis.Album; }, R() { return globalThis.Relics; },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  tankOf(form) { return this.tanks.find(t => t.forms?.includes(form)); },
  // a tank of guests stands there once she has one of them, or while they swim in the lake
  open(s, now = Date.now()) { return this.tanks.filter(t => !t.months || t.months.includes(globalThis.Lake?.month(now)) && Lake.guests(now).length || this.tankFish(t.id).some(f => this.hasFish(s, f.id))); },
  tankFish(id) { const t = this.tanks.find(x => x.id === id); return t.months ? this.F().guests.filter(f => t.months.includes(f.month)) : this.F().species.filter(f => t.forms.includes(f.form)); },
  hasFish(s, id) { return (s.fishCards?.[id]?.count || 0) > 0; },
  hasCard(s, id) { return this.A().lv(s, id) > 0; },
  // a treasure key is "f:<fish>", "c:<set>:<n>" or "r:<relic>"
  known(k) { const [a, ...b] = String(k).split(':'), id = b.join(':'); return a === 'f' ? !!this.F().byId.get(id) : a === 'c' ? !!this.A().card(id) : a === 'r' ? !!this.R().get(id) : false; },
  has(s, k) { if (!this.known(k)) return false; const id = k.slice(2); return k[0] === 'f' ? this.hasFish(s, id) : k[0] === 'c' ? this.hasCard(s, id) : this.R().has(s, id); },
  count(s, h) {
    const f = this.F().species.filter(x => this.hasFish(s, x.id)).length, c = this.A().sets.reduce((a, x) => a + this.A().owned(s, x.id), 0), r = this.R().count(s); return h === 'fish' ? f : h === 'cards' ? c : h === 'relics' ? r : f + c + r;
  },
  size(h) { const f = this.F().species.length, c = this.A().sets.length * 9, r = this.R().list.length; return h === 'fish' ? f : h === 'cards' ? c : h === 'relics' ? r : f + c + r; },
  // --- what she has already seen (so that new pieces can be shown to her)
  mask(s) {
    let b = ''; const sp = this.F().all; for (let i = 0; i < sp.length; i += 4) { let n = 0; for (let j = 0; j < 4; j++) if (sp[i + j] && this.hasFish(s, sp[i + j].id)) n |= 1 << j; b += n.toString(16); }
    const c = {}; for (const x of this.A().sets) { let n = 0; for (let i = 0; i < 9; i++) if (this.hasCard(s, x.id + ':' + i)) n |= 1 << i; if (n) c[x.id] = n; }
    return { f: b, c, r: this.R().list.reduce((a, x, i) => a | (this.R().has(s, x.id) ? 1 << i : 0), 0) };
  },
  look(s) { return s.museum || { m: 0, st: '', sn: this.mask(s) }; },   // for marks: never writes
  state(s) { return s.museum ||= { m: 0, st: '', sn: this.mask(s) }; },
  isNew(s, k) {
    const n = this.look(s).sn, id = k.slice(2); if (!this.has(s, k)) return false; if (k[0] === 'r') return !(n.r >> this.R().list.findIndex(x => x.id === id) & 1);
    if (k[0] === 'c') { const [a, i] = id.split(':'); return !((n.c[a] || 0) >> +i & 1); } const i = this.F().all.findIndex(x => x.id === id); return !(parseInt(n.f[i >> 2] || '0', 16) >> (i & 3) & 1);
  },
  keys(h) { return h === 'fish' ? this.F().all.map(f => 'f:' + f.id) : h === 'cards' ? this.A().all().map(id => 'c:' + id) : this.R().list.map(r => 'r:' + r.id); },
  fresh(s, h) { return this.keys(h).filter(k => this.isNew(s, k)); },
  see(s, keys) {
    const n = this.state(s).sn, f = n.f.split(''); for (const k of keys) { if (!this.has(s, k)) continue; const id = k.slice(2); if (k[0] === 'r') n.r |= 1 << this.R().list.findIndex(x => x.id === id);
      else if (k[0] === 'c') { const [a, i] = id.split(':'); n.c[a] = (n.c[a] || 0) | 1 << +i; } else { const i = this.F().all.findIndex(x => x.id === id), j = i >> 2; while (f.length <= j) f.push('0'); f[j] = (parseInt(f[j], 16) | 1 << (i & 3)).toString(16); } }
    n.f = f.join('');
  },
  // --- gifts for the whole number of treasures (the last one: everything)
  need(i) { return this.miles[i] ? this.miles[i][0] || this.size() : 0; },
  ready(s) { const v = this.look(s); return !!this.miles[v.m] && this.count(s) >= this.need(v.m); },
  due(s) { return this.ready(s); },
  take(s) {
    if (!this.ready(s)) return null; const v = this.state(s), g = this.miles[v.m++][1], Y = globalThis.Yard; if (g.gold) s.gold += g.gold; if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls; for (const [id, c] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, c);
    if (g.furn && Y) { const y = Y.state(s); y.own[g.furn] = (y.own[g.furn] || 0) + 1; } return g;
  },
  star(s) { const k = this.look(s).st; return k && this.has(s, k) ? k : ''; },
  setStar(s, k) { if (!this.has(s, k)) return false; this.state(s).st = k; return true; },
  visitor(s, folk, now = Date.now()) { return folk.length ? folk[this.hash('mz' + Math.floor(now / 864e5)) % folk.length] : ''; },
  valid(v) {
    if (v === undefined) return true; const n = v?.sn; return !!v && typeof v === 'object' && Number.isInteger(v.m) && v.m >= 0 && v.m <= this.miles.length && typeof v.st === 'string' && (!v.st || /^[fcr]:[a-zA-Z0-9:-]{1,40}$/.test(v.st)) && !!n && typeof n === 'object' && typeof n.f === 'string' && /^[0-9a-f]{0,60}$/.test(n.f) &&
      Number.isInteger(n.r) && n.r >= 0 && n.r < 2 ** 30 && !!n.c && typeof n.c === 'object' && !Array.isArray(n.c) && Object.entries(n.c).every(([k, b]) => /^[a-z]{1,8}$/.test(k) && Number.isInteger(b) && b >= 0 && b < 512);
  }
};
globalThis.Museum = Museum;
// written by scripts/build-museum-art.py: [atlas cell, share of the cell the picture fills (w, h), which way it looks: 1 right, -1 left]
const MZ_FISH = { 'silver-minnow': ['pond', 0, 0.97, 0.49, 1, 3], 'moonfin-trout': ['pond', 1, 0.97, 0.61, 1, 3], 'jade-carp': ['pond', 2, 0.97, 0.74, 1, 3], 'frostglass-anchovy': ['pond', 3, 0.97, 0.49, 1, 3], 'garnet-river-char': ['pond', 4, 0.97, 0.49, 1, 3], 'golden-lotus-koi': ['pond', 5, 0.97, 0.81, 1, 3], 'mirror-smelt': ['pond', 6, 0.97, 0.50, 1, 3], 'dappled-brook-salmon': ['pond', 7, 0.97, 0.66, 1, 3], 'vermilion-tench': ['pond', 8, 0.97, 0.64, 1, 3], 'obsidian-needlefish': ['pond', 9, 0.97, 0.56, 1, 3], 'ivory-cutthroat-trout': ['pond', 10, 0.97, 0.48, 1, 3], 'bronze-river-bream': ['pond', 11, 0.97, 0.69, 1, 3], 'orchid-flying-fish': ['pond', 12, 0.97, 0.76, 1, 3], 'rainshadow-steelhead': ['pond', 13, 0.97, 0.59, 1, 3], 'siltwhisker-catfish': ['pond', 14, 0.97, 0.69, 1, 3], 'pearl-seahorse': ['reef', 0, 0.57, 0.97, 1, 4], 'honeycomb-puffer': ['reef', 1, 0.97, 0.83, 1, 4], 'blue-velvet-nudibranch': ['reef', 2, 0.97, 0.77, 1, 4], 'coral-lace-butterflyfish': ['reef', 3, 0.97, 0.89, 1, 4], 'leafveil-seadragon': ['reef', 4, 0.97, 0.93, 1, 4], 'spiny-chestnut-burrfish': ['reef', 5, 0.97, 0.74, 1, 4], 'lemon-ribbon-slug': ['reef', 6, 0.97, 0.76, 1, 4], 'crown-bannerfish': ['reef', 7, 0.87, 0.97, 1, 4], 'blush-bead-anemone': ['reef', 8, 0.94, 0.97, 1, 4], 'briar-pipehorse': ['reef', 9, 0.97, 0.74, 1, 4], 'moonstone-boxfish': ['reef', 10, 0.97, 0.66, 1, 4], 'glacier-sea-hare': ['reef', 11, 0.97, 0.84, 1, 4], 'goldmask-angelfish': ['reef', 12, 0.90, 0.97, 1, 4], 'jade-dahlia-anemone': ['reef', 13, 0.91, 0.97, 1, 4], 'amethyst-pygmy-seahorse': ['reef', 14, 0.57, 0.97, 1, 4], 'stargazer-porcupinefish': ['reef', 15, 0.97, 0.66, 1, 4], 'flame-plume-sea-slug': ['reef', 16, 0.97, 0.91, 1, 4], 'tangerine-clownfish': ['reef', 17, 0.97, 0.76, 1, 4], 'goldtip-torch-anemone': ['reef', 18, 0.96, 0.97, 1, 4], 'saffron-hermit-crab': ['tide', 0, 0.97, 0.79, 1, 5], 'glasswing-shrimp': ['tide', 1, 0.97, 0.87, 1, 5], 'ruby-cushion-star': ['tide', 2, 0.93, 0.97, 1, 5], 'emerald-fiddler-crab': ['tide', 3, 0.97, 0.70, 1, 5], 'roseclaw-lobster': ['tide', 4, 0.97, 0.79, 1, 5], 'firecracker-pistol-shrimp': ['tide', 5, 0.97, 0.79, 1, 5], 'sunray-brittle-star': ['tide', 6, 0.97, 0.96, 1, 5], 'opal-scallop': ['tide', 7, 0.97, 0.89, 1, 5], 'plum-pencil-urchin': ['tide', 8, 0.89, 0.97, 1, 5], 'snowcap-spider-crab': ['tide', 9, 0.97, 0.73, 1, 5], 'blue-reef-crayfish': ['tide', 10, 0.97, 0.69, 1, 5], 'candystripe-cleaner-shrimp': ['tide', 11, 0.97, 0.82, 1, 5], 'apricot-sunflower-star': ['tide', 12, 0.97, 0.94, 1, 5], 'tiger-cowrie': ['tide', 13, 0.97, 0.71, 1, 5], 'scarlet-fire-urchin': ['tide', 14, 0.92, 0.97, 1, 5], 'blue-porcelain-crab': ['tide', 15, 0.97, 0.56, 1, 5], 'gold-slipper-lobster': ['tide', 16, 0.97, 0.66, 1, 5], 'peacock-mantis-shrimp': ['tide', 17, 0.97, 0.73, 1, 5], 'cobalt-knobbed-star': ['tide', 18, 0.97, 0.94, 1, 5], 'rose-chambered-nautilus': ['tide', 19, 0.97, 0.88, 1, 5], 'velvet-heart-urchin': ['tide', 20, 0.97, 0.92, 1, 5], 'sunspoke-crown-star': ['tide', 21, 0.97, 0.92, 1, 5], 'peacock-giant-clam': ['tide', 22, 0.97, 0.80, 1, 5], 'star-sailfish': ['open', 0, 0.88, 0.97, 1, 5], 'copper-skillet-ray': ['open', 1, 0.97, 0.79, -1, 5], 'peach-moon-jelly': ['open', 2, 0.97, 0.95, 1, 5], 'mossback-pond-turtle': ['open', 3, 0.97, 0.70, 1, 5], 'indigo-fan-marlin': ['open', 4, 0.97, 0.73, -1, 5], 'porcelain-spotted-ray': ['open', 5, 0.97, 0.73, -1, 5], 'silver-arrow-squid': ['open', 6, 0.97, 0.83, 1, 5], 'violet-compass-jelly': ['open', 7, 0.95, 0.97, 1, 5], 'amber-hawksbill': ['open', 8, 0.97, 0.82, 1, 5], 'midnight-reef-manta': ['open', 9, 0.97, 0.64, 1, 5], 'crescent-spearfish': ['open', 10, 0.97, 0.87, 1, 5], 'frost-petal-skate': ['open', 11, 0.97, 0.78, 1, 5], 'copper-bobtail-squid': ['open', 12, 0.95, 0.97, 1, 5], 'crystal-bell-jelly': ['open', 13, 0.92, 0.97, 1, 5], 'olive-ridley-turtle': ['open', 14, 0.97, 0.80, 1, 5], 'spotted-eagle-ray': ['open', 15, 0.97, 0.80, -1, 5], 'sundial-swordfish': ['open', 16, 0.97, 0.72, 1, 5], 'sandveil-electric-ray': ['open', 17, 0.97, 0.76, 1, 5], 'prism-reef-cuttlefish': ['open', 18, 0.97, 0.79, 1, 5], 'lionmane-jelly': ['open', 19, 0.97, 0.95, 1, 5], 'starlit-leatherback': ['open', 20, 0.97, 0.79, 1, 5], 'crescent-devil-ray': ['open', 21, 0.97, 0.73, 1, 5], 'dewdrop-comb-jelly': ['open', 22, 0.95, 0.97, 1, 5], 'ribbon-moray': ['deep', 0, 0.97, 0.77, 1, 4], 'inkcap-octopus': ['deep', 1, 0.97, 0.97, 1, 4], 'velvet-catshark': ['deep', 2, 0.97, 0.75, 1, 4], 'lantern-garden-eel': ['deep', 3, 0.65, 0.97, 1, 4], 'candlewick-frogfish': ['deep', 4, 0.97, 0.86, 1, 4], 'mimic-sand-octopus': ['deep', 5, 0.97, 0.82, 1, 4], 'sapphire-pilot-whale': ['deep', 6, 0.97, 0.68, 1, 4], 'copper-hammerhead': ['deep', 7, 0.97, 0.65, -1, 4], 'stormglass-conger': ['deep', 8, 0.97, 0.79, 1, 4], 'ember-lanternfish': ['deep', 9, 0.97, 0.63, 1, 4], 'silk-blanket-octopus': ['deep', 10, 0.97, 0.82, 1, 4], 'aurora-narwhal': ['deep', 11, 0.97, 0.67, 1, 4], 'pearlspot-whale-shark': ['deep', 12, 0.97, 0.72, 1, 4], 'saffron-snake-eel': ['deep', 13, 0.97, 0.65, 1, 4], 'blackwater-angler': ['deep', 14, 0.97, 0.78, 1, 4], 'dusk-dumbo-octopus': ['deep', 15, 0.97, 0.96, 1, 4], 'pearl-beluga': ['deep', 16, 0.97, 0.75, 1, 4], 'abyssal-thresher': ['deep', 17, 0.97, 0.74, 1, 4], 'glass-paper-nautilus': ['deep', 18, 0.97, 0.97, 1, 4], 'moonshadow-blue-whale': ['deep', 19, 0.97, 0.64, 1, 4], 'ice-herring': ['winter', 0, 0.97, 0.44, 1, 1], 'snowflake-ray': ['winter', 1, 0.97, 0.79, -1, 1], 'icicle-seahorse': ['winter', 2, 0.43, 0.97, 1, 1], 'frostbell-jelly': ['winter', 3, 0.97, 0.92, 1, 1], 'snowcap-puffer': ['winter', 4, 0.97, 0.80, 1, 1] };
// MUSEUM_UI --------------------------------------------------------------------------------------------------------
// Everything stands at the points of the paintings (1024 x 1536, like the Yard's), people are the Yard's walkers (ydW).
const MZ_HALLS = { fish: { name: 'Aquarium', art: 'mz-water', door: [190, 905], go: 'Go fishing', on: "go('fishing')" }, cards: { name: 'Gallery', art: 'mz-gallery', door: [512, 860], go: 'Album', on: "albumOpen('home')" }, relics: { name: 'Treasury', art: 'mz-shelves', door: [845, 905], go: 'Stars', on: "relicsOpen('home')" } };
const MZ_GLASS = [43, 358, 938, 471], MZ_WALL = [34, 341, 956, 582], MZ_SHELF = [[174, 402, 626, 853], [479, 694, 904]], MZ_ARCH = [[77, 371, 230, 420], [389, 360, 243, 400], [730, 371, 235, 420]];
let mzHall = '', mzPage = { fish: 0, cards: 0 }, mzFrom = 'yard', mzIn = '', mzT = 0, mzBusy = 0, mzSay = '';
function museumOpen(from, hall = '') { mzFrom = from || 'yard'; mzIn = mzHall = hall; mzSay = ''; if (hall) { mzPut('mz', 560, 1290); mzPut('mv', 250, 1240); } go('museum'); }   // straight into a hall: Back leads out again
function mzBox([x, y, w, h]) { return `left:${x / 10.24}%;top:${y / 15.36}%;width:${w / 10.24}%;height:${h / 15.36}%`; }
function mzNew(k) { return Museum.isNew(S, k) ? '<em class="mz-new">New</em>' : ''; }
function mzFishStyle(id, gold = Lake.stage(S, id) > 1) { const m = MZ_FISH[id]; return m ? `background-image:url('${artPath('mz-fish-' + m[0] + (gold ? '-g' : ''))}');background-position:${m[1] % 5 * 25}% ${Math.floor(m[1] / 5) / Math.max(1, m[5] - 1) * 100}%;background-size:500% ${m[5] * 100}%` : ''; }
function mzArt(k) {   // one treasure as a picture
  const id = k.slice(2); if (k[0] === 'f') return `<i class="mz-cut" style="${mzFishStyle(id)}"></i>`; if (k[0] === 'r') return `<img src="${artPath('relic-' + id)}" alt="">`;
  return `<span class="mz-frame">${mzCard(id)}<img class="fr" src="${artPath('mz-frame')}" alt=""></span>`;
}
function mzCard(id) { const c = Album.card(id); return `<i class="mz-pic r${c.rar}${c.full ? ' full' : ''}"><img src="${artPath(c.art)}" alt="" loading="lazy"></i>`; }
function mzName(k) { const id = k.slice(2); return k[0] === 'f' ? MoonwaterFish.byId.get(id).name : k[0] === 'c' ? Album.card(id).name : Relics.get(id).name; }
function mzClamp(x, y) { return [Math.round(Math.max(110, Math.min(915, x))), Math.round(Math.max(mzHall ? 1225 : 960, Math.min(1310, y)))]; }
function mzPut(key, x, y) { ydWalker(key, x, y); const w = ydW[key]; clearTimeout(w.tm); Object.assign(w, { x, y, to: null, path: [], done: null, in: 0 }); }
function mzVisitor() { return Museum.visitor(S, ydFolk().filter(id => !/^hero/.test(id))); }
function showMuseum() {
  const h = mzHall, H = MZ_HALLS[h], who = mzVisitor(); Museum.state(S); mzBusy = 0; if (!ydW.mz) mzPut('mz', 620, 1150); if (!ydW.mv) mzPut('mv', 330, 1080);
  if (!mzT) mzT = setInterval(mzLife, 1000);
  $('#main').innerHTML = `<section class="yd-page in mz${h ? ' hall' : ''}" style="--yd-bg:url('${artPath(H ? H.art : 'mz-lobby')}')"><div class="yd-top"><button class="yd-back" data-back aria-label="Back" onclick="mzBack()">‹</button><div class="yd-rib">${H ? H.name : 'Museum'}</div><button class="yd-q" aria-label="Rules" onclick="mzRules()">${denPlain}?</button></div>
    <div class="yd-map" id="ydMap" onclick="mzWalk(event)">${h === 'fish' ? mzTank() : h === 'cards' ? mzWall() : h === 'relics' ? mzShelves() : mzLobby()}
      ${who ? ydWalkFig('mv', ydFig(who), 'mz-v', `<b class="hit" onclick="mzTalk(event)"></b>${mzSay ? `<span class="mz-say">${mzSay}</span>` : ''}`) : ''}${ydWalkFig('mz', pcHeroFig(), 'me')}</div>
    <div class="yd-panel mz-p">${h ? mzHallPanel() : mzLobbyPanel()}</div></section>`;
  ydResume();
}
function mzLobby() {
  const st = Museum.star(S); return Object.keys(MZ_HALLS).map((h, i) => { const n = Museum.fresh(S, h).length; return `<div class="yd-tap" style="${mzBox(MZ_ARCH[i])}" onclick="event.stopPropagation();mzGo('${h}')"></div><button class="yd-tag" style="${ydPct(MZ_ARCH[i][0] + MZ_ARCH[i][2] / 2, 405)}" onclick="event.stopPropagation();mzGo('${h}')">${denPlain}${MZ_HALLS[h].name}${n ? ` <small>${n} new</small>` : ''}</button>`; }).join('') +
    (st ? `<button class="mz-star ${st[0]}" style="${ydPct(515, 868)}" onclick="event.stopPropagation();mzPop('${st}')" aria-label="${esc(mzName(st))}">${denPlain}${mzArt(st)}</button>` : '');
}
function mzLobbyPanel() {
  const M = Museum, v = M.look(S), n = M.count(S), m = M.miles[v.m], need = M.need(v.m), g = m?.[1], st = M.star(S);
  return `<div class="mz-sum"><div><b>${n} of ${M.size()} treasures</b>${m ? `<div class="gyp-bar"><i style="width:${Math.min(100, n / need * 100)}%"></i><b>${Math.min(n, need)}/${need}</b></div>` : '<small>Every treasure is here!</small>'}</div>${m ? `<div class="mz-gift">${g.furn ? `<img src="${artPath('yard-f-' + g.furn)}" alt="${Yard.furn[g.furn].name}">` : g.pearls ? `${uiIcon('pearl')}<b>${fmt(g.pearls)}</b>` : Object.entries(g.items).map(([id, c]) => `${bagIcon(id)}<b>${c}</b>`).join('')}</div>${M.ready(S) ? `<button class="den-gold" onclick="mzGift()">${denPlain}Take</button>` : ''}` : ''}</div>
    <div class="yd-acts three">${Object.entries(MZ_HALLS).map(([h, H]) => `<button onclick="mzGo('${h}')">${denPlain}${H.name}<small>${M.count(S, h)}/${M.size(h)}</small></button>`).join('')}</div>${st ? '' : '<p class="mz-tip">Choose your star: tap a treasure and set it on the pedestal here.</p>'}`;
}
function mzGo(h) { if (mzBusy) return; mzBusy = 1; mzSay = ''; const [x, y] = MZ_HALLS[h].door, go = () => { if (screen !== 'museum') return; mzHall = h; mzPut('mz', 560, 1290); mzPut('mv', 250, 1240); mzBusy = 0; showMuseum(); }; ydSend('mz', [[x, y + 40], [x, y]], go); }
function mzTanks() { const l = Museum.open(S); mzPage.fish = Math.min(mzPage.fish, l.length - 1); return l; }
function mzSeen() { const l = mzHall === 'fish' ? Museum.tankFish(mzTanks()[mzPage.fish].id).map(f => 'f:' + f.id) : mzHall === 'cards' ? Array.from({ length: 9 }, (_, i) => 'c:' + Album.sets[mzPage.cards].id + ':' + i) : mzHall ? Museum.keys('relics') : [], n = l.filter(k => Museum.isNew(S, k)); if (n.length) { Museum.see(S, n); save(); } }
function mzBack() { if (mzHall && mzIn === mzHall) { mzSeen(); return go(mzFrom); } if (!mzHall) return go(mzFrom === 'museum' ? 'yard' : mzFrom); mzSeen(); const d = MZ_HALLS[mzHall].door; mzHall = ''; mzSay = ''; mzPut('mz', d[0], d[1] + 70); mzPut('mv', 330, 1090); showMuseum(); }
function mzTurn(d) { mzSeen(); const n = mzHall === 'fish' ? mzTanks().length : Album.sets.length; mzPage[mzHall] = (mzPage[mzHall] + d + n) % n; mzSay = ''; showMuseum(); }
function mzHallPanel() {
  const M = Museum, h = mzHall, H = MZ_HALLS[h], go = `<button class="mz-on" onclick="${H.on}">${denPlain}${H.go}</button>`; if (h === 'relics') return `<div class="mz-nav"><div><b>Relics</b><small>${M.count(S, h)} of ${M.size(h)}</small></div>${go}</div>`;
  const tk = mzTanks(), i = mzPage[h], T = h === 'fish' ? tk[i] : Album.sets[i], l = h === 'fish' ? M.tankFish(T.id) : null, own = l ? l.filter(f => M.hasFish(S, f.id)).length : Album.owned(S, T.id), all = l ? l.length : 9, N = h === 'fish' ? tk.length : Album.sets.length, gold = l ? l.filter(f => Lake.stage(S, f.id) > 1).length : 0;
  return `<div class="mz-nav"><button class="ar" onclick="mzTurn(-1)" aria-label="Before">${denPlain}‹</button><div><b>${esc(T.name)}</b><small>${own} of ${all}${own === all ? ' ✓' : ''}${gold ? ` · ${gold} golden` : ''}</small></div><button class="ar" onclick="mzTurn(1)" aria-label="Next">${denPlain}›</button>${go}</div>${l ? `<p class="mz-feedline"><img src="${artPath('lake-basket')}" alt="">${fmt(Lake.basket(S))} fish in your basket${own ? '. Tap a fish to feed it.' : '.'}</p>${Lake.goldens(S) ? `<p class="mz-feedline mz-goldline">${Lake.goldens(S)} golden in all: ATK and HP +${Lake.bonus(S).attackPercent}% for good</p>` : ''}` : ''}<div class="mz-dots">${Array.from({ length: N }, (_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>`;
}
// --- the aquarium: every fish swims its own way, from one side to the other; CSS moves them, nothing runs per frame
function mzTank() {
  const T = mzTanks()[mzPage.fish], big = f => Lake.stage(S, f.id) ? 1.3 : 1, own = Museum.tankFish(T.id).filter(f => Museum.hasFish(S, f.id)), H = k => Museum.hash(k) / 4294967296, R = (id, n, a, b) => a + (b - a) * H(id + n);
  const down = own.filter(f => Museum.floor.has(f.form)), up = own.filter(f => !Museum.floor.has(f.form)); let html = '';
  const w = f => Math.min(42, Math.max(9.5, 15.5 + Math.log10(f.max) * 5.2)) * (own.length > 14 ? .76 : own.length > 9 ? .88 : 1) * big(f);
  up.sort((a, b) => H('l' + a.id) - H('l' + b.id)).forEach((f, i) => { const W = w(f), m = MZ_FISH[f.id] || [0, 0, 1, 1, 1, 1], hh = W * .8 * 1.99, y = 3 + (i + .5) / up.length * 74 - hh * .28, a = R(f.id, 'a', -4, 24), b = R(f.id, 'b', 92, 104) - W, t = R(f.id, 't', 26, 40) + W * .7, mid = a + (b - a) * H('m' + f.id);
    html += `<i class="mz-f" data-k="f:${f.id}" style="left:${mid.toFixed(1)}%;top:${Math.max(-hh * .1, Math.min(88 - hh * .85, y)).toFixed(1)}%;width:${W.toFixed(1)}%;z-index:${60 - Math.round(W)};--a:${(a - mid).toFixed(1)}cqw;--b:${(b - mid).toFixed(1)}cqw;--d:${m[4]};animation-duration:${t.toFixed(1)}s;animation-delay:-${(t * ((i * .618 + .07) % 1)).toFixed(1)}s"><b style="${mzFishStyle(f.id)};animation-duration:${R(f.id, 'q', 3.4, 5.6).toFixed(1)}s"></b>${mzNew('f:' + f.id)}</i>`; });
  down.sort((a, b) => H('g' + a.id) - H('g' + b.id)).forEach((f, i) => { const W = Math.min(17, w(f) / big(f)) * big(f) * (down.length > 12 ? .8 : 1), m = MZ_FISH[f.id] || [0, 0, 1, 1, 1, 1], row = i % 3, x = 2 + (i + .5) / down.length * 94 - W / 2, foot = 99 - row * 10;
    html += `<i class="mz-f low" data-k="f:${f.id}" style="left:${Math.max(0, Math.min(100 - W, x)).toFixed(1)}%;top:${(foot - W * .8 * 1.99 * (.5 + m[3] / 2)).toFixed(1)}%;width:${W.toFixed(1)}%;z-index:${70 - row};--a:-${R(f.id, 'a', .4, 1.6).toFixed(1)}cqw;--b:${R(f.id, 'b', .4, 1.6).toFixed(1)}cqw;--d:1;animation-duration:${R(f.id, 't', 14, 26).toFixed(1)}s"><b style="${mzFishStyle(f.id)};animation:none"></b>${mzNew('f:' + f.id)}</i>`; });
  return `<div class="mz-tank" style="${mzBox(MZ_GLASS)};background-image:url('${artPath('mz-tank-' + T.id)}')" onclick="mzFishTap(event)">${html || '<p>No fish here yet. The lake has them.</p>'}</div>`;
}
function mzFishTap(e) {   // the fish swims, the finger is quick: the nearest one is meant
  e.stopPropagation(); let best = null; for (const el of document.querySelectorAll('.mz-f')) { const r = el.getBoundingClientRect(), dx = Math.abs(e.clientX - r.left - r.width / 2) / r.width, dy = Math.abs(e.clientY - r.top - r.height / 2) / r.height, d = Math.hypot(dx, dy) + (dx > .55 || dy > .55 ? 1 : 0); if (dx < .9 && dy < .9 && (!best || d < best[0])) best = [d, el]; }
  if (best) mzPop(best[1].dataset.k);
}
function mzWall() {
  const x = Album.sets[mzPage.cards], [L, T, W, H] = MZ_WALL, w = 186; return x.cards.map((c, i) => { const id = x.id + ':' + i, own = Museum.hasCard(S, id), up = i < 5, cx = L + W * (up ? (i + .5) / 5 : (i - 5 + 1) / 5), cy = T + H * (up ? .27 : .74);
    return `<button class="mz-c" style="${ydPct(cx, cy)};width:${w / 10.24}%" onclick="event.stopPropagation();mzPop('c:${id}')" aria-label="${esc(c[1])}">${denPlain}<span class="mz-frame">${own ? mzCard(id) : ''}<img class="fr" src="${artPath(own ? 'mz-frame' : 'mz-curtain')}" alt=""></span>${mzNew('c:' + id)}</button>`; }).join('');
}
function mzShelves() { return Relics.list.map((r, i) => { const own = Relics.has(S, r.id); return `<button class="mz-r${own ? '' : ' no'}" style="${ydPct(MZ_SHELF[0][i % 4], MZ_SHELF[1][Math.floor(i / 4)])}" onclick="event.stopPropagation();mzPop('r:${r.id}')" aria-label="${esc(r.name)}">${denPlain}${own ? `<img src="${artPath('relic-' + r.id)}" alt="">` : '<b>?</b>'}${mzNew('r:' + r.id)}</button>`; }).join(''); }
// --- one treasure, closer
function mzPop(k) {
  const id = k.slice(2), own = Museum.has(S, k), st = Museum.star(S) === k; let line = '', go = '', feed = '';
  if (k[0] === 'f') { const f = MoonwaterFish.byId.get(id), r = S.fishCards?.[id]; line = own ? `${f.water}. Caught ${fmt(r.count)}, the heaviest ${r.kg} kg.` : f.month ? `Swims in the lake in ${LK_MONTHS[f.month]}.` : 'Still swimming in the lake.'; feed = own ? mzFeedBox(id) : ''; go = ['Go fishing', "go('fishing')"]; }
  else if (k[0] === 'c') { const c = Album.card(id); line = own ? `${esc(c.set.name)}, Lv. ${Album.lv(S, id)}.` : esc(c.set.src || ''); go = own ? ['Album', "albumOpen('home')"] : ['Go there', c.set.go]; }
  else { const r = Relics.get(id), n = Relics.star(S, id); line = own ? esc(r.text) : `${Relics.cost(id, -1).dust} Relic Dust light it. You have ${fmt(Relics.have(S))}.`; go = ['Relics', "relicsOpen('home')"]; if (own && n) line += ` ${n} ${n > 1 ? 'stars' : 'star'}.`; }
  popup(`<div class="yd-pop mz-pop"><div class="mz-big ${k[0]}${own ? '' : ' no'}">${own ? mzArt(k) : k[0] === 'c' ? `<span class="mz-frame"><img class="fr" src="${artPath('mz-curtain')}" alt=""></span>` : k[0] === 'r' ? `<img src="${artPath('relic-' + id)}" alt="">` : mzArt(k)}</div><h2>${own || k[0] !== 'c' ? esc(mzName(k)) : 'Behind the curtain'}</h2><p>${line}</p>${feed}
    <div class="den-actions">${own ? st ? '<em>Star of the museum</em>' : `<button class="den-gold" onclick="mzStar('${k}')">${denPlain}Set on the pedestal</button>` : ''}<button class="den-violet" onclick="$('#modal').close();${esc(go[1])}">${denPlain}${go[0]}</button></div></div>`);
}
// growing: 5 of a kind swim bigger, 10 are golden; fish from the basket help (lake.js)
function mzFeedBox(id) {
  const n = Lake.size(S, id), G = Lake.gold, k = Lake.basket(S), low = k < Lake.feed; return `<div class="mz-grow"><div class="gyp-bar"><i style="width:${n / G * 100}%"></i></div><small>${n >= G ? `Golden: ATK and HP +${Lake.goldPct}% for good` : n < Lake.grow ? `${n} of ${Lake.grow} to grow` : `${n} of ${G} to golden: ATK and HP +${Lake.goldPct}%`}</small>${n >= G ? '' : `<button class="den-gold" ${low ? 'disabled' : ''} onclick="mzFeed('${id}')">${denPlain}<img src="${artPath('lake-food')}" alt="">Feed · ${Lake.feed} fish</button><small>${low ? `Your basket has ${k} of ${Lake.feed} fish.` : `${fmt(k)} fish in your basket.`}</small>`}</div>`;
}
function mzFeed(id) { const was = Lake.stage(S, id); if (!Lake.feedFish(S, id)) return; const now = Lake.stage(S, id); save(); if (mzHall === 'fish') showMuseum(); mzPop('f:' + id); if (now > was) toast(mzName('f:' + id) + (now > 1 ? ` is golden: ATK and HP +${Lake.goldPct}%`  : ' has grown!')); }
function mzStar(k) { if (!Museum.setStar(S, k)) return; save(); $('#modal').close(); mzSeen(); mzHall = ''; mzPut('mz', 800, 1060); mzPut('mv', 215, 1060); mzSay = `So this is ${esc(mzName(k))}!`; showMuseum(); setTimeout(() => { if (mzSay.startsWith('So this')) mzHush(); }, 7000); }
function mzGift() {
  const g = (Yard.state(S, Date.now(), ydFolk()), Museum.take(S)); if (!g) return; save(); showMuseum(); bagArtVars?.();
  resultShow({ win: true, title: 'Well collected!', kicker: 'Museum', stars: null, body: g.furn ? `<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + g.furn)}" alt=""><p><b>${Yard.furn[g.furn].name}</b> for your home.</p></div>` : `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] });
}
// --- the visitor of the day
const MZ_LINES = { fish: ['I could watch them for hours.', 'That one looked at me!', 'So calm in here.'], cards: ['I know this one!', 'What fine frames.', 'I like the last one best.'], relics: ['Do not touch, I know.', 'It almost glows.', 'Where did you find all this?'], '': ['You collected all this yourself?', 'I come here every week.', 'Which hall first?'] };
function mzTalk(e) { e?.stopPropagation?.(); const l = MZ_LINES[mzHall], st = Museum.star(S); let i = l.indexOf(mzSay); mzSay = !mzHall && st && i === l.length - 1 ? `${esc(mzName(st))} is my favourite.` : l[(i + 1) % l.length]; mzBubble(); clearTimeout(ydW.mv.say); ydW.mv.say = setTimeout(mzHush, 5000); }
function mzBubble() { const f = document.querySelector?.('.mz [data-w="mv"]'); if (!f) return; f.querySelector?.('.mz-say')?.remove(); if (mzSay) f.insertAdjacentHTML?.('beforeend', `<span class="mz-say">${mzSay}</span>`); }
function mzHush() { mzSay = ''; mzBubble(); }
function mzWalk(e) { if (mzBusy) return; const [x, y] = ydSpot(e); ydSend('mz', [mzClamp(x, y)]); }
function mzLife() {
  if (screen !== 'museum') { clearInterval(mzT); mzT = 0; return; } const w = ydW.mv; if (!w || w.to || document.hidden || mzSay || Date.now() < w.next || typeof motionAllowed === 'function' && !motionAllowed()) return;
  const me = (ydW.mz.path.at(-1) || ydW.mz.to || [ydW.mz.x])[0]; let x = 150 + Math.random() * 720; if (Math.abs(x - me) < 190) x = me < 512 ? me + 240 : me - 240; ydSend('mv', [mzClamp(x, (mzHall ? 1225 : 1020) + Math.random() * (mzHall ? 40 : 130))], () => { w.next = Date.now() + 7e3 + Math.random() * 9e3; });
}
function mzRules() { howPop('Museum', [[`<i class="mz-cut" style="${mzFishStyle('jade-carp')}"></i>`, 'It fills by itself', 'Your fish, cards and relics stand here too. You keep them.'], [howPic('mz-frame'), 'Tap to look closer', 'A curtain tells where a card comes from.'], [howPic('mz-pedestal'), 'Choose a star', 'One treasure stands in the entrance hall.']], 'Gifts wait for 10, 25, 50 and more treasures.'); }

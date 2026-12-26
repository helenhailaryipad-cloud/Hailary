'use strict';
// The Yard (2026-12-26, plan stage 2; the owner chose the evening painting with the pond: "very beautiful, original, more homely"): a small sky island with five
// houses. One is hers, the other four belong to her own other heroes and AI friends (labelled AI; real neighbours once a game server runs).
// - Built together: six things for the yard, one project at a time, from what the Sky Garden makes. The neighbours carry a little every day (at most half),
//   days she stays away count too (up to a week). Nothing spoils, nothing breaks, nothing is lost.
// - Neighbours: each has a small present at the door once a UTC day (and waters one of her beds), two of them ask for a small thing a day. Hearts belong to the
//   HOUSE, so a new neighbour keeps them; the first step is that house's own piece of furniture.
// - Her home: furniture made from goods and gold, moved freely with a finger; with three pieces a neighbour comes to visit every day.
// No power at all: beauty, guests and small gifts. Optional save `S.yard` (see state). Rules first, UI below YARD_UI. Placeholders.
const Yard = {
  houses: [
    { id: 'shell', name: 'Shell House', gift: 'shell', goods: ['milk', 'wool', 'egg'] }, { id: 'lamp', name: 'Lantern House', gift: 'lantern', goods: ['flour', 'bread', 'wheat'] },
    { id: 'pier', name: 'Harbour House', gift: 'boat', goods: ['potato', 'corn', 'carrot'] }, { id: 'moss', name: 'Moss House', gift: 'mushroom', goods: ['berry', 'beet', 'apple'] }],
  builds: [
    { id: 'table', name: 'Picnic table', need: { wheat: 30, carrot: 20, egg: 8 } }, { id: 'arch', name: 'Lantern arch', need: { corn: 20, bread: 10, milk: 8 } },
    { id: 'tree', name: 'Blossom tree', need: { berry: 24, egg: 14, flour: 12 } }, { id: 'swing', name: 'Garden swing', need: { wool: 10, bun: 8, cheese: 5 } },
    { id: 'fountain', name: 'Feather fountain', need: { yarn: 8, butter: 8, cake: 6 } }, { id: 'pavilion', name: 'Music pavilion', need: { pie: 8, scarf: 4, soup: 4 } }],
  buildGift: i => ({ gold: 3000 * (i + 1), prisms: 20, items: { ['chest' + (i < 2 ? 1 : i < 4 ? 2 : 3)]: 1 } }),
  // w = width in % of the room (at the middle of the floor), wall = hangs on the wall, rug = lies under everything, out = also fits the pier outside
  furn: {
    armchair: { name: 'Rose armchair', w: 27, gold: 1800, need: { wool: 2 } }, lamp: { name: 'Blossom lamp', w: 17, gold: 1200, need: { corn: 6 } }, rug: { name: 'Lilac rug', w: 46, rug: 1, gold: 1500, need: { wool: 3 } },
    plant: { name: 'Leafy plant', w: 21, out: 1, gold: 600, need: { carrot: 6 } }, shelf: { name: 'Flower shelf', w: 20, wall: 1, gold: 900, need: { beet: 5 } }, garland: { name: 'Lantern garland', w: 25, wall: 1, gold: 800, need: { wheat: 15 } },
    tea: { name: 'Tea table', w: 33, gold: 1500, need: { flour: 5 } }, clock: { name: 'Winged clock', w: 12, wall: 1, gold: 1200, need: { egg: 3 } }, basket: { name: 'Pet basket', w: 22, gold: 1000, need: { wool: 2 } },
    bed: { name: 'Feather bed', w: 38, gold: 3000, need: { wool: 5 } }, books: { name: 'Bookcase', w: 30, gold: 2000, need: { potato: 10 } }, bench: { name: 'Garden bench', w: 27, out: 1, gold: 1500, need: { wheat: 20 } },
    painting: { name: 'Sky painting', w: 21, wall: 1, gold: 2500, need: { berry: 8 } }, wardrobe: { name: 'Feather wardrobe', w: 27, gold: 2500, need: { yarn: 2 } }, bath: { name: 'Bird bath', w: 21, out: 1, gold: 2000, need: { corn: 10 } },
    toys: { name: 'Toy chest', w: 22, gold: 2500, need: { yarn: 1, wool: 2 } }, mirror: { name: 'Dressing table', w: 27, gold: 3500, need: { milk: 6 } }, aquarium: { name: 'Aquarium', w: 27, gold: 5000, need: { cheese: 2 } },
    harp: { name: 'Feather harp', w: 22, gold: 6000, need: { yarn: 4 } },
    shell: { name: 'Pearl shell', w: 22, out: 1, house: 0 }, lantern: { name: 'Amber lantern', w: 20, out: 1, house: 1 }, boat: { name: 'Little sailboat', w: 22, house: 2 }, mushroom: { name: 'Mushroom stool', w: 22, out: 1, house: 3 }
  },
  start: { armchair: 1, lamp: 1, rug: 1 }, copies: 3, placeMax: 30, guestAt: 3,
  hearts: [4, 12, 25, 45], heartGift: [null, { gold: 5000, pearls: 300 }, { prisms: 20, items: { chest2: 1 } }, { prisms: 40, items: { chest3: 1 } }],
  carry: 4, carryDays: 7,
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  G() { return typeof Garden === 'undefined' ? null : Garden; },
  // r residents, h hearts per house, hg heart gifts opened, b {build: {m mine, n neighbours', at day opened}}, p project, pd last day the neighbours carried,
  // d day of: v visited bits, q asks [[house, good, n, done]], k basket, g guest; own furniture {id: n}, f placed [[id, x, y, flip]] (per mille), o two on the pier
  fresh(now) { return { r: ['', '', '', ''], h: [0, 0, 0, 0], hg: [0, 0, 0, 0], b: {}, p: 'table', pd: this.day(now), d: 0, v: 0, q: [], k: 0, g: 0, own: { ...this.start }, f: [], o: ['', ''] }; },
  // read without writing (marks, home): a copy brought up to `now`
  look(s, now = Date.now()) { const c = { yard: s.yard ? JSON.parse(JSON.stringify(s.yard)) : undefined, garden: s.garden }; return this.state(c, now, null, s); },
  state(s, now = Date.now(), folk = null, src = s) {
    const v = s.yard ??= this.fresh(now), d = this.day(now);
    if (folk) for (let k = 0; k < 4; k++) if (!v.r[k] || !folk.includes(v.r[k])) v.r[k] = folk.find(x => !v.r.includes(x)) || '';
    if (d > v.pd) { this.carried(v, Math.min(this.carryDays, d - v.pd) * this.carry); v.pd = d; }
    if (v.d !== d) { v.d = d; v.v = 0; v.k = 0; v.g = 0; v.q = this.asks(src, d); }
    return v;
  },
  build(id) { return this.builds.find(b => b.id === id); },
  part(v, id) { return v.b[id] || { m: {}, n: {}, at: 0 }; },
  sum(v, id, g) { const p = this.part(v, id); return (p.m[g] || 0) + (p.n[g] || 0); },
  miss(v, id, g) { return Math.max(0, this.build(id).need[g] - this.sum(v, id, g)); },
  full(v, id) { return Object.keys(this.build(id).need).every(g => !this.miss(v, id, g)); },
  open(v, id) { return !!this.part(v, id).at; },
  share(v, id) { const n = this.build(id).need, ks = Object.keys(n); return ks.reduce((a, g) => a + Math.min(1, this.sum(v, id, g) / n[g]), 0) / ks.length; },
  done(v) { return this.builds.filter(b => this.open(v, b.id)).length; },
  // the neighbours bring `n` things to the project: always what is furthest behind, never more than half of a kind
  carried(v, n) {
    const id = v.p, b = this.build(id); if (!b || this.open(v, id)) return; const p = v.b[id] ??= { m: {}, n: {}, at: 0 };
    while (n-- > 0) { const g = Object.keys(b.need).filter(k => this.miss(v, id, k) && (p.n[k] || 0) < Math.floor(b.need[k] / 2)).sort((x, y) => this.sum(v, id, x) / b.need[x] - this.sum(v, id, y) / b.need[y])[0]; if (!g) return; p.n[g] = (p.n[g] || 0) + 1; }
  },
  pick(s, id, now = Date.now()) { const v = this.state(s, now); if (!this.build(id) || this.open(v, id)) return false; v.p = id; return true; },
  canBring(s, v, g) { const G = this.G(); return G && s.garden && !this.open(v, v.p) ? Math.min(this.miss(v, v.p, g), s.garden ? this.stock(s, g) : 0) : 0; },
  stock(s, g) { const v = s.garden || {}, G = this.G(); return (G?.feeds.some(f => f.id === g) ? v.feed : v.store)?.[g] || 0; },
  bring(s, g, now = Date.now()) {
    const v = this.state(s, now), b = this.build(v.p); if (!b?.need[g]) return 0; const n = this.canBring(s, v, g); if (n < 1) return 0;
    Garden.take(s, g, n); const p = v.b[v.p] ??= { m: {}, n: {}, at: 0 }; p.m[g] = (p.m[g] || 0) + n; return n;
  },
  give(s, g) { s.gold = (s.gold || 0) + (g.gold || 0); s.pearls = (s.pearls || 0) + (g.pearls || 0); s.scales = (s.scales || 0) + (g.prisms || 0); for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  finish(s, now = Date.now()) {
    const v = this.state(s, now), id = v.p, i = this.builds.findIndex(b => b.id === id); if (i < 0 || this.open(v, id) || !this.full(v, id)) return null;
    v.b[id].at = this.day(now); const next = this.builds.find(b => !this.open(v, b.id)); if (next) v.p = next.id; return { ...this.give(s, this.buildGift(i)), id };
  },
  // the evening basket: once a day, bigger with every finished thing
  basket(v) { const n = this.done(v); return n && !v.k ? { gold: 500 * n, pearls: 40 * n, items: { ...(n >= 3 ? { exp1: 1 } : {}), ...(n >= 6 ? { chest1: 1 } : {}) } } : null; },
  basketTake(s, now = Date.now()) { const v = this.state(s, now), g = this.basket(v); if (!g) return null; v.k = 1; return this.give(s, g); },
  // --- neighbours
  asks(s, d) {
    const G = this.G(); if (!G) return []; let ids = ['wheat', 'carrot']; if (s.garden?.plots) { try { ids = G.known(s).filter(g => G.goods[g].sell <= 200); } catch { } } if (!ids.length) ids = ['wheat'];
    let last = '';
    return (d % 2 ? [0, 3] : [1, 2]).map(k => { const l = ids.length > 1 ? ids.filter(x => x !== last) : ids, g = last = l[this.hash('yq' + d + k) % l.length]; return [k, g, Math.max(1, Math.min(8, Math.round(90 / G.goods[g].sell))), 0]; });
  },
  askOf(v, k) { return v.q.find(q => q[0] === k) || null; },
  askPay(q) { return 300 + 2 * q[2] * (this.G()?.goods[q[1]]?.sell || 0); },
  canAsk(s, v, k) { const q = this.askOf(v, k); return !!q && !q[3] && !!s.garden && this.stock(s, q[1]) >= q[2]; },
  askGive(s, k, now = Date.now()) { const v = this.state(s, now), q = this.askOf(v, k); if (!this.canAsk(s, v, k)) return null; Garden.take(s, q[1], q[2]); q[3] = 1; v.h[k] = Math.min(9999, v.h[k] + 2); return this.give(s, { gold: this.askPay(q) }); },
  present(v, k) { const l = this.houses[k].goods, g = l[this.hash('yp' + v.d + k) % l.length]; return [g, Math.max(1, Math.min(10, Math.round(70 / (this.G()?.goods[g].sell || 10))))]; },
  visited(v, k) { return !!(v.v >> k & 1); },
  visit(s, k, now = Date.now()) {
    const v = this.state(s, now); if (this.visited(v, k) || !this.G()) return null; v.v |= 1 << k; v.h[k] = Math.min(9999, v.h[k] + 1); const [g, n] = this.present(v, k); Garden.put(s, g, n);
    const p = s.garden.plots.find(x => x && !x.w && !Garden.ripe(x, now)); let seed = ''; if (p) { p.at = Math.max(now, p.at - Garden.left(p, now) * Garden.waterCut); p.w = 1; seed = p.seed; } return { g, n, seed };
  },
  heartStep(v, k) { return this.hearts.filter(n => v.h[k] >= n).length; },
  heartReady(v, k) { return v.hg[k] < this.heartStep(v, k); },
  heartTake(s, k, now = Date.now()) { const v = this.state(s, now); if (!this.heartReady(v, k)) return null; const i = v.hg[k]++, g = this.heartGift[i]; if (!g) { const f = this.houses[k].gift; v.own[f] = (v.own[f] || 0) + 1; return { furn: f }; } return this.give(s, g); },
  move(s, k, who, folk, now = Date.now()) { const v = this.state(s, now, folk); if (!folk.includes(who) || v.r[k] === who) return false; const j = v.r.indexOf(who); if (j >= 0) v.r[j] = v.r[k]; v.r[k] = who; return true; },
  // --- her home
  placed(v, id) { return v.f.filter(x => x[0] === id).length + v.o.filter(x => x === id).length; },
  spare(v, id) { return (v.own[id] || 0) - this.placed(v, id); },
  makeWhy(s, v, id) {
    const f = this.furn[id], G = this.G(); if (!f || f.house !== undefined) return f ? `A gift of the ${this.houses[f.house].name}: ${this.hearts[0]} hearts.` : 'No such thing.'; if ((v.own[id] || 0) >= this.copies) return `You have ${this.copies} of them.`;
    for (const [g, n] of Object.entries(f.need)) if (this.stock(s, g) < n) return `${G.goods[g].name}: ${this.stock(s, g)} / ${n}`; return s.gold < f.gold ? `Gold: ${f.gold - s.gold} more` : '';
  },
  make(s, id, now = Date.now()) { const v = this.state(s, now), f = this.furn[id]; if (this.makeWhy(s, v, id)) return false; for (const [g, n] of Object.entries(f.need)) Garden.take(s, g, n); s.gold -= f.gold; v.own[id] = (v.own[id] || 0) + 1; return true; },
  zone(id) { return this.furn[id].wall ? [120, 880, 250, 450] : [80, 920, 500, 860]; },
  at(id, x, y) { const z = this.zone(id); return [Math.round(Math.max(z[0], Math.min(z[1], x))), Math.round(Math.max(z[2], Math.min(z[3], y)))]; },
  place(s, id, x, y, now = Date.now()) { const v = this.state(s, now); if (!this.furn[id] || this.spare(v, id) < 1 || v.f.length >= this.placeMax) return false; v.f.push([id, ...this.at(id, x, y), 0]); return true; },
  shift(s, i, x, y, now = Date.now()) { const f = this.state(s, now).f[i]; if (!f) return; [f[1], f[2]] = this.at(f[0], x, y); },
  flip(s, i, now = Date.now()) { const f = this.state(s, now).f[i]; if (f) f[3] = f[3] ? 0 : 1; },
  away(s, i, now = Date.now()) { this.state(s, now).f.splice(i, 1); },
  outside(s, i, id, now = Date.now()) { const v = this.state(s, now); if (id && (!this.furn[id]?.out || this.spare(v, id) < 1)) return false; v.o[i] = id || ''; return true; },
  guest(v) { return v.f.length >= this.guestAt ? this.hash('yg' + v.d) % 4 : -1; },
  guestDue(v) { return this.guest(v) >= 0 && !v.g; },
  greet(s, now = Date.now()) { const v = this.state(s, now); if (!this.guestDue(v)) return null; const k = this.guest(v); v.g = 1; v.h[k] = Math.min(9999, v.h[k] + 1); return { ...this.give(s, { gold: 300 + 100 * Math.min(12, v.f.length) }), k }; },
  // --- what is left to do
  doorDue(s, v, k) { return !this.visited(v, k) || this.canAsk(s, v, k) || this.heartReady(v, k); },
  projectDue(s, v) { return !this.open(v, v.p) && (this.full(v, v.p) || Object.keys(this.build(v.p).need).some(g => this.canBring(s, v, g) > 0)); },
  due(s, now = Date.now()) { const v = this.look(s, now); return [0, 1, 2, 3].some(k => this.doorDue(s, v, k)) || this.projectDue(s, v) || !!this.basket(v) || this.guestDue(v); },
  valid(v) {
    if (v === undefined) return true; const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), G = this.G(), good = g => G ? !!G.goods[g] : typeof g === 'string', four = (a, f) => Array.isArray(a) && a.length === 4 && a.every(f);
    const box = (o, need) => obj(o) && Object.entries(o).every(([g, n]) => g in need && int(n, 0, need[g]));
    return obj(v) && four(v.r, x => typeof x === 'string' && /^[a-z0-9]{0,16}$/.test(x)) && four(v.h, n => int(n, 0, 9999)) && four(v.hg, n => int(n, 0, this.hearts.length)) && obj(v.b)
      && Object.entries(v.b).every(([id, p]) => { const b = this.build(id); return !!b && obj(p) && box(p.m, b.need) && box(p.n, b.need) && int(p.at, 0, 1e6); }) && !!this.build(v.p) && int(v.pd, 0, 1e6) && int(v.d, 0, 1e6) && int(v.v, 0, 15) && int(v.k, 0, 1) && int(v.g, 0, 1)
      && Array.isArray(v.q) && v.q.length <= 4 && v.q.every(q => Array.isArray(q) && q.length === 4 && int(q[0], 0, 3) && good(q[1]) && int(q[2], 1, 99) && int(q[3], 0, 1))
      && obj(v.own) && Object.entries(v.own).every(([id, n]) => !!this.furn[id] && int(n, 0, 9)) && Array.isArray(v.f) && v.f.length <= this.placeMax && v.f.every(f => Array.isArray(f) && f.length === 4 && !!this.furn[f[0]] && int(f[1], 0, 1000) && int(f[2], 0, 1000) && int(f[3], 0, 1))
      && Array.isArray(v.o) && v.o.length === 2 && v.o.every(x => x === '' || !!this.furn[x]?.out) && Object.keys(this.furn).every(id => this.spare(v, id) >= 0);
  }
};
if (typeof globalThis !== 'undefined') globalThis.Yard = Yard;

// YARD_UI -----------------------------------------------------------------------------------------------------------
// Places on the paintings in 1024 x 1536 units: a house = [label x, y, tap box x, y, w, h, where the neighbour stands x, y]
const YD_HOUSE = [[190, 548, 10, 220, 300, 300, 284, 612], [852, 556, 735, 210, 285, 320, 762, 612], [165, 915, 0, 530, 330, 360, 292, 880], [866, 868, 740, 540, 284, 300, 752, 925]];
const YD_BUILD = { fountain: [512, 662, 128], table: [412, 858, 138], tree: [636, 850, 180], swing: [398, 552, 122], pavilion: [642, 548, 124], arch: [512, 990, 285] };
const YD_PIER = [[398, 1140], [626, 1140]];
let ydIn = false, ydTab = 'place', ydSel = -1, ydMe = [512, 1090], ydMeIn = [610, 1190], ydFrom = 'home', ydDrag = null;
function yardOpen(from) { ydFrom = from || 'home'; ydIn = false; go('yard'); }
function ydFolk() { const own = typeof pcHeroes === 'function' ? pcHeroes().map(h => h.id) : [], fr = WonderGear.socialState(S).friends || [], all = WonderGear.socialFolk.map(f => f.id); return [...new Set([...own, ...fr, ...all])]; }
function ydWho(id) { return typeof pcMate === 'function' ? pcMate(id) : null; }
function ydName(id) { const m = ydWho(id); return m ? esc(pcName(m)) : 'Neighbour'; }
function ydTag(id) { return /^hero/.test(id) ? 'yours' : 'AI'; }
// her friends as the painted adventurers that look like their portraits
const YD_LOOKS = { nyra: 4, kael: 5, pip: 3, vesper: 7, briar: 2, orin: 1, wren: 6, juno: 8, lumi: 4, thane: 5 };
function ydFig(id) { return /^hero/.test(id) ? pcFig(ydWho(id)) : artPath('arena-fig-' + (YD_LOOKS[id] || 3)); }
function ydPct(x, y) { return `left:${(x / 10.24).toFixed(2)}%;top:${(y / 15.36).toFixed(2)}%`; }
function ydState() { const had = JSON.stringify(S.yard || 0), v = Yard.state(S, Date.now(), ydFolk()); if (had !== JSON.stringify(v)) save(); return v; }
function ydPerson(src, x, y, cls = '', extra = '') { return `<div class="yd-fig ${cls}" style="${ydPct(x, y)};z-index:${Math.round(y / 4)}"><img src="${src}" alt="" draggable="false">${extra}</div>`; }
function ydNeed(v, id) { return Object.entries(Yard.build(id).need).map(([g, n]) => { const can = Yard.canBring(S, v, g), miss = Yard.miss(v, id, g); return `<button class="yd-need ${miss ? '' : 'ok'}" ${can ? '' : 'disabled'} aria-label="Bring ${Garden.goods[g].name}" onclick="ydBring('${g}')">${denPlain}<img src="${gdGood(g)}" alt=""><b>${Yard.sum(v, id, g)}/${n}</b><small>${miss ? (can ? 'Bring ' + can : Garden.goods[g].name) : '✓'}</small></button>`; }).join(''); }
function showYard() {
  const v = ydState(); if (ydIn) return ydHomeView(v); const D = Yard.done(v), all = D === Yard.builds.length, b = Yard.build(v.p), full = !all && Yard.full(v, v.p), bk = Yard.basket(v);
  const built = Yard.builds.filter(x => Yard.open(v, x.id)).map(x => { const [px, py, w] = YD_BUILD[x.id]; return `<img class="yd-b" style="${ydPct(px, py)};width:${w / 10.24}%;z-index:${x.id === 'arch' ? 262 : Math.round(py / 4)}" src="${artPath('yard-b-' + x.id)}" alt="${x.name}">`; }).join('');
  let site = ''; if (!all) { const [px, py, w] = YD_BUILD[b.id], k = Math.round(Yard.share(v, b.id) * 100); site = `<div class="yd-b yd-site" style="${ydPct(px, py)};width:${w / 10.24}%;z-index:${Math.round(py / 4)}"><img class="gh" src="${artPath('yard-b-' + b.id)}" alt=""><img class="up" style="clip-path:inset(${100 - k}% 0 0 0)" src="${artPath('yard-b-' + b.id)}" alt=""><b>${k}%</b></div>`; }
  const pier = YD_PIER.map(([x, y], i) => v.o[i] ? `<img class="yd-b" style="${ydPct(x, y)};width:${Yard.furn[v.o[i]].w * .5}%;z-index:${Math.round(y / 4)}" src="${artPath('yard-f-' + v.o[i])}" alt="">` : '').join('');
  const doors = YD_HOUSE.map((h, k) => { const q = Yard.askOf(v, k), id = v.r[k]; return `<div class="yd-tap" style="left:${h[2] / 10.24}%;top:${h[3] / 15.36}%;width:${h[4] / 10.24}%;height:${h[5] / 15.36}%" onclick="ydHouse(${k})"></div>
    <button class="yd-tag" style="${ydPct(h[0], h[1])}" onclick="ydDoor(${k})">${denPlain}${ydName(id)} <small>${ydTag(id)}</small></button>${id ? ydPerson(ydFig(id), h[6], h[7], '', q && !q[3] ? `<span class="yd-ask"><img src="${gdGood(q[1])}" alt=""></span>` : '') : ''}`; }).join('');
  $('#main').innerHTML = `<section class="yd-page" style="--yd-bg:url('${artPath('yard-bg')}')"><div class="yd-top"><button class="yd-back" data-back aria-label="Back" onclick="go(ydFrom==='yard'?'home':ydFrom)">‹</button><div class="yd-rib">The Yard</div><button class="yd-q" aria-label="Rules" onclick="ydRules()">${denPlain}?</button></div>
    <div class="yd-map" id="ydMap" onclick="ydWalk(event)">${built}${site}${pier}${doors}<div class="yd-tap" style="left:33%;top:6%;width:34%;height:23%" onclick="event.stopPropagation();ydEnter()"></div><button class="yd-tag mine" style="${ydPct(512, 462)}" onclick="event.stopPropagation();ydEnter()">${denPlain}My home</button>
      ${ydPerson(pcHeroFig(), ydMe[0], ydMe[1], 'me')}</div>
    <div class="yd-panel">${all ? `<div class="yd-proj"><img src="${artPath('yard-b-pavilion')}" alt=""><div><b>The yard is finished!</b><small>Built together by five houses.</small></div></div>` : `<div class="yd-proj"><img src="${artPath('yard-b-' + b.id)}" alt=""><div><b>${b.name}</b><small>${full ? 'Everything is here!' : `Neighbours bring ${Yard.carry} things a day.`}</small></div>${full ? `<button class="den-gold" onclick="ydFinish()">${denPlain}Open it!</button>` : ''}</div>${full ? '' : `<div class="yd-needs">${ydNeed(v, b.id)}</div>`}`}
      <div class="yd-row">${Yard.builds.map(x => `<button class="yd-pick ${Yard.open(v, x.id) ? 'done' : x.id === v.p ? 'on' : ''}" aria-label="${x.name}" onclick="ydPick('${x.id}')">${denPlain}<img src="${artPath('yard-b-' + x.id)}" alt="">${Yard.open(v, x.id) ? '<em>✓</em>' : ''}</button>`).join('')}</div>
      <div class="yd-acts"><button onclick="ydGarden()">${denPlain}<img src="${artPath('garden-icon')}" alt="">Sky Garden</button><button onclick="ydBasket()" ${bk ? '' : 'disabled'}>${denPlain}<img src="${artPath('yard-f-basket')}" alt="">${D ? bk ? 'Evening basket' : 'Basket tomorrow' : 'Build one first'}</button></div></div></section>`;
}
function ydGarden() { gardenTab = 'beds'; go('garden'); }
function ydRules() {
  howPop('The Yard', [[howPic('yard-b-table'), 'Build together', 'Bring goods from your Sky Garden. Neighbours help every day.'], [howPic('yard-f-shell'), 'Knock on the doors', 'A small present a day. Hearts bring gifts.'],
    [howPic('yard-f-armchair'), 'Make your home', 'Make furniture and move it with a finger.'], [howPic('yard-f-basket'), 'Evening basket', 'Once a day, bigger with every thing you built.']], 'Nothing breaks or spoils while you are away.');
}
function ydBring(g) { const n = Yard.bring(S, g); if (!n) return; if (typeof trailTick === 'function') trailTick('yard'); save(); showYard(); }
function ydPick(id) { const v = ydState(); if (Yard.open(v, id)) { const p = v.b[id], b = Yard.build(id); return popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-b-' + id)}" alt=""><h2>${b.name}</h2><p>Built together. Finished on ${new Date(p.at * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p></div>`); } if (Yard.pick(S, id)) { save(); showYard(); } }
function ydFinish() { const g = Yard.finish(S); if (!g) return; save(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Built together!', kicker: Yard.build(g.id).name, stars: null, body: `<div class="yd-pop"><img class="big" src="${artPath('yard-b-' + g.id)}" alt=""></div><div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function ydBasket() { const g = Yard.basketTake(S); if (!g) return; save(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Evening basket', kicker: 'The Yard', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
// --- a neighbour's door
const YD_HELLO = ['Come in, the kettle is on!', 'What a lovely evening!', 'I kept something for you.', 'The yard looks better every day.', 'So good to have you next door!'];
function ydHouse(k) { event?.stopPropagation?.(); ydDoor(k); }
function ydDoor(k) {
  event?.stopPropagation?.(); const v = ydState(), H = Yard.houses[k], id = v.r[k], q = Yard.askOf(v, k), [g, n] = Yard.present(v, k), st = Yard.heartStep(v, k), to = Yard.hearts[Math.min(st, 3)], ready = Yard.heartReady(v, k), nx = v.hg[k], gift = nx >= 4 ? '' : nx ? Object.entries(Yard.heartGift[nx]).map(([a, x]) => a === 'items' ? WonderGear.bagItemById[Object.keys(x)[0]].name : fmt(x) + ' ' + ({ gold: 'gold', pearls: 'Moon Pearls', prisms: 'prisms' })[a]).join(' + ') : Yard.furn[H.gift].name;
  popup(`<div class="yd-pop"><div class="yd-who"><img src="${ydFig(id)}" alt=""><div><h2>${ydName(id)} <small>${/^hero/.test(id) ? 'Your hero' : 'AI'}</small></h2><p>${H.name}</p><p class="yd-say">“${YD_HELLO[Yard.hash(v.d + H.id) % YD_HELLO.length]}”</p></div></div>
    <div class="yd-line"><img src="${gdGood(g)}" alt=""><span><b>A little present</b><small>${Garden.goods[g].name} ×${n}</small></span>${Yard.visited(v, k) ? '<u>Taken today</u>' : `<button class="den-gold" onclick="ydVisit(${k})">${denPlain}Take</button>`}</div>
    ${q ? `<div class="yd-line"><img src="${gdGood(q[1])}" alt=""><span><b>${q[3] ? 'Thank you!' : 'Could you spare this?'}</b><small>${Garden.goods[q[1]].name} ${q[3] ? '×' + q[2] : Yard.stock(S, q[1]) + ' / ' + q[2]} · ${fmt(Yard.askPay(q))} gold</small></span>${q[3] ? '<u>Given</u>' : `<button class="den-gold" ${Yard.canAsk(S, v, k) ? '' : 'disabled'} onclick="ydGive(${k})">${denPlain}Give</button>`}</div>` : ''}
    <div class="yd-line"><img src="${nx ? artPath('yard-f-basket') : artPath('yard-f-' + H.gift)}" alt=""><span><b>♥ ${v.h[k]}${nx < 4 ? ' / ' + (ready ? Yard.hearts[nx] : to) : ''}</b><small>${gift || 'Best neighbours!'}</small></span>${ready ? `<button class="den-gold" onclick="ydHeart(${k})">${denPlain}Open</button>` : ''}</div>
    <button class="yd-link" onclick="ydInvite(${k})">${denPlain}Invite someone else</button></div>`);
}
function ydVisit(k) { const r = Yard.visit(S, k); if (!r) return; if (typeof trailTick === 'function') trailTick('yard'); save(); showYard(); ydDoor(k); toast(`+${r.n} ${Garden.goods[r.g].name}` + (r.seed ? ` · and your ${Garden.seed(r.seed)?.name || 'bed'} is watered` : '')); }
function ydGive(k) { const g = Yard.askGive(S, k); if (!g) return; save(); showYard(); ydDoor(k); toast(`+${fmt(g.gold)} gold · ♥ +2`); }
function ydHeart(k) { const g = Yard.heartTake(S, k); if (!g) return; save(); $('#modal').close(); showYard(); bagArtVars(); resultShow({ win: true, title: 'Good neighbours!', kicker: Yard.houses[k].name, stars: null, body: g.furn ? `<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + g.furn)}" alt=""><p>${Yard.furn[g.furn].name}, for your home or the pier.</p></div>` : `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function ydInvite(k) { const v = ydState(); popup(`<div class="yd-pop"><h2>${Yard.houses[k].name}</h2><p>Who shall live here? The hearts stay with the house.</p><div class="yd-folk">${ydFolk().map(id => { const j = v.r.indexOf(id); return `<button class="${j === k ? 'on' : ''}" ${j === k ? 'disabled' : ''} onclick="ydMove(${k},'${id}')">${denPlain}${pcFace(ydWho(id))}<b>${ydName(id)}</b><small>${j === k ? 'lives here' : j >= 0 ? 'swap houses' : ydTag(id)}</small></button>`; }).join('')}</div></div>`); }
function ydMove(k, id) { if (!Yard.move(S, k, id, ydFolk())) return; save(); showYard(); ydDoor(k); }
// --- walking: a tap on the lawn (around the pond) or on the floor of her home
function ydLawn(x, y) {
  y = Math.max(500, Math.min(1220, y)); const b = y < 560 ? [330, 715] : y < 720 ? [255, 770] : y < 900 ? [350, 725] : y < 975 ? [300, 730] : [330, 690]; x = Math.max(b[0], Math.min(b[1], x));
  const dx = (x - 512) / 185, dy = (y - 628) / 100, r = Math.hypot(dx, dy); if (r < 1) { if (r < .05) y = 735; else { x = 512 + dx / r * 185; y = 628 + dy / r * 100; } } return [Math.round(x), Math.round(y)];
}
function ydSpot(e) { const r = $('#ydMap').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 1536]; }
let ydLeg = 0;
function ydStep(el, list, at) { clearTimeout(ydLeg); const p = list.shift(); if (!p || !el.isConnected) return; const ms = Math.max(150, Math.hypot(p[0] - at[0], (p[1] - at[1]) * 1.2) * 3.2); el.style.transition = `left ${ms}ms linear,top ${ms}ms linear`; el.classList.toggle('left', p[0] < at[0] - 4); el.style.left = p[0] / 10.24 + '%'; el.style.top = p[1] / 15.36 + '%'; el.style.zIndex = Math.round(p[1] / 4); at[0] = p[0]; at[1] = p[1]; if (list.length) ydLeg = setTimeout(() => ydStep(el, list, at), ms); }
function ydWalk(e) {
  const el = $('#ydMap .yd-fig.me'); if (!el) return; let [x, y] = ydSpot(e), to; if (ydIn) { ydSel = -1; ydMark(); to = [Math.round(Math.max(90, Math.min(930, x))), Math.round(Math.max(790, Math.min(1310, y)))]; return ydStep(el, [to], ydMeIn); }
  to = ydLawn(x, y); const [a, b] = ydMe, way = []; for (let i = 1; i < 12; i++) { const px = a + (to[0] - a) * i / 12, py = b + (to[1] - b) * i / 12; if (Math.hypot((px - 512) / 180, (py - 628) / 95) < 1) { way.push([(a + to[0]) / 2 < 512 ? 290 : 734, 640]); break; } }
  ydStep(el, [...way, to], ydMe);
}
// --- inside
function ydEnter() { ydIn = true; ydSel = -1; ydTab = 'place'; showYard(); }
function ydLeave() { ydIn = false; showYard(); }
function ydSize(f, y) { return Yard.furn[f].wall ? Yard.furn[f].w : Yard.furn[f].w * (.74 + .5 * (y - 500) / 360); }
function ydItem(f, i) { const F = Yard.furn[f[0]]; return `<div class="yd-f ${F.wall ? 'wall' : ''} ${i === ydSel ? 'on' : ''}" data-i="${i}" style="left:${f[1] / 10}%;top:${f[2] / 10}%;width:${ydSize(f[0], f[2]).toFixed(2)}%;z-index:${F.wall ? 1 : F.rug ? 2 : f[2]}" onpointerdown="ydGrab(event,${i})" onclick="event.stopPropagation()"><img ${f[3] ? 'class="fl"' : ''} src="${artPath('yard-f-' + f[0])}" alt="${F.name}" draggable="false"></div>`; }
function ydHomeView(v) {
  const g = Yard.guest(v), ids = Object.keys(Yard.furn), sp = ids.filter(id => Yard.spare(v, id) > 0), scroll = document.querySelector('.yd-tray')?.scrollLeft || 0;
  $('#main').innerHTML = `<section class="yd-page in" style="--yd-bg:url('${artPath('yard-room')}')"><div class="yd-top"><button class="yd-back" data-back aria-label="Back" onclick="ydLeave()">‹</button><div class="yd-rib">My home</div><button class="yd-q" aria-label="Rules" onclick="ydRules()">${denPlain}?</button></div>
    <div class="yd-map" id="ydMap" onclick="ydWalk(event)">${v.f.map(ydItem).join('')}${g >= 0 ? `<button class="yd-guest" style="${ydPct(856, 1040)};z-index:677" onclick="event.stopPropagation();ydGreet()">${denPlain}<img src="${ydFig(v.r[g])}" alt=""><b>${ydName(v.r[g])} <small>${ydTag(v.r[g])}</small></b></button>` : ''}
      <div class="yd-fig me" style="${ydPct(...ydMeIn)};z-index:${Math.round(ydMeIn[1] / 1.536)}"><img src="${pcHeroFig()}" alt="" draggable="false"></div></div>
    <div class="yd-panel"><div class="yd-tabs"><button class="${ydTab === 'place' ? 'on' : ''}" onclick="ydTab='place';showYard()">${denPlain}Place</button><button class="${ydTab === 'make' ? 'on' : ''}" onclick="ydTab='make';showYard()">${denPlain}Make</button><button class="${ydTab === 'pier' ? 'on' : ''}" onclick="ydTab='pier';showYard()">${denPlain}Pier</button></div>
      <div class="yd-tray" id="ydTray">${ydTab === 'make' ? ids.map(id => { const F = Yard.furn[id], n = v.own[id] || 0; return `<button class="yd-t" onclick="ydMakeCard('${id}')">${denPlain}<img src="${artPath('yard-f-' + id)}" alt=""><b>${F.name}</b><small>${F.gold ? fmt(F.gold) + ' gold' : '♥ gift'}${n ? ' · have ' + n : ''}</small></button>`; }).join('')
      : ydTab === 'pier' ? [0, 1].map(i => `<div class="yd-pier"><b>${i ? 'Right side' : 'Left side'}</b>${v.o[i] ? `<button class="yd-t on" onclick="ydOut(${i},'')">${denPlain}<img src="${artPath('yard-f-' + v.o[i])}" alt=""><b>Take in</b></button>` : sp.filter(id => Yard.furn[id].out).map(id => `<button class="yd-t" onclick="ydOut(${i},'${id}')">${denPlain}<img src="${artPath('yard-f-' + id)}" alt=""><b>${Yard.furn[id].name}</b></button>`).join('') || '<p>Plant, bench, bird bath and neighbours’ gifts fit here.</p>'}</div>`).join('')
      : sp.length ? sp.map(id => `<button class="yd-t" onclick="ydPut('${id}')">${denPlain}<img src="${artPath('yard-f-' + id)}" alt=""><b>${Yard.furn[id].name}</b><small>×${Yard.spare(v, id)}</small></button>`).join('') : `<p>Everything is in its place. Make something new?</p>`}</div>
      <div class="yd-acts" id="ydTools"></div></div></section>`;
  const t = $('#ydTray'); if (t && scroll) t.scrollLeft = scroll; ydMark();
}
function ydMark() {
  if (!ydIn) return; const v = S.yard, f = v.f[ydSel], t = $('#ydTools'); document.querySelectorAll('#ydMap .yd-f').forEach(x => x.classList.toggle('on', +x.dataset.i === ydSel)); if (!t) return;
  t.innerHTML = f ? `<button onclick="ydFlip()">${denPlain}Turn</button><button onclick="ydAway()">${denPlain}Put away</button>` : `<p>${v.f.length < Yard.guestAt ? `Place ${Yard.guestAt - v.f.length} more and neighbours come to visit.` : 'Move things with your finger.'}</p>`;
}
function ydPut(id) { const w = Yard.furn[id].wall; if (!Yard.place(S, id, w ? 250 + Math.random() * 60 : 300 + Math.random() * 400, w ? 370 : 600 + Math.random() * 200)) return toast(`Room for ${Yard.placeMax} things. Put one away first.`); ydSel = S.yard.f.length - 1; save(); showYard(); }
function ydFlip() { Yard.flip(S, ydSel); save(); showYard(); }
function ydAway() { Yard.away(S, ydSel); ydSel = -1; save(); showYard(); }
function ydOut(i, id) { if (Yard.outside(S, i, id)) { save(); showYard(); } }
// the piece really under the finger: a tall lamp's empty corner must not take the tap meant for the chair behind it
function ydUnder(e, i) {
  try {
    const c = ydUnder.c ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), x = c.getContext('2d', { willReadFrequently: true });
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const im = el.classList?.contains('yd-f') && el.querySelector('img'); if (!im) continue; const r = im.getBoundingClientRect(); let u = (e.clientX - r.left) / r.width; const v = (e.clientY - r.top) / r.height; if (im.classList.contains('fl')) u = 1 - u;
      x.clearRect(0, 0, 1, 1); x.drawImage(im, -u * im.naturalWidth, -v * im.naturalHeight); if (x.getImageData(0, 0, 1, 1).data[3] > 30) return +el.dataset.i;
    }
  } catch { } return i;
}
function ydGrab(e, i) {
  e.preventDefault(); e.stopPropagation(); if (ydDrag) return; i = ydUnder(e, i); const el = $(`#ydMap .yd-f[data-i="${i}"]`), f = S.yard.f[i], [x, y] = ydSpot(e), d = ydDrag = { id: e.pointerId, dx: f[1] - x / 1.024, dy: f[2] - y / 1.536, moved: false }; ydSel = i; ydMark();
  const mv = q => { if (q.pointerId !== d.id) return; const [a, b] = ydSpot(q); d.moved = true; Yard.shift(S, i, a / 1.024 + d.dx, b / 1.536 + d.dy); el.style.left = f[1] / 10 + '%'; el.style.top = f[2] / 10 + '%'; el.style.width = ydSize(f[0], f[2]) + '%'; if (!Yard.furn[f[0]].wall && !Yard.furn[f[0]].rug) el.style.zIndex = f[2]; };
  const up = q => { if (q.pointerId !== d.id) return; ydDrag = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (d.moved) save(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function ydMakeCard(id) {
  const v = ydState(), F = Yard.furn[id], why = Yard.makeWhy(S, v, id);
  popup(`<div class="yd-pop"><img class="big" src="${artPath('yard-f-' + id)}" alt=""><h2>${F.name}</h2>${F.house !== undefined ? `<p>${why}</p>` : `<div class="yd-cost">${Object.entries(F.need).map(([g, n]) => `<span class="${Yard.stock(S, g) >= n ? '' : 'no'}"><img src="${gdGood(g)}" alt=""><b>${Yard.stock(S, g)}/${n}</b><small>${Garden.goods[g].name}</small></span>`).join('')}<span class="${S.gold >= F.gold ? '' : 'no'}">${uiIcon('gold')}<b>${fmt(F.gold)}</b><small>Gold</small></span></div>
    <div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="ydMake('${id}')">${denPlain}Make</button></div>${why ? `<p class="yd-why">${why}</p><button class="yd-link" onclick="$('#modal').close();ydGarden()">${denPlain}To the Sky Garden</button>` : ''}`}</div>`);
}
function ydMake(id) { if (!Yard.make(S, id)) return; $('#modal').close(); ydTab = 'place'; ydPut(id); }
function ydGreet() { const g = Yard.greet(S); if (!g) return toast(`${ydName(S.yard.r[Yard.guest(S.yard)])} is enjoying your home.`); save(); showYard(); toast(`“What a cosy home!” +${fmt(g.gold)} gold · ♥ +1`); }

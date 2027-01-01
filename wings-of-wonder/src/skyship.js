'use strict';
// Skyship Voyage (2026-12-18, our own daily system in the airy Wings style): Reina's little cloud ship is moored at a sky harbour.
// - Five parts (Sails, Hull, Figurehead, Lantern, Compass) each level 0-200 with Sky Timber (`svTimber`, `need(lv)` a level); each
//   part adds its own flat stats (WonderScale.grow, like the rooms). At Lv. 50 / 100 / 150 a part first needs Cloud Silk
//   (`svSilk`, 3 / 6 / 9) to break through.
// - Ship rank = floor(LOWEST part level / 25): ATK / HP / DEF Bonus for the hero, voyage loot +5% a rank, and farther islands open.
// - Voyages: 2 berths (a third at `BERTH_LV`). The crew sails to one of twelve sky islands on the real clock (2 / 4 / 8 h);
//   each island brings its own loot (timber, silk, Compass Shards, gold, Moon Pearls). A returned voyage is collected with one
//   tap. Compass Shards (`svShard`) are a Tailwind: each takes up to an hour off a voyage at sea.
// - Sky Chart: the FIRST return from an island charts it for good (a lasting stat each); all four islands of a region (Breezeway
//   Isles, Sunset Shoals, Starlit Reach) give a region bonus. Islands open by ship rank.
// - Its own Material Dungeon Cloudreach Shipyard (`MatDun.list` id `skyship`): Sky Timber + a Cloud Silk chance per run.
// Optional save `S.skyship {lv[5], b[5], v[3]: {i, at, d}|null, c (chart bitmask), n}` (`Skyship.valid`). UI below SKYSHIP_UI.
// All numbers are placeholders.
const Skyship = {
  OPEN_LV: 345, BERTH_LV: [0, 0, 430], HOUR: 3600e3,
  maxLv: 200, rankStep: 25, gates: [50, 100, 150], gateCost: [3, 6, 9],
  needStep: 6,
  need(lv) { return 5 + Math.floor(lv / this.needStep); },
  rankPer: { attackPercent: .4, healthPercent: .4, defensePercent: .4 },
  RANK_LOOT: .05,                                        // voyage loot (fixed amounts) +5% a ship rank
  parts: [
    { id: 'sails', name: 'Sails', kind: 'ATK', per: { attack: 30 }, text: 'Pearly sails with a golden wing. They catch every breeze.' },
    { id: 'hull', name: 'Hull', kind: 'HP', per: { health: 450 }, text: 'An ivory hull of sky timber, light as a cloud and strong as oak.' },
    { id: 'figure', name: 'Figurehead', kind: 'ARP', per: { penetration: 50 }, text: 'A golden swan at the bow that cuts through the winds.' },
    { id: 'lantern', name: 'Lantern', kind: 'DEF', per: { defense: 38 }, text: 'A crystal lantern that keeps storms away from the deck.' },
    { id: 'compass', name: 'Compass', kind: 'ATK + HP', per: { attack: 15, health: 225 }, text: 'A star compass that always finds the way home.' }],
  regions: [
    { id: 'breeze', name: 'Breezeway Isles', bonus: { healthPercent: 1.5 } },
    { id: 'sunset', name: 'Sunset Shoals', bonus: { attackPercent: 1.5 } },
    { id: 'star', name: 'Starlit Reach', bonus: { finalPercent: 1 } }],
  // twelve islands (order of the skyship-isles atlas): region, rank that opens it, hours, fixed loot, chances, the chart stat
  islands: [
    { id: 'puff', name: 'Puffcloud Cay', r: 0, rank: 0, h: 2, give: { svTimber: 4 }, odds: {}, chart: { attack: 400 } },
    { id: 'dandel', name: 'Dandelion Drift', r: 0, rank: 0, h: 4, give: { svTimber: 6, gold: 15000 }, odds: {}, chart: { health: 6000 } },
    { id: 'lantern', name: 'Lanternfly Reef', r: 0, rank: 0, h: 4, give: { pearls: 600, svShard: 2, svTimber: 2 }, odds: {}, chart: { penetration: 300 } },
    { id: 'mill', name: 'Windmill Atoll', r: 0, rank: 0, h: 8, give: { svTimber: 11 }, odds: { svSilk: .2 }, chart: { defense: 300 } },
    { id: 'honey', name: 'Honeycomb Spire', r: 1, rank: 1, h: 2, give: { gold: 30000, svTimber: 3 }, odds: {}, chart: { attack: 800 } },
    { id: 'silk', name: 'Silkmoth Grove', r: 1, rank: 1, h: 8, give: { svSilk: 1, svTimber: 5 }, odds: {}, chart: { health: 12000 } },
    { id: 'arch', name: 'Coral Arch', r: 1, rank: 2, h: 4, give: { svShard: 4, pearls: 800, svTimber: 3 }, odds: {}, chart: { penetration: 600 } },
    { id: 'falls', name: 'Rainbow Falls', r: 1, rank: 2, h: 8, give: { svTimber: 14 }, odds: { svSilk: .25 }, chart: { defense: 600 } },
    { id: 'glacier', name: 'Aurora Glacier', r: 2, rank: 3, h: 4, give: { svTimber: 9, svShard: 3 }, odds: {}, chart: { attack: 1500 } },
    { id: 'comet', name: 'Comet Harbor', r: 2, rank: 4, h: 2, give: { pearls: 1000, gold: 40000, svShard: 2 }, odds: {}, chart: { health: 22000 } },
    { id: 'whale', name: 'Moonwhale Shoal', r: 2, rank: 5, h: 8, give: { svSilk: 1, svTimber: 10 }, odds: { svSilk: .3 }, chart: { penetration: 1100 } },
    { id: 'dawn', name: 'Dawncrown Isle', r: 2, rank: 6, h: 8, give: { svTimber: 16, svSilk: 1, svShard: 5, pearls: 1500 }, odds: {}, chart: { defense: 1100 } }],
  items: {
    svTimber: { name: 'Sky Timber', kind: 'Skyship Material', rarity: 'p', text: 'Raises a part of your skyship. From Cloudreach Shipyard and voyages.' },
    svSilk: { name: 'Cloud Silk', kind: 'Skyship Material', rarity: 'o', text: 'A ship part needs 3 / 6 / 9 to break through Lv. 50 / 100 / 150. Voyages and Cloudreach Shipyard.' },
    svShard: { name: 'Compass Shard', kind: 'Skyship Material', rarity: 'p', text: 'A tailwind in a crystal: takes up to an hour off a voyage at sea. Some islands bring them back.' }
  },
  // Cloudreach Shipyard pays per run and difficulty 0-3 ([[chances]] roll once per sweep multiplier); timber is MatDun's `mat`
  hall: { svSilk: [[.06, .1, .14, .18]] },
  rng: Math.random,
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  add(s, id, n) { if (globalThis.WonderGear?.bagAdd) return globalThis.WonderGear.bagAdd(s, id, n); s.bag = s.bag || {}; s.bag[id] = (s.bag[id] || 0) + n; },
  data(s) { const v = s?.skyship; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) {
    s.skyship ??= {}; const v = s.skyship;
    if (!Array.isArray(v.lv)) v.lv = [0, 0, 0, 0, 0]; if (!Array.isArray(v.b)) v.b = [0, 0, 0, 0, 0];
    if (!Array.isArray(v.v)) v.v = []; while (v.v.length < 3) v.v.push(null); v.c ??= 0; v.n ??= 0; return v;
  },
  heroLv(s) { return typeof WonderProgress !== 'undefined' ? WonderProgress.level(s.xp || 0) : 1; },
  // ---- the ship
  level(s, i) { const n = this.data(s).lv?.[i]; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  breaks(s, i) { const n = this.data(s).b?.[i]; return Number.isInteger(n) ? n : 0; },
  cap(b) { return b >= this.gates.length ? this.maxLv : this.gates[b]; },
  low(s) { return Math.min(...this.parts.map((_, i) => this.level(s, i))); },
  rank(s) { return Math.floor(this.low(s) / this.rankStep); },
  weakest(s) { let w = 0; for (let i = 1; i < 5; i++) if (this.level(s, i) < this.level(s, w)) w = i; return w; },
  gate(s, i) { const lv = this.level(s, i), b = this.breaks(s, i); return lv < this.maxLv && lv >= this.cap(b) ? this.gateCost[b] : 0; },
  stepWhy(s, i) {
    const lv = this.level(s, i), g = this.gate(s, i);
    if (lv >= this.maxLv) return 'Highest level reached.';
    if (g) return this.have(s, 'svSilk') < g ? 'Breakthrough needs ' + g + ' Cloud Silk (voyages, Cloudreach Shipyard).' : '';
    return this.have(s, 'svTimber') < this.need(lv) ? 'Not enough Sky Timber. Cloudreach Shipyard and voyages give it.' : '';
  },
  step(s, i) {
    if (!this.parts[i] || this.stepWhy(s, i)) return '';
    const v = this.state(s), g = this.gate(s, i);
    if (g) { this.take(s, 'svSilk', g); v.b[i] = this.breaks(s, i) + 1; return 'break'; }
    this.take(s, 'svTimber', this.need(v.lv[i])); v.lv[i] = this.level(s, i) + 1; return 'level';
  },
  // Level up all evenly: always the lowest part that can rise, while the bag lasts
  even(s) {
    let n = 0, br = 0;
    for (let k = 0; k < 5000; k++) {
      const order = this.parts.map((_, i) => i).sort((a, b) => this.level(s, a) - this.level(s, b) || a - b);
      const i = order.find(j => !this.stepWhy(s, j)); if (i === undefined) break;
      const r = this.step(s, i); if (r === 'level') n++; else if (r === 'break') br++; else break;
    }
    return { n, br };
  },
  partStats(i, lv) { const out = {}; WonderScale.lvAdd(out, this.parts[i].per, lv); for (const k of Object.keys(out)) out[k] = Math.round(out[k]); return out; },
  rankStats(r) { const out = {}; if (r > 0) for (const [k, n] of Object.entries(this.rankPer)) out[k] = Math.round(n * r * 100) / 100; return out; },
  // ---- the chart
  charted(s, i) { return !!((this.data(s).c || 0) & (1 << i)); },
  chartCount(s) { return this.islands.filter((_, i) => this.charted(s, i)).length; },
  regionDone(s, r) { return this.islands.every((x, i) => x.r !== r || this.charted(s, i)); },
  islandOpen(s, i) { const x = this.islands[i]; return !!x && this.rank(s) >= x.rank; },
  // ---- voyages
  berths(lv) { return this.BERTH_LV.filter(l => lv >= l).length; },
  voy(s, k) { return this.data(s).v?.[k] || null; },
  left(v, now = Date.now()) { return v ? Math.max(0, v.at + this.islands[v.i].h * this.HOUR - (v.d || 0) - now) : 0; },
  back(s, now = Date.now()) { return (this.data(s).v || []).filter(v => v && this.left(v, now) <= 0).length; },
  atSea(s, i) { return (this.data(s).v || []).some(v => v && v.i === i); },
  freeBerth(s, lv = this.heroLv(s)) { for (let k = 0; k < this.berths(lv); k++) if (!this.voy(s, k)) return k; return -1; },
  nextIn(s, now = Date.now()) { const l = (this.data(s).v || []).filter(Boolean).map(v => this.left(v, now)).filter(x => x > 0); return l.length ? Math.min(...l) : 0; },
  // the fixed loot of a voyage at the current rank (chance items roll at the return)
  loot(s, i) { const m = 1 + this.RANK_LOOT * this.rank(s), out = {}; for (const [k, n] of Object.entries(this.islands[i].give)) out[k] = Math.round(n * m); return out; },
  sendWhy(s, k, i, lv = this.heroLv(s)) {
    if (k < 0 || k >= this.berths(lv)) return 'This berth opens at Lv. ' + (this.BERTH_LV[k] || '?') + '.';
    if (this.voy(s, k)) return 'This crew is already at sea.';
    const x = this.islands[i]; if (!x) return 'Unknown island.';
    if (!this.islandOpen(s, i)) return x.name + ' opens at ship rank ' + x.rank + '.';
    if (this.atSea(s, i)) return 'A crew is already sailing to ' + x.name + '.';
    return '';
  },
  send(s, k, i, now = Date.now(), lv = this.heroLv(s)) {
    if (this.sendWhy(s, k, i, lv)) return false;
    this.state(s).v[k] = { i, at: now, d: 0 }; return true;
  },
  windWhy(s, k, now = Date.now()) { const v = this.voy(s, k); if (!v) return 'No crew at sea here.'; if (this.left(v, now) <= 0) return 'Already back: collect it.'; if (this.have(s, 'svShard') < 1) return 'No Compass Shards. Lanternfly Reef and Coral Arch bring them.'; return ''; },
  // Tailwind: each Compass Shard takes up to an hour off
  wind(s, k, n = 1, now = Date.now()) {
    let c = 0; while (c < n && !this.windWhy(s, k, now)) { const v = this.state(s).v[k], l = this.left(v, now); v.d = (v.d || 0) + Math.min(l, this.HOUR); this.take(s, 'svShard', 1); c++; }
    return c;
  },
  shardsToBack(v, now = Date.now()) { return Math.ceil(this.left(v, now) / this.HOUR); },
  collect(s, k, now = Date.now(), rng = this.rng) {
    const st = this.state(s), v = st.v[k]; if (!v || this.left(v, now) > 0) return null;
    const x = this.islands[v.i], got = this.loot(s, v.i);
    for (const [id, p] of Object.entries(x.odds)) if (rng() < p) got[id] = (got[id] || 0) + 1;
    for (const [id, n] of Object.entries(got)) { if (id === 'gold') s.gold = (s.gold || 0) + n; else if (id === 'pearls') s.pearls = (s.pearls || 0) + n; else this.add(s, id, n); }
    const isNew = !this.charted(s, v.i); if (isNew) st.c = (st.c || 0) | (1 << v.i);
    st.v[k] = null; st.n = (st.n || 0) + 1;
    return { berth: k, island: v.i, got, isNew, region: isNew && this.regionDone(s, x.r) ? x.r : -1 };
  },
  collectAll(s, now = Date.now(), rng = this.rng) { const out = []; for (let k = 0; k < 3; k++) { const r = this.collect(s, k, now, rng); if (r) out.push(r); } return out; },
  // ---- stats
  chartStats(s) { const out = {}; this.islands.forEach((x, i) => { if (this.charted(s, i)) for (const [k, n] of Object.entries(x.chart)) out[k] = (out[k] || 0) + n; }); return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.skyship) return out;
    this.parts.forEach((p, i) => add(this.partStats(i, this.level(s, i))));
    add(this.rankStats(this.rank(s)));
    add(this.chartStats(s));
    this.regions.forEach((r, ri) => { if (this.regionDone(s, ri)) add(r.bonus); });
    return out;
  },
  due(s, now = Date.now(), lv = this.heroLv(s)) {
    if (!s || lv < this.OPEN_LV && !s.skyship) return false;
    if (this.back(s, now) || this.freeBerth(s, lv) >= 0) return true;
    return this.parts.some((_, i) => !this.stepWhy(s, i));
  },
  // the island a free crew should sail to: an open island not charted yet first, else the one with the most timber an hour
  suggest(s) {
    const open = this.islands.map((x, i) => i).filter(i => this.islandOpen(s, i) && !this.atSea(s, i));
    const fresh = open.find(i => !this.charted(s, i)); if (fresh !== undefined) return fresh;
    return open.sort((a, b) => (this.islands[b].give.svTimber || 0) / this.islands[b].h - (this.islands[a].give.svTimber || 0) / this.islands[a].h)[0] ?? -1;
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) { let n = 0; for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; if (n) { this.add(s, id, n); out[id] = n; } }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0, num = n => Number.isFinite(n) && n >= 0 && n < 1e15;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const five = a => Array.isArray(a) && a.length === 5 && a.every(int);
    if (!five(v.lv) || !five(v.b)) return false;
    if (!v.lv.every((lv, i) => { const b = v.b[i]; return b <= this.gates.length && lv <= this.cap(b) && (b === 0 || lv >= this.gates[b - 1]); })) return false;
    if (!Array.isArray(v.v) || v.v.length > 3) return false;
    const seen = new Set();
    for (const x of v.v) if (x !== null) { if (!(x && typeof x === 'object' && int(x.i) && x.i < this.islands.length && num(x.at) && num(x.d || 0)) || seen.has(x.i)) return false; seen.add(x.i); }
    if (!int(v.c) || v.c >= 1 << this.islands.length || !int(v.n)) return false;
    return Object.keys(v).every(k => ['lv', 'b', 'v', 'c', 'n'].includes(k));
  }
};
if (typeof module !== 'undefined') module.exports = Skyship;
if (typeof window !== 'undefined') window.Skyship = Skyship;
// bag items and the Material Dungeon (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const [id, it] of Object.entries(Skyship.items)) if (!WonderGear.bagItemById[id]) { const x = { id, ...it, mat: true, art: true, sship: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'skyship')) MatDun.list.push({ id: 'skyship', mat: 'svTimber', name: 'Cloudreach Shipyard', short: 'Shipyard', what: 'Skyship', open: [345, 385, 440, 505], mats: [4, 6, 9, 12], art: 'skyship-harbor', btn: ['Skyship', "skyshipOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Skyship.dungeonPay(s, diff, mul, rng), hall: () => Skyship.hall,
  show: diff => { const x = Math.round(Skyship.hall.svSilk[0][diff] * 100); return `<span class="md-loot" title="Cloud Silk: ${x}% a run">${typeof bagIcon === 'function' ? bagIcon('svSilk') : ''}<b>${x}%</b></span>`; } });


// ---------------------------------------------------------------------------------------------------- SKYSHIP_UI
// Screen `shipRoom` (2027-01-01, kitRoom), two pages. Ship: the ship at her harbour, her five parts around her, below only the chosen part.
// Voyages (`svTab` 'chart'): the painted sky chart is the page, twelve islands stand on it; below the three crews and the chosen island.
let svTab = 'ship', svFrom = 'home', svSel = -1, svIsl = -1, svTimer = 0;
const SV_AT = [[17, 24], [50, 84], [86, 62], [14, 62], [83, 24]];   // sails, hull, figurehead, lantern, compass
// islands on the chart painting (% of its width / height): Breezeway at the bottom, Sunset Shoals in the middle, Starlit Reach on top
const SV_ISLES = [[17, 88], [39, 80], [62, 89], [83, 80], [17, 63], [39, 54], [62, 64], [83, 54], [17, 37], [39, 28], [62, 38], [83, 28]];
function skyshipOpen(from, tab) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'shipRoom') svFrom = from || here || 'home'; if (tab) svTab = tab; svIsl = -1; go('shipRoom'); }
function svBack() { clearInterval(svTimer); svTimer = 0; go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(svFrom) ? svFrom : 'home'); }
function svClock(ms) { const m = Math.ceil(ms / 60e3); if (m >= 60) { const h = Math.floor(m / 60); return h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; } if (ms >= 60e3) return m + 'm'; return Math.max(1, Math.ceil(ms / 1e3)) + 's'; }
function svIsle(i) { return gmlCell('skyship-isles', 4, 3, i); }
function svPart(i) { return gmlCell('skyship-parts', 5, 1, i); }
function svHeroLv() { return typeof level === 'function' ? level() : Skyship.heroLv(S); }
function svGo(t) { svTab = t; svIsl = -1; showShipRoom(); }
function svLoot(i) {
  const x = Skyship.islands[i], one = (k, n) => k === 'gold' ? kitSq(uiIcon('gold'), n, '#f0b43a', 'Gold') : k === 'pearls' ? kitSq(uiIcon('pearl'), n, '#7fb4ea', 'Moon Pearls') : kitItem(k, n);
  return Object.entries(Skyship.loot(S, i)).map(([k, n]) => one(k, n)).join('') + Object.entries(x.odds).map(([k, p]) => kitItem(k, 2).replace('<b>2</b>', `<b>${Math.round(p * 100)}%</b>`)).join('');
}
function showShipRoom() {
  Skyship.state(S);
  const now = Date.now(), lv = svHeroLv(), o = svTab === 'chart' ? svVoyages(lv, now) : svShip(), K = Skyship;
  kitRoom({ id: 'ship', title: 'Skyship Voyage', back: 'svBack()', mats: ['svTimber', 'svSilk', 'svShard'], ...o,
    bar: [[svPart(0), 'Ship', "svGo('ship')", K.parts.some((_, i) => !K.stepWhy(S, i)), svTab !== 'chart'], [svIsle(3), 'Voyages', "svGo('chart')", K.back(S, now) > 0 || K.freeBerth(S, lv) >= 0, svTab === 'chart'], kitDun('skyship', 'Shipyard')],
    steps: [[bagIcon('svTimber'), 'Build the ship', 'Five parts, each with its own stats.'], [gmlImg('skyship-ship'), 'Send the crews', 'They sail 2, 4 or 8 hours.'], [svIsle(1), 'Find islands', 'The first visit gives a stat for good.']], foot: 'The weakest part decides the rank of the ship.' });
  svTick();
}
function svShip() {
  const K = Skyship, r = K.rank(S), low = K.low(S); if (svSel < 0 || svSel > 4) svSel = K.weakest(S);
  const sel = svSel, p = K.parts[sel], lv = K.level(S, sel), g = K.gate(S, sel), full = lv >= K.maxLv;
  return { bg: 'skyship-bg', pic: `<img class="spr-ship" src="${artPath('skyship-ship')}" alt="">` + K.parts.map((x, i) => kitThing(svPart(i), x.name, 'Lv. ' + K.level(S, i), ...SV_AT[i], `svPick(${i})`, { on: i === sel, mk: !K.stepWhy(S, i) })).join(''),
    frame: [full ? kitHead(p.name, 'Lv. ' + lv) : g ? kitHead(p.name, 'Lv. ' + lv, 'up to ' + K.cap(K.breaks(S, sel) + 1)) : kitHead(p.name, 'Lv. ' + lv, lv + 1), g || full ? kitStats(K.partStats(sel, lv)) : kitStats(K.partStats(sel, lv), K.partStats(sel, lv + 1)),
      `<div role="button" onclick="svRankPop()">${low >= K.maxLv ? kitLine(wico('flag'), 'Ship rank ' + r, 0, 0) : kitLine(wico('flag'), 'Ship rank ' + r, low - r * K.rankStep, K.rankStep)}</div>`,
      full ? '<p class="gml-line">The highest level</p>' : kitPay(g ? 'svSilk' : 'svTimber', g || K.need(lv), g ? 'Break through' : 'Raise', 'svStep()', K.parts.some((_, i) => !K.stepWhy(S, i)) ? gmlSide(wico('hammer'), 'Raise all', 'svEven()') : '')] };
}
function svVoyages(lv, now) {
  const K = Skyship, back = K.back(S, now), look = svIsl < 0; if (look) { const at = (K.data(S).v || []).find(v => v && K.left(v, now) <= 0); svIsl = at ? at.i : K.freeBerth(S, lv) >= 0 && K.suggest(S) >= 0 ? K.suggest(S) : (K.data(S).v || []).find(Boolean)?.i ?? 0; }
  const i = svIsl, x = K.islands[i], k = (K.data(S).v || []).findIndex(v => v && v.i === i), v = k >= 0 ? K.voy(S, k) : null, free = K.freeBerth(S, lv), open = K.islandOpen(S, i), ch = K.charted(S, i);
  const isles = K.islands.map((q, j) => kitThing(svIsle(j), q.name, K.islandOpen(S, j) ? K.charted(S, j) ? '✓' : '' : `${wico('lock')} Rank ${q.rank}`, ...SV_ISLES[j], `svPickIsle(${j})`, { cls: 'isle', on: j === i, dim: !K.islandOpen(S, j), mk: free >= 0 && K.islandOpen(S, j) && !K.charted(S, j) && !K.atSea(S, j) })).join('');
  const crews = [0, 1, 2].map(b => { const q = K.voy(S, b), l = q ? K.left(q, now) : 0, on = b < K.berths(lv);
    return `<button class="spr-crew${q && q.i === i ? ' on' : ''}${on ? '' : ' dim'}" ${on && (!q || l <= 0) ? 'data-mk="1"' : ''} onclick="${on ? `svBerthTap(${b})` : kitOff('The third crew comes at Lv. ' + K.BERTH_LV[b])}">${denPlain}${q ? svIsle(q.i) : `<i class="gm-s">${gmlImg('skyship-ship')}</i>`}<b ${q ? `data-svt="${b}" class="${l <= 0 ? 'ok' : ''}"` : ''}>${!on ? 'Lv. ' + K.BERTH_LV[b] : !q ? 'Free' : l <= 0 ? 'Back' : svClock(l)}</b></button>`; }).join('');
  const act = back ? `<div class="gml-go frg-go"><i></i><button class="gml-play" data-mk="1" onclick="svCollectAll()">${denPlain}<b>Collect</b></button><i></i></div>`
    : v ? kitPay('svShard', 1, 'One hour faster', `svWind(${k},1)`)
      : `<div class="gml-go frg-go"><span class="gly-w">Away <b>${x.h} h</b></span><button class="gml-play${open && free >= 0 ? '' : ' off'}" ${open && free >= 0 ? 'data-mk="1"' : ''} onclick="${open && free >= 0 ? `svSend(${free},${i})` : kitOff(!open ? `${x.name} opens at ship rank ${x.rank}` : 'Every crew is away')}">${denPlain}<b>Sail</b></button><i></i></div>`;
  return { bg: 'skyship-chart', cls: 'voy', look, wide: kitMap('skyship-chart', isles, SV_ISLES[i][1] / 100 - .03),
    frame: [`<div class="spr-crews">${crews}</div>`, kitHead(x.name), `<div class="skp-all spr-l">${svLoot(i)}</div>`, `<p class="gml-line">${ch ? '✓ For good' : 'First visit, for good'}: <b>${kitFx(x.chart)}</b></p>`, `<p class="gml-line">${K.regions[x.r].name} ${K.islands.filter((q, a) => q.r === x.r && K.charted(S, a)).length}/4: <b>${kitFx(K.regions[x.r].bonus)}</b></p>`, act] };
}
// every second: only the clocks; the page is drawn again when a crew comes back
function svTick() {
  clearInterval(svTimer);
  svTimer = setInterval(() => {
    if (typeof screen !== 'undefined' && screen !== 'shipRoom') { clearInterval(svTimer); svTimer = 0; return; }
    if (typeof document === 'undefined' || document.hidden) return;
    const now = Date.now();
    for (const el of document.querySelectorAll('[data-svt]')) {
      const v = Skyship.voy(S, +el.dataset.svt); if (!v) continue; const l = Skyship.left(v, now);
      if (l <= 0 && !el.classList.contains('ok')) { if (!document.querySelector('#modal')?.open && !document.getElementById('resultCard')) showShipRoom(); return; }
      if (l > 0 && el.textContent !== svClock(l)) el.textContent = svClock(l);
    }
  }, 1000);
}
function svPick(i) { svSel = i; showShipRoom(); }
function svPickIsle(i) { svIsl = i; showShipRoom(); }
function svStep() { if (!kitUp(() => Skyship.step(S, svSel), showShipRoom)) toast(Skyship.stepWhy(S, svSel) || 'Nothing to do'); }
function svEven() { if (!kitUp(() => Skyship.even(S), showShipRoom)) toast(Skyship.stepWhy(S, Skyship.weakest(S)) || 'Nothing to do'); }
function svRankPop() {
  const K = Skyship, r = K.rank(S), low = K.low(S), zero = Object.fromEntries(Object.keys(K.rankPer).map(k => [k, 0])), next = K.islands.filter(x => x.rank === r + 1).map(x => x.name);
  popup(`<div class="ghl-got gqs-p spr-w"><h2>Ship rank ${r}</h2>${low < K.maxLv ? kitStats({ ...zero, ...K.rankStats(r) }, K.rankStats(r + 1)) : kitStats(K.rankStats(r))}<p>${low < K.maxLv ? `When every part has Lv. ${(r + 1) * K.rankStep}. The weakest now: <b>${K.parts[K.weakest(S)].name} Lv. ${low}</b>` : 'The ship is complete.'}</p>${next.length ? `<p>It opens ${next.join(' and ')}.</p>` : ''}</div>`);
}
function svSend(k, i) { if (!Skyship.send(S, k, i, Date.now(), svHeroLv())) return toast(Skyship.sendWhy(S, k, i, svHeroLv())); save(); svTab = 'chart'; svIsl = Skyship.freeBerth(S, svHeroLv()) >= 0 ? -1 : i; showShipRoom(); }
function svBerthTap(k) { const v = Skyship.voy(S, k); if (v && Skyship.left(v) <= 0) return svCollectAll(); svIsl = v ? v.i : -1; showShipRoom(); }
function svWind(k, n) { const c = Skyship.wind(S, k, n, Date.now()); if (!c) return toast(Skyship.windWhy(S, k)); save(); showShipRoom(); }
function svCollectAll() {
  const K = Skyship, rs = K.collectAll(S, Date.now()); if (!rs.length) return; save();
  if (typeof trailTick === 'function') trailTick('skyship', rs.length);
  svIsl = -1; showShipRoom();
  const all = {}, nw = rs.filter(r => r.isNew); for (const r of rs) for (const [id, n] of Object.entries(r.got)) all[id] = (all[id] || 0) + n;
  const sq = Object.entries(all).map(([k, n]) => k === 'gold' ? kitSq(uiIcon('gold'), n, '#f0b43a', 'Gold') : k === 'pearls' ? kitSq(uiIcon('pearl'), n, '#7fb4ea', 'Moon Pearls') : kitItem(k, n)).join('');
  resultShow({ title: nw.length ? 'New island!' : 'The crew is back', kicker: nw.map(r => K.islands[r.island].name).join(', '), win: nw.length > 0,
    body: `<div class="gl-won">${sq}</div>${nw.map(r => `<p class="wr-note">${K.islands[r.island].name}: ${kitFx(K.islands[r.island].chart)}${r.region >= 0 ? `<br>${K.regions[r.region].name} complete: ${kitFx(K.regions[r.region].bonus)}` : ''}</p>`).join('')}`, buttons: [['OK', 'gold', '']] });
}

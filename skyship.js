'use strict';
// Skyship Voyage (2026-12-18, our own daily system in the airy Wings style): Reina's little cloud ship is moored at a sky harbour.
// - Five parts (Sails, Hull, Figurehead, Lantern, Compass) each level 0-200 with Sky Timber (`svTimber`, `need(lv)` a level); each
//   part adds its own flat stats (WonderScale.grow, like the rooms). At Lv. 50 / 100 / 150 a part first needs Cloud Silk
//   (`svSilk`, 3 / 6 / 9) to break through.
// - Ship rank = floor(LOWEST part level / 25): ATK / HP / DEF Bonus for the hero, voyage loot +5% a rank, and farther islands open.
// - Voyages: 2 berths (a third at hero Lv. 450). The crew sails to one of twelve sky islands on the real clock (2 / 4 / 8 h);
//   each island brings its own loot (timber, silk, Compass Shards, gold, Moon Pearls). A returned voyage is collected with one
//   tap. Compass Shards (`svShard`) are a Tailwind: each takes up to an hour off a voyage at sea.
// - Sky Chart: the FIRST return from an island charts it for good (a lasting stat each); all four islands of a region (Breezeway
//   Isles, Sunset Shoals, Starlit Reach) give a region bonus. Islands open by ship rank.
// - Its own Material Dungeon Cloudreach Shipyard (`MatDun.list` id `skyship`): Sky Timber + a Cloud Silk chance per run.
// Optional save `S.skyship {lv[5], b[5], v[3]: {i, at, d}|null, c (chart bitmask), n}` (`Skyship.valid`). UI below SKYSHIP_UI.
// All numbers are placeholders.
const Skyship = {
  OPEN_LV: 350, BERTH_LV: [0, 0, 450], HOUR: 3600e3,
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
    svTimber: { name: 'Sky Timber', kind: 'Skyship Material', rarity: 'p', text: 'Pale magical planks that float on air. Raise a part of your skyship. Cloudreach Shipyard (Gameplay, Material) and voyages give it.' },
    svSilk: { name: 'Cloud Silk', kind: 'Skyship Material', rarity: 'o', text: 'Thread spun from morning clouds. A ship part needs 3 / 6 / 9 to break through Lv. 50 / 100 / 150. Voyages and Cloudreach Shipyard give it.' },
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
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'skyship')) MatDun.list.push({ id: 'skyship', mat: 'svTimber', name: 'Cloudreach Shipyard', short: 'Shipyard', what: 'Skyship', open: [350, 400, 450, 500], mats: [4, 6, 9, 12], art: 'skyship-harbor', btn: ['Skyship', "skyshipOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Skyship.dungeonPay(s, diff, mul, rng), hall: () => Skyship.hall,
  show: diff => { const x = Math.round(Skyship.hall.svSilk[0][diff] * 100); return `<span class="md-loot" title="Cloud Silk: ${x}% a run">${typeof bagIcon === 'function' ? bagIcon('svSilk') : ''}<b>${x}%</b></span>`; } });


// ---------------------------------------------------------------------------------------------------- SKYSHIP_UI
// Screen `shipRoom`: the harbour painting with the ship in the middle and the five part tiles around it, a light panel for the chosen
// part, the berths with live timers (patched every second), one hint line; the Sky Chart tab; the Shipyard button opens the dungeon.
let svTab = 'ship', svFrom = 'home', svSel = -1, svTimer = 0, svBusy = false;
// part tiles on the stage (% left / top of their centre): sails, hull, figurehead, lantern, compass
const SV_SPOTS = [[32, 15], [50, 74], [88, 46], [12, 46], [68, 15]];
// islands on the chart painting (% of its width / height): Breezeway at the bottom, Sunset Shoals in the middle, Starlit Reach on top; the chart fills its box (cover), so they spread with it
const SV_ISLES = [[14, 85], [38, 75], [62, 85], [86, 75], [14, 57], [38, 47], [62, 57], [86, 47], [14, 29], [38, 19], [62, 29], [86, 19]];
const SV_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', penetration: 'ARP', health: 'HP', attack: 'ATK', defense: 'DEF', healthPercent: 'HP Bonus', defensePercent: 'DEF Bonus', attackPercent: 'ATK Bonus', penetrationPercent: 'ARP Bonus', finalPercent: 'All Stats Bonus' };
const SV_PCT = new Set(['healthPercent', 'defensePercent', 'attackPercent', 'penetrationPercent', 'finalPercent']);
function svStatLine(o) { return Object.entries(o).map(([k, n]) => `${SV_STAT[k] || k} +${SV_PCT.has(k) ? (+n.toFixed(2)) + '%' : fmt(Math.round(n))}`).join(' · '); }
function skyshipOpen(from, tab) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'shipRoom') svFrom = from || here || 'home'; if (tab) svTab = tab; go('shipRoom'); }
function svBack() { clearInterval(svTimer); svTimer = 0; go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(svFrom) ? svFrom : 'home'); }
function svClock(ms) { const m = Math.ceil(ms / 60e3); if (m >= 60) { const h = Math.floor(m / 60); return h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; } if (ms >= 60e3) return m + 'm'; return Math.max(1, Math.ceil(ms / 1e3)) + 's'; }
function svIsle(i, cls = '') { return `<i class="ssv-isl ${cls}" style="background-image:url('${artPath('skyship-isles')}');background-position:${(i % 4) / 3 * 100}% ${Math.floor(i / 4) / 2 * 100}%"></i>`; }
function svPart(i, cls = '') { return `<i class="ssv-pic ${cls}" style="background-image:url('${artPath('skyship-parts')}');background-position:${i / 4 * 100}% 0"></i>`; }
function svHeroLv() { return typeof level === 'function' ? level() : Skyship.heroLv(S); }
function svLootTiles(o, chance) {
  const pic = k => k === 'gold' ? uiIcon('gold') : k === 'pearls' ? uiIcon('pearl') : bagIcon(k);
  return Object.entries(o).map(([k, n]) => `<span class="ssv-lt">${pic(k)}<b>${chance ? Math.round(n * 100) + '%' : fmt(n)}</b></span>`).join('');
}
function svHint(lv, now) {
  const K = Skyship, back = K.back(S, now), free = K.freeBerth(S, lv);
  if (back) return `${back === 1 ? 'A crew is' : back + ' crews are'} back: tap Collect.`;
  if (free >= 0) { const i = K.suggest(S); return i < 0 ? 'Every open island has a crew on the way.' : !K.charted(S, i) ? `A berth is free: sail to <b>${K.islands[i].name}</b> to chart it.` : `A berth is free: send the crew to an island (tap the berth).`; }
  const w = K.weakest(S);
  if (!K.stepWhy(S, w) || K.parts.some((_, i) => !K.stepWhy(S, i))) { const nx = (K.rank(S) + 1) * K.rankStep; return K.low(S) >= K.maxLv ? 'Your skyship is complete.' : `Raise the <b>${K.parts[w].name}</b>: rank ${K.rank(S) + 1} when every part reaches Lv. ${nx}.`; }
  const n = K.nextIn(S, now); return n ? `Next crew back in <b data-svn>${svClock(n)}</b>. Cloudreach Shipyard gives Sky Timber every day.` : 'Cloudreach Shipyard gives Sky Timber every day.';
}
function svBerthHtml(k, lv, now) {
  const K = Skyship, open = k < K.berths(lv), v = K.voy(S, k);
  if (!open) return `<button class="ssv-berth lk" onclick="toast('The third berth opens at Lv. ${K.BERTH_LV[k]}.')">${denPlain}<span class="ssv-bi lock">🔒</span><span class="ssv-bt"><b>Berth ${k + 1}</b><small>Lv. ${K.BERTH_LV[k]}</small></span></button>`;
  if (!v) return `<button class="ssv-berth empty" onclick="svSendPick(${k})">${denPlain}<span class="ssv-bi plus">+</span><span class="ssv-bt"><b>Berth ${k + 1}</b><small>Send the crew</small></span><i class="ssv-dot"></i></button>`;
  const x = K.islands[v.i], l = K.left(v, now);
  return `<button class="ssv-berth ${l <= 0 ? 'back' : 'sea'}" onclick="svBerthTap(${k})">${denPlain}${svIsle(v.i, 'ssv-bi')}<span class="ssv-bt"><b>${x.name}</b><small data-svt="${k}" class="${l <= 0 ? 'ok' : ''}">${l <= 0 ? 'Collect!' : svClock(l)}</small></span>${l <= 0 ? '<i class="ssv-dot"></i>' : ''}</button>`;
}
function showShipRoom() {
  Skyship.state(S);
  const K = Skyship, now = Date.now(), lv = svHeroLv(), all = typeof wgCP === 'function' ? wgCP(K.bonus(S)) : 0, r = K.rank(S);
  const top = `<div class="ssv-top"><button class="ssv-back" data-back onclick="svBack()" aria-label="Back">‹</button><b class="ssv-ribbon">Skyship Voyage</b>
    ${['svTimber', 'svSilk', 'svShard'].map(id => `<button class="ssv-wal" onclick="bagOpen('i:${id}')">${denPlain}<img src="${artPath('forge-' + id)}" alt="">${fmt(K.have(S, id))}</button>`).join('')}<button class="ssv-help" onclick="svRules()" aria-label="Rules">${denPlain}?</button></div>`;
  let body;
  if (svTab === 'chart') body = svChartHtml();
  else {
    if (svSel < 0 || svSel > 4) svSel = K.weakest(S);
    const w = K.weakest(S), low = K.low(S);
    const tiles = K.parts.map((p, i) => { const [x, y] = SV_SPOTS[i], n = K.level(S, i), due = !K.stepWhy(S, i);
      return `<button class="ssv-part${i === 1 ? ' hull' : ''}${i === svSel ? ' on' : ''}${i === w && low < K.maxLv ? ' weak' : ''}" style="left:${x}%;top:${y}%" onclick="svPick(${i})" aria-label="${p.name}">${denPlain}${svPart(i)}<span class="ssv-chip"><b>${p.name}</b><s>Lv. ${n}</s></span>${due ? '<i class="ssv-dot"></i>' : ''}</button>`; }).join('');
    const stage = `<div class="ssv-stage"><img class="ssv-ship" src="${artPath('skyship-ship')}" alt=""><b class="ssv-cp">⚔ ${fmt(all)}</b>
      <button class="ssv-rank" onclick="svRankPop()">${denPlain}<small>Ship rank</small><b>${r}</b><span>${low >= K.maxLv ? 'complete' : 'next at Lv. ' + (r + 1) * K.rankStep}</span></button>${tiles}</div>`;
    const sel = svSel, p = K.parts[sel], plv = K.level(S, sel), g = K.gate(S, sel), why = K.stepWhy(S, sel), tim = K.have(S, 'svTimber'), silk = K.have(S, 'svSilk');
    const nowS = K.partStats(sel, plv), nx = plv < K.maxLv && !g ? K.partStats(sel, plv + 1) : null, cap = K.cap(K.breaks(S, sel));
    const rows = Object.keys(p.per).map(k => `<li><span>${SV_STAT[k] || k}</span><b>${fmt(nowS[k] || 0)}</b>${nx ? `<em>▲ ${fmt((nx[k] || 0) - (nowS[k] || 0))}</em>` : ''}</li>`).join('');
    const cost = plv >= K.maxLv ? '<b class="ssv-max">MAX</b>' : g
      ? `<span class="ssv-tile${silk < g ? ' short' : ''}">${bagIcon('svSilk')}<b>${fmt(silk)}/${g}</b></span><button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svStep()">${denPlain}Breakthrough</button>`
      : `<span class="ssv-tile${tim < K.need(plv) ? ' short' : ''}">${bagIcon('svTimber')}<b>${fmt(tim)}/${K.need(plv)}</b></span><button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svStep()">${denPlain}Upgrade</button>`;
    const panel = `<div class="ssv-panel"><div class="ssv-ph">${svPart(sel)}<div><b>${p.name}</b><small>Lv. ${plv} / ${cap} · raises ${p.kind}${g ? ` · <u class="${silk < g ? 'no' : 'go'}">Breakthrough: ${g} Cloud Silk opens Lv. ${K.cap(K.breaks(S, sel) + 1)}</u>` : cap < K.maxLv ? ' · breakthrough at ' + cap : ''}</small></div><ul class="ssv-stats">${rows}</ul></div>
      <div class="ssv-cost">${cost}<button class="ssv-soft" ${K.parts.some((_, i) => !K.stepWhy(S, i)) ? '' : 'disabled'} onclick="svEven()">${denPlain}Level up all evenly</button></div></div>`;
    const back = K.back(S, now);
    const voy = `<div class="ssv-voy"><p class="ssv-vh"><b>Voyages</b><button class="ssv-coll" ${back ? '' : 'disabled'} onclick="svCollectAll()">${denPlain}Collect all${back ? ' · ' + back : ''}</button></p><div class="ssv-berths">${[0, 1, 2].map(k => svBerthHtml(k, lv, now)).join('')}</div></div>`;
    body = `${stage}${panel}${voy}<p class="ssv-hint" data-svh>${svHint(lv, now)}</p>`;
  }
  const dunOn = typeof MatDun !== 'undefined' && lv >= MatDun.get('skyship').open[0] && MatDun.left(S, 'skyship') > 0;
  const bar = `<div class="ssv-bar"><button class="${svTab === 'ship' ? 'on' : ''}" onclick="svTab='ship';showShipRoom()">${denPlain}${svPart(0, 'mini')}<span>Skyship</span></button><button class="${svTab === 'chart' ? 'on' : ''}" onclick="svTab='chart';showShipRoom()">${denPlain}${svIsle(3, 'mini')}<span>Sky Chart</span></button><button onclick="svYard()">${denPlain}<img src="${artPath('forge-svTimber')}" alt=""><span>Shipyard</span>${dunOn ? '<em></em>' : ''}</button></div>`;
  $('#main').innerHTML = `<section class="ssv-room ${svTab === 'chart' ? 'ssv-c' : ''}" style="--ssv-bg:url('${artPath('skyship-bg')}')">${top}${body}${bar}</section>`;
  svTick();
}
// every second: patch the berth timers and the hint; redraw only when a crew comes back
function svTick() {
  clearInterval(svTimer);
  svTimer = setInterval(() => {
    if (typeof screen !== 'undefined' && screen !== 'shipRoom') { clearInterval(svTimer); svTimer = 0; return; }
    if (typeof document === 'undefined' || document.hidden || svBusy) return;
    const now = Date.now();
    for (const el of document.querySelectorAll('[data-svt]')) {
      const v = Skyship.voy(S, +el.dataset.svt); if (!v) continue; const l = Skyship.left(v, now);
      if (l <= 0 && !el.classList.contains('ok')) { if (!document.querySelector('#modal')?.open && !document.getElementById('resultCard')) showShipRoom(); return; }
      if (l > 0) el.textContent = svClock(l);
    }
    const n = document.querySelector('[data-svn]'); if (n) { const x = Skyship.nextIn(S, now); if (x) n.textContent = svClock(x); }
  }, 1000);
}
function svYard() { clearInterval(svTimer); svTimer = 0; if (typeof skinDunGo === 'function') skinDunGo('skyship'); else go('cityGameplay'); }
function svPick(i) { svSel = i; showShipRoom(); }
function svStep() {
  const lv0 = Skyship.level(S, svSel), r0 = Skyship.rank(S), r = Skyship.step(S, svSel); if (!r) return toast(Skyship.stepWhy(S, svSel) || 'Nothing to do');
  save(); showShipRoom(); svFloat(Skyship.rank(S) > r0 ? 'Ship rank ' + Skyship.rank(S) + '!' : r === 'break' ? 'Breakthrough!' : 'Lv. ' + (lv0 + 1));
}
function svEven() {
  const r0 = Skyship.rank(S), r = Skyship.even(S); if (!r.n && !r.br) return toast(Skyship.stepWhy(S, Skyship.weakest(S)) || 'Nothing to do');
  save(); showShipRoom(); svFloat(Skyship.rank(S) > r0 ? 'Ship rank ' + Skyship.rank(S) + '!' : '+' + r.n + ' levels');
}
// a short word that rises over the stage (render only)
function svFloat(text) { try { const st = document.querySelector?.('.ssv-stage'); if (!st || typeof st.appendChild !== 'function') return; const e = document.createElement('b'); e.className = 'ssv-float'; e.textContent = text; st.appendChild(e); setTimeout(() => e.remove(), 1500); } catch {} }
function svRankPop() {
  const K = Skyship, r = K.rank(S), low = K.low(S);
  popup(`<div class="ssv-pop"><h3>Ship rank ${r}</h3><p class="ssv-small">The rank is the lowest part level ÷ ${K.rankStep}. Lowest part now: <b>${K.parts[K.weakest(S)].name} Lv. ${low}</b>.</p>
   <p>Now: <b>${r ? svStatLine(K.rankStats(r)) : 'nothing yet'}</b> · voyage loot +${Math.round(r * K.RANK_LOOT * 100)}%</p>
   ${low < K.maxLv ? `<p>Rank ${r + 1} at Lv. ${(r + 1) * K.rankStep}: <b>${svStatLine(K.rankStats(r + 1))}</b> · loot +${Math.round((r + 1) * K.RANK_LOOT * 100)}%</p>` : ''}
   <p class="ssv-small">${K.islands.filter(x => x.rank > r).length ? 'Farther islands open with the rank: ' + K.islands.filter(x => x.rank > r).map(x => x.name + ' (rank ' + x.rank + ')').join(', ') + '.' : 'Every island is open.'}</p></div>`);
}
// ---- voyages
function svIsleRow(i, k) {
  const K = Skyship, x = K.islands[i], open = K.islandOpen(S, i), sea = K.atSea(S, i), ch = K.charted(S, i);
  const why = !open ? 'Ship rank ' + x.rank : sea ? 'At sea' : '';
  return `<li class="${open ? '' : 'lk'}">${svIsle(i)}<span><b>${x.name}${ch ? ' <u class="ssv-ok">✓</u>' : open ? ' <u class="ssv-new">New chart</u>' : ''}</b><small>${x.h}h · ${K.regions[x.r].name}</small><span class="ssv-lts">${svLootTiles(K.loot(S, i))}${svLootTiles(x.odds, true)}</span></span>
    ${k >= 0 ? `<button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svSend(${k},${i})">${denPlain}${why || 'Sail'}</button>` : ''}</li>`;
}
function svSendPick(k) {
  const K = Skyship, rk = i => !K.islandOpen(S, i) ? 2 : K.atSea(S, i) ? 1 : 0, order = K.islands.map((x, i) => i).sort((a, b) => rk(a) - rk(b) || (K.charted(S, a) - K.charted(S, b)) || a - b);
  popup(`<div class="ssv-pop"><h3>Send the crew</h3><p class="ssv-small">Berth ${k + 1} · the voyage runs on the real clock, even while you are away. The first return from an island charts it for good.</p><ul class="ssv-list">${order.map(i => svIsleRow(i, k)).join('')}</ul></div>`);
}
function svSend(k, i) { if (!Skyship.send(S, k, i, Date.now(), svHeroLv())) return toast(Skyship.sendWhy(S, k, i, svHeroLv())); save(); $('#modal').close(); svTab = 'ship'; showShipRoom(); }
function svBerthTap(k) {
  const now = Date.now(), v = Skyship.voy(S, k); if (!v) return svSendPick(k);
  if (Skyship.left(v, now) <= 0) return svCollect(k);
  svWindPop(k);
}
function svWindPop(k) {
  const K = Skyship, now = Date.now(), v = K.voy(S, k), x = K.islands[v.i], have = K.have(S, 'svShard'), need = K.shardsToBack(v, now), why = K.windWhy(S, k, now);
  popup(`<div class="ssv-pop"><div class="ssv-pph">${svIsle(v.i)}<div><b>Sailing to ${x.name}</b><small>${x.h}h voyage · ${K.regions[x.r].name}</small></div></div>
   <p>Back in <b>${svClock(K.left(v, now))}</b>. Brings: <span class="ssv-lts">${svLootTiles(K.loot(S, v.i))}${svLootTiles(x.odds, true)}</span></p>
   <p class="ssv-small">Tailwind: each Compass Shard takes up to an hour off. You have ${fmt(have)} · ${need} bring the crew back now.</p>
   <div class="ssv-pb"><button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svWind(${k},1)">${denPlain}Tailwind · 1</button><button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svWind(${k},${need})">${denPlain}${have >= need ? 'Back now · ' + need : 'Tailwind ×' + Math.max(1, have)}</button></div>${why ? `<p class="ssv-why">${why}</p>` : ''}</div>`);
}
function svWind(k, n) { const c = Skyship.wind(S, k, n, Date.now()); if (!c) return toast(Skyship.windWhy(S, k)); save(); $('#modal').close(); showShipRoom(); }
// the rewards fly up from the berth to the wallet (render only)
function svFly(rs) {
  try {
    const room = document.querySelector('.ssv-room'); if (!room || typeof room.appendChild !== 'function') return;
    const rb = room.getBoundingClientRect();
    rs.forEach(r => {
      const b = document.querySelectorAll('.ssv-berth')[r.berth]; const bb = b ? b.getBoundingClientRect() : { left: rb.left + rb.width / 2, top: rb.top + rb.height * .7, width: 0, height: 0 };
      Object.entries(r.got).forEach(([id, n], j) => {
        const e = document.createElement('span'); e.className = 'ssv-fly'; e.innerHTML = `${id === 'gold' ? uiIcon('gold') : id === 'pearls' ? uiIcon('pearl') : bagIcon(id)}<b>+${fmt(n)}</b>`;
        e.style.left = (bb.left - rb.left + bb.width / 2) + 'px'; e.style.top = (bb.top - rb.top + bb.height / 2 - j * 36) + 'px'; e.style.animationDelay = j * 90 + 'ms';
        room.appendChild(e); setTimeout(() => e.remove(), 1500 + j * 90);
      });
    });
  } catch {}
}
function svChartedShow(rs) {
  const K = Skyship, nw = rs.filter(r => r.isNew); if (!nw.length) return;
  const body = nw.map(r => { const x = K.islands[r.island]; return `<div class="ssv-win">${svIsle(r.island)}<b>${x.name}</b><small>${svStatLine(x.chart)}</small></div>`; }).join('');
  const reg = nw.filter(r => r.region >= 0).map(r => `<p class="wr-note">✦ ${K.regions[r.region].name} complete: ${svStatLine(K.regions[r.region].bonus)}</p>`).join('');
  resultShow({ title: 'Island charted!', kicker: K.chartCount(S) + ' / ' + K.islands.length + ' on the Sky Chart', win: true, body: `<div class="ssv-wins">${body}</div>${reg}`, buttons: [['Sky Chart', 'violet', "svTab='chart';showShipRoom()"], ['Collect', 'gold', '']] });
}
function svCollect(k) {
  const r = Skyship.collect(S, k, Date.now()); if (!r) return; save();
  if (typeof trailTick === 'function') trailTick('skyship');
  svFly([r]); setTimeout(() => { showShipRoom(); svChartedShow([r]); }, r.isNew ? 700 : 450);
}
function svCollectAll() {
  const rs = Skyship.collectAll(S, Date.now()); if (!rs.length) return; save();
  if (typeof trailTick === 'function') trailTick('skyship', rs.length);
  svFly(rs); setTimeout(() => { showShipRoom(); svChartedShow(rs); }, rs.some(r => r.isNew) ? 700 : 450);
}
// ---- the Sky Chart
function svChartHtml() {
  const K = Skyship, n = K.chartCount(S);
  const isles = K.islands.map((x, i) => { const [l, t] = SV_ISLES[i], open = K.islandOpen(S, i), ch = K.charted(S, i), sea = K.atSea(S, i);
    const tag = !open ? `🔒 Rank ${x.rank}` : sea ? '⛵ At sea' : ch ? '✓ ' + x.name : x.name;
    return `<button class="ssv-ci ${open ? '' : 'lk'} ${ch ? 'ch' : open ? 'nw' : ''}" style="left:${l}%;top:${t}%" onclick="svIslePop(${i})" aria-label="${x.name}">${denPlain}${svIsle(i)}<span class="ssv-ct">${tag}</span>${open && !ch && !sea ? '<i class="ssv-dot"></i>' : ''}</button>`; }).join('');
  const regs = K.regions.map((r, ri) => { const got = K.islands.filter((x, i) => x.r === ri && K.charted(S, i)).length, on = K.regionDone(S, ri);
    return `<li class="${on ? 'on' : ''}"><b>${r.name}</b><span>${got}/4 · ${on ? '✓ ' : ''}${svStatLine(r.bonus)}</span></li>`; }).join('');
  return `<div class="ssv-chart"><div class="ssv-mapbox"><div class="ssv-map" style="background-image:url('${artPath('skyship-chart')}')">${isles}</div><span class="ssv-cn">Sky Chart · charted ${n}/${K.islands.length}</span></div>
    <ul class="ssv-regs">${regs}</ul></div>`;
}
function svIslePop(i) {
  const K = Skyship, x = K.islands[i], open = K.islandOpen(S, i), ch = K.charted(S, i), sea = K.atSea(S, i), k = K.freeBerth(S, svHeroLv());
  const why = !open ? 'Opens at ship rank ' + x.rank + ' (every part Lv. ' + x.rank * K.rankStep + ').' : sea ? 'A crew is already sailing there.' : k < 0 ? 'Every berth is busy.' : '';
  popup(`<div class="ssv-pop"><div class="ssv-pph big">${svIsle(i)}<div><b>${x.name}</b><small>${K.regions[x.r].name} · ${x.h}h voyage</small></div></div>
   <p>Brings: <span class="ssv-lts">${svLootTiles(K.loot(S, i))}${svLootTiles(x.odds, true)}</span></p>
   <p>${ch ? '✓ Charted, for good: ' : 'First return charts it: '}<b>${svStatLine(x.chart)}</b></p>
   <div class="ssv-pb"><button class="ssv-gold" ${why ? 'disabled' : ''} onclick="svSend(${k},${i})">${denPlain}Sail${k >= 0 ? ' · berth ' + (k + 1) : ''}</button></div>${why ? `<p class="ssv-why">${why}</p>` : ''}</div>`);
}
function svRules() {
  popup(`<div class="ssv-pop"><h3>Skyship Voyage</h3><ul class="ssv-rules">
   <li>Raise the five parts of your skyship with Sky Timber. Each level adds its own stats.</li>
   <li>At Lv. 50 / 100 / 150 a part needs 3 / 6 / 9 Cloud Silk to break through.</li>
   <li>Ship rank = the lowest part level ÷ 25: ATK, HP and DEF Bonus, more voyage loot and farther islands.</li>
   <li>Send the crew to sky islands from the berths (2, a third at Lv. ${Skyship.BERTH_LV[2]}). Voyages run on the real clock: 2, 4 or 8 hours.</li>
   <li>The first return from an island charts it: a lasting stat. A whole region charted gives a region bonus.</li>
   <li>Compass Shards are a tailwind: up to an hour off a voyage. Cloudreach Shipyard (2 runs a day) gives Sky Timber and Cloud Silk.</li></ul></div>`);
}

'use strict';
// Moonbloom Terrace (2026-12-18, our own daily system in the airy Wings style; not the Sky Garden): a moonlit crystal terrace in
// the clouds. Star Seeds (bag items Silver / Azure / Golden / Prism) are planted in beds and grow on the REAL clock in three
// visible stages (sprout, bud, glowing bloom); Moon Dew takes a share of the time left. A ripe bed is tapped to harvest a
// Moonbloom: one of twelve flowers in four colour groups. The first bloom of a kind puts it in the Moon Vase with lasting flat
// stats; further blooms raise its stars (up to 10, each star adds the kind's stats again; later stars need more blooms).
// Owning all three kinds of a colour = a percent set bonus; all twelve = All Stats and the Moon Vase Keeper ribbon.
// Its own Material Dungeon Moonlit Grove (`MatDun.list` id `moonbloom`) pays the seeds and Moon Dew; Prism seeds come only from
// the hard floors and from Star Rites (Celestial Bloom's rare tier). Level road `moonbloom`. All numbers are placeholders.
// Optional save `S.moonbloom {b:[bed|null x6], v:{flowerId: blooms}, n}` with bed {s seed 0-3, f flower 0-11, at ms, d ms cut by dew}.
const Moonbloom = {
  OPEN_LV: 550,
  BED_LV: [0, 0, 0, 585, 635, 690],          // hero level that opens each bed (the first three open with the room)
  HOUR: 3600e3,
  DEW_CUT: .3, DEW_MIN: 10 * 60e3,           // Moon Dew: 30% of the time left, at least 10 minutes
  STAR_MAX: 10, STAR_NEED: [1, 2, 2, 3, 3, 4, 4, 5, 6, 7],   // blooms for star 1 ... 10 (38 blooms of a kind = 10 stars)
  SPARE_DEW: 3,                              // a bloom of a kind already at 10 stars becomes Moon Dew
  SET_STEP: .1,                              // a colour set grows +0.1% for every star of its lowest kind
  colours: [
    { id: 'silver', name: 'Silver', set: { healthPercent: 2 } },
    { id: 'azure', name: 'Azure', set: { defensePercent: 2.5 } },
    { id: 'gold', name: 'Gold', set: { attackPercent: 2 } },
    { id: 'rose', name: 'Rose', set: { penetrationPercent: 2.5 } }],
  ALL_SET: { finalPercent: 1 },              // all twelve kinds in the vase
  seeds: [
    { id: 'mbSilver', name: 'Silver Star Seed', h: 2, odds: [70, 20, 8, 2], twin: 0, rarity: 'b', what: 'mostly silver flowers' },
    { id: 'mbAzure', name: 'Azure Star Seed', h: 6, odds: [15, 60, 18, 7], twin: .1, rarity: 'p', what: 'mostly azure flowers' },
    { id: 'mbGolden', name: 'Golden Star Seed', h: 12, odds: [5, 15, 55, 25], twin: .25, rarity: 'o', what: 'mostly gold and rose flowers' },
    { id: 'mbPrism', name: 'Prism Star Seed', h: 24, odds: [25, 25, 25, 25], twin: .6, rarity: 'r', what: 'any colour, often a twin bloom' }],
  flowers: [
    { id: 'lily', c: 0, name: 'Lunar Lily', give: { health: 3200, defense: 80 } },
    { id: 'bell', c: 0, name: 'Silverbell', give: { health: 2600, elementalDefense: 90 } },
    { id: 'lotus', c: 0, name: 'Frostpetal Lotus', give: { health: 3800, defense: 60 } },
    { id: 'starbell', c: 1, name: 'Starbell', give: { defense: 150, health: 1600 } },
    { id: 'iris', c: 1, name: 'Skyglass Iris', give: { defense: 120, elementalDefense: 120 } },
    { id: 'orchid', c: 1, name: 'Dreamtide Orchid', give: { defense: 180, penetration: 40 } },
    { id: 'peony', c: 2, name: 'Dawn Peony', give: { attack: 220, penetration: 60 } },
    { id: 'tulip', c: 2, name: 'Sunveil Tulip', give: { attack: 260, elementalAttack: 80 } },
    { id: 'camellia', c: 2, name: 'Goldcrest Camellia', give: { attack: 200, penetration: 90 } },
    { id: 'wish', c: 3, name: 'Wishblossom', give: { attack: 300, health: 3000 } },
    { id: 'heart', c: 3, name: 'Heartglow Rose', give: { attack: 260, health: 2600, defense: 80 } },
    { id: 'aurora', c: 3, name: 'Aurora Dahlia', give: { attack: 340, health: 2000, penetration: 100 } }],
  items: {
    mbSilver: { name: 'Silver Star Seed', kind: 'Moonbloom Seed', rarity: 'b', text: 'Plant it on the Moonbloom Terrace: it blooms in 2 hours, mostly into a silver flower for the Moon Vase.' },
    mbAzure: { name: 'Azure Star Seed', kind: 'Moonbloom Seed', rarity: 'p', text: 'Plant it on the Moonbloom Terrace: it blooms in 6 hours, mostly into an azure flower. Sometimes a twin bloom.' },
    mbGolden: { name: 'Golden Star Seed', kind: 'Moonbloom Seed', rarity: 'o', text: 'Plant on the Moonbloom Terrace: blooms in 12 hours, mostly gold or rose, often a twin.' },
    mbPrism: { name: 'Prism Star Seed', kind: 'Moonbloom Seed', rarity: 'r', text: 'Plant it on the Moonbloom Terrace: it blooms in 24 hours into a flower of any colour, very often a twin bloom.' },
    mbDew: { name: 'Moon Dew', kind: 'Moonbloom Material', rarity: 'p', text: 'Pour on a growing bed: the bloom comes 30% of the time left sooner (at least 10 minutes).' }
  },
  // Moonlit Grove pays per run and difficulty 0-3 ([[chances]] roll once per sweep multiplier); Silver seeds are MatDun's `mat`
  hall: { mbDew: [1, 1, 2, 2], mbAzure: [[.2, .25, .3, .35]], mbGolden: [[.04, .06, .09, .12]], mbPrism: [[0, 0, .01, .02]] },
  rng: Math.random,
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  add(s, id, n) { if (globalThis.WonderGear?.bagAdd) return globalThis.WonderGear.bagAdd(s, id, n); s.bag = s.bag || {}; s.bag[id] = (s.bag[id] || 0) + n; },
  data(s) { const v = s?.moonbloom; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.moonbloom ??= {}; const v = s.moonbloom; if (!Array.isArray(v.b)) v.b = []; while (v.b.length < 6) v.b.push(null); v.v ??= {}; v.n ??= 0; return v; },
  heroLv(s) { return typeof WonderProgress !== 'undefined' ? WonderProgress.level(s.xp || 0) : 1; },
  beds(lv) { return this.BED_LV.filter(l => lv >= l).length; },
  bed(s, i) { return this.data(s).b?.[i] || null; },
  seed(i) { return this.seeds[i]; },
  seedIdx(id) { return this.seeds.findIndex(x => x.id === id); },
  flower(i) { return this.flowers[i]; },
  maxBlooms() { return 1 + this.STAR_NEED.reduce((a, n) => a + n, 0); },
  blooms(s, i) { return this.data(s).v?.[this.flowers[i].id] || 0; },
  starsOf(n) { if (n < 1) return 0; let k = 0, need = 1; while (k < this.STAR_MAX && n >= need + this.STAR_NEED[k]) { need += this.STAR_NEED[k]; k++; } return k; },
  // blooms needed for the next star: [have past the current star, need] (null at 10 stars or not bloomed)
  toNext(n) { const k = this.starsOf(n); if (n < 1 || k >= this.STAR_MAX) return null; let base = 1; for (let j = 0; j < k; j++) base += this.STAR_NEED[j]; return [n - base, this.STAR_NEED[k]]; },
  growMs(bed) { return this.seeds[bed.s].h * this.HOUR; },
  left(bed, now = Date.now()) { return bed ? Math.max(0, bed.at + this.growMs(bed) - (bed.d || 0) - now) : 0; },
  ripe(s, now = Date.now()) { return (this.data(s).b || []).filter(b => b && this.left(b, now) <= 0).length; },
  stage(bed, now = Date.now()) { if (!bed) return ''; const l = this.left(bed, now); if (l <= 0) return 'ripe'; return 1 - l / this.growMs(bed) < .4 ? 'sprout' : 'bud'; },
  owned(s) { return this.flowers.filter((f, i) => this.blooms(s, i) > 0).length; },
  setOn(s, c) { return this.flowers.every((f, i) => f.c !== c || this.blooms(s, i) > 0); },
  setMin(s, c) { return Math.min(...this.flowers.map((f, i) => f.c === c ? this.starsOf(this.blooms(s, i)) : 99)); },
  setStats(s, c) { const out = {}; if (!this.setOn(s, c)) return out; const step = this.setMin(s, c) * this.SET_STEP; for (const [k, n] of Object.entries(this.colours[c].set)) out[k] = Math.round((n + step) * 100) / 100; return out; },
  flowerStats(s, i) { const n = this.blooms(s, i), u = n > 0 ? 1 + this.starsOf(n) : 0, out = {}; for (const [k, x] of Object.entries(this.flowers[i].give)) out[k] = x * u; return out; },
  bonus(s) {
    const out = {}; if (!s?.moonbloom) return out;
    const add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    this.flowers.forEach((f, i) => add(this.flowerStats(s, i)));
    this.colours.forEach((c, i) => add(this.setStats(s, i)));
    if (this.owned(s) === this.flowers.length) add(this.ALL_SET);
    return out;
  },
  // the flower of a planting: a colour by the seed's odds, then a kind of it; never a kind at 10 stars while one with fewer exists
  pick(s, si, rng = this.rng) {
    const sd = this.seeds[si], tot = sd.odds.reduce((a, n) => a + n, 0); let x = rng() * tot, c = 0;
    while (c < 3 && x >= sd.odds[c]) { x -= sd.odds[c]; c++; }
    const max = this.maxBlooms(), open = i => this.blooms(s, i) < max;
    let pool = this.flowers.map((f, i) => i).filter(i => this.flowers[i].c === c);
    let f = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    if (!open(f)) { const same = pool.filter(open); const any = this.flowers.map((q, i) => i).filter(open); const p = same.length ? same : any; if (p.length) f = p[Math.floor(rng() * p.length) % p.length]; }
    return f;
  },
  plantWhy(s, i, si, lv) {
    if (i < 0 || i >= this.beds(lv)) return 'This bed opens at Lv. ' + (this.BED_LV[i] || '?') + '.';
    if (this.bed(s, i)) return 'This bed is already growing.';
    const sd = this.seeds[si]; if (!sd) return 'Unknown seed.';
    if (this.have(s, sd.id) < 1) return 'No ' + sd.name + ' in the bag. Moonlit Grove gives seeds every day.';
    return '';
  },
  plant(s, i, si, now = Date.now(), lv = this.heroLv(s), rng = this.rng) {
    if (this.plantWhy(s, i, si, lv)) return false;
    const v = this.state(s); this.take(s, this.seeds[si].id, 1); v.b[i] = { s: si, f: this.pick(s, si, rng), at: now, d: 0 }; return true;
  },
  // fill every empty open bed, the most plentiful (shortest) seeds first
  plantAll(s, now = Date.now(), lv = this.heroLv(s), rng = this.rng, order = [0, 1, 2, 3]) {
    let n = 0; for (let i = 0; i < this.beds(lv); i++) { if (this.bed(s, i)) continue; const si = order.find(k => this.have(s, this.seeds[k].id) > 0); if (si === undefined) break; if (this.plant(s, i, si, now, lv, rng)) n++; }
    return n;
  },
  dewWhy(s, i, now = Date.now()) { const b = this.bed(s, i); if (!b) return 'Nothing grows in this bed.'; if (this.left(b, now) <= 0) return 'Already ripe: tap to harvest.'; if (this.have(s, 'mbDew') < 1) return 'No Moon Dew. Moonlit Grove gives it.'; return ''; },
  dew(s, i, n = 1, now = Date.now()) {
    let k = 0; while (k < n && !this.dewWhy(s, i, now)) { const b = this.state(s).b[i], l = this.left(b, now); b.d = (b.d || 0) + Math.min(l, Math.max(this.DEW_MIN, l * this.DEW_CUT)); this.take(s, 'mbDew', 1); k++; }
    return k;
  },
  // dews a growing bed needs to be ripe now
  dewToRipe(bed, now = Date.now()) { let l = this.left(bed, now), k = 0; while (l > 0 && k < 999) { l -= Math.min(l, Math.max(this.DEW_MIN, l * this.DEW_CUT)); k++; } return k; },
  harvest(s, i, now = Date.now(), rng = this.rng) {
    const v = this.state(s), b = v.b[i]; if (!b || this.left(b, now) > 0) return null;
    const max = this.maxBlooms(); let f = b.f;
    if (this.blooms(s, f) >= max) { const same = this.flowers.map((q, j) => j).filter(j => this.flowers[j].c === this.flowers[f].c && this.blooms(s, j) < max), any = this.flowers.map((q, j) => j).filter(j => this.blooms(s, j) < max), p = same.length ? same : any; if (p.length) f = p[0]; }
    const twin = rng() < this.seeds[b.s].twin, n = twin ? 2 : 1, id = this.flowers[f].id, had = v.v[id] || 0, got = Math.min(n, max - had), spare = n - got;
    if (got) v.v[id] = had + got; if (spare) this.add(s, 'mbDew', spare * this.SPARE_DEW);
    v.b[i] = null; v.n = (v.n || 0) + 1;
    return { bed: i, f, n, twin, isNew: !had && got > 0, s0: this.starsOf(had), s1: this.starsOf(had + got), dew: spare * this.SPARE_DEW, seed: b.s };
  },
  harvestAll(s, now = Date.now(), rng = this.rng) { const out = []; for (let i = 0; i < 6; i++) { const r = this.harvest(s, i, now, rng); if (r) out.push(r); } return out; },
  due(s, now = Date.now(), lv = this.heroLv(s)) {
    if (!s?.moonbloom && !this.seeds.some(x => this.have(s, x.id) > 0)) return false;
    if (this.ripe(s, now)) return true;
    for (let i = 0; i < this.beds(lv); i++) if (!this.bed(s, i) && this.seeds.some(x => this.have(s, x.id) > 0)) return true;
    return false;
  },
  // next ripening of a growing bed (ms) or 0
  nextIn(s, now = Date.now()) { const l = (this.data(s).b || []).filter(Boolean).map(b => this.left(b, now)).filter(x => x > 0); return l.length ? Math.min(...l) : 0; },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
      if (n) { this.add(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0, num = n => Number.isFinite(n) && n >= 0 && n < 1e15;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!Array.isArray(v.b) || v.b.length > 6) return false;
    for (const b of v.b) if (b !== null && !(b && typeof b === 'object' && int(b.s) && b.s < this.seeds.length && int(b.f) && b.f < this.flowers.length && num(b.at) && num(b.d || 0))) return false;
    const max = this.maxBlooms();
    if (!v.v || typeof v.v !== 'object' || Array.isArray(v.v) || !Object.entries(v.v).every(([k, n]) => this.flowers.some(f => f.id === k) && int(n) && n <= max)) return false;
    if (!int(v.n)) return false;
    return Object.keys(v).every(k => ['b', 'v', 'n'].includes(k));
  }
};
if (typeof module !== 'undefined') module.exports = Moonbloom;
if (typeof window !== 'undefined') window.Moonbloom = Moonbloom;
// bag items, the Material Dungeon and the Celestial Bloom rare prize (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const [id, it] of Object.entries(Moonbloom.items)) if (!WonderGear.bagItemById[id]) { const x = { id, ...it, mat: true, art: true, moonb: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'moonbloom')) MatDun.list.push({ id: 'moonbloom', mat: 'mbSilver', name: 'Moonlit Grove', short: 'Moonlit Grove', what: 'Moonbloom', open: [545, 585, 640, 705], mats: [1, 1, 1, 1], art: 'moonbloom-grove', btn: ['Moonbloom', "moonbloomOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Moonbloom.dungeonPay(s, diff, mul, rng), hall: () => Moonbloom.hall });
if (typeof Rites !== 'undefined' && Rites.rareBy?.bloom && !Rites.rareBy.bloom.includes('mbPrism')) { Rites.rareBy.bloom.push('mbPrism'); Rites.values.mbPrism = 400; }


// ---------------------------------------------------------------------------------------------------- MOONBLOOM_UI
// Screen `moonRoom` (2027-01-02, kitRoom): the whole terrace as a map, the six beds stand on it. A tap does the thing at once: an empty bed is
// planted with the chosen seed, a ripe one is gathered, a growing one is chosen (Moon Dew). One low frame: what is next, the seeds, one button.
// The Vase: one flower big, its stats now and with the next star, all twelve as squares. Timers are patched every second, no full redraw.
let mbTab = 'terrace', mbFrom = 'home', mbTimer = 0, mbSel = -1, mbSeed = 0, mbFl = -1;
// bed centres on the painting (% of its width / height) and the bed width (% of the painting width)
const MB_BEDS = [[34.2, 48.2, 22], [66.4, 47.9, 22], [21.5, 57.5, 26], [80, 57.5, 26], [30.9, 69, 29], [70.3, 69, 29]];
const MB_HUE = ['#a9b4dc', '#4f9dee', '#eaa53a', '#ee6f9c'];
function moonbloomOpen(from, tab) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'moonRoom') { mbFrom = from || here || 'home'; mbSel = mbFl = -1; } if (tab) mbTab = tab; go('moonRoom'); }
function mbBack() { mbStop(); go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo', 'starRoom'].includes(mbFrom) ? mbFrom : 'home'); }
function mbStop() { clearInterval(mbTimer); mbTimer = 0; }
function mbClock(ms) { const m = Math.ceil(ms / 60e3); if (m >= 60) { const h = Math.floor(m / 60); return h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; } if (ms >= 60e3) return m + 'm'; return Math.max(1, Math.ceil(ms / 1e3)) + 's'; }
function mbFlowerPic(i, cls = '') { return gmlCell('moonbloom-flowers', 4, 3, i, cls); }
function mbStagePic(c, st) { return gmlCell('moonbloom-stages', 4, 2, c + (st === 'bud' ? 4 : 0)); }
function mbHeroLv() { return typeof level === 'function' ? level() : Moonbloom.heroLv(S); }
// the seed a tap on an empty bed plants: the chosen one, else the first she has (-1 = none)
function mbSeedNow() { const has = k => Moonbloom.have(S, Moonbloom.seeds[k].id) > 0; return has(mbSeed) ? mbSeed : Moonbloom.seeds.findIndex((x, k) => has(k)); }
function mbGrows(i, now) { const b = Moonbloom.bed(S, i); return b && Moonbloom.left(b, now) > 0 ? b : null; }
function mbBedHtml(i, lv, now, sel) {
  const [x, y, w] = MB_BEDS[i], open = i < Moonbloom.beds(lv), b = Moonbloom.bed(S, i), st = Moonbloom.stage(b, now), c = b ? Moonbloom.flower(b.f).c : 0;
  const tag = !open ? wico('lock') + Moonbloom.BED_LV[i] : !b ? 'Plant' : st === 'ripe' ? 'Ripe' : mbClock(Moonbloom.left(b, now));
  return `<button class="mbm-b${open ? '' : ' shut'}${st === 'ripe' ? ' ripe' : ''}${i === sel ? ' on' : ''}" style="left:${x}%;top:${y}%;width:${w}%" onclick="mbBedTap(${i})" aria-label="Bed ${i + 1}">${denPlain}<span>${!b ? '' : st === 'ripe' ? mbFlowerPic(b.f) : mbStagePic(c, st)}</span><b${b && st !== 'ripe' ? ` data-mbt="${i}"` : ''}>${tag}</b></button>`;
}
function showMoonRoom() {
  const M = Moonbloom; M.state(S); const o = mbTab === 'vase' ? mbVaseO() : mbTerraceO();
  kitRoom({ id: 'moon', title: 'Moonbloom Terrace', bg: 'moonbloom-bg', back: 'mbBack()', ...o,
    bar: [[gmlImg('forge-mbSilver'), 'Terrace', "mbTab='terrace';showMoonRoom()", 0, mbTab !== 'vase'], [mbFlowerPic(9), 'Vase', "mbTab='vase';showMoonRoom()", 0, mbTab === 'vase'], kitDun('moonbloom', 'Grove')],
    steps: [[gmlImg('forge-mbSilver'), 'Plant seeds', 'They grow on the real clock.'], [mbFlowerPic(6), 'Gather blooms', 'Every flower stands in the Vase for good.'], [mbFlowerPic(0), 'Raise the stars', 'The same flower again makes it stronger.']],
    foot: `All ${M.flowers.length} flowers: ${kitFx(M.ALL_SET)}.` });
  mbTick();
}
function mbTerraceO() {
  const M = Moonbloom, now = Date.now(), lv = mbHeroLv(), n = M.beds(lv), ripe = M.ripe(S, now), k = mbSeedNow(), grow = [...Array(n).keys()].filter(i => mbGrows(i, now)), empty = [...Array(n).keys()].some(i => !M.bed(S, i));
  if (!mbGrows(mbSel, now)) mbSel = -1;
  const sel = mbSel >= 0 ? mbSel : !ripe && !empty ? grow.sort((a, b) => M.left(M.bed(S, a), now) - M.left(M.bed(S, b), now))[0] ?? -1 : -1;
  let head, go;
  if (sel >= 0) {
    const b = M.bed(S, sel), f = M.flower(b.f), need = M.dewToRipe(b, now), have = M.have(S, 'mbDew');
    head = kitHead(M.colours[f.c].name + ' bloom', `<u data-mbt="${sel}">${mbClock(M.left(b, now))}</u>`);
    go = kitPay('mbDew', 1, 'Pour dew', `mbDew(${sel},1)`, have > 1 && need > 1 ? gmlSide(bagIcon('mbDew'), need <= have ? 'Ripe ×' + need : 'All ×' + have, `mbDew(${sel},${Math.min(need, have)})`) : '');
  } else if (ripe) {
    head = kitHead(ripe === 1 ? 'A bloom is ripe' : ripe + ' blooms are ripe');
    go = `<div class="gml-go"><i></i><button class="gml-play" data-mk="1" onclick="mbHarvestAll()">${denPlain}<b>Gather</b></button><i></i></div>`;
  } else {
    head = k < 0 ? kitHead('No Star Seeds') : kitHead(M.seeds[k].name, M.seeds[k].h + 'h');
    go = `<div class="gml-go"><i></i><button class="gml-play" ${k < 0 ? '' : 'data-mk="1"'} onclick="${k < 0 ? "bagOpen('i:mbSilver')" : 'mbPlantAll()'}">${denPlain}<b>${k < 0 ? 'Get more' : 'Plant all'}</b></button><i></i></div>`;
  }
  const seeds = `<div class="spr-3">${M.seeds.map((x, j) => { const c = M.have(S, x.id); return `<button class="twg-t kit-sq gly-q${j === k && sel < 0 && !ripe ? ' on' : ''}${c ? '' : ' shut'}" style="--rarity:${bagHue(x.rarity)}" aria-label="${x.name}" onclick="mbSeedPick(${j})">${denPlain}${bagIcon(x.id)}<b>${fmt(c)}</b></button>`; }).join('')}</div>`;
  return { mats: ['mbDew'], wide: kitMap('moonbloom-bg', MB_BEDS.map((q, i) => mbBedHtml(i, lv, now, sel)).join(''), .56), frame: [head, seeds, go] };
}
// every second: patch the clocks; redraw only when a bed turns ripe
function mbTick() {
  mbStop();
  mbTimer = setInterval(() => {
    if (typeof screen !== 'undefined' && screen !== 'moonRoom') return mbStop();
    if (typeof document === 'undefined' || document.hidden) return;
    const now = Date.now();
    for (const el of document.querySelectorAll('[data-mbt]')) {
      const b = Moonbloom.bed(S, +el.dataset.mbt), l = b ? Moonbloom.left(b, now) : 0;
      if (l <= 0) { if (!document.querySelector('#modal')?.open) showMoonRoom(); return; }
      const t = mbClock(l); if (el.textContent !== t) el.textContent = t;
    }
  }, 1000);
}
function mbSeedPick(k) { if (!Moonbloom.have(S, Moonbloom.seeds[k].id)) return bagOpen('i:' + Moonbloom.seeds[k].id); mbSeed = k; mbSel = -1; showMoonRoom(); }
function mbBedTap(i) {
  const lv = mbHeroLv(), now = Date.now(), b = Moonbloom.bed(S, i);
  if (i >= Moonbloom.beds(lv)) return toast('This bed opens at Lv. ' + Moonbloom.BED_LV[i] + '.');
  if (b && Moonbloom.left(b, now) <= 0) return mbTake(() => [Moonbloom.harvest(S, i, now)]);
  if (b) { mbSel = i; return showMoonRoom(); }
  const k = mbSeedNow(); if (k < 0) return bagOpen('i:mbSilver');
  if (Moonbloom.plant(S, i, k, now, lv)) { mbSel = -1; save(); showMoonRoom(); }
}
function mbPlantAll() { const k = mbSeedNow(); if (k < 0 || !Moonbloom.plantAll(S, Date.now(), mbHeroLv(), Moonbloom.rng, [k, 0, 1, 2, 3])) return; mbSel = -1; save(); showMoonRoom(); }
function mbDew(i, n) { if (!Moonbloom.dew(S, i, n, Date.now())) return toast(Moonbloom.dewWhy(S, i)); save(); if (typeof WowAudio !== 'undefined') WowAudio.sfx('tap'); showMoonRoom(); }
function mbHarvestAll() { mbTake(() => Moonbloom.harvestAll(S, Date.now())); }
// what was gathered rises over the terrace: the flower, its new star, the power
function mbTake(act) {
  const p = stats().power, rs = act().filter(Boolean); if (!rs.length) return;
  if (typeof trailTick === 'function') trailTick('moonbloom', rs.length);
  save(); const up = Math.round(stats().power - p), seen = {};
  for (const r of rs) seen[r.f] = { n: (seen[r.f]?.n || 0) + (r.twin ? 2 : 1), isNew: seen[r.f]?.isNew || r.isNew, star: seen[r.f]?.star || r.s1 > r.s0, s: r.s1, dew: (seen[r.f]?.dew || 0) + (r.dew || 0) };
  kitUps = [...Object.entries(seen).map(([f, r]) => `${mbFlowerPic(+f)}${Moonbloom.flower(+f).name}${r.n > 1 ? ' ×' + r.n : ''}${r.isNew ? ', new' : r.star ? ' ★' + r.s : r.dew ? ', Moon Dew +' + r.dew : ''}`), up > 0 ? 'Power +' + fgShort(up) : ''].filter(Boolean);
  mbFl = rs[0].f; mbSel = -1; if (typeof WowAudio !== 'undefined') WowAudio.sfx('prism'); showMoonRoom();
}
function mbVaseO() {
  const M = Moonbloom; if (mbFl < 0) mbFl = Math.max(0, M.flowers.findIndex((f, i) => M.blooms(S, i) > 0));
  const i = mbFl, f = M.flower(i), c = M.colours[f.c], n = M.blooms(S, i), s = M.starsOf(n), nx = M.toNext(n), now = M.flowerStats(S, i), plus = Object.fromEntries(Object.entries(f.give).map(([k, x]) => [k, (now[k] || 0) + x]));
  const zero = Object.fromEntries(Object.keys(f.give).map(k => [k, 0])), mine = M.flowers.filter((q, j) => q.c === f.c && M.blooms(S, j) > 0).length, on = mine === 3, own = M.owned(S), set = on ? M.setStats(S, f.c) : c.set;
  const from = M.seeds.filter(x => x.odds[f.c] >= 20).map(x => x.name.split(' ')[0]).join(', ');
  const tiles = M.flowers.map((q, j) => { const m = M.blooms(S, j), t = M.starsOf(m); return `<button class="twg-t kit-sq gly-q${j === i ? ' on' : ''}${m ? '' : ' shut'}" style="--rarity:${MB_HUE[q.c]}" aria-label="${q.name}" onclick="mbFlowerPick(${j})">${denPlain}${mbFlowerPic(j)}${t ? `<b>${pipBadge(t)}</b>` : ''}</button>`; }).join('');
  return { cls: 'vase', pic: mbFlowerPic(i, 'mbm-big'),
    frame: [kitHead(f.name), s ? pipRow(s) : '', n && !nx ? kitStats(now) : kitStats(n ? now : zero, plus),
      n ? (nx ? kitLine(mbFlowerPic(i), 'Next star', nx[0], nx[1]) : '') : gmlLine(`From ${from} seeds`),
      `<div class="mbm-g">${tiles}</div>`, `<p class="mbm-s"><span class="${on ? 'ok' : ''}">${c.name} ${mine}/3 <b>${kitFx(set)}</b></span><span class="${own === M.flowers.length ? 'ok' : ''}">All ${own}/${M.flowers.length} <b>${kitFx(M.ALL_SET)}</b></span></p>`] };
}
function mbFlowerPick(i) { mbFl = i; showMoonRoom(); }

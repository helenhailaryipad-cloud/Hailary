'use strict';
// Moonbloom Terrace (2026-12-18, our own daily system in the airy Wings style; not the Sky Garden): a moonlit crystal terrace in
// the clouds. Star Seeds (bag items Silver / Azure / Golden / Prism) are planted in beds and grow on the REAL clock in three
// visible stages (sprout, bud, glowing bloom); Moon Dew takes a share of the time left. A ripe bed is tapped to harvest a
// Moonbloom: one of twelve flowers in four colour groups. The first bloom of a kind puts it in the Moon Vase with lasting flat
// stats; further blooms raise its stars (up to 10, each star adds the kind's stats again; later stars need more blooms).
// Owning all three kinds of a colour = a percent set bonus; all twelve = All Stats and the Moon Vase Keeper ribbon.
// Its own Material Dungeon Moonlit Grove (`MatDun.list` id `moonbloom`) pays the seeds and Moon Dew; Prism seeds come only from
// the hard floors and from Star Rites (Celestial Bloom's rare tier). Level road Lv. 550. All numbers are placeholders.
// Optional save `S.moonbloom {b:[bed|null x6], v:{flowerId: blooms}, n}` with bed {s seed 0-3, f flower 0-11, at ms, d ms cut by dew}.
const Moonbloom = {
  OPEN_LV: 550,
  BED_LV: [0, 0, 0, 600, 650, 700],          // hero level that opens each bed (the first three open with the room)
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
    mbGolden: { name: 'Golden Star Seed', kind: 'Moonbloom Seed', rarity: 'o', text: 'Plant it on the Moonbloom Terrace: it blooms in 12 hours, mostly into a gold or rose flower. Often a twin bloom.' },
    mbPrism: { name: 'Prism Star Seed', kind: 'Moonbloom Seed', rarity: 'r', text: 'Plant it on the Moonbloom Terrace: it blooms in 24 hours into a flower of any colour, very often a twin bloom.' },
    mbDew: { name: 'Moon Dew', kind: 'Moonbloom Material', rarity: 'p', text: 'Pour it on a growing bed of the Moonbloom Terrace: the bloom comes 30% of the time left sooner (at least 10 minutes).' }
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
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'moonbloom')) MatDun.list.push({ id: 'moonbloom', mat: 'mbSilver', name: 'Moonlit Grove', short: 'Moonlit Grove', what: 'Moonbloom', open: [550, 600, 650, 700], mats: [1, 1, 1, 1], art: 'moonbloom-grove', btn: ['Moonbloom', "moonbloomOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Moonbloom.dungeonPay(s, diff, mul, rng), hall: () => Moonbloom.hall });
if (typeof Rites !== 'undefined' && Rites.rareBy?.bloom && !Rites.rareBy.bloom.includes('mbPrism')) { Rites.rareBy.bloom.push('mbPrism'); Rites.values.mbPrism = 400; }


// ---------------------------------------------------------------------------------------------------- MOONBLOOM_UI
// Screen `moonRoom`: the terrace painting with six beds (live timers patched every second, no full redraw), a light panel with the
// seeds, Plant all / Harvest all and one clear hint; the Moon Vase tab; the Moonlit Grove button opens the dungeon.
let mbTab = 'terrace', mbFrom = 'home', mbTimer = 0, mbBusy = false;
// bed centres on the painting (% of its width / height) and the bed width (% of the painting width)
const MB_BEDS = [[34.2, 48.2, 22], [66.4, 47.9, 22], [21.5, 57.5, 26], [80, 57.5, 26], [30.9, 69, 29], [70.3, 69, 29]];
const MB_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', penetration: 'ARP', health: 'HP', attack: 'ATK', defense: 'DEF', healthPercent: 'HP Bonus', defensePercent: 'DEF Bonus', attackPercent: 'ATK Bonus', penetrationPercent: 'ARP Bonus', finalPercent: 'All Stats Bonus' };
const MB_PCT = new Set(['healthPercent', 'defensePercent', 'attackPercent', 'penetrationPercent', 'finalPercent']);
function mbStatLine(o) { return Object.entries(o).map(([k, n]) => `${MB_STAT[k] || k} +${MB_PCT.has(k) ? (+n.toFixed(2)) + '%' : fmt(Math.round(n))}`).join(' · '); }
function moonbloomOpen(from, tab) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'moonRoom') mbFrom = from || here || 'home'; if (tab) mbTab = tab; go('moonRoom'); }
function mbBack() { clearInterval(mbTimer); mbTimer = 0; go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo', 'starRoom'].includes(mbFrom) ? mbFrom : 'home'); }
function mbClock(ms) { const m = Math.ceil(ms / 60e3); if (m >= 60) { const h = Math.floor(m / 60); return h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; } if (ms >= 60e3) return m + 'm'; return Math.max(1, Math.ceil(ms / 1e3)) + 's'; }
function mbFlowerPic(i, cls = '') { return `<i class="mbl-fl ${cls}" style="background-image:url('${artPath('moonbloom-flowers')}');background-position:${(i % 4) / 3 * 100}% ${Math.floor(i / 4) / 2 * 100}%"></i>`; }
function mbStagePic(c, st) { return `<i class="mbl-fl mbl-stg" style="background-image:url('${artPath('moonbloom-stages')}');background-position:${c / 3 * 100}% ${st === 'bud' ? 100 : 0}%"></i>`; }
function mbStars(n, len = Moonbloom.STAR_MAX) { let h = ''; for (let k = 0; k < len; k++) h += `<i class="${k < n ? 'on' : ''}">★</i>`; return `<span class="mbl-stars">${h}</span>`; }
function mbHeroLv() { return typeof level === 'function' ? level() : Moonbloom.heroLv(S); }
function mbHint(lv, now) {
  const r = Moonbloom.ripe(S, now), open = Moonbloom.beds(lv), empty = [...Array(open).keys()].filter(i => !Moonbloom.bed(S, i)).length, seeds = Moonbloom.seeds.reduce((a, x) => a + Moonbloom.have(S, x.id), 0);
  if (r) return `${r === 1 ? 'A bloom is' : r + ' blooms are'} ripe: tap ${r === 1 ? 'it' : 'them'} to harvest.`;
  if (empty && seeds) return `Tap an empty bed to plant a Star Seed (${seeds} in the bag).`;
  if (empty) return 'No Star Seeds: Moonlit Grove gives them every day.';
  const nx = Moonbloom.nextIn(S, now); return nx ? `Next bloom in <b data-mbn>${mbClock(nx)}</b>. Moon Dew makes it come sooner.` : '';
}
function mbBedHtml(i, lv, now) {
  const [x, y, w] = MB_BEDS[i], open = i < Moonbloom.beds(lv), b = Moonbloom.bed(S, i), st = Moonbloom.stage(b, now), f = b ? Moonbloom.flower(b.f) : null;
  const pic = !b ? '' : st === 'ripe' ? `<i class="mbl-glow c-${Moonbloom.colours[f.c].id}"></i>${mbFlowerPic(b.f)}` : mbStagePic(f.c, st);
  const tag = !open ? `🔒 Lv. ${Moonbloom.BED_LV[i]}` : !b ? '+ Plant' : st === 'ripe' ? 'Ripe!' : mbClock(Moonbloom.left(b, now));
  return `<button class="mbl-bed ${open ? '' : 'lk'} ${b ? 'g-' + st : 'empty'}" style="left:${x}%;top:${y}%;--w:${w}" onclick="mbBedTap(${i})" aria-label="Bed ${i + 1}">${denPlain}<span class="mbl-plant">${pic}</span><span class="mbl-tag ${st === 'ripe' ? 'ok' : ''}" data-mbt="${i}">${tag}</span></button>`;
}
function showMoonRoom() {
  Moonbloom.state(S);
  const now = Date.now(), lv = mbHeroLv(), all = typeof wgCP === 'function' ? wgCP(Moonbloom.bonus(S)) : 0, own = Moonbloom.owned(S);
  const dew = Moonbloom.have(S, 'mbDew');
  const top = `<div class="mbl-top"><button class="mbl-back" data-back onclick="mbBack()" aria-label="Back">‹</button><b class="mbl-ribbon">Moonbloom Terrace</b><button class="mbl-wal" onclick="bagOpen('i:mbDew')">${denPlain}<img src="${artPath('forge-mbDew')}" alt="">${fmt(dew)}</button><button class="mbl-help" onclick="mbRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const keeper = own === Moonbloom.flowers.length ? '<span class="mbl-keeper">✦ Moon Vase Keeper ✦</span>' : '';
  let body;
  if (mbTab === 'vase') body = mbVaseHtml();
  else {
    const field = `<div class="mbl-stage"><div class="mbl-field" style="background-image:url('${artPath('moonbloom-bg')}')">${MB_BEDS.map((q, i) => mbBedHtml(i, lv, now)).join('')}</div><b class="mbl-cp">⚔ ${fmt(all)}</b><span class="mbl-own">Moon Vase ${own}/${Moonbloom.flowers.length}</span>${keeper}</div>`;
    const seeds = Moonbloom.seeds.map((x, k) => `<button class="mbl-seed r-${x.rarity}" onclick="mbSeedInfo(${k})">${denPlain}<img src="${artPath('forge-' + x.id)}" alt=""><b>${fmt(Moonbloom.have(S, x.id))}</b><small>${x.h}h</small></button>`).join('');
    const canPlant = [...Array(Moonbloom.beds(lv)).keys()].some(i => !Moonbloom.bed(S, i)) && Moonbloom.seeds.some(x => Moonbloom.have(S, x.id) > 0), ripe = Moonbloom.ripe(S, now);
    body = `${field}<div class="mbl-panel"><div class="mbl-seeds">${seeds}<button class="mbl-seed r-p dew" onclick="bagOpen('i:mbDew')">${denPlain}<img src="${artPath('forge-mbDew')}" alt=""><b>${fmt(dew)}</b><small>Dew</small></button></div>
      <div class="mbl-acts"><button class="mbl-gold" ${canPlant ? '' : 'disabled'} onclick="mbPlantAll()">${denPlain}Plant all</button><button class="mbl-gold" ${ripe ? '' : 'disabled'} onclick="mbHarvestAll()">${denPlain}Harvest all${ripe ? ' · ' + ripe : ''}</button></div>
      <p class="mbl-hint" data-mbh>${mbHint(lv, now)}</p></div>`;
  }
  const bar = `<div class="mbl-bar"><button class="${mbTab === 'terrace' ? 'on' : ''}" onclick="mbTab='terrace';showMoonRoom()">${denPlain}<img src="${artPath('forge-mbSilver')}" alt=""><span>Terrace</span></button><button class="${mbTab === 'vase' ? 'on' : ''}" onclick="mbTab='vase';showMoonRoom()">${denPlain}${mbFlowerPic(9, 'mini')}<span>Moon Vase</span></button><button onclick="mbGrove()">${denPlain}<img src="${artPath('forge-mbDew')}" alt=""><span>Moonlit Grove</span>${typeof MatDun !== 'undefined' && lv >= MatDun.get('moonbloom').open[0] && MatDun.left(S, 'moonbloom') > 0 ? '<em></em>' : ''}</button></div>`;
  $('#main').innerHTML = `<section class="mbl-room ${mbTab === 'vase' ? 'mbl-v' : ''}" style="--mbl-bg:url('${artPath('moonbloom-bg')}')">${top}${body}${bar}</section>`;
  mbTick();
}
// every second: patch the bed timers and the hint; redraw only when a bed turns ripe
function mbTick() {
  clearInterval(mbTimer);
  mbTimer = setInterval(() => {
    if (typeof screen !== 'undefined' && screen !== 'moonRoom') { clearInterval(mbTimer); mbTimer = 0; return; }
    if (typeof document === 'undefined' || document.hidden || mbBusy) return;
    const now = Date.now();
    for (const el of document.querySelectorAll('[data-mbt]')) {
      const b = Moonbloom.bed(S, +el.dataset.mbt); if (!b) continue; const l = Moonbloom.left(b, now);
      if (l <= 0 && !el.classList.contains('ok')) { if (!document.querySelector('#modal')?.open && !document.getElementById('resultCard')) showMoonRoom(); return; }
      if (l > 0) el.textContent = mbClock(l);
    }
    const n = document.querySelector('[data-mbn]'); if (n) { const x = Moonbloom.nextIn(S, now); if (x) n.textContent = mbClock(x); }
  }, 1000);
}
function mbGrove() { clearInterval(mbTimer); mbTimer = 0; if (typeof skinDunGo === 'function') skinDunGo('moonbloom'); else go('cityGameplay'); }
function mbBedTap(i) {
  const lv = mbHeroLv(), now = Date.now(), b = Moonbloom.bed(S, i);
  if (i >= Moonbloom.beds(lv)) return toast('This bed opens at Lv. ' + Moonbloom.BED_LV[i] + '.');
  if (!b) return mbSeedPick(i);
  if (Moonbloom.left(b, now) <= 0) return mbHarvest(i);
  mbDewPop(i);
}
function mbSeedPick(i) {
  const rows = Moonbloom.seeds.map((x, k) => { const n = Moonbloom.have(S, x.id); return `<li class="r-${x.rarity}"><img src="${artPath('forge-' + x.id)}" alt=""><span><b>${x.name}</b><small>Blooms in ${x.h}h · ${x.what}</small></span><em>×${fmt(n)}</em><button class="mbl-gold" ${n ? '' : 'disabled'} onclick="mbPlant(${i},${k})">${denPlain}Plant</button></li>`; }).join('');
  popup(`<div class="mbl-pop"><h3>Plant a Star Seed</h3><p class="mbl-small">Bed ${i + 1} · the seed grows on the real clock, even while you are away.</p><ul class="mbl-list">${rows}</ul><p class="mbl-small">Moonlit Grove (Gameplay → Material) gives Silver and Azure seeds every day.</p><div class="mbl-pb"><button class="mbl-soft" onclick="$('#modal').close();mbGrove()">${denPlain}Moonlit Grove</button></div></div>`);
}
function mbPlant(i, k) { if (!Moonbloom.plant(S, i, k, Date.now(), mbHeroLv())) return toast(Moonbloom.plantWhy(S, i, k, mbHeroLv())); save(); $('#modal').close(); showMoonRoom(); }
function mbPlantAll() { const n = Moonbloom.plantAll(S, Date.now(), mbHeroLv()); if (!n) return toast('No empty bed or no seeds.'); save(); showMoonRoom(); }
function mbDewPop(i) {
  const now = Date.now(), b = Moonbloom.bed(S, i), f = Moonbloom.flower(b.f), c = Moonbloom.colours[f.c], st = Moonbloom.stage(b, now), have = Moonbloom.have(S, 'mbDew'), need = Moonbloom.dewToRipe(b, now), why = Moonbloom.dewWhy(S, i, now);
  popup(`<div class="mbl-pop"><div class="mbl-ph">${mbStagePic(f.c, st)}<div><b>A ${c.name.toLowerCase()} bloom is growing</b><small>${Moonbloom.seed(b.s).name} · ${st === 'bud' ? 'bud' : 'sprout'}</small></div></div>
   <p>Ripe in <b>${mbClock(Moonbloom.left(b, now))}</b>.</p><p class="mbl-small">Each Moon Dew takes 30% of the time left (at least 10 minutes). You have ${fmt(have)} · ${need} make it ripe now.</p>
   <div class="mbl-pb"><button class="mbl-gold" ${why ? 'disabled' : ''} onclick="mbDew(${i},1)">${denPlain}Use 1 Moon Dew</button><button class="mbl-gold" ${why || have < 1 ? 'disabled' : ''} onclick="mbDew(${i},${need})">${denPlain}Until ripe · ${Math.min(need, have)}</button></div>${why ? `<p class="mbl-why">${why}</p>` : ''}</div>`);
}
function mbDew(i, n) { const k = Moonbloom.dew(S, i, n, Date.now()); if (!k) return toast(Moonbloom.dewWhy(S, i)); save(); $('#modal').close(); showMoonRoom(); }
function mbGainHtml(r) {
  const f = Moonbloom.flower(r.f), c = Moonbloom.colours[f.c];
  return `<div class="mbl-win c-${c.id}">${mbFlowerPic(r.f)}<b>${f.name}${r.twin ? ' ×2' : ''}</b><small>${r.isNew ? 'New in the Moon Vase!' : r.s1 > r.s0 ? '★' + r.s1 + ' reached!' : r.dew ? '+' + r.dew + ' Moon Dew (already 10★)' : 'Toward ★' + (r.s1 + 1)}</small>${mbStars(r.s1)}</div>`;
}
function mbBloomMoment(rs, then) {
  const st = document.querySelector('.mbl-room'); if (!st || typeof st.appendChild !== 'function' || typeof document.createElement !== 'function') return then();
  const el = document.createElement('div'); el.className = 'mbl-bloom'; el.innerHTML = `<i class="mbl-rays"></i>${rs.slice(0, 3).map(r => mbFlowerPic(r.f)).join('')}`;
  st.appendChild(el); mbBusy = true; setTimeout(() => { el.remove(); mbBusy = false; then(); }, 1100);
}
function mbHarvest(i) {
  const r = Moonbloom.harvest(S, i, Date.now()); if (!r) return; save();
  if (typeof trailTick === 'function') trailTick('moonbloom');
  showMoonRoom();
  const f = Moonbloom.flower(r.f);
  mbBloomMoment([r], () => resultShow({ title: 'Moonbloom!', kicker: f.name, win: r.isNew || r.s1 > r.s0, body: `<div class="mbl-wins">${mbGainHtml(r)}</div><p class="wr-note">${mbStatLine(Moonbloom.flowerStats(S, r.f))}</p>`, buttons: [['Moon Vase', 'violet', "mbTab='vase';showMoonRoom()"], ['Collect', 'gold', '']] }));
}
function mbHarvestAll() {
  const rs = Moonbloom.harvestAll(S, Date.now()); if (!rs.length) return; save();
  if (typeof trailTick === 'function') trailTick('moonbloom', rs.length);
  showMoonRoom();
  mbBloomMoment(rs, () => resultShow({ title: 'Moonblooms!', kicker: rs.length + ' harvested', win: rs.some(r => r.isNew || r.s1 > r.s0), body: `<div class="mbl-wins">${rs.map(mbGainHtml).join('')}</div>`, buttons: [['Moon Vase', 'violet', "mbTab='vase';showMoonRoom()"], ['Collect', 'gold', '']] }));
}
function mbSeedInfo(k) { bagOpen('i:' + Moonbloom.seeds[k].id); }
function mbVaseHtml() {
  const all = typeof wgCP === 'function' ? wgCP(Moonbloom.bonus(S)) : 0, own = Moonbloom.owned(S), full = own === Moonbloom.flowers.length;
  const rows = Moonbloom.colours.map((c, ci) => {
    const on = Moonbloom.setOn(S, ci), set = on ? Moonbloom.setStats(S, ci) : c.set;
    const cards = Moonbloom.flowers.map((f, i) => ({ f, i })).filter(x => x.f.c === ci).map(({ f, i }) => {
      const n = Moonbloom.blooms(S, i), s = Moonbloom.starsOf(n), nx = Moonbloom.toNext(n);
      return `<button class="mbl-card ${n ? '' : 'no'}" onclick="mbFlowerPop(${i})">${denPlain}${mbFlowerPic(i)}<b>${f.name}</b>${n ? mbStars(s) : '<small>Not bloomed yet</small>'}<small>${n ? (nx ? 'Next ★ ' + nx[0] + '/' + nx[1] : 'Full bloom') : 'Plant ' + c.name.toLowerCase() + ' seeds'}</small></button>`;
    }).join('');
    return `<div class="mbl-row c-${c.id}"><p class="mbl-rh"><b>${c.name}</b><span class="${on ? 'on' : ''}">${on ? '✓ ' : ''}Set: ${mbStatLine(set)}${on ? '' : ' (all 3 kinds)'}</span></p><div class="mbl-cards">${cards}</div></div>`;
  }).join('');
  return `<div class="mbl-vase"><div class="mbl-vh"><b>Moon Vase</b><span>${own}/${Moonbloom.flowers.length} flowers · ⚔ ${fmt(all)}</span></div>
    <p class="mbl-small">Every flower adds its stats for good; every star adds them again. A colour set lights up when all three of its kinds have bloomed and grows +${Moonbloom.SET_STEP}% for each star of its lowest kind.</p>
    ${rows}<p class="mbl-all ${full ? 'on' : ''}">${full ? '✦ Moon Vase Keeper: ' : 'All 12 flowers: '}${mbStatLine(Moonbloom.ALL_SET)}</p></div>`;
}
function mbFlowerPop(i) {
  const f = Moonbloom.flower(i), c = Moonbloom.colours[f.c], n = Moonbloom.blooms(S, i), s = Moonbloom.starsOf(n), nx = Moonbloom.toNext(n);
  const now = Moonbloom.flowerStats(S, i), per = mbStatLine(f.give);
  popup(`<div class="mbl-pop"><div class="mbl-ph big c-${c.id}">${mbFlowerPic(i)}<div><b>${f.name}</b><small>${c.name} flower · ${n ? s + '★ · ' + n + ' bloom' + (n > 1 ? 's' : '') : 'not bloomed yet'}</small>${mbStars(s)}</div></div>
   <p>${n ? 'Now, for good: <b>' + mbStatLine(now) + '</b>' : 'First bloom gives: <b>' + per + '</b>'}</p>
   <p class="mbl-small">${n ? (nx ? `Next star: ${nx[0]}/${nx[1]} blooms · adds ${per} again.` : 'Full bloom: all ten stars.') : `Comes from ${c.name.toLowerCase()} blooms: ${Moonbloom.seeds.filter(x => x.odds[f.c] >= 20).map(x => x.name).join(', ') || 'Golden and Prism Star Seeds'}.`}</p></div>`);
}
function mbRules() {
  popup(`<div class="mbl-pop"><h3>Moonbloom Terrace</h3><ul class="mbl-rules">
   <li>Plant Star Seeds in the beds. They grow on the real clock: Silver 2h, Azure 6h, Golden 12h, Prism 24h.</li>
   <li>Tap a ripe bed to harvest a Moonbloom. Rarer seeds bring rarer colours and twin blooms.</li>
   <li>The first bloom of a flower adds it to the Moon Vase with lasting stats; more blooms raise its stars (up to 10).</li>
   <li>All three kinds of a colour light a set bonus; all twelve make you a Moon Vase Keeper.</li>
   <li>Moon Dew makes a bed ripe sooner. Moonlit Grove (2 runs a day) gives seeds and dew.</li>
   <li>More beds open at Lv. ${Moonbloom.BED_LV.slice(3).join(' / ')}.</li></ul></div>`);
}

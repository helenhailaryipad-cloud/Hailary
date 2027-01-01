'use strict';
// Celestial Atlas (2026-12-18, our own daily system in the airy Wings style): a painted night-sky dome seen from a little garden
// observatory in the clouds. Six constellations of our own (Dawn Swan, Sky Lantern, Winged Hart, Moon Lily, Sky Harp, Star Fox)
// open at their own hero levels (`lv`). Each is 7-9 stars joined by lines; its first star is free and needs no line,
// every other star can be lit only when a line joins it to a lit star, so the player chooses the route. Lighting costs Starglow
// Dust (bag item `caDust`, Starwatch Observatory), the price rises with every star lit in the whole atlas. A lit star gives the
// constellation's small flat stat (bright stars twice). A whole constellation awakens its spirit (the painted figure fades in over
// the lines) with a percent bonus; all six = All Stats and the Keeper of the Atlas ribbon. An awakened constellation then rises in
// Brightness 1-10 with Starglass Lenses (`caLens`, rarer): it multiplies its star stats and its spirit bonus. Every UTC night one
// unlit star that can be lit (joined to a lit one) is a Comet star: lighting it is free. All numbers are placeholders.
// Optional save `S.atlas {l:[6 bitmasks of lit stars], b:[6 brightness], cm:[utc day, constellation, star]}`.
const Atlas = {
  OPEN_LV: 650,
  DUST_BASE: 20, DUST_STEP: 9,               // Starglow Dust for a star: 20 + 9 x stars already lit in the whole atlas
  BRIGHT_MAX: 10,
  BRIGHT_STEP: .15,                          // brightness b: star stats x (1 + .15 x WonderScale.grow(b)) (x2.6 at 10)
  SPIRIT_GROW: .08,                          // brightness b: spirit bonus x (1 + .08 x b) (x1.8 at 10)
  DAY: 86400e3,
  ALL_SET: { finalPercent: 1.5 },            // all six spirits awake
  // x / y in % of the constellation box (a square over the sky); big = a bright star (twice the stats); links = lines
  cons: [
    { id: 'swan', name: 'Dawn Swan', lv: 665, col: '#ffcfa8', per: { attack: 900 }, spirit: { attackPercent: 1.5 }, theme: 'ATK',
      text: 'A swan of first light that spreads its wings over the garden at dawn.',
      stars: [[55, 56], [61, 40], [74, 29, 1], [30, 36], [14, 12, 1], [82, 44], [94, 22], [20, 82]], links: [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [5, 6], [0, 7]] },
    { id: 'lantern', name: 'Sky Lantern', lv: 710, col: '#ffd98a', per: { health: 14000 }, spirit: { healthPercent: 2 }, theme: 'HP',
      text: 'The lantern that lights the way home for every traveller of the clouds.',
      stars: [[50, 55], [49, 34], [49, 18], [49, 6, 1], [31, 55], [11, 46, 1], [69, 55], [90, 40], [46, 93]], links: [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [0, 6], [6, 7], [0, 8]] },
    { id: 'hart', name: 'Winged Hart', lv: 755, col: '#b8f0d8', per: { penetration: 1100 }, spirit: { penetrationPercent: 2.5 }, theme: 'ARP',
      text: 'A stag with feathered wings that leaps from one star to the next.',
      stars: [[55, 40], [80, 25, 1], [72, 8], [30, 25], [10, 13, 1], [47, 58], [77, 68], [30, 62], [18, 88]], links: [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [5, 6], [5, 7], [7, 8]] },
    { id: 'lily', name: 'Moon Lily', lv: 805, col: '#c8dcff', per: { defense: 1000, elementalDefense: 500 }, spirit: { defensePercent: 2.5 }, theme: 'DEF',
      text: 'A lily that cradles the crescent moon and turns every blow to soft light.',
      stars: [[45, 93], [46, 72], [25, 74], [47, 52], [76, 45, 1], [27, 39], [50, 22, 1], [48, 7], [23, 29]], links: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8]] },
    { id: 'harp', name: 'Sky Harp', lv: 860, col: '#e2c8ff', per: { elementalAttack: 900, attack: 450 }, spirit: { elementalAttackPercent: 4, crit: .8 }, theme: 'ELEM ATK',
      text: 'The harp whose strings are rays of starlight; the wind plays it all night.',
      stars: [[49, 92], [30, 75], [27, 55], [19, 32, 1], [35, 5], [55, 27], [80, 12, 1], [71, 52], [64, 76]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [7, 8], [8, 0]] },
    { id: 'fox', name: 'Star Fox', lv: 915, col: '#ffc8d8', per: { attack: 600, health: 9000 }, spirit: { attackPercent: 1, healthPercent: 1, damageBonus: .8 }, theme: 'ATK + HP',
      text: 'A three-tailed fox who sits at the edge of the sky and counts the stars.',
      stars: [[60, 42], [60, 22], [52, 7, 1], [66, 63], [90, 60, 1], [62, 75], [34, 82], [12, 48], [35, 16]], links: [[0, 1], [1, 2], [0, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 8]] }],
  items: {
    caDust: { name: 'Starglow Dust', kind: 'Celestial Atlas Material', rarity: 'p', text: 'Lights a star of the Celestial Atlas; each star costs a little more. From Starwatch Observatory.' },
    caLens: { name: 'Starglass Lens', kind: 'Celestial Atlas Material', rarity: 'o', text: 'Raises an awakened constellation\'s Brightness (n needs n lenses). Starwatch Observatory, sometimes.' }
  },
  // Starwatch Observatory pays per run and difficulty 0-3 ([[chances]] roll once per sweep multiplier); the dust is MatDun's `mat`
  hall: { caLens: [[.12, .16, .22, .3]] },
  rng: Math.random,
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  add(s, id, n) { if (globalThis.WonderGear?.bagAdd) return globalThis.WonderGear.bagAdd(s, id, n); s.bag = s.bag || {}; s.bag[id] = (s.bag[id] || 0) + n; },
  heroLv(s) { return typeof WonderProgress !== 'undefined' ? WonderProgress.level(s.xp || 0) : 1; },
  data(s) { const v = s?.atlas; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  day(now = Date.now()) { return Math.floor(now / this.DAY); },
  state(s, now = Date.now(), lv = this.heroLv(s)) {
    s.atlas ??= {}; const v = s.atlas;
    if (!Array.isArray(v.l)) v.l = [0, 0, 0, 0, 0, 0]; if (!Array.isArray(v.b)) v.b = [0, 0, 0, 0, 0, 0];
    const d = this.day(now); if (!Array.isArray(v.cm) || v.cm[0] !== d || v.cm[1] < 0) {   // a day without a comet looks again (a first star lit later the same day)
      const c = this.cometPick(s, d, lv); v.cm = [d, c ? c[0] : -1, c ? c[1] : -1]; }
    return v;
  },
  open(c, lv) { return !!this.cons[c] && lv >= this.cons[c].lv; },
  mask(s, c) { const n = this.data(s).l?.[c]; return Number.isInteger(n) ? n : 0; },
  lit(s, c, i) { return !!(this.mask(s, c) & (1 << i)); },
  count(s, c) { let m = this.mask(s, c), k = 0; while (m) { k += m & 1; m >>= 1; } return k; },
  total(s) { return this.cons.reduce((a, x, c) => a + this.count(s, c), 0); },
  size(c) { return this.cons[c].stars.length; },
  awake(s, c) { return this.count(s, c) === this.size(c); },
  awakeN(s) { return this.cons.filter((x, c) => this.awake(s, c)).length; },
  bright(s, c) { const n = this.data(s).b?.[c]; return Number.isInteger(n) ? n : 0; },
  // the stars joined by a line to star i
  near(c, i) { return this.cons[c].links.filter(l => l[0] === i || l[1] === i).map(l => l[0] === i ? l[1] : l[0]); },
  // can be lit now by the route rule: the first star (index 0) always, any other only next to a lit star
  reach(s, c, i) { return !this.lit(s, c, i) && (i === 0 || this.near(c, i).some(j => this.lit(s, c, j))); },
  reachable(s, c) { return this.cons[c].stars.map((x, i) => i).filter(i => this.reach(s, c, i)); },
  // the comet of a UTC day: one unlit star that can be lit (not a first star), in an open constellation, seeded by the day
  cometPick(s, d, lv) {
    const cand = []; this.cons.forEach((x, c) => { if (this.open(c, lv) && this.lit(s, c, 0)) for (const i of this.reachable(s, c)) cand.push([c, i]); });
    if (!cand.length) return null; let h = (d * 2654435761) >>> 0; h ^= h >>> 15; return cand[h % cand.length];
  },
  comet(s, now = Date.now()) { const cm = this.data(s).cm; return Array.isArray(cm) && cm[0] === this.day(now) && cm[1] >= 0 && !this.lit(s, cm[1], cm[2]) ? [cm[1], cm[2]] : null; },
  isComet(s, c, i, now = Date.now()) { const k = this.comet(s, now); return !!k && k[0] === c && k[1] === i; },
  price(s) { return this.DUST_BASE + this.DUST_STEP * this.total(s); },
  cost(s, c, i, now = Date.now()) { return i === 0 || this.isComet(s, c, i, now) ? 0 : this.price(s); },
  lightWhy(s, c, i, now = Date.now(), lv = this.heroLv(s)) {
    const x = this.cons[c]; if (!x || !x.stars[i]) return 'Unknown star.';
    if (!this.open(c, lv)) return x.name + ' opens at Lv. ' + x.lv + '.';
    if (this.lit(s, c, i)) return 'This star is already lit.';
    if (!this.reach(s, c, i)) return 'Light a star joined to it by a line first.';
    const k = this.cost(s, c, i, now); if (this.have(s, 'caDust') < k) return 'Needs ' + k + ' Starglow Dust. Starwatch Observatory gives it every day.';
    return '';
  },
  light(s, c, i, now = Date.now(), lv = this.heroLv(s)) {
    if (this.lightWhy(s, c, i, now, lv)) return null;
    const v = this.state(s, now, lv), k = this.cost(s, c, i, now), comet = this.isComet(s, c, i, now);
    if (k) this.take(s, 'caDust', k); v.l[c] = this.mask(s, c) | (1 << i);
    this.state(s, now, lv);
    return { c, i, cost: k, comet, awake: this.awake(s, c), all: this.awakeN(s) === this.cons.length };
  },
  lensNeed(b) { return b + 1; },
  brightWhy(s, c, lv = this.heroLv(s)) {
    if (!this.open(c, lv)) return 'Opens at Lv. ' + this.cons[c].lv + '.';
    if (!this.awake(s, c)) return 'Light every star to awaken the spirit first.';
    const b = this.bright(s, c); if (b >= this.BRIGHT_MAX) return 'Brightest it can shine.';
    if (this.have(s, 'caLens') < this.lensNeed(b)) return 'Needs ' + this.lensNeed(b) + ' Starglass Lens' + (this.lensNeed(b) > 1 ? 'es' : '') + '. Starwatch Observatory sometimes gives one.';
    return '';
  },
  brighten(s, c, now = Date.now(), lv = this.heroLv(s)) {
    if (this.brightWhy(s, c, lv)) return false;
    const v = this.state(s, now, lv), b = this.bright(s, c); this.take(s, 'caLens', this.lensNeed(b)); v.b[c] = b + 1; return true;
  },
  mul(b) { return 1 + this.BRIGHT_STEP * (typeof WonderScale !== 'undefined' ? WonderScale.grow(b) : b); },
  starStats(c, i, b = 0) { const x = this.cons[c], u = (x.stars[i][2] ? 2 : 1) * this.mul(b), out = {}; for (const [k, n] of Object.entries(x.per)) out[k] = Math.round(n * u); return out; },
  starsStats(s, c, b = this.bright(s, c)) { const out = {}; this.cons[c].stars.forEach((st, i) => { if (this.lit(s, c, i)) for (const [k, n] of Object.entries(this.starStats(c, i, b))) out[k] = (out[k] || 0) + n; }); return out; },
  spiritStats(c, b = 0) { const out = {}; for (const [k, n] of Object.entries(this.cons[c].spirit)) out[k] = Math.round(n * (1 + this.SPIRIT_GROW * b) * 100) / 100; return out; },
  consStats(s, c) { const out = { ...this.starsStats(s, c) }; if (this.awake(s, c)) for (const [k, n] of Object.entries(this.spiritStats(c, this.bright(s, c)))) out[k] = (out[k] || 0) + n; return out; },
  bonus(s) {
    const out = {}; if (!s?.atlas) return out;
    const add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    this.cons.forEach((x, c) => add(this.consStats(s, c)));
    if (this.awakeN(s) === this.cons.length) add(this.ALL_SET);
    return out;
  },
  // something to do now: the comet, a star the dust pays for, or a brightness the lenses pay for
  due(s, now = Date.now(), lv = this.heroLv(s)) {
    if (!s || lv < this.OPEN_LV) return false;
    if (!s.atlas) return true;   // a free first star waits
    if (this.comet(s, now)) return true;
    return this.cons.some((x, c) => this.open(c, lv) && (this.reachable(s, c).some(i => !this.lightWhy(s, c, i, now, lv)) || !this.brightWhy(s, c, lv)));
  },
  // the cheapest useful step for the sim and the hint: the comet first, then a first star, then a big star, else the first lightable
  next(s, now = Date.now(), lv = this.heroLv(s)) {
    const k = this.comet(s, now); if (k && this.open(k[0], lv)) return k;
    for (let c = 0; c < this.cons.length; c++) if (this.open(c, lv) && !this.lit(s, c, 0)) return [c, 0];
    for (let c = 0; c < this.cons.length; c++) { if (!this.open(c, lv)) continue; const r = this.reachable(s, c); if (r.length) return [c, r.find(i => this.cons[c].stars[i][2]) ?? r[0]]; }
    return null;
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) { let n = 0; for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; if (n) { this.add(s, id, n); out[id] = n; } }
    return out;
  },
  // every lit set must hang together from the first star (the route rule); brightness only on an awakened constellation
  connected(c, m) {
    if (!m) return true; if (!(m & 1)) return false;
    const seen = new Set([0]), todo = [0];
    while (todo.length) { const i = todo.pop(); for (const j of this.near(c, i)) if ((m & (1 << j)) && !seen.has(j)) { seen.add(j); todo.push(j); } }
    let k = 0, x = m; while (x) { k += x & 1; x >>= 1; } return seen.size === k;
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!Array.isArray(v.l) || v.l.length !== 6 || !Array.isArray(v.b) || v.b.length !== 6) return false;
    for (let c = 0; c < 6; c++) {
      const m = v.l[c], b = v.b[c], n = this.size(c);
      if (!int(m) || m >= (1 << n) || !this.connected(c, m)) return false;
      if (!int(b) || b > this.BRIGHT_MAX || (b > 0 && m !== (1 << n) - 1)) return false;
    }
    if (v.cm !== undefined && !(Array.isArray(v.cm) && v.cm.length === 3 && int(v.cm[0]) && Number.isInteger(v.cm[1]) && v.cm[1] >= -1 && v.cm[1] < 6 && Number.isInteger(v.cm[2]) && v.cm[2] >= -1 && v.cm[2] < 9)) return false;
    return Object.keys(v).every(k => ['l', 'b', 'cm'].includes(k));
  }
};
if (typeof module !== 'undefined') module.exports = Atlas;
if (typeof window !== 'undefined') window.Atlas = Atlas;
// bag items and the Material Dungeon (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const [id, it] of Object.entries(Atlas.items)) if (!WonderGear.bagItemById[id]) { const x = { id, ...it, mat: true, art: true, catl: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'atlas')) MatDun.list.push({ id: 'atlas', mat: 'caDust', name: 'Starwatch Observatory', short: 'Starwatch', what: 'Celestial Atlas', open: [665, 705, 760, 825], mats: [6, 10, 16, 24], art: 'atlas-observatory', btn: ['Celestial Atlas', "atlasOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Atlas.dungeonPay(s, diff, mul, rng), hall: () => Atlas.hall,
  show: diff => { const p = Math.round(Atlas.hall.caLens[0][diff] * 100); return typeof bagIcon === 'function' ? `<span class="md-loot" title="Starglass Lens: ${p}% a run">${bagIcon('caLens')}<b>${p}%</b></span>` : ''; } });
if (typeof SKIN_DUN !== 'undefined') SKIN_DUN.atlas = 'atlas';


// ---------------------------------------------------------------------------------------------------- ATLAS_UI
// Screen `atlasRoom` (2027-01-01, kitRoom), two pages. Stars: the chosen constellation stands big in the painted sky, one star is always chosen
// (the comet's or the next one), below it what it gives and one button. Spirits: six rows.
let catTab = 'sky', catSel = 0, catStar = -1, catFrom = 'home', catFade = -1;
function catLv() { return typeof level === 'function' ? level() : Atlas.heroLv(S); }
function atlasOpen(from, c) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'atlasRoom') catFrom = from || here || 'home'; if (Number.isInteger(c)) catSel = c; catTab = 'sky'; catStar = -1; go('atlasRoom'); }
function catBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(catFrom) ? catFrom : 'home'); }
function catFig(c, cls = '') { return `<img class="cat-fig ${cls}" src="${artPath('atlas-' + Atlas.cons[c].id)}" alt="">`; }
function catStarDue(c, lv, now) { return Atlas.open(c, lv) && (Atlas.reachable(S, c).some(i => !Atlas.lightWhy(S, c, i, now, lv)) || !Atlas.brightWhy(S, c, lv)); }
function catSky(c, lv, now) {
  const A = Atlas, x = A.cons[c], open = A.open(c, lv), awake = A.awake(S, c);
  const lines = x.links.map(([a, b]) => { const la = A.lit(S, c, a), lb = A.lit(S, c, b), p = x.stars[a], q = x.stars[b]; return `<line class="${la && lb ? 'on' : la || lb ? 'near' : ''}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join('');
  const stars = x.stars.map((st, i) => { const lit = A.lit(S, c, i), can = open && A.reach(S, c, i);
    return `<button class="cat-star ${lit ? 'lit' : can ? 'can' : 'dim'}${st[2] ? ' big' : ''}${A.isComet(S, c, i, now) ? ' comet' : ''}${i === catStar ? ' on' : ''}" style="left:${st[0]}%;top:${st[1]}%" onclick="catStarTap(${c},${i})" aria-label="Star ${i + 1}">${denPlain}<i></i></button>`; }).join('');
  return `<div class="cat-box${awake ? ' awake' : ''}${open ? '' : ' locked'}" style="--cc:${x.col}">${catFig(c, awake ? (catFade === c ? 'fade' : 'on') : '')}<svg class="cat-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${stars}</div>`;
}
function showAtlasRoom() {
  const A = Atlas, now = Date.now(), lv = catLv(); A.state(S, now, lv); if (!A.cons[catSel]) catSel = 0;
  const c = catSel, x = A.cons[c], open = A.open(c, lv), aw = A.awake(S, c), n = A.count(S, c), size = A.size(c);
  if (!x.stars[catStar] || A.lit(S, c, catStar)) { const r = A.reachable(S, c), cm = A.comet(S, now); catStar = aw ? -1 : cm && cm[0] === c ? cm[1] : r.find(i => x.stars[i][2]) ?? r[0] ?? 0; }
  let frame, pic = '', cls = '';
  if (catTab === 'spirits') {
    cls = 'gml-long gml-fit';
    frame = [`<p class="gml-line">All six awake: <b>${kitFx(A.ALL_SET)}</b></p>`, `<div class="skp-ls">${A.cons.map((q, j) => { const o = A.open(j, lv), w = A.awake(S, j), b = A.bright(S, j);
      return `<div class="skp-tk${w ? ' ready' : ''}${o ? '' : ' shut'}"><span class="cup-p spr-fig">${gmlImg('atlas-' + q.id)}</span><div><b>${q.name}</b><small>${kitFx(A.spiritStats(j, b))}</small></div><span class="skp-f">${o ? w ? 'Bright ' + b : A.count(S, j) + '/' + A.size(j) : ''}</span><div class="twg-act">${o ? `<button class="twg-b pale" ${catStarDue(j, lv, now) ? 'data-mk="1"' : ''} onclick="catPick(${j})">${denPlain}Go</button>` : `<span class="twg-off">Lv. ${q.lv}</span>`}</div></div>`; }).join('')}</div>`];
  } else {
    pic = catSky(c, lv, now);
    const pick = `<div class="gly-ks">${A.cons.map((q, j) => `<button class="twg-t kit-sq gly-k${j === c ? ' on' : ''}${A.open(j, lv) ? '' : ' shut'}" style="--rarity:${A.awake(S, j) ? '#e0a33a' : '#6a5cc4'}" ${catStarDue(j, lv, now) ? 'data-mk="1"' : ''} aria-label="${q.name}" onclick="catPick(${j})">${denPlain}${gmlImg('atlas-' + q.id)}<b>${A.open(j, lv) ? A.awake(S, j) ? A.bright(S, j) : A.count(S, j) + '/' + A.size(j) : q.lv}</b></button>`).join('')}</div>`;
    const sum = b => { const o = { ...A.starsStats(S, c, b) }; for (const [k, v] of Object.entries(A.spiritStats(c, b))) o[k] = (o[k] || 0) + v; return o; };
    if (!open) frame = [kitHead(x.name), pick, `<div class="svp-r"><p><span>All ${size} stars</span><b>${kitFx(A.spiritStats(c, 0))}</b></p></div>`, `<p class="gml-line">Opens at Lv. ${x.lv}</p>`];
    else if (aw) { const b = A.bright(S, c), max = b >= A.BRIGHT_MAX; frame = [max ? kitHead(x.name, 'brightness ' + b) : kitHead(x.name, 'brightness ' + b, b + 1), pick, kitStats(sum(b), max ? null : sum(b + 1)), max ? '<p class="gml-line">It cannot shine brighter</p>' : kitPay('caLens', A.lensNeed(b), 'Brighten', `catBrighten(${c})`)]; }
    else { const i = catStar, k = A.cost(S, c, i, now), can = A.reach(S, c, i), why = can ? '' : 'Light a star beside it first.';
      frame = [kitHead(x.name, n, n + 1 + ' of ' + size), pick, `<div class="svp-r"><p><span>${x.stars[i][2] ? 'Bright star' : 'This star'}</span><b class="up">${kitFx(A.starStats(c, i, 0))}</b></p><p><span>All ${size} stars</span><b>${kitFx(A.spiritStats(c, 0))}</b></p></div>`, kitPay('caDust', k, k ? 'Light' : 'Light, free', `catLight(${c},${i})`, '', why)]; }
  }
  kitRoom({ id: 'sky', cls, title: 'Celestial Atlas', bg: 'atlas-bg', back: 'catBack()', mats: ['caDust', 'caLens'], pic, frame,
    bar: [['star', 'Stars', "catTab='sky';showAtlasRoom()", 0, catTab === 'sky'], ['orb', 'Spirits', "catTab='spirits';showAtlasRoom()", 0, catTab === 'spirits'], kitDun('atlas', 'Starwatch')],
    steps: [[bagIcon('caDust'), 'Light the stars', 'Always beside a lit one.'], [`<span class="spr-fig">${gmlImg('atlas-swan')}</span>`, 'Wake the spirit', 'When all its stars are lit.'], [wico('star'), 'Comet', 'One star a day is free.']], foot: 'Starglass Lenses make an awake one brighter.' });
  catFade = -1;
}
function catPick(c) { catSel = c; catStar = -1; catTab = 'sky'; showAtlasRoom(); }
function catStarTap(c, i) { if (Atlas.lit(S, c, i)) return; catStar = i; showAtlasRoom(); }
function catLight(c, i) {
  const r = kitUp(() => { const q = Atlas.light(S, c, i, Date.now(), catLv()); if (q?.awake) catFade = c; return q; }, showAtlasRoom); if (!r) return toast(Atlas.lightWhy(S, c, i));
  if (typeof trailTick === 'function') trailTick('atlas');
  const box = document.querySelector('.cat-box'), st = Atlas.cons[c].stars[i];
  if (box && typeof box.appendChild === 'function') { const el = document.createElement('i'); el.className = 'spr-flash'; el.style.left = st[0] + '%'; el.style.top = st[1] + '%'; el.style.backgroundImage = `url('${artPath('forge-strike')}')`; box.appendChild(el); setTimeout(() => el.remove(), 800); }
  if (r.awake) setTimeout(() => resultShow({ title: 'Spirit awake!', kicker: Atlas.cons[c].name, win: true, body: `<div class="spr-won spr-fig">${gmlImg('atlas-' + Atlas.cons[c].id)}</div><p class="wr-note">${kitFx(Atlas.spiritStats(c, 0))}${r.all ? '<br>All six: ' + kitFx(Atlas.ALL_SET) : ''}</p>`, buttons: [['OK', 'gold', '']] }), 1300);
}
function catBrighten(c) { if (!kitUp(() => Atlas.brighten(S, c, Date.now(), catLv()), showAtlasRoom)) toast(Atlas.brightWhy(S, c)); }

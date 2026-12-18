'use strict';
// Rainbow Bridge (2026-12-18, our own daily system in the airy Wings style): a bridge of seven coloured crystal arches spans from
// Reina's flower island up to a far sky castle. The hero stands on the last arch she has lit.
// - Arches light IN ORDER (Ruby, Amber, Sunlit, Verdant, Skyglass, Twilight, Amethyst) by a one-time Light Trial: her power must
//   reach `trialF` of the curve power (WonderScale.power) at the arch's level `trialLv` (Lv. 850 ... 1000).
// - A lit arch levels 0-100 with Rainbow Shards (`rbwShard`, `need(lv)` shards a level); flat stats grow with WonderScale.grow, a
//   few have a small linear percent line, and every `glowStep` 20 levels the arch gains a percent "glow" step.
// - Lv. 50 is a breakthrough: the next level first needs `gateCost` Prism Dew (`rbwDew`, only from Prism Falls).
// - Bloom: each UTC weekday one arch blooms (Monday Ruby ... Sunday Amethyst): its stats count x`bloomMul` and feeding it costs half.
// - Rainbow Walker: all seven arches at Lv. 50 = All Stats +1%; all at Lv. 100 = +1.5% more.
// - Its own Material Dungeon Prism Falls (`MatDun.list` id `rainbow`, Lv. 850 / 900 / 950 / 1000): shards + a Prism Dew chance.
// Optional save `S.rainbow {o arches lit 0-7, lv[7], b[7] 0|1}` (`Rainbow.valid`). UI below RAINBOW_UI. All numbers are placeholders.
const Rainbow = {
  OPEN_LV: 850, maxLv: 100, gate: 50, gateCost: 2, glowStep: 20, needStep: 5, bloomMul: 1.5,
  trialF: .7, trialLv: [850, 875, 900, 925, 950, 975, 1000],
  need(lv) { return 6 + Math.floor(lv / this.needStep); },
  arches: [
    { id: 'red', name: 'Ruby Arch', col: '#e8465f', kind: 'ATK', per: { attack: 280 }, glow: { attackPercent: .5 } },
    { id: 'orange', name: 'Amber Arch', col: '#f0912e', kind: 'Crit', per: { attack: 140, health: 1400 }, lin: { crit: .012 }, glow: { critDamage: 1.5 } },
    { id: 'yellow', name: 'Sunlit Arch', col: '#e2b416', kind: 'HP', per: { health: 2800 }, glow: { healthPercent: .5 } },
    { id: 'green', name: 'Verdant Arch', col: '#3fae5e', kind: 'DEF', per: { defense: 200 }, glow: { defensePercent: .5 } },
    { id: 'blue', name: 'Skyglass Arch', col: '#3c93e6', kind: 'ARP', per: { penetration: 220 }, glow: { penetrationPercent: .5 } },
    { id: 'indigo', name: 'Twilight Arch', col: '#5a5ad6', kind: 'ELEM ATK', per: { elementalAttack: 150 }, glow: { elementalAttackPercent: .8 } },
    { id: 'violet', name: 'Amethyst Arch', col: '#a35ad8', kind: 'ELEM DEF', per: { elementalDefense: 150 }, glow: { elementalDefensePercent: .8 } }],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  walker: [[50, { finalPercent: 1 }], [100, { finalPercent: 1.5 }]],
  // Prism Falls pays per run and difficulty 0-3 ([[chances]] roll once per sweep multiplier); the shards are MatDun's `mat`
  hall: { rbwDew: [[.07, .1, .14, .18]] },
  items: {
    rbwShard: { name: 'Rainbow Shard', kind: 'Rainbow Bridge Material', rarity: 'p', text: 'A shard of solid rainbow. Raises a lit arch of the Rainbow Bridge one level; the arch in bloom takes half. Prism Falls (Gameplay, Material) gives it every day.' },
    rbwDew: { name: 'Prism Dew', kind: 'Rainbow Bridge Material', rarity: 'o', text: 'A drop of light from the Prism Falls. An arch of the Rainbow Bridge needs 2 of them to break through Lv. 50. Prism Falls sometimes gives one.' }
  },
  rng: Math.random,
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  add(s, id, n) { if (globalThis.WonderGear?.bagAdd) return globalThis.WonderGear.bagAdd(s, id, n); s.bag = s.bag || {}; s.bag[id] = (s.bag[id] || 0) + n; },
  data(s) { const v = s?.rainbow; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.rainbow ??= {}; const v = s.rainbow; if (!Array.isArray(v.lv)) v.lv = [0, 0, 0, 0, 0, 0, 0]; if (!Array.isArray(v.b)) v.b = [0, 0, 0, 0, 0, 0, 0]; if (!Number.isInteger(v.o)) v.o = 0; return v; },
  lit(s) { const n = this.data(s).o; return Number.isInteger(n) ? Math.max(0, Math.min(7, n)) : 0; },
  level(s, i) { const n = this.data(s).lv?.[i]; return i < this.lit(s) && Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  broke(s, i) { return this.data(s).b?.[i] === 1; },
  cap(s, i) { return this.broke(s, i) ? this.maxLv : this.gate; },
  // the arch in bloom today (UTC weekday: Monday 0 ... Sunday 6)
  bloomOf(now = Date.now()) { return (new Date(now).getUTCDay() + 6) % 7; },
  blooms(i, now) { return this.bloomOf(now) === i; },
  cost(s, i, now) { const n = this.need(this.level(s, i)); return this.blooms(i, now) ? Math.ceil(n / 2) : n; },
  gateDue(s, i) { return i < this.lit(s) && this.level(s, i) >= this.gate && !this.broke(s, i); },
  stepWhy(s, i, now) {
    if (!this.arches[i]) return 'No such arch.';
    if (i >= this.lit(s)) return 'Light this arch with its Light Trial first.';
    const lv = this.level(s, i);
    if (lv >= this.maxLv) return 'Highest level reached.';
    if (this.gateDue(s, i)) return this.have(s, 'rbwDew') < this.gateCost ? 'Breakthrough needs ' + this.gateCost + ' Prism Dew (Prism Falls).' : '';
    return this.have(s, 'rbwShard') < this.cost(s, i, now) ? 'Not enough Rainbow Shards. Prism Falls (Gameplay, Material) gives them.' : '';
  },
  // one level (or the breakthrough in front of it)
  step(s, i, now = Date.now()) {
    if (this.stepWhy(s, i, now)) return '';
    const v = this.state(s);
    if (this.gateDue(s, i)) { this.take(s, 'rbwDew', this.gateCost); v.b[i] = 1; return 'break'; }
    this.take(s, 'rbwShard', this.cost(s, i, now)); v.lv[i] = this.level(s, i) + 1; return 'level';
  },
  // as many levels as the bag allows (a breakthrough included when the dew is there)
  feedMax(s, i, now = Date.now()) { let n = 0, br = 0; for (let k = 0; k < 200; k++) { const r = this.step(s, i, now); if (r === 'level') n++; else if (r === 'break') br++; else break; } return { n, br }; },
  trialPower(k) { return Math.round(this.trialF * (typeof WonderScale !== 'undefined' ? WonderScale.power(this.trialLv[k]) : 1e9)); },
  trialWhy(s, k, power) {
    if (k >= 7) return 'Every arch is lit.';
    if (k !== this.lit(s)) return k < this.lit(s) ? 'Already lit.' : 'Light the arches in order: ' + this.arches[this.lit(s)].name + ' first.';
    return power < this.trialPower(k) ? 'Needs ⚔ ' + rbwNum(this.trialPower(k)) + ' power.' : '';
  },
  // the Light Trial of the next arch: returns its index, or -1
  trial(s, power) { const k = this.lit(s); if (this.trialWhy(s, k, power)) return -1; const v = this.state(s); v.o = k + 1; v.lv[k] = 0; v.b[k] = 0; return k; },
  glows(lv) { return Math.floor(lv / this.glowStep); },
  archStats(i, lv, bloom) {
    const a = this.arches[i], out = {}; if (lv <= 0 && !bloom) return out;
    WonderScale.lvAdd(out, a.per, lv);
    for (const [k, n] of Object.entries(a.lin || {})) out[k] = (out[k] || 0) + n * lv;
    const g = this.glows(lv); if (g) for (const [k, n] of Object.entries(a.glow)) out[k] = (out[k] || 0) + n * g;
    const m = bloom ? this.bloomMul : 1;
    for (const k of Object.keys(out)) out[k] = WonderScale.FLAT.has(k) ? Math.round(out[k] * m) : Math.round(out[k] * m * 1000) / 1000;
    return out;
  },
  walkerAt(s) { if (this.lit(s) < 7) return 0; return Math.min(...this.arches.map((_, i) => this.level(s, i))); },
  walkerStats(s) { const lo = this.walkerAt(s), out = {}; for (const [at, fx] of this.walker) if (lo >= at) for (const [k, n] of Object.entries(fx)) out[k] = (out[k] || 0) + n; return out; },
  bonus(s, now = Date.now()) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 1000) / 1000; };
    if (!s?.rainbow) return out;
    const bl = this.bloomOf(now);
    for (let i = 0; i < this.lit(s); i++) add(this.archStats(i, this.level(s, i), i === bl && this.level(s, i) > 0));
    add(this.walkerStats(s));
    return out;
  },
  trialReady(s, power) { const k = this.lit(s); return k < 7 && !this.trialWhy(s, k, power); },
  due(s, power, now) { if (!s) return false; if (power !== undefined && this.trialReady(s, power)) return true; for (let i = 0; i < this.lit(s); i++) if (!this.stepWhy(s, i, now)) return true; return false; },
  // the next step, in one line (UI shows it under the bridge)
  hint(s, power, now = Date.now()) {
    const o = this.lit(s), bl = this.bloomOf(now), A = this.arches;
    if (o < 7 && !this.trialWhy(s, o, power)) return { k: 'trial', i: o, text: 'Your power is enough: light the ' + A[o].name + '!' };
    if (!o) return { k: 'power', i: 0, text: 'The ' + A[0].name + ' lights at ⚔ ' + rbwNum(this.trialPower(0)) + ' power.' };
    if (bl < o && !this.stepWhy(s, bl, now)) return { k: 'bloom', i: bl, text: 'The ' + A[bl].name + ' blooms today: feeding it costs half.' };
    for (let i = 0; i < o; i++) if (this.gateDue(s, i) && !this.stepWhy(s, i, now)) return { k: 'gate', i, text: A[i].name + ' is ready to break through Lv. ' + this.gate + '.' };
    let best = -1; for (let i = 0; i < o; i++) if (!this.stepWhy(s, i, now) && (best < 0 || this.level(s, i) < this.level(s, best))) best = i;
    if (best >= 0) return { k: 'feed', i: best, text: 'Feed the ' + A[best].name + ' (Lv. ' + this.level(s, best) + ') with Rainbow Shards.' };
    for (let i = 0; i < o; i++) if (this.gateDue(s, i)) return { k: 'dew', i, text: A[i].name + ' waits at Lv. ' + this.gate + ': Prism Falls gives Prism Dew.' };
    if (o < 7 && this.walkerAt(s) < this.maxLv) return { k: 'shards', i: -1, text: 'No Rainbow Shards: run Prism Falls. Next arch at ⚔ ' + rbwNum(this.trialPower(o)) + ' power.' };
    return { k: 'shards', i: -1, text: this.walkerAt(s) >= this.maxLv ? 'The whole bridge shines at Lv. 100!' : 'No Rainbow Shards: Prism Falls gives them every day.' };
  },
  dungeonPay(s, diff, mul, rng = this.rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) { let n = 0; for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; if (n) { this.add(s, id, n); out[id] = n; } }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!Object.keys(v).every(k => ['o', 'lv', 'b'].includes(k))) return false;
    if (!Number.isInteger(v.o) || v.o < 0 || v.o > 7) return false;
    if (!Array.isArray(v.lv) || v.lv.length !== 7 || !Array.isArray(v.b) || v.b.length !== 7) return false;
    return v.lv.every((lv, i) => { const b = v.b[i]; if (!Number.isInteger(lv) || lv < 0 || (b !== 0 && b !== 1)) return false; if (i >= v.o) return lv === 0 && b === 0; return lv <= (b ? this.maxLv : this.gate) && (!b || lv >= this.gate); });
  }
};
function rbwNum(n) { return typeof WonderProgress !== 'undefined' && WonderProgress.fmtBig ? WonderProgress.fmtBig(n) : Math.round(n).toLocaleString('en-US'); }
if (typeof module !== 'undefined') module.exports = Rainbow;
if (typeof window !== 'undefined') window.Rainbow = Rainbow;
// bag items and the Material Dungeon (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const [id, it] of Object.entries(Rainbow.items)) if (!WonderGear.bagItemById[id]) { const x = { id, ...it, mat: true, art: true, rbw: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'rainbow')) MatDun.list.push({ id: 'rainbow', mat: 'rbwShard', name: 'Prism Falls', short: 'Prism Falls', what: 'Rainbow Bridge', open: [850, 900, 950, 1000], mats: [8, 12, 18, 26], art: 'rbw-falls', btn: ['Rainbow Bridge', "rainbowOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Rainbow.dungeonPay(s, diff, mul, rng), hall: () => Rainbow.hall });
if (typeof SKIN_DUN !== 'undefined') SKIN_DUN.rainbow = 'rainbow';   // the daily dungeon line of the upgrade rooms (gear-ui.js)


// ---------------------------------------------------------------------------------------------------- RAINBOW_UI
// Screen `bridgeRoom`: the bridge painting on top (seven arches laid on a path, lit = coloured, unlit = pale, the hero's face on the
// last lit arch), the bloom line and the hint line; seven arch tiles in a row; the chosen arch's panel (stats now -> next, glow steps,
// Feed / Feed max / Breakthrough / Light Trial); the Rainbow Walker line; the Prism Falls daily line.
let rbwFrom = 'home', rbwSel = -1, rbwBusy = false;
// the path the bridge follows on the 2:3 painting (% of its width / height): island landing ... the castle gate
const RBW_PATH = [[49, 82], [21, 72.5], [50, 64], [78, 55.5], [54, 46.5], [29, 38], [47, 29.5], [62, 20]];
const RBW_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', penetration: 'ARP', health: 'HP', attack: 'ATK', defense: 'DEF', crit: 'Crit Rate', critDamage: 'Crit DMG', healthPercent: 'HP Bonus', defensePercent: 'DEF Bonus', attackPercent: 'ATK Bonus', penetrationPercent: 'ARP Bonus', elementalAttackPercent: 'ELEM. ATK Bonus', elementalDefensePercent: 'ELEM. DEF Bonus', finalPercent: 'All Stats Bonus' };
function rbwPct(k) { return !(typeof WonderScale !== 'undefined' && WonderScale.FLAT.has(k)); }
function rbwVal(k, n) { return rbwPct(k) ? (+n.toFixed(2)) + '%' : fmt(Math.round(n)); }
function rbwLine(o) { return Object.entries(o).map(([k, n]) => `${RBW_STAT[k] || k} +${rbwVal(k, n)}`).join(' · '); }
function rainbowOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'bridgeRoom') rbwFrom = from || here || 'home'; go('bridgeRoom'); }
function rbwBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(rbwFrom) ? rbwFrom : 'home'); }
function rbwBig(n) { return typeof WonderProgress !== 'undefined' && WonderProgress.fmtBig ? WonderProgress.fmtBig(n) : fmt(n); }
function rbwPower() { try { return stats().power; } catch { return 0; } }
function rbwEmblem(i, cls = '') { return `<i class="rbw-em ${cls}" style="background-image:url('${artPath('rbw-emblems')}');background-position:${i / 6 * 100}% 0"></i>`; }
function rbwFace() { const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; return u || artPath('reina-avatar'); }
function rbwFaceRetry(k = 0) { if (screen !== 'bridgeRoom' || k > 8) return; const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; const img = document.querySelector?.('.rbw-me img'); if (u && img) { if (img.src !== u) img.src = u; return; } setTimeout(() => rbwFaceRetry(k + 1), 500); }
// one arch laid between two path points: width = the distance (in % of the painting width), turned to the angle between them
function rbwArchGeo(i) {
  const [x1, y1] = RBW_PATH[i], [x2, y2] = RBW_PATH[i + 1], dx = x2 - x1, dy = (y2 - y1) * 1.5, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const flip = dx < 0;   // an arch going left: turn the picture over so it still curves upward
  return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, w: len * 1.1, ang: flip ? ang + 180 : ang, flip };
}
function rbwArchHtml(i, o, bl, sel) {
  const a = Rainbow.arches[i], g = rbwArchGeo(i), lit = i < o, next = i === o;
  const pic = lit ? 'rbw-arch-' + a.id : 'rbw-arch-pale';
  return `<button class="rbw-arch ${lit ? 'lit' : 'off'}${next ? ' next' : ''}${i === bl && lit ? ' bloom' : ''}${i === sel ? ' on' : ''}" data-rbw="${i}" style="left:${g.x}%;top:${g.y}%;width:${g.w}%;--a:${g.ang}deg;--c:${a.col}" onclick="rbwPick(${i})" aria-label="${a.name}">${denPlain}<img src="${artPath(pic)}" alt="">${i === bl && lit ? '<span class="rbw-btag">✿</span>' : ''}${next ? '<span class="rbw-ntag">Light trial</span>' : ''}</button>`;
}
function showBridgeRoom() {
  const R = Rainbow, now = Date.now(), o = R.lit(S), bl = R.bloomOf(now), pw = rbwPower(), hint = R.hint(S, pw, now);
  if (rbwSel < 0 || rbwSel > 6) rbwSel = hint.i >= 0 ? hint.i : Math.min(o, 6);
  const sel = rbwSel, a = R.arches[sel], sh = R.have(S, 'rbwShard'), dew = R.have(S, 'rbwDew');
  let cp = 0; try { const keep = S.rainbow; if (keep) { delete S.rainbow; const p0 = stats().power; S.rainbow = keep; cp = Math.max(0, pw - p0); } } catch {}
  const top = `<div class="wg-top rbw-top"><button class="wg-back" data-back onclick="rbwBack()" aria-label="Back">‹</button><b class="wg-ribbon rbw-ribbon">Rainbow Bridge</b>
    <button class="rbw-wal" onclick="bagOpen('i:rbwShard')">${denPlain}${bagIcon('rbwShard')}${fmt(sh)}</button><button class="rbw-wal" onclick="bagOpen('i:rbwDew')">${denPlain}${bagIcon('rbwDew')}${fmt(dew)}</button><button class="rbw-help" onclick="rainbowRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const me = RBW_PATH[o], arches = R.arches.map((x, i) => rbwArchHtml(i, o, bl, sel)).join('');
  const tm = (bl + 1) % 7, bloomTxt = `✿ Today the <b style="color:${R.arches[bl].col}">${R.arches[bl].name}</b> blooms · ×${R.bloomMul} stats, half price · Tomorrow: ${R.arches[tm].name}`;
  // side cards beside the painting (wide stages); a narrow stage shows the bloom as a pill on top instead
  const left = `<div class="rbw-side l"><b class="rbw-cp">⚔ ${fmt(cp)}</b><div class="rbw-card bl" style="--c:${R.arches[bl].col}"><small>✿ Blooms today</small>${rbwEmblem(bl, bl < o ? '' : 'dim')}<b>${R.arches[bl].name}</b><span>×${R.bloomMul} stats · ½ price${bl < o ? '' : '<br>(not lit yet)'}</span><em>Tomorrow: ${rbwEmblem(tm, 'sm')} ${R.arches[tm].name}</em></div></div>`;
  const nextCard = o < 7 ? `<div class="rbw-card nx" style="--c:${R.arches[o].col}"><small>Next arch</small>${rbwEmblem(o, 'dim')}<b>${R.arches[o].name}</b><span class="rbw-bar"><i style="width:${Math.min(100, pw / R.trialPower(o) * 100)}%"></i></span><span>⚔ ${rbwBig(pw)} / ${rbwBig(R.trialPower(o))}</span></div>`
    : `<div class="rbw-card nx"><small>Rainbow Walker</small><b>${R.walkerAt(S) >= R.gate ? '✦ Active' : 'All at Lv. ' + R.gate}</b><span>Lowest arch Lv. ${R.walkerAt(S)}</span></div>`;
  const right = `<div class="rbw-side r"><span class="rbw-count">${o}/7 arches lit</span>${nextCard}</div>`;
  const stage = `<div class="rbw-stage" style="--rbw-bg:url('${artPath('rbw-bg')}')"><div class="rbw-pic" style="background-image:url('${artPath('rbw-bg')}')">${arches}
    <span class="rbw-me" style="left:${me[0]}%;top:${me[1]}%"><img src="${rbwFace()}" alt=""></span></div>
    ${left}${right}<p class="rbw-bloom">${bloomTxt}</p><p class="rbw-hint">${hint.text}</p></div>`;
  const tiles = R.arches.map((x, i) => { const lit = i < o, due = lit ? !R.stepWhy(S, i, now) : i === o && R.trialReady(S, pw);
    return `<button class="rbw-tile${lit ? '' : ' off'}${i === sel ? ' on' : ''}${i === bl ? ' bl' : ''}" style="--c:${x.col}" onclick="rbwPick(${i})" aria-label="${x.name}">${denPlain}${rbwEmblem(i, lit ? '' : 'dim')}<small>${lit ? 'Lv. ' + R.level(S, i) : i === o ? 'Trial' : '🔒'}</small>${i === bl ? '<u>✿</u>' : ''}${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  $('#main').innerHTML = `<section class="rbw-room" style="--rbw-bg:url('${artPath('rbw-bg')}')">${top}${stage}<div class="rbw-tiles">${tiles}</div>${rbwPanel(sel, o, bl, pw, now)}${typeof skinDunBar === 'function' ? skinDunBar('rainbow') : ''}</section>`;
  rbwFaceRetry();
}
function rbwPanel(sel, o, bl, pw, now) {
  const R = Rainbow, a = R.arches[sel], lit = sel < o, lv = R.level(S, sel), sh = R.have(S, 'rbwShard'), dew = R.have(S, 'rbwDew'), bloom = sel === bl;
  const walk = R.walkerAt(S), wTxt = walk >= R.maxLv ? '✦ Rainbow Walker · whole bridge at Lv. 100: ' + rbwLine(R.walkerStats(S)) : walk >= R.gate ? `✦ Rainbow Walker: ${rbwLine(R.walkerStats(S))} · all at Lv. 100: +${R.walker[1][1].finalPercent}% more` : `Rainbow Walker: all seven arches Lv. ${R.gate} → All Stats +${R.walker[0][1].finalPercent}% (${R.arches.filter((x, i) => R.level(S, i) >= R.gate).length}/7)`;
  const head = `<div class="rbw-head">${rbwEmblem(sel, lit ? '' : 'dim')}<div><b>${a.name}</b><small>${lit ? `Lv. ${lv} / ${R.cap(S, sel)}` : sel === o ? 'Not lit yet · Light Trial' : 'Not lit yet'} · raises ${a.kind} · blooms on ${R.days[sel]}${bloom ? ' <em>✿ today</em>' : ''}</small></div></div>`;
  if (!lit) {
    const need = R.trialPower(sel), why = R.trialWhy(S, sel, pw), first = R.archStats(sel, 1, false);
    const btn = sel === o ? `<button class="wg-gold rbw-go" ${why ? 'disabled' : ''} onclick="rbwTrial()">${denPlain}Light Trial</button>` : '';
    return `<div class="rbw-panel">${head}<div class="rbw-trial"><span class="rbw-need${pw >= need ? ' ok' : ''}">Power ⚔ ${rbwBig(pw)} / ${rbwBig(need)}</span>${btn}</div>
      <p class="rbw-small">Lit, it gives from Lv. 1: <b>${rbwLine(first)}</b> and grows to Lv. 100.</p>${why && sel === o ? `<p class="wg-why">${why} Raise your power anywhere, then come back.</p>` : sel > o ? `<p class="wg-why ok">Light the ${R.arches[o].name} first.</p>` : ''}<p class="rbw-walk${walk >= R.gate ? ' on' : ''}">${wTxt}</p></div>`;
  }
  const now0 = R.archStats(sel, lv, bloom && lv > 0), nxLv = lv < R.maxLv && !R.gateDue(S, sel) ? lv + 1 : 0, nx = nxLv ? R.archStats(sel, nxLv, bloom) : null;
  const keys = [...new Set([...Object.keys(a.per), ...Object.keys(a.lin || {}), ...Object.keys(a.glow)])];
  const rows = keys.map(k => { const isG = k in a.glow, v = now0[k] || 0, d = nx ? (nx[k] || 0) - v : 0; return `<li class="${isG ? 'wg-pc' : ''}"><span>${RBW_STAT[k] || k}</span><b>${rbwVal(k, v)}</b><em>${d > 0 ? '▲ ' + rbwVal(k, d) : ''}</em></li>`; }).join('');
  const g = R.glows(lv), pips = [1, 2, 3, 4, 5].map(n => `<i class="${n <= g ? 'on' : ''}" title="Lv. ${n * R.glowStep}">✦</i>`).join('');
  const why = R.stepWhy(S, sel, now), gate = R.gateDue(S, sel), cost = R.cost(S, sel, now);
  const act = lv >= R.maxLv ? '<p class="rbw-max">MAX</p>' : gate
    ? `<div class="rbw-cost"><span class="rbw-tile2${dew < R.gateCost ? ' short' : ''}">${bagIcon('rbwDew')}<b>${fmt(dew)}/${R.gateCost}</b></span><button class="wg-gold rbw-go" ${why ? 'disabled' : ''} onclick="rbwStep()">${denPlain}Breakthrough</button></div>`
    : `<div class="rbw-cost"><span class="rbw-tile2${sh < cost ? ' short' : ''}">${bagIcon('rbwShard')}<b>${fmt(sh)}/${cost}</b>${bloom ? '<s>½</s>' : ''}</span><button class="wg-gold rbw-go" ${why ? 'disabled' : ''} onclick="rbwStep()">${denPlain}Feed</button><button class="wg-gold rbw-go v" ${why ? 'disabled' : ''} onclick="rbwMax()">${denPlain}Feed max</button></div>`;
  const whyTxt = why && lv < R.maxLv ? `<p class="wg-why">${why}</p>` : gate ? `<p class="wg-why ok">Breakthrough: ${R.gateCost} Prism Dew opens Lv. ${R.gate + 1}-${R.maxLv}</p>` : `<p class="wg-why ok">Next glow at Lv. ${Math.min(R.maxLv, (g + 1) * R.glowStep)}: ${rbwLine(a.glow)}${bloom ? '' : ' · blooms on ' + R.days[sel]}</p>`;
  return `<div class="rbw-panel">${head}<div class="rbw-body"><ul class="wg-stats rbw-stats">${rows}</ul><div class="rbw-glow"><small>Glow</small><span>${pips}</span></div></div>${act}${whyTxt}<p class="rbw-walk${walk >= R.gate ? ' on' : ''}">${wTxt}</p></div>`;
}
function rbwPick(i) { rbwSel = i; showBridgeRoom(); }
function rbwStep() {
  const lv0 = Rainbow.level(S, rbwSel), r = Rainbow.step(S, rbwSel); if (!r) return toast(Rainbow.stepWhy(S, rbwSel) || 'Nothing to do');
  save(); showBridgeRoom(); rbwFloat(r === 'break' ? 'Breakthrough!' : 'Lv. ' + (lv0 + 1));
}
function rbwMax() {
  const lv0 = Rainbow.level(S, rbwSel), r = Rainbow.feedMax(S, rbwSel); if (!r.n && !r.br) return toast(Rainbow.stepWhy(S, rbwSel) || 'Nothing to do');
  save(); showBridgeRoom(); rbwFloat('Lv. ' + lv0 + ' → ' + Rainbow.level(S, rbwSel));
}
// a short word that rises over the bridge (render only)
function rbwFloat(text) { try { const st = document.querySelector?.('.rbw-stage'); if (!st || typeof st.appendChild !== 'function') return; const e = document.createElement('b'); e.className = 'rbw-float'; e.textContent = text; e.style.color = Rainbow.arches[rbwSel]?.col || '#fff'; st.appendChild(e); setTimeout(() => e.remove(), 1500); } catch {} }
// Light Trial: the arch lights up with a beam of its colour, then the result window
function rbwTrial() {
  if (rbwBusy) return; const pw = rbwPower(), k = Rainbow.trial(S, pw); if (k < 0) return toast(Rainbow.trialWhy(S, Rainbow.lit(S), pw));
  save(); rbwSel = k; if (typeof trailTick === 'function') trailTick('rainbow');
  const a = Rainbow.arches[k], done = () => { rbwBusy = false; if (screen !== 'bridgeRoom') return; showBridgeRoom(); resultShow({ title: 'Arch lit!', kicker: a.name, win: true, body: `<div class="rbw-win">${rbwEmblem(k)}<p>${a.name} shines over the bridge.<br>Feed it Rainbow Shards: <b>${rbwLine(Rainbow.archStats(k, 1, false))}</b> from Lv. 1.</p></div>`, buttons: [['Collect', 'gold', '']] }); };
  try {
    const el = document.querySelector?.(`.rbw-arch[data-rbw="${k}"]`), pic = document.querySelector?.('.rbw-pic');
    if (!el || !pic || typeof pic.appendChild !== 'function') return done();
    rbwBusy = true; const img = el.querySelector('img'); if (img) img.src = artPath('rbw-arch-' + a.id);
    el.classList.add('lighting'); const g = rbwArchGeo(k), fx = document.createElement('i'); fx.className = 'rbw-rays'; fx.style.cssText = `left:${g.x}%;top:${g.y}%;--c:${a.col}`; pic.appendChild(fx);
    setTimeout(done, 1400);
  } catch { done(); }
}
function rainbowRules() {
  popup(`<div class="wg-pop rbw-pop"><div class="wg-ph"><img class="rbw-pimg" src="${artPath('forge-rbwShard')}" alt=""><div><b>Rainbow Bridge</b><small>Seven arches to the sky castle</small></div></div>
   <p>1. Arches light in order: Ruby, Amber, Sunlit, Verdant, Skyglass, Twilight, Amethyst. A Light Trial needs enough power (shown on the arch).</p>
   <p>2. Feed a lit arch Rainbow Shards to raise it one level, up to Lv. ${Rainbow.maxLv}. Every ${Rainbow.glowStep} levels it gains a glow (a percent bonus).</p>
   <p>3. At Lv. ${Rainbow.gate} an arch needs ${Rainbow.gateCost} Prism Dew to break through.</p>
   <p>4. Each day one arch blooms (Monday Ruby ... Sunday Amethyst): its stats count ×${Rainbow.bloomMul} and feeding it costs half.</p>
   <p>5. All seven arches at Lv. ${Rainbow.gate}: Rainbow Walker, All Stats +${Rainbow.walker[0][1].finalPercent}%; all at Lv. ${Rainbow.maxLv}: +${Rainbow.walker[1][1].finalPercent}% more.</p>
   <p>6. Prism Falls (Gameplay, Material) gives Rainbow Shards and sometimes Prism Dew, 2 free runs a day.</p></div>`);
}

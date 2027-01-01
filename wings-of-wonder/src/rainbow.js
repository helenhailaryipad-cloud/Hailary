'use strict';
// Rainbow Bridge (2026-12-18, our own daily system in the airy Wings style): a bridge of seven coloured crystal arches spans from
// Reina's flower island up to a far sky castle. The hero stands on the last arch she has lit.
// - Arches light IN ORDER (Ruby, Amber, Sunlit, Verdant, Skyglass, Twilight, Amethyst) by a one-time Light Trial: her power must
//   reach `trialF` of the curve power (WonderScale.power) at the arch's level `trialLv`.
// - A lit arch levels 0-100 with Rainbow Shards (`rbwShard`, `need(lv)` shards a level); flat stats grow with WonderScale.grow, a
//   few have a small linear percent line, and every `glowStep` 20 levels the arch gains a percent "glow" step.
// - Lv. 50 is a breakthrough: the next level first needs `gateCost` Prism Dew (`rbwDew`, only from Prism Falls).
// - Bloom: each UTC weekday one arch blooms (Monday Ruby ... Sunday Amethyst): feeding it costs half (stats never change by day, so power never dips at midnight).
// - Rainbow Walker: all seven arches at Lv. 50 = All Stats +1%; all at Lv. 100 = +1.5% more.
// - Its own Material Dungeon Prism Falls (`MatDun.list` id `rainbow`): shards + a Prism Dew chance.
// Optional save `S.rainbow {o arches lit 0-7, lv[7], b[7] 0|1}` (`Rainbow.valid`). UI below RAINBOW_UI. All numbers are placeholders.
const Rainbow = {
  OPEN_LV: 850, maxLv: 100, gate: 50, gateCost: 2, glowStep: 20, needStep: 5, bloomMul: 1,
  trialF: .7, trialLv: [870, 890, 910, 935, 955, 980, 1005],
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
    rbwShard: { name: 'Rainbow Shard', kind: 'Rainbow Bridge Material', rarity: 'p', text: 'Raises a lit Rainbow Bridge arch one level; the blooming arch takes half. From Prism Falls.' },
    rbwDew: { name: 'Prism Dew', kind: 'Rainbow Bridge Material', rarity: 'o', text: 'An arch needs 2 to break through Lv. 50. Prism Falls sometimes gives one.' }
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
    return this.have(s, 'rbwShard') < this.cost(s, i, now) ? 'Not enough Rainbow Shards.' : '';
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
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'rainbow')) MatDun.list.push({ id: 'rainbow', mat: 'rbwShard', name: 'Prism Falls', short: 'Prism Falls', what: 'Rainbow Bridge', open: [870, 910, 965, 1030], mats: [8, 12, 18, 26], art: 'rbw-falls', btn: ['Rainbow Bridge', "rainbowOpen('cityGameplay')"],
  pay: (s, diff, mul, rng) => Rainbow.dungeonPay(s, diff, mul, rng), hall: () => Rainbow.hall });
if (typeof SKIN_DUN !== 'undefined') SKIN_DUN.rainbow = 'rainbow';   // the daily dungeon line of the upgrade rooms (gear-ui.js)


// ---------------------------------------------------------------------------------------------------- RAINBOW_UI
// Screen `bridgeRoom` (2027-01-01, kitRoom): the painting is the page: seven arches climb from the island to the castle (lit = coloured, unlit =
// pale), her face stands where the bridge ends now; below only the chosen arch: its next level or the power its light needs.
let rbwFrom = 'home', rbwSel = -1, rbwBusy = false;
// the path the bridge follows on the 2:3 painting (% of its width / height): island landing ... the castle gate
const RBW_PATH = [[49, 82], [21, 72.5], [50, 64], [78, 55.5], [54, 46.5], [29, 38], [47, 29.5], [62, 20]];
function rainbowOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'bridgeRoom') rbwFrom = from || here || 'home'; rbwSel = -1; go('bridgeRoom'); }
function rbwBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(rbwFrom) ? rbwFrom : 'home'); }
function rbwPower() { try { return stats().power; } catch { return 0; } }
function rbwEmblem(i) { return gmlCell('rbw-emblems', 7, 1, i); }
// one arch laid between two path points: half the slope is a turn, half a shear (skewY), so it climbs gently with its pillars only a little tilted
function rbwArchGeo(i) {
  const [x1, y1] = RBW_PATH[i], [x2, y2] = RBW_PATH[i + 1], dx = x2 - x1, dy = (y2 - y1) * 1.5, a = Math.atan(dy / dx), len = Math.hypot(dx, dy);
  return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, w: len * Math.cos(a / 2) * 1.12, ang: a / 2 * 180 / Math.PI };
}
function rbwArchHtml(i, o, sel) {
  const a = Rainbow.arches[i], g = rbwArchGeo(i), lit = i < o;
  return `<button class="rbw-arch ${lit ? 'lit' : 'off'}${i === sel ? ' on' : ''}" data-rbw="${i}" style="left:${g.x}%;top:${g.y}%;width:${g.w}%;--a:${g.ang}deg;--c:${a.col}" onclick="rbwPick(${i})" aria-label="${a.name}">${denPlain}<img src="${artPath(lit ? 'rbw-arch-' + a.id : 'rbw-arch-pale')}" alt=""></button>`;
}
function showBridgeRoom() {
  const R = Rainbow, now = Date.now(), o = R.lit(S), bl = R.bloomOf(now), pw = rbwPower(), look = rbwSel < 0 || rbwSel > 6;
  if (look) { const h = R.hint(S, pw, now); rbwSel = h.i >= 0 ? h.i : Math.min(o, 6); }
  const sel = rbwSel, a = R.arches[sel], lit = sel < o, lv = R.level(S, sel), full = lv >= R.maxLv, gate = R.gateDue(S, sel), me = RBW_PATH[o], walk = R.walkerAt(S), big = WonderProgress.fmtBig;
  const pick = `<div class="gly-ks">${R.arches.map((x, i) => `<button class="twg-t kit-sq gly-k${i === sel ? ' on' : ''}${i < o ? '' : ' shut'}" style="--rarity:${i < o ? x.col : '#a99cc4'}" ${i < o && !R.stepWhy(S, i, now) || i === o && R.trialReady(S, pw) ? 'data-mk="1"' : ''} aria-label="${x.name}" onclick="rbwPick(${i})">${denPlain}${rbwEmblem(i)}${i < o ? `<b>${R.level(S, i)}</b>` : ''}</button>`).join('')}</div>`;
  const all = walk >= R.maxLv ? '' : `<p class="gml-line">All seven at Lv. ${walk >= R.gate ? R.maxLv : R.gate}: <b>All Stats +${R.walker[walk >= R.gate ? 1 : 0][1].finalPercent}%</b></p>`;
  let frame;
  if (!lit) {
    const need = R.trialPower(sel), ok = sel === o && pw >= need;
    frame = [kitHead(a.name), pick, kitStats(R.archStats(sel, 0, false), R.archStats(sel, 1, false)), sel > o ? '' : `<div class="skp-lv">${wico('swords')}<b>Power</b><span><i style="width:${Math.min(100, pw / need * 100)}%"></i></span><em>${big(pw)}/${big(need)}</em></div>`,
      `<div class="twg-two">${sel > o ? skpBtn('Light the ' + R.arches[o].name, `rbwPick(${o})`) : ok ? `<button class="gml-play" data-mk="1" onclick="rbwTrial()">${denPlain}<b>Light it</b></button>` : skpBtn('Upgrade', "go('powerHall')")}</div>`];
  } else {
    const cost = R.cost(S, sel, now), bloom = sel === bl;
    frame = [full ? kitHead(a.name, 'Lv. ' + lv) : gate ? kitHead(a.name, 'Lv. ' + lv, 'up to ' + R.maxLv) : kitHead(a.name, 'Lv. ' + lv, lv + 1), pick, full || gate ? kitStats(R.archStats(sel, lv, false)) : kitStats(R.archStats(sel, lv, false), R.archStats(sel, lv + 1, false)), bloom && !full && !gate ? '<p class="gml-line"><b>Half price today</b></p>' : all,
      full ? '' : gate ? kitPay('rbwDew', R.gateCost, 'Break through', 'rbwStep()') : kitPay('rbwShard', cost, 'Raise', 'rbwStep()', R.stepWhy(S, sel, now) ? '' : gmlSide(wico('renew'), 'Max', 'rbwMax()'))];
  }
  kitRoom({ id: 'bow', title: 'Rainbow Bridge', bg: 'rbw-bg', back: 'rbwBack()', mats: ['rbwShard', 'rbwDew'], look, frame,
    wide: kitMap('rbw-bg', `${R.arches.map((x, i) => rbwArchHtml(i, o, sel)).join('')}<img class="lrs-f me" style="left:${me[0]}%;top:${me[1] - 1}%" src="${lrFace()}" alt="">`, rbwArchGeo(sel).y / 100 - .05),
    bar: [[rbwEmblem(4), 'Bridge', 'showBridgeRoom()', 0, 1], ['calendar', 'Bloom', 'rbwBloom()'], kitDun('rainbow', 'Falls')],
    steps: [[gmlImg('rbw-arch-red'), 'Light the arches', 'One after another, with enough power.'], [bagIcon('rbwShard'), 'Raise them', `Up to Lv. ${R.maxLv}, every ${R.glowStep} levels a glow.`], [rbwEmblem(bl), 'Arch of the day', 'It costs half today.']], foot: `All seven at Lv. ${R.gate}: All Stats +${R.walker[0][1].finalPercent}%.` });
  if (typeof faceWhenReady === 'function') faceWhenReady('#main .lrs-f.me', 'bridgeRoom');
}
function rbwBloom() {
  const R = Rainbow, bl = R.bloomOf();
  popup(`<h2>Arch of the day</h2><p>It costs half the shards.</p><div class="lby-list">${R.arches.map((a, i) => `<div><span class="cup-p">${rbwEmblem(i)}</span><span>${R.days[i]}</span><em>${i === bl ? 'Today' : a.name.replace(' Arch', '')}</em></div>`).join('')}</div>`);
}
function rbwPick(i) { rbwSel = i; showBridgeRoom(); }
function rbwStep() { if (!kitUp(() => Rainbow.step(S, rbwSel), showBridgeRoom)) toast(Rainbow.stepWhy(S, rbwSel) || 'Nothing to do'); }
function rbwMax() { if (!kitUp(() => Rainbow.feedMax(S, rbwSel), showBridgeRoom)) toast(Rainbow.stepWhy(S, rbwSel) || 'Nothing to do'); }
// the arch lights up with a beam of its colour, then the result window
function rbwTrial() {
  if (rbwBusy) return; const pw = rbwPower(), k = Rainbow.trial(S, pw); if (k < 0) return toast(Rainbow.trialWhy(S, Rainbow.lit(S), pw));
  save(); rbwSel = k; if (typeof trailTick === 'function') trailTick('rainbow');
  const a = Rainbow.arches[k], done = () => { rbwBusy = false; if (screen !== 'bridgeRoom') return; showBridgeRoom(); resultShow({ title: 'Arch lit!', kicker: a.name, win: true, body: `<div class="spr-won">${rbwEmblem(k)}<p>${kitFx(Rainbow.archStats(k, 1, false))} from Lv. 1</p></div>`, buttons: [['OK', 'gold', '']] }); };
  try {
    const el = document.querySelector?.(`.rbw-arch[data-rbw="${k}"]`), pic = document.querySelector?.('.spr-bow .kmap>div');
    if (!el || !pic || typeof pic.appendChild !== 'function') return done();
    rbwBusy = true; const img = el.querySelector('img'); if (img) img.src = artPath('rbw-arch-' + a.id);
    el.classList.add('lighting'); const g = rbwArchGeo(k), fx = document.createElement('i'); fx.className = 'rbw-rays'; fx.style.cssText = `left:${g.x}%;top:${g.y}%;--c:${a.col}`; pic.appendChild(fx);
    setTimeout(done, 1400);
  } catch { done(); }
}

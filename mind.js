'use strict';
// Mind (2026-12-07): the reference opens a new system every ~50 hero levels; at Lv. 900 it adds "Mind" (user photos:
// a goddess with nine slots, Mind pieces with base stats + Star Line, Theology sets "Awaken" 6-piece / "Revel"
// 3-piece per quality, Synthesize Orange -> Red from three pieces, tabs Bag / Enhance / Soul Tempering / Advance).
// Own names, art and numbers (flat stats ~1/10 of the reference, percents 3x its cards: economy pass 2026-12-15). Rules first (pure), UI
// below MIND_UI. Opens at hero Lv. `openLv` 900; the room can be looked at before that. Piece tier = the hero's
// dream tier: T1 at `openLv`, +1 every `tierStep` levels. Enhance and Tempering belong to the SLOT
// (a better piece keeps them). Optional save `S.mind {bag[{u,s,q,t}], eq[9], en[9], tp[9], uid, day, b{}}`
// (`Mind.valid`), stats through `Mind.bonus` in `stats()`. All numbers are placeholders.
const Mind = {
  openLv: 895, tierStep: 48, tierMax: 13, bagMax: 300,
  // nine slots on the goddess: 1-6 = Dawnmind set, 7-9 = Reverie set; kind = which base / perfect lines it carries
  slots: [
    { id: 'omen', name: 'Omen Eye', kind: 'arp' },
    { id: 'orb', name: "Seer's Orb", kind: 'def' },
    { id: 'lotus', name: 'Lotus of Thought', kind: 'atk' },
    { id: 'quill', name: 'Dream Quill', kind: 'hp' },
    { id: 'mirror', name: 'Moon Mirror', kind: 'hp' },
    { id: 'glass', name: 'Fate Glass', kind: 'def' },
    { id: 'star', name: 'Starsight Orb', kind: 'atk' },
    { id: 'key', name: 'Memory Key', kind: 'arp' },
    { id: 'thread', name: 'Thread of Fate', kind: 'atk' }
  ],
  // art cell of each slot in the 3 x 3 atlas `mind-pieces` (eye, orb, lotus, quill, mirror, hourglass, constellation, key, spindle)
  cell: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  quals: [
    { id: 'o2', name: 'Orange', stars: 2, mul: 1, cap: 40, col: '#f08a24', smelt: 10 },
    { id: 'r2', name: '2-Star Red', stars: 2, mul: 1.6, cap: 60, col: '#e0413a', smelt: 30 },
    { id: 'r3', name: '3-Star Red', stars: 3, mul: 2.4, cap: 80, col: '#c41f3a', smelt: 80 },
    { id: 'p4', name: '4-Star Pink', stars: 4, mul: 3.6, cap: 100, col: '#e04fa8', smelt: 200 }
  ],
  base: {
    atk: { attack: 216, accuracy: .8 }, hp: { health: 4320, dodge: .8 },
    arp: { penetration: 216, accuracy: .8 }, def: { defense: 216, dodge: .8 }
  },
  perfect: {
    atk: { attackPercent: .54, penetrationPercent: 1.08 }, arp: { attackPercent: .54, penetrationPercent: 1.08 },
    hp: { healthPercent: .54, defensePercent: 1.08 }, def: { healthPercent: .54, defensePercent: 1.08 }
  },
  tierGrow: .25,      // +25% base stats a tier
  tierPerfect: .1,    // +10% perfect lines a tier
  enhStep: .02,       // +2% of the base per slot enhance level
  temperMax: 10, temperStep: .05, // +5% base and perfect per Tempering level
  sets: [
    { id: 'dawn', name: 'Dawnmind', slots: [0, 1, 2, 3, 4, 5], at: [[2, { penetrationPercent: 1.23 }], [4, { attackPercent: .72 }], [6, { penetrationPercent: 1.71 }]] },
    { id: 'rev', name: 'Reverie', slots: [6, 7, 8], at: [[2, { healthPercent: .9 }], [3, { damageBonus: 1.2 }]] }
  ],
  items: { essence: 'mindEssence', flame: 'mindFlame', prism: 'mindPrism', chest: 'mindChest' },
  // Moon Pearl market in the room (daily limits, 00:00 UTC)
  market: [
    { id: 'c', item: 'mindChest', n: 1, pearls: 3000, max: 2 },
    { id: 'e', item: 'mindEssence', n: 50, pearls: 600, max: 5 },
    { id: 'f', item: 'mindFlame', n: 1, pearls: 900, max: 3 },
    { id: 'p', item: 'mindPrism', n: 1, pearls: 1200, max: 2 }
  ],
  pct: new Set(['accuracy', 'dodge', 'attackPercent', 'healthPercent', 'defensePercent', 'penetrationPercent', 'damageBonus']),
  lv(s) { return globalThis.WonderProgress ? globalThis.WonderProgress.level(s.xp || 0) : 1; },
  // also needs Rank Advance `rankNeed`; saves already wearing a piece keep it open
  rankNeed: 17,
  rankOpen(s) { return !globalThis.Advance || globalThis.Advance.rank(s) >= this.rankNeed || (s?.unl?.old || []).includes("mind") || (Array.isArray(s?.mind?.eq) && s.mind.eq.some(Boolean)); },
  open(s) { return this.lv(s) >= this.openLv && this.rankOpen(s); },
  heroTier(s) { return Math.max(1, Math.min(this.tierMax, 1 + Math.floor((this.lv(s) - this.openLv) / this.tierStep))); },
  data(s) {
    const v = s.mind && typeof s.mind === 'object' && !Array.isArray(s.mind) ? s.mind : {};
    if (!Array.isArray(v.bag)) v.bag = [];
    for (const k of ['eq', 'en', 'tp']) if (!Array.isArray(v[k]) || v[k].length !== 9) v[k] = Array(9).fill(k === 'eq' ? null : 0);
    if (!Number.isInteger(v.uid)) v.uid = 0;
    if (!v.b || typeof v.b !== 'object' || Array.isArray(v.b)) v.b = {};
    s.mind = v; return v;
  },
  peek(s) { const v = s?.mind; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  worn(s, i) { const e = this.peek(s).eq; return Array.isArray(e) && e[i] ? e[i] : null; },
  enh(s, i) { const e = this.peek(s).en; return Array.isArray(e) ? e[i] || 0 : 0; },
  temper(s, i) { const e = this.peek(s).tp; return Array.isArray(e) ? e[i] || 0 : 0; },
  round(k, v) { return this.pct.has(k) ? Math.round(v * 100) / 100 : Math.round(v); },
  // stats of a piece {s,q,t} at enhance level e and tempering level tp
  pieceStats(p, e = 0, tp = 0) {
    const out = { base: {}, perfect: {} };
    if (!p) return out;
    const kind = this.slots[p.s].kind, Q = this.quals[p.q], tm = 1 + tp * this.temperStep;
    const bm = Q.mul * (1 + (p.t - 1) * this.tierGrow) * (1 + Math.min(e, Q.cap) * this.enhStep) * tm;
    const pm = Q.mul * (1 + (p.t - 1) * this.tierPerfect) * tm;
    for (const [k, v] of Object.entries(this.base[kind])) out.base[k] = this.round(k, v * (this.pct.has(k) ? Q.mul * tm : bm));
    for (const [k, v] of Object.entries(this.perfect[kind])) out.perfect[k] = this.round(k, v * pm);
    return out;
  },
  flat(st) { return { ...st.base, ...Object.fromEntries(Object.entries(st.perfect).map(([k, v]) => [k, v])) }; },
  power(p, e = 0, tp = 0) {
    const o = this.flat(this.pieceStats(p, e, tp));
    return Math.round(((o.attack || 0) * 5 + (o.defense || 0) * 4 + (o.health || 0) / 3 + (o.penetration || 0) * 3 + ((o.accuracy || 0) + (o.dodge || 0)) * 300
      + ((o.attackPercent || 0) + (o.healthPercent || 0) + (o.defensePercent || 0) + (o.penetrationPercent || 0) + (o.damageBonus || 0)) * 400)*(globalThis.WonderScale?.mul||1));
  },
  // worn pieces per set at quality >= q
  setCount(s, set, q) { return set.slots.filter(i => { const p = this.worn(s, i); return p && p.q >= q; }).length; },
  setStats(set, q, n) { const b = {}; for (const [need, st] of set.at) if (n >= need) for (const [k, v] of Object.entries(st)) b[k] = this.round(k, (b[k] || 0) + v * this.quals[q].mul); return b; },
  bonus(s) {
    const b = {}, add = o => { for (const [k, v] of Object.entries(o)) b[k] = this.round(k, (b[k] || 0) + v); };
    if (!this.open(s)) return b;
    for (let i = 0; i < 9; i++) { const p = this.worn(s, i); if (p) add(this.flat(this.pieceStats(p, this.enh(s, i), this.temper(s, i)))); }
    for (const set of this.sets) for (let q = 0; q < this.quals.length; q++) add(this.setStats(set, q, this.setCount(s, set, q)));
    return b;
  },
  total(s) { let n = 0; for (let i = 0; i < 9; i++) { const p = this.worn(s, i); if (p) n += this.power(p, this.enh(s, i), this.temper(s, i)); } return n; },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : 0; },
  make(s, slot, q, t) { const v = this.data(s); return { u: ++v.uid, s: slot, q, t }; },
  // a new piece into the mind bag; a full bag smelts it into essence at once
  add(s, p) {
    const v = this.data(s);
    if (v.bag.length >= this.bagMax) { const e = this.smeltValue(p); globalThis.WonderGear.bagAdd(s, this.items.essence, e); return { p, smelt: e }; }
    v.bag.push(p); return { p };
  },
  chestRoll(s, rng = Math.random) {
    const slot = Math.min(8, Math.floor(rng() * 9)), q = rng() < .12 ? 1 : 0;
    return this.add(s, this.make(s, slot, q, this.heroTier(s)));
  },
  better(a, b) { return !b || a.q > b.q || a.q === b.q && a.t > b.t; },
  find(s, u) { const v = this.data(s), i = v.bag.findIndex(p => p.u === u); return i < 0 ? null : { i, p: v.bag[i] }; },
  equipWhy(s, u) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    const f = this.find(s, u); if (!f) return 'Not in the bag.';
    if (f.p.t > this.heroTier(s)) return 'Needs dream tier T' + f.p.t + '.';
    return '';
  },
  equip(s, u) {
    if (this.equipWhy(s, u)) return false;
    const v = this.data(s), f = this.find(s, u), old = v.eq[f.p.s];
    v.bag.splice(f.i, 1); v.eq[f.p.s] = f.p; if (old) v.bag.push(old);
    return true;
  },
  // Quick Equip: the best bag piece of every slot when it beats the worn one
  quick(s) {
    if (!this.open(s)) return 0;
    let n = 0;
    for (let i = 0; i < 9; i++) {
      const best = this.data(s).bag.filter(p => p.s === i && p.t <= this.heroTier(s)).sort((a, b) => b.q - a.q || b.t - a.t)[0];
      if (best && this.better(best, this.worn(s, i)) && this.equip(s, best.u)) n++;
    }
    return n;
  },
  smeltValue(p) { return this.quals[p.q].smelt * p.t; },
  // bag pieces no better than what that slot wears (never the best of a slot when nothing is worn)
  spares(s) {
    const v = this.data(s);
    return v.bag.filter(p => { const w = this.worn(s, p.s); return w && !this.better(p, w); });
  },
  smelt(s, us) {
    const v = this.data(s); let e = 0, n = 0;
    for (const u of us) { const f = this.find(s, u); if (!f) continue; e += this.smeltValue(f.p); v.bag.splice(f.i, 1); n++; }
    if (e) globalThis.WonderGear.bagAdd(s, this.items.essence, e);
    return { n, essence: e };
  },
  enhCost(lv) { return Math.ceil(6 + lv * 1.5); },
  enhWhy(s, i) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    const p = this.worn(s, i); if (!p) return 'Wear a piece in this slot first.';
    const e = this.enh(s, i);
    if (e >= this.quals[p.q].cap) return this.quals[p.q].name + ' pieces stop at +' + this.quals[p.q].cap + '.';
    if (this.have(s, this.items.essence) < this.enhCost(e)) return 'Not enough Dreamlight Essence.';
    return '';
  },
  enhance(s, i, times = 1) {
    let n = 0;
    while (n < times && !this.enhWhy(s, i)) { globalThis.WonderGear.bagTake(s, this.items.essence, this.enhCost(this.enh(s, i))); this.data(s).en[i]++; n++; }
    return n;
  },
  temperCost(lv) { return lv + 1; },
  temperWhy(s, i) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    if (!this.worn(s, i)) return 'Wear a piece in this slot first.';
    const t = this.temper(s, i);
    if (t >= this.temperMax) return 'Fully tempered.';
    if (this.have(s, this.items.flame) < this.temperCost(t)) return 'Not enough Soulfire Stones.';
    return '';
  },
  temperUp(s, i) { if (this.temperWhy(s, i)) return false; globalThis.WonderGear.bagTake(s, this.items.flame, this.temperCost(this.temper(s, i))); this.data(s).tp[i]++; return true; },
  advCost(t) { return { prism: t, gold: 20000 * t }; },
  advWhy(s, i) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    const p = this.worn(s, i); if (!p) return 'Wear a piece in this slot first.';
    if (p.t >= this.heroTier(s)) return p.t >= this.tierMax ? 'Top tier.' : 'Dream tier T' + (p.t + 1) + ' opens at hero Lv. ' + (this.openLv + p.t * this.tierStep) + '.';
    const c = this.advCost(p.t);
    if (this.have(s, this.items.prism) < c.prism) return 'Not enough Dream Prisms.';
    if ((s.gold || 0) < c.gold) return 'Not enough gold.';
    return '';
  },
  advance(s, i) {
    if (this.advWhy(s, i)) return false;
    const p = this.worn(s, i), c = this.advCost(p.t);
    globalThis.WonderGear.bagTake(s, this.items.prism, c.prism); s.gold -= c.gold; p.t++;
    return true;
  },
  // Synthesize: three bag pieces of quality q-1 and one tier (any slots) -> one piece of quality q in the chosen slot
  synthNeed: 3, synthGold: [0, 30000, 80000, 200000],
  synthInputs(s, q, t) { return this.data(s).bag.filter(p => p.q === q - 1 && p.t === t); },
  synthWhy(s, q, t, us) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    if (q < 1 || q >= this.quals.length) return 'Unknown recipe.';
    const ok = us.filter(u => { const f = this.find(s, u); return f && f.p.q === q - 1 && f.p.t === t; });
    if (new Set(ok).size < this.synthNeed) return 'Needs ' + this.synthNeed + ' ' + this.quals[q - 1].name + ' T' + t + ' pieces.';
    if ((s.gold || 0) < this.synthGold[q]) return 'Not enough gold.';
    return '';
  },
  synth(s, q, t, slot, us) {
    us = [...new Set(us)].slice(0, this.synthNeed);
    if (this.synthWhy(s, q, t, us) || !(slot >= 0 && slot < 9)) return null;
    const v = this.data(s);
    for (const u of us) { const f = this.find(s, u); v.bag.splice(f.i, 1); }
    s.gold -= this.synthGold[q];
    const p = this.make(s, slot, q, t); v.bag.push(p); return p;
  },
  synthCount(s, q, t) { return Math.floor(this.synthInputs(s, q, t).length / this.synthNeed); },
  // market
  day(now) { return Math.floor(now / 864e5); },
  bought(s, id, now) { const v = this.peek(s); return v.day === this.day(now) && v.b ? v.b[id] || 0 : 0; },
  buyWhy(s, id, now) {
    const w = this.market.find(x => x.id === id); if (!w) return 'Unknown ware.';
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    if (this.bought(s, id, now) >= w.max) return 'Sold out today.';
    if ((s.pearls || 0) < w.pearls) return 'Not enough Moon Pearls.';
    return '';
  },
  buy(s, id, now = Date.now()) {
    if (this.buyWhy(s, id, now)) return false;
    const w = this.market.find(x => x.id === id), v = this.data(s), d = this.day(now);
    if (v.day !== d) { v.day = d; v.b = {}; }
    s.pearls -= w.pearls; v.b[id] = (v.b[id] || 0) + 1; globalThis.WonderGear.bagAdd(s, w.item, w.n);
    return true;
  },
  slotDue(s, i) {
    if (!this.open(s)) return false;
    const w = this.worn(s, i), t = this.heroTier(s);
    return this.peek(s).bag?.some?.(p => p.s === i && p.t <= t && this.better(p, w)) || !this.enhWhy(s, i) || !this.temperWhy(s, i);
  },
  due(s) { try { if (!this.open(s)) return false; for (let i = 0; i < 9; i++) if (this.slotDue(s, i)) return true; return this.have(s, this.items.chest) > 0; } catch { return false; } },
  validPiece(p) { return p && typeof p === 'object' && Number.isInteger(p.u) && p.u > 0 && Number.isInteger(p.s) && p.s >= 0 && p.s < 9 && Number.isInteger(p.q) && p.q >= 0 && p.q < this.quals.length && Number.isInteger(p.t) && p.t >= 1 && p.t <= this.tierMax; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const arr = (a, f) => a === undefined || Array.isArray(a) && a.length === 9 && a.every(f);
    if (v.bag !== undefined && !(Array.isArray(v.bag) && v.bag.length <= this.bagMax + 9 && v.bag.every(p => this.validPiece(p)))) return false;
    if (!arr(v.eq, (p, i) => p === null || this.validPiece(p) && p.s === i)) return false;
    if (!arr(v.en, n => Number.isInteger(n) && n >= 0 && n <= 100) || !arr(v.tp, n => Number.isInteger(n) && n >= 0 && n <= this.temperMax)) return false;
    if (v.uid !== undefined && !(Number.isInteger(v.uid) && v.uid >= 0)) return false;
    if (v.day !== undefined && !Number.isInteger(v.day)) return false;
    if (v.b !== undefined && !(v.b && typeof v.b === 'object' && !Array.isArray(v.b) && Object.entries(v.b).every(([k, n]) => this.market.some(w => w.id === k) && Number.isInteger(n) && n >= 0 && n <= 99))) return false;
    return true;
  }
};
if (typeof globalThis !== 'undefined') globalThis.Mind = Mind;

// ---------------------------------------------------------------------------------------------------- MIND_UI
// Screen `mind` (light): the goddess with nine slot discs (quality frame, +enhance, red dot), the chosen slot's card,
// tabs Bag / Enhance / Tempering / Advance / Synthesize, and pop-ups Set Overview, Stat Overview, Acquisition (with the
// Moon Pearl market). Before that level the room is a preview: a ribbon says when it opens and every action is disabled.
let mindSel = 0, mindTab = 'bag', mindSynQ = 1, mindSynT = 1, mindSynSlot = 0, mindSynPick = [], mindFrom = 'home';
// slot disc positions on `mind-bg` (% of the stage): four left, four right, one over her head
// (the stage shows the top 1,150 px of the 1024 x 1536 picture; the first seven sit on its painted halos)
const MIND_SPOTS = [[50, 9.1], [20.8, 20.9], [79.2, 20.9], [11, 37.4], [89, 37.4], [11, 55], [89, 55], [13, 73], [87, 73]];
function mindOpen(from) { mindFrom = from || 'home'; go('mind'); }
function mindBack() { go(mindFrom === 'bag' ? 'cityBag' : 'home'); }
function mindIcon(p, slot) {
  const c = Mind.cell[p ? p.s : slot], x = c % 3, y = Math.floor(c / 3);
  return `<i class="mi-ico" style="background-image:url('${artPath('mind-pieces')}');background-position:${x * 50}% ${y * 50}%"></i>`;
}
function mindPearl() { return `<img class="ui-icon" src="${artPath('ui-pearl')}" alt="">`; }
function mindVal(k, v) { return Mind.pct.has(k) ? (+v).toFixed(2).replace(/\.?0+$/, '') + '%' : fmt(v); }
function mindLabel(k) { return (WonderGear.labels && WonderGear.labels[k]) || k; }
function mindRows(o, next) {
  return Object.entries(o).map(([k, v]) => `<li><span>${mindLabel(k)}</span><b>+${mindVal(k, v)}</b>${next && next[k] !== undefined && next[k] !== v ? `<em>▲ ${mindVal(k, next[k])}</em>` : ''}</li>`).join('');
}
function mindQual(q) { const Q = Mind.quals[q]; return `<em class="mi-q" style="--qc:${Q.col}">${Q.name} ${'★'.repeat(Q.stars)}</em>`; }
function mindTile(p, extra = '', on = '') {
  const Q = Mind.quals[p.q];
  return `<button class="mi-tile ${on}" style="--qc:${Q.col}" ${extra}>${denPlain}${mindIcon(p)}<small>T${p.t}</small><b>${'★'.repeat(Q.stars)}</b></button>`;
}
function mindItemTile(id, need) {
  const have = Mind.have(S, id);
  return `<span class="mi-cost${need && have < need ? ' low' : ''}" onclick="bagOpen('i:${id}')">${bagIcon(id)}<small><b>${fmt(have)}</b>${need ? '/' + fmt(need) : ''}</small></span>`;
}
function showMind() {
  const open = Mind.open(S), lv = Mind.lv(S), v = Mind.peek(S), i = mindSel, p = Mind.worn(S, i), slot = Mind.slots[i];
  const discs = Mind.slots.map((sl, k) => {
    const w = Mind.worn(S, k), [x, y] = MIND_SPOTS[k];
    return `<button class="mi-slot${k === i ? ' on' : ''}${w ? '' : ' empty'}" style="left:${x}%;top:${y}%;--qc:${w ? Mind.quals[w.q].col : '#b9c3dc'}" onclick="mindSel=${k};showMind()" aria-label="${esc(sl.name)}">${denPlain}${mindIcon(w, k)}${w ? `<small>+${Mind.enh(S, k)}</small>` : '<small>' + (k + 1) + '</small>'}${Mind.slotDue(S, k) ? '<i class="mi-dot"></i>' : ''}</button>`;
  }).join('');
  const tabs = [['bag', 'Bag'], ['enh', 'Enhance'], ['tmp', 'Tempering'], ['adv', 'Advance'], ['syn', 'Synthesize']]
    .map(([k, n]) => `<button class="${mindTab === k ? 'on' : ''}" onclick="mindTab='${k}';showMind()">${denPlain}${n}</button>`).join('');
  $('#main').innerHTML = `<section class="mi-room">
    <div class="mi-top"><button class="mi-back" data-back aria-label="Back" onclick="mindBack()">‹</button><h2>Dreamlight</h2>
      <span class="mi-pow">⚔ ${fmt(wgCP(Mind.bonus(S)))}</span><div class="mi-wallet">${mindItemTile(Mind.items.essence)}<span class="mi-cost">${mindPearl()}<small><b>${fmt(S.pearls || 0)}</b></small></span></div></div>
    <div class="mi-stage" style="--mi-bg:url('${artPath('mind-bg')}')">${discs}
      ${open ? '' : `<div class="mi-lock"><b>Opens at hero Lv. ${Mind.openLv}</b><small>You are Lv. ${lv}. A new dream tier every ${Mind.tierStep} levels after that.</small></div>`}
      <div class="mi-side"><button onclick="mindStatsPop()">${denPlain}Stat Overview</button><button onclick="mindSetsPop()">${denPlain}Sets</button><button onclick="mindGetPop()">${denPlain}Acquisition</button></div>
      <div class="mi-tier">Dream tier <b>T${Mind.heroTier(S)}</b></div>
    </div>
    <div class="mi-tabs">${tabs}</div>
    <div class="mi-body">${mindBody(i, p, slot, open)}</div>
  </section>`;
}
function mindHead(i, p, slot) {
  return `<div class="mi-head">${p ? mindTile(p, `onclick="mindCard(-1,${i})"`) : `<span class="mi-tile empty">${mindIcon(null, i)}</span>`}
    <div><b>${esc(slot.name)}</b><small>Slot ${i + 1} · ${i < 6 ? 'Dawnmind' : 'Reverie'} set</small>${p ? mindQual(p.q) + `<small>T${p.t} · Power ${fmt(wgCP(Mind.flat(Mind.pieceStats(p, Mind.enh(S, i), Mind.temper(S, i)))))}</small>` : '<small>Nothing worn</small>'}</div></div>`;
}
function mindBody(i, p, slot, open) {
  if (mindTab === 'bag') {
    const bag = (Mind.peek(S).bag || []).slice().sort((a, b) => (b.s === i) - (a.s === i) || b.q - a.q || b.t - a.t || a.s - b.s);
    const tiles = bag.map(x => mindTile(x, `onclick="mindCard(${x.u},-1)"`, x.s === i ? 'mine' : '')).join('');
    return `${mindHead(i, p, slot)}<div class="mi-acts"><button class="mi-gold" ${open ? '' : 'disabled'} onclick="mindQuick()">${denPlain}Quick Equip</button><button class="mi-lilac" ${open && Mind.spares(S).length ? '' : 'disabled'} onclick="mindSmeltPop()">${denPlain}Smelt</button><span>${bag.length}/${Mind.bagMax}</span></div>
      <div class="mi-grid">${tiles || '<p class="mi-note">No dream pieces yet. Open a Dream Reliquary (guardians, the Moon Pearl market in Acquisition).</p>'}</div>`;
  }
  if (mindTab === 'enh') {
    const e = Mind.enh(S, i), why = Mind.enhWhy(S, i), st = p ? Mind.pieceStats(p, e, Mind.temper(S, i)) : null, nx = p ? Mind.pieceStats(p, e + 1, Mind.temper(S, i)) : null;
    return `${mindHead(i, p, slot)}<p class="mi-lvl">Slot enhance <b>+${e}</b>${p ? ' / +' + Mind.quals[p.q].cap : ''} <small>(stays in the slot when the piece changes)</small></p>
      ${p ? `<ul class="mi-stats">${mindRows(st.base, why ? null : nx.base)}</ul>` : ''}
      <div class="mi-acts">${mindItemTile(Mind.items.essence, Mind.enhCost(e))}<button class="mi-gold" ${why ? 'disabled' : ''} onclick="mindEnh(${i},1)">${denPlain}Enhance</button><button class="mi-lilac" ${why ? 'disabled' : ''} onclick="mindEnh(${i},10)">${denPlain}×10</button></div>${why ? `<p class="mi-why">${why}</p>` : ''}`;
  }
  if (mindTab === 'tmp') {
    const t = Mind.temper(S, i), why = Mind.temperWhy(S, i), e = Mind.enh(S, i), st = p ? Mind.flat(Mind.pieceStats(p, e, t)) : null, nx = p ? Mind.flat(Mind.pieceStats(p, e, t + 1)) : null;
    return `${mindHead(i, p, slot)}<p class="mi-lvl">Tempering <b>${t}/${Mind.temperMax}</b> <small>each level +${Mind.temperStep * 100}% of the piece's base and Star Line</small></p>
      ${p ? `<ul class="mi-stats">${mindRows(st, why ? null : nx)}</ul>` : ''}
      <div class="mi-acts">${mindItemTile(Mind.items.flame, Mind.temperCost(t))}<button class="mi-gold" ${why ? 'disabled' : ''} onclick="mindTemper(${i})">${denPlain}Temper</button></div>${why ? `<p class="mi-why">${why}</p>` : ''}`;
  }
  if (mindTab === 'adv') {
    const why = Mind.advWhy(S, i), c = p ? Mind.advCost(p.t) : null, e = Mind.enh(S, i), t = Mind.temper(S, i);
    const st = p ? Mind.flat(Mind.pieceStats(p, e, t)) : null, nx = p ? Mind.flat(Mind.pieceStats({ ...p, t: p.t + 1 }, e, t)) : null;
    return `${mindHead(i, p, slot)}<p class="mi-lvl">${p ? `T${p.t} → <b>T${Math.min(Mind.tierMax, p.t + 1)}</b>` : 'Advance'} <small>up to your dream tier T${Mind.heroTier(S)}; enhance and tempering stay</small></p>
      ${p ? `<ul class="mi-stats">${mindRows(st, why ? null : nx)}</ul>` : ''}
      ${c ? `<div class="mi-acts">${mindItemTile(Mind.items.prism, c.prism)}<span class="mi-cost">${uiIcon('gold')}<small><b>${fmt(c.gold)}</b></small></span><button class="mi-gold" ${why ? 'disabled' : ''} onclick="mindAdv(${i})">${denPlain}Advance</button></div>` : ''}${why ? `<p class="mi-why">${why}</p>` : ''}`;
  }
  // Synthesize
  const q = mindSynQ, t = mindSynT, ins = Mind.synthInputs(S, q, t), pick = mindSynPick.filter(u => ins.some(x => x.u === u));
  mindSynPick = pick;
  const qs = Mind.quals.slice(1).map((Q, k) => `<button class="${q === k + 1 ? 'on' : ''}" style="--qc:${Q.col}" onclick="mindSynQ=${k + 1};mindSynPick=[];showMind()">${denPlain}${Q.name}${Mind.synthCount(S, k + 1, t) ? '<i class="mi-dot"></i>' : ''}</button>`).join('');
  const ts = Array.from({ length: Mind.heroTier(S) }, (_, k) => `<button class="${t === k + 1 ? 'on' : ''}" onclick="mindSynT=${k + 1};mindSynPick=[];showMind()">${denPlain}T${k + 1}</button>`).join('');
  const places = [0, 1, 2].map(k => { const x = ins.find(y => y.u === pick[k]); return x ? mindTile(x, `onclick="mindSynPick.splice(${k},1);showMind()"`) : `<span class="mi-place">+</span>`; }).join('');
  const slotsRow = Mind.slots.map((sl, k) => `<button class="mi-sl${k === mindSynSlot ? ' on' : ''}" onclick="mindSynSlot=${k};showMind()" title="${esc(sl.name)}">${denPlain}${mindIcon(null, k)}<small>${ins.filter(x => x.s === k).length}</small></button>`).join('');
  const why = Mind.synthWhy(S, q, t, pick);
  return `<div class="mi-syn"><div class="mi-qs">${qs}</div><div class="mi-ts">${ts}</div>
    <p class="mi-lvl">${Mind.synthNeed} × ${Mind.quals[q - 1].name} T${t} (any slots) → 1 × <b>${Mind.quals[q].name} T${t}</b> · 100% success</p>
    <div class="mi-places">${places}<b>→</b>${mindTile({ s: mindSynSlot, q, t })}</div>
    <p class="mi-lvl"><small>Choose the slot to make (bag pieces of the input quality per slot):</small></p><div class="mi-slots">${slotsRow}</div>
    <div class="mi-acts"><button class="mi-lilac" ${ins.length ? '' : 'disabled'} onclick="mindSynAdd()">${denPlain}Add</button><span class="mi-cost">${uiIcon('gold')}<small><b>${fmt(Mind.synthGold[q])}</b></small></span><button class="mi-gold" ${why ? 'disabled' : ''} onclick="mindSynGo()">${denPlain}Synthesize</button></div>${why && pick.length ? `<p class="mi-why">${why}</p>` : ''}</div>`;
}
function mindPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'mi-pop'); }
// piece card: u = bag uid, or slot index for the worn piece
function mindCard(u, slot) {
  const worn = u < 0, p = worn ? Mind.worn(S, slot) : (Mind.peek(S).bag || []).find(x => x.u === u);
  if (!p) return;
  const e = worn ? Mind.enh(S, slot) : Mind.enh(S, p.s), t = worn ? Mind.temper(S, slot) : Mind.temper(S, p.s), st = Mind.pieceStats(p, e, t), sl = Mind.slots[p.s];
  const w = Mind.worn(S, p.s), why = worn ? '' : Mind.equipWhy(S, u);
  mindPop(`<div class="mi-card" style="--qc:${Mind.quals[p.q].col}"><div class="mi-chead">${mindTile(p)}<div><b>${esc(sl.name)}</b>${mindQual(p.q)}<small>Tier ${p.t} · Dream Slot ${p.s + 1} · Power ${fmt(wgCP(Mind.flat(Mind.pieceStats(p, e, t))))}</small></div></div>
    <h4>Base Stats</h4><ul class="mi-stats">${mindRows(st.base)}</ul><h4>Star Line</h4><ul class="mi-stats pf">${mindRows(st.perfect)}</ul>
    <p class="mi-note">Slot enhance +${e} and Tempering ${t} are counted (they belong to the slot).</p>
    ${worn ? '' : `${w ? `<p class="mi-note">Worn now: ${Mind.quals[w.q].name} T${w.t} · Power ${fmt(wgCP(Mind.flat(Mind.pieceStats(w, e, t))))}</p>` : ''}<div class="mi-acts"><button class="mi-gold" ${why ? 'disabled' : ''} onclick="mindEquip(${u})">${denPlain}Equip</button><button class="mi-lilac" onclick="mindSmeltOne(${u})">${denPlain}Smelt · +${Mind.smeltValue(p)}</button></div>${why ? `<p class="mi-why">${why}</p>` : ''}`}</div>`);
}
function mindEquip(u) { if (Mind.equip(S, u)) { save(); modal(); mindSel = Mind.worn(S, mindSel)?.u === u ? mindSel : Mind.slots.findIndex((_, k) => Mind.worn(S, k)?.u === u); showMind(); toast('Equipped'); } }
function mindQuick() { const n = Mind.quick(S); save(); showMind(); toast(n ? n + ' pieces equipped' : 'Nothing better in the bag'); }
function mindSmeltOne(u) { const r = Mind.smelt(S, [u]); save(); modal(); showMind(); toast('+' + r.essence + ' Dreamlight Essence'); }
function mindSmeltPop() {
  const sp = Mind.spares(S), e = sp.reduce((a, p) => a + Mind.smeltValue(p), 0);
  mindPop(`<div class="mi-card"><h3>Smelt</h3><p class="mi-note">Pieces no better than what their slot wears.</p><div class="mi-grid">${sp.map(p => mindTile(p)).join('')}</div>
    <div class="mi-acts"><span>${bagIcon(Mind.items.essence)} +${fmt(e)} Dreamlight Essence</span><button class="mi-gold" onclick="mindSmeltAll()">${denPlain}Smelt ${sp.length}</button></div></div>`);
}
function mindSmeltAll() { const r = Mind.smelt(S, Mind.spares(S).map(p => p.u)); save(); modal(); showMind(); toast(r.n + ' smelted · +' + r.essence + ' Dreamlight Essence'); }
function mindEnh(i, n) { const k = Mind.enhance(S, i, n); if (!k) return toast(Mind.enhWhy(S, i)); save(); showMind(); toast('+' + k + ' · slot +' + Mind.enh(S, i)); }
function mindTemper(i) { if (!Mind.temperUp(S, i)) return toast(Mind.temperWhy(S, i)); save(); showMind(); toast('Tempering ' + Mind.temper(S, i)); }
function mindAdv(i) {
  if (!Mind.advance(S, i)) return toast(Mind.advWhy(S, i));
  save(); showMind();
  resultShow({ title: 'Advanced!', kicker: esc(Mind.slots[i].name) + ' · T' + Mind.worn(S, i).t, win: true, body: `<div class="mi-won">${mindTile(Mind.worn(S, i))}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function mindSynAdd() { const ins = Mind.synthInputs(S, mindSynQ, mindSynT).sort((a, b) => (a.s === mindSynSlot) - (b.s === mindSynSlot)); mindSynPick = ins.slice(0, Mind.synthNeed).map(p => p.u); showMind(); }
function mindSynGo() {
  const p = Mind.synth(S, mindSynQ, mindSynT, mindSynSlot, mindSynPick);
  if (!p) return toast(Mind.synthWhy(S, mindSynQ, mindSynT, mindSynPick));
  mindSynPick = []; save(); showMind();
  resultShow({ title: 'Synthesized!', kicker: Mind.quals[p.q].name + ' ' + esc(Mind.slots[p.s].name) + ' · T' + p.t, win: true, body: `<div class="mi-won">${mindTile(p)}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function mindStatsPop() {
  const b = Mind.bonus(S);
  mindPop(`<div class="mi-card"><h3>Stat Overview</h3><p class="mi-note">Power ${fmt(wgCP(Mind.bonus(S)))} from worn pieces${Mind.open(S) ? '' : ' (counts from hero Lv. ' + Mind.openLv + ')'}.</p><ul class="mi-stats">${mindRows(b) || '<li><span>Nothing yet</span></li>'}</ul></div>`);
}
function mindSetsPop(q = 0) {
  const qs = Mind.quals.map((Q, k) => `<button class="${k === q ? 'on' : ''}" style="--qc:${Q.col}" onclick="mindSetsPop(${k})">${denPlain}${Q.name}</button>`).join('');
  const sets = Mind.sets.map(set => {
    const n = Mind.setCount(S, set, q);
    return `<div class="mi-set"><b>${set.name} <small>${n}/${set.slots.length} · slots ${set.slots[0] + 1}-${set.slots[set.slots.length - 1] + 1}</small></b>${set.at.map(([need, st]) => `<p class="${n >= need ? 'on' : ''}"><em>${need} pieces</em>${Object.entries(st).map(([k, v]) => mindLabel(k) + ' +' + mindVal(k, Mind.round(k, v * Mind.quals[q].mul))).join(' · ')}</p>`).join('')}</div>`;
  }).join('');
  mindPop(`<div class="mi-card"><h3>Dream Sets</h3><div class="mi-qs">${qs}</div><p class="mi-note">A worn piece of this quality or finer counts. Every quality's set bonus adds up.</p>${sets}</div>`);
}
function mindGetPop() {
  const now = Date.now();
  const rows = Mind.market.map(w => { const it = WonderGear.bagItemById[w.item], why = Mind.buyWhy(S, w.id, now);
    return `<div class="mi-ware">${bagIcon(w.item)}<span><b>${esc(it.name)} ×${w.n}</b><small>${Mind.bought(S, w.id, now)}/${w.max} today</small></span><button class="mi-gold" ${why ? 'disabled' : ''} title="${esc(why)}" onclick="mindBuy('${w.id}')">${denPlain}${mindPearl()}${fmt(w.pearls)}</button></div>`; }).join('');
  mindPop(`<div class="mi-card"><h3>Acquisition</h3><p class="mi-note">Dream Reliquaries (one Orange piece, 12% a 2-Star Red) drop from dungeon guardians; Smelt gives Dreamlight Essence. Moon Pearl market (resets 00:00 UTC):</p>${rows}
    <div class="mi-acts">${mindItemTile(Mind.items.chest)}<button class="mi-gold" ${Mind.have(S, Mind.items.chest) ? '' : 'disabled'} onclick="mindOpenChests()">${denPlain}Open Reliquaries</button></div></div>`);
}
function mindBuy(id) { if (!Mind.buy(S, id)) return toast(Mind.buyWhy(S, id, Date.now())); save(); mindGetPop(); toast('Bought'); }
function mindOpenChests() {
  const n = Mind.have(S, Mind.items.chest); if (!n) return;
  const got = []; let ess = 0;
  for (let k = 0; k < n; k++) { WonderGear.bagTake(S, Mind.items.chest, 1); const r = Mind.chestRoll(S); if (r.smelt) ess += r.smelt; else got.push(r.p); }
  save(); modal(); showMind();
  resultShow({ title: 'Reliquaries opened', kicker: n + ' × Dream Reliquary', win: true, body: `<div class="mi-grid won">${got.map(p => mindTile(p)).join('')}</div>${ess ? `<p class="mi-note">Bag full: +${ess} Dreamlight Essence</p>` : ''}`, buttons: [['Confirm', 'gold', '']] });
}

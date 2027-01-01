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
  temperMax: 10, temperStep: .05, // every tenth slot level makes the whole piece 5% stronger (once Tempering, with a stone of its own)
  sets: [
    { id: 'dawn', name: 'Dawnmind', slots: [0, 1, 2, 3, 4, 5], at: [[2, { penetrationPercent: 1.23 }], [4, { attackPercent: .72 }], [6, { penetrationPercent: 1.71 }]] },
    { id: 'rev', name: 'Reverie', slots: [6, 7, 8], at: [[2, { healthPercent: .9 }], [3, { damageBonus: 1.2 }]] }
  ],
  items: { essence: 'mindEssence', chest: 'mindChest' },   // ONE stone since 2027-01-01; Soulfire Stones and Dream Prisms became essence (bagGone in gear-data.js)
  // sold for Moon Pearls at the Ram's Cloud (SHOPS.dream), daily limits, 00:00 UTC
  market: [
    { id: 'c', item: 'mindChest', n: 1, pearls: 3000, max: 2 },
    { id: 'e', item: 'mindEssence', n: 50, pearls: 640, max: 9 }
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
  temper(s, i, e = this.enh(s, i)) { const a = this.peek(s).tp; return Math.max(Array.isArray(a) ? a[i] || 0 : 0, Math.min(this.temperMax, Math.floor(e / 10))); },   // grows with the slot level; what an older save tempered stays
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
  advCost(t) { return { essence: 80 * t, gold: 20000 * t }; },
  advWhy(s, i) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    const p = this.worn(s, i); if (!p) return 'Wear a piece in this slot first.';
    if (p.t >= this.heroTier(s)) return p.t >= this.tierMax ? 'Top tier.' : 'Dream tier T' + (p.t + 1) + ' opens at hero Lv. ' + (this.openLv + p.t * this.tierStep) + '.';
    const c = this.advCost(p.t);
    if (this.have(s, this.items.essence) < c.essence) return 'Not enough Dreamlight Essence.';
    if ((s.gold || 0) < c.gold) return 'Not enough gold.';
    return '';
  },
  advance(s, i) {
    if (this.advWhy(s, i)) return false;
    const p = this.worn(s, i), c = this.advCost(p.t);
    globalThis.WonderGear.bagTake(s, this.items.essence, c.essence); s.gold -= c.gold; p.t++;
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
  // ---- what the one button does (2027-01-01; user: "I only knew that a mark means tap and improve"): nothing of it needs a choice
  weakest(s) { return Array.from({ length: 9 }, (_, i) => i).sort((a, b) => { const x = this.worn(s, a), y = this.worn(s, b); return (x ? x.q * 99 + x.t : -1) - (y ? y.q * 99 + y.t : -1); })[0]; },
  // spare pieces three of a kind, as {q, t, n, us, slot}: only where the finer piece beats the weakest worn one
  groups(s) {
    const i = this.weakest(s), w = this.worn(s, i), m = {}, ht = this.heroTier(s);
    for (const p of this.spares(s)) { if (p.q + 1 >= this.quals.length || p.t > ht || !this.better({ q: p.q + 1, t: p.t }, w)) continue; const g = m[p.q + '-' + p.t] ||= { q: p.q, t: p.t, us: [], slot: i }; g.us.push(p.u); }
    return Object.values(m).map(g => ({ ...g, n: g.us.length })).sort((a, b) => b.q - a.q || b.t - a.t);
  },
  joinable(s, g) { return g.n >= this.synthNeed && (s.gold || 0) >= this.synthGold[g.q + 1]; },
  join(s, g) { const p = this.joinable(s, g) && this.synth(s, g.q + 1, g.t, g.slot, g.us); if (!p) return null; this.equip(s, p.u); return p; },
  useless(s) { const keep = new Set(this.groups(s).flatMap(g => g.us)); return this.spares(s).filter(p => !keep.has(p.u)); },   // can never help any more: becomes essence
  // the next step of a slot: 'adv' (a higher tier is open) or 'enh'
  next(s, i) { const p = this.worn(s, i); return !p ? '' : p.t < this.heroTier(s) ? 'adv' : 'enh'; },
  stepWhy(s, i) { return this.next(s, i) === 'adv' ? this.advWhy(s, i) : this.enhWhy(s, i); },
  step(s, i) { return this.next(s, i) === 'adv' ? this.advance(s, i) : this.enhance(s, i) > 0; },
  openChests(s, rng = Math.random) { const n = this.have(s, this.items.chest), got = []; for (let k = 0; k < n; k++) { globalThis.WonderGear.bagTake(s, this.items.chest, 1); got.push(this.chestRoll(s, rng).p); } return got; },
  // wear what is better, join spares in threes, the useless rest becomes essence, then raise the lowest slot again and again
  tidy(s) { let n = this.quick(s); for (let k = 0; k < 200; k++) { const g = this.groups(s).find(g => this.joinable(s, g)); if (!g || !this.join(s, g)) break; n++; } const u = this.useless(s); if (u.length) this.smelt(s, u.map(p => p.u)); return n; },
  all(s) {
    if (!this.open(s)) return 0;
    let n = this.openChests(s).length + this.tidy(s);
    for (let k = 0; k < 900; k++) { const l = Array.from({ length: 9 }, (_, i) => i).filter(i => this.worn(s, i) && !this.stepWhy(s, i)).sort((a, b) => (this.next(s, a) === 'adv' ? -1 : this.enh(s, a)) - (this.next(s, b) === 'adv' ? -1 : this.enh(s, b))); if (!l.length || !this.step(s, l[0])) break; n++; }
    return n;
  },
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
  slotDue(s, i) { return this.open(s) && (this.worn(s, i) ? !this.stepWhy(s, i) : false) || this.open(s) && !!this.peek(s).bag?.some?.(p => p.s === i && p.t <= this.heroTier(s) && this.better(p, this.worn(s, i))); },
  due(s) { try { if (!this.open(s)) return false; for (let i = 0; i < 9; i++) if (this.slotDue(s, i)) return true; return this.have(s, this.items.chest) > 0 || this.groups(s).some(g => this.joinable(s, g)); } catch { return false; } },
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
// Dreamlight, one page (2027-01-01, after the user's photos of the reference's twelve star signs with bag, synthesize, enhance, smelt, set and stones: "too many tabs"). The goddess of dreams is the page, her nine things
// stand left and right of her, always at the same place. The chosen one is raised with the one button; "Raise all" opens what came, wears the best, joins spares in threes, turns the rest into essence and raises everything.
let mindSel = 0, mindFrom = 'home';
function mindOpen(from) { mindFrom = from || 'home'; go('mind'); }
function mindBack() { go(mindFrom === 'bag' ? 'cityBag' : 'home'); }
function mindIcon(p, slot) {
  const c = Mind.cell[p ? p.s : slot], x = c % 3, y = Math.floor(c / 3);
  return `<i class="mi-ico" style="background-image:url('${artPath('mind-pieces')}');background-position:${x * 50}% ${y * 50}%"></i>`;
}
const mindSq = (p, extra = '', cls = '') => `<span class="twg-t ${cls}" style="--rarity:${Mind.quals[p.q].col}">${mindIcon(p)}<b class="t">T${p.t}</b>${starPips(Mind.quals[p.q].stars)}${extra}</span>`;
const mindStat = i => Mind.worn(S, i) ? Mind.flat(Mind.pieceStats(Mind.worn(S, i), Mind.enh(S, i), Mind.temper(S, i))) : {};
function showMind() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const open = Mind.open(S), i = mindSel, p = Mind.worn(S, i), e = Mind.enh(S, i), name = Mind.slots[i].name, kind = Mind.next(S, i), why = p ? Mind.stepWhy(S, i) : '', chests = Mind.have(S, Mind.items.chest), ess = Mind.have(S, Mind.items.essence);
  const rail = Mind.slots.map((sl, k) => { const w = Mind.worn(S, k), due = Mind.slotDue(S, k);
    return `<button class="twg-t frg-t ${k === i ? 'on' : ''}${w ? '' : ' none'}" style="--rarity:${w ? Mind.quals[w.q].col : '#8d86b8'}" aria-label="${esc(sl.name)}" aria-pressed="${k === i}"${due ? ' data-mk="1"' : ''} onclick="mindSel=${k};showMind()">${denPlain}${mindIcon(w, k)}${w ? `<b class="t">T${w.t}</b>` + starPips(Mind.quals[w.q].stars) : ''}<em class="${due ? 'ok' : ''}">${w ? '+' + Mind.enh(S, k) : 'Empty'}</em></button>`; });
  const any = open && Mind.due(S), more = `<button class="gml-2" ${any ? '' : 'disabled'} onclick="mindAll()">${denPlain}<span>Raise all</span></button>`;
  let frame;
  if (!open) frame = [`<h2 class="frg-h">Opens at <b>Lv. ${Mind.openLv}</b>${Mind.rankOpen(S) ? '' : ` and <b>R${Mind.rankNeed}</b>`}</h2>`, `<p class="frg-why"><span>Nine things of a dream, each makes you stronger.</span></p>`];
  else if (!p) frame = [`<h2 class="frg-h">${esc(name)} <b>Empty</b></h2>`, `<div class="gml-go frg-go"><span class="frg-c"></span>${chests ? fgPlay('Open ' + chests, 'mindOpenChests()') : Mind.slotDue(S, i) ? fgPlay('Wear', 'mindWear()') : fgPlay('Get one', `bagOpen('i:${Mind.items.chest}')`)}<span class="frg-r">${more}</span></div>`, `<p class="frg-why"><span>It lies in a Dream Reliquary.</span></p>`];
  else {
    const adv = kind === 'adv', c = adv ? Mind.advCost(p.t) : { essence: Mind.enhCost(e) }, top = !adv && e >= Mind.quals[p.q].cap, now = mindStat(i), next = adv ? Mind.flat(Mind.pieceStats({ ...p, t: p.t + 1 }, e, Mind.temper(S, i))) : Mind.flat(Mind.pieceStats(p, e + 1, Mind.temper(S, i, e + 1)));
    frame = [`<h2 class="frg-h">${adv ? fgStep(esc(name), 'T' + p.t, 'T' + (p.t + 1)) : fgStep(esc(name), '+' + e, top ? '' : '+' + (e + 1))}</h2>`, `<div class="frg-st">${top ? '' : fgRows(now, next)}</div>`,
      `<div class="gml-go frg-go"><span class="frg-c">${top ? '' : fgStone(Mind.items.essence, ess, c.essence) + (c.gold ? fgCost(uiIcon('gold'), S.gold || 0, c.gold) : '')}</span>${fgPlay(adv ? 'Tier-up' : 'Raise', 'mindUpgrade()', !!why)}<span class="frg-r">${more}</span></div>`,
      top ? `<p class="frg-why"><span>As high as a ${Mind.quals[p.q].name} piece goes. A finer one goes on.</span></p>` : why ? whyGet(why, /gold/.test(why) ? 'gold' : Mind.items.essence, 'frg-why') : ''];
  }
  const bar = [['Dreams', 'showMind()', 'w:crown', 1], ['Reliquary', 'mindBoxPop()', 'forge-mindChest', 0, chests], ['Sets', 'mindSetsPop()', 'w:star'], ['Cloud', "storeOpen('dream')", 'forge-mindEssence'], ['Rules', 'mindRules()', 'w:scroll']];
  fgRoom({ id: 'drm', title: 'Dreamlight', bg: 'mind-bg', back: 'mindBack()', mid: '', rail, frame,
    bar: bar.map(([t, f, pic, on, n]) => `<button class="${on ? 'on' : ''}"${n ? ' data-mk="1"' : ''} onclick="${f}">${denPlain}${pic.startsWith('w:') ? `<i>${wico(pic.slice(2))}</i>` : artImage(pic, '')}<span>${t}</span></button>`).join('') });
}
function mindUpgrade() { const i = mindSel; fgDo(() => Mind.step(S, i), showMind, () => mindStat(i), 'star'); }
function mindWear() { fgDo(() => Mind.quick(S) > 0, showMind, null, 'star'); }
function mindAll() { fgDo(() => Mind.all(S) > 0, showMind, null, 'star'); }
// What lies in the reliquaries is worn at once where it is better; the rest waits for two of its kind
function mindOpenChests() {
  if (!Mind.have(S, Mind.items.chest)) return; const got = Mind.openChests(S); if (Mind.open(S)) Mind.tidy(S); save(); document.querySelector('#modal')?.close?.(); if (screen === 'mind') showMind();
  resultShow({ title: 'Dreams!', kicker: got.length + ' × Dream Reliquary', win: true, body: `<div class="mi-won">${got.slice(0, 30).map(p => mindSq(p)).join('')}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function mindBoxPop() {
  const n = Mind.have(S, Mind.items.chest), g = Mind.open(S) ? Mind.groups(S) : [];
  popup(`<h3>Dream Reliquary</h3><div class="mi-box"><span class="twg-t big" style="--rarity:#f0a23e">${bagIcon(Mind.items.chest)}<u>${n}</u></span><p>One dream piece in each.</p>${n ? `<button class="den-gold" data-mk="1" onclick="mindOpenChests()">${denPlain}Open ${n}</button>` : `<button class="den-gold" onclick="bagOpen('i:${Mind.items.chest}')">${denPlain}Get more</button>`}</div>
    ${g.length ? `<div class="mi-wait"><p>Three alike become one finer:</p>${g.map(x => `<span>${mindSq({ s: x.slot, q: x.q, t: x.t })}<b>${x.n}/${Mind.synthNeed}</b></span>`).join('')}</div>` : ''}`);
}
function mindSetsPop() {
  const val = (k, v) => (WonderGear.labels[k] || k) + ' +' + (Math.round(v * 100) / 100) + '%';
  popup(`<h3>Dream Sets</h3>${Mind.sets.map(set => { const n = set.slots.filter(i => Mind.worn(S, i)).length;
    return `<div class="mi-set"><p class="mi-seth"><b>${set.name}</b><em>${n}/${set.slots.length}</em></p><p class="mi-setp">${set.slots.map(i => { const w = Mind.worn(S, i); return `<span class="twg-t${w ? '' : ' none'}" style="--rarity:${w ? Mind.quals[w.q].col : '#a9a3c9'}">${mindIcon(null, i)}</span>`; }).join('')}</p>${set.at.map(([need, st]) => { const m = Mind.quals.reduce((a, Q, q) => a + (Mind.setCount(S, set, q) >= need ? Q.mul : 0), 0); return `<p class="mi-setl${m ? ' on' : ''}"><em>${need}</em><span>${Object.entries(st).map(([k, v]) => val(k, v * (m || 1))).join(', ')}</span></p>`; }).join('')}</div>`; }).join('')}`);
}
function mindRules() {
  howPop('Dreamlight', [[`<i class="drm-b">${bagIcon(Mind.items.chest)}</i>`, 'Open a reliquary', 'Each holds one of her nine things. The better one is worn at once.'], [`<i class="drm-b">${bagIcon(Mind.items.essence)}</i>`, 'Raise it', 'One stone for everything. Levels stay when a finer piece comes.'], [`<i class="drm-b">${mindIcon(null, 8)}</i>`, 'Three become one', 'Spare pieces join by themselves into a finer one.']], `A new tier every ${Mind.tierStep} levels.`);
}

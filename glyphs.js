'use strict';
// Elder Glyphs (2026-12-18): our own take on the reference's "Ancient Will" (user photos: an altar with four token slots and a centre
// skill, "Equip 4 pieces of 4-Star Purple tokens to activate", Skill use 0/2 + Skill Expansion, Smelt / Advance / Enhance, Will Essence
// per token kind, Faith Temple with three orbs and a prize list, and the "Fallen God Wars" zone of the day, Monday to Sunday). Our names,
// art and numbers; the sky / garden / light theme. Rules first (pure), UI below GLYPHS_UI. Opens at hero Lv. `openLv` 950.
// Twelve glyph kinds in three grades: Primordial (dew frost bloom storm ember gale: from the Elder Isles and the Wishing Oak), Demigod
// (moon star sky: Wishing Oak only) and Supreme (Dawnwyrm, Wisp, Halo: Prism Orb only). A glyph piece {u, k kind, s slot 0-3, q quality 0-3,
// st stars 1-5, t tier} sits in its slot on the altar (Crown, Ring, Codex, Talisman). Four pieces of ONE kind light that kind's skill;
// its level 1-12 comes from the weakest piece (Purple 4★ = Lv. 1 ... Red 5★ = Lv. 12) and is kept for good (`sk`). Up to `useBase`
// 2 skills are in use (`use`), a third once three skills reached Lv. 6. Enhance belongs to the SLOT (Glyph Dust; Skyshards = 100 dust).
// Optional save `S.glyph {bag[], eq[4], en[4], uid, dust, sk{}, use[], es{}, isl{d,n}, cl}` (`Glyphs.valid`). Placeholders.
const Glyphs = {
  openLv: 950, tierStep: 50, tierMax: 12, bagMax: 100, twMax: 200, tuDust: 400, useBase: 2, useMore: 3, moreAt: 6, moreNeed: 3, starMax: 5, essMax: 10, shardDust: 100,
  grades: [{ id: 'pri', name: 'Primordial', mul: 1 }, { id: 'demi', name: 'Demigod', mul: 1.5 }, { id: 'sup', name: 'Supreme', mul: 2.2 }],
  // kind: emblem cell in glyph-emblems (4 x 3), grade, colour, kind of essence stats, skill [name, stat, per level]
  kinds: [
    { id: 'dew', name: 'Dew', g: 0, cell: 0, col: '#2bb5a8', def: true, skill: ['Tidewell Grace', 'healthPercent', .3],
      ess: { health: 110000, defense: 2500, elementalDefense: 2000, healthPercent: 1.5, defensePercent: 3 } },
    { id: 'frost', name: 'Frost', g: 0, cell: 1, col: '#5b9be0', def: true, skill: ['Rimeguard', 'damageReduction', .2],
      ess: { health: 120000, dodge: .75, critResistance: 1.25, healthPercent: 1.5, defensePercent: 3 } },
    { id: 'bloom', name: 'Bloom', g: 0, cell: 2, col: '#5fb04a', def: true, skill: ['Petal Ward', 'elementalDefensePercent', .4],
      ess: { health: 120000, critResistance: .75, elementalDefense: 2500, healthPercent: 1.5, elementalDefensePercent: 3 } },
    { id: 'storm', name: 'Storm', g: 0, cell: 3, col: '#8a5ad8', skill: ['Thunderquill', 'crit', .2],
      ess: { attack: 6000, accuracy: .75, crit: 1.25, attackPercent: 1.5, elementalAttackPercent: 3 } },
    { id: 'ember', name: 'Ember', g: 0, cell: 4, col: '#e8702a', skill: ['Cinder Surge', 'elementalAttackPercent', .4],
      ess: { attack: 6000, critResistance: .75, elementalAttack: 2500, attackPercent: 1.5, penetrationPercent: 3 } },
    { id: 'gale', name: 'Gale', g: 0, cell: 5, col: '#3fa7d8', skill: ['Skyrend Gust', 'penetrationPercent', .4],
      ess: { attack: 5500, penetration: 2500, elementalAttack: 2000, attackPercent: 1.5, penetrationPercent: 3 } },
    { id: 'moon', name: 'Moon', g: 1, cell: 6, col: '#6c74d8', skill: ['Lunar Edict', 'attackPercent', .35],
      ess: { attack: 10000, penetration: 3000, damageBonus: 1.5, elementalAttack: 2000, damageReduction: 1.5 } },
    { id: 'star', name: 'Star', g: 1, cell: 7, col: '#d9a42a', skill: ['Starfall Oath', 'damageBonus', .3],
      ess: { attack: 9500, accuracy: 1.75, crit: 1, damageBonus: 1.5, critDamage: 1.5 } },
    { id: 'sky', name: 'Sky', g: 1, cell: 8, col: '#7fb4e8', def: true, skill: ['Seraph Aegis', 'defensePercent', .5],
      ess: { health: 200000, defense: 3000, damageBonus: 1.5, elementalDefense: 2000, damageReduction: 1.5 } },
    { id: 'wyrm', name: 'Dawnwyrm', g: 2, cell: 9, col: '#e0628a', def: true, skill: ['Dawnwyrm Covenant', 'finalPercent', .15],
      ess: { health: 300000, penetration: 2500, defense: 2500, damageBonus: 6, damageReduction: 6 } },
    { id: 'wisp', name: 'Wisp', g: 2, cell: 12, col: '#d572c8', def: true, skill: ['Lantern Vigil', 'critDamage', 1.5],
      ess: { health: 260000, accuracy: 1.25, critDamage: 6, elementalDefense: 4500, elementalDefensePercent: 6 } },
    { id: 'halo', name: 'Halo', g: 2, cell: 13, col: '#e8a83a', skill: ['Halo Ascendant', 'crit', .25],
      ess: { attack: 13000, dodge: 1.25, crit: 3.5, critResistance: 3.5, elementalAttack: 4500 } }
  ],
  slots: [
    { id: 'crown', name: 'Crown', kind: 'def' }, { id: 'ring', name: 'Ring', kind: 'atk' },
    { id: 'codex', name: 'Codex', kind: 'atk' }, { id: 'talisman', name: 'Talisman', kind: 'def' }
  ],
  quals: [
    { name: 'Blue', mul: 1, cap: 10, smelt: 20, col: '#4a90d9' },
    { name: 'Purple', mul: 1.6, cap: 20, smelt: 60, col: '#9b5de5' },
    { name: 'Orange', mul: 2.6, cap: 30, smelt: 180, col: '#f08a24' },
    { name: 'Red', mul: 4, cap: 40, smelt: 500, col: '#e0413a' }
  ],
  base: { atk: { attack: 6000, penetration: 2500 }, def: { health: 60000, defense: 2500 } },
  statMul: .5, // economy 2026-12-18: glyphs and Will Essence gave 18% of power 70 days after opening; every glyph / essence stat x .5
  starGrow: .15, tierGrow: .25, enhStep: .03, essPieceBonus: 5,
  // Will Essence: each kind its own five lines (`kinds[].ess` = Lv. 1); flat lines x level, percent lines +`essPctGrow` of Lv. 1 a level
  essPctGrow: .15,
  // Elder Isles: one isle a UTC weekday (0 = Sunday: the Prism Rift drops every Primordial kind), `isleDaily` runs a day
  isleDays: ['rift', 'dew', 'frost', 'bloom', 'storm', 'ember', 'gale'], isleDaily: 2, islePieces: 3, isleEss: .15,
  isleOdds: [.55, .35, .09, .01], isleShift: [-.04, 0, .03, .01], // quality odds at T1; each tier above moves them by isleShift
  // Willpower (2026-12-18, user photos of the reference's Fallen God Wars Tier Preview: T1 0, T2 900, T3 1800 willpower): every worn glyph
  // gives willStar x stars x willQ[quality]; isle tier T opens with hero level AND willStep x (T - 1) willpower; the player picks the tier.
  willStar: 100, willQ: [1, 1.5, 2, 3], willStep: 900, isleWaves: 4,
  // Wishing Oak: three orbs. cost per draw; prize table [what, % chance] (the rest of 100 = the last row)
  orbs: [
    { id: 'dew', name: 'Dew Orb', cur: 'gold', cost: 50000, art: 'glyph-orb-dew', text: 'Spend gold to wake the Wishing Oak.',
      table: [['wyrm', 0], ['demi', .02], ['ess', .3], ['q3', .2], ['q2', 2], ['q1', 15], ['shard', 20], ['q0', 0]] },
    { id: 'sun', name: 'Sun Orb', cur: 'pearls', cost: 2000, art: 'glyph-orb-sun', text: 'Moon Pearls for better glyphs.',
      table: [['wyrm', 0], ['demi', .1], ['ess', 1], ['q3', .8], ['q2', 6], ['q1', 30], ['shard', 25], ['q0', 0]] },
    { id: 'prism', name: 'Prism Orb', cur: 'prisms', cost: 60, art: '', text: 'Prisms: the only way to the Supreme glyphs (Dawnwyrm, Wisp, Halo).',
      table: [['wyrm', .05], ['sess', .3], ['demi', .5], ['ess', 3], ['q3', 3], ['q2', 15], ['q1', 40], ['shard', 0], ['q0', 0]] }
  ],
  pct: new Set(['attackPercent', 'healthPercent', 'defensePercent', 'penetrationPercent', 'elementalAttackPercent', 'elementalDefensePercent', 'damageBonus', 'damageReduction', 'crit', 'finalPercent', 'accuracy', 'dodge', 'critResistance', 'critDamage']),
  kind(id) { return this.kinds.find(k => k.id === id); },
  essItem(k) { return 'glEss' + this.kind(k).name.replace('Dawnwyrm', 'Wyrm'); },
  supreme() { return this.kinds.filter(k => k.g === 2).map(k => k.id); },
  lv(s) { return globalThis.WonderProgress ? globalThis.WonderProgress.level(s.xp || 0) : 1; },
  open(s) { return this.lv(s) >= this.openLv; },
  tier(s) { return Math.max(1, Math.min(this.tierMax, 1 + Math.floor((this.lv(s) - this.openLv) / this.tierStep))); },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  data(s) {
    const v = s.glyph && typeof s.glyph === 'object' && !Array.isArray(s.glyph) ? s.glyph : {};
    if (!Array.isArray(v.bag)) v.bag = [];
    if (!Array.isArray(v.eq) || v.eq.length !== 4) v.eq = [null, null, null, null];
    if (!Array.isArray(v.en) || v.en.length !== 4) v.en = [0, 0, 0, 0];
    for (const k of ['uid', 'dust', 'cl']) if (!Number.isInteger(v[k])) v[k] = 0;
    for (const k of ['sk', 'es']) if (!v[k] || typeof v[k] !== 'object' || Array.isArray(v[k])) v[k] = {};
    if (!Array.isArray(v.use)) v.use = [];
    if (!Array.isArray(v.tw)) v.tw = [];
    if (!v.isl || typeof v.isl !== 'object') v.isl = { d: 0, n: 0 };
    s.glyph = v; return v;
  },
  peek(s) { const v = s?.glyph; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  worn(s, i) { const e = this.peek(s).eq; return Array.isArray(e) && e[i] ? e[i] : null; },
  enh(s, i) { const e = this.peek(s).en; return Array.isArray(e) ? e[i] || 0 : 0; },
  round(k, v) { return this.pct.has(k) ? Math.round(v * 100) / 100 : Math.round(v); },
  // stats of a piece at slot enhance e; essence of its kind adds essPieceBonus % a level
  pieceStats(p, e = 0, es = 0) {
    const o = {}; if (!p) return o;
    const Q = this.quals[p.q], m = Q.mul * (1 + (p.st - 1) * this.starGrow) * (1 + (p.t - 1) * this.tierGrow) * this.grades[this.kind(p.k).g].mul
      * (1 + Math.min(e, Q.cap) * this.enhStep) * (1 + es * this.essPieceBonus / 100);
    for (const [k, v] of Object.entries(this.base[this.slots[p.s].kind])) o[k] = Math.round(v * m * this.statMul);
    return o;
  },
  power(o) {
    return Math.round(((o.attack || 0) * 5 + (o.defense || 0) * 4 + (o.health || 0) / 3 + (o.penetration || 0) * 3 + ((o.elementalAttack || 0) + (o.elementalDefense || 0)) * 3
      + [...this.pct].reduce((n, k) => n + (o[k] || 0), 0) * 400) * (globalThis.WonderScale?.mul || 1));
  },
  pieceSt(s, p, i) { return this.pieceStats(p, i === undefined ? 0 : this.enh(s, i), this.peek(s).es?.[p.k] || 0); },
  piecePower(s, p, i) { return this.power(this.pieceSt(s, p, i)); },
  rank(p) { return p.q * 5 + p.st; },
  // the worn set: all four slots one kind -> {k, lv} (lv 0 = not strong enough yet)
  set(s) {
    const w = [0, 1, 2, 3].map(i => this.worn(s, i)); if (w.some(p => !p) || w.some(p => p.k !== w[0].k)) return null;
    return { k: w[0].k, lv: Math.max(0, Math.min(12, Math.min(...w.map(p => this.rank(p))) - 8)) };
  },
  // record the set's level for good (called after every change on the altar)
  learn(s) { const v = this.data(s), st = this.set(s); if (st && st.lv > (v.sk[st.k] || 0)) { v.sk[st.k] = st.lv; if (v.use.length < this.useCap(s) && !v.use.includes(st.k)) v.use.push(st.k); return st; } return null; },
  useCap(s) { const sk = this.peek(s).sk || {}; return Object.values(sk).filter(n => n >= this.moreAt).length >= this.moreNeed ? this.useMore : this.useBase; },
  skillFx(k, lv) { const K = this.kind(k); return lv > 0 ? { [K.skill[1]]: this.round(K.skill[1], K.skill[2] * lv) } : {}; },
  toggleUse(s, k) {
    const v = this.data(s); if (!(v.sk[k] > 0)) return false;
    if (v.use.includes(k)) { v.use = v.use.filter(x => x !== k); return true; }
    if (v.use.length >= this.useCap(s)) return false; v.use.push(k); return true;
  },
  essFx(k, n) {
    const K = this.kind(k), o = {};
    if (n > 0) for (const [key, val] of Object.entries(K.ess)) o[key] = this.round(key, (this.pct.has(key) ? val * (1 + (n - 1) * this.essPctGrow) : val * n) * this.statMul);
    return o;
  },
  bonus(s) {
    const b = {}, add = o => { for (const [k, v] of Object.entries(o)) b[k] = this.round(k, (b[k] || 0) + v); };
    if (!this.open(s) || !s.glyph) return b;
    const v = this.peek(s);
    for (let i = 0; i < 4; i++) { const p = this.worn(s, i); if (p) add(this.pieceStats(p, this.enh(s, i), v.es?.[p.k] || 0)); }
    for (const k of v.use || []) add(this.skillFx(k, v.sk?.[k] || 0));
    for (const [k, n] of Object.entries(v.es || {})) add(this.essFx(k, n));
    return b;
  },
  total(s) { return this.power(this.bonus(s)); },
  dustHave(s) { return (this.peek(s).dust || 0) + this.shardDust * this.have(s, 'glShard'); },
  // spend Glyph Dust; Skyshards are broken into dust as needed
  spendDust(s, n) {
    const v = this.data(s); if (this.dustHave(s) < n) return false;
    while (v.dust < n) { globalThis.WonderGear.bagTake(s, 'glShard', 1); v.dust += this.shardDust; }
    v.dust -= n; return true;
  },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : 0; },
  make(s, k, slot, q, st, t) { const v = this.data(s); return { u: ++v.uid, k, s: slot, q, st, t }; },
  smeltValue(p) { return Math.round(this.quals[p.q].smelt * p.t * (1 + (p.st - 1) * .2) * this.grades[this.kind(p.k).g].mul); },
  // new glyphs go to the bag; Oak wishes (and a full bag) go to the Oak Basket (temporary warehouse); a full basket smelts them
  add(s, p, basket = false) {
    const v = this.data(s);
    if (!basket && v.bag.length < this.bagMax) { v.bag.push(p); return { p }; }
    if (v.tw.length < this.twMax) { v.tw.push(p); return { p, tw: true }; }
    const d = this.smeltValue(p); v.dust += d; return { p, smelt: d };
  },
  twTake(s) { const v = this.data(s); let n = 0; while (v.tw.length && v.bag.length < this.bagMax) { v.bag.push(v.tw.shift()); n++; } return n; },
  twSort(s) { const v = this.data(s); v.tw.sort((a, b) => this.kind(b.k).g - this.kind(a.k).g || this.rank(b) - this.rank(a) || b.t - a.t || a.s - b.s); },
  twSmelt(s, q) { const v = this.data(s); let d = 0; v.tw = v.tw.filter(p => { if (p.q > q || this.kind(p.k).g) return true; d += this.smeltValue(p); return false; }); v.dust += d; return d; },
  // Tier-up: an Orange or Red glyph climbs one tier (up to the glyph tier) for Glyph Dust
  tuCost(p) { return this.tuDust * p.t * (p.q === 3 ? 2 : 1); },
  tuWhy(s, p) {
    if (!p) return 'Choose a glyph.'; if (p.q < 2) return 'Only Orange and Red glyphs can tier up.';
    if (p.t >= this.tier(s)) return p.t >= this.tierMax ? 'Highest tier.' : 'Your glyph tier is T' + this.tier(s) + ': it rises every ' + this.tierStep + ' hero levels.';
    return this.dustHave(s) < this.tuCost(p) ? 'Needs ' + this.tuCost(p).toLocaleString('en-US') + ' Glyph Dust.' : '';
  },
  tierUp(s, u) {
    const v = this.data(s), p = v.eq.find(x => x && x.u === u) || this.find(s, u)?.p;
    if (this.tuWhy(s, p)) return null; this.spendDust(s, this.tuCost(p)); p.t++; return p;
  },
  find(s, u) { const v = this.data(s), i = v.bag.findIndex(p => p.u === u); return i < 0 ? null : { i, p: v.bag[i] }; },
  equip(s, u) {
    if (!this.open(s)) return false; const f = this.find(s, u); if (!f || f.p.t > this.tier(s)) return false;
    const v = this.data(s), old = v.eq[f.p.s]; v.bag.splice(f.i, 1); v.eq[f.p.s] = f.p; if (old) v.bag.push(old); this.learn(s); return true;
  },
  unequip(s, i) { const v = this.data(s), p = v.eq[i]; if (!p || v.bag.length >= this.bagMax) return false; v.eq[i] = null; v.bag.push(p); return true; },
  better(s, a, b) { return !b || this.piecePower(s, a) > this.piecePower(s, b); },
  // Quick Equip: the strongest bag piece of each slot that beats the worn one
  quick(s) {
    if (!this.open(s)) return 0; let n = 0;
    for (let i = 0; i < 4; i++) {
      const best = this.data(s).bag.filter(p => p.s === i && p.t <= this.tier(s)).sort((a, b) => this.piecePower(s, b) - this.piecePower(s, a))[0];
      if (best && this.better(s, best, this.worn(s, i)) && this.equip(s, best.u)) n++;
    }
    return n;
  },
  smelt(s, us) { const v = this.data(s); let d = 0; v.bag = v.bag.filter(p => { if (!us.includes(p.u)) return true; d += this.smeltValue(p); return false; }); v.dust += d; return d; },
  // pieces of quality <= q in the bag (smelt filter)
  upTo(s, q) { return this.data(s).bag.filter(p => p.q <= q).map(p => p.u); },
  enhCost(s, i) { const p = this.worn(s, i), e = this.enh(s, i); return p ? 20 * (e + 1) * (p.q + 1) : 0; },
  enhWhy(s, i) {
    const p = this.worn(s, i); if (!p) return 'Put a glyph in this slot first.';
    if (this.enh(s, i) >= this.quals[p.q].cap) return 'Max for ' + this.quals[p.q].name + ' (+' + this.quals[p.q].cap + '). A better glyph raises the cap.';
    if (this.dustHave(s) < this.enhCost(s, i)) return 'Not enough Glyph Dust.'; return '';
  },
  enhance(s, i, times = 1) { let n = 0; while (n < times && !this.enhWhy(s, i)) { this.spendDust(s, this.enhCost(s, i)); this.data(s).en[i]++; n++; } return n; },
  // Advance: two more glyphs of the same quality, stars and tier (any kind or slot) -> +1 star; at 5 stars the next quality at 1 star
  fodder(s, p) { return this.data(s).bag.filter(x => x.u !== p.u && x.q === p.q && x.st === p.st && x.t === p.t).sort((a, b) => this.piecePower(s, a) - this.piecePower(s, b)).slice(0, 2); },
  advWhy(s, p) {
    if (!p) return 'Choose a glyph.'; if (p.q === 3 && p.st === this.starMax) return 'Already Red 5★.';
    return this.fodder(s, p).length < 2 ? 'Needs two more ' + this.quals[p.q].name + ' ' + p.st + '★ T' + p.t + ' glyphs in the bag.' : '';
  },
  advance(s, u) {
    const v = this.data(s), slotI = v.eq.findIndex(x => x && x.u === u), p = slotI >= 0 ? v.eq[slotI] : this.find(s, u)?.p;
    if (this.advWhy(s, p)) return null; const f = this.fodder(s, p).map(x => x.u); v.bag = v.bag.filter(x => !f.includes(x.u));
    if (p.st >= this.starMax) { p.q++; p.st = 1; } else p.st++;
    this.learn(s); return p;
  },
  essWhy(s, k) {
    const n = this.peek(s).es?.[k] || 0; if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    if (n >= this.essMax) return 'Max level.'; return this.have(s, this.essItem(k)) < n + 1 ? 'Needs ' + (n + 1) + ' ' + this.kind(k).name + ' Essence.' : '';
  },
  essUp(s, k) { if (this.essWhy(s, k)) return false; const v = this.data(s), n = v.es[k] || 0; globalThis.WonderGear.bagTake(s, this.essItem(k), n + 1); v.es[k] = n + 1; return true; },
  // Elder Isles
  isle(now = Date.now()) { return this.isleDays[new Date(now).getUTCDay()]; },
  isleLeft(s, now = Date.now()) { const i = this.peek(s).isl; return this.isleDaily - (i && i.d === this.day(now) ? i.n : 0); },
  will(s) { let w = 0; for (let i = 0; i < 4; i++) { const p = this.worn(s, i); if (p) w += Math.round(this.willStar * p.st * this.willQ[p.q]); } return w; },
  willNeed(T) { return this.willStep * (T - 1); },
  isleTop(s) { let T = 1; const w = this.will(s); while (T < this.tier(s) && w >= this.willNeed(T + 1)) T++; return T; },
  isleT(s) { const c = this.peek(s).it; return Number.isInteger(c) && c >= 1 && c <= this.isleTop(s) ? c : this.isleTop(s); },
  isleTierWhy(s, T) { if (T > this.tier(s)) return 'Needs hero Lv. ' + (this.openLv + this.tierStep * (T - 1)) + '.'; if (this.will(s) < this.willNeed(T)) return 'Needs ' + this.willNeed(T) + ' Willpower (you have ' + this.will(s) + '): wear more or better glyphs.'; return ''; },
  isleSetTier(s, T) { if (this.isleTierWhy(s, T)) return false; this.data(s).it = T; return true; },
  isleNeed(s) { return this.isleNeedAt(this.isleT(s)); },
  isleWhy(s, power, now = Date.now()) {
    if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.'; if (this.isleLeft(s, now) < 1) return 'No runs left today. Back at 00:00 UTC.';
    if (power < this.isleNeed(s)) return 'Recommended power ' + this.isleNeed(s).toLocaleString('en-US') + '.'; return '';
  },
  isleOddsAt(T) { return this.isleOdds.map((o, q) => Math.max(0, Math.round((o + this.isleShift[q] * (T - 1)) * 1000) / 1000)); },
  isleNeedAt(T) { return Math.round((globalThis.WonderScale ? globalThis.WonderScale.power(this.openLv + this.tierStep * (T - 1)) : 0) * .6); },
  rollQ(r, odds) { let a = 0; for (let q = odds.length - 1; q > 0; q--) { a += odds[q]; if (r < a) return q; } return 0; },
  primordial() { return this.kinds.filter(k => k.g === 0).map(k => k.id); },
  isleRun(s, power, rng = Math.random, now = Date.now()) {
    if (this.isleWhy(s, power, now)) return null;
    const v = this.data(s), d = this.day(now), today = this.isle(now), T = this.isleT(s), got = [];
    v.isl = { d, n: (v.isl.d === d ? v.isl.n : 0) + 1 };
    for (let i = 0; i < this.islePieces; i++) {
      const k = today === 'rift' ? this.primordial()[Math.floor(rng() * 6)] : today;
      got.push(this.add(s, this.make(s, k, Math.floor(rng() * 4), this.rollQ(rng(), this.isleOddsAt(T)), 1 + Math.floor(rng() * 3), T)));
    }
    const shards = 2 + T; globalThis.WonderGear.bagAdd(s, 'glShard', shards);
    let ess = null; if (rng() < this.isleEss) { ess = today === 'rift' ? this.primordial()[Math.floor(rng() * 6)] : today; globalThis.WonderGear.bagAdd(s, this.essItem(ess), 1); }
    const first = T > v.cl; if (first) v.cl = T;
    return { got, shards, ess, first, tier: T, isle: today };
  },
  // Wishing Oak
  orb(id) { return this.orbs.find(o => o.id === id); },
  orbWhy(s, id, n) {
    const o = this.orb(id), c = o.cost * (o.cur === 'gold' ? 1 : n); if (!this.open(s)) return 'Opens at hero Lv. ' + this.openLv + '.';
    const have = o.cur === 'gold' ? s.gold || 0 : o.cur === 'pearls' ? s.pearls || 0 : s.scales || 0;
    return have < c ? 'Not enough ' + (o.cur === 'prisms' ? 'prisms' : o.cur === 'pearls' ? 'Moon Pearls' : 'gold') + '.' : '';
  },
  oakPrize(s, o, rng) {
    const r = rng() * 100; let a = 0, what = o.table.at(-1)[0];
    for (const [w, pct] of o.table) { a += pct; if (r < a) { what = w; break; } }
    const T = this.tier(s), slot = Math.floor(rng() * 4);
    if (what === 'shard') { const n = 2 + Math.floor(rng() * 3); globalThis.WonderGear.bagAdd(s, 'glShard', n); return { kind: 'shard', n }; }
    if (what === 'ess' || what === 'sess') { const pool = this.kinds.filter(x => what === 'sess' ? x.g === 2 : x.g < 2), k = pool[Math.floor(rng() * pool.length)].id; globalThis.WonderGear.bagAdd(s, this.essItem(k), 1); return { kind: 'ess', k }; }
    if (what === 'wyrm' || what === 'demi') { const g = what === 'wyrm' ? this.supreme() : ['moon', 'star', 'sky'], k = g[Math.floor(rng() * g.length)]; return { kind: 'piece', perfect: true, ...this.add(s, this.make(s, k, slot, 2, 1, T), true) }; }
    const q = +what.slice(1); return { kind: 'piece', ...this.add(s, this.make(s, this.primordial()[Math.floor(rng() * 6)], slot, q, 1 + (q >= 2 && rng() < .3 ? 1 : 0), T), true) };
  },
  draw(s, id, n = 1, rng = Math.random) {
    if (this.orbWhy(s, id, n)) return null; const o = this.orb(id);
    if (o.cur === 'gold') n = Math.min(n, Math.floor((s.gold || 0) / o.cost)); // the Dew Orb keeps going while the gold lasts
    const c = o.cost * n;
    if (o.cur === 'gold') s.gold -= c; else if (o.cur === 'pearls') s.pearls -= c; else s.scales -= c;
    const out = []; for (let i = 0; i < n; i++) out.push(this.oakPrize(s, o, rng)); return out;
  },
  // red dot: a skill slot free with a learned skill, a better bag glyph for a slot, an essence ready, isle runs left
  // a worn glyph can be enhanced, advanced or raised a tier now
  wornDue(s) { return !!s.glyph && [0, 1, 2, 3].some(i => { const p = this.worn(s, i); return p && (!this.enhWhy(s, i) || !this.advWhy(s, p) || !this.tuWhy(s, p)); }); },
  due(s, now = Date.now()) {
    if (!this.open(s) || !s.glyph) return this.open(s) && this.isleLeft(s, now) > 0;
    const v = this.peek(s);
    return this.isleLeft(s, now) > 0 || this.wornDue(s) || ((v.tw || []).length > 0 && (v.bag || []).length < this.bagMax) || this.kinds.some(k => !this.essWhy(s, k.id)) || (v.use.length < this.useCap(s) && Object.keys(v.sk).some(k => !v.use.includes(k)))
      || [0, 1, 2, 3].some(i => v.bag.some(p => p.s === i && p.t <= this.tier(s) && this.better(s, p, this.worn(s, i))));
  },
  valid(v) {
    if (v === undefined) return true;
    const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
    const piece = p => obj(p) && int(p.u, 1, 1e9) && !!this.kind(p.k) && int(p.s, 0, 3) && int(p.q, 0, 3) && int(p.st, 1, this.starMax) && int(p.t, 1, this.tierMax);
    return obj(v) && Array.isArray(v.bag) && v.bag.length <= this.bagMax && v.bag.every(piece) && Array.isArray(v.eq) && v.eq.length === 4
      && v.eq.every((p, i) => p === null || (piece(p) && p.s === i)) && Array.isArray(v.en) && v.en.length === 4 && v.en.every(n => int(n, 0, 40))
      && int(v.uid, 0, 1e9) && int(v.dust, 0, 1e12) && int(v.cl, 0, this.tierMax) && (v.it === undefined || int(v.it, 1, this.tierMax)) && obj(v.sk) && Object.entries(v.sk).every(([k, n]) => !!this.kind(k) && int(n, 0, 12))
      && Array.isArray(v.use) && v.use.length <= this.useMore && v.use.every(k => (v.sk[k] || 0) > 0) && new Set(v.use).size === v.use.length
      && (v.tw === undefined || (Array.isArray(v.tw) && v.tw.length <= this.twMax && v.tw.every(piece))) && obj(v.es) && Object.entries(v.es).every(([k, n]) => !!this.kind(k) && int(n, 0, this.essMax)) && obj(v.isl) && int(v.isl.d, 0, 1e7) && int(v.isl.n, 0, this.isleDaily);
  }
};
// bag items: Skyshard (100 Glyph Dust) and one essence per kind (bag cards open the room)
if (typeof WonderGear !== 'undefined') {
  const add = it => { if (!WonderGear.bagItemById[it.id]) { WonderGear.bagItems.push(it); WonderGear.bagItemById[it.id] = it; } };
  add({ id: 'glShard', name: 'Skyshard', kind: 'Glyph Material', rarity: 'p', mat: true, art: true, glyph: true, text: '100 Glyph Dust for enhancing Elder Glyphs. From the Elder Isles and the Wishing Oak.' });
  for (const k of Glyphs.kinds) add({ id: Glyphs.essItem(k.id), name: k.name + ' Essence', kind: 'Glyph Essence', rarity: k.g ? 'r' : 'o', mat: true, art: true, glyph: true,
    text: 'Raises ' + k.name + ' Will Essence: lasting stats and +' + Glyphs.essPieceBonus + '% to each ' + k.name + ' glyph a level.' });
}
if (typeof module !== 'undefined') module.exports = Glyphs;

// ---------------------------------------------------------------------------------------------------- GLYPHS_UI
// Screen `glyphs` (light): tabs Altar / Essence / Elder Isles / Wishing Oak. The altar shows the four slots on the painted pedestals
// and the set's emblem in the middle; below it the glyph bag with grade / kind filters. Pop-ups: glyph card, Smelt, Skills, Stats,
// prize list. Before Lv. 950 the room is a preview (actions say when it opens).
let glTab = 'altar', glGrade = 0, glKind = '', glEssK = 'dew', glOrb = 'dew', glFrom = 'home';
const GL_SPOTS = [[23, 50], [77, 50], [13, 78], [87, 78]];     // Crown, Ring, Codex, Talisman on the altar's pedestals (% of the stage)
const GL_ISLES = { dew: [14, 14], frost: [79, 13], bloom: [15, 35], rift: [48, 38], storm: [83, 32], ember: [15, 56], gale: [79, 57] };
function glyphsOpen(from) { glFrom = from || 'home'; go('glyphs'); }
function glyphsBack() { go(glFrom === 'bag' ? 'cityBag' : 'home'); }
function glEmblem(k, cls = 'gl-em') { const c = Glyphs.kind(k).cell; return `<i class="${cls}" style="background-image:url('${artPath('glyph-emblems')}');background-position:${(c % 4) * 100 / 3}% ${Math.floor(c / 4) * 100 / 3}%"></i>`; }
function glSlotArt(s) { return `<i class="gl-sl" style="background-image:url('${artPath('glyph-slots')}');background-position:${(s % 2) * 100}% ${Math.floor(s / 2) * 100}%"></i>`; }
function glStars(n) { return '★'.repeat(n); }
function glTile(p, extra = '', on = '') {
  const Q = Glyphs.quals[p.q];
  return `<button class="gl-tile ${on}" style="--qc:${Q.col}" ${extra}>${denPlain}${glSlotArt(p.s)}${glEmblem(p.k, 'gl-chip')}<small>T${p.t}</small><b>${glStars(p.st)}</b></button>`;
}
function glVal(k, v) { return Glyphs.pct.has(k) ? (+v).toFixed(2).replace(/\.?0+$/, '') + '%' : fmt(v); }
function glRows(o, next) { return Object.entries({ ...o, ...(next || {}) }).map(([k]) => `<li><span>${(WonderGear.labels && WonderGear.labels[k]) || k}</span><b>${glVal(k, o[k] || 0)}</b>${next && next[k] !== undefined && next[k] !== (o[k] || 0) ? `<em>▲ ${glVal(k, next[k])}</em>` : ''}</li>`).join(''); }
function glPop(html) { popup(html); $('#modal')?.classList?.add('bw-pop', 'gl-mpop'); }
function showGlyphs() {
  const open = Glyphs.open(S), v = Glyphs.peek(S);
  const top = `<div class="gl-top"><button class="gl-back" data-back aria-label="Back" onclick="glyphsBack()">‹</button><h2>Elder Glyphs</h2>
    <span class="gl-pow">⚔ <b>${fmt(wgCP(Glyphs.bonus(S)))}</b></span><span class="gl-pill" onclick="bagOpen('i:glShard')">${bagIcon('glShard')}<b>${fmt(Glyphs.dustHave(S))}</b><small>dust</small></span></div>`;
  const tabs = [['altar', 'Altar'], ['ess', 'Essence'], ['isles', 'Elder Isles'], ['oak', 'Wishing Oak']]
    .map(([k, n]) => `<button class="${glTab === k ? 'on' : ''}" onclick="glTab='${k}';showGlyphs()">${denPlain}${n}${k === 'altar' && open && Glyphs.wornDue(S) ? '<i class="gl-dot"></i>' : ''}${k === 'isles' && open && Glyphs.isleLeft(S) > 0 ? '<i class="gl-dot"></i>' : ''}${k === 'ess' && open && Glyphs.kinds.some(x => !Glyphs.essWhy(S, x.id)) ? '<i class="gl-dot"></i>' : ''}</button>`).join('');
  const lock = open ? '' : `<div class="gl-lock"><b>Opens at hero Lv. ${Glyphs.openLv}</b><small>You are Lv. ${Glyphs.lv(S)}. Look around: glyphs, essences, the isles and the Wishing Oak.</small></div>`;
  const body = glTab === 'ess' ? glEssView() : glTab === 'isles' ? glIslesView() : glTab === 'oak' ? glOakView() : glAltarView();
  $('#main').innerHTML = `<section class="gl-room gl-${glTab}">${top}${lock}${body}<div class="gl-tabs">${tabs}</div></section>`;
}
function glAltarView() {
  const st = Glyphs.set(S), v = Glyphs.peek(S), use = (v.use || []).length, cap = Glyphs.useCap(S);
  const slots = Glyphs.slots.map((sl, i) => { const p = Glyphs.worn(S, i), [x, y] = GL_SPOTS[i];
    return `<div class="gl-spot" style="left:${x}%;top:${y}%">${p ? glTile(p, `onclick="glCard(${p.u})"`) : `<button class="gl-tile empty" onclick="glKind='';glGrade=0;toast('Tap a ${sl.name} glyph in the bag')">${denPlain}${glSlotArt(i)}</button>`}<span class="gl-sname">${sl.name}${p ? ' +' + Glyphs.enh(S, i) : ''}</span></div>`; }).join('');
  const centre = st ? `<div class="gl-core">${glEmblem(st.k, 'gl-coreem')}<b>${Glyphs.kind(st.k).skill[0]}</b><small>${st.lv ? 'Lv. ' + st.lv + ' / 12' : 'Needs Purple 4★ on all four'}</small></div>`
    : Glyphs.lv(S) < Glyphs.openLv ? '' : `<div class="gl-core empty"><b>Glyph set</b><small>Four glyphs of one kind, Purple 4★ or better, light its skill</small></div>`;
  const grades = Glyphs.grades.map((g, i) => `<button class="${glGrade === i ? 'on' : ''}" onclick="glGrade=${i};glKind='';showGlyphs()">${denPlain}${g.name}</button>`).join('');
  const kinds = Glyphs.kinds.filter(k => k.g === glGrade).map(k => { const n = (v.bag || []).filter(p => p.k === k.id).length;
    return `<button class="gl-kind ${glKind === k.id ? 'on' : ''}" onclick="glKind=glKind==='${k.id}'?'':'${k.id}';showGlyphs()">${denPlain}${glEmblem(k.id)}<small>${k.name} ${n}</small></button>`; }).join('');
  const bag = (v.bag || []).filter(p => Glyphs.kind(p.k).g === glGrade && (!glKind || p.k === glKind)).sort((a, b) => b.q - a.q || b.st - a.st || b.t - a.t);
  const cells = bag.map(p => glTile(p, `onclick="glCard(${p.u})"`, p.t > Glyphs.tier(S) ? 'dim' : '')).join('') || `<p class="gl-empty">No ${Glyphs.grades[glGrade].name} glyphs yet. ${glGrade ? 'They come only from the Wishing Oak.' : 'Run today\'s Elder Isle or wake the Wishing Oak.'}</p>`;
  return `<div class="gl-stage" style="--gl-bg:url('${artPath('glyph-altar')}')"><span class="gl-willtop">Willpower <b>${fmt(Glyphs.will(S))}</b></span>${slots}${centre}
      <div class="gl-side"><button onclick="glSmeltPop()">${denPlain}Smelt</button><button onclick="glQuick()">${denPlain}Quick Equip</button><button onclick="glSkillsPop()">${denPlain}Skills <b>${use}/${cap}</b>${use < cap && Object.keys(v.sk || {}).some(k => !(v.use || []).includes(k)) ? '<i class="gl-dot"></i>' : ''}</button><button onclick="glStatsPop()">${denPlain}Stats</button></div>
      <span class="gl-tier">Glyph tier <b>T${Glyphs.tier(S)}</b></span></div>
    <div class="gl-bagwrap"><div class="gl-grades">${grades}<span>${(v.bag || []).length}/${Glyphs.bagMax}</span></div><div class="gl-kinds">${kinds}</div><div class="gl-bag">${cells}</div></div>`;
}
function glFindAny(u) { const v = Glyphs.peek(S); const i = (v.eq || []).findIndex(p => p && p.u === u); return i >= 0 ? { p: v.eq[i], slot: i } : { p: (v.bag || []).find(p => p.u === u), slot: -1 }; }
function glCard(u) {
  const { p, slot } = glFindAny(u); if (!p) return; const K = Glyphs.kind(p.k), Q = Glyphs.quals[p.q], es = Glyphs.peek(S).es?.[p.k] || 0;
  const e = slot >= 0 ? Glyphs.enh(S, slot) : 0, st = Glyphs.pieceStats(p, e, es), worn = Glyphs.worn(S, p.s);
  const adv = Glyphs.advWhy(S, p), enh = slot >= 0 ? Glyphs.enhWhy(S, slot) : '';
  const next = slot >= 0 && !enh ? Glyphs.pieceStats(p, e + 1, es) : null;
  const btn = (t, f, why) => `<button class="gl-btn${why ? ' off' : ''}" ${why ? `onclick="toast('${esc(why).replace(/'/g, '&#39;')}')"` : `onclick="${f}"`}>${denPlain}${t}</button>`;
  glPop(`<div class="gl-card" style="--qc:${Q.col}"><div class="gl-chead">${glTile(p)}<span><b>${K.name} ${Glyphs.slots[p.s].name}</b><small>${Glyphs.grades[K.g].name} · ${Q.name} ${glStars(p.st)} · T${p.t}</small><small>Glyph power ${fmt(wgCP(Glyphs.pieceSt(S, p, slot >= 0 ? slot : undefined)))}</small></span></div>
    <ul class="gl-rows">${glRows(st, next)}</ul>${es ? `<p class="gl-note">${K.name} Essence Lv. ${es}: +${es * Glyphs.essPieceBonus}% to this glyph.</p>` : ''}
    <p class="gl-note">Set skill: <b>${K.skill[0]}</b> · ${(WonderGear.labels[K.skill[1]] || K.skill[1])} +${K.skill[2]}% a level (four ${K.name} glyphs, Purple 4★ or better).</p>
    <div class="gl-acts">${slot >= 0 ? btn('Enhance · ' + fmt(Glyphs.enhCost(S, slot)) + ' dust', `glEnh(${slot})`, enh) + btn('Take off', `glOff(${slot})`, '') : btn(worn ? 'Swap in' : 'Equip', `glEquip(${p.u})`, p.t > Glyphs.tier(S) ? 'Needs glyph tier T' + p.t + '.' : Glyphs.open(S) ? '' : 'Opens at hero Lv. ' + Glyphs.openLv + '.')}
      ${btn('Advance ★', `glAdv(${p.u})`, adv)}${p.q >= 2 ? btn('Tier-up · ' + fmt(Glyphs.tuCost(p)) + ' dust', `glTierUp(${p.u})`, Glyphs.tuWhy(S, p)) : ''}${slot < 0 ? btn('Smelt · +' + fmt(Glyphs.smeltValue(p)), `glSmeltOne(${p.u})`, '') : ''}</div>
    <p class="gl-note small">Advance: two more glyphs of the same quality, stars and tier (any kind or slot) give +1 star; after 5★ the next quality. Tier-up: Orange and Red glyphs climb to your glyph tier for Glyph Dust.</p></div>`);
}
function glEquip(u) { if (!Glyphs.equip(S, u)) return; const l = Glyphs.peek(S); save(); $('#modal').close(); showGlyphs(); glLearnNote(); }
function glLearnNote() { const st = Glyphs.set(S); if (st && st.lv && (Glyphs.peek(S).sk[st.k] || 0) === st.lv && !glLearnNote.seen?.[st.k + st.lv]) { glLearnNote.seen = { ...(glLearnNote.seen || {}), [st.k + st.lv]: 1 }; resultShow({ title: 'Glyph skill!', kicker: Glyphs.kind(st.k).skill[0] + ' · Lv. ' + st.lv, win: true, body: `<div class="gl-won">${glEmblem(st.k, 'gl-coreem')}</div>`, buttons: [['Confirm', 'gold', '']] }); } }
function glOff(i) { if (Glyphs.unequip(S, i)) { save(); $('#modal').close(); showGlyphs(); } }
function glEnh(i) { if (Glyphs.enhance(S, i)) { const u = Glyphs.worn(S, i).u; save(); showGlyphs(); glCard(u); } }
function glAdv(u) { const p = Glyphs.advance(S, u); if (!p) return; save(); $('#modal').close(); showGlyphs(); resultShow({ title: 'Advanced!', kicker: Glyphs.kind(p.k).name + ' ' + Glyphs.slots[p.s].name + ' · ' + Glyphs.quals[p.q].name + ' ' + glStars(p.st), win: true, body: `<div class="gl-won">${glTile(p)}</div>`, buttons: [['Confirm', 'gold', '']] }); glLearnNote(); }
function glTierUp(u) { const p = Glyphs.tierUp(S, u); if (!p) return; save(); $('#modal').close(); showGlyphs(); resultShow({ title: 'Tier up!', kicker: Glyphs.kind(p.k).name + ' ' + Glyphs.slots[p.s].name + ' · T' + p.t, win: true, body: `<div class="gl-won">${glTile(p)}</div>`, buttons: [['Confirm', 'gold', '']] }); }
function glSmeltOne(u) { const d = Glyphs.smelt(S, [u]); save(); $('#modal').close(); showGlyphs(); toast('+' + fmt(d) + ' Glyph Dust'); }
function glQuick() { if (!Glyphs.open(S)) return toast('Opens at hero Lv. ' + Glyphs.openLv); const n = Glyphs.quick(S); save(); showGlyphs(); if (!n) toast('Nothing better in the bag'); else glLearnNote(); }
function glSmeltPop() {
  const n = q => Glyphs.upTo(S, q).length, d = q => Glyphs.upTo(S, q).reduce((a, u) => a + Glyphs.smeltValue(Glyphs.find(S, u).p), 0);
  glPop(`<div class="gl-card"><h3>Smelt</h3><p class="gl-note">Spare glyphs from the bag turn into Glyph Dust (worn glyphs stay). Dust enhances the altar's slots.</p>
    <div class="gl-smelt">${[0, 1, 2].map(q => `<button class="gl-btn${n(q) ? '' : ' off'}" onclick="glSmeltQ(${q})">${denPlain}${Glyphs.quals[q].name}${q ? ' or below' : ''} · ${n(q)}<small>+${fmt(d(q))} dust</small></button>`).join('')}</div></div>`);
}
function glSmeltQ(q, ok) {
  const us = Glyphs.upTo(S, q); if (!us.length) return;
  if (q === 2 && !ok) return sureAsk('Smelt ' + us.length + ' glyphs?', [['lose', 'Every spare glyph up to Orange, better ones than you wear too.'], ['keep', 'Worn glyphs and Red ones.']], 'Smelt', () => glSmeltQ(q, true), { back: glSmeltPop });
  const d = Glyphs.smelt(S, us); save(); $('#modal').close(); showGlyphs(); toast('+' + fmt(d) + ' Glyph Dust'); }
function glSkillsPop() {
  const v = Glyphs.peek(S), cap = Glyphs.useCap(S);
  const rows = Glyphs.kinds.map(k => { const lv = v.sk?.[k.id] || 0, on = (v.use || []).includes(k.id), fx = Glyphs.skillFx(k.id, lv), nx = Glyphs.skillFx(k.id, Math.min(12, lv + 1));
    return `<div class="gl-skill${lv ? '' : ' off'}">${glEmblem(k.id)}<span><b>${k.skill[0]} <small>Lv. ${lv}/12</small></b><small>${lv ? Object.entries(fx).map(([a, b]) => (WonderGear.labels[a] || a) + ' +' + glVal(a, b)).join(', ') : 'Light it: four ' + k.name + ' glyphs, Purple 4★ or better'}${lv < 12 ? ' · next ' + Object.entries(nx).map(([a, b]) => glVal(a, b)).join(', ') : ''}</small></span>
      ${lv ? `<button class="gl-btn small${on ? ' on' : ''}" onclick="glUse('${k.id}')">${denPlain}${on ? 'In use ✓' : 'Use'}</button>` : ''}</div>`; }).join('');
  glPop(`<div class="gl-card"><h3>Glyph skills · ${(v.use || []).length}/${cap} in use</h3><p class="gl-note small">A skill is learned for good the first time its set reaches a level; its level rises with the weakest glyph of the set (Purple 4★ = Lv. 1, Red 5★ = Lv. 12). ${cap < Glyphs.useMore ? 'A third skill opens once three skills reach Lv. ' + Glyphs.moreAt + '.' : 'Three skills can be in use.'}</p><div class="gl-skills">${rows}</div></div>`);
}
function glUse(k) { if (!Glyphs.toggleUse(S, k)) return toast('All skill slots are in use'); save(); showGlyphs(); glSkillsPop(); }
function glStatsPop() { const b = Glyphs.bonus(S); glPop(`<div class="gl-card"><h3>Elder Glyphs stats</h3><ul class="gl-rows">${Object.keys(b).length ? glRows(b) : '<li><span>Nothing yet</span></li>'}</ul><p class="gl-note">Resolve ${fmt(wgCP(Glyphs.bonus(S)))}: glyphs on the altar, skills in use and every Will Essence.</p></div>`); }
function glEssView() {
  const v = Glyphs.peek(S), k = glEssK, K = Glyphs.kind(k), n = v.es?.[k] || 0, why = Glyphs.essWhy(S, k), item = Glyphs.essItem(k);
  const grades = Glyphs.grades.map((g, i) => `<button class="${K.g === i ? 'on' : ''}" onclick="glEssK='${Glyphs.kinds.find(x => x.g === i).id}';showGlyphs()">${denPlain}${g.name}</button>`).join('');
  const chips = Glyphs.kinds.filter(x => x.g === K.g).map(x => `<button class="gl-kind ${x.id === k ? 'on' : ''}" onclick="glEssK='${x.id}';showGlyphs()">${denPlain}${glEmblem(x.id)}<small>${x.name} ${v.es?.[x.id] || 0}</small>${Glyphs.open(S) && !Glyphs.essWhy(S, x.id) ? '<i class="gl-dot"></i>' : ''}</button>`).join('');
  return `<div class="gl-essstage" style="--gl-bg:url('${artPath('glyph-altar')}');--kc:${K.col}">${glEmblem(k, 'gl-bigem')}<span class="gl-esslv">${K.name} Essence · Lv. ${n}/${Glyphs.essMax}</span><span class="gl-essb">${K.name} glyph base stats +${n * Glyphs.essPieceBonus}%</span></div>
    <div class="gl-esspanel"><ul class="gl-rows">${glRows(Glyphs.essFx(k, n), n < Glyphs.essMax ? Glyphs.essFx(k, n + 1) : null)}</ul>
      <div class="gl-essbuy"><span class="gl-cost${Glyphs.have(S, item) < n + 1 ? ' low' : ''}" onclick="bagOpen('i:${item}')">${bagIcon(item)}<small>${fmt(Glyphs.have(S, item))}/${n + 1}</small></span>
      <button class="gl-btn${why ? ' off' : ''}" onclick="${why ? `toast('${esc(why)}')` : `glEssUp('${k}')`}">${denPlain}${n ? 'Upgrade' : 'Activate'}</button></div>
      <p class="gl-note small">${K.g === 2 ? 'Supreme essences come only from the Prism Orb of the Wishing Oak.' : K.g ? 'Demigod essences come from the Wishing Oak.' : 'Essences: the Elder Isle of ' + K.name + ' (' + glIsleDay(k) + '), the Sunday Prism Rift and the Wishing Oak.'}</p></div>
    <div class="gl-esskinds"><div class="gl-grades">${grades}</div><div class="gl-kinds wide">${chips}</div></div>`;
}
function glEssUp(k) { if (!Glyphs.essUp(S, k)) return; save(); showGlyphs(); toast(Glyphs.kind(k).name + ' Essence Lv. ' + Glyphs.peek(S).es[k]); }
function glIsleDay(k) { const i = Glyphs.isleDays.indexOf(k); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i] || ''; }
function glIsleName(id) { return id === 'rift' ? 'Prism Rift' : 'Isle of ' + Glyphs.kind(id).name; }
function glIslesView() {
  const today = Glyphs.isle(), left = Glyphs.isleLeft(S), T = Glyphs.isleT(S), cleared = (Glyphs.peek(S).cl || 0) >= T, will = Glyphs.will(S);
  const pins = Object.entries(GL_ISLES).map(([id, [x, y]]) => `<span class="gl-isle${id === today ? ' on' : ''}" style="left:${x}%;top:${y}%">${id === 'rift' ? glEmblemCell(10) : glEmblem(id)}<b>${id === 'rift' ? 'Prism Rift' : Glyphs.kind(id).name}</b><small>${id === today ? 'Open today' : 'Open on ' + glIsleDay(id).slice(0, 3)}</small></span>`).join('');
  const drops = (today === 'rift' ? Glyphs.primordial() : [today]).map(k => glEmblem(k)).join('');
  const why = Glyphs.isleWhy(S, stats().power);
  const tops = Math.min(Glyphs.tierMax, Glyphs.tier(S) + 1);
  const chips = Array.from({ length: tops }, (_, i) => i + 1).map(t => { const w = Glyphs.isleTierWhy(S, t);
    return `<button class="gl-tchip${t === T ? ' on' : ''}${w ? ' lock' : ''}" onclick="${w ? `toast('${esc(w)}')` : `glIsleTier(${t})`}">${denPlain}T${t}${w ? `<small>${t > Glyphs.tier(S) ? 'Lv. ' + (Glyphs.openLv + Glyphs.tierStep * (t - 1)) : Glyphs.willNeed(t) + ' WP'}</small>` : ''}</button>`; }).join('');
  return `<div class="gl-islestage"><div class="gl-islemap" style="--gl-bg:url('${artPath('glyph-isles')}')">${pins}</div></div>
    <div class="gl-islepanel"><h3>${glIsleName(today)} · T${T}</h3>
      <div class="gl-tchips">${chips}<span class="gl-will">Willpower <b>${fmt(will)}</b></span></div>
      <p class="gl-note">${today === 'rift' ? 'Sunday: every Primordial kind can drop.' : 'Today: ' + Glyphs.kind(today).name + ' glyphs.'} ${Glyphs.isleWaves} waves; ${Glyphs.islePieces} glyphs of the isle's tier, Skyshards and sometimes an essence. A higher tier needs hero level and Willpower (worn glyphs).</p>
      <div class="gl-drops">${drops}${bagIcon('glShard')}${bagIcon(Glyphs.essItem(today === 'rift' ? 'dew' : today))}</div>
      <div class="gl-isleacts"><span>Chances <b>${Math.max(0, left)}/${Glyphs.isleDaily}</b></span><span>Recommended ⚔ ${fmt(Glyphs.isleNeed(S))}</span><button class="gl-btn small" onclick="glTierPop()">${denPlain}Tier Preview</button></div>
      <div class="gl-isleacts two">${cleared ? `<button class="gl-btn${why ? ' off' : ''}" onclick="${why ? `toast('${esc(why)}')` : `glIsleGo('sweep')`}">${denPlain}Sweep</button>` : ''}<button class="gl-btn gold${why ? ' off' : ''}" onclick="${why ? `toast('${esc(why)}')` : `glIsleGo('fight')`}">${denPlain}Challenge</button></div></div>`;
}
function glIsleTier(t) { if (Glyphs.isleSetTier(S, t)) { save(); showGlyphs(); } }
function glEmblemCell(c) { return `<i class="gl-em" style="background-image:url('${artPath('glyph-emblems')}');background-position:${(c % 4) * 100 / 3}% ${Math.floor(c / 4) * 100 / 3}%"></i>`; }
// A Challenge is a short wave fight (2026-12-18, user photos of the reference's Fallen God Wars: 4 waves, a timer, "Obtain ..." lines, Exit /
// Once more (n)); Sweep pays at once once the tier was cleared. No Skip (dungeon rule). Rewards are paid before the fight is drawn.
const GL_FOES = { dew: 9, frost: 12, bloom: 14, storm: 19, ember: 21, gale: 26, rift: 31 }, GL_WAVE_MS = 4200;
function glIsleGo(mode) {
  const r = Glyphs.isleRun(S, stats().power); if (!r) return; if (typeof trailTick === 'function') trailTick('glyphisle'); save();
  if (mode === 'fight') return glIsleFight(r);
  showGlyphs(); glIsleResult(r, false);
}
function glIsleResult(r, fought) {
  const left = Glyphs.isleLeft(S), more = left > 0 && !Glyphs.isleWhy(S, stats().power);
  resultShow({ title: fought ? 'Victory!' : 'Swept!', kicker: glIsleName(r.isle) + ' · T' + r.tier, win: true, stars: fought ? 3 : null,
    body: `<div class="gl-won">${r.got.map(g => glTile(g.p)).join('')}</div><div class="bag-gains"><span class="bag-gain">${bagIcon('glShard')}<b>×${r.shards}</b></span>${r.ess ? `<span class="bag-gain">${bagIcon(Glyphs.essItem(r.ess))}<b>×1</b></span>` : ''}</div>${r.got.some(g => g.smelt) ? '<p class="gl-note">Bag full: some glyphs became Glyph Dust.</p>' : ''}`,
    buttons: more ? [['Exit', 'violet', ''], [`Once more (${left})`, 'gold', `glIsleGo('${fought ? 'fight' : 'sweep'}')`]] : [['Exit', 'gold', '']] });
}
function glIsleFight(r) {
  const room = $('.gl-room'); if (!room) return glIsleResult(r, true);
  document.getElementById('glFight')?.remove();
  const foe = w => artPath('guardian-t' + (w === Glyphs.isleWaves - 1 ? GL_FOES[r.isle] : 7 + ((GL_FOES[r.isle] + w * 5) % 22)));
  const ov = document.createElement('div'); ov.id = 'glFight'; ov.className = 'gl-fight';
  ov.innerHTML = `<div class="gl-fbg" style="--gl-bg:url('${artPath('glyph-isles')}')"></div>
    <div class="gl-fhud"><b>${glIsleName(r.isle)} · T${r.tier}</b><span>Wave <i id="glfW">1</i>/${Glyphs.isleWaves}</span><span>Remaining time <i id="glfT">05:00</i></span></div>
    <div class="gl-fside me"><span class="gl-fplat"></span><img src="${reinaWorldLookPath()}" alt=""></div>
    <div class="gl-fside foe"><span class="gl-fplat"></span><img id="glfFoe" src="${foe(0)}" alt=""><div class="gl-fhp"><i id="glfHp"></i></div></div>
    <div class="gl-fobtain" id="glfOb"></div><div class="gl-fnums" id="glfNums"></div>`;
  room.appendChild(ov);
  const drops = [...r.got.map(g => [glKindName(g.p), 1]), ['Skyshard', r.shards]].concat(r.ess ? [[Glyphs.kind(r.ess).name + ' Essence', 1]] : []);
  const per = Math.ceil(drops.length / Glyphs.isleWaves), t0 = Date.now(), total = GL_WAVE_MS * Glyphs.isleWaves, hit = Math.max(1, stats().power / 40);
  let w = 0, last = -1;
  const tick = () => {
    if (!document.getElementById('glFight')) return;
    const el = Date.now() - t0, wave = Math.min(Glyphs.isleWaves - 1, Math.floor(el / GL_WAVE_MS)), into = (el % GL_WAVE_MS) / GL_WAVE_MS;
    const sec = Math.max(0, 300 - Math.floor(el / 1000)); const T = document.getElementById('glfT'); if (T) T.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    if (wave !== w) { // the wave falls: its drops float in, the next foe steps in
      for (const [n, c] of drops.slice(w * per, w * per + per)) { const li = document.createElement('div'); li.className = 'gl-fob'; li.innerHTML = `Obtain <b>${esc(n)}</b> ×${c}`; document.getElementById('glfOb')?.appendChild(li); }
      w = wave; const f = document.getElementById('glfFoe'); if (f) { f.src = foe(w); f.classList.remove('in'); void f.offsetWidth; f.classList.add('in'); }
      const W = document.getElementById('glfW'); if (W) W.textContent = w + 1;
    }
    const hp = document.getElementById('glfHp'); if (hp) hp.style.width = (el >= total ? 0 : Math.max(0, 100 - into * 112)) + '%';
    const step = Math.floor(el / 380); if (step !== last && el < total) { last = step; const n = document.createElement('i'); const crit = step % 5 === 4;
      n.className = 'gl-fnum' + (crit ? ' crit' : ''); n.textContent = fmt(Math.round(hit * (crit ? 2.4 : .8 + (step * 37 % 10) / 20))); n.style.left = (58 + (step * 13 % 22)) + '%'; n.style.top = (34 + (step * 7 % 18)) + '%';
      document.getElementById('glfNums')?.appendChild(n); setTimeout(() => n.remove(), 900);
      const me = ov.querySelector('.me img'); me?.classList.remove('shot'); void me?.offsetWidth; me?.classList.add('shot'); }
    if (el >= total + 500) { for (const [n, c] of drops.slice(w * per)) { const li = document.createElement('div'); li.className = 'gl-fob'; li.innerHTML = `Obtain <b>${esc(n)}</b> ×${c}`; document.getElementById('glfOb')?.appendChild(li); }
      return setTimeout(() => { document.getElementById('glFight')?.remove(); if (screen === 'glyphs') showGlyphs(); glIsleResult(r, true); }, 1100); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function glKindName(p) { return Glyphs.kind(p.k).name + ' ' + Glyphs.slots[p.s].name; }
function glOakView() {
  const o = Glyphs.orb(glOrb), cur = o.cur === 'gold' ? uiIcon('gold') : o.cur === 'pearls' ? uiIcon('pearl') : uiIcon('prism');
  const have = o.cur === 'gold' ? S.gold || 0 : o.cur === 'pearls' ? S.pearls || 0 : S.scales || 0;
  const tabs = Glyphs.orbs.map(x => `<button class="gl-orbtab gl-o-${x.id}${x.id === glOrb ? ' on' : ''}" onclick="glOrb='${x.id}';showGlyphs()">${denPlain}<b>${x.name}</b>${x.art ? `<img src="${artPath(x.art)}" alt="">` : glEmblemCell(10)}</button>`).join('');
  return `<div class="gl-oakstage" style="--gl-bg:url('${artPath('glyph-oak')}')"><div class="gl-orbtabs">${tabs}</div>
      <div class="gl-orb">${o.art ? `<img src="${artPath(o.art)}" alt="">` : glEmblemCell(10)}</div>
      <button class="gl-prizes" onclick="glPrizePop('${o.id}')">${denPlain}Prize list</button>
      <button class="gl-prizes gl-basketbtn" onclick="glBasketPop()">${denPlain}Oak Basket ${(Glyphs.peek(S).tw || []).length}${(Glyphs.peek(S).tw || []).length && (Glyphs.peek(S).bag || []).length < Glyphs.bagMax ? '<i class="gl-dot"></i>' : ''}</button></div>
    <div class="gl-oakpanel"><h3>${o.name}</h3><p class="gl-note">${o.text} ${o.cur === 'gold' ? 'Wish ×10 keeps going while your gold lasts. ' : ''}Glyphs wait in the Oak Basket until you withdraw them. Each wish brings a glyph, Skyshards or an essence; the rarest are Demigod${o.id === 'prism' ? ' and Supreme' : ''} glyphs.</p>
      <div class="gl-oakacts">${[1, 10].map(n => { const why = Glyphs.orbWhy(S, o.id, n); return `<button class="gl-btn${n === 10 ? ' gold' : ''}${why ? ' off' : ''}" onclick="${why ? `toast('${esc(why)}')` : `glyphOrbDraw('${o.id}',${n})`}">${denPlain}Wish ×${n}<small>${cur}${fmt(o.cost * n)}</small></button>`; }).join('')}</div>
      <p class="gl-note small">You have ${cur} ${fmt(have)}.</p></div>`;
}
function glPrizeName(w) { return { wyrm: 'Supreme glyph (Dawnwyrm / Wisp / Halo)', demi: 'Demigod glyph (Moon / Star / Sky, Orange)', ess: 'Glyph Essence (Primordial / Demigod)', sess: 'Supreme Essence (Dawnwyrm / Wisp / Halo)', q3: 'Red glyph', q2: 'Orange glyph', q1: 'Purple glyph', shard: 'Skyshards ×2-4', q0: 'Blue glyph' }[w]; }
function glPrizePop(id) {
  const o = Glyphs.orb(id), rest = 100 - o.table.reduce((a, r) => a + r[1], 0);
  const rows = o.table.map(([w, p], i) => i === o.table.length - 1 ? [w, p + rest] : [w, p]).filter(r => r[1] > 0).map(([w, p]) => `<li><span>${glPrizeName(w)}</span><b>${+p.toFixed(3)}%</b></li>`).join('');
  glPop(`<div class="gl-card"><h3>${o.name} · prize list</h3><ul class="gl-rows prizes">${rows}</ul><p class="gl-note small">Glyphs come at your glyph tier. Wished glyphs go to the Oak Basket (${Glyphs.twMax} places); a full basket turns them into Glyph Dust.</p></div>`);
}
function glyphOrbDraw(id, n) {
  const out = Glyphs.draw(S, id, n); if (!out) return; if (typeof trailTick === 'function') trailTick('glyphwish', n); save(); wallet(); showGlyphs();
  const tiles = out.map(r => r.kind === 'piece' ? `<span class="gl-prz${r.perfect ? ' perfect' : ''}">${glTile(r.p)}</span>` : r.kind === 'shard' ? `<span class="bag-gain">${bagIcon('glShard')}<b>×${r.n}</b></span>` : `<span class="bag-gain">${bagIcon(Glyphs.essItem(r.k))}<b>×1</b></span>`).join('');
  resultShow({ title: out.some(r => r.perfect) ? 'Perfect wish!' : 'The Oak answers', kicker: Glyphs.orb(id).name + ' ×' + out.length, win: true, body: `<div class="gl-won">${tiles}</div>${out.some(r => r.tw) ? '<p class="gl-note">The glyphs wait in the Oak Basket.</p>' : ''}`, buttons: [['Oak Basket', 'violet', 'glBasketPop()'], ['Confirm', 'gold', '']] });
}
function glBasketPop() {
  const v = Glyphs.peek(S), tw = v.tw || [], room = Glyphs.bagMax - (v.bag || []).length;
  const cells = tw.map(p => glTile(p, `onclick="glBasketCard(${p.u})"`)).join('') + Array.from({ length: Math.max(0, 20 - tw.length) }, () => '<span class="gl-tile empty"></span>').join('');
  glPop(`<div class="gl-card gl-basket"><h3>Oak Basket · ${tw.length}/${Glyphs.twMax}</h3><p class="gl-note small">Glyphs from the Wishing Oak wait here (and glyphs that find the bag full). Withdraw moves as many as the bag holds (${Math.max(0, room)} free).</p>
    <div class="gl-twgrid">${cells}</div>
    <div class="gl-acts"><button class="gl-btn" onclick="glBasket('sort')">${denPlain}Organize</button><button class="gl-btn" onclick="glBasket('smelt')">${denPlain}Smelt Blue & Purple</button><button class="gl-btn gold${tw.length && room > 0 ? '' : ' off'}" onclick="glBasket('take')">${denPlain}Withdraw</button></div></div>`);
}
function glBasketCard(u) {
  const p = (Glyphs.peek(S).tw || []).find(x => x.u === u); if (!p) return; const K = Glyphs.kind(p.k), Q = Glyphs.quals[p.q];
  glPop(`<div class="gl-card" style="--qc:${Q.col}"><div class="gl-chead">${glTile(p)}<span><b>${K.name} ${Glyphs.slots[p.s].name}</b><small>${Glyphs.grades[K.g].name} · ${Q.name} ${glStars(p.st)} · T${p.t}</small><small>Glyph power ${fmt(wgCP(Glyphs.pieceSt(S, p)))}</small></span></div>
    <ul class="gl-rows">${glRows(Glyphs.pieceStats(p, 0, Glyphs.peek(S).es?.[p.k] || 0))}</ul><p class="gl-note small">In the Oak Basket: withdraw it to equip, advance or tier it up.</p>
    <div class="gl-acts"><button class="gl-btn" onclick="glBasketPop()">${denPlain}Back</button></div></div>`);
}
function glBasket(what) {
  if (what === 'take') { const n = Glyphs.twTake(S); if (!n) return toast((Glyphs.peek(S).tw || []).length ? 'The bag is full' : 'The basket is empty'); }
  else if (what === 'sort') Glyphs.twSort(S);
  else { const d = Glyphs.twSmelt(S, 1); if (!d) return toast('No Blue or Purple glyphs in the basket'); toast('+' + fmt(d) + ' Glyph Dust'); }
  save(); showGlyphs(); glBasketPop();
}
function glTierPop() {
  const T = Glyphs.tier(S), lv = Glyphs.lv(S);
  const rows = Array.from({ length: Glyphs.tierMax }, (_, i) => i + 1).map(t => { const L = Glyphs.openLv + Glyphs.tierStep * (t - 1), od = Glyphs.isleOddsAt(t);
    return `<div class="gl-tier${t === T ? ' on' : ''}${lv < L ? ' lock' : ''}"><b>T${t} Isle</b><span>Hero Lv. <i class="${lv >= L ? 'ok' : 'no'}">${L}</i></span><span>Willpower <i class="${Glyphs.will(S) >= Glyphs.willNeed(t) ? 'ok' : 'no'}">${Glyphs.willNeed(t)}</i></span><span>Recommended ⚔ ${fmt(Glyphs.isleNeedAt(t))}</span>
      <span class="gl-tq">${od.map((o, q) => o > 0 ? `<em style="--qc:${Glyphs.quals[q].col}">${Glyphs.quals[q].name} ${+(o * 100).toFixed(1)}%</em>` : '').join('')}</span></div>`; }).join('');
  glPop(`<div class="gl-card"><h3>Tier Preview</h3><p class="gl-note small">Hero Lv. ${lv} · Willpower ${fmt(Glyphs.will(S))}. A tier opens with its hero level and Willpower (every worn glyph: 100 x stars, more for better quality); higher tiers give glyphs of that tier, better qualities, more Skyshards.</p><div class="gl-tiers">${rows}</div></div>`);
}

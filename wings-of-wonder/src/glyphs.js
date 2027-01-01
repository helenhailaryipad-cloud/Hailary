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
  openLv: 935, tierStep: 45, tierMax: 12, bagMax: 300, twMax: 200, tuDust: 400, useBase: 2, useMore: 3, moreAt: 6, moreNeed: 3, starMax: 5, essMax: 10, shardDust: 100,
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
  // Willpower (2026-12-18): every worn glyph
  // gives willStar x stars x willQ[quality]; isle tier T opens with hero level AND willStep x (T - 1) willpower; the player picks the tier.
  willStar: 100, willQ: [1, 1.5, 2, 3], willStep: 850, isleWaves: 4,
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
// Screen `glyphs` (2027-01-01), every page in the one format on its own painting: Altar (she stands between the four pedestals, below her
// every spare glyph), Skills (rows), Essence, Isles (the sky with seven islands), Oak (the orb lies in its hands). Glyphs are enamel squares.
let glTab = 'altar', glEssK = 'dew', glOrb = 'dew', glFrom = 'home';
const GL_SPOTS = [[26.3, 26.4], [73.7, 26.4], [15.7, 38.4], [84.3, 38.4]];     // Crown, Ring, Codex, Talisman: the tops of the pedestals (% of the painting)
const GL_ISLES = { dew: [20, 18.5], frost: [78, 18.5], bloom: [16, 41], rift: [48, 47.5], storm: [84, 41], ember: [18, 65], gale: [80, 65] };
function glyphsOpen(from) { glFrom = from || 'home'; go('glyphs'); }
function glyphsBack() { go(glFrom === 'bag' ? 'cityBag' : 'home'); }
function glEmblemCell(c, cls = 'gl-em') { return `<i class="${cls}" style="background-image:url('${artPath('glyph-emblems')}');background-position:${(c % 4) * 100 / 3}% ${Math.floor(c / 4) * 100 / 3}%"></i>`; }
function glEmblem(k, cls) { return glEmblemCell(Glyphs.kind(k).cell, cls); }
function glSlotArt(s) { return `<i class="gl-sl" style="background-image:url('${artPath('glyph-slots')}');background-position:${(s % 2) * 100}% ${Math.floor(s / 2) * 100}%"></i>`; }
function glTile(p, extra = '', on = '', plus = '') { return `<button class="twg-t kit-sq gly-q ${on}" style="--rarity:${Glyphs.quals[p.q].col}" ${extra}>${denPlain}${glSlotArt(p.s)}${glEmblem(p.k, 'gl-em gly-e')}<small>T${p.t}${plus}</small><b>${p.st}★</b></button>`; }
function glVal(k, v) { return Glyphs.pct.has(k) ? (+v).toFixed(2).replace(/\.?0+$/, '') + '%' : fmt(v); }
function glName(k) { return (WonderGear.labels && WonderGear.labels[k]) || k; }
function glRows(o, next) { return `<div class="svp-r">${Object.keys({ ...o, ...(next || {}) }).map(k => { const up = next && next[k] !== undefined && next[k] !== (o[k] || 0); return `<p><span>${glName(k)}</span>${up && o[k] ? `<b>${glVal(k, o[k])}<i class="tri"></i></b>` : ''}<b class="${up ? 'up' : ''}">${glVal(k, up ? next[k] : o[k] || 0)}</b></p>`; }).join('')}</div>`; }
function glGo(k) { glTab = k; showGlyphs(); }
function glBtn(t, f, why, mk) { return `<button class="gml-play${why ? ' off' : ''}" ${!why && mk ? 'data-mk="1"' : ''} onclick="${why ? `toast('${esc(why).replace(/'/g, '’')}')` : f}">${denPlain}<b>${t}</b></button>`; }
function showGlyphs() {
  if (typeof bagArtVars === 'function') bagArtVars();
  if ((Glyphs.peek(S).tw || []).length && Glyphs.twTake(S)) save();   // whatever the Oak gave goes into the bag by itself
  const keep = document.querySelector('#main .gml-gly .skp-ls, #main .gml-gly .gly-bag')?.scrollTop || 0, was = document.querySelector('#main .gml-gly')?.className?.includes?.('gly-' + glTab);
  const o = (glTab === 'ess' ? glEssView : glTab === 'isles' ? glIslesView : glTab === 'oak' ? glOakView : glTab === 'skills' ? glSkillsView : glAltarView)(), v = Glyphs.peek(S), open = Glyphs.open(S);
  const free = open && (v.use || []).length < Glyphs.useCap(S) && Object.keys(v.sk || {}).some(k => !(v.use || []).includes(k));
  gmLobby({ id: `gly twg gml-side gly-${glTab} ${o.cls || ''}`, title: 'Elder Glyphs', rib: 1, bg: o.bg, back: 'glyphsBack()', wide: o.wide, top: o.top || [[bagIcon('glShard'), fmt(Glyphs.dustHave(S))]], pic: o.pic || '', frame: o.frame.filter(Boolean),
    bar: [['crown', 'Altar', "glGo('altar')", open && Glyphs.wornDue(S), glTab === 'altar'], ['star', 'Skills', "glGo('skills')", free, glTab === 'skills'], ['orb', 'Essence', "glGo('ess')", open && Glyphs.kinds.some(x => !Glyphs.essWhy(S, x.id)), glTab === 'ess'], ['flag', 'Isles', "glGo('isles')", open && Glyphs.isleLeft(S) > 0 && !Glyphs.isleWhy(S, stats().power), glTab === 'isles'], ['sprout', 'Oak', "glGo('oak')", 0, glTab === 'oak']],
    steps: [[glEmblem('dew'), 'Four of one kind', 'Purple with 4 stars or better: they wake a skill.'], [bagIcon('glShard'), 'Skyshards', 'Glyph dust makes the four places stronger.'], [wico('flag'), 'One isle a day', 'Two runs, glyphs of its kind.']], foot: 'A skill once learned stays yours.' });
  if (o.see !== undefined) kitMapLook();
  const e = document.querySelector('#main .gml-gly .skp-ls, #main .gml-gly .gly-bag'); if (e && was && keep) e.scrollTop = keep;
}
function glAltarView() {
  const st = Glyphs.set(S), v = Glyphs.peek(S);
  const slots = Glyphs.slots.map((sl, i) => { const p = Glyphs.worn(S, i), [x, y] = GL_SPOTS[i], e = Glyphs.enh(S, i);
    return `<span class="gly-p" style="left:${x}%;top:${y}%">${p ? glTile(p, `onclick="glCard(${p.u})"`, '', e ? ' +' + e : '') : `<span class="gly-q none" aria-label="${sl.name}">${glSlotArt(i)}</span>`}</span>`; }).join('');
  const bag = (v.bag || []).slice().sort((a, b) => b.q - a.q || b.st - a.st || b.t - a.t || (a.k < b.k ? -1 : 1)), spare = [0, 1].reduce((n, q) => Math.max(n, Glyphs.upTo(S, q).length), 0);
  const line = st ? (st.lv ? `${Glyphs.kind(st.k).skill[0]} <b>Lv. ${st.lv}</b>` : 'All four Purple with 4 stars wake the skill') : 'Four of one kind wake a skill';
  return { bg: 'glyph-altar', wide: kitMap('glyph-altar', `<img class="gly-me" src="${pcHeroFig()}" alt="">${slots}`),
    frame: [`<h2 class="skp-nm">${line}</h2>`, bag.length ? `<div class="gly-bag">${moreTiles(bag.map(p => glTile(p, `onclick="glCard(${p.u})"`, p.t > Glyphs.tier(S) ? 'dim' : '')), 'gly')}</div>` : '<p class="gml-line gly-none">No glyphs yet. Today\'s isle gives the first ones.</p>',
      gmlPlay(bag.length ? 'Equip best' : 'To the isle', bag.length ? 'glQuick()' : "glGo('isles')", gmlSide(wico('hammer'), 'Smelt' + (spare ? ' ' + spare : ''), 'glSmeltPop()'), `<p class="gly-w">Resolve <b>${fmt(Glyphs.will(S))}</b></p>`)] };
}
function glFindAny(u) { const v = Glyphs.peek(S); const i = (v.eq || []).findIndex(p => p && p.u === u); return i >= 0 ? { p: v.eq[i], slot: i } : { p: (v.bag || []).find(p => p.u === u), slot: -1 }; }
function glCard(u) {
  const { p, slot } = glFindAny(u); if (!p) return; const K = Glyphs.kind(p.k), es = Glyphs.peek(S).es?.[p.k] || 0, e = slot >= 0 ? Glyphs.enh(S, slot) : 0, st = Glyphs.pieceStats(p, e, es);
  const enh = slot >= 0 ? Glyphs.enhWhy(S, slot) : '', next = slot >= 0 && !enh ? Glyphs.pieceStats(p, e + 1, es) : null, dust = n => `<small>${fmt(n)} dust</small>`;
  const btn = (t, f, why, s = '') => `<button class="twg-b${why ? ' pale' : ''}" onclick="${why ? `toast('${esc(why).replace(/'/g, '’')}')` : f}">${denPlain}${t}${s}</button>`;
  popup(`<div class="ghl-got gqs-p gly-c"><h2>${K.name} ${Glyphs.slots[p.s].name}${e ? ' +' + e : ''}</h2><div class="gqs-s">${glTile(p)}</div>${glRows(st, next)}<p>Four ${K.name} glyphs: ${glName(K.skill[1])} +${K.skill[2]}% a level</p>
    <div class="gly-b">${slot >= 0 ? btn('Enhance', `glEnh(${slot})`, enh, dust(Glyphs.enhCost(S, slot))) : btn('Equip', `glEquip(${p.u})`, p.t > Glyphs.tier(S) ? 'Needs hero Lv. ' + (Glyphs.openLv + Glyphs.tierStep * (p.t - 1)) + '.' : '')}
    ${btn('One star more', `glAdv(${p.u})`, Glyphs.advWhy(S, p), '<small>takes 2 equal ones</small>')}${p.q >= 2 && p.t < Glyphs.tier(S) ? btn('T' + (p.t + 1), `glTierUp(${p.u})`, Glyphs.tuWhy(S, p), dust(Glyphs.tuCost(p))) : ''}${slot >= 0 ? btn('Take off', `glOff(${slot})`, '') : btn('Smelt', `glSmeltOne(${p.u})`, '', dust(Glyphs.smeltValue(p)).replace('<small>', '<small>+'))}</div></div>`);
}
function glEquip(u) { if (!Glyphs.equip(S, u)) return; save(); $('#modal').close(); showGlyphs(); glLearnNote(); }
function glLearnNote() { const st = Glyphs.set(S); if (st && st.lv && (Glyphs.peek(S).sk[st.k] || 0) === st.lv && !glLearnNote.seen?.[st.k + st.lv]) { glLearnNote.seen = { ...(glLearnNote.seen || {}), [st.k + st.lv]: 1 }; resultShow({ title: 'Glyph skill!', kicker: Glyphs.kind(st.k).skill[0] + ' · Lv. ' + st.lv, win: true, body: `<div class="gl-won">${glEmblem(st.k, 'gl-coreem')}</div>`, buttons: [['OK', 'gold', '']] }); } }
function glOff(i) { if (Glyphs.unequip(S, i)) { save(); $('#modal').close(); showGlyphs(); } }
function glEnh(i) { if (Glyphs.enhance(S, i)) { const u = Glyphs.worn(S, i).u; save(); showGlyphs(); glCard(u); } }
function glAdv(u) { const p = Glyphs.advance(S, u); if (!p) return; save(); showGlyphs(); glCard(p.u); glLearnNote(); }
function glTierUp(u) { const p = Glyphs.tierUp(S, u); if (!p) return; save(); showGlyphs(); glCard(p.u); }
function glSmeltOne(u) { Glyphs.smelt(S, [u]); save(); $('#modal').close(); showGlyphs(); }
function glQuick() { if (!Glyphs.open(S)) return toast('Opens at hero Lv. ' + Glyphs.openLv); const n = Glyphs.quick(S); save(); showGlyphs(); if (!n) toast('She wears the best ones already'); else glLearnNote(); }
function glSmeltPop() {
  const row = q => { const us = Glyphs.upTo(S, q), d = us.reduce((a, u) => a + Glyphs.smeltValue(Glyphs.find(S, u).p), 0); return `<div><span>${Glyphs.quals[q].name}${q ? ' and below' : ''} · ${us.length}</span><em>+${fmt(d)}</em><button class="twg-b${us.length ? '' : ' pale'}" ${us.length ? '' : 'disabled'} onclick="glSmeltQ(${q})">${denPlain}Smelt</button></div>`; };
  popup(`<h2>Smelt</h2><p>Spare glyphs become glyph dust. Worn ones stay.</p><div class="lby-list gly-sm">${[0, 1, 2].map(row).join('')}</div>`);
}
function glSmeltQ(q, ok) {
  const us = Glyphs.upTo(S, q); if (!us.length) return;
  if (q === 2 && !ok) return sureAsk('Smelt ' + us.length + ' glyphs?', [['lose', 'Every spare glyph up to Orange, better ones than you wear too.'], ['keep', 'Worn glyphs and Red ones.']], 'Smelt', () => glSmeltQ(q, true), { back: glSmeltPop });
  Glyphs.smelt(S, us); save(); $('#modal').close(); showGlyphs();
}
function glSkillsView() {
  const v = Glyphs.peek(S), cap = Glyphs.useCap(S);
  const rows = Glyphs.kinds.map(k => { const lv = v.sk?.[k.id] || 0, on = (v.use || []).includes(k.id), fx = Glyphs.skillFx(k.id, lv || 1);
    return { o: on ? 0 : lv ? 1 : 2, h: `<div class="skp-tk${on ? ' ready' : ''}${lv ? '' : ' shut'}"><span class="cup-p">${glEmblem(k.id)}</span><div><b>${k.skill[0]}</b><small>${Object.entries(fx).map(([a, b]) => glName(a) + ' +' + glVal(a, b)).join(', ')}</small></div><span class="skp-f">${lv ? lv + '/12' : ''}</span><div class="twg-act">${lv ? `<button class="twg-b${on ? '' : ' pale'}" onclick="glUse('${k.id}')">${denPlain}${on ? 'In use' : 'Use'}</button>` : `<span class="twg-off">4 ${k.name}</span>`}</div></div>` }; }).sort((a, b) => a.o - b.o);
  return { bg: 'glyph-altar', cls: 'gml-long', pic: '', frame: [`<h2 class="skp-nm">In use ${(v.use || []).length} of ${cap}</h2>`, `<div class="skp-ls">${rows.map(x => x.h).join('')}</div>`, cap < Glyphs.useMore ? `<p class="gml-line">Three skills at Lv. ${Glyphs.moreAt} open a third place</p>` : ''] };
}
function glUse(k) { if (!Glyphs.toggleUse(S, k)) return toast('All places are taken. Put one away first.'); save(); showGlyphs(); }
function glEssView() {
  const v = Glyphs.peek(S), k = glEssK, K = Glyphs.kind(k), n = v.es?.[k] || 0, why = Glyphs.essWhy(S, k), item = Glyphs.essItem(k), max = n >= Glyphs.essMax;
  const kinds = Glyphs.kinds.map(x => `<button class="twg-t kit-sq gly-k${x.id === k ? ' on' : ''}" style="--rarity:${x.col}" ${Glyphs.open(S) && !Glyphs.essWhy(S, x.id) ? 'data-mk="1"' : ''} aria-label="${x.name}" onclick="glEssK='${x.id}';showGlyphs()">${denPlain}${glEmblem(x.id)}<b>${v.es?.[x.id] || 0}</b></button>`).join('');
  return { bg: 'glyph-altar', pic: `<div class="gly-big">${glEmblem(k, 'gl-coreem')}</div>`,
    frame: [`<h2 class="skp-nm">${K.name} ${max ? 'Lv. ' + n : `Lv. ${n} <i class="tri"></i> ${n + 1}`}</h2>`, `<div class="gly-ks">${kinds}</div>`, glRows(Glyphs.essFx(k, n), max ? null : Glyphs.essFx(k, n + 1)),
      max ? '<p class="gml-line">The highest level</p>' : `<div class="gml-go frg-go"><span class="frg-c" onclick="bagOpen('i:${item}')">${fgCost(bagIcon(item), Glyphs.have(S, item), n + 1)}</span>${glBtn(n ? 'Upgrade' : 'Wake', `glEssUp('${k}')`, why, 1)}<span class="frg-r gly-w">${K.g ? 'From the Oak' : glIsleDay(k).slice(0, 3) + ', Sun'}</span></div>`] };
}
function glEssUp(k) { if (!Glyphs.essUp(S, k)) return; save(); showGlyphs(); }
function glIsleDay(k) { const i = Glyphs.isleDays.indexOf(k); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i] || ''; }
function glIsleName(id) { return id === 'rift' ? 'Prism Rift' : 'Isle of ' + Glyphs.kind(id).name; }
let glIsleSay = '';
function glIslesView() {
  const today = Glyphs.isle(), left = Math.max(0, Glyphs.isleLeft(S)), T = Glyphs.isleT(S), cleared = (Glyphs.peek(S).cl || 0) >= T, why = Glyphs.isleWhy(S, stats().power), tops = Math.min(Glyphs.tierMax, Glyphs.tier(S) + 1), say = glIsleSay; glIsleSay = '';
  const pins = Object.entries(GL_ISLES).map(([id, [x, y]]) => `<span class="lrs-m gly-i${id === today ? ' on' : ''}" style="left:${x}%;top:${y}%"><b>${id === 'rift' ? 'Prism Rift' : Glyphs.kind(id).name}</b><small>${id === today ? 'Today' : glIsleDay(id).slice(0, 3)}</small></span>`).join('');
  const tiers = Array.from({ length: tops }, (_, i) => i + 1).map(t => { const w = Glyphs.isleTierWhy(S, t); return [`T${t}${w ? ' ' + wico('lock') : ''}`, w ? `glIsleSay='${esc(w).replace(/'/g, '’')}';showGlyphs()` : `glIsleTier(${t})`, t === T]; });
  const item = Glyphs.essItem(today === 'rift' ? 'dew' : today), kinds = today === 'rift' ? Glyphs.primordial() : [today];
  return { bg: 'glyph-isles', wide: kitMap('glyph-isles', pins, GL_ISLES[today][1] / 100 - .05), see: 1, cls: 'low',
    frame: [`<h2 class="skp-nm">${glIsleName(today)}</h2>`, gmlTabs(tiers), `<div class="skp-all gly-d">${kinds.map(k => kitSq(glEmblem(k), 1, Glyphs.kind(k).col, Glyphs.kind(k).name + ' glyphs', `toast('${Glyphs.kind(k).name} glyphs of tier ${T}')`)).join('')}${kitItem('glShard', 1)}${kitItem(item, 1)}</div>`,
      `<p class="gml-line cup-l">${say ? `<span>${say}</span>` : `<span>Runs <b>${left}/${Glyphs.isleDaily}</b></span><span>Needed <b class="${stats().power >= Glyphs.isleNeed(S) ? 'ok' : ''}">${fgShort(Glyphs.isleNeed(S))}</b></span><span>Resolve <b>${fmt(Glyphs.will(S))}</b></span>`}</p>`,
      `<div class="twg-two">${cleared ? glBtn('Sweep', "glIsleGo('sweep')", why, 1) : ''}${glBtn('Fight', "glIsleGo('fight')", why, !cleared)}</div>`] };
}
function glIsleTier(t) { if (Glyphs.isleSetTier(S, t)) { save(); showGlyphs(); } }
// A Challenge is a short wave fight (four waves, no Skip: dungeon rule); Sweep pays at once once the tier was cleared. Paid before the fight is drawn.
const GL_FOES = { dew: 9, frost: 12, bloom: 14, storm: 19, ember: 21, gale: 26, rift: 31 }, GL_WAVE_MS = 4200;
function glIsleGo(mode) {
  const r = Glyphs.isleRun(S, stats().power); if (!r) return; if (typeof trailTick === 'function') trailTick('glyphisle'); save();
  if (mode === 'fight') return glIsleFight(r);
  showGlyphs(); glIsleResult(r, false);
}
function glIsleResult(r, fought) {
  const left = Glyphs.isleLeft(S), more = left > 0 && !Glyphs.isleWhy(S, stats().power);
  resultShow({ title: fought ? 'Victory!' : 'Swept!', kicker: glIsleName(r.isle) + ' · T' + r.tier, win: true, stars: fought ? 3 : null,
    body: `<div class="gl-won">${r.got.map(g => glTile(g.p)).join('')}</div><div class="bag-gains"><span class="bag-gain">${bagIcon('glShard')}<b>×${r.shards}</b></span>${r.ess ? `<span class="bag-gain">${bagIcon(Glyphs.essItem(r.ess))}<b>×1</b></span>` : ''}</div>${r.got.some(g => g.smelt) ? '<p>Your bag is full: some became glyph dust.</p>' : ''}`,
    buttons: more ? [['OK', 'violet', ''], [`Once more (${left})`, 'gold', `glIsleGo('${fought ? 'fight' : 'sweep'}')`]] : [['OK', 'gold', '']] });
}
function glIsleFight(r) {
  if (typeof document.querySelectorAll !== 'function' || !document.querySelector('.gml-gly')) return glIsleResult(r, true);
  const N = Glyphs.isleWaves, art = w => 'guardian-t' + (w === N - 1 ? GL_FOES[r.isle] : 7 + ((GL_FOES[r.isle] + w * 5) % 22)), bg = { dew: 'realm-pet', frost: 'realm-solo', bloom: 'realm-totem', storm: 'realm-element', ember: 'realm-wyrm', gale: 'realm-dawn' }[r.isle] || 'realm-maze';
  const drops = [...r.got.map(g => [glTileArt(g.p), glKindName(g.p), 1]), [bagIcon('glShard'), 'Skyshard', r.shards]].concat(r.ess ? [[bagIcon(Glyphs.essItem(r.ess)), Glyphs.kind(r.ess).name + ' Essence', 1]] : []), per = Math.ceil(drops.length / N);
  $('#main').innerHTML = crwPage({ bg, me: arfCard(esc(heroNm()), glIsleName(r.isle)), foe: arfCard('<span class="crw-t2"></span>', '<span class="crw-t3"></span>'), more: '<div class="crw-get"></div>' });
  const page = document.querySelector('.crw-box'); crwHunt({ bg, ring: { 'realm-pet': .5, 'realm-solo': .75, 'realm-totem': .74, 'realm-element': .69, 'realm-dawn': .62, 'realm-maze': .62 }[bg] || .7, foe: { art: art(0) } });
  crwRun({ n: N, live: () => screen === 'glyphs' && document.querySelector('.crw-box') === page, foe: i => ({ art: art(i), name: Realms.pool.find(x => x[0] === art(i))?.[1] || 'Isle Warden', sub: 'T' + r.tier + ' · ' + (i + 1) + ' / ' + N }), fell: i => drops.slice(i * per, i * per + per), end: () => 'Victory!', done: () => { if (screen !== 'glyphs') return; showGlyphs(); glIsleResult(r, true); } });
}
function glTileArt(p) { return glEmblem(p.k); }
function glKindName(p) { return Glyphs.kind(p.k).name + ' ' + Glyphs.slots[p.s].name; }
function glOakView() {
  const o = Glyphs.orb(glOrb), cur = o.cur === 'gold' ? uiIcon('gold') : o.cur === 'pearls' ? uiIcon('pearl') : uiIcon('prism'), have = o.cur === 'gold' ? S.gold || 0 : o.cur === 'pearls' ? S.pearls || 0 : S.scales || 0;
  const pic = x => x.art ? `<img src="${artPath(x.art)}" alt="">` : glEmblemCell(10), full = (Glyphs.peek(S).tw || []).length;
  return { bg: 'glyph-oak', cls: 'low', top: [[cur, fgBank(have)]], wide: kitMap('glyph-oak', `<span class="gly-o">${pic(o)}</span>`),
    frame: [`<h2 class="skp-nm">${o.name}</h2>`, gmlTiles(Glyphs.orbs.map(x => [pic(x), x.name, `glOrb='${x.id}';showGlyphs()`, x.id === glOrb])), `<p class="gml-line">${full ? `Your bag is full, ${full} glyphs wait. Smelt some.` : o.id === 'prism' ? 'Here Supreme glyphs come from' : 'A glyph, Skyshards or an essence every time'}</p>`,
      `<div class="gml-go gly-g">${gmlSide(wico('gift'), 'Chances', `glPrizePop('${o.id}')`)}${[1, 10].map(n => { const why = Glyphs.orbWhy(S, o.id, n); return `<button class="gml-play${why ? ' off' : ''}" onclick="${why ? `toast('${esc(why).replace(/'/g, '’')}')` : `glyphOrbDraw('${o.id}',${n})`}">${denPlain}<b>×${n} ${cur}${fgShort(o.cost * n)}</b></button>`; }).join('')}</div>`] };
}
function glPrizeName(w) { return { wyrm: 'Supreme glyph', demi: 'Demigod glyph', ess: 'Essence', sess: 'Supreme essence', q3: 'Red glyph', q2: 'Orange glyph', q1: 'Purple glyph', shard: 'Skyshards 2-4', q0: 'Blue glyph' }[w]; }
function glPrizePop(id) {
  const o = Glyphs.orb(id), rest = 100 - o.table.reduce((a, r) => a + r[1], 0);
  popup(`<h2>${o.name}</h2><div class="lby-list">${o.table.map(([w, p], i) => [w, i === o.table.length - 1 ? p + rest : p]).filter(r => r[1] > 0).map(([w, p]) => `<div><span>${glPrizeName(w)}</span><em>${+p.toFixed(3)}%</em></div>`).join('')}</div>`);
}
function glyphOrbDraw(id, n) {
  const out = Glyphs.draw(S, id, n); if (!out) return; if (typeof trailTick === 'function') trailTick('glyphwish', n); Glyphs.twTake(S); save(); wallet(); showGlyphs();
  const tiles = out.map(r => r.kind === 'piece' ? glTile(r.p, '', r.perfect ? 'perfect' : '') : r.kind === 'shard' ? kitItem('glShard', r.n) : kitItem(Glyphs.essItem(r.k), 1)).join(''), again = !Glyphs.orbWhy(S, id, n);
  resultShow({ title: out.some(r => r.perfect) ? 'What a wish!' : 'The Oak answers', kicker: Glyphs.orb(id).name + ' ×' + out.length, win: true, body: `<div class="gl-won">${tiles}</div>`, buttons: again ? [['OK', 'violet', ''], [`Once more ×${n}`, 'gold', `glyphOrbDraw('${id}',${n})`]] : [['OK', 'gold', '']] });
}

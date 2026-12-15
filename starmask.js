'use strict';
// Starmask room (2026-12-08, 9 user photos of the reference's "Divine Mask" page: a floating mask on the night sky, "T0 Cultivator Mask",
// power plate, Basic attributes / Cultivation Attributes / Cultivation round buttons, four grade tabs Heroic / Immort / Epoch / Supreme with four
// masks each (purple, orange, red, pink), Lv.70 423/2442 bar, four stats with the gain of the next level (HP 25.15K +507, DEF 539 +10, ELEM. ATK
// 898 +18, ELEM. DEF 898 +18), a Heroic Soul Stone tile "82" and an Enhance button; side tabs Enhance / Tier-up: the Tier-up page shows the
// ACTIVATION stats (Cultivator HP +42000, DEF +900, ELEM. ATK / DEF +1500; Wisdom ATK +2310, ARP +990, ELEM +1650 ... T2 = 3 x) and the mask item
// n/need (0/1 at T0, 0/3 at T2); bottom tabs Diviniform / Parasite / Divine Mask / Mind). Own names, art and numbers (flat ~1/4: an early system).
// Cultivation Attributes and Cultivation have no photos and are not built. Placeholders.
// - Four grades (`grades`: Valiant, Sage, Eon, Sovereign, stat x 1 / 2.2 / 4.8 / 10) of four fox-spirit masks (`names`); the masks of one grade
//   stand at x1 / 1.1 / 1.2 / 1.3 of its base like the photos; masks 1 and 3 give HP / DEF / ELEM. ATK / ELEM. DEF, masks 2 and 4 ATK / ARP /
//   ELEM. ATK / ELEM. DEF. Second photo set (Immortal grade: Conquest / Royal / Thunder / Dominance): activation x1.6 of Heroic (Conquest HP +67,200),
//   a mask not activated yet shows the Lv.0 page with the mask item 0/1 and Activate, need at Lv.0 3,211 / 3,467 / 3,722 (+8.7% a mask).
//   Third photo set (Epoch grade: Ancient Dragon / Beast King / Saint / Demon Slayer): activation x2.56 (= 1.6 squared; Ancient Dragon HP +107,520 DEF +2,304 ELEM
//   +3,850, Saint HP +129,024, Beast King ATK +5,913, Demon Slayer ATK +6,988), need at Lv.0 4,772 for the first mask. Supreme = 1.6 cubed (guess).
// - A mask item activates a mask (T0); each further copy is a tier: T -> T+1 needs T + 1 copies and adds the activation stats once more (photo: T2
//   = 3 x the activation). Level stats: act x (0.0048 + 0.00511 L + 0.00005 L (L + 1)) (the first level gives about double a later one: Heroic Lv.0 +27, Lv.1 +14, Lv.2 +14) (fits the photos' Lv.60 / 70 / 92 / 99 totals and gains); cap 100 + 50 T.
// - Soul stones (one kind a grade, 50 points each) level the mask: `need(L)` = (1000 + 20 L) x grade need x mask step.
// - Sources: its Material Dungeon Masquerade Hall (`MatDun.list` id `starmask`: Valiant stones, the higher grades' stones and mask copies from
//   the harder floors) and guardians.
// Optional save `S.starmask {m:{maskId:{t,l,p}}}` (`Starmask.valid`). UI below STARMASK_UI.
const Starmask = {
  tierMax: 10, capBase: 200, capStep: 50,
  grades: [
    { id: 1, name: 'Valiant', mul: 1, base: 1750, slope: 10.5, cur: [7.48, .03434], pts: 100, stone: 'mkStone1', rar: 'p', open: 250, copy: [.04, .05, .06, .08], names: ['Dusk Warden Mask', 'Amberwing Mask', 'Cinderfang Mask', 'Blossomclaw Mask'] },
    { id: 2, name: 'Sage', mul: 1.6, base: 2955, slope: 15, cur: [11.66, .02796], pts: 400, stone: 'mkStone2', rar: 'o', open: 300, copy: [0, .03, .04, .05], names: ['Tideglass Mask', 'Goldleaf Mask', 'Nightsea Mask', 'Jadeveil Mask'] },
    { id: 3, name: 'Eon', mul: 2.56, base: 4772, slope: 24, cur: [18, .028], pts: 1600, stone: 'mkStone3', rar: 'r', open: 350, copy: [0, 0, .02, .03], names: ['Aurora Mask', 'Eclipse Mask', 'Solstice Mask', 'Zenith Mask'] },
    { id: 4, name: 'Sovereign', mul: 4.096, base: 3912, slope: 20, istep: .0703, elem: [1538, 1600, 1663, 1725], cur: [17, .03], pts: 6400, stone: 'mkStone4', rar: 'r', open: 400, copy: [0, 0, 0, .012], names: ['Celestial Mask', 'Crimson Crown Mask', 'Abyssal Crown Mask', 'Prismatic Crown Mask'] }],
  step: [1, 1.1, 1.2, 1.3],
  kinds: [{ health: 10500, defense: 225, elementalAttack: 375, elementalDefense: 375 }, { attack: 525, penetration: 225, elementalAttack: 375, elementalDefense: 375 }],
  grade(g) { return this.grades[g - 1]; },
  id(g, i) { return 'mk' + g + (i + 1); },
  // every mask: { id, g, i, name, step, kind (0 HP / 1 ATK type) }
  all: [],
  mask(id) { return this.all.find(m => m.id === id); },
  cap(t) { return this.capBase + this.capStep * t; },
  // bar size: Heroic photos Lv.70 2,442 (mask 1), Lv.99 3,562 and Lv.103 3,803 (mask 4); Immortal Lv.95 4,315 and Lv.96 4,332 (mask 1); Eon / Sovereign curves are guesses; +4.7% from Lv.100
  need(m, lv) { const g = this.grade(m.g); return Math.round((g.base + g.cur[0] * lv + g.cur[1] * lv * lv) * (1 + m.i * (g.istep || .0866)) * (lv >= 100 ? 1.047 : 1)); },
  // every mask stat x `statMul` (economy pass 2026-12-15: the room gave 18% of power 90 days after it opened, about twice the other rooms)
  statMul: .5,
  act(m) { const k = this.kinds[m.kind], x = this.step[m.i] * this.grade(m.g).mul * this.statMul, out = {}; const g = this.grade(m.g); for (const [key, n] of Object.entries(k)) out[key] = (g.elem && key.startsWith('elemental')) ? Math.round(g.elem[m.i] * this.statMul) : Math.round(n * x); return out; },
  lvl(m, lv) { const f = lv > 0 ? .0049 + .00495 * lv + .0000507 * lv * lv : 0, out = {}; for (const [key, n] of Object.entries(this.act(m))) out[key] = Math.round(n * f * 10) / 10; return out; },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.starmask; return v && typeof v === 'object' && !Array.isArray(v) && v.m && typeof v.m === 'object' ? v : { m: {} }; },
  state(s) { s.starmask ??= {}; s.starmask.m ??= {}; return s.starmask; },
  entry(s, id) { return this.data(s).m[id] || null; },
  tier(s, id) { return this.entry(s, id)?.t ?? -1; },
  level(s, id) { return this.entry(s, id)?.l ?? 0; },
  owned(s) { return Object.keys(this.data(s).m).filter(id => this.mask(id)); },
  bonus(s) {
    const out = {}; if (!s?.starmask) return out;
    for (const [id, e] of Object.entries(this.data(s).m)) {
      const m = this.mask(id); if (!m) continue;
      for (const [k, n] of Object.entries(this.act(m))) out[k] = (out[k] || 0) + n * (e.t + 1);
      for (const [k, n] of Object.entries(this.lvl(m, e.l))) out[k] = (out[k] || 0) + n;
    }
    for (const g of [1, 2, 3, 4]) { const c = this.cultData(s, g); if (c.l) for (const [k, n] of Object.entries(this.cultStats(c.l, g))) out[k] = (out[k] || 0) + n; }
    // Cultivation: Basic DEF / ARP % scale the masks' own DEF / ARP, Divine Basic Attr % scales every mask stat, the rest are plain stats
    const fx = {}; for (const g of [1, 2, 3, 4]) for (const [k, n] of Object.entries(this.cultFx(s, g))) fx[k] = (fx[k] || 0) + n;
    const all = 1 + (fx.divBasic || 0) / 100;
    for (const [k, f] of [['defense', 'basicDef'], ['penetration', 'basicArp'], ['health', 'basicHealth'], ['attack', 'basicAttack']]) if (out[k]) out[k] *= 1 + (fx[f] || 0) / 100;
    for (const k of Object.keys(out)) out[k] = Math.round(out[k] * all * 10) / 10;
    for (const [k, n] of Object.entries(fx)) if (!['basicDef', 'basicArp', 'basicHealth', 'basicAttack', 'divBasic'].includes(k)) out[k] = Math.round(((out[k] || 0) + n) * 10) / 10;
    return out;
  },
  // ---- Cultivation (2026-12-08, 10 photos of the reference's Cultivation page, Heroic and Supreme): each GRADE has its own cultivation level 0-100 over
  // its masks (stats = the level stats of the grade's 4th mask, as the photos' Lv.0 gains equal that mask's), three slots that open at Lv. 30 / 60 / 100, each
  // Dark or Light (random when it opens, flipped with a Duality Crystal), and a central Divinity from the three slots. Heroic and Supreme rows are from the photos
  // (flat / 4), Sage and Eon are our own steps between them.
  cult: {
    max: 100, slotAt: [30, 60, 100], flip: 'mkFlip', need: [5, 4, 3, 2],
    slotsBy: [
      [{ dark: { health: 6250, elementalDefense: 313 }, light: { attack: 313, elementalAttack: 313 } }, { dark: { basicHealth: 7 }, light: { basicAttack: 7 } }, { dark: { dodge: 3 }, light: { accuracy: 3 } }],
      [{ dark: { health: 16000, elementalDefense: 800 }, light: { attack: 800, elementalAttack: 800 } }, { dark: { basicHealth: 14 }, light: { basicAttack: 14 } }, { dark: { dodge: 2.4, critResistance: .8 }, light: { accuracy: 2.4, crit: .8 } }],
      [{ dark: { basicDef: 18 }, light: { basicArp: 18 } }, { dark: { defensePercent: 2 }, light: { penetrationPercent: 2 } }, { dark: { dodge: 2.1, critResistance: 1.2 }, light: { accuracy: 2.1, crit: 1.2 } }],
      [{ dark: { basicDef: 32 }, light: { basicArp: 32 } }, { dark: { defensePercent: 3.5 }, light: { penetrationPercent: 3.5 } }, { dark: { dodge: 1.8, critResistance: 1.6 }, light: { accuracy: 1.8, crit: 1.6 } }]],
    divBasicBy: [8, 14, 22, 30.4], divGiveBy: [1, 2, 3, 3.5],
    divs: [{ id: 'darkgod', name: 'Dark God', dark: 3, key: 'healthPercent' }, { id: 'chaos', name: 'Chaos', dark: 2, key: 'healthPercent' },
      { id: 'order', name: 'Order', dark: 1, key: 'attackPercent' }, { id: 'holy', name: 'Holy', dark: 0, key: 'attackPercent' }]
  },
  cultSlots(g) { return this.cult.slotsBy[g - 1]; },
  cultItem(g) { return g === 4 ? 'mkTest' : 'mkTest' + g; },
  cultDivBasic(g) { return this.cult.divBasicBy[g - 1]; },
  cultDivs(g) { return this.cult.divs.map(d => ({ ...d, give: { [d.key]: this.cult.divGiveBy[g - 1] } })); },
  cultData(s, g = 4) {
    const st = s?.starmask, v = st?.cg?.[g] ?? (g === 4 ? st?.c : undefined);
    return v && typeof v === 'object' && !Array.isArray(v) ? { l: v.l || 0, s: Array.isArray(v.s) ? v.s : [0, 0, 0], pv: Array.isArray(v.pv) ? v.pv : null } : { l: 0, s: [0, 0, 0], pv: null };
  },
  cultState(s, g = 4) {
    const st = this.state(s); st.cg ??= {};
    if (!st.cg[g]) { st.cg[g] = (g === 4 && st.c) ? st.c : { l: 0, s: [0, 0, 0], pv: null }; if (g === 4) delete st.c; }
    return st.cg[g];
  },
  cultNeed(l, g = 4) { return this.cult.need[g - 1] + Math.floor(l / 20); },
  cultStats(l, g = 4) { return this.lvl({ g, i: 3, kind: 1 }, l); },
  cultWhy(s, g = 4) {
    const c = this.cultData(s, g); if (c.l >= this.cult.max) return 'Highest cultivation level reached.';
    const n = this.cultNeed(c.l, g), it = this.cultItem(g); if (this.have(s, it) < n) return 'Need ' + n + ' × ' + this.items[it].name + ' (you have ' + this.have(s, it) + '). Masquerade Hall gives them.';
    return '';
  },
  cultUp(s, rng, g = 4) {
    if (this.cultWhy(s, g)) return null; const c = this.cultState(s, g); this.take(s, this.cultItem(g), this.cultNeed(c.l, g)); c.l++; let opened = -1;
    this.cult.slotAt.forEach((at, i) => { if (c.l === at) { c.s[i] = (rng || Math.random)() < .5 ? 1 : 2; opened = i; } });
    return { lv: c.l, opened };
  },
  slotSide(s, i, g = 4) { return this.cultData(s, g).s[i] || 0; },   // 0 closed, 1 Dark, 2 Light
  divinity(s, g = 4) {
    const sd = this.cultData(s, g).s; if (sd.some(x => !x)) return null;
    const d = sd.filter(x => x === 1).length; return this.cultDivs(g).find(x => x.dark === d);
  },
  cultFx(s, g = 4) {
    const out = {}, c = this.cultData(s, g), add = o => { for (const [k, n] of Object.entries(o)) out[k] = (out[k] || 0) + n; };
    c.s.forEach((side, i) => { if (side) add(this.cultSlots(g)[i][side === 1 ? 'dark' : 'light']); });
    const d = this.divinity(s, g); if (d) { add(d.give); out.divBasic = this.cultDivBasic(g); }
    return out;
  },
  flipWhy(s, g = 4) {
    const c = this.cultData(s, g); if (!c.s.some(x => x)) return 'No slot is open yet: it opens at cultivation Lv. ' + this.cult.slotAt[0] + '.';
    if (this.have(s, this.cult.flip) < 1) return 'Need 1 Duality Crystal (you have ' + this.have(s, this.cult.flip) + '). Masquerade Hall (hard floors) gives them.';
    return '';
  },
  // spends a crystal and shows what every open slot would become; applied or dropped afterwards
  flipRoll(s, rng, g = 4) {
    if (this.flipWhy(s, g)) return false; const c = this.cultState(s, g); this.take(s, this.cult.flip, 1);
    c.pv = c.s.map(x => x ? ((rng || Math.random)() < .5 ? 1 : 2) : 0); return true;
  },
  flipApply(s, g = 4) { const c = this.cultState(s, g); if (!c.pv) return false; c.s = c.pv.slice(); c.pv = null; return true; },
  flipDrop(s, g = 4) { this.cultState(s, g).pv = null; },
  // Activate (no entry yet) or Tier-up: one copy of the mask item, T + 1 copies for a tier
  copiesNeed(s, id) { const t = this.tier(s, id); return t < 0 ? 1 : t + 1; },
  tierWhy(s, id) {
    const m = this.mask(id); if (!m) return 'Unknown mask.'; const t = this.tier(s, id);
    if (t >= this.tierMax) return 'Highest tier reached.';
    if (this.have(s, id) < this.copiesNeed(s, id)) return 'Need ' + this.copiesNeed(s, id) + ' × ' + m.name + ' (you have ' + this.have(s, id) + '). Masquerade Hall (Gameplay, Material) gives them.';
    return '';
  },
  tierUp(s, id) {
    if (this.tierWhy(s, id)) return false;
    const n = this.copiesNeed(s, id); this.take(s, id, n); const v = this.state(s);
    if (v.m[id]) v.m[id].t++; else v.m[id] = { t: 0, l: 0, p: 0 };
    return true;
  },
  enhanceWhy(s, id) {
    const m = this.mask(id); if (!m) return 'Unknown mask.'; const e = this.entry(s, id);
    if (!e) return 'Activate the mask first.';
    if (e.l >= this.cap(e.t)) return 'Level cap reached: tier the mask up to raise it (Lv.' + this.cap(e.t + 1) + ' at T' + (e.t + 1) + ').';
    if (this.have(s, this.grade(m.g).stone) < 1) return 'No ' + this.grade(m.g).name + ' Soul Stones. Masquerade Hall (Gameplay, Material) and guardians give them.';
    return '';
  },
  // one stone: its points go into the bar, the level rises while the bar is full
  feed(s, id) {
    const m = this.mask(id), e = this.entry(s, id); if (!m || !e || e.l >= this.cap(e.t)) return 0;
    const st = this.grade(m.g).stone; if (this.have(s, st) < 1) return 0;
    this.take(s, st, 1); e.p += this.grade(m.g).pts;
    while (e.l < this.cap(e.t) && e.p >= this.need(m, e.l)) { e.p -= this.need(m, e.l); e.l++; }
    if (e.l >= this.cap(e.t)) e.p = 0;
    return this.grade(m.g).pts;
  },
  // Enhance: stones until the level rises (or they run out); all = everything she has
  enhance(s, id, all) {
    if (this.enhanceWhy(s, id)) return { n: 0, lv: 0 };
    const e = this.entry(s, id), lv0 = e.l; let n = 0;
    while (e.l < this.cap(e.t) && this.have(s, this.grade(this.mask(id).g).stone) > 0 && (all || e.l === lv0)) { this.feed(s, id); n++; }
    return { n, lv: e.l - lv0 };
  },
  due(s) {
    if (!s) return false;
    if ([1, 2, 3, 4].some(g => !this.cultWhy(s, g))) return true;
    return this.all.some(m => { const e = this.entry(s, m.id); return !this.tierWhy(s, m.id) || (e && !this.enhanceWhy(s, m.id)); });
  },
  // Masquerade Hall: Valiant stones are the dungeon's `mat`; the rest per run and difficulty 0-3 (`dungeonPay`)
  hall: {},
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    const cOk = c => {
      const side = x => x === 0 || x === 1 || x === 2;
      if (!c || typeof c !== 'object' || !Number.isInteger(c.l) || c.l < 0 || c.l > this.cult.max || !Array.isArray(c.s) || c.s.length !== 3 || !c.s.every(side)) return false;
      if (!this.cult.slotAt.every((at, i) => (c.l >= at) === !!c.s[i])) return false;
      return c.pv == null || (Array.isArray(c.pv) && c.pv.length === 3 && c.pv.every(side) && c.pv.every((x, i) => !!x === !!c.s[i]));
    };
    if (v && v.c !== undefined && !cOk(v.c)) return false;
    if (v && v.cg !== undefined && (!v.cg || typeof v.cg !== 'object' || Array.isArray(v.cg) || !Object.entries(v.cg).every(([g, c]) => ['1', '2', '3', '4'].includes(g) && cOk(c)))) return false;
    if (!v || typeof v !== 'object' || Array.isArray(v) || !v.m || typeof v.m !== 'object' || Array.isArray(v.m)) return false;
    return Object.entries(v.m).every(([id, e]) => { const m = this.mask(id); return !!m && !!e && int(e.t) && e.t <= this.tierMax && Number.isInteger(e.l) && e.l >= 0 && e.l <= this.cap(e.t) && int(e.p) && (e.l < this.cap(e.t) ? e.p < this.need(m, e.l) : e.p === 0); });
  }
};
for (const g of Starmask.grades) g.names.forEach((name, i) => Starmask.all.push({ id: Starmask.id(g.id, i), g: g.id, i, name, kind: i % 2 }));
Starmask.hall.mkStone2 = [0, 3, 5, 8];
Starmask.hall.mkStone3 = [0, 0, 3, 6];
Starmask.hall.mkStone4 = [0, 0, 0, 3];
Starmask.hall.mkTest1 = [1, 2, 2, 3];
Starmask.hall.mkTest2 = [0, 1, 2, 2];
Starmask.hall.mkTest3 = [0, 0, 1, 2];
Starmask.hall.mkTest = [[0, 0, .25, .6]];
Starmask.hall.mkFlip = [[0, 0, .05, .12]];
for (const g of Starmask.grades) g.names.forEach((name, i) => { Starmask.hall[Starmask.id(g.id, i)] = [g.copy]; });
if (typeof module !== 'undefined') module.exports = Starmask;
// bag items and the Material Dungeon (the files they live in load before this one)
Starmask.items = {};
for (const g of Starmask.grades) {
  Starmask.items[g.stone] = { id: g.stone, name: g.name + ' Soul Stone', kind: 'Starmask Material', rarity: g.rar, text: 'Used to enhance a ' + g.name + ' Starmask: +' + g.pts + ' points of its level bar. Use it in the Starmask room.' };
  g.names.forEach((name, i) => { const id = Starmask.id(g.id, i); Starmask.items[id] = { id, name, kind: 'Starmask Activation Material', rarity: g.rar, text: 'Activates the ' + name + ' (' + g.name + ') in the Starmask room; every further copy is a tier up and adds its activation stats once more.' }; });
}
for (const g of Starmask.grades) { const id = Starmask.cultItem(g.id); Starmask.items[id] = { id, name: g.name + ' Testament', kind: 'Starmask Cultivation Material', rarity: g.rar, text: 'Used to raise the Cultivation level of the ' + g.name + ' masks (Cultivation button).' }; }
Starmask.items.mkFlip = { id: 'mkFlip', name: 'Duality Crystal', kind: 'Starmask Reversal Material', rarity: 'r', text: 'Used to reverse the Dark and Light of the Cultivation slots (Reversion button).' };
if (typeof WonderGear !== 'undefined') for (const it of Object.values(Starmask.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, msk: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[it.id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'starmask')) MatDun.list.push({ id: 'starmask', mat: 'mkStone1', name: 'Masquerade Hall', short: 'Masquerade Hall', what: 'Starmask', open: [800, 850, 900, 950], mats: [4, 7, 11, 16], art: 'starform-bg', btn: ['Starmask', "starmaskOpen('cityGameplay')"] });


// ---------------------------------------------------------------------------------------------------- STARMASK_UI
// Screen `starmask`: the Starform room's look (wg-* / sf-* / fm-*): the chosen mask floats over the night sky, grade tabs, four mask cards,
// stats with the gain of the next level (Enhance) or the activation stats of the next tier (Tier-up), the item tile and the gold button.
let smkFrom = 'home', smkGrade = 1, smkSel = 0, smkMode = 'up', smkPage = 'main';
function starmaskOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'starmask') { smkFrom = from || here || 'home'; smkPage = 'main'; } go('starmask'); }
function smkBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet', 'mind', 'starRoom'].includes(smkFrom) ? smkFrom : 'home'); }
function smkImg(g, i, cls = '') { return `<i class="sm-img ${cls}" style="background-image:url('${artPath('starmask-g' + g)}');background-position:${i / 3 * 100}% 0"></i>`; }
function smkCur() { return Starmask.mask(Starmask.id(smkGrade, smkSel)); }
function smkDue(m) { const e = Starmask.entry(S, m.id); return !Starmask.tierWhy(S, m.id) || (e && !Starmask.enhanceWhy(S, m.id)); }
function showStarmask() {
  if (smkPage === 'cult') return showCult();
  Starmask.state(S); const m = smkCur(), gr = Starmask.grade(smkGrade), e = Starmask.entry(S, m.id), all = typeof wgCP === 'function' ? wgCP(Starmask.bonus(S)) : 0;
  const t = e ? e.t : 0, lv = e ? e.l : 0, up = smkMode === 'up';
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="smkBack()" aria-label="Back">‹</button><b class="wg-ribbon">Starmask</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const stage = `<div class="wg-stage sf-stage fm-stage sm-stage" style="background-image:url('${artPath('starform-bg')}')"><p class="sm-title"><span>${e ? 'T' + t : 'Not activated'}</span><b>${m.name}</b></p><b class="wg-cp">⚔ ${fmt(all)}</b>
    <div class="fm-show sm-show"><i class="fm-halo"></i>${smkImg(smkGrade, smkSel, 'sm-big' + (smkGrade > 2 ? ' w' : ''))}</div>
    <div class="wg-side"><button class="wg-priv" onclick="smkBasic()">${denPlain}<small>Basic attributes</small></button></div>
    <button class="sm-side l" onclick="smkAttrs()">${denPlain}${smkCultIcon(0)}<small>Cultivation Attributes</small></button><button class="sm-side r" onclick="smkPageGo('cult')">${denPlain}${smkCultIcon(1)}<small>Cultivation${!Starmask.cultWhy(S, smkGrade) ? ' ●' : ''}</small></button></div>`;
  const tabs = Starmask.grades.map(g => `<button class="${g.id === smkGrade ? 'on' : ''}" onclick="smkGradeGo(${g.id})">${denPlain}${g.name}${Starmask.all.some(x => x.g === g.id && smkDue(x)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('');
  const cards = gr.names.map((nm, i) => { const x = Starmask.mask(Starmask.id(gr.id, i)), ex = Starmask.entry(S, x.id); return `<button class="sm-card ${i === smkSel ? 'on' : ''}" onclick="smkPick(${i})" aria-label="${nm}">${denPlain}${smkImg(gr.id, i)}${ex ? `<small>T${ex.t}</small>` : '<small class="off">🔒</small>'}${smkDue(x) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const kind = Object.keys(Starmask.kinds[m.kind]);
  let rows, head, tile, action, why;
  if (up) {
    const now = Starmask.lvl(m, lv), nx = lv < Starmask.cap(t) ? Starmask.lvl(m, lv + 1) : null, need = Starmask.need(m, lv), p = e?.p || 0;
    rows = kind.map(k => `<li><span>${starStat(k)}</span><b>${starVal(k, now[k] || 0)}</b>${nx ? `<em>▲ ${starVal(k, Math.round(((nx[k] || 0) - (now[k] || 0)) * 10) / 10)}</em>` : ''}</li>`).join('');
    head = `<p><b>Lv.${lv}</b><span>${lv >= Starmask.cap(t) ? 'MAX' : fmt(p) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= Starmask.cap(t) ? 100 : p / need * 100}%"></s></i>`;
    if (!e) {   // the Lv.0 page of a mask not activated yet: the mask item 0/1 and Activate (photos)
      why = Starmask.tierWhy(S, m.id);
      tile = `<button class="sm-tile" onclick="smkItem('${m.id}')">${denPlain}${bagIcon(m.id)}<b class="${Starmask.have(S, m.id) < 1 ? 'low' : ''}">${fmt(Starmask.have(S, m.id))}/1</b></button>`;
      action = `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="smkTier()">${denPlain}Activate</button>`;
    } else {
      why = Starmask.enhanceWhy(S, m.id);
      tile = `<button class="sm-tile" onclick="smkItem('${gr.stone}')">${denPlain}${bagIcon(gr.stone)}<b>${fmt(Starmask.have(S, gr.stone))}</b></button>`;
      action = `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="smkEnhance(false)">${denPlain}Enhance</button><button class="wg-gold fm-imp" ${why ? 'disabled' : ''} onclick="smkEnhance(true)">${denPlain}Use all</button>`;
    }
  } else {
    const a = Starmask.act(m), n = e ? t + 1 : 0, nn = Math.min(Starmask.tierMax + 1, n + 1);
    rows = kind.map(k => `<li><span>${starStat(k)}</span><b>${starVal(k, (a[k] || 0) * n)}</b>${t < Starmask.tierMax ? `<em>▲ ${starVal(k, a[k] || 0)}</em>` : ''}</li>`).join('');
    head = `<p><b>${e ? 'T' + t : 'Not activated'}</b><span>${t >= Starmask.tierMax ? 'MAX' : (e ? 'Next T' + (t + 1) : 'Activate')}</span></p><i class="wg-bar"><s style="width:${e ? t / Starmask.tierMax * 100 : 0}%"></s></i>`;
    why = Starmask.tierWhy(S, m.id);
    const need = Starmask.copiesNeed(S, m.id);
    tile = `<button class="sm-tile" onclick="smkItem('${m.id}')">${denPlain}${bagIcon(m.id)}<b class="${Starmask.have(S, m.id) < need ? 'low' : ''}">${fmt(Starmask.have(S, m.id))}/${need}</b></button>`;
    action = `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="smkTier()">${denPlain}${e ? 'Tier-up' : 'Activate'}</button>`;
  }
  const modes = `<div class="sm-modes"><button class="${up ? 'on' : ''}" onclick="smkModeGo('up')">${denPlain}Enhance</button><button class="${up ? '' : 'on'}" onclick="smkModeGo('tier')">${denPlain}Tier-up</button></div>`;
  const body = `<div class="wg-panel sm-panel"><div class="sm-tabs">${tabs}</div><div class="sm-strip">${cards}</div>${modes}
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul><div class="wg-lv">${head}<div class="sm-act">${tile}<div class="sm-btns">${action}</div></div>
    ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">${up ? 'A ' + gr.name + ' Soul Stone gives ' + gr.pts + ' points' : 'Activation stats are added once more'}</p>`}</div></div></div>`;
  const bar = `<div class="wg-rooms fm-bar"><button onclick="starRoomOpen('starmask')">${denPlain}Starform</button><button onclick="vineRoomOpen('starmask')">${denPlain}Wonder Bloom</button><button class="on">${denPlain}Starmask</button><button onclick="mindOpen('starmask')">${denPlain}Mind</button></div>`;
  $('#main').innerHTML = `<section class="wg-room sf-room fm-room sm-room">${top}${stage}${body}${bar}</section>`;
}
function smkGradeGo(g) { smkGrade = g; smkSel = 0; showStarmask(); }
function smkPick(i) { smkSel = i; showStarmask(); }
function smkModeGo(m) { smkMode = m; showStarmask(); }
function smkEnhance(all) {
  const m = smkCur(), r = Starmask.enhance(S, m.id, all); if (!r.n) return toast(Starmask.enhanceWhy(S, m.id) || 'Nothing to do');
  save(); showStarmask(); toast(r.lv ? m.name + ' Lv.' + Starmask.level(S, m.id) + '!' : 'Stones used: ' + r.n);
}
function smkTier() {
  const m = smkCur(), first = Starmask.tier(S, m.id) < 0; if (!Starmask.tierUp(S, m.id)) return toast(Starmask.tierWhy(S, m.id));
  save(); showStarmask(); toast(first ? m.name + ' activated!' : m.name + ' T' + Starmask.tier(S, m.id) + '!');
}
function smkItem(id) {
  const it = WonderGear.bagItemById[id], have = Starmask.have(S, id), isStone = id.startsWith('mkStone');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${it.name}</b><small>Usage level: unlimited</small></div></div><p>${it.text}</p>
   <p class="wg-small">In the bag: ${fmt(have)} · Masquerade Hall (Gameplay, Material) ${isStone ? 'and dungeon guardians give them.' : 'gives them.'}</p></div>`);
  $('#modal').classList.add('bw-pop');
}
function smkBasic() {
  const b = Starmask.bonus(S), n = Starmask.owned(S).length;
  const keys = ['health', 'attack', 'defense', 'penetration', 'elementalAttack', 'elementalDefense'].filter(k => b[k]);
  popup(`<div class="wg-pop"><div class="wg-ph r-o"><div><b>Basic attributes</b><small>${n}/${Starmask.all.length} masks activated</small></div></div>
   ${keys.length ? `<ul class="wg-stats">${keys.map(k => `<li><span>${starStat(k)}</span><b>${starVal(k, b[k])}</b></li>`).join('')}</ul>` : '<p class="wg-small">No mask is activated yet.</p>'}
   <p class="wg-small">Every activated mask gives its activation stats (once more for each tier) and its level stats for good.</p></div>`);
  $('#modal').classList.add('bw-pop');
}

// ---- Cultivation page: the painted garden, the rune circle with three slots round the Divinity stone, the level panel, Reversion
const CULT_SOCK = [[26.6, 33.3], [73.4, 33.3], [50, 60.3]], SMK_SIDE = ['', 'Dark', 'Light'];
function smkCultIcon(i, cls = '') { return `<i class="sm-cu ${cls}" style="background-image:url('${artPath('starmask-cult')}');background-position:${i / 3 * 100}% 0"></i>`; }
function smkPageGo(p) { smkPage = p; showStarmask(); }
function smkFxText(o) { const L = { basicDef: 'Basic DEF', basicArp: 'Basic ARP', basicHealth: 'Basic HP', basicAttack: 'Basic ATK', divBasic: 'Divine Basic Attr' }, pct = new Set(['basicDef', 'basicArp', 'basicHealth', 'basicAttack', 'divBasic']);
  return Object.entries(o).map(([k, n]) => `<span>${L[k] || starStat(k)}</span><b>+${n}${pct.has(k) || /Percent|dodge|accuracy|crit/.test(k) ? '%' : ''}</b>`).join(''); }
function showCult() {
  const C = Starmask.cult, c = Starmask.cultData(S, smkGrade), lv = c.l, max = lv >= C.max, now = Starmask.cultStats(lv, smkGrade), nx = max ? null : Starmask.cultStats(lv + 1, smkGrade), why = Starmask.cultWhy(S, smkGrade), need = Starmask.cultNeed(lv, smkGrade);
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="smkPageGo('main')" aria-label="Back">‹</button><b class="wg-ribbon">Cultivation</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const socks = C.slotAt.map((at, i) => { const sd = c.s[i], [x, y] = CULT_SOCK[i];
    return `<button class="sm-sock ${sd ? 'open s' + sd : ''}" style="left:${x}%;top:${y}%" onclick="smkSlot(${i})" aria-label="Slot ${i + 1}">${denPlain}${smkCultIcon(sd === 1 ? 1 : sd === 2 ? 2 : 3)}<small>${sd ? SMK_SIDE[sd] : 'Lv.' + at}</small></button>`; }).join('');
  const dv = Starmask.divinity(S, smkGrade);
  const stats = ['attack', 'penetration', 'elementalAttack', 'elementalDefense'].map(k => `<li><span>${starStat(k)}</span><b>${starVal(k, now[k] || 0)}</b>${nx ? `<em>▲ ${starVal(k, Math.round(((nx[k] || 0) - (now[k] || 0)) * 10) / 10)}</em>` : ''}</li>`).join('');
  const pills = `<div class="sm-gpills">${Starmask.grades.map(g => `<button class="${g.id === smkGrade ? 'on' : ''}" onclick="smkCultGrade(${g.id})">${denPlain}${g.name}${!Starmask.cultWhy(S, g.id) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  $('#main').innerHTML = `<section class="wg-room sm-room sm-croom" style="background-image:url('${artPath('starmask-cult-bg')}')">${top}${pills}
   <div class="sm-cstage" style="background-image:url('${artPath('starmask-cult-bg')}')">${socks}
    <button class="sm-core ${dv ? 'on' : ''}" style="left:50%;top:42.3%" onclick="smkDivinity()" aria-label="Divinity">${denPlain}${smkCultIcon(0)}${dv ? `<small>${dv.name}</small>` : ''}</button>
    <button class="sm-rev" onclick="smkRev()">${denPlain}${smkCultIcon(0)}<small>Reversion</small></button></div>
   <div class="sm-cpanel"><p class="sm-clv"><b>${Starmask.grade(smkGrade).name} Cultivation: Lv.${lv}</b>${max ? '<span>MAX</span>' : ''}</p>
    <div class="wg-row2"><ul class="wg-stats">${stats}</ul><div class="sm-act"><button class="sm-tile" onclick="smkItem('${Starmask.cultItem(smkGrade)}')">${denPlain}${bagIcon(Starmask.cultItem(smkGrade))}<b class="${Starmask.have(S, Starmask.cultItem(smkGrade)) < need ? 'low' : ''}">${fmt(Starmask.have(S, Starmask.cultItem(smkGrade)))}/${need}</b></button>
     <div class="sm-btns"><button class="wg-gold" ${why ? 'disabled' : ''} onclick="smkCultUp()">${denPlain}Cultivation</button></div></div></div>
    <p class="wg-why ${why ? '' : 'ok'}">${why || 'Slots open at cultivation level 30 / 60 / 100 (tap one to see what it gives).'}</p></div></section>`;
}
function smkCultUp() {
  const r = Starmask.cultUp(S, Math.random, smkGrade); if (!r) return toast(Starmask.cultWhy(S, smkGrade));
  save(); showStarmask();
  if (r.opened >= 0) resultShow({ title: 'Slot opened!', kicker: 'Cultivation Lv.' + r.lv, stars: 3, win: true, body: `<p class="wg-small">Slot ${r.opened + 1} awakens with <b>${SMK_SIDE[Starmask.slotSide(S, r.opened, smkGrade)]}</b>. ${Starmask.divinity(S, smkGrade) ? 'The Divinity is ' + Starmask.divinity(S, smkGrade).name + '.' : 'All three slots together awaken the Divinity.'}</p>`, buttons: [['Confirm', 'gold', '']] });
  else toast('Cultivation Lv.' + r.lv + '!');
}
function smkSlot(i) {
  const C = Starmask.cult, sd = Starmask.slotSide(S, i, smkGrade), at = C.slotAt[i], fx = Starmask.cultSlots(smkGrade)[i];
  const side = (n, key) => `<div class="sm-sd ${sd === n ? 'cur' : ''}"><p><b>${SMK_SIDE[n]}</b>${sd === n ? '<small>Yours</small>' : ''}</p>${smkFxText(fx[key])}</div>`;
  popup(`<div class="wg-pop"><div class="wg-ph r-r">${smkCultIcon(sd === 1 ? 1 : sd === 2 ? 2 : 3)}<div><b>Slot ${i + 1} · Lv.${at}</b><small>${sd ? 'Open' : 'Opens at cultivation Lv.' + at}</small></div></div>
   <div class="sm-sds">${side(1, 'dark')}${side(2, 'light')}</div><p class="wg-small">At Lv.${at} the slot awakens as Dark or Light by chance; a Duality Crystal reverses it (Reversion).</p></div>`);
  $('#modal').classList.add('bw-pop');
}
function smkDivinity() {
  const C = Starmask.cult, dv = Starmask.divinity(S, smkGrade), c = Starmask.cultData(S, smkGrade);
  popup(`<div class="wg-pop"><div class="wg-ph r-r">${smkCultIcon(0)}<div><b>${dv ? dv.name : 'Divinity'}</b><small>${dv ? 'Awake' : 'Opens when all three slots are open'}</small></div></div>
   <div class="sm-dvs">${Starmask.cultDivs(smkGrade).map(d => `<div class="${dv && dv.id === d.id ? 'cur' : ''}"><p><b>${d.name}</b><small>${d.dark} Dark · ${3 - d.dark} Light</small></p>${smkFxText({ divBasic: Starmask.cultDivBasic(smkGrade), ...d.give })}</div>`).join('')}</div>
   <p class="wg-small">The Divinity follows the three slots (${c.s.filter(x => x === 1).length} Dark now). Divine Basic Attr multiplies every Starmask stat.</p></div>`);
  $('#modal').classList.add('bw-pop');
}
function smkAttrs() {
  const C = Starmask.cult, c = Starmask.cultData(S, smkGrade), dv = Starmask.divinity(S, smkGrade);
  const rows = C.slotAt.map((at, i) => { const sd = c.s[i], on = !!sd; return `<div class="sm-ar ${on ? '' : 'off'}"><p><b>Lv.${at} Dark or Light Spirituality</b><i>${on ? SMK_SIDE[sd] : 'Not activated'}</i></p><div><section class="${sd === 1 ? 'cur' : ''}">${smkFxText(Starmask.cultSlots(smkGrade)[i].dark)}</section><section class="${sd === 2 ? 'cur' : ''}">${smkFxText(Starmask.cultSlots(smkGrade)[i].light)}</section></div></div>`; }).join('');
  const dvs = `<div class="sm-ar ${dv ? '' : 'off'}"><p><b>Divinity Attributes</b><i>${dv ? dv.name : 'Not activated'}</i></p>${Starmask.cultDivs(smkGrade).map(d => `<div class="${dv && dv.id === d.id ? 'cur' : ''}"><section>${d.name}</section><section>${smkFxText({ divBasic: Starmask.cultDivBasic(smkGrade), ...d.give })}</section></div>`).join('')}</div>`;
  popup(`<div class="wg-pop sm-attrs"><div class="wg-ph r-o"><div><b>Cultivation Attribute Bonus</b><small>Cultivation Lv.${c.l}</small></div></div><h4>Light &amp; Darkness</h4>${rows}<h4>Divinity</h4>${dvs}</div>`);
  $('#modal').classList.add('bw-pop');
}
function smkRev() {
  const c = Starmask.cultData(S, smkGrade), why = Starmask.flipWhy(S, smkGrade), have = Starmask.have(S, Starmask.cult.flip);
  const cell = x => x ? smkCultIcon(x === 1 ? 1 : 2) : smkCultIcon(3);
  const rows = [0, 1, 2].map(i => `<div class="sm-rv"><b>Divinity ${i + 1}</b><div>${cell(c.s[i])}<small>${c.s[i] ? SMK_SIDE[c.s[i]] : 'Locked'}</small></div><em>⇄</em><div>${c.pv ? cell(c.pv[i]) : smkCultIcon(3)}<small>${c.pv && c.pv[i] ? SMK_SIDE[c.pv[i]] : '—'}</small></div></div>`).join('');
  popup(`<div class="wg-pop sm-rev"><div class="wg-ph r-r"><div><b>Divinity Reversal</b><small>Current · Reversion Preview</small></div></div>${rows}
   <p class="sm-flip"><button class="sm-tile" onclick="smkItem('mkFlip')">${denPlain}${bagIcon('mkFlip')}<b class="${have < 1 ? 'low' : ''}">${fmt(have)}/1</b></button></p>
   ${c.pv ? `<div class="sm-btns2"><button class="wg-gold" onclick="smkRevKeep(true)">${denPlain}Keep new</button><button class="wg-gold fm-imp" onclick="smkRevKeep(false)">${denPlain}Keep current</button></div>` : `<div class="sm-btns2"><button class="wg-gold" ${why ? 'disabled' : ''} onclick="smkRevGo()">${denPlain}Reversion</button></div>`}
   ${why && !c.pv ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function smkRevGo() { if (!Starmask.flipRoll(S, Math.random, smkGrade)) return toast(Starmask.flipWhy(S, smkGrade)); save(); smkRev(); }
function smkRevKeep(yes) { if (yes) Starmask.flipApply(S, smkGrade); else Starmask.flipDrop(S, smkGrade); save(); $('#modal').close(); showStarmask(); toast(yes ? 'Reversed!' : 'Kept the current ones'); }
function smkCultGrade(g) { smkGrade = g; showStarmask(); }

'use strict';
// Aegis room (2026-12-06, user photos of the reference's Shield page, no text: "T91 1-star Antique Shield", Shield HP bar, three
// elixirs Yang (Shield HP +2,000) / Taiji (Shield HP +2,000, DEF +48, Shield HP +2%) / Yin (DEF +48) with limits 1,600 at T91,
// a step ATK 107 / HP 4,350 / ARP 97 / DEF 97 / Shield HP 350, Shield Essence +10 Blessing Points, progress 700/920, a Skill
// button and a "Ranking Rush" badge "Current Ranking 10 · No.2: use 392 more Shield Essence"). Built from the Hallowed Weapon room,
// own names, art and numbers (flat ~1/40). Shield HP is the real dungeon barrier (gear-ui stat help).
// - Upgrade: steps 0-1000; ten steps = one tier, a step lights a star ("T12 4-star"). Aegis Essence +10 points, `need(lv)` 101 +
//   9 x tier (T91: 920 like the photo). Elixirs Sunward (Shield HP), Moonward (DEF), Twilight (both + Shield HP Bonus .1%), each up
//   to 18 x tier. Five skills (Skill button) at T2 / T6 / T16 / T30 / T51. Companion Privilege +7%.
// - Ranking Rush (first build weekly, now daily, see below) against 20 AI aegis keepers (seeded, they grow through the day);
//   the badge names her place and how much more passes the next one; the place is mailed once when the day turns (`roll`).
// - Morphing (second look, 2026-12-06, user photos of the reference's UR Lionheart / Ghost / Tribe and MR Blackwall: ATK, HP, ARP,
//   DEF, Shield HP + "★ HP Conversion" and "★ Shield HP %"; 10-star Lionheart = 10 x everything, Ghost at 15 shows moons): every
//   star adds ALL its stats again, 20 stars (11-20 drawn as little wings (user 2026-12-16; were moons)). HP Conversion = that % of her HP joins her Shield HP, Shield HP
//   Bonus multiplies the whole Shield HP (stats() in gear-data.js). SSR Glacier Ward, Rosethorn Bulwark (guardians, Aegis Bastion);
//   UR Sunlion Aegis, Abyssal Carapace, Wildhorn Totem (Star Rites, and No.1 of the daily Ranking Rush: the day's UR shield); MR
//   Arcforged Bastion, Seraphwing Aegis, Dragonflame Rampart (Star Rites only). Hornwood Aegis is free.
// - Shield Skills (Skill button, photos of the reference's Shield Skills): twelve skills in four ranks (Basic 2, Intermediate 3,
//   Advanced 5, Supreme 2), Lv. 0-10, each level 1 + floor(lv / 3) Barrier Tomes of its rank (`agTome1..4`; Star Rites, Rush).
// - Ranking Rush: now the weekly-calendar event of rankrush.js (Shield is its Sunday theme); the badge reads it. The room's own
//   daily rush of v449 (`rd`) only settles what it already counted (`roll`).
// - Third look (2026-12-07, 13 user photos of upgrading T91 9-star -> T95 2-star: "see how much power one level gives and how
//   much material"): stars run 1-10 inside a tier like the reference (T91 9-star = level 909, T92 1-star = 911), `need(lv)` =
//   19 + lv (909 -> 928, 920 -> 939, 941 -> 960 like the photos; ~93 essences a level there), a level ATK 2.7, HP 110, ARP / DEF
//   2.45, Shield HP 8.75 (reference 108 / 4,382 / 98 / 98 / 350). Breakthrough: after the 10-star of every 4th tier (T4, T8 ...
//   T92: "Go to Breakthrough") the next level needs a breakthrough for tier / 4 Barrier Breakthrough Stones (`agBreak`, T92: 23);
//   each one HP 120, DEF 1.5, ELEM. DEF 1.5, Shield HP 140 (reference 4,800 / 60 / 60 / 5,600: 22 done = 105,600). Old saves
//   count the gates already passed (`breaks`). After an upgrade the stage floats the stats gained and "+N" power.
// Optional save `S.aegis {lv, pts, f{elixir: used}, ms{look: stars}, look, bk{skill: lv}, rd{d, n}, rdp, bt}` (`AegisRoom.valid`;
// `rk` / `rw` from the weekly first build still validate and are ignored). UI below AEGIS_UI.
// All numbers are placeholders.
const AegisRoom = {
  maxLv: 1000, ess: 'agEssence', essPts: 10,
  tier(lv) { return lv ? Math.floor((lv - 1) / 10) + 1 : 1; },
  star(lv) { return lv ? (lv - 1) % 10 + 1 : 0; },
  need(lv) { return 19 + lv; },
  needOld(lv) { return 101 + 9 * (Math.floor(lv / 10) + 1); },   // before 2026-12-07: saves may hold up to this many points
  // a level gives perLv + perLvStep x level (reference T95-T98 at 1/40: ATK 111 -> 114, HP +4 a level, Shield HP 350 flat;
  // the sums match its totals: Lv.948 ATK 60,904, HP 2.50M, ARP 51,429, Shield HP 331,800)
  perLv: { attack: .42, health: 18.65, penetration: .17, defense: .17, shieldHealth: 8.75 },
  perLvStep: { attack: .0025, health: .1, penetration: .0025, defense: .0025 },
  lvSum(k, lv) { return (this.perLv[k] || 0) * lv + (this.perLvStep[k] || 0) * lv * (lv + 1) / 2; },
  // a Breakthrough Stone can be bought where it is needed (reference: 24 stones for 72,000 of the blue currency)
  breakPearls: 3000,
  buyBreak(s, n) { n = Math.floor(n); if (!(n >= 1)) return false; const c = n * this.breakPearls; if ((s.pearls || 0) < c) return false; s.pearls -= c;
    if (globalThis.WonderGear?.bagAdd) globalThis.WonderGear.bagAdd(s, this.breakItem, n); else { s.bag = s.bag || {}; s.bag[this.breakItem] = (s.bag[this.breakItem] || 0) + n; } return true; },
  // Breakthrough every 4 tiers (40 levels), tier / 4 stones, stats per breakthrough
  breakEvery: 40, breakItem: 'agBreak', breakGive: { health: 120, defense: 1.5, elementalDefense: 1.5, shieldHealth: 140 },
  breaks(s, lv = this.level(s)) { const b = this.data(s).bt; return Math.max(Number.isInteger(b) ? b : 0, lv ? Math.floor((lv - 1) / this.breakEvery) : 0); },
  gate(s, lv = this.level(s)) { return lv > 0 && lv < this.maxLv && lv % this.breakEvery === 0 && this.breaks(s, lv) < lv / this.breakEvery; },
  breakNeed(lv) { return lv / this.breakEvery; },
  breakWhy(s) { const lv = this.level(s); if (!this.gate(s, lv)) return 'No breakthrough needed now.'; const n = this.breakNeed(lv); if (this.have(s, this.breakItem) < n) return 'Need ' + n + ' Barrier Breakthrough Stones: Aegis Bastion, the Ranking Rush, or buy them for Moon Pearls.'; return ''; },
  breakthrough(s) { if (this.breakWhy(s)) return false; const lv = this.level(s), v = this.state(s); this.take(s, this.breakItem, this.breakNeed(lv)); v.bt = lv / this.breakEvery; this.settle(v); return true; },
  // spend banked points (after a breakthrough, or points an old save carried under the old cost)
  settle(v) { while (v.lv < this.maxLv && v.pts >= this.need(v.lv) && !this.gate({ aegis: v }, v.lv)) { v.pts -= this.need(v.lv); v.lv++; } if (v.lv >= this.maxLv) v.pts = 0; },
  souls: [
    { id: 'agSun', name: 'Sunward Elixir', give: { shieldHealth: 50 }, cap: lv => 18 * (Math.floor(lv / 10) + 1) },
    { id: 'agDual', name: 'Twilight Elixir', give: { shieldHealth: 50, defense: 1.2 }, shieldPct: .1, cap: lv => 18 * (Math.floor(lv / 10) + 1) },
    { id: 'agMoon', name: 'Moonward Elixir', give: { defense: 1.2 }, cap: lv => 18 * (Math.floor(lv / 10) + 1) }],
  skills: [
    { id: 'dome', name: 'Azure Dome', at: 10, fx: { shieldHealth: 200 }, text: 'A dome of light rises the moment a fight begins.' },
    { id: 'mirror', name: 'Mirror Ward', at: 50, fx: { damageReduction: .3 }, text: 'The shield turns part of every blow aside.' },
    { id: 'mend', name: 'Verdant Mending', at: 150, fx: { healthPercent: .5 }, text: 'Green light seeps from the shield and closes wounds.' },
    { id: 'thorns', name: 'Thorned Bulwark', at: 290, fx: { defensePercent: .8 }, text: 'Spikes of silver answer every strike.' },
    { id: 'citadel', name: 'Radiant Citadel', at: 500, fx: { health: 1500, defense: 30 }, text: 'A wall of light stands between her and the foe.' }],
  skillStep: 50, skillMax: 10, privPct: 7,
  basic: { id: 'oak', name: 'Hornwood Aegis' },
  looks: [
    // reference / 40 (Lionheart ATK 2,400 HP 24,000 ARP / DEF 1,200 Shield HP 20,000 ★ .6% / 10%); percentages kept as they are
    { id: 'glacier', name: 'Glacier Ward', item: 'agGlacier', rar: 'SSR', stats: { attack: 25, health: 300, penetration: 8, defense: 8, shieldHealth: 250, shieldConv: .15, shieldHealthPercent: 1.5 } },
    { id: 'rose', name: 'Rosethorn Bulwark', item: 'agRose', rar: 'SSR', stats: { attack: 25, health: 500, penetration: 6, defense: 6, shieldHealth: 150, shieldConv: .15, shieldHealthPercent: 2 } },
    { id: 'sunlion', name: 'Sunlion Aegis', item: 'agSunlion', rar: 'UR', stats: { attack: 60, health: 600, penetration: 30, defense: 30, shieldHealth: 500, shieldConv: .6, shieldHealthPercent: 10 } },
    { id: 'abyss', name: 'Abyssal Carapace', item: 'agAbyss', rar: 'UR', stats: { attack: 50, health: 250, penetration: 12.5, defense: 12.5, shieldHealth: 500, shieldConv: .3, shieldHealthPercent: 3 } },
    { id: 'wildhorn', name: 'Wildhorn Totem', item: 'agWildhorn', rar: 'UR', stats: { attack: 50, health: 1250, penetration: 12.5, defense: 12.5, shieldHealth: 250, shieldConv: .3, shieldHealthPercent: 6 } },
    { id: 'arcforge', name: 'Arcforged Bastion', item: 'agArcforge', rar: 'MR', stats: { attack: 75, health: 2000, penetration: 25, defense: 25, shieldHealth: 500, shieldConv: .6, shieldHealthPercent: 12 } },
    { id: 'seraph', name: 'Seraphwing Aegis', item: 'agSeraph', rar: 'MR', stats: { attack: 90, health: 1800, penetration: 30, defense: 30, shieldHealth: 600, shieldConv: .7, shieldHealthPercent: 12 } },
    { id: 'dragon', name: 'Dragonflame Rampart', item: 'agDragon', rar: 'MR', stats: { attack: 100, health: 2400, penetration: 35, defense: 35, shieldHealth: 700, shieldConv: .8, shieldHealthPercent: 14 } }],
  rars: ['SSR', 'UR', 'MR'], starMax: 20, starStep: 1,
  step() { return this.starStep; },
  ascNeed: { SSR: [1, 1, 2, 2, 3, 4, 6, 8, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10], UR: Array(20).fill(1), MR: [...Array(10).fill(1), ...Array(10).fill(2)] },
  from: { SSR: 'dungeon guardians and Aegis Bastion (Gameplay, Material)', UR: 'Star Rites, or No.1 of the daily Ranking Rush', MR: 'Star Rites only' },
  // Shield Skills: rank = tome kind; fx per level
  bskillMax: 10,
  bsRanks: [['Basic Skills', 'agTome1'], ['Intermediate Skills', 'agTome2'], ['Advanced Skills', 'agTome3'], ['Supreme Skills', 'agTome4']],
  bskills: [
    { id: 'clear', name: 'Clearward', r: 0, fx: { shieldHealth: 50 } },
    { id: 'shell', name: 'Spirit Shell', r: 0, fx: { health: 250 } },
    { id: 'swift', name: 'Swiftguard', r: 1, fx: { dodge: .1 } },
    { id: 'renew', name: 'Renewal Ward', r: 1, fx: { healthPercent: .3 } },
    { id: 'stead', name: 'Steadfast Ward', r: 1, fx: { defense: 10 } },
    { id: 'ember', name: 'Emberplate', r: 2, fx: { defensePercent: .5 } },
    { id: 'truce', name: 'Truce Sigil', r: 2, fx: { damageReduction: .3 } },
    { id: 'vigor', name: 'Vigor Ward', r: 2, fx: { healthPercent: .5 } },
    { id: 'gale', name: 'Galestep Ward', r: 2, fx: { shieldConv: .05 } },
    { id: 'still', name: 'Stillwater Ward', r: 2, fx: { critResistance: .3 } },
    { id: 'bless', name: 'Blessed Bulwark', r: 3, fx: { shieldHealthPercent: 2 } },
    { id: 'warden', name: "Warden's Body", r: 3, fx: { attackPercent: .5, healthPercent: .5 } }],
  hall: { agSun: [2, 3, 4, 6], agMoon: [2, 3, 4, 6], agBreak: [[.3, .45, .65, .9]], agGlacier: [[.06, .09, .13, .18]], agRose: [[.03, .05, .08, .12]] },
  // Ranking Rush (daily)
  week0: Date.UTC(2026, 10, 30), weekMs: 7 * 864e5, dayMs: 864e5, rushAi: 20,
  rushNames: ['Brannoc', 'Ysolde', 'Tamsin', 'Halvard', 'Corisande', 'Edric', 'Mireille', 'Oswin', 'Lysander', 'Fenna', 'Gideon', 'Rowena', 'Thibault', 'Elowen', 'Caspian', 'Isolde', 'Aldric', 'Seraphine', 'Bastian', 'Linnea'],
  rushPay: [[1, { agTome1: 2, agDual: 5, agEssence: 600, agBreak: 6 }], [3, { agTome1: 1, agDual: 3, agEssence: 400, agBreak: 4 }], [10, { agDual: 1, agEssence: 200, agBreak: 2 }], [21, { agEssence: 100, agBreak: 1 }]],
  rushUR: ['agSunlion', 'agAbyss', 'agWildhorn'],   // No.1 also gets one copy of the day's UR shield (in turn)
  rushShield(d) { return this.rushUR[d % this.rushUR.length]; },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.aegis; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.aegis ??= {}; const v = s.aegis; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; if (v.pts >= this.need(v.lv)) this.settle(v); return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  look(s) { const l = this.data(s).look; return l && this.stars(s, l) ? l : this.basic.id; },
  lookName(id) { return id === this.basic.id ? this.basic.name : (this.getLook(id) || {}).name || this.basic.name; },
  skillLv(lv, k) { return lv < k.at ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - k.at) / this.skillStep)); },
  soul(id) { return this.souls.find(f => f.id === id); },
  getLook(id) { return this.looks.find(m => m.id === id || m.item === id); },
  bskill(id) { return this.bskills.find(k => k.id === id); },
  bsLv(s, id) { return this.data(s).bk?.[id] || 0; },
  bsCost(lv) { return 1 + Math.floor(lv / 3); },
  bsTome(k) { return this.bsRanks[k.r][1]; },
  bsWhy(s, id) { const k = this.bskill(id); if (!k) return 'Unknown skill.'; const lv = this.bsLv(s, id); if (lv >= this.bskillMax) return 'Highest level.'; const n = this.bsCost(lv); if (this.have(s, this.bsTome(k)) < n) return 'Need ' + n + ' × ' + (globalThis.WonderGear?.bagItemById?.[this.bsTome(k)]?.name || 'tome') + ': Star Rites or the Ranking Rush.'; return ''; },
  bsUp(s, id) { if (this.bsWhy(s, id)) return false; const lv = this.bsLv(s, id), v = this.state(s); this.take(s, this.bsTome(this.bskill(id)), this.bsCost(lv)); v.bk ??= {}; v.bk[id] = lv + 1; return true; },
  bsStats(s) { const out = {}; for (const k of this.bskills) { const n = this.bsLv(s, k.id); if (n) for (const [key, x] of Object.entries(k.fx)) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  need2(id, st) { const m = this.getLook(id); return st < this.starMax ? this.ascNeed[m.rar][st] : 0; },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  pct(s) { return this.privOn(s) ? this.privPct : 0; },
  shieldPct(s) { const h = this.souls.find(f => f.shieldPct); return Math.round(this.used(s, h.id) * h.shieldPct * 100) / 100; },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    for (const k of Object.keys(this.perLv)) out[k] = this.lvSum(k, lv); for (const f of this.souls) add(f.give, this.used(s, f.id)); add(this.breakGive, this.breaks(s, lv));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * (k === 'shieldHealth' ? 1 + this.shieldPct(s) / 100 : 1) * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); for (const [key, x] of Object.entries(k.fx)) if (n) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  // every star adds all the stats once more (10-star Lionheart = 10 x its activation stats)
  lookStats(id, st) { const m = this.getLook(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = st ? Math.round(n * st * 100) / 100 : 0; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.aegis) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s))); add(this.bsStats(s));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.gate(s)) return 'Breakthrough needed first.'; if (this.have(s, this.ess) < 1) return 'No Aegis Essence. Aegis Bastion (Gameplay, Material) gives it.'; return ''; },
  upgrade(s) {
    if (this.upgradeWhy(s)) return 0;
    const v = this.state(s), lv0 = v.lv; let spent = 0;
    while (v.lv === lv0 && v.lv < this.maxLv && this.have(s, this.ess) > 0) {
      this.take(s, this.ess, 1); spent++; v.pts += this.essPts;   // the Ranking Rush counts it through bagTake (rankrush.js)
      this.settle(v);
    }
    if (v.lv >= this.maxLv) v.pts = 0;
    return spent;
  },
  soulLeft(s, id) { const f = this.soul(id); return f ? Math.max(0, f.cap(this.level(s)) - this.used(s, id)) : 0; },
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown elixir.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Aegis tier for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown shield.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies' : ' copy') + ': ' + this.from[m.rar] + '.'; return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getLook(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.need2(m.id, st)); v.ms[m.id] = st + 1; if (!st && !v.look) v.look = m.id;
    return true;
  },
  wear(s, id) { if (id !== this.basic.id && !this.stars(s, id)) return false; this.state(s).look = id; return true; },
  due(s) {
    if (!s) return false;
    if (this.gate(s) ? !this.breakWhy(s) : this.level(s) < this.maxLv && this.have(s, this.ess) > 0) return true;
    if (this.souls.some(f => !this.soulWhy(s, f.id))) return true;
    return this.looks.some(m => !this.ascWhy(s, m.id)) || this.bskills.some(k => !this.bsWhy(s, k.id));
  },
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
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= Math.max(this.need(v.lv), this.needOld(v.lv), this.gate({ aegis: v }, v.lv) ? 1e9 : 0) : v.pts !== 0)) return false;
    if (v.bt !== undefined && (!int(v.bt) || v.bt > this.maxLv / this.breakEvery)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.soul(k) && int(n) && n <= this.soul(k).cap(v.lv))) return false;
    if (!v.ms || typeof v.ms !== 'object' || !Object.entries(v.ms).every(([k, n]) => this.looks.some(m => m.id === k) && int(n) && n >= 1 && n <= this.starMax)) return false;
    if (v.look !== undefined && !(v.look === this.basic.id || v.ms[v.look])) return false;
    if (v.rk !== undefined && (!v.rk || typeof v.rk !== 'object' || !int(v.rk.w) || !int(v.rk.n))) return false;
    if (v.rw !== undefined && !int(v.rw)) return false;
    if (v.rd !== undefined && (!v.rd || typeof v.rd !== 'object' || !int(v.rd.d) || !int(v.rd.n))) return false;
    if (v.rdp !== undefined && !int(v.rdp)) return false;
    if (v.bk !== undefined && (!v.bk || typeof v.bk !== 'object' || !Object.entries(v.bk).every(([k, n]) => this.bskill(k) && int(n) && n <= this.bskillMax))) return false;
    return true;
  },
  // ---- Ranking Rush (Aegis Essence used this UTC day)
  week(now) { return Math.max(0, Math.floor((now - this.week0) / this.weekMs)); },
  day(now) { return Math.max(0, Math.floor((now - this.week0) / this.dayMs)); },
  rushOf(s, now = Date.now()) { const r = this.data(s).rd; return r && r.d === this.day(now) ? r.n : 0; },
  rushAdd(s, n, now = Date.now()) { const v = this.state(s), d = this.day(now); this.roll(s, now); if (!v.rd || v.rd.d !== d) v.rd = { d, n: 0 }; v.rd.n += n; },
  // AI keepers: each has a seeded daily total and reaches it over the day (a little faster early on)
  aiTotal(d, i) { let x = (d * 977 + i * 131 + 7) % 2147483647; for (let k = 0; k < 3; k++) x = (x * 48271) % 2147483647; return Math.round(10 + (x / 2147483647) ** 1.6 * 340); },
  rushField(now = Date.now()) {
    const d = this.day(now), f = Math.min(1, Math.max(0, (now - this.week0 - d * this.dayMs) / this.dayMs));
    return this.rushNames.slice(0, this.rushAi).map((name, i) => ({ name, n: Math.round(this.aiTotal(d, i) * Math.sqrt(f)) })).sort((a, b) => b.n - a.n);
  },
  rushRank(s, now = Date.now()) {
    const n = this.rushOf(s, now), f = this.rushField(now), above = f.filter(x => x.n >= n && (n === 0 || x.n > n));
    const rank = above.length + 1, next = rank > 1 ? above[above.length - 1] : null;
    return { rank, n, more: next ? next.n - n + 1 : 0, field: f };
  },
  rushReward(rank, d) { const r = this.rushPay.find(([top]) => rank <= top); if (!r) return null; const it = { ...r[1] }; if (rank === 1) it[this.rushShield(d)] = 1; return it; },
  // when the UTC day turns: mail the old day's place once (only if she used essence)
  roll(s, now = Date.now()) {
    const v = this.data(s), r = v.rd; if (!r || r.d >= this.day(now) || (v.rdp !== undefined && v.rdp >= r.d)) return null;
    const f = this.rushNames.map((_, i) => this.aiTotal(r.d, i)).filter(n => n >= r.n);
    const rank = r.n ? f.length + 1 : 0; this.state(s).rdp = r.d;
    const items = rank ? this.rushReward(rank, r.d) : null;
    if (items && globalThis.WonderGear?.mailGift) globalThis.WonderGear.mailGift(s, { title: 'Ranking Rush: No.' + rank, from: 'Aegis Warden', text: 'The day\'s Ranking Rush is over: you used ' + r.n + ' Aegis Essence and finished No.' + rank + ' among the aegis keepers.', items });
    return { rank, n: r.n, items };
  },
};
if (typeof module !== 'undefined') module.exports = AegisRoom;

// ---------------------------------------------------------------------------------------------------- AEGIS_UI
// Screen `aegisRoom`: the rooms' look (wg-* / sf-*), title "T12 4-star <shield>" / "N-star <shield>", the shield big, Ranking Rush
// badge, Skill button, Transform, Privilege Bonus; Upgrade (Shield HP bar, elixirs, stats ▲, progress bar, essence); Morphing (SSR /
// UR). Joined to Wings / Soulforge / Hallowed Weapon by `sfSwitch`.
let agTab = 'up', agRar = 'SSR', agSel = '', agFrom = 'home';
function aegisRoomOpen(tab, from) { if (tab) agTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'aegisRoom') agFrom = roomFromOf(here) || from || here || 'home'; go('aegisRoom'); }
function aegisBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay'].includes(agFrom) ? agFrom : 'home'); }
function agArt(id) { return artPath('aegis-' + id); }
function agTS(lv) { return 'T' + AegisRoom.tier(lv) + ' ' + AegisRoom.star(lv) + '-star'; }
function agSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('aegis-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function showAegisRoom() {
  aegisRushState();
  const lv = AegisRoom.level(S), v = AegisRoom.data(S), all = wgCP(AegisRoom.bonus(S));
  if (agTab === 'morph' && !AegisRoom.looks.some(m => m.id === agSel && m.rar === agRar)) { const l = AegisRoom.looks.filter(m => m.rar === agRar); agSel = (l.find(m => AegisRoom.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="aegisBack()" aria-label="Back">‹</button><b class="wg-ribbon">Aegis</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const m = agTab === 'morph' ? AegisRoom.getLook(agSel) : null, st = m ? AegisRoom.stars(S, m.id) : 0, shown = m ? m.id : AegisRoom.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `${agTS(lv)} ${AegisRoom.lookName(shown)}`;
  const lit = m ? st : AegisRoom.star(lv), moon = lit > 10, starRow = `<div class="wg-stars ${moon ? 'ag-moons' : ''}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < (moon ? lit - 10 : lit) ? 'on' : ''}">${moon ? wingPip() : '★'}</i>`).join('')}</div>`;
  const worn = AegisRoom.look(S) === shown, owns = shown === AegisRoom.basic.id || AegisRoom.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(AegisRoom.lookStats(m.id, Math.max(1, st))) : all)}</b><img class="wg-art sf-art" src="${agArt(shown)}" alt="">${rrHint('shield','aegisRoom')}
    <button class="ag-skill" onclick="agSkills()">${denPlain}${agBsIcon(0)}<span>Skill</span>${AegisRoom.bskills.some(k => !AegisRoom.bsWhy(S, k.id)) ? '<i class="wg-dot"></i>' : ''}</button><div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="agWear('${shown}')">${denPlain}<span>${worn ? 'Shown' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${AegisRoom.privOn(S) ? 'on' : ''}" onclick="${AegisRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${AegisRoom.privPct}%</b><em>${AegisRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = agTab === 'morph' ? agMorphPanel() : agUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room sf-room ag-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${agTab === 'up' ? 'on' : ''}" onclick="agTab='up';showAegisRoom()">${denPlain}Upgrade${AegisRoom.level(S) < AegisRoom.maxLv && AegisRoom.have(S, AegisRoom.ess) || AegisRoom.souls.some(f => !AegisRoom.soulWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${agTab === 'morph' ? 'on' : ''}" onclick="agTab='morph';showAegisRoom()">${denPlain}Morphing${AegisRoom.looks.some(x => !AegisRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${sfSwitch('aegis')}</section>`;
}
// next level's stats without the breakthrough that the gate still asks for (the row shows what one level gives)
function agNextLv(lv) { const n = AegisRoom.growth(S, lv + 1); if (AegisRoom.gate(S, lv)) { const m = 1 + AegisRoom.pct(S) / 100; for (const [k, x] of Object.entries(AegisRoom.breakGive)) if (n[k] != null) n[k] -= x * m * (k === 'shieldHealth' ? 1 + AegisRoom.shieldPct(S) / 100 : 1); } return n; }
function agUpPanel(lv, v) {
  const now = AegisRoom.growth(S, lv), next = lv < AegisRoom.maxLv ? agNextLv(lv) : null, need = AegisRoom.need(lv), pts = v.pts || 0;
  const skills = AegisRoom.skills.map((k, i) => { const n = AegisRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="agSkill(${i})" aria-label="${k.name}">${denPlain}${agSkillIcon(i)}<small>Lv.${n || k.at}</small></button>`; }).join('');
  const souls = AegisRoom.souls.map(f => { const due = !AegisRoom.soulWhy(S, f.id); return `<button class="wg-fe" onclick="agSoul('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv:${fmt(AegisRoom.used(S, f.id))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(AegisRoom.perLv).map(k => `<li><span>${WG_STAT[k] || k}</span><b>${wgVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${wgVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const why = AegisRoom.upgradeWhy(S), ess = AegisRoom.have(S, AegisRoom.ess), gate = AegisRoom.gate(S);
  const sh = Math.round(stats().shieldHealth || 0);
  return `<div class="wg-panel"><div class="wg-row1"><div class="ag-bar"><i class="wg-bar"><s style="width:100%"></s><b>${fmt(sh)} / ${fmt(sh)}</b></i><p>Shield HP: a barrier at the start of every dungeon fight, taken before her HP${AegisRoom.shieldPct(S) ? ' · Twilight Elixirs +' + AegisRoom.shieldPct(S) + '%' : ''}.</p></div><div class="wg-feathers">${souls}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
    <div class="wg-lv"><p><b>${agTS(lv)}</b><span>${lv >= AegisRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= AegisRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${AegisRoom.ess}')">${denPlain}${bagIcon(AegisRoom.ess)}<b>${fmt(ess)}</b></button>${gate ? `<button class="wg-gold ag-gobreak" onclick="agBreakPop()">${denPlain}Go to Breakthrough${AegisRoom.breakWhy(S) ? '' : '<i class="wg-dot"></i>'}</button>` : `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="agUpgrade()">${denPlain}Upgrade</button>`}</div>
     ${gate ? `<p class="wg-why">${agTS(lv)}: break through the barrier to go on.</p>` : why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">+${AegisRoom.essPts} points an essence · this level ~${Math.ceil((need - pts) / AegisRoom.essPts)} more</p>`}</div></div></div>`;
}
function agMorphPanel() {
  const tabs = `<div class="wg-rar">${AegisRoom.rars.map(r => `<button class="${agRar === r ? 'on' : ''}" onclick="agRar='${r}';agSel='';showAegisRoom()">${denPlain}${r}${AegisRoom.looks.some(x => x.rar === r && !AegisRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = AegisRoom.getLook(agSel), st = AegisRoom.stars(S, m.id), have = AegisRoom.have(S, m.item), need = AegisRoom.need2(m.id, st);
  const now = AegisRoom.lookStats(m.id, Math.max(1, st)), up = st && st < AegisRoom.starMax;
  const list = AegisRoom.looks.filter(x => x.rar === agRar);
  const cards = list.map(x => { const i = AegisRoom.looks.indexOf(x); const s2 = AegisRoom.stars(S, x.id); return `<button class="wg-card sf-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="agSel='${x.id}';showAegisRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${AegisRoom.look(S) === x.id ? '<i class="wg-used">shown</i>' : ''}<img src="${agArt(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? (s2 > 10 ? (s2 - 10) + '☾' : s2 + '★') : x.rar === 'SSR' ? 'Dungeon drop' : x.rar === 'UR' ? 'Rites · Rush' : 'Star Rites'}</small>${!AegisRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${WG_STAT[k] || k}</span><b>${st ? wgVal(k, now[k]) : '+' + wgVal(k, now[k])}</b>${up ? `<em>▲ ${wgVal(k, now[k] + m.stats[k])}</em>` : ''}</li>`).join('');
  const why = AegisRoom.ascWhy(S, m.id);
  return `<div class="wg-panel">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + AegisRoom.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="agAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     <p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds all its stats once more' : 'Activates it for good: its full stats')}</p><p class="wg-small ag-conv">HP Conversion: that share of her HP joins her Shield HP.</p></div></div></div>`;
}
function agUpgrade() {
  const lv0 = AegisRoom.level(S), p0 = WonderGear.stats(S).power, g0 = AegisRoom.growth(S), n = AegisRoom.upgrade(S);
  if (!n) return toast(AegisRoom.upgradeWhy(S) || 'Nothing to do'); save(); showAegisRoom();
  if (AegisRoom.level(S) > lv0) agGain(g0, p0); else toast('+' + n * AegisRoom.essPts + ' Blessing Points · ' + n + ' Aegis Essence');
}
// the stats gained float up beside the shield, and the power gained over the CP line (reference: "+Shield HP 25497, +DEF 597 ... +101140")
function agGain(g0, p0) {
  const g1 = AegisRoom.growth(S), dp = WonderGear.stats(S).power - p0, st = $('#main .ag-room .wg-stage');
  const lines = ['shieldHealth', 'health', 'defense', 'penetration', 'elementalDefense'].filter(k => (g1[k] || 0) - (g0[k] || 0) >= .5).map(k => `<p>+${WG_STAT[k] || (k === 'elementalDefense' ? 'ELEM. DEF' : k)} ${fmt(Math.round(g1[k] - g0[k]))}</p>`).join('');
  if (st?.insertAdjacentHTML) st.insertAdjacentHTML('beforeend', `<div class="ag-gain" aria-hidden="true">${lines}</div>${dp > 0 ? `<b class="ag-gainp" aria-hidden="true">+${fmt(dp)}</b><div class="ag-power" aria-hidden="true"><span>Power</span><b>${fmt(Math.round(WonderGear.stats(S).power))}</b></div>` : ''}`);
  if (!st?.insertAdjacentHTML) toast(agTS(AegisRoom.level(S)) + '! Power +' + fmt(Math.max(0, dp)));
}
// Breakthrough window (reference: ten gold stars, "Breakthrough Stats" now -> next, Shield Breakthrough Stone n/23)
function agBreakPop() {
  const lv = AegisRoom.level(S), b = AegisRoom.breaks(S), n = AegisRoom.breakNeed(lv), have = AegisRoom.have(S, AegisRoom.breakItem), why = AegisRoom.breakWhy(S);
  const names = { health: 'HP', defense: 'DEF', elementalDefense: 'ELEM. DEF', shieldHealth: 'Shield HP' };
  const rows = Object.entries(AegisRoom.breakGive).map(([k, x]) => `<li><span>${names[k]}</span><b>${fmt(Math.round(x * b))}</b><em>→ ${fmt(Math.round(x * (b + 1)))}</em></li>`).join('');
  popup(`<div class="wg-pop ag-brpop"><div class="ag-bshead"><b>Breakthrough</b></div><div class="wg-stars">${Array.from({ length: 10 }, () => '<i class="on">★</i>').join('')}</div>
   <p class="ag-brt">Breakthrough Stats</p><ul class="ag-brlist">${rows}</ul>
   <div class="ag-bsup"><button class="wg-ess" onclick="agStoneCard(${Math.max(1, n - have)})">${denPlain}${bagIcon(AegisRoom.breakItem)}<b class="${have < n ? 'low' : ''}">${fmt(have)}/${n}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="agBreak()">${denPlain}Breakthrough</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
// stone card with an amount and a Moon Pearl price; Back returns to the Breakthrough window
let agBuyN = 1;
function agStoneCard(n) {
  agBuyN = Math.max(1, Math.min(999, Math.floor(n) || 1)); const it = WonderGear.bagItemById[AegisRoom.breakItem], c = agBuyN * AegisRoom.breakPearls, ok = (S.pearls || 0) >= c;
  popup(`<div class="wg-pop ag-stone"><div class="ag-sthead">${bagIcon(AegisRoom.breakItem)}<div><b>${it ? it.name : 'Barrier Breakthrough Stone'}</b><small>Item type: Barrier breakthrough material</small><small>In the bag: ${fmt(AegisRoom.have(S, AegisRoom.breakItem))}</small></div></div>
   <p class="ag-stdesc">Breaks the barrier that holds the Aegis every four tiers, so it can keep rising.</p>
   <div class="ag-stamt"><span>Amount</span><button onclick="agStoneCard(agBuyN-1)">${denPlain}−</button><b>${agBuyN}</b><button onclick="agStoneCard(agBuyN+1)">${denPlain}+</button></div>
   <p class="ag-stprice"><span>Price</span><img class="pearl-ico" src="${artPath('ui-pearl')}" alt=""><b class="${ok ? '' : 'low'}">${fmt(c)}</b><small>Moon Pearls: ${fmt(S.pearls || 0)}</small></p>
   <div class="ag-stbtn"><button class="ag-stback" onclick="agBreakPop()">${denPlain}Back</button><button class="wg-gold" ${ok ? '' : 'disabled'} onclick="agStoneBuy()">${denPlain}Buy</button></div>${ok ? '' : '<p class="wg-why">Not enough Moon Pearls: guardians, Wayfarer tasks and prism packs bring them.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}
function agStoneBuy() { if (!AegisRoom.buyBreak(S, agBuyN)) return toast('Not enough Moon Pearls'); save(); toast('+' + agBuyN + ' Barrier Breakthrough Stone' + (agBuyN > 1 ? 's' : '')); agBreakPop(); }
function agBreak() {
  const p0 = WonderGear.stats(S).power, g0 = AegisRoom.growth(S); if (!AegisRoom.breakthrough(S)) return toast(AegisRoom.breakWhy(S));
  save(); $('#modal').close(); showAegisRoom(); agGain(g0, p0);
}
function agAscend(id) {
  const st0 = AegisRoom.stars(S, id); if (!AegisRoom.ascend(S, id)) return toast(AegisRoom.ascWhy(S, id));
  save(); showAegisRoom(); const m = AegisRoom.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Shield Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${agArt(id)}" alt=""><p>${st0 + 1} / ${AegisRoom.starMax} ${st0 + 1 > 10 ? wingPip() : '★'} · ⚔ ${fmt(wgCP(AegisRoom.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function agWear(id) { if (!AegisRoom.wear(S, id)) return toast('Not activated yet'); save(); showAegisRoom(); toast(AegisRoom.lookName(id) + ' shown'); }
function agSoul(id) {
  const f = AegisRoom.soul(id), it = WonderGear.bagItemById[id], have = AegisRoom.have(S, id), left = AegisRoom.soulLeft(S, id), why = AegisRoom.soulWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${WG_STAT[k] || k} +${wgVal(k, n)}`).join(', ') + (f.pct ? `, Shield HP Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(AegisRoom.used(S, id))}/${fmt(f.cap(AegisRoom.level(S)))}</small></div></div>
   <p>Each one, for good: <b>${gv}</b>. The higher the Aegis tier, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Aegis Bastion (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="agFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="agFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function agFeed(id, n) { const k = AegisRoom.useSoul(S, id, n); if (!k) return toast(AegisRoom.soulWhy(S, id)); save(); $('#modal').close(); showAegisRoom(); toast('Used ' + k + ' × ' + AegisRoom.soul(id).name); }
function agSkill(i) {
  const k = AegisRoom.skills[i], lv = AegisRoom.level(S), n = AegisRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${WG_STAT[key] || key} +${wgVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < AegisRoom.skillMax ? k.at + n * AegisRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${agSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + AegisRoom.skillMax : 'Opens at ' + agTS(k.at)}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at ${agTS(nextAt)}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}
function roomFromOf(here) { return here === 'wingRoom' ? wingFrom : here === 'soulRoom' ? sfFrom : here === 'aegisRoom' ? agFrom : ''; }
// Skill button: Shield Skills (twelve book skills in four ranks, Barrier Tomes)
let agBs = 'clear';
function agBsIcon(i) { return `<i class="wg-sk ag-bsk" style="background-image:url('${artPath('aegis-bskills')}');background-position:${i / 11 * 100}% 0"></i>`; }
function agBsFx(k, n) { return Object.entries(k.fx).map(([key, x]) => `${WG_STAT[key] || key} +${wgVal(key, x * n)}`).join(', '); }
function agSkills(id) {
  if (id) agBs = id; const k = AegisRoom.bskill(agBs) || AegisRoom.bskills[0], ki = AegisRoom.bskills.indexOf(k), lv = AegisRoom.bsLv(S, k.id), max = lv >= AegisRoom.bskillMax;
  const sec = AegisRoom.bsRanks.map(([title], r) => `<h4>${title}</h4><div class="ag-bsgrid">${AegisRoom.bskills.filter(x => x.r === r).map(x => { const i = AegisRoom.bskills.indexOf(x); return `<button class="ag-bscard ${x.id === k.id ? 'sel' : ''}" onclick="agSkills('${x.id}')">${denPlain}${agBsIcon(i)}<span><b>${x.name}</b><small>Level ${AegisRoom.bsLv(S, x.id)}</small></span>${!AegisRoom.bsWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('')}</div>`).join('');
  const tome = AegisRoom.bsTome(k), have = AegisRoom.have(S, tome), need = max ? 0 : AegisRoom.bsCost(lv), why = AegisRoom.bsWhy(S, k.id);
  const box = $('#modal')?.open && $('#modal .ag-bslist'), top = box ? box.scrollTop : 0;
  popup(`<div class="wg-pop ag-bspop"><div class="ag-bshead"><b>Shield Skills</b></div><div class="ag-bslist">${sec}</div>
   <div class="ag-bsinfo">${agBsIcon(ki)}<div><p><b>${k.name}</b> <span>Lv.${lv} / ${AegisRoom.bskillMax}</span></p><p>${lv ? agBsFx(k, lv) : agBsFx(k, 0)}</p><p class="wg-small">${max ? 'Highest level.' : '◆ Next Level Effect: <b>' + agBsFx(k, lv + 1) + '</b>'}</p></div></div>
   <div class="ag-bsup"><button class="wg-ess" onclick="bagOpen('i:${tome}')">${denPlain}${bagIcon(tome)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="agBsUp('${k.id}')">${denPlain}Upgrade</button></div>${why && !max ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop'); const nb = $('#modal .ag-bslist'); if (nb) nb.scrollTop = top;
}
function agBsUp(id) { if (!AegisRoom.bsUp(S, id)) return toast(AegisRoom.bsWhy(S, id)); save(); agSkills(id); showAegisRoom(); toast(AegisRoom.bskill(id).name + ' Lv.' + AegisRoom.bsLv(S, id)); }
// Ranking Rush badge and card
function agRush() {
  const r = AegisRoom.rushRank(S), me = { name: S.name || 'You', n: r.n, me: true };
  const list = [...r.field.map(x => ({ ...x }))]; list.splice(r.rank - 1, 0, me);
  const rows = list.slice(0, 21).map((x, i) => `<li class="${x.me ? 'me' : ''}"><i>${i + 1}</i><span>${x.name}${x.me ? '' : ' <small>AI</small>'}</span><b>${fmt(x.n)}</b></li>`).join('');
  const d = AegisRoom.day(Date.now()), pay = AegisRoom.rushPay.map(([top], k) => { const from = k ? AegisRoom.rushPay[k - 1][0] + 1 : 1; return `<p class="wg-small">No.${from}${top > from ? '-' + top : ''}: ${Object.entries(AegisRoom.rushReward(from, d)).map(([id, n]) => WonderGear.bagItemById[id].name + ' ×' + n).join(', ')}</p>`; }).join('');
  const left = AegisRoom.week0 + (d + 1) * AegisRoom.dayMs - Date.now();
  popup(`<div class="wg-pop"><div class="wg-ph r-r">${bagIcon(AegisRoom.ess)}<div><b>Ranking Rush</b><small>Aegis Essence used today · ends in ${Math.floor(left / 36e5)}h ${Math.floor(left % 36e5 / 6e4)}m</small></div></div>
   <ol class="ag-rlist">${rows}</ol><p><b>Daily rewards (by mail at 00:00 UTC)</b></p>${pay}</div>`);
  $('#modal').classList.add('bw-pop');
}
function aegisRushState() { if (typeof AegisRoom === 'undefined' || !S) return; const r = AegisRoom.roll(S); if (r && r.items) { save(); toast('Ranking Rush: No.' + r.rank + ' · rewards in the mail'); } }

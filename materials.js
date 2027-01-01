'use strict';
// Material Dungeons (user 2026-11-28, eleven photos of the reference's Gameplay -> Material: one dungeon per system,
// four difficulties each, three stars, Fight / Sweep / Auto Sweep, 2 attempts a day, extra times).
// Own names and wording. Each dungeon pays the upgrade material of ONE companion slot (Elf, Mount, Cloak, Back,
// Footprint, Tail); `improveCompanion` (gear-data.js) spends it. The seventh, Skyplume Spire, pays Wing Plumes (and now
// and then Starlight Quills) for Wing Ascension (wingup.js). Pure rules first, UI below MATDUN_UI.
// All numbers are placeholders.
const MatDun = {
  list: [
    { id: 'mount', comp: 'mount', mat: 'matMount', name: 'Mount Dungeon', what: 'Mount', open: [18, 75, 155, 260] },
    { id: 'elf', comp: 'elf', mat: 'matElf', name: 'Elf Dungeon', what: 'Elf', open: [24, 85, 170, 270] },
    { id: 'cloak', comp: 'cloak', mat: 'matCloak', name: 'Cloak Dungeon', what: 'Cloak', open: [32, 95, 180, 280] },
    { id: 'back', comp: 'back', mat: 'matBack', name: 'Satchel Dungeon', what: 'Back Accessory', open: [38, 105, 195, 290] },
    { id: 'footprint', comp: 'footprint', mat: 'matFootprint', name: 'Starstep Dungeon', what: 'Footprint', open: [44, 115, 205, 300] },
    { id: 'tail', comp: 'tail', mat: 'matTail', name: 'Plume Dungeon', what: 'Tail', open: [50, 122, 212, 298] },
    // Wing Ascension (wingup.js): plumes for levels, a chance of Starlight Quills per run (x the sweep multiplier)
    { id: 'wing', comp: 'wings', mat: 'wingPlume', name: 'Skyplume Spire', short: 'Skyplume', what: 'Wings', open: [95, 140, 200, 275], extra: ['wingQuill', [.2, .3, .45, .6]] },
    // Three more (2026-12-05, user photos of the reference's Auto Sweep list of ten dungeons): one per system of ours that
    // still lacked a dungeon. `mats` overrides the material count per difficulty, `art` the banner, `btn` the result link.
    { id: 'beast', mat: 'petTreat', name: 'Beastfang Den', short: 'Beastfang', what: 'Pet', open: [56, 132, 220, 294], mats: [5, 8, 10, 13], extra: ['spiritEmber', [.2, .3, .45, .6]], art: 'd1', btn: ['Pets', "petOpen('Formation')"] },
    { id: 'relic', mat: 'relicDust', name: 'Relic Vault', short: 'Relic Vault', what: 'Relic', open: [62, 140, 228, 300], mats: [5, 8, 10, 13], extra: ['relicChest', [.05, .08, .12, .18]], art: 'relic-embercrown', btn: ['Relics', "relicsOpen('cityGameplay')"] },
    { id: 'soul', mat: 'sfEssence', name: 'Starforge Hall', short: 'Starforge', what: 'Starforge', open: [495, 535, 590, 655], mats: [3, 5, 8, 12], extra: ['enchantScroll', [.2, .3, .45, .6]], art: 'soulforge-dawn', btn: ['Starforge', "soulRoomOpen('up','cityGameplay')"] },
    { id: 'holy', mat: 'hwEssence', name: 'Hallowed Grove', short: 'Hallowed', what: 'Hallowed Weapon', open: [705, 745, 800, 865], mats: [3, 5, 8, 12], extra: ['hwSeraph', [.2, .3, .45, .6]], art: 'holyweapon-verdant', btn: ['Hallowed Weapon', "holyRoomOpen('up','cityGameplay')"] },
    { id: 'aegis', mat: 'agEssence', name: 'Aegis Bastion', short: 'Aegis', what: 'Aegis', open: [815, 850, 905, 970], mats: [8, 14, 22, 32], extra: ['agDual', [.2, .3, .45, .6]], art: 'aegis-oak', btn: ['Aegis', "aegisRoomOpen('up','cityGameplay')"] },
    { id: 'dragon', mat: 'sdStone', name: 'Dragon\'s Lair', short: 'Dragon', what: 'Spirit Dragon', open: [985, 1020, 1070, 1140], mats: [1, 2, 3, 4], extra: ['sdLotus', [.1, .15, .22, .3]], art: 'sdragon-mist', btn: ['Spirit Dragon', "dragonRoomOpen('up','cityGameplay')"] },
    { id: 'aura', mat: 'paEssence', name: 'Aura Sanctum', short: 'Aura', what: 'Pawlight', open: [290, 335, 395, 465], mats: [3, 5, 8, 12], extra: ['paHoly', [.1, .15, .22, .3]], art: 'petaura-sunflare', btn: ['Pawlight', "auraRoomOpen('up','cityGameplay')"] },
    { id: 'rad', mat: 'rxEssence', name: 'Radiant Spire', short: 'Radiant', what: 'Sunring', open: [595, 635, 690, 760], mats: [3, 5, 8, 12], extra: ['rxHoly', [.1, .15, .22, .3]], art: 'radiance-aurora', btn: ['Sunring', "radRoomOpen('up','cityGameplay')"] }
  ],
  // Our own ladder (user 2026-12-28: "not 20, 40, 60, 80 like there; go up to 300, and put something of our own in"): every dungeon climbs from the meadow to the stars,
  // each height a place of its own (stagefight.js MAT_PLACE). A height she has won before stays open whatever her level (`s` given).
  diffs: ['Meadow', 'Clouds', 'Storm', 'Starlight'],
  free: 2, buyMax: 6, buyBase: 0, buyPrice: 30, // 2 free attempts a UTC day; purchases a day = SVIP perk `matBuy` (user 2026-12-14: SVIP 4-6 +1, 7-9 +2, 10-12 +3, 13 +4, 14 +5, 15 +6); prisms each
  maxBuy(s) { return Math.min(this.buyMax, this.buyBase + (typeof Patron !== 'undefined' ? Patron.perk(s, 'matBuy') : 0)); },
  doublePrice: 500,                           // Moon Pearls for a Double Sweep (x3)
  sweepMul: 2, doubleMul: 3,
  rng: Math.random,                           // rolls of `extra` drops (tests replace it)
  starAt: [1, 1.25, 1.6],                     // power / need for 1, 2, 3 stars
  // Power scale (2026-12-16): the need is `needF` of an on-curve player's power at the difficulty's opening level (WonderScale).
  needF: .75,
  need(id, diff) { const d = this.get(id); return Math.round(WonderScale.power(d?.open?.[diff] || 20) * this.needF); },
  // Economy pass (2026-12-12): gold 2,000 ... 11,000 and diff + 1 Dew of Wisdom a run made the material dungeons the biggest gold
  // and XP source of the game (sim: 420k gold a day); they pay their material, a little gold and Dew only on the hard floors.
  loot(diff) { return { mat: [10, 18, 22, 26][diff], gold: [350, 700, 950, 1200][diff], exp1: [0, 1, 1, 1][diff] }; },   // 2026-12-28: the heights open later (up to Lv. 300), so the lower ones pay more
  get(id) { return this.list.find(d => d.id === id); },
  lootOf(id, diff) { const d = this.get(id), l = this.loot(diff); return d && d.mats ? { ...l, mat: d.mats[diff] } : l; },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  state(s, now = Date.now()) {
    const v = s.matdun && typeof s.matdun === 'object' ? s.matdun : {};
    if (v.day !== this.day(now)) { v.day = this.day(now); v.used = {}; v.bought = {}; v.gd = {}; }
    v.used ??= {}; v.bought ??= {}; v.stars ??= {}; v.gd ??= {}; v.gw ??= {};
    s.matdun = v; return v;
  },
  left(s, id, now) { const v = this.state(s, now); return this.free + (v.bought[id] || 0) - (v.used[id] || 0); },
  stars(s, id, diff) { return s.matdun?.stars?.[id]?.[diff] || 0; },   // stars stay across days: no day reset here
  unlocked(id, diff, lv, s) { return lv >= this.get(id).open[diff] || !!(s && this.stars(s, id, diff)) || diff === 0 && this.roomOpen(s, id); },
  roomOpen(s, id) { if (!s?.unl?.old?.length || typeof Unlocks === 'undefined') return false; const u = Object.keys(Unlocks.dun).find(k => Unlocks.dun[k] === id); return !!u && s.unl.old.includes(u); },
  starsFor(power, need) { let n = 0; for (const k of this.starAt) if (power >= need * k) n++; return n; },
  buy(s, id, now) {
    const v = this.state(s, now); if ((v.bought[id] || 0) >= this.maxBuy(s) || (s.scales || 0) < this.buyPrice) return false;
    s.scales -= this.buyPrice; v.bought[id] = (v.bought[id] || 0) + 1; return true;
  },
  pay(s, id, diff, mul) {
    const d = this.get(id), l = { ...this.loot(diff), ...(d.mats ? { mat: d.mats[diff] } : {}) }, g = WonderGear;
    g.bagAdd(s, d.mat, l.mat * mul); g.bagAdd(s, 'exp1', l.exp1 * mul); s.gold = (s.gold || 0) + l.gold * mul;
    const out = { mat: d.mat, n: l.mat * mul, gold: l.gold * mul, exp1: l.exp1 * mul, mul };
    if (d.extra) { let n = 0; for (let k = 0; k < mul; k++) if (this.rng() < d.extra[1][diff]) n++; if (n) { g.bagAdd(s, d.extra[0], n); out.extra = { id: d.extra[0], n }; } }
    // Companion dungeons also pay charms, Tierstones and one companion gear piece a run (compup.js).
    if (typeof CompUp !== 'undefined' && CompUp.keys.includes(d.comp)) { const c = CompUp.dungeonPay(s, d.comp, diff, mul, this.rng); out.more = c.items; out.gear = c.gear; }
    if (typeof d.pay === 'function') out.more = { ...(out.more || {}), ...d.pay(s, diff, mul, this.rng) };   // a dungeon that carries its own extra pay (moonbloom.js)
    if (d.id === 'starform' && typeof StarForm !== 'undefined') out.more = { ...(out.more || {}), ...StarForm.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'lumenvine' && typeof Lumenvine !== 'undefined') out.more = { ...(out.more || {}), ...Lumenvine.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'loom' && typeof Loom !== 'undefined') out.more = { ...(out.more || {}), ...Loom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'starmask' && typeof Starmask !== 'undefined') out.more = { ...(out.more || {}), ...Starmask.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'aegis' && typeof AegisRoom !== 'undefined') out.more = { ...(out.more || {}), ...AegisRoom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'rad' && typeof RadRoom !== 'undefined') out.more = { ...(out.more || {}), ...RadRoom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'aura' && typeof AuraRoom !== 'undefined') out.more = { ...(out.more || {}), ...AuraRoom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'dragon' && typeof DragonRoom !== 'undefined') out.more = { ...(out.more || {}), ...DragonRoom.dungeonPay(s, diff, mul, this.rng) };
    if (typeof ASCENT !== 'undefined' && ASCENT.byDun[d.id]) out.more = { ...(out.more || {}), ...ASCENT.byDun[d.id].dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'holy' && typeof HolyRoom !== 'undefined') out.more = { ...(out.more || {}), ...HolyRoom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'soul' && typeof SoulRoom !== 'undefined') out.more = { ...(out.more || {}), ...SoulRoom.dungeonPay(s, diff, mul, this.rng) };
    if (d.id === 'wing' && typeof WingRoom !== 'undefined') out.more = { ...(out.more || {}), ...WingRoom.dungeonPay(s, diff, mul, this.rng) };
    return out;
  },
  // One attempt: below 3 stars it is what a won FIGHT pays (power decides the stars; 0 stars = too strong, the attempt is kept),
  // with 3 stars the 2x pay, whether she sweeps or fights (user 2026-12-28: a new difficulty is really fought, the sweep comes after three stars).
  raid(s, id, diff, power, lv, now) {
    if (!this.get(id) || !this.unlocked(id, diff, lv, s)) return null;
    const v = this.state(s, now), had = this.stars(s, id, diff);
    if (had && this.left(s, id, now) < 1) return null;
    if (had >= 3) { v.used[id] = (v.used[id] || 0) + 1; return { win: true, sweep: true, stars: 3, ...this.pay(s, id, diff, this.sweepMul) }; }
    const got = this.starsFor(power, this.need(id, diff));
    if (!got) return { win: false, stars: 0 };
    // the first clearance of a difficulty costs no attempt (reference rule)
    if (had) v.used[id] = (v.used[id] || 0) + 1; (v.stars[id] ??= [0, 0, 0, 0])[diff] = Math.max(had, got);
    return { win: true, sweep: false, stars: got, first: !had, ...this.pay(s, id, diff, 1) };
  },
  double(s, id, diff, lv, now) {
    if (!this.get(id) || !this.unlocked(id, diff, lv, s) || this.stars(s, id, diff) < 3 || this.left(s, id, now) < 1 || (s.pearls || 0) < this.doublePrice) return null;
    const v = this.state(s, now); s.pearls -= this.doublePrice; v.used[id] = (v.used[id] || 0) + 1;
    return { win: true, sweep: true, stars: 3, ...this.pay(s, id, diff, this.doubleMul) };
  },
  // The gift after a FIGHT (never after a sweep): once a day in every dungeon one of three small things, her choice. `gd` = given today, `gw` = won and not chosen yet
  // {id: [height, seed]}; it waits for her as long as she likes.
  helps: [['petTreat', [2, 3, 4, 5]], ['awakenCore', [1, 2, 2, 3]], ['stonebag', [1, 1, 2, 2]], ['compDust', [5, 8, 12, 18]], ['enchantScroll', [1, 1, 1, 2]], ['badgeOre', [1, 1, 2, 2]]],
  giftPearls: [40, 60, 90, 130],
  giftReady(s, id, now) { const v = this.state(s, now); return !v.gd[id] && !v.gw[id]; },
  gifts(s, id) {
    const w = s.matdun?.gw?.[id], d = w && this.get(id); if (!d) return null;
    const [k, seed] = w, CU = typeof CompUp !== 'undefined' && CompUp.keys.includes(d.comp) ? CompUp.charmsOf(d.comp) : null, own = CU && seed % 3 ? { item: CU[seed % 2].id, n: [2, 3, 4, 6][k] } : d.extra && seed % 3 === 1 ? { item: d.extra[0], n: 1 } : { item: d.mat, n: Math.max(1, Math.round(this.lootOf(id, k).mat * .4)) };
    let h = this.helps[(seed >> 3) % this.helps.length]; if (h[0] === own.item) h = this.helps[((seed >> 3) + 1) % this.helps.length];
    return [own, { item: h[0], n: h[1][k] }, { pearls: this.giftPearls[k] }];
  },
  giftTake(s, id, i) {
    const g = this.gifts(s, id)?.[i]; if (!g) return null; delete s.matdun.gw[id];
    if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls; else WonderGear.bagAdd(s, g.item, g.n); return g;
  },
  // A won fight: the attempt and the pay of `raid`, and the gift of the day.
  fight(s, id, diff, power, lv, now) {
    const ready = this.giftReady(s, id, now), r = this.raid(s, id, diff, power, lv, now); if (!r?.win) return r;
    r.sweep = false; if (ready) { const v = this.state(s, now); v.gd[id] = 1; v.gw[id] = [diff, Math.floor(this.rng() * 1e6)]; r.gift = true; } return r;
  },
  // Is there a fight now: strong enough, and an attempt left or the first clear (free).
  canFight(s, id, diff, power, lv, now) { return this.unlocked(id, diff, lv, s) && power >= this.need(id, diff) && (!this.stars(s, id, diff) || this.left(s, id, now) > 0); },
  // A difficulty she has opened and can beat but never fought.
  fresh(s, id, power, lv) { return this.diffs.some((_, i) => !this.stars(s, id, i) && this.unlocked(id, i, lv) && power >= this.need(id, i)); },
  // The difficulty the page opens on: the hardest one that still brings her stars, else the best one to sweep, else the hardest she can beat.
  pickDiff(s, id, power, lv) {
    const can = [3, 2, 1, 0].filter(i => this.unlocked(id, i, lv, s) && power >= this.need(id, i));
    const more = can.find(i => this.starsFor(power, this.need(id, i)) > this.stars(s, id, i)); if (more !== undefined) return more;
    const b = this.best(s, id, lv); return b >= 0 ? b : can[0] ?? 0;
  },
  best(s, id, lv) { for (let i = 3; i >= 0; i--) if (this.stars(s, id, i) >= 3) return i; return -1; },
  // Auto Sweep (Daily -> Auto Sweep and the Material room): every dungeon's best 3-star difficulty, all attempts left;
  // `buy` also buys the extra attempts the day allows (prisms), `double` turns sweeps into Double Sweeps while the
  // Moon Pearls last. `plan` counts the same without changing the save.
  plan(s, lv, now, opt = {}) {
    let prisms = s.scales || 0, pearls = s.pearls || 0; const out = [];
    for (const d of this.list) {
      const best = this.best(s, d.id, lv); if (best < 0) continue;
      let left = this.left(s, d.id, now), buys = 0;
      if (opt.buy) { const v = this.state(s, now); while ((v.bought[d.id] || 0) + buys < this.maxBuy(s) && prisms >= this.buyPrice) { prisms -= this.buyPrice; buys++; } }
      let doubles = 0; const runs = Math.max(0, left + buys);
      if (opt.double) while (doubles < runs && pearls >= this.doublePrice) { pearls -= this.doublePrice; doubles++; }
      if (runs) out.push({ id: d.id, diff: best, runs, buys, doubles });
    }
    return { rows: out, prisms: (s.scales || 0) - prisms, pearls: (s.pearls || 0) - pearls, runs: out.reduce((a, r) => a + r.runs, 0) };
  },
  autoSweep(s, lv, now, opt = {}) {
    const out = [];
    for (const r of this.plan(s, lv, now, opt).rows) {
      for (let k = 0; k < r.buys; k++) this.buy(s, r.id, now);
      for (let k = 0; k < r.runs; k++) { const x = k < r.doubles ? this.double(s, r.id, r.diff, lv, now) : this.raid(s, r.id, r.diff, 0, lv, now); if (x) out.push({ id: r.id, ...x }); }
    }
    return out;
  },
  // Everything a run of this difficulty can pay, for the Auto Sweep rows: [item, count | 0, chance | 0] (no randomness).
  drops(id, diff) {
    const d = this.get(id), l = this.lootOf(id, diff), out = [[d.mat, l.mat, 0]], CU = typeof CompUp !== 'undefined' ? CompUp : null;
    const table = t => { for (const [k, x] of Object.entries(t || {})) { const v = Array.isArray(x[0]) ? x[0][diff] : x[diff]; if (v) out.push(Array.isArray(x[0]) && v < 1 ? [k, 0, v] : [k, Math.round(v), 0]); } };
    if (CU && CU.keys.includes(d.comp)) {
      const c = CU, cs = c.charmsOf(d.comp), u = c.dungeon;
      out.push([cs[0].id, u.charms[diff], 0], [cs[1].id, u.charms[diff], 0], [cs[2].id, 0, u.sun[diff]], ['compStone', 0, u.stone[diff]], ['compGearStone', 0, u.gem[diff]]);
      if (u.fire[diff]) out.push(['compFire', 0, u.fire[diff]]);
      if (d.comp === 'back') out.push(['backEssFine', diff + 1, 0], ['backEssAdv', 0, u.sun[diff]]);
    }
    if (typeof d.hall === 'function') table(d.hall());
    if (id === 'wing') table(typeof WingRoom !== 'undefined' && WingRoom.spire); if (d.extra) out.push([d.extra[0], 0, d.extra[1][diff]]);
    if (id === 'starform') table(typeof StarForm !== 'undefined' && StarForm.hall); if (id === 'lumenvine') table(typeof Lumenvine !== 'undefined' && Lumenvine.hall); if (id === 'loom') table(typeof Loom !== 'undefined' && Loom.hall); if (id === 'starmask') table(typeof Starmask !== 'undefined' && Starmask.hall);
    if (id === 'soul') table(typeof SoulRoom !== 'undefined' && SoulRoom.hall); if (id === 'holy') table(typeof HolyRoom !== 'undefined' && HolyRoom.hall); if (id === 'aegis') table(typeof AegisRoom !== 'undefined' && AegisRoom.hall); if (id === 'dragon') table(typeof DragonRoom !== 'undefined' && DragonRoom.hall); if (id === 'aura') table(typeof AuraRoom !== 'undefined' && AuraRoom.hall); if (id === 'rad') table(typeof RadRoom !== 'undefined' && RadRoom.hall); if (typeof ASCENT !== 'undefined' && ASCENT.byDun[id]) table(ASCENT.byDun[id].hall());
    out.push(['exp1', l.exp1, 0]);
    const seen = new Set(); return out.filter(r => r[0] && WonderGear.bagItemById[r[0]] && !seen.has(r[0]) && seen.add(r[0]));
  },
  // Grand Sweep Ticket (bag item superTicket): one free sweep of every dungeon at its best 3-star difficulty; attempts stay.
  superMul: 2,
  superPlan(s, lv) { return this.list.map(d => ({ id: d.id, diff: this.best(s, d.id, lv) })).filter(r => r.diff >= 0); },
  superUse(s, lv) {
    const rows = this.superPlan(s, lv); if (!rows.length || !WonderGear.bagTake(s, 'superTicket', 1)) return [];
    return rows.map(r => ({ id: r.id, win: true, sweep: true, stars: 3, ...this.pay(s, r.id, r.diff, this.superMul) }));
  },
  due(s, lv, now) { return this.list.some(d => this.left(s, d.id, now) > 0 && d.open[0] <= lv); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string') return false;
    const ids = new Set(this.list.map(d => d.id)), num = (o, max) => o === undefined || (o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n]) => ids.has(k) && Number.isInteger(n) && n >= 0 && n <= max));
    if (v.gd !== undefined && !num(v.gd, 1)) return false;
    if (v.gw !== undefined && !(v.gw && typeof v.gw === 'object' && !Array.isArray(v.gw) && Object.entries(v.gw).every(([k, a]) => ids.has(k) && Array.isArray(a) && a.length === 2 && Number.isInteger(a[0]) && a[0] >= 0 && a[0] <= 3 && Number.isInteger(a[1]) && a[1] >= 0 && a[1] < 1e6))) return false;
    return num(v.used, 99) && num(v.bought, this.buyMax) && (v.opt === undefined || (v.opt && typeof v.opt === 'object' && Object.values(v.opt).every(x => typeof x === 'boolean'))) && (v.stars === undefined || (v.stars && typeof v.stars === 'object' && Object.entries(v.stars).every(([k, a]) => ids.has(k) && Array.isArray(a) && a.length === 4 && a.every(n => Number.isInteger(n) && n >= 0 && n <= 3))));
  }
};
if (typeof globalThis !== 'undefined') globalThis.MatDun = MatDun;

// MATDUN_UI ---------------------------------------------------------------------------------------------------------
let matPick = 'mount', matDiff = -1;   // -1 = choose the difficulty for her (MatDun.pickDiff)
// The page of a material dungeon is the hall of every dungeon (2027-01-01): the boss of the chosen height stands in its own place, what he gives at the right, the dungeons as words, the four heights as his cards, one button
function matDunRoom(tabs) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const d = MatDun.get(matPick) || MatDun.list[0], lv = level(), v = MatDun.state(S), power = stats().power;
  if (matDiff < 0 || !MatDun.unlocked(d.id, matDiff, lv, S)) matDiff = MatDun.pickDiff(S, d.id, power, lv);
  const B = WonderGear.bagItemById, l = MatDun.lootOf(d.id, matDiff), st = MatDun.stars(S, d.id, matDiff), three = st >= 3, left = MatDun.left(S, d.id), need = MatDun.need(d.id, matDiff), strong = power >= need, big = n => n >= 1e4 ? WonderProgress.fmtBig(n) : fmt(n), pct = n => Math.round(n * 100) + '%';
  const foe = k => DUNGEONS.find(x => x.id === matRun(d.id, k).md.boss), now = foe(matDiff), stars = n => `<i class="mdh-st">${[0, 1, 2].map(k => `<u class="${k < n ? 'on' : ''}">★</u>`).join('')}</i>`;
  const it = (id, n) => `<span class="rl-rt" style="--rarity:${bagHue(B[id].rarity)}" title="${esc(B[id].name)}">${bagIcon(id)}<b>${n}</b></span>`, comp = CompUp.keys.includes(d.comp);
  // the shards of looks this dungeon gives, each with how many she has (a tap says what they make)
  const shards = MatDun.drops(d.id, matDiff).map(x => B[x[0]]).filter(x => x?.shard).map(x => `<span role="button" class="rl-rt" style="--rarity:${bagHue(x.rarity)}" aria-label="${esc(x.name)}" onclick="bagOpen('i:${x.id}')">${bagIcon(x.id)}<b>${WonderGear.bagCount(S, x.id)}/${x.parts}</b></span>`).join('');
  const prizes = (typeof d.show === 'function' ? d.show(matDiff).replace(/md-loot/g, 'rl-rt') : '') + it(d.mat, l.mat) + shards + `<span class="rl-rt" style="--rarity:#f0c060" title="Gold">${uiIcon('gold')}<b>${big(l.gold)}</b></span>` + (l.exp1 ? it('exp1', l.exp1) : '') + (d.extra ? it(d.extra[0], pct(d.extra[1][matDiff])) : '')
    + (comp ? CompUp.charmsOf(d.comp).slice(0, 2).map(c => it(c.id, CompUp.dungeon.charms[matDiff])).join('') + it('compStone', pct(CompUp.dungeon.stone[matDiff])) + `<span class="rl-rt" title="One companion gear piece">${cuGearArt(d.comp, 0)}<b>1</b></span>` : '');
  const cards = MatDun.diffs.map((name, i) => { const open = MatDun.unlocked(d.id, i, lv, S), f = foe(i), n = MatDun.need(d.id, i); return bossCard({ art: stgFoeArt(f.id), name, short: name, on: i === matDiff, off: !open || power < n, dis: !open, act: `matDiff=${i};cityGameplay()`, tag: stars(MatDun.stars(S, d.id, i)), st: open ? [power >= n ? 'ready' : 'far', big(n)] : ['far', 'Lv. ' + d.open[i]] }); }).join('');
  const side = (icon, label, act) => `<button class="rl-ic" onclick="${act}">${denPlain}<i>${icon}</i><span>${label}</span></button>`, free = MatDun.canFight(S, d.id, matDiff, power, lv), fight = `<button class="rl-go" ${free ? '' : 'disabled'} onclick="matFight()">${denPlain}${!MatDun.unlocked(d.id, matDiff, lv, S) ? 'Opens at Lv. ' + d.open[matDiff] : !strong ? 'Too strong yet' : left > 0 || free ? 'Fight' : 'New in ' + matBack()}</button>`;
  const two = (label, act, off) => `<button class="gml-2" ${off ? 'disabled' : ''} onclick="${act}">${denPlain}<span>${label}</span></button>`, go = three && left > 0;
  return `<section class="rl-room rl-v2 rl-dg md-hall" style="--rlbg:url('${artPath(MAT_PLACE[matDiff][0])}');--boss-glow:${MAT_PLACE[matDiff][3]}">
   <div class="rl-top"><button data-back aria-label="Back to city" onclick="go('home')">‹</button><div class="rl-ribbon">${esc(d.name)}</div><span class="rl-chip">${bagIcon(d.mat)}${big(WonderGear.bagCount(S, d.mat))}</span></div>
   <div class="rl-stage"><img class="rl-boss" src="${artPath(stgFoeArt(now.id))}" alt="${esc(now.boss)}">
    <div class="rl-head kit-tag"><h2>${esc(now.boss)}</h2><p>Power: <b class="${strong ? 'ok' : 'low'}">${big(need)}</b></p></div>
    <div class="rl-side">${side(`<img src="${artPath('hi-daily')}" alt="">`, 'Sweep all', 'matAuto()')}${MatDun.maxBuy(S) ? side(wico('renew'), 'More', 'matBuyPop()') : ''}${v.gw[d.id] ? side(wico('gift'), 'Your gift', `matGiftPop('${d.id}')`) : ''}</div>
    <aside class="rl-rew"><div class="rl-rscroll">${prizes}</div></aside></div>
   <div class="rl-panel kit-plate">
    <div class="rl-floors">${matStrip(d.id, lv)}</div>
    <div class="rl-cards">${cards}</div>
    <div class="rl-line"><button class="rl-for" onclick="${matUse(d)}">${denPlain}<i class="w">For:</i> <b>${d.what}</b></button><span>Entries: <i class="rl-cnt"><b class="${left > 0 ? '' : 'none'}">${Math.max(0, left)}</b>/${MatDun.free}</i></span></div>
    <div class="rl-act"><span>${go ? two('Fight', 'matFight()') : ''}</span>${go ? `<button class="rl-go" onclick="matSweepOne()">${denPlain}Sweep ×${MatDun.sweepMul}</button>` : fight}<span>${go ? two(`×${MatDun.doubleMul} ${pearlIcon()}${MatDun.doublePrice}`, 'matDouble()') : ''}</span></div>
   </div>${tabs}</section>`;
}
// the dungeons in the order in which they open: the open ones and the next to come; the chosen one is kept in view
const MAT_TAB_NAME = { wing: 'Wings', holy: 'Weapon', rad: 'Sunring', aura: 'Pawlight' };
function matStrip(cur, lv) {
  setTimeout(() => { const st = document.querySelector('.md-hall .rl-floors'), b = st?.querySelector?.('.on'); if (b) st.scrollLeft = b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2; }, 0);
  const all = MatDun.list.slice().sort((a, b) => a.open[0] - b.open[0]), is = x => x.open[0] <= lv || !!window.WOW_NO_GATE, next = all.find(x => !is(x));
  return all.filter(x => is(x) || x === next || x.id === cur).map(x => { const open = is(x);
    return `<button class="rl-ft ${x.id === cur ? 'on' : ''} ${open ? '' : 'lock'}" ${open ? '' : 'disabled'} onclick="matPick='${x.id}';matDiff=-1;cityGameplay()">${denPlain}${MAT_TAB_NAME[x.id] || x.short || x.name.replace(/ (Dungeon|Spire|Hall|Grove|Falls|Lair|Bastion|Sanctum)$/, '')}${open ? '' : ` <small>Lv.${x.open[0]}</small>`}</button>`; }).join('');
}
// Where the material of a dungeon is spent, and the time until the free attempts are back.
const matUse = d => d.btn ? d.btn[1] : d.comp === 'wings' ? 'wingUpOpen()' : `companionKeyNext='${d.comp}';go('cityCompanion')`;
const matBack = () => { const m = Math.max(1, Math.ceil((864e5 - Date.now() % 864e5) / 6e4)); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; };
// The gift: three cards in the result window, or behind "Your gift" on the page when she did not choose at once.
const matGiftArt = g => g.pearls ? pearlIcon() : bagIcon(g.item), matGiftName = g => g.pearls ? 'Moon Pearls' : esc(WonderGear.bagItemById[g.item].name);
function matGift(id) {
  const g = MatDun.gifts(S, id); if (!g) return '';
  return `<div class="mgf" data-gift="${id}"><b class="mgf-h">Choose your gift</b><div class="mgf-row">${g.map((x, i) => `<button onclick="matGiftGo('${id}',${i})">${denPlain}${matGiftArt(x)}<b>+${fmt(x.pearls || x.n)}</b><small>${matGiftName(x)}</small></button>`).join('')}</div></div>`;
}
function matGiftPop(id) { popup(`<div class="md-pop"><h2>${esc(MatDun.get(id).name)}</h2>${matGift(id)}</div>`); }
function matGiftGo(id, i) {
  const g = MatDun.giftTake(S, id, i); if (!g) return; save();
  for (const el of document.querySelectorAll('[data-gift]')) el.innerHTML = `<p class="mgf-got">${matGiftArt(g)} You took <b>${fmt(g.pearls || g.n)} ${matGiftName(g)}</b></p>`;
  if (screen === 'cityGameplay') cityGameplay();
}
function matShow(title, res, d) {
  const g = WonderGear, item = g.bagItemById[res.mat];
  resultShow({ win: true, title, kicker: d.name + ' · ' + MatDun.diffs[matDiff], stars: res.stars,
    body: `<div class="bag-gains">${bagGain({ kind: 'item', id: res.mat, n: res.n })}${bagGain({ kind: 'gold', n: res.gold })}${res.exp1 ? bagGain({ kind: 'item', id: 'exp1', n: res.exp1 }) : ''}${res.extra ? bagGain({ kind: 'item', id: res.extra.id, n: res.extra.n }) : ''}${Object.entries(res.more || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}${typeof cuTile === 'function' ? (res.gear || []).map(p => cuTile(p)).join('') : ''}</div>${res.sweep && res.mul > 1 ? `<p>${res.mul}× sweep</p>` : ''}<p>${esc(item.name)} in your bag: <b>${fmt(g.bagCount(S, res.mat))}</b></p>${res.gift ? matGift(d.id) : ''}`,
    buttons: [['Upgrade', 'violet', 'resultClose();' + matUse(d)], ['OK', 'gold', 'resultClose();cityGameplay()']] });
}
// Fight: three waves on a clearing (stagefight.js); the attempt is used and everything is paid the moment the boss falls, so leaving before costs nothing.
function matFight() {
  const d = MatDun.get(matPick), power = stats().power; if (!d) return;
  if (!MatDun.canFight(S, d.id, matDiff, power, level())) return power >= MatDun.need(d.id, matDiff) ? matBuyPop() : toast('Recommended Power ' + fmt(MatDun.need(d.id, matDiff)));
  stgBegin(matRun(d.id, matDiff));
}
function matPay(id, diff) { const res = MatDun.fight(S, id, diff, stats().power, level()); if (!res?.win) return null; if (typeof trailTick === 'function') trailTick('matdun'); save(); return res; }
function matSweepOne() {
  const d = MatDun.get(matPick); if (!d || MatDun.stars(S, d.id, matDiff) < 3) return;
  if (MatDun.left(S, d.id) < 1) return matBuyPop();
  const res = MatDun.raid(S, d.id, matDiff, stats().power, level()); if (!res) return;
  if (typeof trailTick === 'function') trailTick('matdun');
  save(); cityGameplay(); matShow('Swept!', res, d);
}
function matDouble() {
  const d = MatDun.get(matPick); if (!d) return;
  if (MatDun.left(S, d.id) < 1) return matBuyPop();
  if ((S.pearls || 0) < MatDun.doublePrice) return toast('Sweep ×3 needs ' + fmt(MatDun.doublePrice) + ' Moon Pearls');
  const res = MatDun.double(S, d.id, matDiff, level()); if (!res) return;
  if (typeof trailTick === 'function') trailTick('matdun');
  save(); cityGameplay(); matShow('Swept!', res, d);
}
// Auto Sweep lives in Daily -> Auto Sweep (user photo); the Material room's button opens it.
function matAuto() { mustTab = 'sweep'; go('mustdo'); }
// "Sweep complete" (user photos of the reference's Auto Sweep result): three stars, every item in one strip, the Dew of
// Wisdom total, what the raid cost, Confirm; "Obtain ..." lines rise over the window first.
function matSweepShow(all, cost = {}) {
  const sum = {}, gear = []; let gold = 0, exp1 = 0;
  for (const r of all) { sum[r.mat] = (sum[r.mat] || 0) + r.n; gold += r.gold; exp1 += r.exp1; if (r.extra) sum[r.extra.id] = (sum[r.extra.id] || 0) + r.extra.n; for (const [id, n] of Object.entries(r.more || {})) sum[id] = (sum[id] || 0) + n; gear.push(...(r.gear || [])); }
  const pe = typeof pearlIcon === 'function' ? pearlIcon() : '';
  const costs = [cost.prisms ? uiIcon('prism') + fmt(cost.prisms) : '', cost.pearls ? pe + fmt(cost.pearls) : ''].filter(Boolean).join(' ') || 'Free';
  const lines = Object.entries(sum).slice(0, 6).map(([id, n], i) => `<span style="--d:${(i * .18).toFixed(2)}s">Obtain ${bagIcon(id)}<b>${esc(WonderGear.bagItemById[id]?.name || id)} ×${fmt(n)}</b></span>`).join('');
  resultShow({ win: true, title: 'Sweep complete', kicker: all.length + ' sweep' + (all.length === 1 ? '' : 's'), stars: 3,
    body: `<div class="md-obtain">${lines}</div><p class="md-got">Items Obtained</p><div class="bag-gains md-strip-gains">${Object.entries(sum).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}${bagGain({ kind: 'gold', n: gold })}${typeof cuTile === 'function' ? gear.map(p => cuTile(p)).join('') : ''}</div>
      ${exp1?`<p class="md-exp">${bagIcon('exp1')} Dew of Wisdom gained: <b>${fmt(exp1)}</b></p>`:''}<p class="md-cost">Cost: <b>${costs}</b></p>`,
    buttons: [['Confirm', 'gold', '']] });
}
// Number of purchases (user photo): stepper, what her SVIP level allows today, and the next SVIP level that allows more.
let matBuyN = 1, matBuyId = '';
function matBuyPop(id = matPick) {
  matBuyId = id;
  const d = MatDun.get(id), v = MatDun.state(S), b = v.bought[d.id] || 0, max = MatDun.maxBuy(S), room = Math.max(0, max - b);
  matBuyN = Math.max(room ? 1 : 0, Math.min(matBuyN, room));
  const lv = typeof Patron !== 'undefined' ? Patron.level(S) : 0;
  let nx = -1; if (typeof Patron !== 'undefined') for (let k = lv + 1; k < Patron.perks.matBuy.v.length; k++) if (Math.min(MatDun.buyMax, MatDun.buyBase + Patron.perks.matBuy.v[k]) > max) { nx = k; break; }
  const crown = (n, txt, cls) => `<div class="mb-lv ${cls}"><span>${wico('crown')}<b>SVIP ${n}</b></span><small>${txt}</small></div>`;
  const head = max ? (room ? `Spend <b>${fmt(matBuyN * MatDun.buyPrice)}</b> prisms to buy <b>${matBuyN}</b> ${esc(d.name)} attempt${matBuyN === 1 ? '' : 's'}?` : `All of today's extra ${esc(d.name)} attempts are bought. More at 00:00 UTC.`) : `Extra ${esc(d.name)} attempts can be bought from <b>SVIP ${nx > 0 ? nx : 4}</b>. ${MatDun.left(S, d.id) > 0 ? `Free attempts left today: <b>${MatDun.left(S, d.id)}</b>.` : `Two free ones come back in <b>${matBack()}</b>.`}`;
  popup(`<div class="md-pop mb-pop"><h2>Number of purchases</h2><p>${head}</p>
    <div class="mb-row">${crown(lv, `Can buy <b>${b}/${max}</b> a day`, 'now')}${nx > 0 ? `<i>➜</i>${crown(nx, `Can buy <b>${Math.min(MatDun.buyMax, MatDun.buyBase + Patron.perks.matBuy.v[nx])}</b> a day`, 'next')}` : ''}</div>
    ${room ? `<div class="mb-step"><button ${matBuyN <= 1 ? 'disabled' : ''} onclick="matBuyN=Math.max(1,matBuyN-1);matBuyPop(matBuyId)">${denPlain}−</button><b>${matBuyN}</b><button ${matBuyN >= room ? 'disabled' : ''} onclick="matBuyN++;matBuyPop(matBuyId)">${denPlain}+</button></div>` : ''}
    <div class="den-actions"><button class="den-gold" onclick="$('#modal').close();go('patron')">${denPlain}Upgrade SVIP</button><button class="den-gold" ${!room || (S.scales || 0) < matBuyN * MatDun.buyPrice ? 'disabled' : ''} onclick="matBuy()">${denPlain}Buy Now</button></div></div>`);
}
function matBuy() { let n = 0; for (let k = 0; k < matBuyN; k++) if (MatDun.buy(S, matBuyId)) n++; if (!n) return toast('Not enough prisms or no purchases left today'); save(); $('#modal').close(); toast('+' + n + ' attempt' + (n === 1 ? '' : 's')); render(); }

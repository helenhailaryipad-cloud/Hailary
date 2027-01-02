'use strict';
// Starforge room (2026-12-06, user photos of the reference's Starforge page, "exactly like the wings"): a floating relic beside the
// hero, built like the Wings room (wingroom.js). Own names, art and numbers (flat stats about 1/40 of the reference).
// - Upgrade: ONE Starforge level 0-1000. Starforge Essence = +10 Glow Points (`need(lv)`). A level adds ATK / ARP /
//   Accuracy / Dodge. Three souls (bag items) add lasting stats up to a limit that grows with the level; the Sacred Blade Soul
//   also adds +0.2% Starforge Stats each. Five skills open at Lv. 10 / 50 / 150 / 300 / 600 and rise every 50 levels. The
//   Companion Privilege adds 7%.
// - Looks: relic looks SSR (Duskwing Key, Verdant Psalm: dungeon drops, Starforge Hall and guardians), UR (Moonlit Scepter,
//   Phoenix Lantern: Star Rites Moonwell / Starfall) and MR (Celestial Orrery: Starfall Vault only). The first copy activates
//   one (its full stats), every further star adds 20% of them (reference: Pandora's Key HP 24,000 at 1 star, +4,800 a star; MR
//   `stepBy`). Second look (user 2026-12-06, UR / MR photos, "these are in the gacha"): 3 UR, 7 MR rising with their number (XII Gloomreaper Scythe), Star Rites band `relic`.
//   Dawnwing Arrow is the free basic look. Transform = the relic shown.
// Optional save `S.sforge {lv, pts, f{soulId: used}, ms{lookId: stars}, look}` (`SoulRoom.valid`). UI below SOULFORGE_UI.
// All numbers are placeholders.
const SoulRoom = {
  maxLv: 1000, ess: 'sfEssence', essPts: 10,
  // need 19 + lv and ATK 32 / ARP 16 a level since 2026-12-13 (was 40 + 2 lv, 16 / 8): Starforge gave ~1/6 of Sunring's power per day of farming
  need(lv) { return 19 + lv + Math.floor(lv / 45); },
  perLv: { attack: 32, penetration: 16, accuracy: .01, dodge: .01 },
  souls: [
    { id: 'soulKnight', name: 'Valiant Knight Soul', give: { attack: 3 }, cap: lv => 12 * lv },
    { id: 'soulShade', name: 'Shade Stalker Soul', give: { accuracy: .03 }, cap: lv => 4 * lv },
    { id: 'soulHoly', name: 'Sacred Blade Soul', give: { attack: 6, accuracy: .06 }, pct: .2, cap: lv => lv }],
  skills: [
    { id: 'pierce', name: 'Piercing Soul', at: 8, fx: { penetrationPercent: .5 }, text: 'A lance of light finds every gap in the armour.' },
    { id: 'shadow', name: 'Shadow Edge', at: 45, fx: { critDamage: 2 }, text: 'A blade of shadow follows every critical hit.' },
    { id: 'frost', name: 'Frostshot', at: 135, fx: { accuracy: .4 }, text: 'An icy trail guides each shot to its mark.' },
    { id: 'vortex', name: 'Soul Vortex', at: 275, fx: { attackPercent: .8 }, text: 'Wandering souls gather and lend their strength.' },
    { id: 'brand', name: 'Inferno Brand', at: 560, fx: { damageBonus: .5 }, text: 'A burning sigil marks the foe for more damage.' }],
  skillStep: 45, skillMax: 10, privPct: 7,
  basic: { id: 'dawn', name: 'Dawnwing Arrow' },
  looks: [
    { id: 'key', name: 'Duskwing Key', item: 'sfKey', rar: 'SSR', stats: { health: 600, penetration: 10, defense: 10, attackPercent: 1.5 } },
    { id: 'tome', name: 'Verdant Psalm', item: 'sfTome', rar: 'SSR', stats: { health: 900, penetration: 15, defense: 15, attackPercent: 2 } },
    // UR / MR in the reference's lines (Dragon Blade's Sword HP 48,000 ARP / DEF 800 ATK% 7.5; Demonic Ritual HP 96,000 ARP / DEF
    // 1,600 DMG Bonus 6.75%): flat / 40, percent / 3.
    { id: 'scepter', name: 'Moonlit Scepter', item: 'sfScepter', rar: 'UR', stats: { health: 1100, penetration: 18, defense: 18, attackPercent: 2.3, finalPercent: 2 } },
    { id: 'lantern', name: 'Phoenix Lantern', item: 'sfLantern', rar: 'UR', stats: { health: 1400, penetration: 22, defense: 22, attackPercent: 2.7, finalPercent: 2 } },
    { id: 'twinblade', name: 'Dragonfang Twinblade', item: 'sfTwinblade', rar: 'UR', stats: { health: 1200, penetration: 20, defense: 20, attackPercent: 2.5, finalPercent: 2 } },
    // MR rise with their number like the reference (VI Demonic Ritual HP 96,000 ... IX Holy Vessel 144,000 + ATK% 6.67 + DMG 6 ...
    // XI Overall Balance 192,000 + DMG 10 + Element DEF 16.25 ... XII Styx Scythe 216,000 + DMG 10 + ARP Bonus 17.33 + Element ATK 30).
    { id: 'runewheel', name: 'Starlit Rune Wheel', item: 'sfRunewheel', rar: 'MR', stats: { health: 2400, penetration: 40, defense: 40, damageBonus: 2.25, finalPercent: 3 } },
    { id: 'harp', name: 'Mistveil Harp', item: 'sfHarp', rar: 'MR', stats: { health: 3000, penetration: 50, defense: 50, damageBonus: 2.25, healthPercent: 1.5, finalPercent: 3 } },
    { id: 'talon', name: 'Magma Talon', item: 'sfTalon', rar: 'MR', stats: { health: 3300, penetration: 55, defense: 55, damageBonus: 2.1, attackPercent: 2, finalPercent: 3.5 } },
    { id: 'helm', name: 'Valkyrie Helm', item: 'sfHelm', rar: 'MR', stats: { health: 3600, penetration: 60, defense: 60, attackPercent: 2.22, damageBonus: 2, finalPercent: 3.5 } },
    { id: 'orrery', name: 'Celestial Orrery', item: 'sfOrrery', rar: 'MR', stats: { health: 4200, penetration: 70, defense: 70, damageBonus: 3, attackPercent: 2.5, finalPercent: 4 } },
    { id: 'scales', name: 'Celestial Scales', item: 'sfScales', rar: 'MR', stats: { health: 4800, penetration: 80, defense: 80, damageBonus: 3.33, elementalDefensePercent: 5.42, finalPercent: 4.5 } },
    { id: 'scythe', name: 'Gloomreaper Scythe', item: 'sfScythe', rar: 'MR', stats: { health: 5400, penetration: 90, defense: 90, damageBonus: 3.33, penetrationPercent: 5.78, elementalAttackPercent: 10, finalPercent: 5 } }],
  // UR / MR relics carry All Stats Bonus like the other Star Rites prizes (2026-12-13: they gave under 1% of power): UR 2, MR 3-5 by numeral
  starMax: 10, starStep: .2,
  // MR stars like the reference's Demonic Ritual: HP +20%, ARP / DEF +27.5%, DMG Bonus +13.3% of the activation a star
  stepBy: { MR: { health: .2, penetration: .275, defense: .275, damageBonus: .1333, attackPercent: .1333, healthPercent: .1333, penetrationPercent: .1333, elementalAttackPercent: .1333, elementalDefensePercent: .1333 } },
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: [1, 1, 2, 2, 3, 4, 6, 8, 10, 10], UR: [1, 1, 1, 2, 2, 2, 3, 3, 4, 4], MR: [1, 1, 1, 2, 2, 2, 3, 3, 4, 4] },
  from: { SSR: 'dungeon guardians and Starforge Hall', UR: 'Star Rites: Moonwell Rite and Starfall Vault', MR: 'Star Rites (each rite has its own MR relics)' },
  // Starforge Hall pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { soulKnight: [2, 3, 4, 6], soulShade: [2, 3, 4, 6], soulHoly: [[.2, .3, .45, .6]], sfKeySh: [[.48, .72, 1.04, 1.44]], sfTomeSh: [[.24, .4, .64, .96]] },

  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.sforge; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.sforge ??= {}; const v = s.sforge; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  look(s) { const l = this.data(s).look; return l && this.stars(s, l) ? l : this.basic.id; },
  lookName(id) { return id === this.basic.id ? this.basic.name : (this.getLook(id) || {}).name || this.basic.name; },
  skillLv(lv, k) { return lv < k.at ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - k.at) / this.skillStep)); },
  soul(id) { return this.souls.find(f => f.id === id); },
  getLook(id) { return this.looks.find(m => m.id === id || m.item === id); },
  need2(id, st) { const m = this.getLook(id); return st < this.starMax ? this.ascNeed[m.rar][st] : 0; },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  pct(s) { const h = this.souls.find(f => f.pct); return this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0); },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    WonderScale.lvAdd(out, this.perLv, lv); for (const f of this.souls) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); for (const [key, x] of Object.entries(k.fx)) if (n) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  // star 1 = the full stats, every further star +20% of them
  lookStats(id, st) { const m = this.getLook(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = st ? Math.round(n * (1 + this.step(id, k) * (st - 1)) * 100) / 100 : 0; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.sforge) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Starforge Essence.'; return ''; },
  upgrade(s) {
    if (this.upgradeWhy(s)) return 0;
    const v = this.state(s), lv0 = v.lv; let spent = 0;
    while (v.lv === lv0 && v.lv < this.maxLv && this.have(s, this.ess) > 0) {
      this.take(s, this.ess, 1); spent++; v.pts += this.essPts;
      while (v.lv < this.maxLv && v.pts >= this.need(v.lv)) { v.pts -= this.need(v.lv); v.lv++; }
    }
    if (v.lv >= this.maxLv) v.pts = 0;
    return spent;
  },
  soulLeft(s, id) { const f = this.soul(id); return f ? Math.max(0, f.cap(this.level(s)) - this.used(s, id)) : 0; },
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown soul.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Starforge level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown relic.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies.' : ' copy.'); return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getLook(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.need2(m.id, st)); v.ms[m.id] = st + 1; if (!st && !v.look) v.look = m.id;
    return true;
  },
  wear(s, id) { if (id !== this.basic.id && !this.stars(s, id)) return false; this.state(s).look = id; return true; },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && rushHave(s, this.ess) > 0) return true;
    if (this.souls.some(f => !this.soulWhy(s, f.id))) return true;
    return this.looks.some(m => globalThis.WonderGear.lookCan(this, s, m));
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) n += globalThis.WonderGear.dropRoll(x[0][diff], rng); } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= this.need(v.lv) : v.pts !== 0)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.soul(k) && int(n) && n <= this.soul(k).cap(v.lv))) return false;
    if (!v.ms || typeof v.ms !== 'object' || !Object.entries(v.ms).every(([k, n]) => this.looks.some(m => m.id === k) && int(n) && n >= 1 && n <= this.starMax)) return false;
    if (v.look !== undefined && !(v.look === this.basic.id || v.ms[v.look])) return false;
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = SoulRoom;

// ---------------------------------------------------------------------------------------------------- SOULFORGE_UI
// Screen `soulRoom`: one page with the other spirit rooms (`grmShow`, kit.js).
let sfTab = 'up', sfSel = '', sfFrom = 'home';
function soulRoomOpen(tab, from) { if (tab) sfTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'soulRoom') sfFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('soulRoom'); }
function soulBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay'].includes(sfFrom) ? sfFrom : 'home'); }
function sfArt(id) { return artPath('soulforge-' + id); }
function sfSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('soulforge-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
const sfO = () => grmOf({ id: 'soul', title: 'Starforge', R: SoulRoom, tab: sfTab, sel: sfSel, pick: id => { sfSel = id; }, show: 'showSoulRoom', tv: 'sfTab', sv: 'sfSel', back: 'soulBack()', f: { up: 'sfUpgrade', asc: 'sfAscend', wear: 'sfWear', card: 'sfSoul', feed: 'sfFeed', skill: 'sfSkill' }, art: sfArt, icon: sfSkillIcon, dun: 'soul', cup: 'soul', get: m => m.rar === 'SSR' ? null : ['Star Rites', "go('rites')"], bar: skinBar('soul') });
function showSoulRoom() { grmShow(sfO()); }
function sfUpgrade() { grmUp(sfO()); }
function sfAscend(id) { grmAsc(sfO(), id); }
function sfWear(id) { grmWear(sfO(), id); }
function sfSoul(id) { grmCard(sfO(), id); }
function sfFeed(id, n) { grmFeed(sfO(), id, n); }
function sfSkill(i) { grmSkill(sfO(), i); }

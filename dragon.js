'use strict';
// Spirit Dragon room (2026-12-07, 15 user photos of the reference's Spectral Dragon page: "T3 4-Star" title, Dragon Upgrade Stone
// +300 Glow Points, per step ATK / HP / ARP / DEF / ELEM. DEF and a Dragon Bonus %, three crystals with usage limits (Virid ARP,
// Ocean DEF, Lotus ARP + DEF + Dragon Stats 2%), five skills (the first a passive damage reduction opening at a tier / star), Hide,
// Transform; Looks UR Purple Flame (ATK / HP / ARP / DEF + Dragon Bonus 10% a star), UR Radiant (ATK / HP / ELEM. ATK / ELEM. DEF
// + Dragon Bonus 10%), SP Emerald (huge flat stats + ATK% 7.5 + HP Bonus 7.5, Dragon Scale Exchange 30,000 scales, limit 1) and a
// second SP: "the last dragon can be obtained in the gacha"). Built like the Hallowed Weapon / Aegis rooms; own names, art, numbers.
// - Upgrade: steps 0-1000, ten steps = a tier, a step lights a star ("T3 4-star"); Dragon Ascension Stone +300 points, `need(lv)`.
//   Crystals Virid (ARP), Tidal (DEF), Lotus (ARP + DEF + Dragon Stats +2%), limits by tier. Dragon Bonus % = every tier + Lotus +
//   UR stars + Companion Privilege: multiplies the room's growth (level + crystals).
// - Looks UR Amethyst Blaze, Dawnlight (Dragon's Lair dungeon, guardians); SP Jadecrown (Dragon Hoard's Dragon Scale Exchange),
//   Nightfire (Star Rites Dragon Hoard band `relic`). Mistwing Dragon is the free basic look. Transform = the dragon shown.
// Optional save `S.sdragon {lv, pts, f{crystal: used}, ms{lookId: stars}, look}` (`DragonRoom.valid`). UI below DRAGON_UI.
// All numbers are placeholders.
const DragonRoom = {
  maxLv: 1000, ess: 'sdStone', essPts: 300,
  tier(lv) { return Math.floor(lv / 10) + 1; },
  star(lv) { return lv % 10; },
  need(lv) { return 920 + 105 * this.tier(lv); },
  perLv: { attack: 15, health: 300, penetration: 6, defense: 6, elementalDefense: 3 },   // x3 since 2026-12-15 (opens at Lv. 1000: 365-day sim gave 1.7% of power)
  tierPct: .5,   // Dragon Bonus % per tier reached above T1
  souls: [
    { id: 'sdVirid', name: 'Virid Crystal', give: { penetration: 9 }, cap: lv => 60 * DragonRoom.tier(lv) },
    { id: 'sdLotus', name: 'Lotus Crystal', give: { penetration: 18, defense: 18 }, pct: 2, cap: lv => Math.floor(DragonRoom.tier(lv) / 5) },
    { id: 'sdOcean', name: 'Tidal Crystal', give: { defense: 9 }, cap: lv => 60 * DragonRoom.tier(lv) }],
  skills: [
    { id: 'scale', name: 'Dragonscale Ward', at: 4, fx: { damageReduction: .3 }, text: 'Passive: spirit scales soften every blow she takes.' },
    { id: 'claw', name: 'Mistclaw Rend', at: 45, fx: { attackPercent: .5 }, text: 'The dragon rakes the foe with claws of cold light.' },
    { id: 'breath', name: 'Spirit Breath', at: 135, fx: { elementalAttackPercent: 1 }, text: 'A gust of blue spirit fire sweeps the field.' },
    { id: 'roar', name: 'Golden Roar', at: 275, fx: { damageBonus: .5 }, text: 'A roar of gold shakes the foes\' guard loose.' },
    { id: 'eye', name: 'Stormeye Vortex', at: 460, fx: { critDamage: 3 }, text: 'The dragon\'s eye opens a storm that tears through armour.' }],
  skillStep: 45, skillMax: 10, privPct: 7,
  basic: { id: 'mist', name: 'Mistwing Dragon' },
  looks: [
    // reference UR Purple Flame ATK 4,800 HP 48,000 ARP / DEF 2,400 + Dragon Bonus 10% a star; Radiant half of it with ELEM lines
    { id: 'amethyst', name: 'Amethyst Blaze Dragon', item: 'sdAmethyst', rar: 'UR', stats: { attack: 360, health: 3600, penetration: 180, defense: 180, dragonPct: 10 } },
    { id: 'dawn', name: 'Dawnlight Dragon', item: 'sdDawn', rar: 'UR', stats: { attack: 180, health: 1800, elementalAttack: 90, elementalDefense: 90, dragonPct: 10 } },
    // reference SP Emerald: huge flat stats + ATK% 7.5 + HP Bonus 7.5
    { id: 'jade', name: 'Jadecrown Dragon', item: 'sdJade', rar: 'SP', stats: { attack: 2400, health: 24000, penetration: 1200, defense: 1200, attackPercent: 7.5, healthPercent: 7.5 } },
    { id: 'night', name: 'Nightfire Dragon', item: 'sdNight', rar: 'SP', stats: { attack: 2400, health: 24000, elementalAttack: 1200, elementalDefense: 1200, damageBonus: 5, attackPercent: 7.5 } }],
  starMax: 10, starStep: 1,
  // every star the flat stats and Dragon Bonus once more; the SP percent lines +15% of the first star
  stepBy: { SP: { attackPercent: .15, healthPercent: .15, damageBonus: .15 } },
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { UR: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], SP: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
  from: { UR: 'Dragon\'s Lair and dungeon guardians', SP: 'Star Rites Dragon Hoard (Jadecrown: Wyrm’s Hoard; Nightfire: the rite\'s draws)' },
  fromOf(m) { return m.id === 'jade' ? 'Wyrm’s Hoard while Dragon Hoard runs (one a rite)' : m.id === 'night' ? 'Star Rites: Dragon Hoard' : this.from[m.rar]; },
  // Dragon's Lair pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { sdVirid: [2, 3, 4, 6], sdOcean: [2, 3, 4, 6], sdAmethystSh: [[.48, .72, 1.08, 1.56]], sdDawnSh: [[.48, .72, 1.08, 1.56]] },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.sdragon; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.sdragon ??= {}; const v = s.sdragon; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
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
  // Dragon Bonus %: tiers + Lotus + every UR star + Companion Privilege
  pct(s, lv = this.level(s)) {
    const h = this.souls.find(f => f.pct); let p = (this.tier(lv) - 1) * this.tierPct + this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0);
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st && m.stats.dragonPct) p += m.stats.dragonPct * st; }
    return Math.round(p * 100) / 100;
  },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    WonderScale.lvAdd(out, this.perLv, lv); for (const f of this.souls) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s, lv) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); for (const [key, x] of Object.entries(k.fx)) if (n) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  lookStats(id, st) { const m = this.getLook(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = st ? Math.round(n * (1 + this.step(id, k) * (st - 1)) * 100) / 100 : 0; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) if (k !== 'dragonPct') out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.sdragon) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Dragon Ascension Stone.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown crystal.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the dragon\'s tier for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown dragon.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies.' : ' copy.'); return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getLook(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.need2(m.id, st)); v.ms[m.id] = st + 1; if (!st && !v.look) v.look = m.id;
    return true;
  },
  wear(s, id) { if (id !== this.basic.id && !this.stars(s, id)) return false; this.state(s).look = id; return true; },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && this.have(s, this.ess) > 0) return true;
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
if (typeof module !== 'undefined') module.exports = DragonRoom;

// ---------------------------------------------------------------------------------------------------- DRAGON_UI
// Screen `dragonRoom`: the Hallowed Weapon room's look (wg-* / sf-*), title "T3 4-star <dragon>" / "N-star <dragon>", the dragon big,
// Transform, Dragon Bonus / Privilege; Upgrade (skills, crystals, stats ▲, Blessing bar, stone); Looks (UR / SP).
let sdTab = 'up', sdSel = '', sdFrom = 'home';
const SD_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', dragonPct: 'Dragon Bonus' };
function sdStat(k) { return SD_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function sdVal(k, n) { return k === 'dragonPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function dragonRoomOpen(tab, from) { if (tab) sdTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'dragonRoom') sdFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('dragonRoom'); }
function dragonBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'riteScale'].includes(sdFrom) ? sdFrom : 'home'); }
function sdArt(id) { return artPath('sdragon-' + id); }
function sdSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('sdragon-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function sdTS(lv) { const n = DragonRoom.star(lv); return 'T' + DragonRoom.tier(lv) + (n ? ' ' + pipBadge(n) : ''); }
const sdO = () => grmOf({ id: 'dragon', title: 'Spirit Dragon', R: DragonRoom, tab: sdTab, sel: sdSel, pick: id => { sdSel = id; }, show: 'showDragonRoom', tv: 'sdTab', sv: 'sdSel', back: 'dragonBack()', f: { up: 'sdUpgrade', asc: 'sdAscend', wear: 'sdWear', card: 'sdSoul', feed: 'sdFeed', skill: 'sdSkill' }, art: sdArt, icon: sdSkillIcon, stat: sdStat, val: sdVal, lvl: sdTS, at: lv => 'T' + DragonRoom.tier(lv), dun: 'dragon',
  get: m => m.rar !== 'SP' ? null : [m.id === 'jade' ? 'Wyrm’s Hoard' : 'Star Rites', `sdGet('${m.id}')`], bar: skinBar('dragon') });
function showDragonRoom() { grmShow(sdO()); }
function sdUpgrade() { grmUp(sdO()); }
function sdAscend(id) { grmAsc(sdO(), id); }
function sdWear(id) { grmWear(sdO(), id); }
function sdSoul(id) { grmCard(sdO(), id); }
function sdFeed(id, n) { grmFeed(sdO(), id, n); }
function sdSkill(i) { grmSkill(sdO(), i); }
function sdGet(id) { const hoard = typeof Rites !== 'undefined' && Rites.rite(Rites.period()).extra === 'dragon'; go('rites'); if (id === 'jade' && hoard && typeof riteScaleShop === 'function') riteScaleShop(); else if (!hoard) toast(`Dragon Hoard comes in ${riteClock(riteWhen('ember'))}`); }

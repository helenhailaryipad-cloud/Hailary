'use strict';
// Pawlight room (2026-12-07, 12 user photos of the reference's Pawlight page, no text: Lv.985, Hide, the pet standing in its aura,
// Pawlight Essence +10 Glow Points, Ocean / Holy / Meteor Ring Spirits ("In Use 364/9999": ARP +120; "81/2499": DEF +240,
// ARP +240, Auras Stats +2%; "354/9999": DEF +120), five fiery skills, per level ATK / HP / Accuracy / Crit; Looks SSR Ring of
// Starlight / Ring of Heart (ATK 1,200, HP 12,000, ELEM. ATK / DEF 600, Pawlight Bonus +5% every star; 3-star needs 2, 6-star 4) and
// six UR circles, all alike (Future Overview / Neon Starry Night / Ring of Sol: ATK 19,200, HP 192,000, ELEM 9,600, ATK% / HP
// Bonus +3% every star; activation 1 copy, 2nd star 1, 3rd star 2), from the gacha. Built
// like the Spirit Dragon room (dragon.js); own names, art and numbers (flat ~1/40, percents kept).
// - Upgrade: ONE level 0-1000, `need(lv)` 19 + lv (1,004 at Lv.985 like the photo). Spirits Ocean (ARP), Meteor (DEF), Holy
//   (ARP + DEF + Pawlight Bonus +2%). Pawlight Bonus % = Holy + SSR stars + Companion Privilege: multiplies level and spirit stats.
// - Looks SSR Starglint / Rosebloom (Aura Sanctum, guardians); UR six circles (Star Rites band `relic`). Dewglow Circle is the
//   free basic aura. The shown aura glows under the three pets on the home screen; Hide turns that off.
// Optional save `S.paura {lv, pts, f{spirit: used}, ms{lookId: stars}, look, hide}` (`AuraRoom.valid`). UI below PETAURA_UI.
// All numbers are placeholders.
const AuraRoom = {
  maxLv: 1000, ess: 'paEssence', essPts: 10,
  need(lv) { return 19 + lv + Math.floor(lv / 45); },
  perLv: { attack: 6, health: 60, penetration: 0, defense: 0, accuracy: .01, crit: .01 },
  souls: [
    { id: 'paOcean', name: 'Ocean Ring Spirit', give: { penetration: 3 }, cap: lv => Math.min(29999, 30 * lv) },
    { id: 'paHoly', name: 'Holy Ring Spirit', give: { penetration: 6, defense: 6 }, pct: 2, cap: lv => Math.min(2499, Math.ceil(lv / 10)) },
    { id: 'paMeteor', name: 'Meteor Ring Spirit', give: { defense: 3 }, cap: lv => Math.min(29999, 30 * lv) }],
  skills: [
    { id: 'glow', name: 'Searing Glow', at: 8, fx: { attackPercent: .5 }, text: 'The aura flares gold and the pets strike harder.' },
    { id: 'coil', name: 'Ember Coil', at: 45, fx: { crit: .3 }, text: 'A ring of embers finds the weak spot.' },
    { id: 'wing', name: 'Flamewing Sweep', at: 135, fx: { elementalAttackPercent: 1 }, text: 'Wings of flame sweep out from the circle.' },
    { id: 'sun', name: 'Sunsoul Ring', at: 275, fx: { damageBonus: .5 }, text: 'A spirit of the sun rises inside the aura.' },
    { id: 'rain', name: 'Starfire Rain', at: 460, fx: { critDamage: 3 }, text: 'Burning stars rain down on every foe.' }],
  skillStep: 45, skillMax: 10, privPct: 7,
  basic: { id: 'dew', name: 'Dewglow Circle' },
  looks: [
    // reference SSR: ATK 1,200, HP 12,000, ELEM. ATK / DEF 600, Pawlight Bonus 5% a star
    { id: 'starglint', name: 'Starglint Ring', item: 'paStarglint', rar: 'SSR', stats: { attack: 30, health: 300, elementalAttack: 15, elementalDefense: 15, auraPct: 5 } },
    { id: 'rosebloom', name: 'Rosebloom Ring', item: 'paRosebloom', rar: 'SSR', stats: { attack: 30, health: 300, elementalAttack: 15, elementalDefense: 15, auraPct: 5 } },
    // reference UR Future Overview: ATK 19,200, HP 192,000, ELEM 9,600, ATK% 3, HP Bonus 3 a star
    { id: 'chrono', name: 'Chronoweave Sigil', item: 'paChrono', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } },
    { id: 'sunflare', name: 'Sunflare Sigil', item: 'paSunflare', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } },
    { id: 'astral', name: 'Astral Bloom Sigil', item: 'paAstral', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } },
    { id: 'tide', name: 'Tidecloud Sigil', item: 'paTide', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } },
    { id: 'phoenix', name: 'Phoenix Sigil', item: 'paPhoenix', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } },
    { id: 'abyss', name: 'Abyss Wyrm Sigil', item: 'paAbyss', rar: 'UR', stats: { attack: 480, health: 4800, elementalAttack: 240, elementalDefense: 240, attackPercent: 3, healthPercent: 3 } }],
  starMax: 10, starStep: 1,
  stepBy: {},   // every star the whole activation again, like the photos (6-star = 6 x)
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: [1, 1, 1, 2, 2, 2, 4, 4, 6, 6], UR: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5] },
  from: { SSR: 'Aura Sanctum and dungeon guardians', UR: 'Star Rites (every rite)' },
  fromOf(m) { return this.from[m.rar]; },
  // Aura Sanctum pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { paOcean: [3, 5, 7, 10], paMeteor: [3, 5, 7, 10], paStarglintSh: [[.4, .64, .96, 1.28]], paRosebloomSh: [[.4, .64, .96, 1.28]] },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.paura; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.paura ??= {}; const v = s.paura; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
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
  // Pawlight Bonus %: Holy Ring Spirits + every SSR star + Companion Privilege
  pct(s, lv = this.level(s)) {
    const h = this.souls.find(f => f.pct); let p = this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0);
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st && m.stats.auraPct) p += m.stats.auraPct * st; }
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
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) if (k !== 'auraPct') out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.paura) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Pawlight Essence.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown ring spirit.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Pawlight level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown aura.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies.' : ' copy.'); return ''; },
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
    if (v.hide !== undefined && typeof v.hide !== 'boolean') return false;
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = AuraRoom;


// ---------------------------------------------------------------------------------------------------- PETAURA_UI
// Screen `auraRoom`: the Spirit Dragon room's look (wg-* / sf-*), title "Lv.N <aura>" / "N-star <aura>", Hide, the lead pet standing
// in the aura circle, Transform, Privilege; Upgrade (skills, ring spirits, stats ▲, Blessing bar, essence); Looks (SSR / UR).
let paTab = 'up', paSel = '', paFrom = 'home';
const PA_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', auraPct: 'Pawlight Bonus' };
function paStat(k) { return PA_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function paVal(k, n) { return k === 'auraPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function auraRoomOpen(tab, from) { if (tab) paTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'auraRoom') paFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('auraRoom'); }
function auraBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet'].includes(paFrom) ? paFrom : 'home'); }
function paArt(id) { return artPath('petaura-' + id); }
function paSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('petaura-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function paPetSrc() { const id = WonderGear.petTeam(S)[0] || 'd0'; return artPath(typeof petArtId === 'function' ? petArtId(id) : id); }
// the shown aura under each home pet (nothing on a save that never opened the room, nothing when hidden)
function petAuraHome() { const v = AuraRoom.data(S); if (!S.paura || v.hide) return ''; return `<img class="pa-home" src="${paArt(AuraRoom.look(S))}" alt="" aria-hidden="true">`; }
const paO = () => grmOf({ id: 'aura', title: 'Pawlight', R: AuraRoom, tab: paTab, sel: paSel, pick: id => { paSel = id; }, show: 'showAuraRoom', tv: 'paTab', sv: 'paSel', back: 'auraBack()', f: { up: 'paUpgrade', asc: 'paAscend', wear: 'paWear', card: 'paSoul', feed: 'paFeed', skill: 'paSkill' }, art: paArt, icon: paSkillIcon, stat: paStat, val: paVal, dun: 'aura', mid: id => `<div class="grm-ring"><img src="${paArt(id)}" alt=""><img class="on" src="${paPetSrc()}" alt=""></div>`,
  hide: [AuraRoom.data(S).hide, `paHide(${!AuraRoom.data(S).hide})`], get: m => m.rar === 'SSR' ? null : ['Star Rites', "go('rites')"], bar: skinBar('aura') });
function showAuraRoom() { AuraRoom.state(S); grmShow(paO()); }
function paUpgrade() { grmUp(paO()); }
function paAscend(id) { grmAsc(paO(), id); }
function paWear(id) { grmWear(paO(), id); }
function paSoul(id) { grmCard(paO(), id); }
function paFeed(id, n) { grmFeed(paO(), id, n); }
function paSkill(i) { grmSkill(paO(), i); }
function paHide(on) { AuraRoom.state(S).hide = !!on; save(); showAuraRoom(); }   // on the home screen

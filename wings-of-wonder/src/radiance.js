'use strict';
// Sunring room (2026-12-07, 9 user photos of the reference's Sunring page: Lv.1069, Hide, the heroine standing in her radiance,
// Luminous Essence +10 Glow Points (250/1088), Fallen Star Inscription "In Use 680/9999" HP +2,400, Holy Star Inscription
// "192/2499" HP +4,800 DEF +240 Radiances Stats +2%, Waken Star Inscription "679/9999" DEF +120, five skills, a level HP 5,572 /
// DEF 112 / Dodge 117 / RSL 112; Looks SSR Floral Core / Azure Sunring: ATK 1,200, HP 12,000, ARP / DEF 600, Sunring Bonus
// +5.00% every star, every star needs 1 copy (6-star = 6 x), tabs SSR / UR / MR). Built like the Pawlight room (petaura.js); own
// names, art and numbers (flat ~1/40, percents kept). The reference's RSL = our Crit RES.
// - Upgrade: ONE level 0-1000, `need(lv)` 19 + lv (1,088 at Lv.1069 like the photo). Inscriptions Fallen Star (HP), Waken Star
//   (DEF), Holy Star (HP + DEF + Sunring Bonus +2%). Sunring Bonus % = Holy + SSR stars + Companion Privilege: multiplies the
//   level and inscription stats.
// - Looks SSR Lotus Heart / Azure Whirl (Radiant Spire, guardians); UR four, MR one (Star Rites band `relic`); 20 stars, 11-20
//   drawn as little wings (user 2026-12-16; were moons), every star 1 copy. Dawnhalo is
//   the free basic radiance. The shown radiance glows under the hero on the home screen; Hide turns that off.
// Optional save `S.radiance {lv, pts, f{inscription: used}, ms{lookId: stars}, look, hide}` (`RadRoom.valid`). UI below RADIANCE_UI.
// All numbers are placeholders.
const RadRoom = {
  maxLv: 1000, ess: 'rxEssence', essPts: 10,
  need(lv) { return 19 + lv + Math.floor(lv / 45); },
  perLv: { health: 140, defense: 3, dodge: .01, critResistance: .01 },
  souls: [
    { id: 'rxFallen', name: 'Fallen Star Inscription', give: { health: 60 }, cap: lv => Math.min(29999, 30 * lv) },
    { id: 'rxHoly', name: 'Holy Star Inscription', give: { health: 120, defense: 6 }, pct: 2, cap: lv => Math.min(2499, Math.ceil(lv / 10)) },
    { id: 'rxWaken', name: 'Waken Star Inscription', give: { defense: 3 }, cap: lv => Math.min(29999, 30 * lv) }],
  skills: [
    { id: 'ward', name: 'Dawnlight Ward', at: 8, fx: { damageReduction: .5 }, text: 'A crescent of light turns part of every blow aside.' },
    { id: 'petal', name: 'Starpetal Burst', at: 45, fx: { healthPercent: .5 }, text: 'Petals of starlight bloom and mend her.' },
    { id: 'cross', name: 'Crossbeam', at: 135, fx: { critResistance: .3 }, text: 'Two beams cross over her and steady her guard.' },
    { id: 'pillar', name: 'Heaven\'s Pillar', at: 275, fx: { defensePercent: 1 }, text: 'A pillar of light falls and hardens her armour.' },
    { id: 'lynx', name: 'Starlight Lynx', at: 460, fx: { dodge: .3 }, text: 'A lynx of light walks beside her and pulls her out of harm.' }],
  skillStep: 45, skillMax: 10, privPct: 7,
  basic: { id: 'dawn', name: 'Dawnhalo' },
  looks: [
    // reference SSR Floral Core / Azure Sunring: ATK 1,200, HP 12,000, ARP / DEF 600, Sunring Bonus 5% a star
    { id: 'lotus', name: 'Lotus Heart', item: 'rxLotus', rar: 'SSR', stats: { attack: 30, health: 300, penetration: 15, defense: 15, radPct: 5 } },
    { id: 'azure', name: 'Azure Whirl', item: 'rxAzure', rar: 'SSR', stats: { attack: 30, health: 300, penetration: 15, defense: 15, radPct: 5 } },
    // UR (2 more photos, 2026-12-07): Flashing Star Brilliance ATK 4,800, HP 48,000, ARP / DEF 2,400; Overlord's aura half that;
    // both Sunring Bonus +10% a star, 11-star shown with moons (20 stars), every star 1 copy. Gacha only (Star Rites).
    { id: 'aurora', name: 'Aurora Crown', item: 'rxAurora', rar: 'UR', stats: { attack: 120, health: 1200, penetration: 60, defense: 60, radPct: 10 } },
    { id: 'eclipse', name: 'Eclipse Corona', item: 'rxEclipse', rar: 'UR', stats: { attack: 120, health: 1200, penetration: 60, defense: 60, radPct: 10 } },
    { id: 'ember', name: 'Sunforge Star', item: 'rxEmber', rar: 'UR', stats: { attack: 60, health: 600, penetration: 30, defense: 30, radPct: 10 } },
    { id: 'moonveil', name: 'Moonveil Rune', item: 'rxMoonveil', rar: 'UR', stats: { attack: 60, health: 600, penetration: 30, defense: 30, radPct: 10 } },
    // MR Dragon Fate Brilliance: ATK 48,000, HP 480,000, ARP / DEF 24,000, ATK% / HP Bonus +4.5% a star (its gear-set line not built)
    { id: 'seraph', name: 'Seraph Halo', item: 'rxSeraph', rar: 'MR', stats: { attack: 1200, health: 12000, penetration: 600, defense: 600, attackPercent: 4.5, healthPercent: 4.5 } }],
  starMax: 20, starStep: 1,
  stepBy: {},   // every star the whole activation again, like the photos (6-star Azure = 6 x, Sunring Bonus 30%)
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: Array(20).fill(1), UR: Array(20).fill(1), MR: Array(20).fill(1) },   // every star 1 copy (all photos: 0/1)
  from: { SSR: 'Radiant Spire and dungeon guardians', UR: 'Star Rites', MR: 'Star Rites' },
  fromOf(m) { return this.from[m.rar]; },
  // Radiant Spire pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { rxFallen: [3, 5, 7, 10], rxWaken: [3, 5, 7, 10], rxLotusSh: [[.4, .64, .96, 1.28]], rxAzureSh: [[.4, .64, .96, 1.28]] },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.radiance; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.radiance ??= {}; const v = s.radiance; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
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
  // Sunring Bonus %: Holy Star Inscriptions + every SSR star + Companion Privilege
  pct(s, lv = this.level(s)) {
    const h = this.souls.find(f => f.pct); let p = this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0);
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st && m.stats.radPct) p += m.stats.radPct * st; }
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
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) if (k !== 'radPct') out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.radiance) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Luminous Essence.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown inscription.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Sunring level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown radiance.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies.' : ' copy.'); return ''; },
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
if (typeof module !== 'undefined') module.exports = RadRoom;


// ---------------------------------------------------------------------------------------------------- RADIANCE_UI
// Screen `radRoom`: the Pawlight room's look (wg-* / sf-*), title "Lv.N <radiance>" / "N-star <radiance>", Hide, the hero standing
// on the radiance disc, Transform, Privilege; Upgrade (skills, inscriptions, stats ▲, Blessing bar, essence); Looks (SSR / UR / MR).
let rxTab = 'up', rxSel = '', rxFrom = 'home';
const RX_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', radPct: 'Sunring Bonus' };
function rxStat(k) { return RX_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function rxVal(k, n) { return k === 'radPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function radRoomOpen(tab, from) { if (tab) rxTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'radRoom') rxFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('radRoom'); }
function radBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet'].includes(rxFrom) ? rxFrom : 'home'); }
function rxArt(id) { return artPath('radiance-' + id); }
function rxSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('radiance-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function rxHeroSrc() { return typeof reinaWorldLookPath === 'function' ? reinaWorldLookPath() : artPath('reina-avatar'); }
// the shown radiance under the hero's feet on the home screen (nothing on a save that never opened the room, nothing when hidden)
function radianceHome() { const v = RadRoom.data(S); if (!S.radiance || v.hide) return ''; return `<img class="rx-home" src="${rxArt(RadRoom.look(S))}" alt="" aria-hidden="true">`; }
const rxO = () => grmOf({ id: 'radiance', title: 'Sunring', R: RadRoom, tab: rxTab, sel: rxSel, pick: id => { rxSel = id; }, show: 'showRadRoom', tv: 'rxTab', sv: 'rxSel', back: 'radBack()', f: { up: 'rxUpgrade', asc: 'rxAscend', wear: 'rxWear', card: 'rxSoul', feed: 'rxFeed', skill: 'rxSkill' }, art: rxArt, icon: rxSkillIcon, stat: rxStat, val: rxVal, dun: 'rad', mid: id => `<div class="grm-ring me"><img src="${rxArt(id)}" alt=""><img class="on" src="${rxHeroSrc()}" alt=""></div>`,
  hide: [RadRoom.data(S).hide, `rxHide(${!RadRoom.data(S).hide})`], get: m => m.rar === 'SSR' ? null : ['Star Rites', "go('rites')"], bar: skinBar('radiance') });
function showRadRoom() { RadRoom.state(S); grmShow(rxO()); }
function rxUpgrade() { grmUp(rxO()); }
function rxAscend(id) { grmAsc(rxO(), id); }
function rxWear(id) { grmWear(rxO(), id); }
function rxSoul(id) { grmCard(rxO(), id); }
function rxFeed(id, n) { grmFeed(rxO(), id, n); }
function rxSkill(i) { grmSkill(rxO(), i); }
function rxHide(on) { RadRoom.state(S).hide = !!on; save(); showRadRoom(); }   // on the home screen

'use strict';
// Hallowed Weapon room (2026-12-06, user photos of the reference's Holy Weapon page, no text: Lv.197 bow with ATK / ARP / Accuracy /
// Crit / RSL / Crit Rate, Holy Weapon Essence +10 Glow Points, Mithril / Holy Spirit / Phantom Crystal Emblems with usage
// limits 2 x level and level, five skills (the fourth "Reach Lv.291"), Looks SSR Exorcism / Miracle and UR Lava Crystal:
// ATK / ARP / Crit / DMG Bonus, every star the flat stats again and +20% (UR +15%) of the DMG Bonus). Built like the Starforge
// room (soulforge.js), own names, art and numbers (flat ~1/40; the reference's Crit / RSL ratings are our Crit Rate / Crit RES %).
// - Upgrade: ONE level 0-1000, Hallowed Essence +10 points. Emblems: Silverleaf (Crit), Moonveil (Crit RES), Seraph (both +
//   Hallowed Stats +0.2%). Skills at Lv. 10 / 50 / 150 / 290 / 500. Companion Privilege +7%.
// - Looks: SSR Verdant Absolution, Frostlily Grace (guardians, Hallowed Grove); UR Magmaspire, Voidchain, Cinderbark (Star
//   Rites band `relic`). Grovewarden Bow is the free basic look. Transform = the bow shown.
// Optional save `S.holyw {lv, pts, f{emblemId: used}, ms{lookId: stars}, look}` (`HolyRoom.valid`). UI below HOLYWEAPON_UI.
// All numbers are placeholders.
const HolyRoom = {
  maxLv: 1000, ess: 'hwEssence', essPts: 10,
  // need 19 + lv and ATK 32 / ARP 14 a level since 2026-12-13 (was 40 + 2 lv, 16 / 7): it gave ~1/7 of Sunring's power per day of farming
  need(lv) { return 19 + lv + Math.floor(lv / 45); },
  perLv: { attack: 32, penetration: 14, accuracy: .01, crit: .01, critResistance: 0 },
  souls: [
    { id: 'hwSilver', name: 'Silverleaf Emblem', give: { crit: .02 }, cap: lv => 2 * lv },
    { id: 'hwSeraph', name: 'Seraph Emblem', give: { crit: .04, critResistance: .04 }, pct: .2, cap: lv => lv },
    { id: 'hwMoon', name: 'Moonveil Emblem', give: { critResistance: .02 }, cap: lv => 2 * lv }],
  skills: [
    { id: 'volley', name: 'Hunter\'s Volley', at: 8, fx: { attackPercent: .5 }, text: 'A fan of golden arrows leaves the bow at once.' },
    { id: 'thorn', name: 'Thornbind', at: 45, fx: { crit: .3 }, text: 'Thorny vines hold the foe still for a sure hit.' },
    { id: 'frost', name: 'Moonfrost Arrow', at: 135, fx: { accuracy: .4 }, text: 'A frost-trailed arrow that never strays.' },
    { id: 'rain', name: 'Seraph\'s Rain', at: 265, fx: { damageBonus: .5 }, text: 'Wings of light rain radiant arrows on the field.' },
    { id: 'star', name: 'Judgement Star', at: 460, fx: { critDamage: 3 }, text: 'A blazing star bursts where the arrow strikes.' }],
  skillStep: 45, skillMax: 10, privPct: 7,
  basic: { id: 'grove', name: 'Grovewarden Bow', base: 'Grovewarden' },
  // The weapon takes the hero's class form (2026-12-16): `base` + the class's word; art holyweapon-<look>[-<class art>].
  kinds: { archer: 'Bow', saber: 'Greatsword', caster: 'Staff', assassin: 'Daggers', paladin: 'Warhammer', summoner: 'Grimoire' },
  kindOf(s) { return this.kinds[s?.hero?.cls] || 'Bow'; },
  looks: [
    // reference SSR Exorcism ATK / ARP 800, Crit 2,400, DMG 3.38%; Miracle 600 / 600 / 1,800 / 2.63%; UR Lava Crystal 800 / 800 / 800 / 2%
    { id: 'verdant', name: 'Verdant Absolution', item: 'hwVerdant', rar: 'SSR', stats: { attack: 20, penetration: 20, crit: .6, damageBonus: 1.13 } },
    { id: 'lily', name: 'Frostlily Grace', item: 'hwLily', rar: 'SSR', stats: { attack: 15, penetration: 15, crit: .45, damageBonus: .88 } },
    // 2026-12-16 (user, photos of the reference's Holy Weapon Looks: "they are skins, we can add different ones too"): two more SSR
    // (guardians, Hallowed Grove) and a second UR in every rite
    { id: 'tide', name: 'Tidecall Bow', base: 'Tidecall', item: 'hwTide', rar: 'SSR', stats: { attack: 18, penetration: 18, crit: .54, damageBonus: 1 } },
    { id: 'sunpetal', name: 'Sunpetal Bow', base: 'Sunpetal', item: 'hwSunpetal', rar: 'SSR', stats: { attack: 16, penetration: 16, crit: .48, damageBonus: .9 } },
    // UR in the reference's lines (Lava Crystal 800 / 800 / 800 / DMG 2%; Eternal 1,000 / 1,000 / 3,000 / ATK% 10; Destruction
    // 400 / 400 / 1,200 / ATK% 4): flat / 40, Crit rating 2,400 = .6%, percent / 3
    { id: 'magma', name: 'Magmaspire Bow', base: 'Magmaspire', item: 'hwMagma', rar: 'UR', stats: { attack: 20, penetration: 20, crit: .2, damageBonus: .67 } },
    { id: 'void', name: 'Voidchain Bow', base: 'Voidchain', item: 'hwVoid', rar: 'UR', stats: { attack: 25, penetration: 25, crit: .75, attackPercent: 3.33 } },
    { id: 'cinder', name: 'Cinderbark Bow', base: 'Cinderbark', item: 'hwCinder', rar: 'UR', stats: { attack: 10, penetration: 10, crit: .3, attackPercent: 1.33 } },
    // 2026-12-16 (weapons in the gacha): Celestial Bloom's own UR and the MR Aurelian Dawn (any rite, rarer; a big jump: All Stats Bonus)
    { id: 'starlace', name: 'Starlace Bow', base: 'Starlace', item: 'hwStarlace', rar: 'UR', stats: { attack: 15, penetration: 15, crit: .45, attackPercent: 1.67 } },
    { id: 'comet', name: 'Cometshard Bow', base: 'Cometshard', item: 'hwComet', rar: 'UR', stats: { attack: 22, penetration: 22, crit: .6, damageBonus: .8 } },
    { id: 'wyrm', name: 'Wyrmfang Bow', base: 'Wyrmfang', item: 'hwWyrm', rar: 'UR', stats: { attack: 18, penetration: 18, crit: .5, attackPercent: 2 } },
    { id: 'prism', name: 'Prismheart Bow', base: 'Prismheart', item: 'hwPrism', rar: 'UR', stats: { attack: 20, penetration: 20, crit: .55, damageBonus: .9 } },
    { id: 'bloom', name: 'Petalstorm Bow', base: 'Petalstorm', item: 'hwBloom', rar: 'UR', stats: { attack: 22, penetration: 22, crit: .5, damageBonus: 1 } },
    { id: 'dawn', name: 'Aurelian Dawn Bow', base: 'Aurelian Dawn', item: 'hwDawn', rar: 'MR', stats: { attack: 40, penetration: 40, crit: 1, attackPercent: 4, finalPercent: 3 } }],
  starMax: 20, starStep: 1,   // 11-20 drawn as little wings (user 2026-12-16; were moons) (reference: 11-star Miracle)
  // every star the flat stats once more; percent lines +20% (SSR) / +15% (UR) of the first star, like the reference
  stepBy: { SSR: { damageBonus: .2, attackPercent: .2 }, UR: { damageBonus: .15, attackPercent: .15 }, MR: { attackPercent: .133, finalPercent: .2 } },
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: [1, 1, 2, 2, 3, 4, 6, 8, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], UR: [1, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9], MR: [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8] },
  from: { SSR: 'dungeon guardians and Hallowed Grove', UR: 'Star Rites (each rite its own weapon)', MR: 'Star Rites (any rite, rare)' },
  // Hallowed Grove pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { hwSilver: [2, 3, 4, 6], hwMoon: [2, 3, 4, 6], hwVerdantSh: [[.48, .72, 1.04, 1.44]], hwLilySh: [[.24, .4, .64, .96]], hwTideSh: [[.32, .48, .72, 1.04]], hwSunpetalSh: [[.32, .48, .72, 1.04]] },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.holyw; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.holyw ??= {}; const v = s.holyw; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  look(s) { const l = this.data(s).look; return l && this.stars(s, l) ? l : this.basic.id; },
  lookName(id, s = typeof S !== 'undefined' ? S : null) { const m = id === this.basic.id ? this.basic : this.getLook(id) || this.basic; return m.base ? m.base + ' ' + this.kindOf(s) : m.name; },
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
    if (!s?.holyw) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Hallowed Essence.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown emblem.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Hallowed Weapon level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown weapon.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies.' : ' copy.'); return ''; },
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
if (typeof module !== 'undefined') module.exports = HolyRoom;

// ---------------------------------------------------------------------------------------------------- HOLYWEAPON_UI
// Screen `holyRoom`: the Starforge room's look (wg-* / sf-*), title "Lv.N <bow>" / "N-star <bow>", the bow big, Transform, Privilege
// Bonus; Upgrade (skills, emblems, stats ▲, Blessing bar, essence); Looks (SSR / UR). The Wings | Starforge | Hallowed Weapon switch
// (`sfSwitch`) joins the three rooms; `roomFromOf` keeps where the first one was opened from.
let hwTab = 'up', hwSel = '', hwFrom = 'home';
function holyRoomOpen(tab, from) { if (tab) hwTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'holyRoom') hwFrom = roomFromOf(here) || from || here || 'home'; go('holyRoom'); }
function holyBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'rites'].includes(hwFrom) ? hwFrom : 'home'); }
function hwArt(id) { const p = typeof heroPainted === 'function' && heroPainted(); return artPath('holyweapon-' + id + (p ? '-' + p.art : '')); }
function hwKind() { return HolyRoom.kindOf(S); }
function hwSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('holyweapon-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
const hwO = () => grmOf({ id: 'holy', title: hwKind(), R: HolyRoom, tab: hwTab, sel: hwSel, pick: id => { hwSel = id; }, show: 'showHolyRoom', tv: 'hwTab', sv: 'hwSel', back: 'holyBack()', f: { up: 'hwUpgrade', asc: 'hwAscend', wear: 'hwWear', card: 'hwSoul', feed: 'hwFeed', skill: 'hwSkill' }, art: hwArt, icon: hwSkillIcon, dun: 'holy', cup: 'bow', get: m => m.rar === 'SSR' ? null : ['Star Rites', "go('rites')"], bar: skinBar('holy') });
function showHolyRoom() { grmShow(hwO()); }
function hwUpgrade() { grmUp(hwO()); }
function hwAscend(id) { grmAsc(hwO(), id); }
function hwWear(id) { grmWear(hwO(), id); }
function hwSoul(id) { grmCard(hwO(), id); }
function hwFeed(id, n) { grmFeed(hwO(), id, n); }
function hwSkill(i) { grmSkill(hwO(), i); }
function roomFromOf(here) { return here === 'wingRoom' ? wingFrom : here === 'soulRoom' ? sfFrom : here === 'holyRoom' ? hwFrom : here === 'aegisRoom' && typeof agFrom !== 'undefined' ? agFrom : here === 'dragonRoom' && typeof sdFrom !== 'undefined' ? sdFrom : here === 'auraRoom' && typeof paFrom !== 'undefined' ? paFrom : here === 'radRoom' && typeof rxFrom !== 'undefined' ? rxFrom : ''; }

'use strict';
// Wings room (2026-12-06, user photos of the reference's Wings page: Upgrade with Wings Essence, three feathers and five
// skills, Looks UR / MR; "these wings are given in dungeons"). Own names, art and numbers (about 1/40 of the reference,
// like the companions). Two halves:
// - Upgrade: ONE wings level 0-1000 for all wings. Wing Plumes are the essence (+10 Glow Points each; a level needs
//   `need(lv)`). Each level adds HP / DEF / Dodge / Crit RES. Three feathers (bag items) add lasting stats up to a limit
//   that grows with the level; the Sunphoenix Feather also adds +0.2% Wings Stats each. Five skills open at Lv. 10 / 50 /
//   150 / 300 / 600 and rise every 50 levels. The Companion Privilege adds its 7% here too.
// - Looks: dungeon wings (UR): Duskmoth and Polar Plume. Their copies (bag items wsDuskmoth / wsPolar) drop from
//   dungeon guardians and Skyplume Spire. The first copy activates them (Fashion wings too), Ascend spends copies for the
//   next star (up to 10); every star adds their stats again. MR tab = the Star Rites wings (shown, won in the rites).
// Optional save `S.wingroom {lv, pts, f{featherId: used}, ms{wingId: stars}}` (`WingRoom.valid`). Rules first (pure),
// UI below WINGROOM_UI. All numbers are placeholders.
const WingRoom = {
  maxLv: 1000, ess: 'wingPlume', essPts: 10,
  need(lv) { return 40 + 2 * lv; },
  perLv: { health: 75, defense: 2, dodge: .01, critResistance: .01 },
  feathers: [
    { id: 'featherHawk', name: 'Skyhawk Feather', give: { health: 60 }, cap: lv => 12 * lv },
    { id: 'featherFinch', name: 'Lilac Finch Feather', give: { dodge: .03 }, cap: lv => 4 * lv },
    { id: 'featherSun', name: 'Sunphoenix Feather', give: { health: 120, dodge: .06 }, pct: .2, cap: lv => lv }],
  skills: [
    { id: 'gale', name: 'Gale Ward', at: 8, fx: { dodge: .4 }, text: 'A ring of wind turns blows aside.' },
    { id: 'blade', name: 'Featherblade', at: 45, fx: { attackPercent: .8 }, text: 'Feathers sharpen every arrow and blade.' },
    { id: 'phoenix', name: 'Phoenix Rise', at: 135, fx: { healthPercent: 1 }, text: 'A phoenix spirit warms the heart.' },
    { id: 'guard', name: 'Sky Guardian', at: 275, fx: { defensePercent: 1.2 }, text: 'A guardian spirit stands behind the wings.' },
    { id: 'vortex', name: 'Astral Vortex', at: 560, fx: { damageReduction: .5 }, text: 'A small storm of stars swallows the worst hits.' }],
  skillStep: 45, skillMax: 10,
  privPct: 7,
  morph: [
    { id: 'fashion-wing-37', name: 'Duskmoth', item: 'wsDuskmoth', rar: 'UR', stats: { attack: 300, penetration: 100, defense: 100, healthPercent: 1.2 } },
    { id: 'fashion-wing-38', name: 'Polar Plume', item: 'wsPolar', rar: 'UR', stats: { attack: 450, penetration: 150, defense: 150, healthPercent: 1.5 } }],
  starMax: 10,
  ascNeed: [1, 1, 2, 2, 3, 4, 6, 8, 12, 18],   // copies for star n -> n+1 (the first one activates)
  // drops: guardian dungeons (gear-data bossRare) and Skyplume Spire (`dungeonPay`, per run and difficulty 0-3)
  spire: { featherHawk: [2, 3, 4, 6], featherFinch: [2, 3, 4, 6], featherSun: [[.2, .3, .45, .6]], wsDuskmothSh: [[.72, 1.08, 1.56, 2.16]], wsPolarSh: [[.36, .6, .96, 1.44]] },

  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.wingroom; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.wingroom ??= {}; const v = s.wingroom; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  skillLv(lv, k) { return lv < k.at ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - k.at) / this.skillStep)); },
  feather(id) { return this.feathers.find(f => f.id === id); },
  getMorph(id) { return this.morph.find(m => m.id === id || m.item === id); },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  // Wings Stats %: Sunphoenix Feathers + the Companion Privilege
  pct(s) { const sun = this.feathers.find(f => f.pct); return this.used(s, sun.id) * sun.pct + (this.privOn(s) ? this.privPct : 0); },
  // stats of the level + feathers (x Wings Stats %), at level lv (default: the save's)
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    WonderScale.lvAdd(out, this.perLv, lv); for (const f of this.feathers) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); for (const [key, x] of Object.entries(k.fx)) if (n) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  morphStats(id, st) { const m = this.getMorph(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = Math.round(n * st * 100) / 100; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.wingroom) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.morph) { const st = this.stars(s, m.id); if (st) add(this.morphStats(m.id, st)); }
    return out;
  },
  // Upgrade: spends Wing Plumes until the next level (or as many as there are). Returns plumes spent.
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Wing Plumes.'; return ''; },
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
  featherLeft(s, id) { const f = this.feather(id); return f ? Math.max(0, f.cap(this.level(s)) - this.used(s, id)) : 0; },
  featherWhy(s, id) { const f = this.feather(id); if (!f) return 'Unknown feather.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.featherLeft(s, id) < 1) return 'Limit reached: raise the wings level for more.'; return ''; },
  useFeather(s, id, n = 1) {
    if (this.featherWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.featherLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  // Looks: activate / ascend with copies
  ascWhy(s, id) { const m = this.getMorph(id); if (!m) return 'Unknown wings.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; if (this.have(s, m.item) < this.ascNeed[st]) return 'Need ' + this.ascNeed[st] + ' copies.'; return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getMorph(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.ascNeed[st]); v.ms[m.id] = st + 1;
    if (!st) { s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), m.id])]; }
    return true;
  },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && rushHave(s, this.ess) > 0) return true;
    if (this.feathers.some(f => !this.featherWhy(s, f.id))) return true;
    return this.morph.some(m => globalThis.WonderGear.lookCan(this, s, m));
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.spire)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) n += globalThis.WonderGear.dropRoll(x[0][diff], rng); } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v, s) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= this.need(v.lv) : v.pts !== 0)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.feather(k) && int(n) && n <= this.feather(k).cap(v.lv))) return false;
    const own = s?.reinaFashion?.wingSkins || [];
    if (!v.ms || typeof v.ms !== 'object' || !Object.entries(v.ms).every(([k, n]) => this.morph.some(m => m.id === k) && int(n) && n >= 1 && n <= this.starMax && own.includes(k))) return false;
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = WingRoom;

// ---------------------------------------------------------------------------------------------------- WINGROOM_UI
// Screen `wingRoom`: one page with the other spirit rooms (`grmShow`, kit.js); opened from the home Skin button, the Upgrade Hall, Fashion and the item cards.
let wingTab = 'up', wingSel = '', wingFrom = 'home';
function wingRoomOpen(tab, from) { if (tab) wingTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'wingRoom') wingFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('wingRoom'); }
function wingBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay'].includes(wingFrom) ? wingFrom : 'home'); }
const WG_STAT = { shieldHealth: 'Shield HP', crit: 'Crit Rate', health: 'HP', defense: 'DEF', dodge: 'Dodge', critResistance: 'Crit RES', attack: 'ATK', penetration: 'ARP', healthPercent: 'HP Bonus', attackPercent: 'ATK Bonus', defensePercent: 'DEF Bonus', finalPercent: 'All Stats Bonus', damageReduction: 'DMG Reduction', accuracy: 'Accuracy', penetrationPercent: 'ARP Bonus', critDamage: 'Crit DMG', damageBonus: 'DMG Bonus', elementalAttackPercent: 'Element ATK Bonus', elementalDefensePercent: 'Element DEF Bonus', shieldConv: 'HP Conversion', shieldHealthPercent: 'Shield HP Bonus' };
const wgPct = k => /Percent|shieldConv|^crit$|dodge|critResistance|damageReduction|accuracy|critDamage|damageBonus/.test(k);
const wgVal = (k, n) => wgPct(k) ? (+n.toFixed(2)) + '%' : fmt(Math.round(n));
// Room power (2026-12-20, CP audit point 1): the same combat-formula power as the hero's plate: her power minus her power without these
// stats (stats() with them subtracted), so "+N" in a room is what the plate really shows. Old additive weights only outside the game.
function wgCPFixed(o) { return Math.round(((o.attack || 0) * 5 + (o.defense || 0) * 4 + ((o.health || 0) + (o.shieldHealth || 0)) / 3 + (o.penetration || 0) * 3 + ((o.attackPercent || 0) + (o.healthPercent || 0) + (o.defensePercent || 0) + (o.damageReduction || 0)) * 400 + ((o.dodge || 0) + (o.critResistance || 0) + (o.accuracy || 0) + (o.crit || 0)) * 300 + ((o.damageBonus || 0) + (o.penetrationPercent || 0)) * 400 + ((o.elementalAttackPercent || 0) + (o.elementalDefensePercent || 0)) * 150 + (o.critDamage || 0) * 100 + (o.shieldConv || 0) * 300 + (o.shieldHealthPercent || 0) * 60 + ((o.elementalAttack || 0) + (o.elementalDefense || 0)) * 3)*(globalThis.WonderScale?.mul||1)); }
function wgCP(o) {
  try {
    if (o && typeof S !== 'undefined' && S && typeof WonderGear !== 'undefined') {
      const base = WonderGear.stats(S).power; if (!wgCP.c || wgCP.c.b !== base) wgCP.c = { b: base };
      const k = JSON.stringify(o), m = wgCP.c;
      if (m[k] == null) { const neg = {}; for (const [key, n] of Object.entries(o)) if (typeof n === 'number' && n) neg[key] = -n; m[k] = Math.max(0, base - WonderGear.stats(S, neg).power); }
      return m[k];
    }
  } catch (e) {}
  return wgCPFixed(o || {});
}
function wgSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('wingroom-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function wgWorn() { const w = S.reinaFashion?.wingSkin; return w && /^fashion-wing-/.test(w) ? w : (WingRoom.morph.find(m => WingRoom.stars(S, m.id))?.id || (/^w\d$/.test(S.wings || '') ? S.wings : 'w0')); }   // what she really wears, a new hero her first wings
function wgName(id) { return (WingRoom.getMorph(id)?.name || (typeof fashionWings !== 'undefined' && fashionWings.find(w => w.id === id)?.name) || 'Wings').replace(/ Wings$/, '') + ' Wings'; }
// MR = the Star Rites wings (rite grand wings, Moonwell's set, old Dragon Hoard wings, golden ultra): stars = copies won.
function wgMRList() {
  if (typeof Rites === 'undefined') return [];
  const out = [...Rites.list.filter(r => r.wings).map(r => wgMR(r.wings)), ...Rites.wingSet().map(w => wgMR(w.id)), ...Object.keys(Rites.legacyWings).filter(id => Rites.wingTier(S, id)).map(wgMR), ...Rites.ultras().map(u => wgMR(u.id))];
  return out.filter(Boolean);
}
function wgMR(id) {
  if (typeof Rites === 'undefined' || !id) return null;
  if (Rites.isUltra(id)) { const u = Rites.ultraById(id); return { id, name: u.name, title: u.name, rar: 'SP', stats: u.stats, max: Rites.ultraTiers, tier: Rites.wingTier(S, id), from: u.fire ? 'Celestial Bloom' : 'Moonwell Rite or Starfall Vault' }; }
  if (!Rites.riteWingIds().includes(id)) return null;
  const r = Rites.wingRite(id);
  return { id, name: Rites.wingNameOf(id), title: Rites.wingNameOf(id) + ' Wings', rar: Rites.wingRite(id)?.sp ? 'SP' : 'MR', stats: Rites.wingStatsOf(id), max: Rites.wingTiers, tier: Rites.wingTier(S, id), from: r ? r.name : 'Star Rites' };
}
function wgMul(o, n) { const x = {}; for (const k in o) x[k] = o[k] * n; return x; }
// the Star Rites wings as ready made rows of the Looks page (their stars are copies won there)
function wgRiteLooks() {
  return wgMRList().map(w => { const t = w.tier, mul = n => wgMul(w.stats, Math.max(1, Rites.starMul(n))); return { id: w.id, rar: w.rar, name: w.title, st: t, max: w.max, own: t > 0, now: mul(t), next: t < w.max ? t ? wgMul(w.stats, Rites.starMul(t) + Rites.dupStep) : mul(1) : null, rite: `riteLook('wing','${w.id}')` }; });
}
const wingO = () => grmOf({ id: 'wings', solid: true, title: 'Wings', R: WingRoom, tab: wingTab, sel: wingSel, pick: id => { wingSel = id; }, show: 'showWingRoom', tv: 'wingTab', sv: 'wingSel', back: 'wingBack()', f: { up: 'wingUpgrade', asc: 'wingAscend', wear: 'wingWear', card: 'wingFeather', feed: 'wingFeed', skill: 'wingSkill' }, art: id => artPath(id), icon: wgSkillIcon, name: wgName,
  dun: 'wing', cup: 'wings', worn: S.reinaFashion?.wingSkin || '', on: wgWorn(), owns: id => (S.reinaFashion?.wingSkins || []).includes(id), looks: wgRiteLooks(), bar: skinBar('wings') });
function showWingRoom() { grmShow(wingO()); }
function wingUpgrade() { grmUp(wingO()); }
function wingAscend(id) { grmAsc(wingO(), id); }
function wingWear(id) { S.reinaFashion ??= { owned: 0, equipped: 0 }; if (!(S.reinaFashion.wingSkins || []).includes(id)) return toast('Not yours yet'); S.reinaFashion.wingSkin = id; save(); showWingRoom(); }
function wingFeather(id) { grmCard(wingO(), id); }
function wingFeed(id, n) { grmFeed(wingO(), id, n); }
function wingSkill(i) { grmSkill(wingO(), i); }

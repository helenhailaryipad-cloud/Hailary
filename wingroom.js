'use strict';
// Wings room (2026-12-06, user photos of the reference's Wings page: Upgrade with Wings Essence, three feathers and five
// skills, Morphing UR / MR; "these wings are given in dungeons"). Own names, art and numbers (about 1/40 of the reference,
// like the companions). Two halves:
// - Upgrade: ONE wings level 0-1000 for all wings. Wing Plumes are the essence (+10 Blessing Points each; a level needs
//   `need(lv)`). Each level adds HP / DEF / Dodge / Crit RES. Three feathers (bag items) add lasting stats up to a limit
//   that grows with the level; the Sunphoenix Feather also adds +0.2% Wings Stats each. Five skills open at Lv. 10 / 50 /
//   150 / 300 / 600 and rise every 50 levels. The Companion Privilege adds its 7% here too.
// - Morphing: dungeon wings (UR): Duskmoth and Polar Plume. Their copies (bag items wsDuskmoth / wsPolar) drop from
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
    { id: 'gale', name: 'Gale Ward', at: 10, fx: { dodge: .4 }, text: 'A ring of wind turns blows aside.' },
    { id: 'blade', name: 'Featherblade', at: 50, fx: { attackPercent: .8 }, text: 'Feathers sharpen every arrow and blade.' },
    { id: 'phoenix', name: 'Phoenix Rise', at: 150, fx: { healthPercent: 1 }, text: 'A phoenix spirit warms the heart.' },
    { id: 'guard', name: 'Sky Guardian', at: 300, fx: { defensePercent: 1.2 }, text: 'A guardian spirit stands behind the wings.' },
    { id: 'vortex', name: 'Astral Vortex', at: 600, fx: { damageReduction: .5 }, text: 'A small storm of stars swallows the worst hits.' }],
  skillStep: 50, skillMax: 10,
  privPct: 7,
  morph: [
    { id: 'fashion-wing-37', name: 'Duskmoth', item: 'wsDuskmoth', rar: 'UR', stats: { attack: 300, penetration: 100, defense: 100, healthPercent: 1.2 } },
    { id: 'fashion-wing-38', name: 'Polar Plume', item: 'wsPolar', rar: 'UR', stats: { attack: 450, penetration: 150, defense: 150, healthPercent: 1.5 } }],
  starMax: 10,
  ascNeed: [1, 1, 2, 2, 3, 4, 6, 8, 12, 18],   // copies for star n -> n+1 (the first one activates)
  // drops: guardian dungeons (gear-data bossRare) and Skyplume Spire (`dungeonPay`, per run and difficulty 0-3)
  spire: { featherHawk: [2, 3, 4, 6], featherFinch: [2, 3, 4, 6], featherSun: [[.2, .3, .45, .6]], wsDuskmoth: [[.06, .09, .13, .18]], wsPolar: [[.03, .05, .08, .12]] },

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
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Wing Plumes. Skyplume Spire (Gameplay, Material) gives them.'; return ''; },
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
  // Morphing: activate / ascend with copies
  ascWhy(s, id) { const m = this.getMorph(id); if (!m) return 'Unknown wings.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; if (this.have(s, m.item) < this.ascNeed[st]) return 'Need ' + this.ascNeed[st] + ' copies: they drop from dungeon guardians and Skyplume Spire.'; return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getMorph(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, this.ascNeed[st]); v.ms[m.id] = st + 1;
    if (!st) { s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), m.id])]; }
    return true;
  },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && this.have(s, this.ess) > 0) return true;
    if (this.feathers.some(f => !this.featherWhy(s, f.id))) return true;
    return this.morph.some(m => !this.ascWhy(s, m.id));
  },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.spire)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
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
// Screen `wingRoom` (light, full screen): top bar (Back, "Wings" ribbon, gold, prisms), the title "Lv.N <wings>" with the
// CP of the room, the worn wings big, Transform / Privilege Bonus on the right; Upgrade: five skill discs + three feather
// tiles, stats with ▲ next level, the Blessing bar, the plume tile and Upgrade; Morphing: UR / MR tabs, wing cards, stats
// now ▲ next star, copies have/need, Ascend, Transform. Opened from the home Power Up menu, the Skin room, Fashion (Wings)
// and the item cards of plumes, feathers and wing copies.
let wingTab = 'up', wingRar = 'UR', wingSel = '', wingFrom = 'home';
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
function wgWorn() { const w = S.reinaFashion?.wingSkin; return w && /^fashion-wing-/.test(w) ? w : (WingRoom.morph.find(m => WingRoom.stars(S, m.id))?.id || WingRoom.morph[1].id); }
function wgName(id) { return (WingRoom.getMorph(id)?.name || (typeof fashionWings !== 'undefined' && fashionWings.find(w => w.id === id)?.name) || 'Wings').replace(/ Wings$/, '') + ' Wings'; }
function showWingRoom() {
  const lv = WingRoom.level(S), v = WingRoom.data(S), all = wgCP(WingRoom.bonus(S));
  if (wingTab === 'morph' && !WingRoom.getMorph(wingSel) && wingRar === 'UR') wingSel = WingRoom.morph.find(m => WingRoom.stars(S, m.id))?.id || WingRoom.morph[0].id;
  if (wingTab === 'morph' && wingRar === 'MR' && !wgMR(wingSel)) { const l = wgMRList(); wingSel = (l.find(x => x.tier) || l[0] || {}).id || ''; }
  const mr = wingTab === 'morph' && wingRar === 'MR' ? wgMR(wingSel) : null;
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="wingBack()" aria-label="Back">‹</button><b class="wg-ribbon">Wings</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const shown = wingTab === 'morph' && wingSel ? wingSel : wgWorn(), m = WingRoom.getMorph(shown), st = m ? WingRoom.stars(S, m.id) : 0;
  const title = mr ? `${mr.tier ? mr.tier + '-star ' : ''}${mr.title}` : wingTab === 'morph' && m ? `${st ? st + '-star ' : ''}${m.name} Wings` : `Lv.${lv} ${wgName(shown)}`;
  const starRow = mr ? pipRow(mr.tier, Math.min(10, mr.max)) : wingTab === 'morph' && m ? pipRow(st, Math.min(10, WingRoom.starMax)) : '';
  const worn = S.reinaFashion?.wingSkin === shown, owns = (S.reinaFashion?.wingSkins || []).includes(shown);
  const stage = `<div class="wg-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(mr ? wgCP(wgMul(mr.stats, Math.max(1, mr.tier))) : wingTab === 'morph' && m ? wgCP(WingRoom.morphStats(m.id, Math.max(1, st))) : all)}</b><img class="wg-art" src="${artPath(shown)}" alt="">${typeof rrHint === 'function' ? rrHint('wings', 'wingRoom') : ''}
    <div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="wingWear('${shown}')">${denPlain}<span>${worn ? 'Worn' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${WingRoom.privOn(S) ? 'on' : ''}" onclick="${WingRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${WingRoom.privPct}%</b><em>${WingRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = wingTab === 'morph' ? wgMorphPanel() : wgUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${wingTab === 'up' ? 'on' : ''}" onclick="wingTab='up';showWingRoom()">${denPlain}Upgrade${WingRoom.level(S) < WingRoom.maxLv && WingRoom.have(S, WingRoom.ess) || WingRoom.feathers.some(f => !WingRoom.featherWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${wingTab === 'morph' ? 'on' : ''}" onclick="wingTab='morph';showWingRoom()">${denPlain}Morphing${WingRoom.morph.some(x => !WingRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${typeof sfSwitch === 'function' ? sfSwitch('wings') : ''}</section>`;
}
function wgUpPanel(lv, v) {
  const now = WingRoom.growth(S, lv), next = lv < WingRoom.maxLv ? WingRoom.growth(S, lv + 1) : null, need = WingRoom.need(lv), pts = v.pts || 0;
  const skills = WingRoom.skills.map((k, i) => { const n = WingRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="wingSkill(${i})" aria-label="${k.name}">${denPlain}${wgSkillIcon(i)}${n ? `<small>Lv.${n}</small>` : `<small>Lv.${k.at}</small>`}</button>`; }).join('');
  const feathers = WingRoom.feathers.map(f => { const due = !WingRoom.featherWhy(S, f.id); return `<button class="wg-fe" onclick="wingFeather('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv:${fmt(WingRoom.used(S, f.id))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(WingRoom.perLv).map(k => `<li><span>${WG_STAT[k]}</span><b>${wgVal(k, now[k] || 0)}</b>${next ? `<em>▲ ${wgVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const why = WingRoom.upgradeWhy(S), ess = WingRoom.have(S, WingRoom.ess);
  return `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${feathers}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}${WingRoom.pct(S) ? `<li class="wg-pc"><span>Wings Stats</span><b>+${+WingRoom.pct(S).toFixed(1)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= WingRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= WingRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${WingRoom.ess}')">${denPlain}${bagIcon(WingRoom.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="wingUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each Wing Plume: +${WingRoom.essPts} Blessing Points</p>`}</div></div></div>`;
}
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
function wgMorphPanel() {
  const tabs = `<div class="wg-rar">${['UR', 'MR'].map(r => `<button class="${wingRar === r ? 'on' : ''}" onclick="wingRar='${r}';wingSel='';showWingRoom()">${denPlain}${r}</button>`).join('')}</div>`;
  if (wingRar === 'MR') {
    const list = wgMRList(); if (!list.length) return `<div class="wg-panel">${tabs}</div>`;
    const w = wgMR(wingSel) || list[0], t = w.tier, up = t && t < w.max, now = wgMul(w.stats, Math.max(1, Rites.starMul(t)));
    const cards = list.map(x => `<button class="wg-card r-mr ${x.id === w.id ? 'sel' : ''} ${x.tier ? '' : 'locked'}" onclick="wingSel='${x.id}';showWingRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${S.reinaFashion?.wingSkin === x.id ? '<i class="wg-used">used</i>' : ''}<img src="${artPath(x.id)}" alt=""><b>${x.name}</b><small>${x.tier ? pipBadge(x.tier) : 'Star Rites'}</small></button>`).join('');
    const rows = Object.keys(w.stats).map(k => `<li><span>${WG_STAT[k] || k}</span><b>${t ? wgVal(k, now[k]) : '+' + wgVal(k, now[k])}</b>${up ? `<em>▲ ${wgVal(k, w.stats[k] * Rites.dupStep)}</em>` : ''}</li>`).join('');
    return `<div class="wg-panel">${tabs}<div class="wg-cards">${cards}</div>
     <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
      <div class="wg-lv"><p><b>${t ? t + ' / ' + w.max + ' ' + pipImg(pipKind(t)) : 'Not activated'}</b></p>
       <div class="wg-up"><button class="wg-gold" onclick="go('rites')">${denPlain}Star Rites</button></div>
       <p class="wg-why ok">${t ? (up ? 'A star needs more copies from ' + w.from + ' and adds 20% of the first copy' : 'Highest star') : 'Win it in ' + w.from + ': the first copy activates it for good'}</p></div></div></div>`;
  }
  const m = WingRoom.getMorph(wingSel), st = WingRoom.stars(S, m.id), have = WingRoom.have(S, m.item), need = st < WingRoom.starMax ? WingRoom.ascNeed[st] : 0;
  const now = WingRoom.morphStats(m.id, Math.max(1, st)), up = st && st < WingRoom.starMax;
  const cards = WingRoom.morph.map(x => { const s2 = WingRoom.stars(S, x.id); return `<button class="wg-card r-ur ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="wingSel='${x.id}';showWingRoom()">${denPlain}<i class="wg-rr">UR</i>${S.reinaFashion?.wingSkin === x.id ? '<i class="wg-used">used</i>' : ''}<img src="${artPath(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? pipBadge(s2) : 'Dungeon drop'}</small>${!WingRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.entries(m.stats).map(([k]) => `<li><span>${WG_STAT[k]}</span><b>${st ? wgVal(k, now[k]) : '+' + wgVal(k, now[k])}</b>${up ? `<em>▲ ${wgVal(k, m.stats[k])}</em>` : ''}</li>`).join('');
  const why = WingRoom.ascWhy(S, m.id);
  return `<div class="wg-panel">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + WingRoom.starMax + ' ' + pipImg(pipKind(st)) : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="wingAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     <p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Next star adds the full stats again' : 'Activates the wings for good (Fashion too)')}</p></div></div></div>`;
}
function wingUpgrade() { const lv0 = WingRoom.level(S), n = WingRoom.upgrade(S); if (!n) return toast(WingRoom.upgradeWhy(S) || 'Nothing to do'); save(); showWingRoom(); toast(WingRoom.level(S) > lv0 ? 'Wings Lv.' + WingRoom.level(S) + '!' : '+' + n * WingRoom.essPts + ' Blessing Points'); }
function wingAscend(id) {
  const st0 = WingRoom.stars(S, id); if (!WingRoom.ascend(S, id)) return toast(WingRoom.ascWhy(S, id));
  save(); showWingRoom(); const m = WingRoom.getMorph(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Wings Activated!', kicker: m.name + ' Wings', stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${artPath(id)}" alt=""><p>${st0 + 1} / ${WingRoom.starMax} ${pipImg(pipKind(st0 + 1))} · ⚔ ${fmt(wgCP(WingRoom.morphStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function wingWear(id) { S.reinaFashion ??= { owned: 0, equipped: 0 }; if (!(S.reinaFashion.wingSkins || []).includes(id)) return toast('Not owned yet'); S.reinaFashion.wingSkin = id; save(); showWingRoom(); toast(wgName(id) + ' worn'); }
function wingFeather(id) {
  const f = WingRoom.feather(id), it = WonderGear.bagItemById[id], have = WingRoom.have(S, id), left = WingRoom.featherLeft(S, id), why = WingRoom.featherWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${WG_STAT[k]} +${wgVal(k, n)}`).join(', ') + (f.pct ? `, Wings Stats +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(WingRoom.used(S, id))}/${fmt(f.cap(WingRoom.level(S)))}</small></div></div>
   <p>Each one, for good: <b>${gv}</b>. The higher the wings level, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Skyplume Spire (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="wingFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="wingFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function wingFeed(id, n) { const k = WingRoom.useFeather(S, id, n); if (!k) return toast(WingRoom.featherWhy(S, id)); save(); $('#modal').close(); showWingRoom(); toast('Used ' + k + ' × ' + WingRoom.feather(id).name); }
function wingSkill(i) {
  const k = WingRoom.skills[i], lv = WingRoom.level(S), n = WingRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${WG_STAT[key]} +${wgVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < WingRoom.skillMax ? k.at + n * WingRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${wgSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + WingRoom.skillMax : 'Opens at wings Lv.' + k.at}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at wings Lv.${nextAt}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}

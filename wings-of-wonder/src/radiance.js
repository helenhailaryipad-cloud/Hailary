'use strict';
// Radiance room (2026-12-07, 9 user photos of the reference's Radiance page: Lv.1069, Hide, the heroine standing in her radiance,
// Luminous Essence +10 Blessing Points (250/1088), Fallen Star Inscription "In Use 680/9999" HP +2,400, Holy Star Inscription
// "192/2499" HP +4,800 DEF +240 Radiances Stats +2%, Waken Star Inscription "679/9999" DEF +120, five skills, a level HP 5,572 /
// DEF 112 / Dodge 117 / RSL 112; Morphing SSR Floral Core / Azure Radiance: ATK 1,200, HP 12,000, ARP / DEF 600, Radiance Bonus
// +5.00% every star, every star needs 1 copy (6-star = 6 x), tabs SSR / UR / MR). Built like the Pet Aura room (petaura.js); own
// names, art and numbers (flat ~1/40, percents kept). The reference's RSL = our Crit RES.
// - Upgrade: ONE level 0-1000, `need(lv)` 19 + lv (1,088 at Lv.1069 like the photo). Inscriptions Fallen Star (HP), Waken Star
//   (DEF), Holy Star (HP + DEF + Radiance Bonus +2%). Radiance Bonus % = Holy + SSR stars + Companion Privilege: multiplies the
//   level and inscription stats.
// - Morphing SSR Lotus Heart / Azure Whirl (Radiant Spire, guardians); UR four, MR one (Star Rites band `relic`); 20 stars, 11-20
//   drawn as little wings (user 2026-12-16; were moons), every star 1 copy. Dawnhalo is
//   the free basic radiance. The shown radiance glows under the hero on the home screen; Hide turns that off.
// Optional save `S.radiance {lv, pts, f{inscription: used}, ms{lookId: stars}, look, hide}` (`RadRoom.valid`). UI below RADIANCE_UI.
// All numbers are placeholders.
const RadRoom = {
  maxLv: 1000, ess: 'rxEssence', essPts: 10,
  need(lv) { return 19 + lv; },
  perLv: { health: 140, defense: 3, dodge: .01, critResistance: .01 },
  souls: [
    { id: 'rxFallen', name: 'Fallen Star Inscription', give: { health: 60 }, cap: lv => Math.min(29999, 30 * lv) },
    { id: 'rxHoly', name: 'Holy Star Inscription', give: { health: 120, defense: 6 }, pct: 2, cap: lv => Math.min(2499, Math.ceil(lv / 10)) },
    { id: 'rxWaken', name: 'Waken Star Inscription', give: { defense: 3 }, cap: lv => Math.min(29999, 30 * lv) }],
  skills: [
    { id: 'ward', name: 'Dawnlight Ward', at: 10, fx: { damageReduction: .5 }, text: 'A crescent of light turns part of every blow aside.' },
    { id: 'petal', name: 'Starpetal Burst', at: 50, fx: { healthPercent: .5 }, text: 'Petals of starlight bloom and mend her.' },
    { id: 'cross', name: 'Crossbeam', at: 150, fx: { critResistance: .3 }, text: 'Two beams cross over her and steady her guard.' },
    { id: 'pillar', name: 'Heaven\'s Pillar', at: 300, fx: { defensePercent: 1 }, text: 'A pillar of light falls and hardens her armour.' },
    { id: 'lynx', name: 'Starlight Lynx', at: 500, fx: { dodge: .3 }, text: 'A lynx of light walks beside her and pulls her out of harm.' }],
  skillStep: 50, skillMax: 10, privPct: 7,
  basic: { id: 'dawn', name: 'Dawnhalo' },
  looks: [
    // reference SSR Floral Core / Azure Radiance: ATK 1,200, HP 12,000, ARP / DEF 600, Radiance Bonus 5% a star
    { id: 'lotus', name: 'Lotus Heart', item: 'rxLotus', rar: 'SSR', stats: { attack: 30, health: 300, penetration: 15, defense: 15, radPct: 5 } },
    { id: 'azure', name: 'Azure Whirl', item: 'rxAzure', rar: 'SSR', stats: { attack: 30, health: 300, penetration: 15, defense: 15, radPct: 5 } },
    // UR (2 more photos, 2026-12-07): Flashing Star Brilliance ATK 4,800, HP 48,000, ARP / DEF 2,400; Overlord's aura half that;
    // both Radiance Bonus +10% a star, 11-star shown with moons (20 stars), every star 1 copy. Gacha only (Star Rites).
    { id: 'aurora', name: 'Aurora Crown', item: 'rxAurora', rar: 'UR', stats: { attack: 120, health: 1200, penetration: 60, defense: 60, radPct: 10 } },
    { id: 'eclipse', name: 'Eclipse Corona', item: 'rxEclipse', rar: 'UR', stats: { attack: 120, health: 1200, penetration: 60, defense: 60, radPct: 10 } },
    { id: 'ember', name: 'Sunforge Star', item: 'rxEmber', rar: 'UR', stats: { attack: 60, health: 600, penetration: 30, defense: 30, radPct: 10 } },
    { id: 'moonveil', name: 'Moonveil Rune', item: 'rxMoonveil', rar: 'UR', stats: { attack: 60, health: 600, penetration: 30, defense: 30, radPct: 10 } },
    // MR Dragon Fate Brilliance: ATK 48,000, HP 480,000, ARP / DEF 24,000, ATK% / HP Bonus +4.5% a star (its gear-set line not built)
    { id: 'seraph', name: 'Seraph Halo', item: 'rxSeraph', rar: 'MR', stats: { attack: 1200, health: 12000, penetration: 600, defense: 600, attackPercent: 4.5, healthPercent: 4.5 } }],
  starMax: 20, starStep: 1,
  stepBy: {},   // every star the whole activation again, like the photos (6-star Azure = 6 x, Radiance Bonus 30%)
  step(id, k) { return this.stepBy[this.getLook(id).rar]?.[k] ?? this.starStep; },
  ascNeed: { SSR: Array(20).fill(1), UR: Array(20).fill(1), MR: Array(20).fill(1) },   // every star 1 copy (all photos: 0/1)
  from: { SSR: 'Radiant Spire (Gameplay, Material) and dungeon guardians', UR: 'Star Rites', MR: 'Star Rites' },
  fromOf(m) { return this.from[m.rar]; },
  // Radiant Spire pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { rxFallen: [3, 5, 7, 10], rxWaken: [3, 5, 7, 10], rxLotus: [[.05, .08, .12, .16]], rxAzure: [[.05, .08, .12, .16]] },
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
  // Radiance Bonus %: Holy Star Inscriptions + every SSR star + Companion Privilege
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
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Luminous Essence. Radiant Spire (Gameplay, Material) gives it.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown inscription.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Radiance level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown radiance.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies' : ' copy') + ': ' + this.fromOf(m) + '.'; return ''; },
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
    return this.looks.some(m => !this.ascWhy(s, m.id));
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
// Screen `radRoom`: the Pet Aura room's look (wg-* / sf-*), title "Lv.N <radiance>" / "N-star <radiance>", Hide, the hero standing
// on the radiance disc, Transform, Privilege; Upgrade (skills, inscriptions, stats ▲, Blessing bar, essence); Morphing (SSR / UR / MR).
let rxTab = 'up', rxRar = 'SSR', rxSel = '', rxFrom = 'home';
const RX_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', radPct: 'Radiance Bonus' };
function rxStat(k) { return RX_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function rxVal(k, n) { return k === 'radPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function radRoomOpen(tab, from) { if (tab) rxTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'radRoom') rxFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('radRoom'); }
function radBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet'].includes(rxFrom) ? rxFrom : 'home'); }
function rxArt(id) { return artPath('radiance-' + id); }
function rxSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('radiance-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function rxHeroSrc() { return typeof reinaWorldLookPath === 'function' ? reinaWorldLookPath() : artPath('reina-avatar'); }
// the shown radiance under the hero's feet on the home screen (nothing on a save that never opened the room, nothing when hidden)
function radianceHome() { const v = RadRoom.data(S); if (!S.radiance || v.hide) return ''; return `<img class="rx-home" src="${rxArt(RadRoom.look(S))}" alt="" aria-hidden="true">`; }
function showRadRoom() {
  RadRoom.state(S);
  const lv = RadRoom.level(S), v = RadRoom.data(S), all = wgCP(RadRoom.bonus(S));
  if (rxTab === 'morph' && !RadRoom.looks.some(m => m.id === rxSel && m.rar === rxRar)) { const l = RadRoom.looks.filter(m => m.rar === rxRar); rxSel = (l.find(m => RadRoom.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="radBack()" aria-label="Back">‹</button><b class="wg-ribbon">Radiance</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const m = rxTab === 'morph' ? RadRoom.getLook(rxSel) : null, st = m ? RadRoom.stars(S, m.id) : 0, shown = m ? m.id : RadRoom.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `Lv.${lv} ${RadRoom.lookName(shown)}`;
  const moon = st > 10, starRow = m ? `<div class="wg-stars ${moon ? 'ag-moons' : ''}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < (moon ? st - 10 : st) ? 'on' : ''}">${moon ? wingPip() : '★'}</i>`).join('')}</div>` : '';
  const worn = RadRoom.look(S) === shown, owns = shown === RadRoom.basic.id || RadRoom.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage rx-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(RadRoom.lookStats(m.id, Math.max(1, st))) : all)}</b>
    <label class="rx-hide"><input type="checkbox" ${v.hide ? 'checked' : ''} onchange="rxHide(this.checked)"><span>Hide</span></label>
    <div class="rx-show"><img class="rx-ring" src="${rxArt(shown)}" alt=""><img class="rx-hero" src="${rxHeroSrc()}" alt=""></div>
    <div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="rxWear('${shown}')">${denPlain}<span>${worn ? 'Used' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${RadRoom.privOn(S) ? 'on' : ''}" onclick="${RadRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${RadRoom.privPct}%</b><em>${RadRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = rxTab === 'morph' ? rxMorphPanel() : rxUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room sf-room rx-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${rxTab === 'up' ? 'on' : ''}" onclick="rxTab='up';showRadRoom()">${denPlain}Upgrade${RadRoom.level(S) < RadRoom.maxLv && RadRoom.have(S, RadRoom.ess) || RadRoom.souls.some(f => !RadRoom.soulWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${rxTab === 'morph' ? 'on' : ''}" onclick="rxTab='morph';showRadRoom()">${denPlain}Morphing${RadRoom.looks.some(x => !RadRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${sfSwitch('radiance')}</section>`;
}
function rxUpPanel(lv, v) {
  const now = RadRoom.growth(S, lv), next = lv < RadRoom.maxLv ? RadRoom.growth(S, lv + 1) : null, need = RadRoom.need(lv), pts = v.pts || 0;
  const skills = RadRoom.skills.map((k, i) => { const n = RadRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="rxSkill(${i})" aria-label="${k.name}">${denPlain}${rxSkillIcon(i)}<small>Lv.${n || k.at}</small></button>`; }).join('');
  const souls = RadRoom.souls.map(f => { const due = !RadRoom.soulWhy(S, f.id); return `<button class="wg-fe" onclick="rxSoul('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv.${fmt(RadRoom.used(S, f.id))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(RadRoom.perLv).map(k => `<li><span>${rxStat(k)}</span><b>${rxVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${rxVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = RadRoom.pct(S, lv), why = RadRoom.upgradeWhy(S), ess = RadRoom.have(S, RadRoom.ess);
  return `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${souls}</div></div>
   <div class="wg-row2"><ul class="wg-stats rx-many">${rows}${p0 ? `<li class="wg-pc"><span>Radiance Bonus</span><b>+${+p0.toFixed(2)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= RadRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= RadRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${RadRoom.ess}')">${denPlain}${bagIcon(RadRoom.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="rxUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each Luminous Essence: +${RadRoom.essPts} Blessing Points</p>`}</div></div></div>`;
}
function rxMorphPanel() {
  const tabs = `<div class="wg-rar">${['SSR', 'UR', 'MR'].map(r => `<button class="${rxRar === r ? 'on' : ''}" onclick="rxRar='${r}';rxSel='';showRadRoom()">${denPlain}${r}${RadRoom.looks.some(x => x.rar === r && !RadRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = RadRoom.getLook(rxSel), st = RadRoom.stars(S, m.id), have = RadRoom.have(S, m.item), need = RadRoom.need2(m.id, st);
  const now = RadRoom.lookStats(m.id, Math.max(1, st)), up = st && st < RadRoom.starMax;
  const cards = RadRoom.looks.filter(x => x.rar === rxRar).map(x => { const s2 = RadRoom.stars(S, x.id); return `<button class="wg-card sf-card rx-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="rxSel='${x.id}';showRadRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${RadRoom.look(S) === x.id ? '<i class="wg-used">used</i>' : ''}<img src="${rxArt(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? s2 + '★' : x.rar === 'SSR' ? 'Radiant Spire' : 'Star Rites'}</small>${!RadRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${rxStat(k)}</span><b>${st ? rxVal(k, now[k]) : '+' + rxVal(k, now[k])}</b>${up ? `<em>▲ ${rxVal(k, m.stats[k] * RadRoom.step(m.id, k))}</em>` : ''}</li>`).join('');
  const why = RadRoom.ascWhy(S, m.id);
  return `<div class="wg-panel sd-mp rx-mp">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats ${Object.keys(m.stats).length > 5 ? 'sd-many' : ''}">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + RadRoom.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="rxAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     ${m.rar !== 'SSR' && why && !why.startsWith('All') ? `<button class="sd-go" onclick="go('rites')">${denPlain}Get it: Star Rites ›</button>` : `<p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds its stats once more' : 'Activates it for good: its full stats')}</p>`}</div></div></div>`;
}
function rxHide(on) { RadRoom.state(S).hide = !!on; save(); toast(on ? 'Radiance hidden on the home screen' : 'Radiance shown under your hero'); }
function rxUpgrade() { const lv0 = RadRoom.level(S), n = RadRoom.upgrade(S); if (!n) return toast(RadRoom.upgradeWhy(S) || 'Nothing to do'); save(); showRadRoom(); toast(RadRoom.level(S) > lv0 ? 'Radiance Lv.' + RadRoom.level(S) + '!' : '+' + n * RadRoom.essPts + ' Blessing Points'); }
function rxAscend(id) {
  const st0 = RadRoom.stars(S, id); if (!RadRoom.ascend(S, id)) return toast(RadRoom.ascWhy(S, id));
  save(); showRadRoom(); const m = RadRoom.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Radiance Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${rxArt(id)}" alt=""><p>${st0 + 1} / ${RadRoom.starMax} ★ · ⚔ ${fmt(wgCP(RadRoom.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function rxWear(id) { if (!RadRoom.wear(S, id)) return toast('Not activated yet'); save(); showRadRoom(); toast(RadRoom.lookName(id) + ' shown'); }
function rxSoul(id) {
  const f = RadRoom.soul(id), it = WonderGear.bagItemById[id], have = RadRoom.have(S, id), left = RadRoom.soulLeft(S, id), why = RadRoom.soulWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${rxStat(k)} +${rxVal(k, n)}`).join(', ') + (f.pct ? `, Radiance Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(RadRoom.used(S, id))}/${fmt(f.cap(RadRoom.level(S)))}</small></div></div>
   <p>After use, for good: <b>${gv}</b>. The higher the Radiance level, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Radiant Spire (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="rxFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="rxFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function rxFeed(id, n) { const k = RadRoom.useSoul(S, id, n); if (!k) return toast(RadRoom.soulWhy(S, id)); save(); $('#modal').close(); showRadRoom(); toast('Used ' + k + ' × ' + RadRoom.soul(id).name); }
function rxSkill(i) {
  const k = RadRoom.skills[i], lv = RadRoom.level(S), n = RadRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${rxStat(key)} +${rxVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < RadRoom.skillMax ? k.at + n * RadRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${rxSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + RadRoom.skillMax : 'Opens at Radiance Lv.' + k.at}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at Radiance Lv.${nextAt}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}

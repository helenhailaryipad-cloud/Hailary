'use strict';
// Spirit Dragon room (2026-12-07, 15 user photos of the reference's Spectral Dragon page: "T3 4-Star" title, Dragon Upgrade Stone
// +300 Blessing Points, per step ATK / HP / ARP / DEF / ELEM. DEF and a Dragon Bonus %, three crystals with usage limits (Virid ARP,
// Ocean DEF, Lotus ARP + DEF + Dragon Stats 2%), five skills (the first a passive damage reduction opening at a tier / star), Hide,
// Transform; Morphing UR Purple Flame (ATK / HP / ARP / DEF + Dragon Bonus 10% a star), UR Radiant (ATK / HP / ELEM. ATK / ELEM. DEF
// + Dragon Bonus 10%), SP Emerald (huge flat stats + ATK% 7.5 + HP Bonus 7.5, Dragon Scale Exchange 30,000 scales, limit 1) and a
// second SP: "the last dragon can be obtained in the gacha"). Built like the Hallowed Weapon / Aegis rooms; own names, art, numbers.
// - Upgrade: steps 0-1000, ten steps = a tier, a step lights a star ("T3 4-star"); Dragon Ascension Stone +300 points, `need(lv)`.
//   Crystals Virid (ARP), Tidal (DEF), Lotus (ARP + DEF + Dragon Stats +2%), limits by tier. Dragon Bonus % = every tier + Lotus +
//   UR stars + Companion Privilege: multiplies the room's growth (level + crystals).
// - Morphing UR Amethyst Blaze, Dawnlight (Dragon's Lair dungeon, guardians); SP Jadecrown (Dragon Hoard's Dragon Scale Exchange),
//   Nightfire (Star Rites Dragon Hoard band `relic`). Mistwing Dragon is the free basic look. Transform = the dragon shown.
// Optional save `S.sdragon {lv, pts, f{crystal: used}, ms{lookId: stars}, look}` (`DragonRoom.valid`). UI below DRAGON_UI.
// All numbers are placeholders.
const DragonRoom = {
  maxLv: 1000, ess: 'sdStone', essPts: 300,
  tier(lv) { return Math.floor(lv / 10) + 1; },
  star(lv) { return lv % 10; },
  need(lv) { return 900 + 100 * this.tier(lv); },
  perLv: { attack: 15, health: 300, penetration: 6, defense: 6, elementalDefense: 3 },   // x3 since 2026-12-15 (opens at Lv. 1000: 365-day sim gave 1.7% of power)
  tierPct: .5,   // Dragon Bonus % per tier reached above T1
  souls: [
    { id: 'sdVirid', name: 'Virid Crystal', give: { penetration: 9 }, cap: lv => 60 * DragonRoom.tier(lv) },
    { id: 'sdLotus', name: 'Lotus Crystal', give: { penetration: 18, defense: 18 }, pct: 2, cap: lv => Math.floor(DragonRoom.tier(lv) / 5) },
    { id: 'sdOcean', name: 'Tidal Crystal', give: { defense: 9 }, cap: lv => 60 * DragonRoom.tier(lv) }],
  skills: [
    { id: 'scale', name: 'Dragonscale Ward', at: 4, fx: { damageReduction: .3 }, text: 'Passive: spirit scales soften every blow she takes.' },
    { id: 'claw', name: 'Mistclaw Rend', at: 50, fx: { attackPercent: .5 }, text: 'The dragon rakes the foe with claws of cold light.' },
    { id: 'breath', name: 'Spirit Breath', at: 150, fx: { elementalAttackPercent: 1 }, text: 'A gust of blue spirit fire sweeps the field.' },
    { id: 'roar', name: 'Golden Roar', at: 300, fx: { damageBonus: .5 }, text: 'A roar of gold shakes the foes\' guard loose.' },
    { id: 'eye', name: 'Stormeye Vortex', at: 500, fx: { critDamage: 3 }, text: 'The dragon\'s eye opens a storm that tears through armour.' }],
  skillStep: 50, skillMax: 10, privPct: 7,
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
  from: { UR: 'Dragon\'s Lair (Gameplay, Material) and dungeon guardians', SP: 'Star Rites Dragon Hoard (Jadecrown: Dragon Scale Exchange; Nightfire: the rite\'s draws)' },
  fromOf(m) { return m.id === 'jade' ? 'Dragon Hoard\'s Dragon Scale Exchange (one a rite)' : m.id === 'night' ? 'Star Rites: Dragon Hoard' : this.from[m.rar]; },
  // Dragon's Lair pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { sdVirid: [2, 3, 4, 6], sdOcean: [2, 3, 4, 6], sdAmethyst: [[.04, .06, .09, .13]], sdDawn: [[.04, .06, .09, .13]] },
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
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Dragon Ascension Stone. Dragon\'s Lair (Gameplay, Material) gives it.'; return ''; },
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
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown dragon.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies' : ' copy') + ': ' + this.fromOf(m) + '.'; return ''; },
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
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = DragonRoom;

// ---------------------------------------------------------------------------------------------------- DRAGON_UI
// Screen `dragonRoom`: the Hallowed Weapon room's look (wg-* / sf-*), title "T3 4-star <dragon>" / "N-star <dragon>", the dragon big,
// Transform, Dragon Bonus / Privilege; Upgrade (skills, crystals, stats ▲, Blessing bar, stone); Morphing (UR / SP).
let sdTab = 'up', sdRar = 'UR', sdSel = '', sdFrom = 'home';
const SD_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', dragonPct: 'Dragon Bonus' };
function sdStat(k) { return SD_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function sdVal(k, n) { return k === 'dragonPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function dragonRoomOpen(tab, from) { if (tab) sdTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'dragonRoom') sdFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('dragonRoom'); }
function dragonBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'riteScale'].includes(sdFrom) ? sdFrom : 'home'); }
function sdArt(id) { return artPath('sdragon-' + id); }
function sdSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('sdragon-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function sdTS(lv) { return 'T' + DragonRoom.tier(lv) + ' ' + DragonRoom.star(lv) + '-star'; }
function showDragonRoom() {
  const lv = DragonRoom.level(S), v = DragonRoom.data(S), all = wgCP(DragonRoom.bonus(S));
  if (sdTab === 'morph' && !DragonRoom.looks.some(m => m.id === sdSel && m.rar === sdRar)) { const l = DragonRoom.looks.filter(m => m.rar === sdRar); sdSel = (l.find(m => DragonRoom.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="dragonBack()" aria-label="Back">‹</button><b class="wg-ribbon">Spirit Dragon</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const m = sdTab === 'morph' ? DragonRoom.getLook(sdSel) : null, st = m ? DragonRoom.stars(S, m.id) : 0, shown = m ? m.id : DragonRoom.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `${sdTS(lv)} ${DragonRoom.lookName(shown)}`;
  const lit = m ? st : DragonRoom.star(lv);
  const starRow = `<div class="wg-stars">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lit ? 'on' : ''}">★</i>`).join('')}</div>`;
  const worn = DragonRoom.look(S) === shown, owns = shown === DragonRoom.basic.id || DragonRoom.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage sd-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(DragonRoom.lookStats(m.id, Math.max(1, st))) : all)}</b><img class="wg-art sf-art sd-art" src="${sdArt(shown)}" alt="">
    <div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="sdWear('${shown}')">${denPlain}<span>${worn ? 'Shown' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${DragonRoom.privOn(S) ? 'on' : ''}" onclick="${DragonRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${DragonRoom.privPct}%</b><em>${DragonRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = sdTab === 'morph' ? sdMorphPanel() : sdUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room sf-room sd-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${sdTab === 'up' ? 'on' : ''}" onclick="sdTab='up';showDragonRoom()">${denPlain}Upgrade${DragonRoom.level(S) < DragonRoom.maxLv && DragonRoom.have(S, DragonRoom.ess) || DragonRoom.souls.some(f => !DragonRoom.soulWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${sdTab === 'morph' ? 'on' : ''}" onclick="sdTab='morph';showDragonRoom()">${denPlain}Morphing${DragonRoom.looks.some(x => !DragonRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${sfSwitch('dragon')}</section>`;
}
function sdUpPanel(lv, v) {
  const now = DragonRoom.growth(S, lv), next = lv < DragonRoom.maxLv ? DragonRoom.growth(S, lv + 1) : null, need = DragonRoom.need(lv), pts = v.pts || 0;
  const skills = DragonRoom.skills.map((k, i) => { const n = DragonRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="sdSkill(${i})" aria-label="${k.name}">${denPlain}${sdSkillIcon(i)}<small>${n ? 'Lv.' + n : 'T' + DragonRoom.tier(k.at) + (DragonRoom.star(k.at) ? '·' + DragonRoom.star(k.at) + '★' : '')}</small></button>`; }).join('');
  const souls = DragonRoom.souls.map(f => { const due = !DragonRoom.soulWhy(S, f.id); return `<button class="wg-fe" onclick="sdSoul('${f.id}')">${denPlain}${bagIcon(f.id)}<small>${fmt(DragonRoom.used(S, f.id))}/${fmt(f.cap(lv))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(DragonRoom.perLv).map(k => `<li><span>${sdStat(k)}</span><b>${sdVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${sdVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = DragonRoom.pct(S, lv), p1 = next ? DragonRoom.pct(S, lv + 1) : p0;
  const why = DragonRoom.upgradeWhy(S), ess = DragonRoom.have(S, DragonRoom.ess);
  return `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${souls}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}<li class="wg-pc"><span>Dragon Bonus</span><b>+${+p0.toFixed(2)}%</b>${p1 > p0 ? `<em>▲ ${+(p1 - p0).toFixed(2)}%</em>` : ''}</li></ul>
    <div class="wg-lv"><p><b>${sdTS(lv)}</b><span>${lv >= DragonRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= DragonRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${DragonRoom.ess}')">${denPlain}${bagIcon(DragonRoom.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="sdUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each Dragon Ascension Stone: +${DragonRoom.essPts} Blessing Points</p>`}</div></div></div>`;
}
function sdMorphPanel() {
  const tabs = `<div class="wg-rar">${['UR', 'SP'].map(r => `<button class="${sdRar === r ? 'on' : ''}" onclick="sdRar='${r}';sdSel='';showDragonRoom()">${denPlain}${r}${DragonRoom.looks.some(x => x.rar === r && !DragonRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = DragonRoom.getLook(sdSel), st = DragonRoom.stars(S, m.id), have = DragonRoom.have(S, m.item), need = DragonRoom.need2(m.id, st);
  const now = DragonRoom.lookStats(m.id, Math.max(1, st)), up = st && st < DragonRoom.starMax;
  const cards = DragonRoom.looks.filter(x => x.rar === sdRar).map(x => { const s2 = DragonRoom.stars(S, x.id); return `<button class="wg-card sf-card sd-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="sdSel='${x.id}';showDragonRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${DragonRoom.look(S) === x.id ? '<i class="wg-used">shown</i>' : ''}<img src="${sdArt(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? s2 + '★' : x.id === 'jade' ? 'Scale Exchange' : x.rar === 'SP' ? 'Star Rites' : 'Dragon\'s Lair'}</small>${!DragonRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${sdStat(k)}</span><b>${st ? sdVal(k, now[k]) : '+' + sdVal(k, now[k])}</b>${up ? `<em>▲ ${sdVal(k, m.stats[k] * DragonRoom.step(m.id, k))}</em>` : ''}</li>`).join('');
  const why = DragonRoom.ascWhy(S, m.id);
  return `<div class="wg-panel sd-mp">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats ${Object.keys(m.stats).length > 4 ? 'sd-many' : ''}">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + DragonRoom.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="sdAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     ${m.rar === 'SP' && why && !why.startsWith('All') ? `<button class="sd-go" onclick="sdGet('${m.id}')">${denPlain}${m.id === 'jade' ? 'Get it: Dragon Scale Exchange ›' : 'Get it: Star Rites · Dragon Hoard ›'}</button>` : `<p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds its stats once more' : 'Activates it for good: its full stats')}</p>`}</div></div></div>`;
}
function sdGet(id) { const hoard = typeof Rites !== 'undefined' && Rites.rite(Rites.period()).extra === 'dragon'; go('rites'); if (id === 'jade' && hoard && typeof riteScaleShop === 'function') riteScaleShop(); else if (!hoard) toast('Dragon Hoard is not running now: see Rotation for when it returns'); }
function sdUpgrade() { const lv0 = DragonRoom.level(S), n = DragonRoom.upgrade(S); if (!n) return toast(DragonRoom.upgradeWhy(S) || 'Nothing to do'); save(); showDragonRoom(); toast(DragonRoom.level(S) > lv0 ? 'Spirit Dragon ' + sdTS(DragonRoom.level(S)) + '!' : '+' + n * DragonRoom.essPts + ' Blessing Points'); }
function sdAscend(id) {
  const st0 = DragonRoom.stars(S, id); if (!DragonRoom.ascend(S, id)) return toast(DragonRoom.ascWhy(S, id));
  save(); showDragonRoom(); const m = DragonRoom.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Dragon Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${sdArt(id)}" alt=""><p>${st0 + 1} / ${DragonRoom.starMax} ★ · ⚔ ${fmt(wgCP(DragonRoom.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function sdWear(id) { if (!DragonRoom.wear(S, id)) return toast('Not activated yet'); save(); showDragonRoom(); toast(DragonRoom.lookName(id) + ' shown'); }
function sdSoul(id) {
  const f = DragonRoom.soul(id), it = WonderGear.bagItemById[id], have = DragonRoom.have(S, id), left = DragonRoom.soulLeft(S, id), why = DragonRoom.soulWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${sdStat(k)} +${sdVal(k, n)}`).join(', ') + (f.pct ? `, Dragon Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(DragonRoom.used(S, id))}/${fmt(f.cap(DragonRoom.level(S)))}</small></div></div>
   <p>Each one, for good: <b>${gv}</b>. The higher the dragon's tier, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Dragon's Lair (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="sdFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="sdFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function sdFeed(id, n) { const k = DragonRoom.useSoul(S, id, n); if (!k) return toast(DragonRoom.soulWhy(S, id)); save(); $('#modal').close(); showDragonRoom(); toast('Used ' + k + ' × ' + DragonRoom.soul(id).name); }
function sdSkill(i) {
  const k = DragonRoom.skills[i], lv = DragonRoom.level(S), n = DragonRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${sdStat(key)} +${sdVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < DragonRoom.skillMax ? k.at + n * DragonRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${sdSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + DragonRoom.skillMax : 'Opens at ' + sdTS(k.at)}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at ${sdTS(nextAt)}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}

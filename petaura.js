'use strict';
// Pet Aura room (2026-12-07, 12 user photos of the reference's Pet Aura page, no text: Lv.985, Hide, the pet standing in its aura,
// Aura Essence +10 Blessing Points, Ocean / Holy / Meteor Ring Spirits ("In Use 364/9999": ARP +120; "81/2499": DEF +240,
// ARP +240, Auras Stats +2%; "354/9999": DEF +120), five fiery skills, per level ATK / HP / Accuracy / Crit; Morphing SSR Ring of
// Starlight / Ring of Heart (ATK 1,200, HP 12,000, ELEM. ATK / DEF 600, Aura Bonus +5% every star; 3-star needs 2, 6-star 4) and
// six UR circles, all alike (Future Overview / Neon Starry Night / Ring of Sol: ATK 19,200, HP 192,000, ELEM 9,600, ATK% / HP
// Bonus +3% every star; activation 1 copy, 2nd star 1, 3rd star 2), from the gacha. Built
// like the Spirit Dragon room (dragon.js); own names, art and numbers (flat ~1/40, percents kept).
// - Upgrade: ONE level 0-1000, `need(lv)` 19 + lv (1,004 at Lv.985 like the photo). Spirits Ocean (ARP), Meteor (DEF), Holy
//   (ARP + DEF + Aura Bonus +2%). Aura Bonus % = Holy + SSR stars + Companion Privilege: multiplies level and spirit stats.
// - Morphing SSR Starglint / Rosebloom (Aura Sanctum, guardians); UR six circles (Star Rites band `relic`). Dewglow Circle is the
//   free basic aura. The shown aura glows under the three pets on the home screen; Hide turns that off.
// Optional save `S.paura {lv, pts, f{spirit: used}, ms{lookId: stars}, look, hide}` (`AuraRoom.valid`). UI below PETAURA_UI.
// All numbers are placeholders.
const AuraRoom = {
  maxLv: 1000, ess: 'paEssence', essPts: 10,
  need(lv) { return 19 + lv; },
  perLv: { attack: 6, health: 60, penetration: 0, defense: 0, accuracy: .01, crit: .01 },
  souls: [
    { id: 'paOcean', name: 'Ocean Ring Spirit', give: { penetration: 3 }, cap: lv => Math.min(29999, 30 * lv) },
    { id: 'paHoly', name: 'Holy Ring Spirit', give: { penetration: 6, defense: 6 }, pct: 2, cap: lv => Math.min(2499, Math.ceil(lv / 10)) },
    { id: 'paMeteor', name: 'Meteor Ring Spirit', give: { defense: 3 }, cap: lv => Math.min(29999, 30 * lv) }],
  skills: [
    { id: 'glow', name: 'Searing Glow', at: 10, fx: { attackPercent: .5 }, text: 'The aura flares gold and the pets strike harder.' },
    { id: 'coil', name: 'Ember Coil', at: 50, fx: { crit: .3 }, text: 'A ring of embers finds the weak spot.' },
    { id: 'wing', name: 'Flamewing Sweep', at: 150, fx: { elementalAttackPercent: 1 }, text: 'Wings of flame sweep out from the circle.' },
    { id: 'sun', name: 'Sunsoul Ring', at: 300, fx: { damageBonus: .5 }, text: 'A spirit of the sun rises inside the aura.' },
    { id: 'rain', name: 'Starfire Rain', at: 500, fx: { critDamage: 3 }, text: 'Burning stars rain down on every foe.' }],
  skillStep: 50, skillMax: 10, privPct: 7,
  basic: { id: 'dew', name: 'Dewglow Circle' },
  looks: [
    // reference SSR: ATK 1,200, HP 12,000, ELEM. ATK / DEF 600, Aura Bonus 5% a star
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
  from: { SSR: 'Aura Sanctum (Gameplay, Material) and dungeon guardians', UR: 'Star Rites (every rite)' },
  fromOf(m) { return this.from[m.rar]; },
  // Aura Sanctum pays per run and difficulty 0-3 (`dungeonPay`)
  hall: { paOcean: [3, 5, 7, 10], paMeteor: [3, 5, 7, 10], paStarglint: [[.05, .08, .12, .16]], paRosebloom: [[.05, .08, .12, .16]] },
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
  // Aura Bonus %: Holy Ring Spirits + every SSR star + Companion Privilege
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
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No Aura Essence. Aura Sanctum (Gameplay, Material) gives it.'; return ''; },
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
  soulWhy(s, id) { const f = this.soul(id); if (!f) return 'Unknown ring spirit.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.soulLeft(s, id) < 1) return 'Limit reached: raise the Pet Aura level for more.'; return ''; },
  useSoul(s, id, n = 1) {
    if (this.soulWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.soulLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown aura.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; const n = this.need2(m.id, st); if (this.have(s, m.item) < n) return 'Need ' + n + (n > 1 ? ' copies' : ' copy') + ': ' + this.fromOf(m) + '.'; return ''; },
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
if (typeof module !== 'undefined') module.exports = AuraRoom;


// ---------------------------------------------------------------------------------------------------- PETAURA_UI
// Screen `auraRoom`: the Spirit Dragon room's look (wg-* / sf-*), title "Lv.N <aura>" / "N-star <aura>", Hide, the lead pet standing
// in the aura circle, Transform, Privilege; Upgrade (skills, ring spirits, stats ▲, Blessing bar, essence); Morphing (SSR / UR).
let paTab = 'up', paRar = 'SSR', paSel = '', paFrom = 'home';
const PA_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', auraPct: 'Aura Bonus' };
function paStat(k) { return PA_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function paVal(k, n) { return k === 'auraPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function auraRoomOpen(tab, from) { if (tab) paTab = tab; const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'auraRoom') paFrom = (typeof roomFromOf === 'function' && roomFromOf(here)) || from || here || 'home'; go('auraRoom'); }
function auraBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet'].includes(paFrom) ? paFrom : 'home'); }
function paArt(id) { return artPath('petaura-' + id); }
function paSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('petaura-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function paPetSrc() { const id = WonderGear.petTeam(S)[0] || 'd0'; return artPath(typeof petArtId === 'function' ? petArtId(id) : id); }
// the shown aura under each home pet (nothing on a save that never opened the room, nothing when hidden)
function petAuraHome() { const v = AuraRoom.data(S); if (!S.paura || v.hide) return ''; return `<img class="pa-home" src="${paArt(AuraRoom.look(S))}" alt="" aria-hidden="true">`; }
function showAuraRoom() {
  AuraRoom.state(S);
  const lv = AuraRoom.level(S), v = AuraRoom.data(S), all = wgCP(AuraRoom.bonus(S));
  if (paTab === 'morph' && !AuraRoom.looks.some(m => m.id === paSel && m.rar === paRar)) { const l = AuraRoom.looks.filter(m => m.rar === paRar); paSel = (l.find(m => AuraRoom.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="auraBack()" aria-label="Back">‹</button><b class="wg-ribbon">Pet Aura</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const m = paTab === 'morph' ? AuraRoom.getLook(paSel) : null, st = m ? AuraRoom.stars(S, m.id) : 0, shown = m ? m.id : AuraRoom.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `Lv.${lv} ${AuraRoom.lookName(shown)}`;
  const starRow = m ? `<div class="wg-stars">${Array.from({ length: 10 }, (_, i) => `<i class="${i < st ? 'on' : ''}">★</i>`).join('')}</div>` : '';
  const worn = AuraRoom.look(S) === shown, owns = shown === AuraRoom.basic.id || AuraRoom.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage pa-stage"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(AuraRoom.lookStats(m.id, Math.max(1, st))) : all)}</b>
    <label class="pa-hide"><input type="checkbox" ${v.hide ? 'checked' : ''} onchange="paHide(this.checked)"><span>Hide</span></label>
    <div class="pa-show"><img class="pa-ring" src="${paArt(shown)}" alt=""><img class="pa-pet" src="${paPetSrc()}" alt=""></div>
    <div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="paWear('${shown}')">${denPlain}<span>${worn ? 'Used' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${AuraRoom.privOn(S) ? 'on' : ''}" onclick="${AuraRoom.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${AuraRoom.privPct}%</b><em>${AuraRoom.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = paTab === 'morph' ? paMorphPanel() : paUpPanel(lv, v);
  $('#main').innerHTML = `<section class="wg-room sf-room pa-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${paTab === 'up' ? 'on' : ''}" onclick="paTab='up';showAuraRoom()">${denPlain}Upgrade${AuraRoom.level(S) < AuraRoom.maxLv && AuraRoom.have(S, AuraRoom.ess) || AuraRoom.souls.some(f => !AuraRoom.soulWhy(S, f.id)) ? '<i class="wg-dot"></i>' : ''}</button><button class="${paTab === 'morph' ? 'on' : ''}" onclick="paTab='morph';showAuraRoom()">${denPlain}Morphing${AuraRoom.looks.some(x => !AuraRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button></div>${sfSwitch('aura')}</section>`;
}
function paUpPanel(lv, v) {
  const now = AuraRoom.growth(S, lv), next = lv < AuraRoom.maxLv ? AuraRoom.growth(S, lv + 1) : null, need = AuraRoom.need(lv), pts = v.pts || 0;
  const skills = AuraRoom.skills.map((k, i) => { const n = AuraRoom.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="paSkill(${i})" aria-label="${k.name}">${denPlain}${paSkillIcon(i)}<small>Lv.${n || k.at}</small></button>`; }).join('');
  const souls = AuraRoom.souls.map(f => { const due = !AuraRoom.soulWhy(S, f.id); return `<button class="wg-fe" onclick="paSoul('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv.${fmt(AuraRoom.used(S, f.id))}</small>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(AuraRoom.perLv).map(k => `<li><span>${paStat(k)}</span><b>${paVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${paVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = AuraRoom.pct(S, lv), why = AuraRoom.upgradeWhy(S), ess = AuraRoom.have(S, AuraRoom.ess);
  return `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${souls}</div></div>
   <div class="wg-row2"><ul class="wg-stats pa-many">${rows}${p0 ? `<li class="wg-pc"><span>Aura Bonus</span><b>+${+p0.toFixed(2)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= AuraRoom.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= AuraRoom.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${AuraRoom.ess}')">${denPlain}${bagIcon(AuraRoom.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="paUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each Aura Essence: +${AuraRoom.essPts} Blessing Points</p>`}</div></div></div>`;
}
function paMorphPanel() {
  const tabs = `<div class="wg-rar">${['SSR', 'UR'].map(r => `<button class="${paRar === r ? 'on' : ''}" onclick="paRar='${r}';paSel='';showAuraRoom()">${denPlain}${r}${AuraRoom.looks.some(x => x.rar === r && !AuraRoom.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = AuraRoom.getLook(paSel), st = AuraRoom.stars(S, m.id), have = AuraRoom.have(S, m.item), need = AuraRoom.need2(m.id, st);
  const now = AuraRoom.lookStats(m.id, Math.max(1, st)), up = st && st < AuraRoom.starMax;
  const cards = AuraRoom.looks.filter(x => x.rar === paRar).map(x => { const s2 = AuraRoom.stars(S, x.id); return `<button class="wg-card sf-card pa-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="paSel='${x.id}';showAuraRoom()">${denPlain}<i class="wg-rr">${x.rar}</i>${AuraRoom.look(S) === x.id ? '<i class="wg-used">used</i>' : ''}<img src="${paArt(x.id)}" alt=""><b>${x.name}</b><small>${s2 ? s2 + '★' : x.rar === 'SSR' ? 'Aura Sanctum' : 'Star Rites'}</small>${!AuraRoom.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${paStat(k)}</span><b>${st ? paVal(k, now[k]) : '+' + paVal(k, now[k])}</b>${up ? `<em>▲ ${paVal(k, m.stats[k] * AuraRoom.step(m.id, k))}</em>` : ''}</li>`).join('');
  const why = AuraRoom.ascWhy(S, m.id);
  return `<div class="wg-panel sd-mp pa-mp">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats ${Object.keys(m.stats).length > 5 ? 'sd-many' : ''}">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + AuraRoom.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="paAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     ${m.rar === 'UR' && why && !why.startsWith('All') ? `<button class="sd-go" onclick="go('rites')">${denPlain}Get it: Star Rites ›</button>` : `<p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds its stats once more' : 'Activates it for good: its full stats')}</p>`}</div></div></div>`;
}
function paHide(on) { AuraRoom.state(S).hide = !!on; save(); toast(on ? 'Aura hidden on the home screen' : 'Aura shown under your pets'); }
function paUpgrade() { const lv0 = AuraRoom.level(S), n = AuraRoom.upgrade(S); if (!n) return toast(AuraRoom.upgradeWhy(S) || 'Nothing to do'); save(); showAuraRoom(); toast(AuraRoom.level(S) > lv0 ? 'Pet Aura Lv.' + AuraRoom.level(S) + '!' : '+' + n * AuraRoom.essPts + ' Blessing Points'); }
function paAscend(id) {
  const st0 = AuraRoom.stars(S, id); if (!AuraRoom.ascend(S, id)) return toast(AuraRoom.ascWhy(S, id));
  save(); showAuraRoom(); const m = AuraRoom.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : 'Aura Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${paArt(id)}" alt=""><p>${st0 + 1} / ${AuraRoom.starMax} ★ · ⚔ ${fmt(wgCP(AuraRoom.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function paWear(id) { if (!AuraRoom.wear(S, id)) return toast('Not activated yet'); save(); showAuraRoom(); toast(AuraRoom.lookName(id) + ' shown'); }
function paSoul(id) {
  const f = AuraRoom.soul(id), it = WonderGear.bagItemById[id], have = AuraRoom.have(S, id), left = AuraRoom.soulLeft(S, id), why = AuraRoom.soulWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${paStat(k)} +${paVal(k, n)}`).join(', ') + (f.pct ? `, Aura Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(AuraRoom.used(S, id))}/${fmt(f.cap(AuraRoom.level(S)))}</small></div></div>
   <p>After use, for good: <b>${gv}</b>. The higher the Pet Aura level, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Aura Sanctum (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="paFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="paFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function paFeed(id, n) { const k = AuraRoom.useSoul(S, id, n); if (!k) return toast(AuraRoom.soulWhy(S, id)); save(); $('#modal').close(); showAuraRoom(); toast('Used ' + k + ' × ' + AuraRoom.soul(id).name); }
function paSkill(i) {
  const k = AuraRoom.skills[i], lv = AuraRoom.level(S), n = AuraRoom.skillLv(lv, k), fx = (m) => Object.entries(k.fx).map(([key, x]) => `${paStat(key)} +${paVal(key, x * m)}`).join(', ');
  const nextAt = n ? (n < AuraRoom.skillMax ? k.at + n * AuraRoom.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${paSkillIcon(i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + AuraRoom.skillMax : 'Opens at Pet Aura Lv.' + k.at}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at Pet Aura Lv.${nextAt}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}
